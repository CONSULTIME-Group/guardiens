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
 *   - deux lieux de garde : l'API de cache de l'hebergement quand elle fonctionne, sinon la
 *     memoire du worker (constat du 20/12/2026 : sur l'hebergement Lovable, caches.default existe
 *     mais chaque lecture leve une erreur). La memoire est propre a chaque instance du worker,
 *     bornee en nombre et en poids, et perdue quand l'instance s'arrete ;
 *   - chaque page gardable porte x-ssr-cacheable et x-ssr-variant, pour qu'un relais place
 *     devant le site (le Worker Cloudflare de guardiens.fr) puisse la garder a son tour.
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

export const MEMORY_MAX_ENTRIES = 120;
export const MEMORY_MAX_BYTES = 24 * 1024 * 1024;

type MemoryEntry = { body: string; headers: [string, string][]; bytes: number };
const memory = new Map<string, MemoryEntry>();
let memoryBytes = 0;
// L'API de l'hebergement a leve une erreur : on ne la sollicite plus dans cette instance.
let edgeBroken = false;

/** Garde en memoire, la plus ancienne entree sort la premiere (ordre d'insertion de Map). */
const memoryCache: EdgeCache = {
  async match(key) {
    const entry = memory.get(key.url);
    if (!entry) return undefined;
    return new Response(entry.body, { status: 200, headers: entry.headers });
  },
  async put(key, response) {
    const body = await response.text();
    const bytes = body.length * 2;
    if (bytes > MEMORY_MAX_BYTES / 4) return;
    const previous = memory.get(key.url);
    if (previous) {
      memoryBytes -= previous.bytes;
      memory.delete(key.url);
    }
    memory.set(key.url, { body, headers: [...response.headers.entries()], bytes });
    memoryBytes += bytes;
    for (const [oldKey, old] of memory) {
      if (memory.size <= MEMORY_MAX_ENTRIES && memoryBytes <= MEMORY_MAX_BYTES) break;
      memory.delete(oldKey);
      memoryBytes -= old.bytes;
    }
  },
};

/** Remise a zero pour les tests. */
export function resetHtmlCacheForTests(): void {
  memory.clear();
  memoryBytes = 0;
  edgeBroken = false;
}

function edgeCache(): EdgeCache | null {
  if (edgeBroken) return null;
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

function stamped(response: Response, state: HtmlCacheState, ageSeconds?: number, why?: string, cacheable?: "m" | "d"): Response {
  const headers = new Headers(response.headers);
  headers.set("x-ssr-cache", state);
  // Motif d'un rendu a neuf (forced, empty, expired, puis kept ou lost en diagnostic) : sert a
  // lire, depuis un navigateur, pourquoi une page n'est pas sortie du cache.
  if (why) headers.set("x-ssr-cache-why", why);
  if (ageSeconds !== undefined) headers.set("x-ssr-cache-age", String(ageSeconds));
  if (cacheable && response.status === 200 && !headers.has("x-ssr-failed")) {
    headers.set("x-ssr-cacheable", String(HTML_CACHE_FRESH_SECONDS));
    headers.set("x-ssr-variant", cacheable);
  }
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
  const variant = mobile ? "m" : "d";
  let cache: EdgeCache = edgeCache() ?? memoryCache;
  const place = () => (cache === memoryCache ? "memory" : "edge");
  // Une erreur de l'API de l'hebergement : on bascule sur la memoire pour toute l'instance.
  const fallBack = (error: unknown) => {
    if (cache === memoryCache) return false;
    edgeBroken = true;
    cache = memoryCache;
    console.error("[ssr-cache] API de cache indisponible, garde en memoire", error);
    return true;
  };
  const read = async (): Promise<Response | undefined> => {
    try {
      return await cache.match(new Request(key));
    } catch (error) {
      return fallBack(error) ? await cache.match(new Request(key)) : undefined;
    }
  };
  const renderAndStore = async (): Promise<Response> => {
    const fresh = await render();
    try {
      await store(cache, key, fresh.clone());
    } catch (error) {
      if (fallBack(error)) await store(cache, key, fresh.clone()).catch(() => undefined);
    }
    return fresh;
  };
  const done = (response: Response, state: HtmlCacheState, age?: number, why?: string) => {
    const out = stamped(response, state, age, why, variant);
    out.headers.set("x-ssr-cache-store", place());
    return out;
  };

  let why = "forced";
  if (!forcedReload(request)) {
    why = "empty";
    const cached = await read();
    if (cached) {
      const renderedAt = Number(cached.headers.get("x-ssr-rendered-at") ?? 0);
      const age = Math.max(0, Math.round((Date.now() - renderedAt) / 1000));
      if (renderedAt && age <= HTML_CACHE_FRESH_SECONDS) return done(cached, "hit", age);
      const waiter = ctx as Waiter | undefined;
      if (renderedAt && age <= HTML_CACHE_STALE_SECONDS && typeof waiter?.waitUntil === "function") {
        waiter.waitUntil(renderAndStore().catch((error) => console.error("[ssr-cache] rafraichissement", error)));
        return done(cached, "stale", age);
      }
      why = "expired";
    }
  }
  const fresh = await renderAndStore();
  // Diagnostic a la demande (en-tete x-ssr-debug) : l'entree ecrite est-elle relue aussitot ?
  if (request.headers.has("x-ssr-debug")) why += (await read()) ? ",kept" : ",lost";
  return done(fresh, "miss", undefined, why);
}
