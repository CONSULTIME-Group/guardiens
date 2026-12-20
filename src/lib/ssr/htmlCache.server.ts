/**
 * Lot SSR-C (20/12/2026) : cache HTML court des pages publiques rendues par le serveur.
 *
 * Une page ville demande 3 passes de rendu et ses lectures en base (0,7 s mesurees). Le HTML
 * rendu est le meme pour tous les visiteurs (le serveur ne connait pas la session, elle vit
 * dans le navigateur) : il peut donc etre garde quelques minutes et resservi.
 *
 * Regles :
 *   - seules les familles de pages publiques listees ici sont gardees, sans parametres d'adresse
 *     autres que ceux de mesure (utm_*, fbclid, gclid, ref), qui ne changent pas le HTML ;
 *   - une entree par adresse et par variante (ordinateur, telephone) ;
 *   - fraiche 5 minutes ; ensuite servie telle quelle pendant qu'un nouveau rendu la remplace
 *     en arriere-plan, dans la limite de 24 heures ;
 *   - seules les reponses 200 completes sont gardees (aucune lecture en echec ou hors delai) ;
 *   - un rechargement force du navigateur (cache-control: no-cache) rend la page a neuf et
 *     remplace l'entree ;
 *   - sans API de cache sur l'hebergement, tout passe au rendu direct, sans erreur.
 */

export const HTML_CACHE_FRESH_SECONDS = 300;
export const HTML_CACHE_STALE_SECONDS = 86_400;

const PUBLIC_FAMILIES =
  /^\/(?:$|(?:tarifs|faq|contact|a-propos|manifeste|gardien-urgence|grades|associations|actualites|guides|house-sitting|departement|races|auteurs|gardiens|annonces|petites-missions|sorties|projets|pros)(?:\/|$))/;
// Ecrans sous session ou a etat personnel, a l'interieur des familles publiques.
const PRIVATE_LEAF = /\/(?:creer|proposer|publier|alertes|modifier|edit|demo)(?:\/|$)/;
const TRACKING_PARAM = /^(?:utm_[a-z]+|fbclid|gclid|msclkid|ref)$/i;

export type HtmlCacheState = "hit" | "stale" | "miss" | "bypass" | "off";

type EdgeCache = { match(key: Request): Promise<Response | undefined>; put(key: Request, response: Response): Promise<void> };
type Waiter = { waitUntil?: (p: Promise<unknown>) => void };

function edgeCache(): EdgeCache | null {
  try {
    const c = (globalThis as { caches?: { default?: EdgeCache } }).caches?.default;
    return c ?? null;
  } catch {
    return null;
  }
}

/** Adresse de cache d'une requete, ou null si la page ne se garde pas. */
export function htmlCacheKey(request: Request, mobile: boolean): string | null {
  if (request.method !== "GET") return null;
  const url = new URL(request.url);
  if (!PUBLIC_FAMILIES.test(url.pathname) || PRIVATE_LEAF.test(url.pathname)) return null;
  for (const name of url.searchParams.keys()) if (!TRACKING_PARAM.test(name)) return null;
  const host = request.headers.get("x-forwarded-host") ?? url.host;
  const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : "/";
  return `https://${host}${path}?__ssr=${mobile ? "m" : "d"}`;
}

function forcedReload(request: Request): boolean {
  return /no-cache|no-store/i.test(request.headers.get("cache-control") ?? "") || /no-cache/i.test(request.headers.get("pragma") ?? "");
}

function stamped(response: Response, state: HtmlCacheState, ageSeconds?: number, why?: string): Response {
  const headers = new Headers(response.headers);
  headers.set("x-ssr-cache", state);
  // Motif d'un rendu a neuf (forced, empty, expired, puis kept ou lost en diagnostic) : sert a
  // lire, depuis un navigateur, pourquoi une page n'est pas sortie du cache.
  if (why) headers.set("x-ssr-cache-why", why);
  if (ageSeconds !== undefined) headers.set("x-ssr-cache-age", String(ageSeconds));
  // L'entree gardee porte une duree longue pour l'API de cache : le navigateur, lui, revalide.
  headers.set("cache-control", "private, no-cache");
  headers.delete("x-ssr-rendered-at");
  return new Response(response.body, { status: response.status, headers });
}

async function store(cache: EdgeCache, key: string, response: Response): Promise<void> {
  if (response.status !== 200) return;
  if (response.headers.has("x-ssr-failed")) return;
  if (!(response.headers.get("content-type") ?? "").includes("text/html")) return;
  const headers = new Headers(response.headers);
  headers.set("cache-control", `public, max-age=${HTML_CACHE_STALE_SECONDS}`);
  headers.set("x-ssr-rendered-at", String(Date.now()));
  headers.delete("set-cookie");
  await cache.put(new Request(key), new Response(response.body, { status: 200, headers }));
}

/** Sert la page depuis le cache quand c'est permis, sinon la rend et la garde. */
export async function withHtmlCache(
  request: Request,
  mobile: boolean,
  ctx: unknown,
  render: () => Promise<Response>,
): Promise<Response> {
  const key = htmlCacheKey(request, mobile);
  if (!key) return stamped(await render(), "bypass");
  const cache = edgeCache();
  if (!cache) return stamped(await render(), "off");

  const renderAndStore = async (): Promise<Response> => {
    const fresh = await render();
    try {
      await store(cache, key, fresh.clone());
    } catch (error) {
      console.error("[ssr-cache] ecriture impossible", error);
    }
    return fresh;
  };

  let why = "forced";
  if (!forcedReload(request)) {
    why = "empty";
    let cached: Response | undefined;
    try {
      cached = await cache.match(new Request(key));
    } catch {
      cached = undefined;
    }
    if (cached) {
      const renderedAt = Number(cached.headers.get("x-ssr-rendered-at") ?? 0);
      const age = Math.max(0, Math.round((Date.now() - renderedAt) / 1000));
      if (renderedAt && age <= HTML_CACHE_FRESH_SECONDS) return stamped(cached, "hit", age);
      const waiter = ctx as Waiter | undefined;
      if (renderedAt && age <= HTML_CACHE_STALE_SECONDS && typeof waiter?.waitUntil === "function") {
        waiter.waitUntil(renderAndStore().catch((error) => console.error("[ssr-cache] rafraichissement", error)));
        return stamped(cached, "stale", age);
      }
      why = "expired";
    }
  }
  const fresh = await renderAndStore();
  // Diagnostic a la demande (en-tete x-ssr-debug) : l'entree ecrite est-elle relue aussitot ?
  // Certains hebergements exposent l'API de cache sans rien garder.
  if (request.headers.has("x-ssr-debug")) {
    try {
      why += (await cache.match(new Request(key))) ? ",kept" : ",lost";
    } catch {
      why += ",error";
    }
  }
  return stamped(fresh, "miss", undefined, why);
}
