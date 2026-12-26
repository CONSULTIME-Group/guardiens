import { saveOrWarn } from "@/lib/checkedWrite";
import { daysFromToday, isOngoingDay } from "@/lib/calendarDate";
import { reviewReminderDue } from "@/lib/reviewEligibility";
import { publicProfilesLoader } from "@/lib/batchedReads";
import { fetchMyBadges, fetchMyEmergencyProfileId, fetchMySmallMissionsIndex, fetchMyConversationsIndex, fetchOpenPublishedSits, fetchMyApplicationsIndex } from "@/lib/dashboardShared";
import { fetchMyProfile, fetchMySitterProfile } from "@/lib/myProfile";
import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { differenceInDays } from "date-fns";
import { haversineDistance } from "@/utils/geo";

export interface GroupedBadge {
  badge_id: string;
  created_at: string;
  count: number;
}

export interface ReputationData {
  completed_sits: number;
  active_badges: number;
  note_moyenne: number;
  is_manual_super: boolean;
  statut_gardien: "novice" | "confirme" | "super_gardien";
}

/** Lot L7 : garde en cours, candidature en attente et avis à laisser, pour le récit gardien. */
export interface SitterGuardStory {
  id: string;
  start_date: string | null;
  end_date: string | null;
  city: string | null;
  property_id: string | null;
  ownerName: string;
  pets: Array<{ name?: string | null }>;
}

export interface SitterPendingApplication {
  sitId: string;
  ownerFirstName: string | null;
  created_at: string | null;
  /** Lot TDB2 : ce que montre le nouvel accueil (commune, dates, photo, lecture). */
  viewed_at?: string | null;
  city?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  photo?: string | null;
}

export interface SitterReviewDue {
  sitId: string;
  ownerFirstName: string | null;
}

export interface SitterDashboardData {
  loading: boolean;
  error: string | null;
  profileCompletion: number;
  identityVerified: boolean;
  identityStatus: string;
  completedSits: number;
  avgRating: number;
  reviewsCount: number;
  badgeCount: number;
  totalApps: number;
  cancellations: number;
  pendingAppsCount: number;
  unreadCount: number;
  unreadLoading: boolean;
  unreadError: string | null;
  isAvailable: boolean;
  competencesCount: number;
  interestsCount: number;
  isFounder: boolean;
  postalCode: string | null;
  avatarUrl: string | null;
  bio: string | null;
  hasAnimalExperience: boolean;
  hasEmergencyProfile: boolean;
  hasAcceptedRecent: boolean;
  nextGuard: any | null;
  nextGuardError: string | null;
  /** Lot L7 : garde en cours (gardien retenu, aujourd'hui entre le premier et le dernier jour). */
  ongoingGuard: SitterGuardStory | null;
  /** Lot L7 : candidature ouverte la plus récente sur une annonce publiée. */
  pendingApplication: SitterPendingApplication | null;
  /** Lot L7 : garde terminée depuis 14 jours au plus, sans avis du gardien. */
  reviewDue: SitterReviewDue | null;
  /** Lot L7 : annonces où le gardien a déjà candidaté (tout statut). */
  appliedSitIds: string[];
  nearbyListings: any[];
  nearbyListingsRadius: number | null;
  nearbyError: string | null;
  articles: any[];
  badges: any[];
  onboardingCompleted: boolean;
  onboardingDismissed: boolean;
  minimalCompleted: boolean;
  reputation: ReputationData | null;
  groupedBadges: GroupedBadge[];
  nearbyMissions: any[];
  nearbyMissionsError: string | null;
  myMissions: any[];
  myMissionsError: string | null;
}


