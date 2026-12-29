/**
 * Lot ENV1 : lecture des réponses à la lettre du troisième jour pour
 * /admin/envies. Règles pures : admin_member_envies rend une ligne par réponse,
 * tout le calcul est ici.
 */
import { cleanEnvies, ENVIES, type Envie } from "../../../supabase/functions/_shared/envies.ts";
import { haversineKm } from "@/lib/cityProximity";

export const ENVIES_DAYS = 30;
/** Un même coin : 30 km autour d'un membre. */
export const AREA_KM = 30;
/** À partir de trois envies de sortie au même endroit, on le dit en tête. */
export const HIGHLIGHT_MIN = 3;

interface Point { lat: number; lng: number }
export interface EnviesRow { id: string; name: string; city: string | null; point: Point | null; envies: Envie[]; word: string | null; at: string }
export interface EnviesData { sent: number; rows: EnviesRow[]; outings: Point[] }
export interface Area { label: string; members: EnviesRow[]; counts: Record<Envie, number>; outing: boolean }

const point = (r: Record<string, unknown>): Point | null => {
  if (r.lat == null || r.lng == null) return null;
  const lat = Number(r.lat); const lng = Number(r.lng);
  return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
};

export function normalizeEnvies(raw: unknown): EnviesData {
  const o = (raw ?? {}) as Record<string, any>;
  const rows = (Array.isArray(o.rows) ? o.rows : []).map((r: Record<string, any>): EnviesRow => ({
    id: String(r.id ?? ""), name: String(r.first_name ?? "").trim() || "Membre sans prénom", city: String(r.city ?? "").trim() || null,
    point: point(r), envies: cleanEnvies(r.envies), word: String(r.word ?? "").trim() || null, at: String(r.answered_at ?? ""),
  })).filter((r: EnviesRow) => r.id && r.envies.length > 0);
  return { sent: Number(o.sent) || 0, rows, outings: (Array.isArray(o.outings) ? o.outings : []).map(point).filter((p: Point | null): p is Point => p !== null) };
}

export const countEnvies = (rows: readonly EnviesRow[]): Record<Envie, number> =>
  Object.fromEntries(ENVIES.map((e) => [e, rows.filter((r) => r.envies.includes(e)).length])) as Record<Envie, number>;

const near = (a: Point, b: Point) => haversineKm(a.lat, a.lng, b.lat, b.lng) <= AREA_KM;

/** Commune la plus citée du groupe ; à égalité, la première dans l'ordre alphabétique. */
function areaLabel(members: readonly EnviesRow[]): string {
  const seen = new Map<string, number>();
  for (const m of members) if (m.city) seen.set(m.city, (seen.get(m.city) ?? 0) + 1);
  return [...seen].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "fr"))[0]?.[0] ?? "Commune à préciser";
}

/**
 * Regroupe les membres proches : le point qui a le plus de membres à 30 km
 * forme un groupe, puis on recommence avec les autres. Chaque membre compte
 * une fois. Les membres seuls ou sans commune forment « Ailleurs ».
 */
export function buildAreas(data: EnviesData): { areas: Area[]; elsewhere: Area | null } {
  let left = data.rows.filter((r) => r.point);
  const alone = data.rows.filter((r) => !r.point);
  const areas: Area[] = [];
  while (left.length > 0) {
    const groups = left.map((c) => left.filter((r) => near(c.point!, r.point!)));
    const i = groups.reduce((best, g, k) => (g.length > groups[best].length ? k : best), 0);
    if (groups[i].length < 2) { alone.push(...left); break; }
    const members = groups[i];
    const center = left[i].point!;
    areas.push({ label: areaLabel(members), members, counts: countEnvies(members), outing: data.outings.some((o) => near(center, o)) });
    left = left.filter((r) => !members.includes(r));
  }
  return { areas, elsewhere: alone.length > 0 ? { label: "Ailleurs", members: alone, counts: countEnvies(alone), outing: true } : null };
}

/** Le coin où lancer une sortie : au moins trois envies, aucune sortie prévue. */
export function outingToLaunch(areas: readonly Area[]): Area | null {
  return [...areas].filter((a) => !a.outing && a.counts.sortie >= HIGHLIGHT_MIN).sort((a, b) => b.counts.sortie - a.counts.sortie)[0] ?? null;
}

/** L'envie la plus forte d'un coin, à mettre en valeur dans sa ligne. */
export function topEnvie(counts: Record<Envie, number>): Envie | null {
  const max = Math.max(...ENVIES.map((e) => counts[e]));
  return max >= 2 ? ENVIES.find((e) => counts[e] === max) ?? null : null;
}
