/**
 * Page Favoris, UX mobile 2026
 *
 * Passe 1 · Loading : skeleton structuré (2 tabs + cartes) remplace le spinner.
 * Passe 2 · Density : tabs sticky 44 px, cartes compactes tactiles, pas d'icônes décoratives.
 * Passe 3 · Empty states 3 parties : statut + enseignement + 1 CTA par onglet.
 */

import LoadFailed from "@/components/shared/LoadFailed";
import { useAuth } from "@/contexts/AuthContext";
import { useFavorites } from "@/hooks/useFavorites";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "@/i18n/react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import EmptyState from "@/components/shared/EmptyState";
import { useIsMobile } from "@/hooks/use-mobile";
import { isLookOn } from "@/lib/lookPreview";
import PageMeta from "@/components/PageMeta";
import FavoritesSkeleton from "@/components/favorites/FavoritesSkeleton";
import SitterCard from "@/components/favorites/SitterCard";
import SitCard from "@/components/favorites/SitCard";
import { useAlmaCulturalFact } from "@/hooks/useAlmaCulturalFact";
import { useAlmaUsageNudge } from "@/hooks/useAlmaUsageNudge";
import { readVisiblePets } from "@/lib/visiblePets";



/* ─── skeleton page entière ─────────────────────────────────────────────── */
const PageSkeleton = () => (
  <div className="max-w-xl mx-auto px-4 pt-5 pb-8 space-y-4">
    {/* tabs placeholder */}
    <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border">
      <div className="flex gap-2 py-2">
        <div className="h-[44px] w-32 rounded-lg bg-muted animate-pulse" />
        <div className="h-[44px] w-32 rounded-lg bg-muted animate-pulse" />
      </div>
    </div>
    <FavoritesSkeleton count={5} />
  </div>
);