const INITIAL_STATE: SitterDashboardData = {
  loading: true,
  error: null,

  profileCompletion: 0,
  identityVerified: false,
  identityStatus: "not_submitted",
  completedSits: 0,
  avgRating: 0,
  reviewsCount: 0,
  badgeCount: 0,
  totalApps: 0,
  cancellations: 0,
  pendingAppsCount: 0,
  unreadCount: 0,
  unreadLoading: true,
  unreadError: null,
  isAvailable: false,
  competencesCount: 0,
  interestsCount: 0,
  isFounder: false,
  postalCode: null,
  avatarUrl: null,
  bio: null,
  hasAnimalExperience: false,
  hasEmergencyProfile: false,
  hasAcceptedRecent: false,
  nextGuard: null,
  nextGuardError: null,
  ongoingGuard: null,
  pendingApplication: null,
  reviewDue: null,
  appliedSitIds: [],
  nearbyListings: [],
  nearbyListingsRadius: null,
  nearbyError: null,
  articles: [],
  badges: [],
  onboardingCompleted: false,
  onboardingDismissed: false,
  minimalCompleted: false,
  reputation: null,
  groupedBadges: [],
  nearbyMissions: [],
  nearbyMissionsError: null,
  myMissions: [],
  myMissionsError: null,
};

