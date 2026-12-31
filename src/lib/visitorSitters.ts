/**
 * Lot RCH14 (31/12/2026, accord de Jérémie sur la maquette) : sans compte, la recherche de gardiens
 * montre six profils et un nombre. Le choix se fait sur le serveur (/api/lecture/proches) :
 * les autres profils ne quittent jamais la base, le flou de la page est un dessin.
 */
import { sanitizeBioForCard } from "@/lib/sanitizeBio";
import { cardQuote } from "@/lib/cardQuote";
import { haversineDistance } from "@/utils/geo";
import { formatCityLabel } from "@/lib/cityLabel";
import { capitalizeFirstName, publicFirstName } from "@/lib/displayName";

export const VISITOR_SITTERS_SHOWN = 6;
/** Rayon de la recherche d'un membre : le nombre annoncé avant l'inscription est celui qu'il retrouve après. */
export const NEARBY_KM = 30;
/** Quand 30 km ne remplissent pas les six places. */
export const WIDE_KM = 50;
/** Une présentation compte à partir de la longueur demandée pour une fiche complète. */
const FULL_BIO = 80;
const LINE_MAX = 90;

export interface VisitorSitter { id: string; firstName: string; city: string | null; photo: string | null; line: string | null; verified: boolean }
export interface VisitorSitters { total: number; sitters: VisitorSitter[] }
export interface SitterRow {
  user_id: string; first_name: string | null; avatar_url: string | null; city: string | null; bio: string | null;
  identity_verified: boolean | null; latitude_approx: number | null; longitude_approx: number | null;
}
export interface Point { lat: number; lng: number }

/** Rang du jour : l'ordre change chaque jour entre profils de même valeur, et reste le même toute la journée. */
function dayRank(id: string, day: string): number {
  let h = 2166136261;
  for (const c of `${day}:${id}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

const GREETING = /^(?:bonjour|bonsoir|hello|salut|coucou)\b[^.!?,…]{0,30}[.!?,…]+\s*/i;
export function sitterLine(bio: string | null): string | null {
  const text = sanitizeBioForCard(bio).replace(GREETING, "");
  return cardQuote(text ? text[0].toUpperCase() + text.slice(1) : null, LINE_MAX);
}

/**
 * Un classement, jamais un filtre : photo, puis présentation, puis identité vérifiée, puis proximité
 * (10, 25, 50 km), puis rang du jour. Une petite ville montre donc tous ses gardiens.
 */
export function chooseSitters(rows: SitterRow[], center: Point | null, day: string): VisitorSitter[] {
  const ranked = rows.map((r) => {
    const km = center && r.latitude_approx != null && r.longitude_approx != null
      ? haversineDistance(center, { lat: r.latitude_approx, lng: r.longitude_approx }) : 0;
    return {
      r,
      key: [r.avatar_url ? 0 : 1, sanitizeBioForCard(r.bio).length >= FULL_BIO ? 0 : 1, r.identity_verified ? 0 : 1, km <= 10 ? 0 : km <= 25 ? 1 : 2, dayRank(r.user_id, day)],
    };
  });
  ranked.sort((a, b) => {
    const i = a.key.findIndex((v, n) => v !== b.key[n]);
    return i < 0 ? 0 : a.key[i] - b.key[i];
  });
  return ranked.slice(0, VISITOR_SITTERS_SHOWN).map(({ r }) => ({
    id: r.user_id,
    firstName: capitalizeFirstName(publicFirstName(r.first_name)) || "Gardien",
    city: formatCityLabel(r.city) || null,
    photo: r.avatar_url,
    line: sitterLine(r.bio),
    verified: !!r.identity_verified,
  }));
}

const within = (rows: SitterRow[], center: Point, km: number): SitterRow[] =>
  rows.filter((r) => r.latitude_approx != null && r.longitude_approx != null
    && haversineDistance(center, { lat: r.latitude_approx, lng: r.longitude_approx }) <= km);

/** Le nombre part du point demandé, le choix d'un point grossier : déplacer le centre ne fait pas défiler les profils. */
export function sittersAround(rows: SitterRow[], point: Point, day: string): VisitorSitters {
  const near = within(rows, point, NEARBY_KM).length;
  const km = near >= VISITOR_SITTERS_SHOWN ? NEARBY_KM : WIDE_KM;
  const center = { lat: roundTo(point.lat, 20), lng: roundTo(point.lng, 20) };
  const sitters = chooseSitters(within(rows, center, km), center, day);
  return { total: Math.max(sitters.length, within(rows, point, km).length), sitters };
}

/** Zone de lecture autour d'un point : un carré qui contient les deux cercles. */
export function nearbyBox({ lat, lng }: Point): string {
  const reach = WIDE_KM + 5;
  const dLat = reach / 110;
  const dLng = Math.min(180, reach / (110 * Math.max(0.05, Math.cos((lat * Math.PI) / 180))));
  return `latitude_approx=gte.${(lat - dLat).toFixed(3)}&latitude_approx=lte.${(lat + dLat).toFixed(3)}&longitude_approx=gte.${(lng - dLng).toFixed(3)}&longitude_approx=lte.${(lng + dLng).toFixed(3)}`;
}

const roundTo = (v: number, steps: number) => Math.round(v * steps) / steps;

/** Point demandé, au centième de degré (environ 1 km). */
export function askedPoint(params: URLSearchParams): Point | null | "invalid" {
  const [a, b] = [params.get("lat"), params.get("lng")];
  if (a === null && b === null) return null;
  const [lat, lng] = [Number(a || NaN), Number(b || NaN)];
  if (!(Math.abs(lat) <= 85 && Math.abs(lng) <= 180)) return "invalid";
  return { lat: roundTo(lat, 100), lng: roundTo(lng, 100) };
}
