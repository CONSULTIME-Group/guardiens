/**
 * Lot SORT15 (22/12/2026) : choisir le lieu d'une sortie. Recherche et adresse
 * d'un point par le service public de géocodage de la Géoplateforme (IGN),
 * sans clé, le même hôte que le fond de carte (src/lib/mapTiles.ts).
 */
const BASE = "https://data.geopf.fr/geocodage";
const TIMEOUT_MS = 6000;
export const PLACE_QUERY_MIN = 3;

export interface PlaceHit {
  name: string;
  city: string;
  postalCode: string;
  lat: number;
  lng: number;
}

interface Feature {
  geometry?: { type?: string; coordinates?: unknown };
  properties?: Record<string, unknown>;
}

const first = (v: unknown): string => {
  const x = Array.isArray(v) ? v[0] : v;
  return typeof x === "string" ? x.trim() : "";
};

/** Une ligne du service, adresse ou lieu nommé ; null quand la commune manque. */
export function placeFromFeature(feature: Feature): PlaceHit | null {
  const p = feature.properties ?? {};
  const c = feature.geometry?.coordinates;
  if (feature.geometry?.type !== "Point" || !Array.isArray(c)) return null;
  const [lng, lat] = c.map(Number);
  const name = first(p.toponym) || first(p.name);
  const isTown = Array.isArray(p.category) && p.category.includes("commune");
  const city = first(p.city) || (isTown ? name : "");
  if (!name || !city || !Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return { name, city, postalCode: first(p.postcode), lat, lng };
}

/** Résultats sans doublon : un même nom dans une même commune ne sort qu'une fois. */
export function placesFromResponse(body: unknown, limit = 5): PlaceHit[] {
  const features = (body as { features?: Feature[] } | null)?.features ?? [];
  const seen = new Set<string>();
  const out: PlaceHit[] = [];
  for (const f of features) {
    const hit = placeFromFeature(f);
    if (!hit) continue;
    const key = `${hit.name}|${hit.postalCode}`.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(hit);
    if (out.length === limit) break;
  }
  return out;
}

async function call(path: string, params: Record<string, string>): Promise<unknown> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${BASE}/${path}?${new URLSearchParams(params)}`, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`geocodage_${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

/** Lieux, rues et communes, les plus proches du membre d'abord. La position envoyée est arrondie à 1 km environ. */
export async function searchPlaces(query: string, near: { lat: number; lng: number } | null): Promise<PlaceHit[]> {
  const q = query.trim();
  if (q.length < PLACE_QUERY_MIN) return [];
  const params: Record<string, string> = { q, limit: "8", index: "poi,address" };
  if (near) { params.lat = near.lat.toFixed(2); params.lon = near.lng.toFixed(2); }
  return placesFromResponse(await call("search", params));
}

/** Rue et commune d'un point touché sur la carte. */
export async function placeAtPoint(lat: number, lng: number): Promise<PlaceHit | null> {
  const params = { lat: String(lat), lon: String(lng), limit: "2", index: "address" };
  return placesFromResponse(await call("reverse", params), 1)[0] ?? null;
}