/* ─── composant principal ────────────────────────────────────────────────── */
const Favorites = () => {
  // Lot LIS11 : au téléphone avec l'allure, états vides au bouton peint.
  const lookPhone = useIsMobile() && isLookOn();
  const { t, i18n } = useTranslation();
  const { user, activeRole } = useAuth();
  const { data: favorites, isLoading: isLoadingFavorites, isError: favoritesFailed, refetch: reloadFavorites } = useFavorites();

  // Alma étape 1, compagnon culturel + usage_nudge sur la page favoris.
  useAlmaCulturalFact({ surface: "favorites", context: { role: activeRole } });
  useAlmaUsageNudge({
    surface: "favorites",
    role: activeRole === "owner" ? "owner" : "sitter",
    state: "any",
  });

  const sitterIds = favorites?.filter(f => f.target_type === "sitter").map(f => f.target_id) ?? [];
  const sitIds    = favorites?.filter(f => f.target_type === "sit").map(f => f.target_id)    ?? [];

  const locale =
    i18n.language?.startsWith("en") ? "en-GB"
    : "fr-FR";

  const { data: sitters, isLoading: isLoadingSitters, isError: sittersFailed, refetch: reloadSitters } = useQuery({
    queryKey: ["favorite-sitters", sitterIds],
    queryFn: async () => {
      if (!sitterIds.length) return [];
      const [{ data: profiles, error }, { data: sitterProfs }] = await Promise.all([
        supabase
          .from("public_profiles")
          .select("id, first_name, avatar_url, city")
          .in("id", sitterIds),
        supabase
          .from("sitter_profiles_affinity")
          .select("user_id, experience_years, life_pace, lifestyle, availability_during, has_vehicle, has_license, languages, interests, work_during_sit, sensitivities, animal_types, sitter_type, travels_with_children, travels_with_own_animals, special_animal_skills, farm_animals_ok")
          .in("user_id", sitterIds),
      ]);
      if (error) throw error;
      const spMap = new Map((sitterProfs || []).map((s: any) => [s.user_id, s]));
      return (profiles ?? []).map((p: any) => ({ ...p, sitter_profile: spMap.get(p.id) || null }));
    },
    enabled: sitterIds.length > 0,
  });

  const { data: viewerOwnerContext } = useQuery({
    queryKey: ["favorites-viewer-owner", user?.id],
    queryFn: async () => {
      if (!user) return null;
      const [{ data: owner }, { data: props }] = await Promise.all([
        supabase
          .from("owner_profiles")
          .select("preferred_sitter_types, home_ambiance, languages, interests, life_pace, presence_expected")
          .eq("user_id", user.id)
          .maybeSingle(),
        supabase
          .from("properties")
          .select("id, pets:pets(species, special_needs)")
          .eq("user_id", user.id),
      ]);
      if (!owner) return null;
      const pets = (props || []).flatMap((p: any) => p.pets || []);
      return { ...owner, pets };
    },
    enabled: !!user && sitterIds.length > 0,
  });


  const { data: sits, isLoading: isLoadingSits, isError: sitsFailed, refetch: reloadSits } = useQuery({
    queryKey: ["favorite-sits", sitIds, user?.id],
    queryFn: async () => {
      if (!sitIds.length) return [];
      const { data, error } = await supabase
        .from("sits")
        .select("id, title, start_date, end_date, status, user_id, property_id, accepts_sitter_pets, accepts_sitter_children")
        .in("id", sitIds);
      if (error) throw error;
      const rawRows = data ?? [];
      // Les dates ne sont conservées que sur les annonces publiées, celles dont
      // l'utilisateur est propriétaire, ou celles où il est gardien accepté.
      let acceptedSitIds = new Set<string>();
      if (user) {
        const { data: acceptedApps } = await supabase
          .from("applications")
          .select("sit_id")
          .eq("sitter_id", user.id)
          .eq("status", "accepted")
          .in("sit_id", sitIds);
        acceptedSitIds = new Set((acceptedApps ?? []).map((a: any) => a.sit_id));
      }
      const rows = rawRows.map((s: any) => {
        const maySeeDates =
          s.status === "published" ||
          (!!user && s.user_id === user.id) ||
          acceptedSitIds.has(s.id);
        return maySeeDates ? s : { ...s, start_date: null, end_date: null };
      });

      const ownerIds = [...new Set(rows.map((s: any) => s.user_id).filter(Boolean))] as string[];
      const propertyIds = [...new Set(rows.map((s: any) => s.property_id).filter(Boolean))] as string[];
      const [{ data: owners }, { data: pets }] = await Promise.all([
        ownerIds.length > 0
          ? supabase
              .from("public_owner_profiles")
              .select("user_id, preferred_sitter_types, home_ambiance, languages, interests, life_pace, presence_expected")
              .in("user_id", ownerIds)
          : Promise.resolve({ data: [] as any[] }),
        // Lot Y2 (P3-10) : animaux par la vue public_pets (pets réservé au
        // propriétaire et au gardien retenu).
        readVisiblePets(propertyIds, "property_id, species, special_needs").then((data) => ({ data })),
      ]);
      const ownerBy = new Map((owners || []).map((o: any) => [o.user_id, o]));
      const petsByProp = new Map<string, any[]>();
      (pets || []).forEach((p: any) => {
        const arr = petsByProp.get(p.property_id) || [];
        arr.push({ species: p.species, special_needs: p.special_needs });
        petsByProp.set(p.property_id, arr);
      });
      return rows.map((s: any) => ({
        ...s,
        ownerAffinity: ownerBy.get(s.user_id) || null,
        pets: petsByProp.get(s.property_id) || [],
      }));
    },
    enabled: sitIds.length > 0,
  });

  /* Chargement initial : on attend au minimum la liste des favoris */
  if (isLoadingFavorites) return <PageSkeleton />;
  if (favoritesFailed || sittersFailed || sitsFailed) {
    return (
      <LoadFailed
        className="mx-auto my-10 max-w-xl"
        what="Vos favoris n'ont pas pu s'afficher."
        onRetry={() => {
          if (favoritesFailed) void reloadFavorites();
          if (sittersFailed) void reloadSitters();
          if (sitsFailed) void reloadSits();
        }}
      />
    );
  }

  const hasSitters = (sitters?.length ?? 0) > 0;
  const hasSits    = (sits?.length ?? 0) > 0;
  const defaultTab = hasSitters ? "sitters" : "sits";

  return (
    <>
      <PageMeta
        title={t("favorites_page.meta_title")}
        description={t("favorites_page.meta_description")}
        noindex
        nofollow
      />

      <div className="max-w-xl mx-auto pb-10">
        {/* ── En-tête ──────────────────────────────────────────────────── */}
        <div className="px-4 pt-5 pb-3">
          <h1 className="text-xl font-heading font-bold text-foreground leading-tight">
            {t("favorites_page.title")}
          </h1>
        </div>

        {/* ── Tabs sticky 44 px ────────────────────────────────────────── */}
        <Tabs defaultValue={defaultTab} className="w-full">
          <div className="sticky top-12 md:top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border px-4">
            <TabsList className="w-full h-[44px] grid grid-cols-2 bg-transparent gap-1 p-0 border-0">
              <TabsTrigger
                value="sitters"
                className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent text-sm font-medium gap-1.5"
              >
                {t("favorites_page.tab_sitters")}
                {hasSitters && (
                  <Badge variant="secondary" className="text-[10px] h-4 px-1.5 py-0 leading-none">
                    {sitters!.length}
                  </Badge>
                )}
              </TabsTrigger>

              <TabsTrigger
                value="sits"
                className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent text-sm font-medium gap-1.5"
              >
                {t("favorites_page.tab_sits")}
                {hasSits && (
                  <Badge variant="secondary" className="text-[10px] h-4 px-1.5 py-0 leading-none">
                    {sits!.length}
                  </Badge>
                )}
              </TabsTrigger>
            </TabsList>
          </div>

          {/* ── Onglet gardiens ──────────────────────────────────────────── */}
          <TabsContent value="sitters" className="mt-0 px-4 pt-4">
            {isLoadingSitters ? (
              <FavoritesSkeleton count={4} />
            ) : !hasSitters ? (
              <EmptyState
                illustration="walkingDog"
                title={t("favorites_page.no_sitter_fav_title")}
                description="Vous n'avez pas encore sauvegardé de gardien. Parcourez les profils et appuyez sur le cœur pour retrouver vos favoris ici."
                actionLabel={t("favorites_page.search_sitter")}
                actionTo="/search"
                look={lookPhone}
              />
            ) : (
              <div className="space-y-2">
                {sitters!.map((sitter: any) => (
                  <SitterCard
                    key={sitter.id}
                    sitter={sitter}
                    fallbackLabel={t("favorites_page.member_fallback")}
                    viewerOwnerContext={viewerOwnerContext ?? null}
                  />
                ))}

              </div>

            )}
          </TabsContent>

          {/* ── Onglet gardes ────────────────────────────────────────────── */}
          <TabsContent value="sits" className="mt-0 px-4 pt-4">
            {isLoadingSits ? (
              <FavoritesSkeleton count={4} />
            ) : !hasSits ? (
              <EmptyState
                illustration="emptyCalendar"
                title={t("favorites_page.no_sit_fav_title")}
                description="Vous n'avez pas encore sauvegardé d'annonce de garde. Explorez les annonces disponibles et ajoutez celles qui vous intéressent."
                actionLabel={t("favorites_page.view_listings")}
                actionTo="/sits"
                look={lookPhone}
              />
            ) : (
              <div className="space-y-2">
                {sits!.map((sit: any) => (
                  <SitCard
                    key={sit.id}
                    sit={sit}
                    fallbackLabel={t("favorites_page.listing_fallback")}
                    locale={locale}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
};

export default Favorites;
