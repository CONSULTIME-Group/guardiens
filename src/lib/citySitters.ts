/**
 * Gardiens montrés sur une page ville : six au plus, choisis avant l'envoi (lot DATA3, 31/12/2026).
 * Avant, la page recevait 400 profils pour en afficher six, dans son code et par le relais des visiteurs.
 *
 * Résidents d'abord, photos en tête. Sous six, complément de gardiens dont le rayon déclaré couvre la
 * commune, triés par distance (23/08/2026) : jamais présentés comme habitants.
 */
import { supabase } from "@/integrations/supabase/client";
import { buildCityIlikeOrFilter, pickNearbySitters, type NearbySitterCandidate } from "@/lib/cityProximity";
import { postalMatchesDepartment } from "@/lib/postalDepartment";
import { readShown } from "@/lib/visitorReads";

const GRID_SIZE = 6;
// Boîte englobante large (~250 km) : le rayon déclaré maximal observé est 200 km.
const LAT_DELTA = 2.5;
const LNG_DELTA = 3.5;
const COLUMNS = "id, first_name, avatar_url, city, postal_code, identity_verified";

export interface CitySittersAsk {
  city: string;
  /** Communes agrégées par la page (île, métropole) : les résidents y sont cherchés. */
  aggregateCities?: string[] | null;
  departmentCode?: string | null;
  cityLat?: number | null;
  cityLng?: number | null;
}
export interface CitySitter { id: string; first_name: string | null; avatar_url: string | null; city: string | null; identity_verified: boolean | null; nearby: boolean }
interface Row { id: string; first_name: string | null; avatar_url: string | null; city: string | null; postal_code: string | null; identity_verified: boolean | null }
type Candidate = Row & NearbySitterCandidate;

const photoFirst = <T extends Row>(rows: T[]): T[] => [...rows].sort((a, b) => Number(Boolean(b.avatar_url)) - Number(Boolean(a.avatar_url)));
const shown = (r: Row, nearby: boolean): CitySitter =>
  ({ id: r.id, first_name: r.first_name, avatar_url: r.avatar_url, city: r.city, identity_verified: r.identity_verified, nearby });

async function readCandidates(lat: number, lng: number): Promise<Candidate[]> {
  const { data, error } = await supabase
    .from("public_profiles")
    .select(`${COLUMNS}, latitude_approx, longitude_approx`)
    .in("role", ["sitter", "both"])
    .not("first_name", "is", null)
    .not("latitude_approx", "is", null)
    .not("longitude_approx", "is", null)
    .gte("latitude_approx", lat - LAT_DELTA).lte("latitude_approx", lat + LAT_DELTA)
    .gte("longitude_approx", lng - LNG_DELTA).lte("longitude_approx", lng + LNG_DELTA)
    .order("avatar_url", { nullsFirst: false })
    .limit(400);
  if (error || !data?.length) return [];
  const rows = data as unknown as Omit<Candidate, "geographic_radius">[];
  const { data: radii, error: radiiError } = await supabase
    .from("public_sitter_profiles").select("user_id, geographic_radius").in("user_id", rows.map((r) => r.id)).gt("geographic_radius", 0);
  if (radiiError) return [];
  const radius = new Map((radii ?? []).map((r) => [r.user_id as string, r.geographic_radius as number]));
  return rows.map((r) => ({ ...r, geographic_radius: radius.get(r.id) ?? null }));
}

/** Lecture en base : rendu des pages et relais des visiteurs. Rejette si les résidents ne se lisent pas. */
export async function readCitySitters({ city, aggregateCities, departmentCode, cityLat, cityLng }: CitySittersAsk): Promise<CitySitter[]> {
  const communes = (aggregateCities ?? []).map((c) => c.trim()).filter(Boolean);
  const orFilter = buildCityIlikeOrFilter(communes);
  const base = supabase.from("public_profiles").select(COLUMNS).in("role", ["sitter", "both"]);
  const located = typeof cityLat === "number" && typeof cityLng === "number";
  const [own, candidates] = await Promise.all([
    (orFilter ? base.or(orFilter) : base.ilike("city", `%${city}%`))
      .not("first_name", "is", null)
      // Les profils sans photo restent éligibles, comme dans le compteur de la page.
      .order("avatar_url", { nullsFirst: false })
      .limit(24),
    located ? readCandidates(cityLat, cityLng) : [],
  ]);
  if (own.error) throw own.error;
  // Le code postal écarte les homonymes hors département (Saint-Denis du 93, Saint-Denis de La Réunion).
  const residents = photoFirst(((own.data ?? []) as unknown as Row[]).filter((s) => postalMatchesDepartment(s.postal_code, departmentCode))).slice(0, GRID_SIZE);
  const nearby = located ? photoFirst(pickNearbySitters(candidates, {
    city, aggregateCities: communes.length ? communes : null, departmentCode, cityLat, cityLng,
    excludeIds: new Set(residents.map((r) => r.id)), limit: GRID_SIZE - residents.length,
  })) : [];
  return [...residents.map((r) => shown(r, false)), ...nearby.map((r) => shown(r, true))];
}

/** Dans une page : le relais du site choisit les six profils, les autres ne quittent pas la base. */
export const loadCitySitters = (ask: CitySittersAsk): Promise<CitySitter[]> => readShown("ville", { ...ask }, () => readCitySitters(ask));
