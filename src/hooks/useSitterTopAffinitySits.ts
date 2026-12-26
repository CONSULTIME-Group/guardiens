import { publicProfilesLoader } from "@/lib/batchedReads";
import { fetchOpenPublishedSits } from "@/lib/dashboardShared";
/**
 * Charge les 3 annonces les plus pertinentes pour un gardien. La préférence
 * déclarée dans alert_preferences prime, puis la distance depuis le profil,
 * puis l'affinité nationale quand aucune coordonnée n'est disponible.
 */
import { fetchMyProfile, fetchMySitterProfile } from "@/lib/myProfile";
import { useQuery } from "@tanstack/react-query";
import { sitLocationLabelLocal } from "@/lib/sitLocationLoad";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { createYieldBudget } from "@/lib/yieldToMain";
import { computeAffinityResultFull, type AffinityResult } from "@/lib/affinityScore";
import { getDeptCode } from "@/lib/departments";
import { haversineDistance } from "@/utils/geo";
import {
  rankSitterListings,
  type ListingAlertPreference,
  type ListingRankingSource,
} from "@/lib/sitterListingRank";

export interface AffinitySitCard {
  id: string;
  title: string | null;
  city: string | null;
  /** Lot L1 : localisation affichée selon la règle unique sitLocation. */
  location_label?: string;
  start_date: string | null;
  end_date: string | null;
  cover_photo_url: string | null;
  /** Photo d'un animal de l'annonce, prioritaire sur la couverture pour la
   * carte rencontre : quand une seule annonce occupe l'écran, la photo de
   * l'animal gardé est plus pertinente qu'une photo de lieu générique. */
  pet_photo_url: string | null;
  owner_first_name: string | null;
  pet_species: string[];
  /** Lot L7 : noms déclarés des animaux (public_pets), cités par le récit gardien. */
  pet_names?: string[];
  /** Lot L7b : commune de la garde, celle du propriétaire quand l'annonce n'en porte pas (même règle que sitLocation). */
  place_city?: string | null;
  affinity: AffinityResult | null;
  distance_km: number | null;
  /** Lot TDB1 : date de mise en ligne, « nouvelle garde » ne se dit que dans la semaine. */
  published_at?: string | null;
  environments: string[];
  /** Lot TDB2 : photo de la maison (annonce, puis logement), pour le nouvel accueil. */
  house_photo_url?: string | null;
}

export type { ListingRankingSource } from "@/lib/sitterListingRank";

interface Result {
  topSits: AffinitySitCard[];
  fallbackSits: AffinitySitCard[];
  /** Lot TDB2 : les huit premières gardes du même classement, pour le nouvel accueil. */
  rankedSits: AffinitySitCard[];
  /**
   * Vague 9 : une annonce "altérité" hors topSits, choisie pour la
   * découverte (espèce absente de l'expérience du gardien ou ville
   * différente). Jamais scorée à l'affichage. `null` si le pool ne
   * fournit pas de candidat honnête.
   */
  discoverySit: AffinitySitCard | null;
  hasMinimumPool: boolean;
  hasPostalCode: boolean;
  profileIncomplete: boolean;
  rankingSource: ListingRankingSource;
  totalPublished: number;
  /** Lot TDB1 : garde ouverte la plus proche, en km, calculée sur le même vivier (téléphone compris). */
  nearestKm: number | null;
  isLoading: boolean;
}

interface MatchingQueryResult {
  topSits: AffinitySitCard[];
  rankedSits?: AffinitySitCard[];
  fallbackSits: AffinitySitCard[];
  discoverySit: AffinitySitCard | null;
  totalPublished: number;
  hasPostalCode: boolean;
  profileIncomplete: boolean;
  rankingSource: ListingRankingSource;
  nearestKm: number | null;
}

/**
 * Un profil est considéré "assez complet pour scorer" dès que le gardien
 * a renseigné au moins 3 des 7 champs d'affinité. Sous ce seuil, le score
 * ne peut structurellement pas atteindre le seuil de crédibilité et le
 * cul-de-sac est causé par le profil, pas par la distance.
 */
function countAffinityFields(s: any | null | undefined): number {
  if (!s) return 0;
  const filled = (v: any) =>
    Array.isArray(v) ? v.length > 0 : v !== null && v !== undefined && v !== "";
  let n = 0;
  if (filled(s.animal_types)) n++;
  if (filled(s.life_pace)) n++;
  if (filled(s.languages)) n++;
  if (filled(s.interests)) n++;
  if (filled(s.work_during_sit)) n++;
  if (filled(s.sensitivities)) n++;
  if (filled(s.special_animal_skills)) n++;
  return n;
}

