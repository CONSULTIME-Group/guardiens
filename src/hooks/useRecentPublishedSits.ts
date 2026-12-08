/**
 * Requête mutualisée des annonces publiées récentes.
 *
 * Objectif : une seule requête sur la table `sits` au montage de la landing,
 * partagée par la bande d'annonces et le JSON-LD ItemList.
 */
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { applyOpenPublicSitFilter, PERIOD_AS_DATES, PUBLIC_OPEN_SITS } from "@/lib/publicOpenSits";

export interface RecentPublishedSit {
  id: string;
  slug: string | null;
  title: string;
  city: string | null;
  country: string | null;
  /** Code département de l'annonce (lot H2), pour le lieu des cartes de l'accueil. */
  departement_code: string | null;
  start_date: string | null;
  end_date: string | null;
  daily_routine: string | null;
  created_at: string | null;
  user_id: string;
  property_id: string | null;
  cover_photo_url: string | null;
  is_urgent: boolean | null;
  owner: { latitude: number | null; longitude: number | null } | null;
  /**
   * Nombre de photos du logement (au moins 1 si une couverture existe).
   * Sert à mettre en avant, sur la home, les annonces les mieux illustrées.
   */
  photo_count: number;
  /** Épinglée « à la une » par un admin (lot VIT2, table home_featured_sit). */
  home_featured: boolean;
  /** Note de la photo de couverture, 0 à 100, null sans relevé (lot VIT4, champ calculé home_cover_score). */
  cover_score: number | null;
}

export function useRecentPublishedSits() {
  return useQuery({
    queryKey: ["recent-published-sits"],
    staleTime: 5 * 60 * 1000,
    queryFn: async (): Promise<RecentPublishedSit[]> => {
      // Lot RGPD2 (08/12/2026) : vue publique, période à la place des dates
      // exactes (vitrine lue par les visiteurs et par Prerender). Photos du
      // logement, épingle et note de couverture portées par la vue.
      const { data, error } = await applyOpenPublicSitFilter(
        supabase
          .from(PUBLIC_OPEN_SITS as any)
          .select(
            `id, slug, title, city, country, departement_code, ${PERIOD_AS_DATES}, daily_routine, created_at, user_id, property_id, cover_photo_url, is_urgent, property, featured_at, cover_score`
          ) as any,
      )
        .eq("accepting_applications", true)
        .order("created_at", { ascending: false })
        .limit(40);

      if (error) {
        console.error("useRecentPublishedSits error", error);
        return [];
      }
      const sits = (data ?? []) as unknown as Array<
        Omit<RecentPublishedSit, "owner" | "photo_count" | "home_featured" | "cover_score"> & { cover_score?: number | null } & { property?: { photos: string[] | null } | null; featured_at?: string | null }
      >;
      // Coordonnées approchées via la vue publique (lisible par un visiteur),
      // uniquement pour le tri par distance. Un échec laisse la liste intacte.
      const coords = new Map<string, { latitude: number | null; longitude: number | null }>();
      const ids = [...new Set(sits.map((s) => s.user_id))];
      if (ids.length > 0) {
        try {
          const { data: owners, error: ownersError } = await supabase
            .from("public_profiles")
            .select("id, latitude_approx, longitude_approx")
            .in("id", ids);
          if (!ownersError) {
            for (const o of (owners ?? []) as Array<{ id: string; latitude_approx: number | null; longitude_approx: number | null }>) {
              coords.set(o.id, { latitude: o.latitude_approx, longitude: o.longitude_approx });
            }
          }
        } catch {
          /* tri par distance indisponible, annonces conservées */
        }
      }
      return sits.map(({ property, featured_at, ...s }) => ({
        ...s,
        home_featured: Boolean(featured_at),
        cover_score: typeof s.cover_score === "number" ? s.cover_score : null,
        owner: coords.get(s.user_id) ?? null,
        photo_count: Math.max(
          (property?.photos ?? []).filter(Boolean).length,
          s.cover_photo_url ? 1 : 0,
        ),
      }));
    },
  });
}
