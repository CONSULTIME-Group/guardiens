/**
 * Lot SSR-D (20/12/2026) : annonces de /annonces lues pendant le rendu serveur.
 *
 * La recherche (SearchSitter) lit ses annonces dans un effet : le serveur rendait donc la page
 * sans aucune carte. Cette lecture, la même que le script de lecture anticipée du lot perf 3
 * (LISTINGS_PREFETCH_SPEC, parité avec loadSitBase verrouillée par src/__tests__/perf3/), est
 * faite par le serveur ; ses annonces partent dans le HTML (cartes, compteurs, ItemList), puis
 * sont remises à la recherche du navigateur, qui s'épargne ses propres lectures quand elles ont
 * moins d'une minute (takeListingsPrefetch).
 *
 * Le navigateur ne lance jamais cette lecture : il reprend celle du serveur, ou laisse la
 * recherche lire comme avant (navigation dans le site, membre connecté).
 */
import { useQuery } from "@tanstack/react-query";
import { LISTINGS_PREFETCH_SPEC, PREFETCH_MAX_IDS, PREFETCH_PAGE } from "../../scripts/vite-plugin-listings-prefetch.mjs";
import { isListingsPrefetch, type ListingsPrefetch } from "@/lib/listingsPrefetch";

type Spec = { table: string; select: string; query: string; key?: string; ids?: "owner" | "property" };
const SPEC = LISTINGS_PREFETCH_SPEC as Record<string, Spec>;
const SECOND_WAVE = ["owners", "gallery", "pets", "reviews", "badges", "ownerProfs"] as const;
const clean = (s: string) => s.replace(/\s+/g, "");
const uniq = (list: unknown[]) => [...new Set(list.filter((v): v is string => typeof v === "string" && v.length > 0))];

export const LISTINGS_SEED_KEY = ["annonces-seed"] as const;

/** Mêmes lectures que le script du lot perf 3. null si une lecture échoue ou dépasse ses bornes. */
export async function fetchListingsSeed(fetchImpl: typeof fetch = fetch): Promise<ListingsPrefetch | null> {
  const base = String(import.meta.env.VITE_SUPABASE_URL ?? "").replace(/\/+$/, "");
  const key = String(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? "");
  if (!base || !key) return null;
  const page = `&offset=0&limit=${PREFETCH_PAGE}`;
  const headers = { apikey: key, Authorization: `Bearer ${key}`, Accept: "application/json" };
  const get = async (path: string): Promise<any[]> => {
    const res = await fetchImpl(`${base}/rest/v1/${path}`, { headers });
    if (!res.ok) throw new Error("http");
    const rows = await res.json();
    if (!Array.isArray(rows) || rows.length >= PREFETCH_PAGE) throw new Error("rows");
    return rows;
  };
  const first = (k: "open" | "closed") => `${SPEC[k].table}?select=${clean(SPEC[k].select)}&${SPEC[k].query}${page}`;
  try {
    const [open, closed] = await Promise.all([get(first("open")), get(first("closed"))]);
    const items = [...open, ...closed];
    const ids = { owner: uniq(items.map((x) => x.user_id)), property: uniq(items.map((x) => x.property_id)) };
    if (ids.owner.length > PREFETCH_MAX_IDS || ids.property.length > PREFETCH_MAX_IDS) return null;
    const second = await Promise.all(
      SECOND_WAVE.map((k) => {
        const s = SPEC[k];
        const list = ids[s.ids as "owner" | "property"];
        if (!list.length) return Promise.resolve([] as any[]);
        return get(`${s.table}?select=${clean(s.select)}&${s.key}=in.(${list.join(",")})&${s.query}${page}`);
      }),
    );
    const out: Record<string, any[]> = { open, closed };
    SECOND_WAVE.forEach((k, i) => { out[k] = second[i]; });
    return isListingsPrefetch(out) ? out : null;
  } catch {
    return null;
  }
}

/** Annonces lues par le serveur, reprises telles quelles par le navigateur (jamais relues ici). */
export function useListingsSeed(): { seed: ListingsPrefetch | null; readAt: number } {
  const { data, dataUpdatedAt } = useQuery({
    queryKey: LISTINGS_SEED_KEY,
    queryFn: () => fetchListingsSeed(),
    enabled: typeof window === "undefined",
    staleTime: Infinity,
  });
  return { seed: data ?? null, readAt: dataUpdatedAt };
}

/** Remet les annonces du serveur à la recherche, une fois, si rien d'autre ne l'a déjà fait. */
export function handOverListingsSeed(seed: ListingsPrefetch | null, readAt: number): void {
  if (typeof window === "undefined" || !seed) return;
  const w = window as unknown as { __GUARDIENS_LISTINGS__?: unknown; __guardiensSeedHandedOver?: boolean };
  if (w.__guardiensSeedHandedOver || w.__GUARDIENS_LISTINGS__) return;
  w.__guardiensSeedHandedOver = true;
  w.__GUARDIENS_LISTINGS__ = { at: readAt, p: Promise.resolve(seed) };
}
