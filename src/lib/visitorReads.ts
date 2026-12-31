/**
 * Lot DATA1 (30/12/2026) : les listes de membres d'un visiteur sans compte se lisent par le site.
 *
 * Dans le navigateur, la lecture d'un visiteur part sur /api/lecture (src/lib/visitorReads.server.ts),
 * qui présente le laissez-passer à la base. Un membre connecté lit la base en direct, comme avant. Aucune page ne change.
 */
export const VISITOR_READ_PATH = "/api/lecture";
/** Une adresse très longue (un paquet de 150 identifiants) part dans le corps : le relais lui ajoute ses propres en-têtes. */
export const LONG_READ = "longue";
const LONG_FROM = 4_000;
export const VISITOR_TABLES = [
  "public_profiles", "public_sitter_profiles", "public_owner_profiles", "public_helpers", "public_pets",
  "owner_gallery", "city_guide_places",
] as const;
export const VISITOR_RPCS = ["search_sitter_pool", "search_sitter_pool_mobile", "search_sitter_country_counts"] as const;

const GUARDED = new RegExp(`^/rest/v1/(?:(${VISITOR_TABLES.join("|")})|rpc/(${VISITOR_RPCS.join("|")}))$`);

/** Chemin gardé d'une adresse de la base (« public_profiles?select=… »), ou null. */
export function guardedPath(url: string, base: string): string | null {
  if (!base || !url.startsWith(base)) return null;
  const u = new URL(url);
  return GUARDED.test(u.pathname) ? `${u.pathname.slice("/rest/v1/".length)}${u.search}` : null;
}

const urlOf = (input: RequestInfo | URL): string => (typeof input === "string" ? input : input instanceof URL ? input.href : input.url);

type FetchHost = { fetch: typeof fetch; __visitorReads?: boolean };

/** Pose l'aiguillage dans le navigateur. Sans réponse du relais, la lecture part en direct, comme avant ce lot. */
export function installVisitorReads(host: FetchHost, base: string, publicKey: string): void {
  if (host.__visitorReads || !base || !publicKey) return;
  host.__visitorReads = true;
  const direct = host.fetch.bind(host);
  host.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const path = guardedPath(urlOf(input), base);
    if (!path) return direct(input, init);
    const headers = new Headers(init?.headers ?? (input instanceof Request ? input.headers : undefined));
    const bearer = headers.get("authorization");
    if (bearer && bearer !== `Bearer ${publicKey}`) return direct(input, init);
    const own = new Headers();
    for (const name of ["accept", "accept-profile", "content-profile", "content-type", "prefer", "range", "range-unit"]) {
      const value = headers.get(name);
      if (value) own.set(name, value);
    }
    const method = init?.method ?? "GET";
    const long = method === "GET" && path.length > LONG_FROM;
    try {
      const res = await direct(`${VISITOR_READ_PATH}/${long ? LONG_READ : path}`, {
        method: long ? "POST" : method, headers: own, body: long ? path : init?.body, signal: init?.signal, credentials: "omit",
      });
      // Seule une réponse signée du relais compte : une page d'erreur de l'hébergement ne devient pas une donnée.
      if (res.headers.has("x-lecture")) return res;
    } catch (error) {
      if (init?.signal?.aborted) throw error;
    }
    return direct(input, init);
  };
}

/** Lots DATA3 et DATA4 : ce qu'une page montre, choisi par le relais. */
export type ShownKind = "ville" | "departement" | "secteur" | "entraide";

/** Dans le navigateur, le relais rend le résultat affiché. Au rendu serveur, ou sans relais, lecture directe. */
export async function readShown<T>(kind: ShownKind, ask: Record<string, unknown>, direct: () => Promise<T>): Promise<T> {
  if (typeof window === "undefined" || !(window as unknown as FetchHost).__visitorReads) return direct();
  const res = await fetch(`${VISITOR_READ_PATH}/${kind}`, {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(ask), credentials: "omit",
  }).catch(() => null);
  // Seule une réponse signée du relais compte, comme plus haut.
  if (!res?.headers.has("x-lecture")) return direct();
  if (!res.ok) throw new Error(`Lecture ${kind} : ${res.status}`);
  return (await res.json()) as T;
}
