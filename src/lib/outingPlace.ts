/** Lot SORT15 : où se tient une sortie, à quelle distance, et comment s'y rendre. */
import { haversineKm } from "@/lib/cityProximity";
import type { PublicOuting } from "@/lib/outings";

/** Une sortie est « près de chez vous » jusqu'à cette distance. */
export const OUTING_NEAR_KM = 30;

type Placed = Pick<PublicOuting, "place_kind" | "place_lat" | "place_lng" | "place_exact">;
export interface HomePoint { latitude?: number | null; longitude?: number | null }

export function outingPoint(outing: Placed): [number, number] | null {
  if (outing.place_kind === "online" || typeof outing.place_lat !== "number" || typeof outing.place_lng !== "number") return null;
  return [outing.place_lat, outing.place_lng];
}

export function outingDistanceKm(outing: Placed, home: HomePoint | null | undefined): number | null {
  const point = outingPoint(outing);
  if (!point || typeof home?.latitude !== "number" || typeof home?.longitude !== "number") return null;
  return haversineKm(home.latitude, home.longitude, point[0], point[1]);
}

/** « à 300 m », « à 8 km » ; un point arrondi s'arrête à « à moins de 2 km ». */
export function distanceLabel(km: number | null, exact: boolean): string | null {
  if (km === null) return null;
  if (!exact && km < 2) return "à moins de 2 km";
  if (km < 0.95) return `à ${Math.max(100, Math.round(km * 10) * 100)} m`;
  return `à ${Math.round(km)} km`;
}

/** Près de chez vous : par la distance quand elle est connue, sinon par le département. */
export function isNearOuting(outing: Placed & Pick<PublicOuting, "postal_code">, home: HomePoint | null | undefined, postalCode: string): boolean {
  if (outing.place_kind === "online") return true;
  const km = outingDistanceKm(outing, home);
  if (km !== null) return km <= OUTING_NEAR_KM;
  return !postalCode || outing.postal_code.slice(0, 2) === postalCode.slice(0, 2);
}

/** Itinéraire vers le point exact d'un lieu public ; null pour un quartier. */
export function directionsUrl(outing: Placed): string | null {
  const point = outingPoint(outing);
  if (!point || !outing.place_exact) return null;
  return `https://www.google.com/maps/dir/?api=1&destination=${point[0]},${point[1]}`;
}