export function useSitterDashboardData(userId: string | undefined) {
  const [data, setData] = useState<SitterDashboardData>(INITIAL_STATE);
  const [reloadTick, setReloadTick] = useState(0);
  const reload = useCallback(() => setReloadTick((t) => t + 1), []);

  const setPartial = useCallback(
    (partial: Partial<SitterDashboardData>) =>
      setData((prev) => ({ ...prev, ...partial })),
    []
  );

  useEffect(() => {
    if (!userId) return;
    // Reset to initial state when userId changes, prevents the unread badge
    // (and other counters) from flickering with the previous user's values
    // while the new fetch is in flight.
    let cancelled = false;
    setData(INITIAL_STATE);


    const load = async () => {
      // Vague 1 : toutes les requêtes qui ne dépendent que de userId.
      const todayIso = new Date().toISOString().slice(0, 10);
      const [
        appsRes, sitterRes, profileRes, reviewsRes,
        badgesRes, articlesRes, unreadRes, allBadgesRes, emProfileRes, reputationRes,
        meApproxRes, listingsRes, myMissionsRes,
      ] = await Promise.all([
        fetchMyApplicationsIndex(userId!).then((data) => ({ data: data.map((a) => ({ ...a })), error: null })).catch((error) => ({ data: null, error })),
        fetchMySitterProfile(userId!),
        fetchMyProfile(userId!),
        supabase.from("reviews")
          .select("overall_rating").eq("reviewee_id", userId).eq("published", true),
        fetchMyBadges(userId!).then((data) => ({ data, error: null })).catch((error) => ({ data: [] as any[], error })),
        // Lot P3 : articles jamais affichés par le tableau de bord gardien, lecture retirée.
        Promise.resolve({ data: [] as any[], error: null }),
        (supabase as any).rpc("get_unread_messages_count", { _user_id: userId }),
        // Single badge query, replaces both badgeDetailsRes AND useUserBadges
        fetchMyBadges(userId!).then((data) => ({ data, error: null })).catch((error) => ({ data: [] as any[], error })),
        fetchMyEmergencyProfileId(userId!).then((id) => ({ data: id ? { id } : null, error: null })).catch((error) => ({ data: null, error })),
        // Reputation, replaces useProfileReputation
        (supabase as any).from("profile_reputation")
          .select("*").eq("user_id", userId).maybeSingle(),
        // Coordonnées approximatives de l'utilisateur : lancées toujours, mais
        // utilisées seulement si profiles.latitude ou longitude est null.
        // Lot P1b : latitude_approx n'est que l'arrondi de profiles.latitude,
        // la relire n'apporte rien quand profiles est lu.
        Promise.resolve({ data: null, error: null }),
        // Annonces publiées et non terminées (end_date >= aujourd'hui).
        fetchOpenPublishedSits(userId!).then((r) => ({ data: r.rows.map((x) => ({ ...x })), error: r.error as any })),
        fetchMySmallMissionsIndex(userId!)
          .then((data) => ({ data: data.filter((m) => m.status === "open" || m.status === "completed").slice(0, 8), error: null }))
          .catch((error) => ({ data: [] as any[], error })),
      ]);


      // Socle : profiles obligatoire (compte authentifié = ligne existante),
      // sitter_profiles peut légitimement être absent (PGRST116 = 0 rows) tant
      // que l'utilisateur n'a pas activé son rôle gardien : on l'ignore.
      // applications est également critique (base de la plupart des compteurs).
      const isNoRow = (err: any) => err?.code === "PGRST116";
      const profileErr = profileRes.error && !isNoRow(profileRes.error) ? profileRes.error : null;
      const sitterErr = sitterRes.error && !isNoRow(sitterRes.error) ? sitterRes.error : null;
      const appsErr = appsRes.error ?? null;
      if (profileErr || sitterErr || appsErr) {
        console.error("[useSitterDashboardData] socle error", {
          profile: profileErr, sitter_profile: sitterErr, applications: appsErr,
        });
        if (!cancelled) {
          setData((prev) => ({
            ...prev,
            loading: false,
            error: (profileErr || sitterErr || appsErr)?.message
              || "Erreur de chargement du tableau de bord.",
          }));
        }
        return;
      }



      const profile = profileRes.data;
      const sitter = sitterRes.data;
      const apps = appsRes.data || [];
      const acceptedApps = apps.filter((a: any) => a.status === "accepted");
      const completed = acceptedApps.filter((a: any) => a.sit?.status === "completed").length;
      const reviews = reviewsRes.data || [];
      const avg = reviews.length > 0
        ? reviews.reduce((s: number, r: any) => s + r.overall_rating, 0) / reviews.length
        : 0;

      const recentAccepted = acceptedApps.some((a: any) => {
        const created = new Date(a.created_at);
        return differenceInDays(new Date(), created) <= 7;
      });

      // Group badges (replaces useUserBadges)
      const allBadges = allBadgesRes.data || [];
      const grouped = allBadges.reduce((acc: Record<string, GroupedBadge>, b: any) => {
        if (!acc[b.badge_id]) acc[b.badge_id] = { badge_id: b.badge_id, created_at: b.created_at, count: 0 };
        acc[b.badge_id].count++;
        return acc;
      }, {} as Record<string, GroupedBadge>);
      const groupedBadges: GroupedBadge[] = Object.values(grouped);

      // Reputation (replaces useProfileReputation)
      const reputation: ReputationData | null = reputationRes.data ?? null;

      // Nearby listings, tri purement géodésique (haversine) sur la position
      // approximative du propriétaire. Plus de filtre département : la promesse
      // « près de chez vous » s'aligne sur la distance réelle, pas sur un
      // découpage administratif. Fallback de rayon 30 → 50 → 100 km (mêmes
      // paliers que useNearbyHelpers pour la cohérence UX). Sans géoloc côté
      // gardien, on retombe sur l'ordre chronologique récent (filet).
      // Fallback : si profiles.latitude est null, on retombe sur
      // public_profiles.latitude_approx pour calculer quand même les distances
      // (sinon les helpers Lyon comme Taoufik/Maria Elisa apparaissent sans km).
      let meLat = (profile as any)?.latitude as number | null | undefined;
      let meLng = (profile as any)?.longitude as number | null | undefined;
      if (meLat == null || meLng == null) {
        const meApprox = meApproxRes.data as any;
        if (meApprox?.latitude_approx && meApprox?.longitude_approx) {
          meLat = meApprox.latitude_approx as number;
          meLng = meApprox.longitude_approx as number;
        }
      }

      const hasMyCoords = typeof meLat === "number" && typeof meLng === "number";
      const NEARBY_LISTINGS_RADIUS_STEPS = [30, 50, 100];
      const NEARBY_LISTINGS_LIMIT = 4;

      // Étape A : tout ce qui se calcule en mémoire à partir de la vague 1,
      // sans aucune requête réseau.

      const allListings = (listingsRes.error ? null : listingsRes.data) as any[] | null;
      const candidateOwnerIds = listingsRes.error
        ? []
        : Array.from(new Set((allListings || []).map((s: any) => s.user_id)));

      const now = new Date();
      const futureGuards = acceptedApps
        .filter((a: any) => a.sit?.start_date && (daysFromToday(a.sit.start_date, now) ?? -1) > 0)
        .sort((a: any, b: any) => String(a.sit.start_date).localeCompare(String(b.sit.start_date)));

      // Lot L7 : garde en cours et garde terminée à raconter (aucune lecture de plus
      // sauf les avis déjà laissés, lus seulement s'il existe une garde terminée récente).
      const ongoingApp = acceptedApps.find((a: any) =>
        a.sit && (a.sit.status === "confirmed" || a.sit.status === "in_progress")
        && isOngoingDay(a.sit.start_date, a.sit.end_date, now)) ?? null;
      // Lot FIN2 : rappel tant qu'aucun avis n'est déposé, 90 jours au plus (14 avant).
      const recentDoneApps = acceptedApps.filter((a: any) => a.sit && reviewReminderDue(a.sit, now));
      const guardTargets = [ongoingApp, futureGuards[0] ?? null].filter(Boolean) as any[];
      const detailOwnerIds = Array.from(new Set(
        [...guardTargets, ...recentDoneApps].map((a: any) => a.sit?.user_id).filter(Boolean),
      )) as string[];
      const guardPropertyIds = Array.from(new Set(guardTargets.map((a: any) => a.sit?.property_id).filter(Boolean))) as string[];

      // Étape B, vague 2 : un seul Promise.all.
      // 1) Coordonnées des propriétaires, en
      //    lots de 150 ids lancés en parallèle. Obligatoire : au-delà d'environ
      //    390 UUID dans un .in(), l'URL PostgREST dépasse la limite serveur et
      //    la requête échoue. Chaque lot lit aussi `error`.
      // 2) Prénom du propriétaire de la prochaine garde (si elle existe).
      // 3) Animaux de la prochaine garde (si elle existe).
      const coordsIds = candidateOwnerIds;
      // Lot P1b : chargeur partagé (lots de 150 et cache par identifiant).
      const coordsBatches = [publicProfilesLoader.rows(coordsIds)];
      const neutralResult = Promise.resolve({ data: null, error: null } as any);
      const detailOwnersPromise = detailOwnerIds.length > 0
        ? publicProfilesLoader.rows(detailOwnerIds).then((r) => ({ data: r.data, error: r.error }))
        : Promise.resolve({ data: [] as any[], error: null } as any);
      const guardPetsPromise = guardPropertyIds.length > 0
        ? supabase.from("pets").select("id, name, species, breed, property_id").in("property_id", guardPropertyIds)
        : neutralResult;
      const writtenReviewsPromise = recentDoneApps.length > 0
        ? supabase.from("reviews").select("sit_id").eq("reviewer_id", userId!).in("sit_id", recentDoneApps.map((a: any) => a.sit.id))
        : neutralResult;

      const [coordsResults, detailOwnersRes, guardPetsRes, writtenReviewsRes] = await Promise.all([
        Promise.all(coordsBatches),
        detailOwnersPromise,
        guardPetsPromise,
        writtenReviewsPromise,
      ]);
      if (cancelled) return;
      const detailOwnerById = new Map<string, any>(((detailOwnersRes as any).data ?? []).map((o: any) => [o.id, o]));
      const petsOf = (propertyId: string | null | undefined) =>
        ((guardPetsRes as any).data ?? []).filter((p: any) => p.property_id === propertyId);
      const nextOwnerRes = {
        data: futureGuards.length > 0 ? detailOwnerById.get(futureGuards[0].sit.user_id) ?? null : null,
        error: (detailOwnersRes as any).error ?? null,
      };
      const nextPetsRes = {
        data: futureGuards.length > 0 ? petsOf(futureGuards[0].sit.property_id) : null,
        error: (guardPetsRes as any).error ?? null,
      };

      // En mémoire, à partir du même jeu de lignes de coordonnées.
      const coordsErr = (coordsResults as any[]).some((r) => r?.error);
      const coordRows = coordsErr
        ? []
        : (coordsResults as any[]).flatMap((r) => r.data || []);
      const coordById = new Map<string, any>(coordRows.map((o: any) => [o.id, o]));

      let nearbyListings: any[] = [];
      let nearbyListingsRadius: number | null = null;
      let nearbyError: string | null = null;
      if (listingsRes.error || coordsErr) {
        nearbyError = "Impossible de charger les annonces près de chez vous.";
      } else if (candidateOwnerIds.length > 0) {
        const ownerById = coordById;
        const enriched = (allListings || []).map((s: any) => {
          const owner = ownerById.get(s.user_id);
          const distance_km = hasMyCoords && owner?.latitude_approx && owner?.longitude_approx
            ? haversineDistance(
                { lat: meLat as number, lng: meLng as number },
                { lat: owner.latitude_approx, lng: owner.longitude_approx },
              )
            : null;
          return { ...s, distance_km };
        });

        if (hasMyCoords) {
          // Fallback progressif : on cherche un palier qui rend >= 3
          // résultats, sinon on prend tout ce qui rentre dans 100 km.
          const withDistance = enriched.filter((s) => s.distance_km !== null);
          let selected: any[] = [];
          for (const radius of NEARBY_LISTINGS_RADIUS_STEPS) {
            const inRange = withDistance.filter((s) => s.distance_km! <= radius);
            if (inRange.length >= 3) {
              selected = inRange;
              nearbyListingsRadius = radius;
              break;
            }
          }
          if (selected.length === 0) {
            selected = withDistance.filter(
              (s) => s.distance_km! <= NEARBY_LISTINGS_RADIUS_STEPS[NEARBY_LISTINGS_RADIUS_STEPS.length - 1],
            );
            if (selected.length > 0) {
              nearbyListingsRadius = NEARBY_LISTINGS_RADIUS_STEPS[NEARBY_LISTINGS_RADIUS_STEPS.length - 1];
            }
          }
          // Filet ultime : aucune annonce dans 100 km → on met en avant
          // la/les plus proche(s) disponible(s), flaggée(s) is_beyond
          // pour que l'UI affiche un libellé « Plus loin ».
          if (selected.length === 0 && withDistance.length > 0) {
            const sortedAll = [...withDistance].sort(
              (a, b) => (a.distance_km ?? Infinity) - (b.distance_km ?? Infinity),
            );
            selected = sortedAll.slice(0, 2).map((s) => ({ ...s, is_beyond: true }));
            nearbyListingsRadius = null; // signale « hors rayon standard »
          }
          selected.sort((a, b) => (a.distance_km ?? Infinity) - (b.distance_km ?? Infinity));
          nearbyListings = selected.slice(0, NEARBY_LISTINGS_LIMIT);
        } else {
          // Pas de géoloc côté gardien : on ne peut pas trier par
          // distance, on retombe sur l'ordre chronologique récent.
          nearbyListings = enriched.slice(0, NEARBY_LISTINGS_LIMIT);
        }
      }

      // La découverte locale est différée dans LocalUsefulActions, commune aux deux rôles.
      const nearbyMissions: any[] = [];
      const nearbyMissionsError: string | null = null;

      // My missions, published by the sitter (open + completed),
      // with response counts. Chargées en vague 1.
      let myMissions: any[] = [];
      let myMissionsError: string | null = null;
      if (myMissionsRes.error) {
        myMissionsError = "Impossible de charger vos missions publiées.";
      } else {
        myMissions = (myMissionsRes.data as any[]) || [];
      }


      // Next guard
      let nextGuard: any = null;
      let nextGuardError: string | null = appsRes.error
        ? "Impossible de charger votre prochaine garde."
        : null;

      if (futureGuards.length > 0) {
        const g = futureGuards[0];
        if (nextOwnerRes.error || nextPetsRes.error) {
          nextGuardError = "Détails de la prochaine garde indisponibles.";
        }
        nextGuard = {
          ...g.sit,
          ownerName: nextOwnerRes.data?.first_name || "",
          daysUntil: daysFromToday(g.sit.start_date, now) ?? 0,
          pets: nextPetsRes.data || [],
        };
      }

      // Étape C, vague 3 : fallback cover photo. Seul await après la vague 2,
      // car il dépend de la sélection finale de nearbyListings.
      // Si une annonce affichée n'a aucune photo (ni sit.cover_photo_url, ni
      // properties.cover_photo_url, ni properties.photos), on récupère la 1re
      // photo de la galerie propriétaire (owner_gallery) pour éviter la
      // vignette vide.
      // Cas d'usage : annonces récentes publiées sans photo de couverture
      // dédiée, mais dont le propriétaire a une galerie remplie (ex: Marrakech).
      try {
        const needCover = nearbyListings.filter((s: any) => {
          const hasCover = s?.cover_photo_url
            || s?.properties?.cover_photo_url
            || (Array.isArray(s?.properties?.photos) && s.properties.photos[0]);
          return !hasCover;
        });
        const ownerIds = Array.from(new Set(needCover.map((s: any) => s.user_id)));
        if (ownerIds.length > 0) {
          const { data: galleryRows } = await supabase
            .from("owner_gallery")
            .select("user_id, photo_url, position")
            .in("user_id", ownerIds)
            .order("position", { ascending: true });
          const firstByOwner = new Map<string, string>();
          (galleryRows || []).forEach((row: any) => {
            if (!firstByOwner.has(row.user_id)) firstByOwner.set(row.user_id, row.photo_url);
          });
          nearbyListings = nearbyListings.map((s: any) => {
            const hasCover = s?.cover_photo_url
              || s?.properties?.cover_photo_url
              || (Array.isArray(s?.properties?.photos) && s.properties.photos[0]);
            if (hasCover) return s;
            const fallback = firstByOwner.get(s.user_id);
            return fallback ? { ...s, cover_photo_url: fallback } : s;
          });
        }
      } catch {
        // silencieux : pas critique
      }


      // Lot L7 : récit gardien.
      const firstNameOf = (o: any): string | null =>
        typeof o?.first_name === "string" && o.first_name.trim() ? o.first_name.trim().split(/\s+/)[0] : null;
      const ongoingGuard: SitterGuardStory | null = ongoingApp
        ? {
            id: ongoingApp.sit.id,
            start_date: ongoingApp.sit.start_date ?? null,
            end_date: ongoingApp.sit.end_date ?? null,
            city: ongoingApp.sit.city ?? null,
            property_id: ongoingApp.sit.property_id ?? null,
            ownerName: firstNameOf(detailOwnerById.get(ongoingApp.sit.user_id)) ?? "",
            pets: petsOf(ongoingApp.sit.property_id),
          }
        : null;
      const openApp = apps.find((a: any) =>
        ["pending", "viewed", "discussing"].includes(a.status) && a.sit?.status === "published") ?? null;
      const pendingApplication: SitterPendingApplication | null = openApp
        ? {
            sitId: openApp.sit_id ?? openApp.sit?.id,
            ownerFirstName: firstNameOf(coordById.get(openApp.sit?.user_id) ?? detailOwnerById.get(openApp.sit?.user_id)),
            created_at: openApp.created_at ?? null,
            viewed_at: openApp.viewed_at ?? null,
            city: openApp.sit?.city ?? null,
            start_date: openApp.sit?.start_date ?? null,
            end_date: openApp.sit?.end_date ?? null,
            photo: openApp.sit?.cover_photo_url ?? openApp.sit?.properties?.photos?.[0] ?? null,
          }
        : null;
      const reviewedSitIds = new Set((((writtenReviewsRes as any).error ? null : (writtenReviewsRes as any).data) ?? []).map((r: any) => r.sit_id));
      // Avis déjà laissés illisibles : aucun rappel, plutôt qu'un rappel faux.
      const reviewApp = (writtenReviewsRes as any).error
        ? null
        : recentDoneApps
            .filter((a: any) => !reviewedSitIds.has(a.sit.id))
            .sort((a: any, b: any) => String(b.sit.end_date).localeCompare(String(a.sit.end_date)))[0] ?? null;
      const reviewDue: SitterReviewDue | null = reviewApp
        ? { sitId: reviewApp.sit.id, ownerFirstName: firstNameOf(detailOwnerById.get(reviewApp.sit.user_id)) }
        : null;
      const appliedSitIds = Array.from(new Set(apps.map((a: any) => a.sit_id ?? a.sit?.id).filter(Boolean))) as string[];

      if (cancelled) return;
      setData({
        loading: false,
        error: null,
        profileCompletion: profile?.profile_completion || 0,

        identityVerified: profile?.identity_verified || false,
        identityStatus: profile?.identity_verification_status || "not_submitted",
        completedSits: completed,
        avgRating: Math.round(avg * 10) / 10,
        reviewsCount: reviews.length,
        badgeCount: badgesRes.data?.length || 0,
        totalApps: apps.length,
        cancellations: profile?.cancellation_count || 0,
        pendingAppsCount: apps.filter((a: any) => ["pending", "viewed", "discussing"].includes(a.status)).length,
        unreadCount: (unreadRes as any).error ? 0 : ((unreadRes as any).data ?? 0),
        unreadLoading: false,
        unreadError: (unreadRes as any).error
          ? "Impossible de charger vos messages non lus."
          : null,
        isAvailable: sitter?.is_available || false,
        competencesCount: Array.isArray((sitter as any)?.competences) ? (sitter as any).competences.length : 0,
        interestsCount: Array.isArray((sitter as any)?.interests) ? (sitter as any).interests.length : 0,
        isFounder: profile?.is_founder || false,
        postalCode: profile?.postal_code || null,
        avatarUrl: profile?.avatar_url || null,
        bio: profile?.bio || null,
        hasAnimalExperience: !!(sitter?.experience_years && (sitter?.animal_types as any)?.length > 0),
        hasEmergencyProfile: !!emProfileRes.data,
        hasAcceptedRecent: recentAccepted,
        nextGuard,
        nextGuardError,
        ongoingGuard,
        pendingApplication,
        reviewDue,
        appliedSitIds,
        nearbyListings,
        nearbyListingsRadius,
        nearbyError,
        articles: articlesRes.data || [],
        badges: allBadges,
        onboardingCompleted: (profile as any)?.onboarding_completed || false,
        onboardingDismissed: !!(profile as any)?.onboarding_dismissed_at,
        minimalCompleted: (profile as any)?.onboarding_minimal_completed ?? false,
        reputation,
        groupedBadges,
        nearbyMissions,
        nearbyMissionsError,
        myMissions,
        myMissionsError,
      });
    };

    load();
    return () => { cancelled = true; };
  }, [userId, reloadTick]);

  // Realtime sync for availability
  useEffect(() => {
    if (!userId) return;
    const channel = supabase
      .channel("sitter-availability")
      .on("postgres_changes", {
        event: "UPDATE",
        schema: "public",
        table: "sitter_profiles",
        filter: `user_id=eq.${userId}`,
      }, (payload) => {
        if (typeof payload.new?.is_available === "boolean") {
          setPartial({ isAvailable: payload.new.is_available });
        }
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [userId, setPartial]);

  // Manual refetch of the unread counter, exposed for retry on error.
  const refetchUnread = useCallback(async () => {
    if (!userId) return;
    setPartial({ unreadLoading: true, unreadError: null });
    const { data: count, error } = await (supabase as any).rpc(
      "get_unread_messages_count",
      { _user_id: userId }
    );
    if (error) {
      setPartial({
        unreadLoading: false,
        unreadError: "Impossible de charger vos messages non lus.",
      });
      return;
    }
    setPartial({
      unreadCount: (count as number) ?? 0,
      unreadLoading: false,
      unreadError: null,
    });
  }, [userId, setPartial]);

  // Realtime sync for unread messages count.
  // La table `messages` n'a pas de colonne destinataire (routage indirect via
  // conversations.owner_id / sitter_id). Sans filtre, chaque message envoyé
  // par n'importe qui sur la plateforme relançait la RPC ici. On gate donc
  // côté handler avec la liste des conversations de l'utilisateur, chargée
  // au montage puis complétée à la volée pour les nouvelles conversations.
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const memberConvIds = new Set<string>();
    const nonMemberConvIds = new Set<string>(); // cache négatif (borné)

    // Précharge les conversations dont je fais partie.
    (async () => {
      const data = await fetchMyConversationsIndex(userId).catch(() => []);
      if (cancelled) return;
      (data || []).forEach((c: any) => memberConvIds.add(c.id));
    })();

    const refresh = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(async () => {
        const { data: count, error } = await (supabase as any).rpc(
          "get_unread_messages_count",
          { _user_id: userId }
        );
        if (error) {
          setPartial({
            unreadError: "Impossible de rafraîchir vos messages non lus.",
          });
          return;
        }
        setPartial({
          unreadCount: (count as number) ?? 0,
          unreadError: null,
        });
      }, 250);
    };

    const handleMessageEvent = async (payload: any) => {
      const row = payload?.new ?? payload?.old;
      const convId = row?.conversation_id as string | undefined;
      const senderId = row?.sender_id as string | undefined;
      if (!convId) return;
      // Message envoyé par nous-même : jamais un « non lu » pour nous.
      if (senderId && senderId === userId) return;

      if (memberConvIds.has(convId)) {
        refresh();
        return;
      }
      if (nonMemberConvIds.has(convId)) return;

      // Conversation inconnue : vérifie l'appartenance une seule fois.
      const { data: conv } = await supabase
        .from("conversations")
        .select("id")
        .eq("id", convId)
        .or(`owner_id.eq.${userId},sitter_id.eq.${userId}`)
        .maybeSingle();
      if (conv?.id) {
        memberConvIds.add(convId);
        refresh();
      } else {
        // Cache négatif borné pour éviter une croissance infinie.
        if (nonMemberConvIds.size > 500) nonMemberConvIds.clear();
        nonMemberConvIds.add(convId);
      }
    };

    const channel = supabase
      .channel(`sitter-unread-${userId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, handleMessageEvent)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "messages" }, handleMessageEvent)
      // Nouvelle conversation où l'utilisateur est partie prenante : on l'ajoute
      // au set pour ne pas rater son premier message.
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "conversations" }, (payload: any) => {
        const c = payload?.new;
        if (c && (c.owner_id === userId || c.sitter_id === userId)) {
          memberConvIds.add(c.id);
        }
      })
      .subscribe();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
      supabase.removeChannel(channel);
    };
  }, [userId, setPartial]);

  const toggleAvailability = useCallback(async () => {
    if (!userId) return;
    const newVal = !data.isAvailable;
    setPartial({ isAvailable: newVal });
    const saved = await saveOrWarn(supabase.from("sitter_profiles").update({ is_available: newVal }).eq("user_id", userId), "disponibilite");
    if (!saved) setPartial({ isAvailable: !newVal });
  }, [userId, data.isAvailable, setPartial]);

  return { ...data, setPartial, toggleAvailability, refetchUnread, reload };
}
