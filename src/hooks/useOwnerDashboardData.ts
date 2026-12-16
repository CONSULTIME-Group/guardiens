import { publicProfilesLoader, publishedReviewsLoader, sitterAffinityLoader } from "@/lib/batchedReads";
import { reviewReminderDue } from "@/lib/reviewEligibility";
import { fetchMyReviewsBothWays } from "@/lib/ownerSpaceReads";
import { fetchMySmallMissionsIndex, fetchMyProperties, fetchMyPets, fetchApplicationsOnMySits, fetchMySitsFull } from "@/lib/dashboardShared";
import { fetchMyProfile } from "@/lib/myProfile";
import { pickActiveEntraideMission, type ActiveEntraideMission } from "@/lib/activeEntraideMission";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/lib/logger";
import type {
  Pet, SitRow, SitterInfo, AppRow, SmallMission,
  HighlightRow, OnboardingChecks,
} from "@/components/dashboard/owner/types";
import type { AffinitySitterInput } from "@/lib/affinityScore";
import { daysFromToday } from "@/lib/calendarDate";

export interface PendingReview {
  sitId: string;
  sitTitle: string;
  endDate: string | null;
  sitterId: string;
  sitterName: string | null;
  sitterAvatar: string | null;
}

export interface OwnerDashboardData {
  sits: SitRow[];
  pets: Pet[];
  recentApps: AppRow[];
  reviews: { overall_rating: number }[];
  highlights: HighlightRow[];
  smallMissions: SmallMission[];
  myMissions: SmallMission[];
  /** Lot X3b (C-04) : besoin en cours de l'auteur, tiré de tout l'index (sans lecture de plus). */
  activeMission?: ActiveEntraideMission | null;
  verificationStatus: string;
  missionMetrics: { total: number; completed: number };
  sitterBadges: Record<string, { badge_key: string; count: number }[]>;
  sitterProfiles: Record<string, SitterInfo>;
  sitterAffinityProfiles: Record<string, AffinitySitterInput>;
  trustedSitterCount: number;
  /** Logements du propriétaire (les animaux y sont rattachés). */
  propertyIds: string[];
  propertyType: string | null;
  propertyEnvironment: string | null;
  propertyCoverPhoto: string | null;
  /** Lot L4 : photos du premier logement (properties.photos), déjà lues. */
  propertyPhotos: string[];
  onboardingChecks: OnboardingChecks;
  pendingReviews: PendingReview[];
  profile: {
    first_name: string | null;
    avatar_url: string | null;
    bio: string | null;
    onboarding_minimal_completed: boolean;
  } | null;
}

const INITIAL: OwnerDashboardData = {
  sits: [],
  pets: [],
  recentApps: [],
  reviews: [],
  highlights: [],
  smallMissions: [],
  myMissions: [],
  activeMission: null,
  verificationStatus: "not_submitted",
  missionMetrics: { total: 0, completed: 0 },
  sitterBadges: {},
  sitterProfiles: {},
  sitterAffinityProfiles: {},
  trustedSitterCount: 0,
  propertyIds: [],
  propertyType: null,
  propertyEnvironment: null,
  propertyCoverPhoto: null,
  propertyPhotos: [],
  onboardingChecks: {
    hasName: false, hasAvatar: false, hasBio: false,
    hasIdentity: false, hasProperty: false, hasPets: false, hasSit: false,
  },
  pendingReviews: [],
  profile: null,
};

