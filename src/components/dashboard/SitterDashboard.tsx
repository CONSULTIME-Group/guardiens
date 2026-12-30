import HomePreviewGate from "@/components/home2/HomePreviewGate";
import { DeferredMount, StagedMount, useIsDesktopRail } from "@/components/dashboard/shared/DeferredMount";
/**
 * Tableau de bord gardien (lot D2, maquette validée), même méthode que le
 * lot D1 côté propriétaire : accueil visible tout de suite, une seule
 * vedette, peu de blocs, colonne de droite courte, chiffres exacts.
 */
import { useAlmaCulturalFact } from "@/hooks/useAlmaCulturalFact";
import { useAlmaUsageNudge } from "@/hooks/useAlmaUsageNudge";
import { useAlmaFirstMeeting } from "@/hooks/useAlmaFirstMeeting";
import { AlmaFirstMeeting } from "@/components/ai/alma/AlmaFirstMeeting";
import { useAuth } from "@/contexts/AuthContext";
import { useSearchParams } from "@/lib/router-compat";
import { useLocalUsefulActions } from "@/hooks/useLocalUsefulActions";
import { readStoredLocalActionRadius, selectLocalUsefulActions } from "@/lib/localUsefulActions";
import { useArrivalV2Account } from "@/hooks/useArrivalV2Account";
import { useAccessLevel, MIN_COMPLETION_TO_APPLY } from "@/hooks/useAccessLevel";
import { useSitterDashboardData } from "@/hooks/useSitterDashboardData";
import { useNearbyHelpers } from "@/hooks/useNearbyHelpers";
import { useHelpersProximityCount } from "@/hooks/useHelpersProximityCount";
import { useHelpsWithMissing } from "./HelpsWithReminder";
import { useDashboardMovement } from "@/hooks/useDashboardMovement";
import { buildMovementBand, nearestSitLine } from "@/lib/dashboardMovement";
import { calendarDate } from "@/lib/calendarDate";
import SitterAlertZoneCard from "./sitter/SitterAlertZoneCard";
import { useAlertZoneOptions } from "@/hooks/useAlertZoneOptions";
import { alertZonesFull, buildAlertZoneChoices, isFarFromSits } from "@/lib/alertZoneOptions";
import DashboardBlock from "@/components/dashboard/shared/DashboardBlock";
import MovementBand from "./shared/MovementBand";
import { formatDateRangeFr } from "@/lib/formatDateRangeFr";
import { formatCityLabel } from "@/lib/cityLabel";
import DashboardLoadError from "./DashboardLoadError";

import RoleActivationBanner from "./RoleActivationBanner";
import OwnerInboxNudge from "./sitter/OwnerInboxNudge";
import AccessGateBanner from "@/components/access/AccessGateBanner";

import SitterCockpit, { type SitterCockpitLine } from "./sitter/SitterCockpit";
import type { CockpitTodo } from "./owner/OwnerCockpit";
import DashboardSectionState from "./sitter/DashboardSectionState";
import SitterDashboardSkeleton from "./sitter/SitterDashboardSkeleton";
import SitterMatchSection from "./sitter/SitterMatchSection";
import SitterMissingOpportunities from "./sitter/SitterMissingOpportunities";
import AlmaRailWhisper from "./sitter/AlmaRailWhisper";
import SitterOpeningCard from "./sitter/SitterOpeningCard";
import OwnerEntraideBand from "./owner/OwnerEntraideBand";
import CommunityPulseLine from "./shared/CommunityPulseLine";
import { useSitterPriorityAction } from "@/hooks/useSitterPriorityAction";
import NextStepRailCard from "./shared/NextStepRailCard";
import RailReadingsCard from "./shared/RailReadingsCard";
import ReassuranceRailCard from "./shared/ReassuranceRailCard";
import DashboardRail from "./shared/DashboardRail";
import { KeysCarnetBand } from "@/components/keys/Carnet";
import { useRailReadings } from "@/hooks/useRailReadings";
import { useProfileCompletionMissing } from "@/hooks/useProfileCompletionMissing";
import { sitterNextStep } from "@/lib/dashboardNextStep";

import { useIsNewSitter } from "@/hooks/useIsNewUser";
import { useSitterTopAffinitySits } from "@/hooks/useSitterTopAffinitySits";
import { SITTER_APPLICATIONS_PATH } from "@/lib/sitterApplicationsLink";
import { Suspense, useMemo, useState } from "react";
import { Link } from "@/lib/router-compat";
import { resolveSitterStory } from "@/lib/dashboardStory";
import { buildSitterStoryInput } from "@/lib/sitterStoryInput";
import { localTodayIso } from "@/lib/localDate";
import StoryHero from "./story/StoryHero";
import { SeasonMemberCard } from "@/components/season/SeasonMemberCard";
import type { PrepareSitTarget } from "./story/PrepareSitSheet";
import { lazyWithRetry } from "@/lib/lazyWithRetry";

