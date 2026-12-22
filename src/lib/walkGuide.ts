/**
 * Lot BAL1 (22/12/2026) : choisir le guide d'une balade quand le membre arrive
 * sans ville (« Partager une balade » du centre de récompenses). Même règle que
 * walk_guide_for en base : la commune, sinon le guide le plus proche à 25 km.
 */
import { supabase } from "@/integrations/supabase/client";
import { haversineDistance } from "@/utils/geo";

export const WALK_GUIDE_RADIUS_KM = 25;

export interface WalkGuide {
  slug: string;
  city: string;
  latitude: number | null;
  longitude: number | null;
}

export interface WalkHome {
  city: string | null;
  latitude: number | null;
  longitude: number | null;
}

/** Même clé que keys_commune_key : sans accent, sans casse, mots séparés d'une espace. */
export function communeKey(city: string | null | undefined): string {
  return (city ?? "")
    .replace(/[œŒ]/g, "o").replace(/[æÆ]/g, "a")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

export interface GuideChoice { guide: WalkGuide; km: number | null }

/** Guides du plus proche au plus lointain ; sans point connu, par ordre alphabétique. */
export function guidesByDistance(guides: WalkGuide[], home: WalkHome | null): GuideChoice[] {
  const { latitude, longitude } = home ?? {};
  const known = typeof latitude === "number" && typeof longitude === "number";
  return guides
    .map((guide) => ({
      guide,
      km: known && guide.latitude != null && guide.longitude != null
        ? haversineDistance({ lat: latitude, lng: longitude }, { lat: guide.latitude, lng: guide.longitude })
        : null,
    }))
    .sort((a, b) => (a.km ?? Infinity) - (b.km ?? Infinity) || a.guide.city.localeCompare(b.guide.city, "fr"));
}

export function guideForHome(guides: WalkGuide[], home: WalkHome | null): WalkGuide | null {
  if (!home) return null;
  const key = communeKey(home.city);
  const same = key ? guides.find((g) => communeKey(g.city) === key) : undefined;
  if (same) return same;
  const first = guidesByDistance(guides, home)[0];
  return first?.km != null && first.km <= WALK_GUIDE_RADIUS_KM ? first.guide : null;
}

export function searchGuides(choices: GuideChoice[], query: string): GuideChoice[] {
  const q = communeKey(query);
  return q ? choices.filter((c) => communeKey(c.guide.city).includes(q)) : choices;
}

const num = (v: unknown): number | null => (v == null || !Number.isFinite(Number(v)) ? null : Number(v));

export async function fetchWalkGuides(): Promise<WalkGuide[]> {
  const { data, error } = await supabase
    .from("city_guides" as never)
    .select("slug, city, latitude, longitude")
    .eq("published", true)
    .limit(1000);
  if (error) throw error;
  return ((data ?? []) as unknown as Array<Record<string, unknown>>).map((g) => ({
    slug: String(g.slug), city: String(g.city), latitude: num(g.latitude), longitude: num(g.longitude),
  }));
}

/** Commune et point du profil du membre, lus dans sa propre fiche. */
export async function fetchWalkHome(userId: string): Promise<WalkHome | null> {
  const { data, error } = await supabase.from("profiles").select("city, latitude, longitude").eq("id", userId).maybeSingle();
  if (error || !data) return null;
  return { city: data.city ?? null, latitude: num(data.latitude), longitude: num(data.longitude) };
}