export function useOwnerDashboardData(userId: string | undefined) {
  const [data, setData] = useState<OwnerDashboardData>(INITIAL);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [refreshTick, setRefreshTick] = useState(0);
  const reload = () => setRefreshTick((t) => t + 1);

  // Ref des sit ids appartenant au propriétaire courant. Utilisée pour gater
  // les événements realtime « applications » (table sans lien direct user_id) :
  // on ne rafraîchit que si l'application concerne une annonce à nous.
  const ownedSitIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    // Anti-flicker reset uniquement au premier load (pas sur refetch silencieux)
    // Lot RCH14 (13/12/2026) : une relecture (retour sur l'onglet, événement
    // temps réel) garde le tableau de bord affiché. Avant, loading repassait à
    // vrai : toute la page était remplacée par le squelette puis remontée
    // (relevé du 13/12 : élément principal repeint à 6 s, CLS 0,29 au téléphone).
    if (refreshTick === 0) {
      setData(INITIAL);
      setLoading(true);
    }
    setError(null);

    const load = async () => {
      try {
        // Vague 1 : tout ce qui ne dépend que de userId part ensemble.
        const [
          sitsRes, propsRes, profileRes, highlightsRes,
          myMissionsDataRes, allMyMissionsCountRes,
        ] = await Promise.all([
          fetchMySitsFull(userId!, { fresh: refreshTick > 0 }).then((data) => ({ data, error: null as any })).catch((error) => ({ data: [] as any[], error })),
          fetchMyProperties(userId!).then((data) => ({ data, error: null })).catch((error) => ({ data: [] as any[], error })),
          fetchMyProfile(userId!),
          supabase.from("owner_highlights").select("*").eq("owner_id", userId).eq("hidden", false).order("created_at", { ascending: false }).limit(5),
          fetchMySmallMissionsIndex(userId!).then((data) => ({ data: data.slice(0, 3), error: null })).catch((error) => ({ data: [] as any[], error })),
          fetchMySmallMissionsIndex(userId!).then((data) => ({ data, error: null })).catch((error) => ({ data: [] as any[], error })),
        ]);


        if (cancelled) return;

        // Vérification des erreurs socle : sans sits / profile / reviews on ne
        // peut pas distinguer un dashboard vide (compte neuf) d'une panne
        // réseau ou d'un refus RLS. On expose l'erreur à l'appelant pour
        // afficher un encart dédié plutôt qu'un empty state trompeur.
        if (sitsRes.error || profileRes.error) {
          const critical = sitsRes.error || profileRes.error;
          console.error("[useOwnerDashboardData] socle error", {
            sits: sitsRes.error,
            profile: profileRes.error,
          });
          if (!cancelled) {
            setError(critical?.message || "Erreur de chargement du tableau de bord.");
            setLoading(false);
          }
          return;
        }


        const sitsData = (sitsRes.data || []) as SitRow[];
        ownedSitIdsRef.current = new Set(sitsData.map((s) => s.id));
        const p = profileRes.data;
        const verStatus = p?.identity_verification_status || "not_submitted";
        const propsData = (propsRes.data || []) as Array<{
          id: string;
          type?: string | null;
          environment?: string | null;
          photos?: string[] | null;
        }>;

        const firstProp = propsData[0];
        const propertyType = firstProp?.type ?? null;
        const propertyEnvironment = firstProp?.environment ?? null;
        const photos = firstProp?.photos ?? null;
        const propertyPhotoFallback = Array.isArray(photos) && photos.length > 0 ? photos[0] : null;
        // Alignement dashboard / carte annonce publiée : on affiche en priorité
        // la cover_photo_url choisie sur l'annonce (même image que dans le feed),
        // et on ne retombe sur properties.photos[0] que si aucune annonce n'a de
        // cover explicite.
        const sitCoverPhoto = sitsData
          .map((s) => (s as any).cover_photo_url as string | null | undefined)
          .find((u) => !!u) ?? null;
        const propertyCoverPhoto = sitCoverPhoto ?? propertyPhotoFallback;

        const onboardingChecks: OnboardingChecks = {
          hasName: !!p?.first_name,
          hasAvatar: !!p?.avatar_url,
          hasBio: !!(p?.bio && p.bio.length > 10),
          hasIdentity: verStatus === "verified" || verStatus === "pending",
          hasProperty: propsData.length > 0,
          hasPets: false,
          hasSit: sitsData.length > 0,
        };

        // Dérivations en mémoire remontées avant la vague 2 : elles ne
        // dépendent que de sitsData (vague 1) et conditionnent la requête des
        // avis déjà déposés par le propriétaire.
        // Lot FIN2 : rappel tant qu'aucun avis n'est déposé, 90 jours au plus,
        // garde terminée ou archivée sans annulation (14 jours avant).
        const completedSitsData = sitsData.filter(s => s.status === "completed");
        const recentCompleted = sitsData.filter(s => reviewReminderDue(s as any));
        const recentSitIds = recentCompleted.map(s => s.id);

        // Vague 2 : pets, candidatures, vues, avis déjà déposés.
        const propIds = propsData.map((pr) => pr.id);
        const sitIds = sitsData.map(s => s.id);

        const petsPromise = propIds.length > 0
          ? fetchMyPets(userId!).then((data) => ({ data, error: null })).catch((error) => ({ data: [] as any[], error }))
          : Promise.resolve({ data: [], error: null });

        const appsPromise = sitIds.length > 0
          // L'embed sit porte les politiques accompagnants : OwnerStarSection
          // les injecte dans le calcul d'affinité de chaque candidature
          // (contexte annonce obligatoire, 21/08/2026). Lot P1b : lecture
          // partagée avec la pastille de navigation.
          ? fetchApplicationsOnMySits(userId!)
              .then((rows) => ({ data: rows.filter((a: any) => sitIds.includes(a.sit_id)).slice(0, 20), error: null }))
              .catch((error) => ({ data: [] as any[], error }))
          : Promise.resolve({ data: [], error: null });

        const [petsRes, appsRes, viewsRes] = await Promise.all([
          petsPromise,
          appsPromise,
          sitIds.length > 0
            ? supabase.rpc("get_sit_views_count", { p_sit_ids: sitIds })
            : Promise.resolve({ data: [], error: null }),
        ]);

        if (cancelled) return;

        const viewsMap = new Map<string, { views_30d: number; views_total: number }>();
        ((viewsRes.data || []) as Array<{ sit_id: string; views_30d: number; views_total: number }>)
          .forEach(v => viewsMap.set(v.sit_id, { views_30d: Number(v.views_30d) || 0, views_total: Number(v.views_total) || 0 }));
        sitsData.forEach(s => {
          const v = viewsMap.get(s.id);
          if (v) { s.views_30d = v.views_30d; s.views_total = v.views_total; }
        });

        const petsData = (petsRes.data || []) as Pet[];
        if (propIds.length > 0) onboardingChecks.hasPets = petsData.length > 0;

        let recentApps: AppRow[] = [];
        const sitterProfiles: Record<string, SitterInfo> = {};
        const sitterBadges: Record<string, { badge_key: string; count: number }[]> = {};
        const sitterAffinityProfiles: Record<string, AffinitySitterInput> = {};

        // Vague 3 : hydratation des fiches gardiens et données associées, en
        // une seule salve. Les identifiants gardiens se dérivent directement
        // des candidatures brutes, sans attendre l'hydratation.
        const rawApps = (appsRes.data || []) as any[];
        const rawHighlights = (highlightsRes.data || []) as any[];
        const hydrateIds = Array.from(new Set(
          [...rawApps.map((a) => a.sitter_id), ...rawHighlights.map((h) => h.sitter_id)].filter(Boolean),
        )) as string[];
        const sitterIds = sitIds.length > 0
          ? (Array.from(new Set(rawApps.map((a) => a.sitter_id).filter(Boolean))) as string[])
          : [];

        const emptyRows = Promise.resolve({ data: [] as any[], error: null });
        // Lot P4 : aucune attente des salves groupées ici, le tableau de
        // bord entier attend cette vague ; les chargeurs dédoublonnent.
        const [profsRes, badgesRes, sitterReviewsRes, affinityRes] = await Promise.all([
          hydrateIds.length > 0
            ? publicProfilesLoader.rows(hydrateIds)
            : emptyRows,
          sitterIds.length > 0
            ? supabase.from("public_badge_attributions").select("user_id, badge_id").in("user_id", sitterIds)
            : emptyRows,
          // Lot P4 : avis reçus, déposés et des candidats en une lecture.
          // Sans garde récente, aucun avis déposé à repérer : le chargeur
          // groupé suffit et se fond avec les autres lectures d'avis.
          recentSitIds.length > 0
            ? fetchMyReviewsBothWays(userId!, sitterIds, { fresh: refreshTick > 0 })
                .then((r) => ({ data: r.candidates, received: r.received, written: r.written, error: null as any }))
                .catch((error) => ({ data: [] as any[], received: [] as any[], written: [] as any[], error }))
            : publishedReviewsLoader.rows([userId!, ...sitterIds]).then((r) => {
                const all = (r.data ?? []) as any[];
                return {
                  data: all.filter((x) => x.reviewee_id !== userId),
                  received: all.filter((x) => x.reviewee_id === userId),
                  written: [] as any[],
                  error: r.error as any,
                };
              }),
          sitterIds.length > 0
            ? sitterAffinityLoader.rows(sitterIds)
            : emptyRows,
        ]);

        if (cancelled) return;

        // Avis : lecture socle (compte neuf ou panne), même encart qu'avant.
        if (sitterReviewsRes.error) {
          console.error("[OwnerDashboard] critical fetch failed", { reviews: sitterReviewsRes.error });
          setError((sitterReviewsRes.error as any)?.message || "Erreur de chargement du tableau de bord.");
          setLoading(false);
          return;
        }
        const reviewsRes = { data: (sitterReviewsRes as any).received as any[] };
        const ownerReviewsRes = {
          data: recentSitIds.length > 0 ? ((sitterReviewsRes as any).written as any[]).filter((r: any) => recentSitIds.includes(r.sit_id)) : [],
        };

        const sitterProfMap = new Map<string, any>();
        (profsRes.data ?? []).forEach((p: any) => sitterProfMap.set(p.id, p));
        rawApps.forEach((a: any) => { a.sitter = a.sitter_id ? sitterProfMap.get(a.sitter_id) ?? null : null; });
        rawHighlights.forEach((h: any) => {
          const p = h.sitter_id ? sitterProfMap.get(h.sitter_id) : null;
          h.sitter = p ? { first_name: p.first_name, avatar_url: p.avatar_url } : null;
        });

        if (sitIds.length > 0) {
          recentApps = rawApps as AppRow[];

          recentApps.forEach((a) => {
            if (a.sitter?.id) sitterProfiles[a.sitter.id] = a.sitter;
          });

          if (sitterIds.length > 0) {
            const badgeData = badgesRes.data as any[] | null;
            const sitterReviews = sitterReviewsRes.data as any[] | null;
            const affinityRows = affinityRes.data as any[] | null;

            const grouped: Record<string, Record<string, number>> = {};
            (badgeData || []).forEach((b: { user_id: string; badge_id: string }) => {
              if (!grouped[b.user_id]) grouped[b.user_id] = {};
              grouped[b.user_id][b.badge_id] = (grouped[b.user_id][b.badge_id] || 0) + 1;
            });
            Object.entries(grouped).forEach(([uid, badges]) => {
              sitterBadges[uid] = Object.entries(badges).map(([k, c]) => ({ badge_key: k, count: c }));
            });

            const ratingMap: Record<string, number[]> = {};
            (sitterReviews || []).forEach((r: { reviewee_id: string; overall_rating: number }) => {
              if (!ratingMap[r.reviewee_id]) ratingMap[r.reviewee_id] = [];
              ratingMap[r.reviewee_id].push(r.overall_rating);
            });
            Object.entries(ratingMap).forEach(([id, ratings]) => {
              if (sitterProfiles[id]) {
                sitterProfiles[id] = {
                  ...sitterProfiles[id],
                  avgNote: Math.round((ratings.reduce((a, b) => a + b, 0) / ratings.length) * 10) / 10,
                };
              }
            });

            (affinityRows || []).forEach((row: any) => {
              if (row?.user_id) {
                const { user_id, ...rest } = row;
                sitterAffinityProfiles[user_id] = rest as AffinitySitterInput;
              }
            });
          }
        }


        // Trusted sitter count
        const sitterSitCounts: Record<string, number> = {};
        completedSitsData.forEach(s => {
          (s.applications || [])
            .filter(a => a.status === "accepted")
            .forEach(a => { sitterSitCounts[a.sitter_id] = (sitterSitCounts[a.sitter_id] || 0) + 1; });
        });
        const trustedSitterCount = Object.values(sitterSitCounts).filter(c => c >= 2).length;

        // Pending reviews : gardes terminées récentes (< 14j) avec sitter accepté,
        // sans avis encore laissé par le propriétaire. Les données proviennent
        // des vagues 1 et 2, plus aucune requête ici.


        const reviewedSitIds = new Set((ownerReviewsRes.data || []).map((r: { sit_id: string }) => r.sit_id));
        const pendingReviews: PendingReview[] = recentCompleted
          .filter(s => !reviewedSitIds.has(s.id))
          .map(s => {
            const accepted = (s.applications || []).find(a => a.status === "accepted");
            if (!accepted) return null;
            const sitterInfo = sitterProfiles[accepted.sitter_id];
            return {
              sitId: s.id,
              sitTitle: s.title,
              endDate: s.end_date,
              sitterId: accepted.sitter_id,
              sitterName: sitterInfo?.first_name ?? null,
              sitterAvatar: sitterInfo?.avatar_url ?? null,
            };
          })
          .filter((x): x is PendingReview => x !== null);

        const allMyMissions = allMyMissionsCountRes.data || [];

        setData({
          sits: sitsData,
          pets: petsData,
          recentApps,
          reviews: (reviewsRes.data || []) as { overall_rating: number }[],
          highlights: rawHighlights as HighlightRow[],
          smallMissions: [], // Découverte locale assurée par le bloc commun différé.
          myMissions: (myMissionsDataRes.data || []) as SmallMission[],
          activeMission: pickActiveEntraideMission(allMyMissions as any[]),
          verificationStatus: verStatus,
          missionMetrics: {
            total: allMyMissions.length,
            completed: allMyMissions.filter((m: { status: string }) => m.status === "completed").length,
          },
          sitterBadges,
          sitterProfiles,
          sitterAffinityProfiles,
          trustedSitterCount,
          propertyIds: propIds,
          propertyType,
          propertyEnvironment,
          propertyCoverPhoto,
          propertyPhotos: Array.isArray(photos) ? photos.filter((u): u is string => typeof u === "string" && u.trim() !== "") : [],
          onboardingChecks,
          pendingReviews,
          profile: p ? {
            first_name: p.first_name,
            avatar_url: p.avatar_url,
            bio: p.bio,
            onboarding_minimal_completed: (p as { onboarding_minimal_completed?: boolean }).onboarding_minimal_completed ?? false,
          } : null,
        });
        setLoading(false);
      } catch (err) {
        logger.error("[useOwnerDashboardData] load error", { err: String(err) });
        if (!cancelled) {
          setError(String(err));
          setLoading(false);
        }
      }
    };

    load();
    return () => { cancelled = true; };
  }, [userId, refreshTick]);

  // Re-fetch automatique : retour onglet + realtime sur applications
  useEffect(() => {
    if (!userId) return;

    // Debounce : évite un refetch par événement quand plusieurs candidatures
    // remuent en rafale (batch admin, cron, etc.).
    let timer: ReturnType<typeof setTimeout> | null = null;
    const triggerRefresh = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => setRefreshTick((t) => t + 1), 250);
    };

    // Gating : la table applications n'a pas de colonne user_id du propriétaire
    // (propriété indirecte via sits.user_id). On filtre côté handler à partir
    // des sit ids déjà connus pour ce propriétaire : un événement portant sur
    // une annonce qui n'est pas la nôtre est ignoré. Évite qu'une candidature
    // sur la plateforme entière ne relance notre chargement complet.
    const handleApplicationEvent = (payload: any) => {
      const owned = ownedSitIdsRef.current;
      if (owned.size === 0) return;
      const newSitId = payload?.new?.sit_id as string | undefined;
      const oldSitId = payload?.old?.sit_id as string | undefined;
      if ((newSitId && owned.has(newSitId)) || (oldSitId && owned.has(oldSitId))) {
        triggerRefresh();
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === "visible") triggerRefresh();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const channel = supabase
      .channel(`owner-dashboard-${userId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "applications" }, handleApplicationEvent)
      .on("postgres_changes", { event: "*", schema: "public", table: "sits", filter: `user_id=eq.${userId}` }, triggerRefresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "reviews", filter: `reviewee_id=eq.${userId}` }, triggerRefresh)
      .subscribe();

    return () => {
      if (timer) clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
      supabase.removeChannel(channel);
    };
  }, [userId]);

  return { data, loading, error, reload };
}

