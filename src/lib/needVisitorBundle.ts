/**
 * Lot SSR-E (20/12/2026) : fiche d'un coup de main lue pendant le rendu serveur.
 *
 * La fiche (SmallMissionDetail) lit ses données dans un effet : le serveur rendait donc l'écran
 * « Chargement du besoin », en noindex. Cette lecture est celle d'un visiteur (vue publique,
 * auteur public, coups de main proches), faite par le serveur ; la page pose ses états de départ
 * depuis ce résultat, et sa propre lecture reprend la main pour un membre connecté ou une
 * navigation dans le site. Mêmes requêtes que la branche visiteur de `load` dans la page.
 */
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { legacyProjetRedirectTarget } from "@/lib/projetSeo";
import { haversineDistance } from "@/utils/geo";

/** Rayon de « Près de chez vous » (même valeur que la page). */
export const MISSION_NEAR_RADIUS_KM = 100;

export interface NeedVisitorBundle {
  id: string;
  failed: boolean;
  /** La fiche (ligne de la vue publique). */
  need: any | null;
  author: any | null;
  related: any[];
  projetRedirect: string | null;
  canonicalRedirect: string | null;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Coups de main proches, classés comme dans la page : proches d'abord, sinon la sélection entière. */
export function rankRelatedMissions(mission: { latitude?: number | null; longitude?: number | null }, pool: any[]): any[] {
  let ranked = pool;
  if (mission.latitude && mission.longitude) {
    const me = { lat: mission.latitude, lng: mission.longitude };
    const withDist = pool
      .map((r) => ({
        ...r,
        // null (et non Infinity) quand le point manque : la valeur traverse le JSON du rendu serveur.
        __distance_km: r.latitude && r.longitude ? haversineDistance(me, { lat: r.latitude, lng: r.longitude }) : null,
      }))
      .sort((a, b) => (a.__distance_km ?? Number.POSITIVE_INFINITY) - (b.__distance_km ?? Number.POSITIVE_INFINITY));
    const near = withDist.filter((r) => typeof r.__distance_km === "number" && r.__distance_km <= MISSION_NEAR_RADIUS_KM);
    ranked = near.length > 0 ? near : withDist;
  }
  return ranked.slice(0, 3);
}

export async function loadNeedVisitorBundle(id: string): Promise<NeedVisitorBundle> {
  const empty: NeedVisitorBundle = { id, failed: false, need: null, author: null, related: [], projetRedirect: null, canonicalRedirect: null };
  try {
    const isUuid = UUID_RE.test(id);
    const query = (supabase as any).from("public_small_missions").select("*");
    const result = await (isUuid ? query.eq("id", id) : query.eq("slug", id)).maybeSingle();
    if (result.error) return { ...empty, failed: true };
    const m = result.data;
    if (!m) return empty;
    const projetRedirect = legacyProjetRedirectTarget(m as any);
    if (projetRedirect) return { ...empty, projetRedirect };
    if (isUuid && m.slug) return { ...empty, canonicalRedirect: `/petites-missions/${m.slug}` };

    const [authorRes, relatedRes] = await Promise.all([
      supabase.rpc("get_mission_author_public", { _mission_id: m.id }),
      (supabase as any).from("public_small_missions")
        .select("id, slug, title, description, category, city, postal_code, created_at, duration_estimate, photos, mission_type, exchange_offer, latitude, longitude")
        .eq("status", "open")
        .neq("id", m.id)
        .neq("category", "projet")
        .or(`category.eq.${m.category},city.eq.${m.city}`)
        .order("created_at", { ascending: false })
        .limit(30),
    ]);
    const authorRow: any = Array.isArray(authorRes.data) ? authorRes.data[0] : authorRes.data;
    let helpsWith: string | null = null;
    if (authorRow?.user_id) {
      try {
        const { data: hw } = await (supabase as any).from("public_helpers").select("helps_with").eq("id", authorRow.user_id).maybeSingle();
        helpsWith = (hw as { helps_with?: string | null } | null)?.helps_with ?? null;
      } catch { /* repli : phrase fixe */ }
    }
    return {
      ...empty,
      need: m,
      author: authorRow ? { ...authorRow, created_at: authorRow.member_since, helps_with: helpsWith } : null,
      related: rankRelatedMissions(m, (relatedRes.data || []) as any[]),
    };
  } catch {
    return { ...empty, failed: true };
  }
}

/** Lecture du serveur, reprise telle quelle par le navigateur (jamais relancée ici). */
export function useNeedVisitorSeed(id: string | undefined): NeedVisitorBundle | null {
  const { data } = useQuery({
    queryKey: ["mission-visitor", id ?? ""],
    queryFn: () => loadNeedVisitorBundle(id as string),
    enabled: typeof window === "undefined" && !!id && !id.startsWith("demo-"),
    staleTime: Infinity,
  });
  return data && data.id === id && !data.failed ? data : null;
}