/** Lot TDB2 : une garde en tête et quatre autres, une fois les gardes déjà demandées mises de côté. */
const RANKED_SITS_LIMIT = 8;

/** Distance de la garde la plus proche, null sans point connu d'un côté ou de l'autre. */
export function nearestOpenKm(
  from: { lat: number; lng: number } | null,
  sits: ReadonlyArray<{ owner?: { latitude_approx?: number | null; longitude_approx?: number | null } | null }>,
): number | null {
  if (!from) return null;
  let best: number | null = null;
  for (const s of sits) {
    const lat = s.owner?.latitude_approx;
    const lng = s.owner?.longitude_approx;
    if (typeof lat !== "number" || typeof lng !== "number") continue;
    const km = haversineDistance(from, { lat, lng });
    if (best === null || km < best) best = km;
  }
  return best;
}

export function useSitterTopAffinitySits(): Result {
  const { user } = useAuth();
  const userId = user?.id;

  const q = useQuery<MatchingQueryResult>({
    queryKey: ["sitter-top-affinity-sits", userId],
    enabled: !!userId,
    staleTime: 10 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    queryFn: async () => {
      // 1. Profil gardien (préférences pour le score + code postal)
      // Lot P3 : profil gardien partagé (select("*") dans myProfile, ligne
      // brute transmise au moteur), plus de seconde lecture de sitter_profiles.
      const [{ data: sitter }, { data: profile }] = await Promise.all([
        fetchMySitterProfile(userId!),
        fetchMyProfile(userId!),
      ]);

      const postalCode = (profile?.postal_code as string | null) ?? null;
      const hasPostalCode = !!postalCode;
      const sitterCoords =
        typeof profile?.latitude === "number" && typeof profile?.longitude === "number"
          ? { lat: profile.latitude, lng: profile.longitude }
          : null;
      const filled = countAffinityFields(sitter);
      const profileIncomplete = filled < 3;

      // La dernière alerte active pour les gardes est la préférence déclarée
      // qui fait foi sur le tableau de bord, comme dans les emails.
      const { data: alertRow } = await supabase
        .from("alert_preferences")
        .select("zone_type, city, radius_km, departement, region_code")
        .eq("user_id", userId!)
        .eq("active", true)
        .contains("alert_types", ["gardes"])
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      // Lot de nuit (17/12/2026) : geocode_cache est réservée au service
      // (permission refusée au gardien connecté, 41 refus de lecture relevés
      // du 06 au 17/12). Le centre de l'alerte reste donc le point du profil,
      // comme dans les faits depuis le 06/12 ; aucune lecture de cette table
      // côté navigateur.
      const alertCenter = sitterCoords;
      const alert: ListingAlertPreference | null = alertRow
        ? {
            zoneType: (alertRow as any).zone_type,
            radiusKm: (alertRow as any).radius_km ?? null,
            department: getDeptCode((alertRow as any).departement ?? null),
            center: alertCenter,
          }
        : null;

      // 2. Volume réellement visible par CE gardien (lien de sortie vers la
      //    recherche + empty state honnête). Mêmes règles que le pool
      //    candidat : publiées, ouvertes aux candidatures, non terminées,
      //    hors annonces du gardien lui-même. Jamais le total brut.
      const todayIso = new Date().toISOString().slice(0, 10);
      // Lot P1b : même lecture que « Annonces autour ». Mêmes règles que
      // l'ancien pool candidat : ouvertes aux candidatures, 80 plus récentes.
      const shared = await fetchOpenPublishedSits(userId!);
      const accepting = shared.rows.filter((x: any) => x.accepting_applications === true);
      const totalPublished = accepting.length;
      const sitsAll: any[] = accepting.slice(0, 80).map((x: any) => {
        const { properties: _p, ...rest } = x;
        return { ...rest };
      });

      // Hydratation RLS-safe des propriétaires via la vue publique.
      const sitOwnerIds = Array.from(new Set(sitsAll.map((s) => s.user_id).filter(Boolean))) as string[];
      if (sitOwnerIds.length > 0) {
        const { data: ownerProfs } = await publicProfilesLoader.rows(sitOwnerIds);
        const ownerMap = new Map<string, any>();
        (ownerProfs ?? []).forEach((p: any) => ownerMap.set(p.id, p));
        sitsAll.forEach((s: any) => { s.owner = s.user_id ? ownerMap.get(s.user_id) ?? null : null; });
      }

      if (sitsAll.length === 0) {
        return {
          topSits: [] as AffinitySitCard[],
          fallbackSits: [] as AffinitySitCard[],
          discoverySit: null,
          totalPublished: totalPublished ?? 0,
          hasPostalCode,
          profileIncomplete,
          rankingSource: alert ? "alert" : sitterCoords ? "distance" : "affinity",
          nearestKm: null,
        };
      }

      // 5. Charger les animaux des propriétés du pool réduit (utile aux
      //    filtres animaux, à l'affichage des espèces et au score).
       const propertyIds = Array.from(
         new Set(sitsAll.map((s) => s.property_id).filter(Boolean)),
      ) as string[];
      const ownerIds = Array.from(
         new Set(sitsAll.map((s) => s.user_id).filter(Boolean)),
      ) as string[];

      const [petsRes, ownerProfilesRes, propertiesRes]: any[] = await Promise.all([
        propertyIds.length > 0
          ? // Lot Y2 (P3-10) : pets est réservé au propriétaire et au gardien
            // retenu, les annonces ouvertes se lisent par public_pets.
            (supabase as any)
              .from("public_pets" as any)
              .select("property_id, species, special_needs, photo_url, breed, name")
              .in("property_id", propertyIds)
          : Promise.resolve({ data: [] }),
        ownerIds.length > 0
          ? supabase
              .from("public_owner_profiles")
              .select(
                "user_id, preferred_sitter_types, home_ambiance, languages, interests, life_pace, presence_expected",
              )
              .in("user_id", ownerIds)
          : Promise.resolve({ data: [] }),
        // Voiture requise (critère d'affinité) par propriété du pool.
        propertyIds.length > 0
          ? supabase
              .from("properties")
              .select("id, car_required, cover_photo_url, photos")
              .in("id", propertyIds)
          : Promise.resolve({ data: [] }),
      ]);

      const carRequiredByProperty = new Map<string, boolean>(
        ((propertiesRes.data ?? []) as any[]).map((p) => [p.id, p.car_required === true]),
      );
      // Le logement montre des photos si la colonne photos ou la couverture
      // du logement est renseignée (signal de départage, jamais un filtre).
      const placePhotosByProperty = new Map<string, boolean>(
        ((propertiesRes.data ?? []) as any[]).map((p) => [
          p.id,
          !!p.cover_photo_url || (Array.isArray(p.photos) && p.photos.length > 0),
        ]),
      );

      const housePhotoByProperty = new Map<string, string | null>(
        ((propertiesRes.data ?? []) as any[]).map((p) => [
          p.id,
          p.cover_photo_url || (Array.isArray(p.photos) ? p.photos.find((u: unknown) => typeof u === "string" && u) : null) || null,
        ]),
      );

      const petsByProperty = new Map<
        string,
        { species: string | null; special_needs: string | null; photo_url: string | null; breed: string | null; name: string | null }[]
      >();
      for (const p of (petsRes.data ?? []) as any[]) {
        const arr = petsByProperty.get(p.property_id) ?? [];
        arr.push({ species: p.species, special_needs: p.special_needs, photo_url: p.photo_url ?? null, breed: p.breed ?? null, name: p.name ?? null });
        petsByProperty.set(p.property_id, arr);
      }
      const ownerPrefsById = new Map<string, any>(
        (ownerProfilesRes.data ?? []).map((o: any) => [o.user_id, o]),
      );

      const scored: AffinitySitCard[] = [];
      const fallback: AffinitySitCard[] = [];
      // Lot P1b : calcul découpé en tranches de 8 ms, résultats identiques.
      const tick = createYieldBudget(8);
      for (const sit of sitsAll) {
        await tick();
        const pets = petsByProperty.get(sit.property_id) ?? [];
        const ownerFirstName: string | null = sit?.owner?.first_name ?? null;
        const card: AffinitySitCard = {
          id: sit.id,
          title: sit.title,
          city: sit.city,
          location_label: sitLocationLabelLocal(sit, sit?.owner),
          start_date: sit.start_date,
          end_date: sit.end_date,
          cover_photo_url: sit.cover_photo_url,
          // Priorité à une photo d'animal sur la carte rencontre (exception
          // assumée à coverPriority : ici la photo illustre la garde, pas le
          // lieu). Repli sur la couverture du lieu si aucun animal n'en a.
          pet_photo_url: pets.find((p) => p.photo_url)?.photo_url ?? null,
          owner_first_name: ownerFirstName,
          pet_species: pets.map((p) => p.species ?? "").filter(Boolean),
          pet_names: pets.map((p) => (p.name ?? "").trim()).filter(Boolean),
          place_city: (sit.city || "").trim() || (sit?.owner?.city || "").trim() || null,
          affinity: null,
          distance_km: null,
          published_at: sit.published_at ?? sit.created_at ?? null,
          environments: Array.isArray(sit.environments) ? sit.environments : [],
          house_photo_url: sit.cover_photo_url || housePhotoByProperty.get(sit.property_id) || null,
        };
        fallback.push(card);

        if (!sitter) continue;
        const ownerPrefs = ownerPrefsById.get(sit.user_id) ?? {};
        // Distance du couple (9e critère) : coordonnées approchées des deux
        // côtés ; null si l'un manque (critère hors dénominateur, neutre).
        const ownerLat = sit?.owner?.latitude_approx;
        const ownerLng = sit?.owner?.longitude_approx;
        const coupleDistanceKm =
          sitterCoords && typeof ownerLat === "number" && typeof ownerLng === "number"
            ? haversineDistance(sitterCoords, { lat: ownerLat, lng: ownerLng })
            : null;
        // Doctrine : on trie par pertinence, on n'élimine jamais. Le score
        // est toujours calculé et joint à la carte ; l'affichage du chiffre
        // est décidé par AffinityBadge / AffinityRing via `scoreReliable`.
        const affinity = computeAffinityResultFull(
          {
            preferred_sitter_types: ownerPrefs.preferred_sitter_types,
            home_ambiance: ownerPrefs.home_ambiance,
            languages: ownerPrefs.languages,
            interests: ownerPrefs.interests,
            life_pace: ownerPrefs.life_pace,
            presence_expected: ownerPrefs.presence_expected,
            pets,
            accepts_sitter_pets: sit.accepts_sitter_pets ?? null,
            accepts_sitter_children: sit.accepts_sitter_children ?? null,
            car_required: carRequiredByProperty.get(sit.property_id) ?? null,
            distance_km: coupleDistanceKm,
          },
          sitter as any,
        );
        scored.push({ ...card, affinity });
      }

      const affinityById = new Map(scored.map((card) => [card.id, card.affinity]));
      const ranked = rankSitterListings({
        listings: fallback.map((card) => {
          const raw = sitsAll.find((sit) => sit.id === card.id);
          const lat = raw?.owner?.latitude_approx;
          const lng = raw?.owner?.longitude_approx;
          const affinity = affinityById.get(card.id) ?? null;
          return {
            ...card,
            affinity,
            // Le classement (rankSitterListings) trie sur le score pondéré
            // par la confiance (défaut 1b, 20/08/2026) ; la carte continue
            // d'AFFICHER le score brut via affinity.score.
            affinityScore: affinity?.sortScore ?? null,
            department: getDeptCode(raw?.departement_code ?? raw?.owner?.postal_code ?? null),
            coords: typeof lat === "number" && typeof lng === "number" ? { lat, lng } : null,
            // Photos du lieu de vie : couverture de l'annonce ou photos du
            // logement. Départage à affinité égale, jamais un filtre.
            hasPlacePhoto:
              !!card.cover_photo_url || placePhotosByProperty.get(raw?.property_id) === true,
          };
        }),
        limit: RANKED_SITS_LIMIT,
        alert,
        sitterCoords,
        preferredEnvironments: Array.isArray((sitter as any)?.preferred_environments)
          ? (sitter as any).preferred_environments
          : [],
      });
      const rankedSits = ranked.listings.map(({ distanceKm, affinityScore: _affinityScore, department: _department, coords: _coords, ...card }) => ({
        ...card,
        distance_km: distanceKm,
      }));
      const topThree = rankedSits.slice(0, 3);

      return {
        topSits: topThree,
        rankedSits,
        fallbackSits: topThree,
        discoverySit: null,
        totalPublished: totalPublished ?? 0,
        hasPostalCode,
        profileIncomplete,
        rankingSource: ranked.source,
        nearestKm: nearestOpenKm(sitterCoords, sitsAll),
      };
    },
  });

  const data = q.data;
  const topSits = data?.topSits ?? [];
  const fallbackSits = data?.fallbackSits ?? [];
  return {
    topSits,
    fallbackSits,
    rankedSits: data?.rankedSits ?? [],
    discoverySit: data?.discoverySit ?? null,
    hasMinimumPool: topSits.length >= 1,
    hasPostalCode: data?.hasPostalCode ?? false,
    profileIncomplete: data?.profileIncomplete ?? false,
    rankingSource: (data?.rankingSource ?? "affinity") as ListingRankingSource,
    totalPublished: data?.totalPublished ?? 0,
    nearestKm: data?.nearestKm ?? null,
    isLoading: q.isLoading,
  };
}
