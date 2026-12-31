/**
 * Gardiens montrés sur une page ville : six au plus, choisis avant l'envoi (lot DATA3, 31/12/2026).
 * Avant, la page recevait 400 profils pour en afficher six, dans son code et par le relais des visiteurs.
 *
 * Ordre (lot VIL7, 31/12/2026) : photo et profil rempli à 60 % au moins, puis photo seule, puis le reste.
 * À chaque rang : la commune, les gardiens à 30 km au plus, les plus éloignés, et le profil le plus
 * rempli en tête. Un gardien qui intervient sans habiter la commune n'est jamais présenté comme habitant.
 */
import { supabase } from "@/integrations/supabase/client";
import { buildCityIlikeOrFilter, pickNearbySitters, type NearbySitterCandidate } from "@/lib/cityProximity";
import { postalMatchesDepartment } from "@/lib/postalDepartment";
import { readShown } from "@/lib/visitorReads";

const GRID_SIZE = 6;
/** Seuil déjà demandé pour postuler à une garde. */
const FILLED = 60;
const CLOSE_KM = 30;
// Boîte englobante large (~250 km) : le rayon déclaré maximal observé est 200 km.
const LAT_DELTA = 2.5;
const LNG_DELTA = 3.5;
const COLUMNS = "id, first_name, avatar_url, city, postal_code, identity_verified, profile_completion";

export interface CitySittersAsk {
  city: string;
  /** Communes agrégées par la page (île, métropole) : les résidents y sont cherchés. */
  aggregateCities?: string[] | null;
  departmentCode?: string | null;
  cityLat?: number | null;
  cityLng?: number | null;
}
export interface CitySitter { id: string; first_name: string | null; avatar_url: string | null; city: string | null; identity_verified: boolean | null; nearby: boolean; /** Animaux, puis un détail du profil. Vide si rien n'est rempli. */ facts: string[] }
interface Row { id: string; first_name: string | null; avatar_url: string | null; city: string | null; postal_code: string | null; identity_verified: boolean | null; profile_completion: number | null }
type Candidate = Row & NearbySitterCandidate;

interface Ranked { row: Row; km: number | null }

const showcaseRank = ({ row }: Ranked) => (!row.avatar_url ? 2 : (row.profile_completion ?? 0) >= FILLED ? 0 : 1);
const placeRank = ({ km }: Ranked) => (km === null ? 0 : km <= CLOSE_KM ? 1 : 2);
/** `km` nul : le gardien habite la commune. */
export function compareSitters(a: Ranked, b: Ranked): number {
  return showcaseRank(a) - showcaseRank(b)
    || placeRank(a) - placeRank(b)
    || (b.row.profile_completion ?? 0) - (a.row.profile_completion ?? 0)
    || Number(b.row.identity_verified === true) - Number(a.row.identity_verified === true)
    || (a.km ?? 0) - (b.km ?? 0)
    || a.row.id.localeCompare(b.row.id);
}
const shown = (r: Row, nearby: boolean, facts: string[]): CitySitter =>
  ({ id: r.id, first_name: r.first_name, avatar_url: r.avatar_url, city: r.city, identity_verified: r.identity_verified, nearby, facts });

/** Ce que la fiche publique dit déjà, en deux lignes au plus (lot VIL8). Une réponse vide ne montre rien. */
export interface SitterDetails { animal_types: string[] | null; work_during_sit: string | null; guard_experience: string | null; has_vehicle: boolean | null; sitter_type: string | null }
const ANIMALS = ["Chiens", "Chats", "Oiseaux", "NAC", "Chevaux", "Animaux de ferme"];
const PRESENCE: Record<string, string> = {
  full_remote: "En télétravail pendant la garde",
  partial_remote: "En télétravail une partie de la journée",
  on_site: "Sur place toute la journée",
  out_daytime: "En activité la journée, là le soir et la nuit",
};
const EXPERIENCE: Record<string, string> = { "1-5 gardes": "Déclare 1 à 5 gardes", "5-20 gardes": "Déclare 5 à 20 gardes", "20+ gardes": "Déclare plus de 20 gardes" };
const lowerWord = (a: string) => (a === "NAC" ? a : a.toLowerCase());
export function sitterFacts(d: SitterDetails | undefined): string[] {
  if (!d) return [];
  const own = d.animal_types ?? [];
  const kinds = ANIMALS.filter((a) => own.includes(a));
  const animals = own.includes("Tous") || kinds.length === ANIMALS.length ? "Tous les animaux"
    : kinds.length > 3 ? `${kinds[0]}, ${kinds.slice(1, 3).map(lowerWord).join(", ")} et d'autres animaux`
      : kinds.map((a, i) => (i === 0 ? a : lowerWord(a))).join(", ").replace(/, ([^,]+)$/, " et $1");
  const detail = PRESENCE[d.work_during_sit ?? ""]
    ?? (d.sitter_type === "Retraité" ? "À la retraite" : null)
    ?? EXPERIENCE[d.guard_experience ?? ""]
    ?? (d.work_during_sit === "flexible" ? "S'adapte au rythme de la maison" : d.has_vehicle ? "Se déplace en voiture" : "");
  return [animals, detail].filter(Boolean);
}
async function readDetails(ids: string[]): Promise<Map<string, SitterDetails>> {
  if (ids.length === 0) return new Map();
  const { data, error } = await supabase.from("public_sitter_profiles")
    .select("user_id, animal_types, work_during_sit, guard_experience, has_vehicle, sitter_type").in("user_id", ids);
  // Sans ces lignes, les cartes gardent la photo, le prénom et la commune.
  return error ? new Map() : new Map((data ?? []).map((r) => [r.user_id as string, r as unknown as SitterDetails]));
}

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
    .order("profile_completion", { ascending: false, nullsFirst: false })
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
      .order("profile_completion", { ascending: false, nullsFirst: false })
      .limit(200),
    located ? readCandidates(cityLat, cityLng) : [],
  ]);
  if (own.error) throw own.error;
  // Le code postal écarte les homonymes hors département (Saint-Denis du 93, Saint-Denis de La Réunion).
  const residents = ((own.data ?? []) as unknown as Row[]).filter((s) => postalMatchesDepartment(s.postal_code, departmentCode));
  const nearby = located ? pickNearbySitters(candidates, {
    city, aggregateCities: communes.length ? communes : null, departmentCode, cityLat, cityLng,
    excludeIds: new Set(residents.map((r) => r.id)), limit: Infinity,
  }) : [];
  const ranked: Ranked[] = [...residents.map((row) => ({ row, km: null })), ...nearby.map((row) => ({ row, km: row.distance_km }))];
  const six = ranked.sort(compareSitters).slice(0, GRID_SIZE);
  const details = await readDetails(six.map(({ row }) => row.id));
  return six.map(({ row, km }) => shown(row, km !== null, sitterFacts(details.get(row.id))));
}

/** Dans une page : le relais du site choisit les six profils, les autres ne quittent pas la base. */
export const loadCitySitters = (ask: CitySittersAsk): Promise<CitySitter[]> => readShown("ville", { ...ask }, () => readCitySitters(ask));
