/**
 * Lot RCH12 (12/12/2026) : lectures d'enrichissement de la recherche de
 * gardiens (/recherche-gardiens) en nombre fixe de requêtes.
 *
 * Avant : chaque source était lue par lots de 100 identifiants pour tout le
 * vivier (1 751 gardiens en France au 12/12/2026), soit environ 108 requêtes,
 * plus 36 pour l'affinité, avant la première carte. Les sources sont petites
 * (relevé du 12/12/2026 : 23 écussons, 0 gardien d'urgence actif, 10 avis
 * publiés, 5 paliers de réactivité, 1 012 membres ouverts à l'entraide,
 * 1 809 lignes d'affinité) : elles se lisent en entier, par pages de 1 000,
 * et la carte ne garde que les gardiens du vivier.
 *
 * La galerie reste lue pour les cartes affichées seulement (voir SearchOwner).
 */
import { supabase } from "@/integrations/supabase/client";
import type { ComplementResult } from "@/lib/complementReads";

export const ENRICHMENT_PAGE = 1000;
const MAX_PAGES = 20;

type PageQuery = (from: number, to: number) => PromiseLike<{ data: unknown[] | null; error: unknown }>;

/**
 * Lit une source entière par pages de 1 000 (plafond serveur), deux pages à
 * la fois. Une page en erreur rend la source en erreur (traitée comme vide
 * par settleEnrichment, la liste s'affiche quand même).
 */
export async function readAllPages(query: PageQuery, pageSize = ENRICHMENT_PAGE, ahead = 2): Promise<ComplementResult> {
  const rows: unknown[] = [];
  for (let page = 0; page < MAX_PAGES; page += ahead) {
    const pages = await Promise.all(
      Array.from({ length: ahead }, (_, i) => page + i).map((p) => query(p * pageSize, p * pageSize + pageSize - 1)),
    );
    for (const res of pages) {
      if (res?.error) return { data: null, error: res.error };
    }
    for (const res of pages) rows.push(...(res.data ?? []));
    if (pages.some((res) => (res.data ?? []).length < pageSize)) return { data: rows, error: null };
  }
  return { data: rows, error: null };
}

/** Une page à la fois : une seule lecture tant que la liste tient sous 1 000 lignes. */
export const readPagesOneByOne = (query: PageQuery): Promise<ComplementResult> => readAllPages(query, ENRICHMENT_PAGE, 1);

export type PopulationEnrichment = {
  public_badge_attributions: ComplementResult;
  public_emergency_sitter_profiles: ComplementResult;
  reviews: ComplementResult;
  public_responsiveness: ComplementResult;
  public_profiles: ComplementResult;
};

/** Cinq sources, lues en parallèle, sans liste d'identifiants. */
export async function fetchPopulationEnrichment(): Promise<PopulationEnrichment> {
  const db = supabase as any;
  const [badges, emergency, reviews, tiers, help] = await Promise.all([
    readAllPages((from, to) => db.from("public_badge_attributions").select("user_id, badge_id").order("id", { ascending: true }).range(from, to)),
    readAllPages((from, to) => db.from("public_emergency_sitter_profiles").select("user_id, is_active").eq("is_active", true).order("user_id", { ascending: true }).range(from, to)),
    readAllPages((from, to) => db.from("reviews").select("reviewee_id, overall_rating").eq("published", true).order("id", { ascending: true }).range(from, to)),
    readAllPages((from, to) => db.from("public_responsiveness").select("user_id, tier").order("user_id", { ascending: true }).range(from, to)),
    readAllPages((from, to) => db.from("public_profiles").select("id").eq("available_for_help", true).order("id", { ascending: true }).range(from, to)),
  ]);
  return {
    public_badge_attributions: badges,
    public_emergency_sitter_profiles: emergency,
    reviews,
    public_responsiveness: tiers,
    public_profiles: help,
  };
}

/** Données d'affinité de tous les gardiens visibles (vue réservée aux membres connectés). */
export function fetchAffinityRows(): Promise<ComplementResult> {
  const db = supabase as any;
  return readAllPages((from, to) =>
    db.from("sitter_profiles_affinity").select("user_id, experience_years, life_pace, lifestyle, availability_during, has_vehicle, has_license, languages, interests, work_during_sit, sensitivities, animal_types, sitter_type, travels_with_children, travels_with_own_animals, special_animal_skills, farm_animals_ok").order("user_id", { ascending: true }).range(from, to),
  );
}