// Lot L9 : chargée au premier geste « Écrire à » d'une garde confirmée.
const MemberHomeCards = lazyWithRetry(() => import("./shared/MemberHomeCards"), "MemberHomeCards");
const PrepareSitSheet = lazyWithRetry(() => import("./story/PrepareSitSheet"), "PrepareSitSheet");
import RoleSwitch from "./story/RoleSwitch";
import EntraideLine from "./story/EntraideLine";
import { AussiPourVous } from "@/components/look/AussiPourVous";
import { useFeatureFlag } from "@/hooks/useFeatureFlag";
import { OUTINGS_FLAG } from "@/lib/outingsFlag";
import { sitterLookRows } from "@/lib/lookDashboard";
import { isLookOn } from "@/lib/lookPreview";
import EntraideFollowUp from "./story/EntraideFollowUp";
import { isHomeV2On } from "@/lib/homeV2";
import SitterHomeV2, { profileGaps } from "@/components/home2/SitterHomeV2";
import { formatFirstName } from "@/lib/formatFirstName";
import { useCompactStory } from "./story/useCompactStory";
import PublishedNotice from "./story/PublishedNotice";
import AlmaAvailabilityInvite from "./story/AlmaAvailabilityInvite";
import AlmaIdeaCard from "./story/AlmaIdeaCard";
import AlmaCircleCard from "./story/AlmaCircleCard";
import { useAlmaIdea } from "@/hooks/useAlmaIdea";
import { useAlmaCircle } from "@/hooks/useAlmaCircle";
import { useMyProfile } from "@/lib/myProfile";
import { profileNudgeAllowed } from "@/lib/alma/profileNudge";
import { useAlmaQuiet } from "@/hooks/useAlmaQuiet";
import { canInviteToAvailability, isAvailabilitySnoozed } from "@/lib/availabilityGesture";

const DAY_MONTH = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long" });

export const SITTER_ENTRAIDE_HEADLINE = "Entre deux gardes, un coup de main près de chez vous.";

