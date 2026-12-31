/**
 * Lot DATA4 (31/12/2026) : les personnes prêtes à aider.
 * Un membre lit toute la liste, comme avant. Sans compte, la page reçoit les quatre personnes affichées,
 * des nombres et un compte par secteur pour la carte : le choix se fait sur le serveur (/api/lecture/entraide).
 */
import type { PublicHelper } from "@/components/entraide/EntraideCards";
import { supabase } from "@/integrations/supabase/client";
import { distanceFrom, NEARBY_THRESHOLD_KM, type Origin } from "@/lib/entraideHubModel";
import { ACTIVE_WINDOW_DAYS, HELPERS_FIRST_SHOWN } from "@/lib/entraideIdeas";
import { sortHelpers } from "@/lib/helperDisplay";
import { readPagesOneByOne } from "@/lib/sitterSearchEnrichment";
import { readShown } from "@/lib/visitorReads";

export interface HelperSector { lat: number; lng: number; count: number }
/** Sans compte, une distance arrondie remplace la position. */
export type ShownHelper = PublicHelper & { distance: number | null };
export interface HelpersShown {
  /** Toutes les personnes, puis celles à moins de 30 km du lieu (toutes sans lieu), puis les actives parmi elles. */
  total: number;
  near: number;
  active: number;
  helpers: ShownHelper[];
  sectors: HelperSector[];
}

/** Toutes les personnes, page par page : la base rend mille lignes au plus par lecture. */
export async function readHelpers(): Promise<PublicHelper[]> {
  const { data, error } = await readPagesOneByOne((from, to) => supabase.from("public_helpers")
    .select("id, first_name, avatar_url, city, latitude_approx, longitude_approx, helps_with, competences, last_active_on")
    .order("id", { ascending: true }).range(from, to));
  if (error) throw error;
  return ((data ?? []) as PublicHelper[]).filter((row) => row.id && row.first_name);
}

export function countActive(helpers: readonly PublicHelper[], now = Date.now()): number {
  const since = now - ACTIVE_WINDOW_DAYS * 86_400_000;
  return helpers.filter((h) => h.last_active_on && Date.parse(`${h.last_active_on.slice(0, 10)}T00:00:00Z`) >= since).length;
}

const helperKm = (origin: Origin) => (h: PublicHelper) => distanceFrom(origin, h.latitude_approx, h.longitude_approx);
export const nearHelpers = (helpers: PublicHelper[], origin: Origin): PublicHelper[] =>
  origin ? helpers.filter((h) => (helperKm(origin)(h) ?? Infinity) <= NEARBY_THRESHOLD_KM) : helpers;

const to = (v: number, steps: number) => Math.round(v * steps) / steps;

/** Un nombre par carré d'un demi-degré (environ 50 km), posé à 10 km près. */
export function helperSectors(helpers: readonly PublicHelper[]): HelperSector[] {
  const cells = new Map<string, HelperSector>();
  for (const { latitude_approx: lat, longitude_approx: lng } of helpers) {
    if (lat === null || lng === null) continue;
    const key = `${Math.round(lat * 2)}:${Math.round(lng * 2)}`;
    const cell = cells.get(key) ?? { lat: 0, lng: 0, count: 0 };
    cells.set(key, { lat: cell.lat + lat, lng: cell.lng + lng, count: cell.count + 1 });
  }
  return [...cells.values()].map((c) => ({ lat: to(c.lat / c.count, 10), lng: to(c.lng / c.count, 10), count: c.count }));
}

/** Les nombres partent du lieu demandé, le choix d'un point grossier : déplacer le lieu ne fait pas défiler les personnes. */
export function chooseHelpers(helpers: PublicHelper[], place: Origin): HelpersShown {
  const near = nearHelpers(helpers, place);
  const coarse: Origin = place && [to(place[0], 20), to(place[1], 20)];
  const km = helperKm(coarse);
  const shown = sortHelpers(helpers, coarse ? km : null).slice(0, HELPERS_FIRST_SHOWN);
  return {
    total: helpers.length, near: near.length, active: countActive(near), sectors: helperSectors(helpers),
    helpers: shown.map((h) => {
      const d = km(h);
      return { ...h, latitude_approx: null, longitude_approx: null, distance: d === null ? null : Math.round(d) };
    }),
  };
}

export const readHelpersShown = async (place: Origin): Promise<HelpersShown> => chooseHelpers(await readHelpers(), place);

/** Dans une page sans compte, le relais choisit. Le lieu part au centième de degré (environ 1 km). */
export const loadHelpersShown = (place: Origin): Promise<HelpersShown> => {
  const point: Origin = place && [to(place[0], 100), to(place[1], 100)];
  return readShown("entraide", point ? { lat: point[0], lng: point[1] } : {}, () => readHelpersShown(point));
};

/** Secteurs réunis quand leurs pastilles se toucheraient à l'écran, les plus peuplés d'abord. */
export function groupSectors(sectors: readonly HelperSector[], zoom: number, gapPx = 36): HelperSector[] {
  const perDegree = (256 * 2 ** zoom) / 360;
  const groups: HelperSector[] = [];
  for (const s of [...sectors].sort((a, b) => b.count - a.count)) {
    const near = groups.find((g) => Math.hypot((g.lng - s.lng) * perDegree, ((g.lat - s.lat) * perDegree) / Math.cos((g.lat * Math.PI) / 180)) < gapPx);
    if (near) near.count += s.count;
    else groups.push({ ...s });
  }
  return groups;
}