const SitterDashboard = () => {
  const { user } = useAuth();
  const arrivalV2 = useArrivalV2Account(user?.id);
  const { level, profileCompletion: accessProfileCompletion } = useAccessLevel();
  const [searchParams, setSearchParams] = useSearchParams();
  const { shouldShow: showAlmaFirstMeeting, markSeen: markAlmaFirstMeetingSeen, recordSeen: recordAlmaFirstMeetingSeen } = useAlmaFirstMeeting();
  // Une seule voix Alma par écran, portée par AlmaRailWhisper dans le rail.
  useAlmaCulturalFact({ surface: "dashboard", context: { role: "sitter" }, enabled: false });

  const {
    loading, error, profileCompletion, identityVerified, identityStatus,
    completedSits, totalApps,
    pendingAppsCount, unreadCount, isAvailable, competencesCount, interestsCount,
    postalCode, avatarUrl, bio, hasAnimalExperience,
    nextGuard, nextGuardError,
    nearbyListings, nearbyError,
    myMissions, reload,
    ongoingGuard, pendingApplication, reviewDue, appliedSitIds, setPartial,
  } = useSitterDashboardData(user?.id);
  // Lot UA2 : le rail propose le même coup de main que le bloc commun (même lecture
  // partagée par React Query, même rayon choisi, mêmes règles de savoir-faire).
  const { data: localSources } = useLocalUsefulActions(user?.id);
  const nearbyMissions = localSources?.point && user?.id
    ? selectLocalUsefulActions(localSources.actions, {
      point: localSources.point, skills: localSources.skills, interests: localSources.interests,
      radiusKm: readStoredLocalActionRadius(user.id),
    }).filter((a) => a.kind !== "association").map((a) => ({
      id: a.id.replace(/^mission:/, ""), title: a.title, city: a.city,
      category: a.kind === "projet" ? "projet" : null, status: "open",
    }))
    : [];

  const rawIsNewSitter = useIsNewSitter({ totalApps: totalApps ?? 0, completedSits: completedSits ?? 0 });
  // Aperçu design : ?sitterView=confirmed ou ?sitterView=new force la branche.
  const sitterViewParam = searchParams.get("sitterView");
  const isNewSitter = sitterViewParam === "new" ? true : sitterViewParam === "confirmed" ? false : rawIsNewSitter;
  useAlmaUsageNudge({
    surface: "sitter_dashboard",
    role: "sitter",
    state: isNewSitter
      ? "new_sitter"
      : (profileCompletion ?? 100) < MIN_COMPLETION_TO_APPLY
        ? "profile_incomplete"
        : "any",
    enabled: false,
  });
  const { topSits, fallbackSits, rankedSits: homeSits, rankingSource, totalPublished, nearestKm, isLoading: nbaLoading } = useSitterTopAffinitySits();

  // Compteur unique réconcilié (même source que le pouls), jamais la taille d'une liste plafonnée.
  const { data: nearbyHelpersData } = useNearbyHelpers(user?.id);
  const { data: helpersProximity } = useHelpersProximityCount(user?.id);
  const nearbyHelpersCount = helpersProximity?.localCount ?? nearbyHelpersData?.helpers?.length ?? 0;

  // Lot D2 : accueil.
  const helpsWithMissing = useHelpsWithMissing();
  const isDesktopRail = useIsDesktopRail();
  // Lot D4 : ce qui a bougé depuis la dernière visite, sur ordinateur seulement
  // (remplace la ligne get_activity_since_last_visit, même nombre de lectures).
  const movement = useDashboardMovement(user?.id, isDesktopRail);
  // Lot D7 (état G3) : gardien loin de tout (garde ouverte la plus proche au-delà de 50 km),
  // ses zones d'alerte possibles, lues seulement dans cet état sur ordinateur.
  const farFromSits = isDesktopRail && isFarFromSits(movement.data?.nearest_sit?.distance_km, !!nextGuard);
  const alertZone = useAlertZoneOptions(user?.id, farFromSits);

  /* ── Lot L7 : récit gardien (aucune lecture de plus) ── */
  const compactStory = useCompactStory();
  const rankedSits = topSits.length > 0 ? topSits : fallbackSits;
  const story = useMemo(() => resolveSitterStory(buildSitterStoryInput({
    today: localTodayIso(),
    ongoingGuard: ongoingGuard ?? null,
    nextGuard: nextGuard ?? null,
    reviewDue: reviewDue ?? null,
    pendingApplication: pendingApplication ?? null,
    rankedSits,
    appliedSitIds: appliedSitIds ?? [],
    openCount: totalPublished,
  })), [ongoingGuard, nextGuard, reviewDue, pendingApplication, rankedSits, appliedSitIds, totalPublished]);

  // Lot TDB1 : la carte attend les gardes ouvertes avant de se peindre. Sans cela, « 24 gardes ouvertes vous
  // attendent » s'affichait 0,2 s puis laissait la place à la vraie carte (204 passages sur 205).
  const storyWaits = nbaLoading && !ongoingGuard && !nextGuard && !reviewDue;

  // Lot ALM4 : au téléphone, Alma propose de se rendre disponible d'un toucher.
  const { quiet: almaHidden, loading: almaHiddenLoading } = useAlmaQuiet();
  const [availabilityTouched, setAvailabilityTouched] = useState(false);
  const [availabilityLater, setAvailabilityLater] = useState(false);

  // Lot L9 : « Écrire à {propriétaire} » d'une garde confirmée ouvre la feuille de préparation.
  const [prepareOpen, setPrepareOpen] = useState(false);
  // Lot LIS3 : « Voir plus » déplie le reste du tableau de bord au téléphone.
  const [moreOpen, setMoreOpen] = useState(false);
  const lookOutingsOpen = useFeatureFlag(OUTINGS_FLAG).enabled;
  // Montée au premier geste, puis gardée : la feuille se referme avec son historique.
  const [prepareMounted, setPrepareMounted] = useState(false);
  const prepareTarget: PrepareSitTarget | null = nextGuard?.id && nextGuard?.user_id
    ? { sitId: nextGuard.id, ownerId: nextGuard.user_id, ownerFirstName: nextGuard.ownerName || null, startDate: nextGuard.start_date ?? null }
    : null;
  const onStoryAction = prepareTarget
    ? () => {
        setPrepareMounted(true);
        setPrepareOpen(true);
      }
    : undefined;

  const sitterPriorityAction = useSitterPriorityAction({
    nextGuard,
    profileCompletion: profileCompletion ?? 0,
    postalCode: postalCode ?? null,
    nearbyListings: nearbyListings ?? [],
    isAvailable: !!isAvailable,
    competencesCount: competencesCount ?? 0,
    interestsCount: interestsCount ?? 0,
    identityDone: identityStatus === "verified" || identityStatus === "pending" || !!identityVerified,
    completedSitsCount: completedSits ?? 0,
  });
  const identityRailAction = sitterPriorityAction.variant === "identity" ? sitterPriorityAction : null;

  const railReadings = useRailReadings({ role: "sitter", userId: user?.id, upcomingGuard: nextGuard });
  const completionMissing = useProfileCompletionMissing("sitter", user?.id);

  const nextStepRail = sitterNextStep({
    nextGuard: (nextGuard as any) ?? null,
    postalCode: postalCode ?? null,
    hasAvatar: !!avatarUrl,
    hasBio: !!(bio && bio.length >= 50),
    identityAction: identityRailAction
      ? { title: identityRailAction.title, cta: identityRailAction.ctaLabel, href: identityRailAction.ctaTo }
      : null,
    profileCompletion: completionMissing.score ?? profileCompletion ?? 0,
    missing: completionMissing.missing,
    action: {
      nearbyListings: (nearbyListings ?? []) as any,
      nearbyMissions: (nearbyMissions ?? []) as any,
      starSitId: (topSits[0] ?? fallbackSits[0])?.id ?? null,
      // Lot D3 : jamais une garde déjà visible dans la colonne principale.
      shownSitIds: Array.from(new Set([...topSits, ...fallbackSits].map((s) => s.id))).slice(0, 3),
    },
  });

  // Liste d'ouverture (nouveau gardien) : mêmes étapes que l'ancienne checklist.
  const allChecklistDone =
    !!avatarUrl &&
    !!(bio && bio.length >= 50) &&
    !!postalCode &&
    !!hasAnimalExperience &&
    (identityStatus === "verified" || !!identityVerified);
  const openingVisible = isNewSitter && !allChecklistDone;

  // Lot ALM7 : l'idée du jour laisse passer la première rencontre avec Alma, une garde en vue et les premiers pas du profil.
  const { data: myProfile } = useMyProfile(user?.id);
  const ideas = useAlmaIdea({
    userId: user?.id,
    city: formatCityLabel(myProfile?.city) || null,
    home: true,
    allowed: !loading && !(isDesktopRail && openingVisible) && !showAlmaFirstMeeting && !nextGuard && !ongoingGuard && !profileNudgeAllowed(profileCompletion ?? 0),
  });
  const circleOpen = useAlmaCircle(loading || ongoingGuard ? undefined : user?.id, nextGuard);

  if (loading) return <SitterDashboardSkeleton />;
  if (error) return <DashboardLoadError onRetry={reload} detail={error} />;

  // Ligne sous le titre : prochaine garde, sinon (lot D4) la garde ouverte la
  // plus proche quand elle est au-delà de 50 km, sinon rien.
  const farLine = nearestSitLine(
    movement.data?.nearest_sit,
    formatCityLabel,
    (iso) => DAY_MONTH.format(calendarDate(iso)),
  );
  const guardRange = nextGuard ? formatDateRangeFr(nextGuard.start_date, nextGuard.end_date) : null;
  const cockpitLine: SitterCockpitLine | null = nextGuard && guardRange
    ? {
        text: `Votre prochaine garde : ${guardRange}${nextGuard.city ? `, à ${formatCityLabel(nextGuard.city)}` : ""}.`,
        link: { label: "Préparer", to: `/sits/${nextGuard.id}` },
      }
    : farLine
      ? { text: farLine, link: { label: "Voir la garde", to: `/sits/${movement.data!.nearest_sit!.sit_id}` } }
      : null;
  const movementBand = buildMovementBand("sitter", movement.data, { previousVisit: movement.previousVisit });
  const showAlertZone =
    farFromSits && !openingVisible && !!alertZone && (buildAlertZoneChoices(alertZone).length > 0 || alertZonesFull(alertZone));

  // Rangée « À faire » : actions réelles en attente, 3 au plus, dans cet ordre.
  const todos: CockpitTodo[] = [];
  if ((pendingAppsCount ?? 0) > 0) todos.push({ key: "apps", label: "Candidatures en attente de réponse", to: SITTER_APPLICATIONS_PATH, count: pendingAppsCount });
  if ((unreadCount ?? 0) > 0) todos.push({ key: "messages", label: "Messages à lire", to: "/messages", count: unreadCount });
  if (!postalCode) todos.push({ key: "postal", label: "Votre code postal", to: "/profile?focus=postal_code" });
  if (helpsWithMissing) todos.push({ key: "helps", label: "Votre phrase d'entraide", to: "/ma-ligne" });

  const myActiveMission = myMissions.find((m: any) => m.status !== "completed" && m.status !== "cancelled") ?? null;
  // Lot L7 : sous le récit, les candidatures sont racontées par le récit lui-même.
  const storyTodos = todos.filter((t) => t.key !== "apps");
  // Sous le récit, la garde mise en avant n'est pas répétée dans la liste.
  const storyOpeningId = story.chapter === "opening" || story.chapter === "second_application"
    ? story.cta.href.replace(/^\/sits\//, "")
    : null;
  const listSits = (rows: typeof topSits) => (storyOpeningId ? rows.filter((r) => r.id !== storyOpeningId) : rows);
  const showAccessGate = !(level === 4 || level === "3B");

  // Lot D5 : mesure par bloc, même découpage sur ordinateur et téléphone.
  const blockLayout = isDesktopRail ? "desktop" as const : "phone" as const;

  // Lot ALM4 : la carte reste après le geste (« Annuler »), et Alma n'a qu'une voix par écran.
  const showAvailabilityInvite = !isDesktopRail && !!user?.id && !availabilityLater && (availabilityTouched || (!almaHiddenLoading && canInviteToAvailability({
    isAvailable: !!isAvailable,
    profileCompletion,
    almaHidden,
    opening: openingVisible || showAlmaFirstMeeting,
    hasGuard: !!nextGuard || !!ongoingGuard,
    snoozed: isAvailabilitySnoozed(user.id),
  })));

  // Lot ALM7 : une seule voix d'Alma. Le cercle sous une garde à venir, sinon l'idée du jour.
  const almaCard = circleOpen && user?.id && nextGuard
    ? <AlmaCircleCard key={nextGuard.id} userId={user.id} guard={nextGuard} rail={isDesktopRail} />
    : ideas && !showAvailabilityInvite && user?.id
      ? <AlmaIdeaCard userId={user.id} ideas={ideas} rail={isDesktopRail} />
      : null;

  /* Lot LIS2 : allure « pinceau » au téléphone, une carte puis « Aussi pour vous » en lignes. */
  const lookPhone = !isDesktopRail && isLookOn();
  const foldRest = lookPhone && !moreOpen;
  /* Lot CLE10b : au téléphone, le bloc du jeu suit le récit au lieu d'attendre la fin de la colonne de droite. */
  const keysBlock = (
    <DashboardBlock block="keys" space="sitter" layout={blockLayout}><div className="space-y-4"><KeysCarnetBand role="sitter" /></div></DashboardBlock>
  );
  // Lot ALM14 : l'invitation à se rendre disponible revient sur le nouvel accueil, téléphone et ordinateur.
  const homeAvailability = !!user?.id && !availabilityLater && (availabilityTouched || (!almaHiddenLoading && canInviteToAvailability({
    isAvailable: !!isAvailable,
    profileCompletion,
    almaHidden,
    opening: showAlmaFirstMeeting,
    hasGuard: !!nextGuard || !!ongoingGuard,
    snoozed: isAvailabilitySnoozed(user.id),
  })));
  /* Lot TDB2 : nouvel accueil, fermé pour tous tant que HOME_V2_LIVE est faux (?accueil=2 pour le voir). */
  if (isHomeV2On() && user?.id) {
    const storyLeads = !!ongoingGuard || !!nextGuard || !!reviewDue;
    return (
      <DashboardBlock block="story" space="sitter" layout={blockLayout}>
        <HomePreviewGate desktop={isDesktopRail} today={localTodayIso()}>
        <SitterHomeV2
          firstName={formatFirstName(user.firstName) || null}
          desktop={isDesktopRail}
          today={localTodayIso()}
          loading={nbaLoading}
          sits={homeSits}
          appliedSitIds={appliedSitIds ?? []}
          openCount={totalPublished ?? 0}
          pending={pendingApplication ?? null}
          review={reviewDue ? { name: formatFirstName(reviewDue.ownerFirstName) || null, sitId: reviewDue.sitId, leads: !ongoingGuard && !nextGuard } : null}
          gaps={profileGaps({ hasAvatar: !!avatarUrl, hasBio: !!(bio && bio.length >= 50), hasPostalCode: !!postalCode })}
          story={storyLeads ? (
            <>
              <StoryHero story={story} compact={compactStory} onAction={onStoryAction} layout={isDesktopRail ? "desktop" : "phone"} />
              {prepareMounted && (
                <Suspense fallback={null}>
                  <PrepareSitSheet open={prepareOpen} onOpenChange={setPrepareOpen} target={prepareTarget} userId={user.id} sitterFirstName={user.firstName} chapter={story.chapter} />
                </Suspense>
              )}
            </>
          ) : undefined}
          cards={<Suspense fallback={null}><MemberHomeCards role="sitter" /></Suspense>}
          availability={homeAvailability ? (
            <AlmaAvailabilityInvite
              userId={user.id}
              onChange={(available) => { setAvailabilityTouched(true); setPartial({ isAvailable: available }); }}
              onLater={() => setAvailabilityLater(true)}
            />
          ) : undefined}
          notices={<><PublishedNotice /><OwnerInboxNudge /></>}
          follow={<>
            {circleOpen && nextGuard && <AlmaCircleCard key={nextGuard.id} userId={user.id} guard={nextGuard} rail={isDesktopRail} />}
            {showAlertZone && alertZone && (
              <SitterAlertZoneCard userId={user.id} data={alertZone} nearestKm={movement.data?.nearest_sit?.distance_km != null ? Math.round(Number(movement.data.nearest_sit.distance_km)) : null} />
            )}
            <EntraideFollowUp />
          </>}
        />
        </HomePreviewGate>
      </DashboardBlock>
    );
  }
  const railContent = (
    <>
      {/* Lot CLE9 : le bandeau Mes récompenses en tête de la colonne de droite, l'idée de la semaine juste dessous. */}
      {isDesktopRail && keysBlock}
      {/* Lot CLE3 : quêtes de la semaine, en tête de la colonne de droite à l'ordinateur. */}
      
      {nextStepRail && <DashboardBlock block="next_step" space="sitter" layout={blockLayout}><NextStepRailCard step={nextStepRail} /></DashboardBlock>}
      {isDesktopRail && almaCard && <DashboardBlock block="alma" space="sitter" layout={blockLayout}>{almaCard}</DashboardBlock>}
      {!showAvailabilityInvite && !almaCard && <DashboardBlock block="alma" space="sitter" layout={blockLayout}>
      <AlmaRailWhisper
        profileCompletion={profileCompletion ?? 0}
        isAvailable={!!isAvailable}
        skillsMissing={competencesCount === 0 && user?.role !== "both" && !helpsWithMissing}
        {...(isNewSitter
          ? { variant: "newSitter" as const, openingCardVisible: openingVisible }
          : { checklistVisible: false })}
      />
      </DashboardBlock>}
      {isDesktopRail && <DashboardBlock block="reassurance" space="sitter" layout={blockLayout}><ReassuranceRailCard community={movement.data?.community ?? null} /></DashboardBlock>}
      {railReadings.length > 0 && <DashboardBlock block="readings" space="sitter" layout={blockLayout}><RailReadingsCard items={railReadings} /></DashboardBlock>}
      {showAccessGate && (
        <DashboardBlock block="access_gate" space="sitter" layout={blockLayout}>
          <AccessGateBanner level={level} profileCompletion={accessProfileCompletion} context="guard" />
        </DashboardBlock>
      )}
    </>
  );

  return (
    <div className="overflow-hidden lg:overflow-visible pb-24 md:pb-8">
      {isDesktopRail && showAlmaFirstMeeting && (
        <DashboardBlock block="alma_first_meeting" space="sitter" layout={blockLayout} className="px-4 sm:px-5 md:px-8 pt-2">
          <AlmaFirstMeeting role="sitter" onDone={markAlmaFirstMeetingSeen} onSeen={recordAlmaFirstMeetingSeen} />
        </DashboardBlock>
      )}
      {isDesktopRail && (
        <DashboardBlock block="role_activation" space="sitter" layout={blockLayout} className="px-4 sm:px-5 md:px-8">
          <RoleActivationBanner userRole={user?.role || "sitter"} />
        </DashboardBlock>
      )}

      {/* Lot X3a (A-07) : candidatures reçues d'un compte double rôle. */}
      {isDesktopRail && (
        <DashboardBlock block="inbox_nudge" space="sitter" layout={blockLayout} className="px-4 sm:px-5 md:px-8 mt-3 empty:hidden">
          <OwnerInboxNudge />
        </DashboardBlock>
      )}

      {/* Grille lots D1 et D2 : colonne principale 720 px, colonne de droite 328 px, écart 48 px */}
      <div className="min-w-0">
        <div className="mx-auto w-full max-w-[720px] lg:max-w-[1160px] px-4 sm:px-5 lg:px-8 lg:grid lg:grid-cols-[minmax(0,720px)_328px] lg:gap-[48px] lg:justify-center lg:items-start">
          <div className="min-w-0 space-y-[34px] md:space-y-[52px] lg:space-y-[32px]">
            {/* Lot CLE3 : quêtes de la semaine, en tête de la colonne principale au téléphone. */}
            
            {isDesktopRail ? (
              /* 1. Accueil (ordinateur, inchangé jusqu'au 31/01/2027) */
              <DashboardBlock block="cockpit" space="sitter" layout={blockLayout}>
              <SitterCockpit
                firstName={user?.firstName}
                isAvailable={!!isAvailable}
                greeting={openingVisible ? "Bienvenue" : undefined}
                line={cockpitLine}
                todos={todos}
                movement={movementBand ? <MovementBand band={movementBand} space="sitter" /> : null}
              />
              </DashboardBlock>
            ) : (
              /* Lot L7 : accueil téléphone, le récit d'abord (direction B de l'arène v2). */
              <DashboardBlock block="story" space="sitter" layout={blockLayout}>
              <div className="space-y-[14px] pt-3" data-testid="sitter-story-home">
                {/* Lot L8 : retour calme après une candidature envoyée depuis l'annonce. */}
                <PublishedNotice />
                {!lookPhone && !compactStory && <RoleSwitch />}
                {storyWaits
                  ? <div data-testid="story-wait" aria-busy="true" className="min-h-[430px] animate-pulse rounded-[20px] bg-muted/40 motion-reduce:animate-none" />
                  : <StoryHero story={story} compact={compactStory} onAction={onStoryAction} />}
                {showAvailabilityInvite && user?.id && (
                  <AlmaAvailabilityInvite
                    userId={user.id}
                    onChange={(available) => { setAvailabilityTouched(true); setPartial({ isAvailable: available }); }}
                    onLater={() => setAvailabilityLater(true)}
                  />
                )}
                {almaCard}
                {user?.id && prepareMounted && (
                  <Suspense fallback={null}>
                  <PrepareSitSheet
                    open={prepareOpen}
                    onOpenChange={setPrepareOpen}
                    target={prepareTarget}
                    userId={user.id}
                    sitterFirstName={user.firstName}
                    chapter={story.chapter}
                  />
                  </Suspense>
                )}
                {!lookPhone && compactStory && <RoleSwitch />}
                <div className="empty:hidden">
                  <OwnerInboxNudge />
                </div>
                {!lookPhone && storyTodos.length > 0 && (
                  <ul className="flex flex-wrap gap-[8px]" data-testid="story-todos" aria-label="À faire">
                    {storyTodos.map((t) => (
                      <li key={t.key}>
                        <Link
                          to={t.to}
                          className="inline-flex min-h-[44px] items-center gap-[8px] rounded-full border border-border bg-card px-[14px] text-[14px] font-semibold text-foreground"
                        >
                          {t.label}
                          {typeof t.count === "number" && t.count > 0 && (
                            <span className="rounded-full bg-primary px-[7px] text-[12px] leading-[20px] text-primary-foreground">{t.count}</span>
                          )}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
                {(!lookPhone || !!myActiveMission) && (
                <EntraideLine
                  helpersCount={nearbyHelpersCount}
                  radiusKm={helpersProximity?.radiusKm ?? 30}
                  activeMission={myActiveMission as any}
                />
                )}
                {showAlmaFirstMeeting && (
                  <AlmaFirstMeeting role="sitter" onDone={markAlmaFirstMeetingSeen} onSeen={recordAlmaFirstMeetingSeen} primaryVariant="outline" />
                )}
              </div>
              </DashboardBlock>
            )}

            {/* Lot SAIS2 : carte de saison « Cet hiver », sous l'accueil. Ne rend rien hors saison. */}
            <SeasonMemberCard role="sitter" desktop={isDesktopRail} />

            {(nextGuardError || nearbyError) && (
              <div className="space-y-2">
                {nextGuardError && (
                  <DashboardSectionState variant="error" eyebrow="Prochaine garde" description={nextGuardError} onRetry={() => window.location.reload()} />
                )}
                {nearbyError && (
                  <DashboardSectionState variant="error" eyebrow="Annonces à proximité" description={nearbyError} onRetry={() => window.location.reload()} />
                )}
              </div>
            )}

            {/* Lot LIS2 : au téléphone, allure ouverte, les autres portes en lignes (tâches, coup de main, centre de récompenses). */}
            {!isDesktopRail && (lookPhone ? (
              <AussiPourVous
                rows={sitterLookRows({
                  todos: storyTodos,
                  pendingApps: pendingAppsCount ?? 0,
                  openCount: totalPublished ?? 0,
                  nearestKm,
                  nearbyMissions: nearbyMissions.length,
                  outingsOpen: lookOutingsOpen,
                  applicationsPath: SITTER_APPLICATIONS_PATH,
                })}
                more={{ open: moreOpen, onToggle: () => setMoreOpen((o) => !o) }}
              />
            ) : keysBlock)}

            {/* Lot D7 (état G3) : loin de toute garde, le pas du moment est la zone d'alerte. */}
            {showAlertZone && user?.id && alertZone && (
              <DashboardBlock block="alert_zone" space="sitter" layout={blockLayout}>
                <SitterAlertZoneCard
                  userId={user.id}
                  data={alertZone}
                  nearestKm={movement.data?.nearest_sit?.distance_km != null ? Math.round(Number(movement.data.nearest_sit.distance_km)) : null}
                />
              </DashboardBlock>
            )}

            {/* 2. Nouveau gardien : la liste d'ouverture est la vedette tant qu'elle n'est pas terminée */}
            {openingVisible && (
              <DashboardBlock block="opening" space="sitter" layout={blockLayout}>
                <SitterOpeningCard
                  hasAvatar={!!avatarUrl}
                  hasBioMin={!!(bio && bio.length >= 50)}
                  hasPostalCode={!!postalCode}
                  ctaTone={isDesktopRail ? "primary" : "outline"}
                />
              </DashboardBlock>
            )}

            {/* Lot LIS3 : au téléphone avec l'allure, la suite du tableau de bord attend « Voir plus ». */}
            {!foldRest && (<>
            {/* 3. Vedette unique et « Aussi pour vous », puis l'encart unique */}
            <div className="min-w-0 space-y-[22px]">
              <DashboardBlock block="match" space="sitter" layout={blockLayout}>
              <SitterMatchSection
                topSits={isDesktopRail ? topSits : listSits(topSits)}
                fallbackSits={isDesktopRail ? fallbackSits : listSits(fallbackSits)}
                rankingSource={rankingSource}
                isLoading={nbaLoading}
                totalPublished={totalPublished}
                // Lot L7 : sur téléphone, le récit porte la garde mise en avant, la liste suit en lignes.
                layout={openingVisible || !isDesktopRail || showAlertZone ? "rows" : "star"}
              />
              </DashboardBlock>
              <DashboardBlock block="missing" space="sitter" layout={blockLayout}>
                <StagedMount testId="missing">
                  <SitterMissingOpportunities fallbackTotalPublished={nbaLoading || showAlertZone ? undefined : totalPublished} />
                </StagedMount>
              </DashboardBlock>
            </div>

            {/* Lot L7 : activation de l'autre espace, sous le récit sur téléphone. */}
            {!isDesktopRail && (
              <DashboardBlock block="role_activation" space="sitter" layout={blockLayout}>
                <DeferredMount minHeight={0}>
                  <RoleActivationBanner userRole={user?.role || "sitter"} />
                </DeferredMount>
              </DashboardBlock>
            )}

            {/* 4. Bandeau entraide (lot P1b : montage différé) */}
            {/* Lot L10 : un seul bloc entraide sur téléphone. La ligne sous le récit en est l'entrée ;
                le suivi n'apparaît qu'avec une réponse attendue ou des propositions à suivre. */}
            <DashboardBlock block="entraide" space="sitter" layout={blockLayout}>
            {isDesktopRail ? (
              <DeferredMount minHeight={160}>
                <OwnerEntraideBand
                  helpersCount={nearbyHelpersCount}
                  helpersRadiusKm={helpersProximity?.radiusKm ?? 30}
                  activeMission={myActiveMission}
                  ctaTone="outline"
                  headline={SITTER_ENTRAIDE_HEADLINE}
                />
              </DeferredMount>
            ) : (
              <DeferredMount minHeight={0}>
                <EntraideFollowUp />
              </DeferredMount>
            )}
            </DashboardBlock>

            {/* 5. Colonne de droite en mobile : après l'entraide. Lot P1b : une
                seule des deux colonnes est rendue selon la largeur. */}
            {!isDesktopRail && (
              <DeferredMount minHeight={200}>
                <div className="lg:hidden space-y-[22px]">{railContent}</div>
              </DeferredMount>
            )}

            {/* 6. Pouls. Lot D3 : sur ordinateur, les chiffres vivent dans « Guardiens aujourd'hui ». */}
            {!isDesktopRail && (
              <DashboardBlock block="pulse" space="sitter" layout={blockLayout}>
                <DeferredMount minHeight={40}>
                  <CommunityPulseLine testId="sitter-pulse-line" />
                </DeferredMount>
              </DashboardBlock>
            )}
            </>)}
          </div>

          {/* Colonne de droite, desktop */}
          {isDesktopRail && (
            <div className="hidden lg:block">
              <StagedMount testId="rail" minHeight={320}>
                <DashboardRail layout="compact">{railContent}</DashboardRail>
              </StagedMount>
            </div>
          )}
        </div>
      </div>

      {/* Lot TDB1 : la présentation n'existe que pour les comptes d'avant le parcours d'arrivée, le bouton ne faisait rien pour les autres. */}
      {arrivalV2.ready && !arrivalV2.isV2 && (
        <div className="px-4 sm:px-5 md:px-8 mt-[22px] mb-4 text-center">
          <button onClick={() => setSearchParams({ tour: "true" })} className="inline-flex min-h-[44px] items-center text-[14px] text-muted-foreground underline-offset-4 hover:underline">
            Revoir la présentation
          </button>
        </div>
      )}

      {/* Lot L7 : plus de bouton collant, le récit porte l'unique bouton plein sur téléphone. */}
    </div>
  );
};

export default SitterDashboard;
