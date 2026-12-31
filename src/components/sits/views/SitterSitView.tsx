/**
 * Vue gardien de l'annonce (`/sits/:id` quand on n'est PAS l'owner, sitter, both, ou autre rôle).
 *
 * Comportements préservés depuis l'ancien `SitDetail.tsx` :
 * - Badges de matching (animaux compatibles, proximité)
 * - PostConfirmationChecklist côté gardien
 * - Onglets : Animaux, Logement, Attentes, Avis (PAS de Candidatures)
 * - Accord de garde (lecture, signature) une fois la garde confirmée
 * - Sticky apply bar + ApplicationModal
 * - Bouton "Annuler ma participation" si gardien candidat sur garde confirmée
 */
import { applicationReceiptLine } from "@/lib/applicationReceipt";
import OwnerResponsePendingNote from "@/components/sits/OwnerResponsePendingNote";
import { calendarDate, daysBetween } from "@/lib/calendarDate";
import { useState, useEffect } from "react";
import PushMomentOffer from "@/components/notifications/PushMomentOffer";
import { useTranslation } from "@/i18n/react";
import { Link, useNavigate, useSearchParams } from "@/lib/router-compat";
import { closedTitle as fiche2ClosedTitle, fiche2Active, fiche2State, guideRequestMessage, similarSearchHref } from "@/lib/fiche2";
import { Fiche2StatusCard, Fiche2StickyBar } from "@/components/sits/fiche2/Fiche2StatusCard";
import Fiche2BeforeSteps, { useHouseGuideExists } from "@/components/sits/fiche2/Fiche2BeforeSteps";
import Fiche2NearbySits from "@/components/sits/fiche2/Fiche2NearbySits";
import OwnerMessageSheet from "@/components/sits/fiche2/OwnerMessageSheet";
import PrepareSitSheet from "@/components/dashboard/story/PrepareSitSheet";
import { startConversationAndNavigate, startConversation } from "@/lib/conversation";
import { toast } from "sonner";
import { markHouseGuideRead } from "@/lib/houseGuideRead";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { CheckCircle2, PawPrint, MapPin, CalendarDays, Users, ArrowLeft } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Button } from "@/components/ui/button";

import { postSitEvent } from "@/lib/sitEvents";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { trackEvent } from "@/lib/analytics";
import { useAccessLevel } from "@/hooks/useAccessLevel";

import AccordDeGarde from "@/components/gardes/LazyAccordDeGarde";
import AccessGateBanner from "@/components/access/AccessGateBanner";
import ApplicationModal from "@/components/sits/ApplicationModal";
import ClosedApplicationCard from "@/components/sits/ClosedApplicationCard";
import InvitationBanner from "@/components/sits/InvitationBanner";
import {
  DECLINE_PARAM,
  DECLINE_PARAM_VALUE,
  type MySitInvitation,
  fetchMySitInvitation,
  invitationBannerState,
  markSitInvitationViewed,
} from "@/lib/sitInvitation";
import { proposalPeriod } from "@/lib/sitProposal";
import { applyDeepLinkTarget } from "@/lib/alma/applyDeepLink";
import PostConfirmationChecklist from "@/components/sits/PostConfirmationChecklist";
import CancelSitModal from "@/components/sits/CancelSitModal";
import SitMobileStickyApply from "@/components/sits/SitMobileStickyApply";
import CompleteProfileToApplyModal from "@/components/profile/CompleteProfileToApplyModal";
import { useApplyGateMissingCount } from "@/hooks/useApplyGateMissingCount";

import SitDetailHeader from "./SitDetailHeader";
import SitFooterReassurance from "./SitFooterReassurance";
import SitterStatusBanner from "./SitterStatusBanner";
import { useSitDerived } from "./useSitDerived";
import ReviewsTab from "./tabs/ReviewsTab";
import SitImmersiveHero from "./SitImmersiveHero";
import SitImmersiveBody from "./SitImmersiveBody";
import { sitAsks } from "@/lib/fiche1";
import { TYPE_LABELS } from "@/components/sits/shared/sitConstants";
import { SitCarNeed } from "@/components/sits/TripsPrompt";
import SitterAffinitySection from "./SitterAffinitySection";
import LookFold from "@/components/look/LookFold";
import SitLookOwnerPets, { firstLine } from "@/components/look/SitLookOwnerPets";
import { isLookOn } from "@/lib/lookPreview";
import { useIsMobile } from "@/hooks/use-mobile";
import { publicFirstName } from "@/lib/displayName";
import { AlmaPopularSitWhisper } from "@/components/ai/alma/wiring/AlmaPopularSitWhisper";
import { AlmaReactiveOwnerWhisper } from "@/components/ai/alma/wiring/AlmaReactiveOwnerWhisper";
import type { SitData } from "./types";
import { sitterPresenceOnSit } from "@/lib/sitterSitPresence";
import { applicationAvailability } from "@/lib/applicationCap";
import { STARTED_SIT_NOTICE, isStartedOpenSit } from "@/lib/sitStarted";
import { SWITCH_TO_SITTER_LABEL, sitApplySurface } from "@/lib/sitApplySurface";

interface SitterSitViewProps {
  sit: SitData;
  setSit: (sit: SitData) => void;
  owner: any;
  property: any;
  pets: any[];
  ownerProfile: any;
  reviews: any[];
  coords: { lat: number; lng: number } | null;
  appCount: number;
  setAppCount: (n: number) => void;
  hasApplied: boolean;
  setHasApplied: (b: boolean) => void;
  /** Lot X3a (B-03) : statut de la candidature du visiteur, null sans candidature. */
  myApplicationStatus?: string | null;
  setMyApplicationStatus?: (s: string | null) => void;
  /** Lot CAND1 : arrivée et ouverture de la candidature, null avant lecture. */
  myApplicationTimes?: { createdAt: string | null; viewedAt: string | null } | null;
  hasReviewedThisSit: boolean;
  sitterProfile: any;
  currentUserId: string;
  activeRole: "owner" | "sitter";
}

const SitterSitView = ({
  sit,
  setSit,
  owner,
  property,
  pets,
  ownerProfile,
  reviews,
  coords,
  appCount,
  setAppCount,
  hasApplied,
  setHasApplied,
  myApplicationStatus = null,
  setMyApplicationStatus = () => {},
  myApplicationTimes = null,
  hasReviewedThisSit,
  sitterProfile,
  currentUserId,
  activeRole,
}: SitterSitViewProps) => {
  // Lot X3a (B-03) : la check-list, l'accord et l'annulation de participation
  // ne concernent que le gardien retenu ; un candidat non retenu lit que le
  // propriétaire a choisi un autre gardien.
  const presence = sitterPresenceOnSit(sit.status, myApplicationStatus);
  // Lot CAND1 : accusé de réception lu sous « Candidature envoyée ».
  const receiptLine = applicationReceiptLine({
    ownerFirstName: owner?.first_name,
    createdAt: myApplicationTimes?.createdAt,
    viewedAt: myApplicationTimes?.viewedAt,
    status: myApplicationStatus,
  });
  const isChosenSitter = presence === "chosen";
  const { t } = useTranslation();
  // Lecture directe du profil, supprime les props `userRole`/`userFirstName`
  // qui dupliquaient l'info disponible via useAuth.
  const { user, switchRole } = useAuth();
  const { level: accessLevel, profileCompletion, canApplyGuards, identityRecommended } = useAccessLevel();

  const [applyOpen, setApplyOpen] = useState(false);
  // Lot LIS8 (14/12/2026, maquette « Fiche annonce · après » du canevas v6) : au téléphone avec l'allure,
  // la barre fixée en bas porte l'action, le détail se replie sur des lignes qui disent leur contenu.
  const lookPhone = useIsMobile() && isLookOn();
  const lookFold = (id: string, title: string, sub: string | null, node: React.ReactNode) =>
    lookPhone ? <LookFold id={id} title={title} sub={sub}>{node}</LookFold> : node;
  /**
   * Complétion « en place » : un gardien sous 30 pour cent ne quitte plus
   * l'annonce, il complète le strict nécessaire dans une modale puis enchaîne
   * sur sa candidature. Le seuil lui-même reste porté par useAccessLevel.
   */
  const [completionOpen, setCompletionOpen] = useState(false);
  const missing = useApplyGateMissingCount(accessLevel === 1);
  /**
   * Mention sous le bouton, point d'arrivée du digest : le gardien doit lire
   * son pourcentage actuel et ce qu'il lui manque, nommément. Le bouton
   * ouvre la modale qui complète ces champs précis, un par un.
   */
  const missingHint = (() => {
    if (missing === null) return "Quelques informations de profil suffisent pour postuler";
    const pct = `Profil rempli à ${profileCompletion} %`;
    if (missing.count === 0) return `${pct}, encore quelques informations pour postuler.`;
    const shown = missing.titles
      .slice(0, 2)
      .map((title) => title.charAt(0).toLowerCase() + title.slice(1));
    const rest = missing.count - shown.length;
    const list =
      rest > 0
        ? `${shown.join(", ")} et ${rest} autre${rest > 1 ? "s" : ""}`
        : shown.join(" et ");
    return `${pct} : il vous manque ${list}.`;
  })();
  /** Encart identité affiché sur la page. Si vrai, la modale n'en remet pas un. */
  const showIdentityInvite = identityRecommended && accessLevel !== 0 && accessLevel !== 1 && canApplyGuards;
  /**
   * Lot Y1 : une annonce au plafond reste publiée, ouverte et visible ; le
   * gardien qui n'a pas encore postulé lit « Candidatures complètes » à la
   * place du bouton. Calcul à l'écran, aucune écriture navigateur.
   */
  const capFull =
    !hasApplied &&
    applicationAvailability({
      status: sit.status,
      acceptingApplications: sit.accepting_applications,
      maxApplications: sit.max_applications,
      liveApplications: appCount,
    }) === "full";
  const canStillApply = Boolean(sit.accepting_applications) && !capFull;
  // Lot REC3 : une candidature annulée ou déclinée se dit close ; annulée sur
  // une annonce encore ouverte, elle se dépose de nouveau.
  const applicationClosed = hasApplied && (myApplicationStatus === "cancelled" || myApplicationStatus === "rejected");
  const canReapply = hasApplied && myApplicationStatus === "cancelled" && sit.status === "published" && canStillApply;
  // Lot FICHE2 (16/12/2026) : après la candidature, une carte d'état en tête et
  // le geste de l'état dans la barre du bas (src/lib/fiche2.ts).
  const navigate = useNavigate();
  const f2 = fiche2Active()
    ? fiche2State({ sitStatus: sit.status, applicationStatus: myApplicationStatus, hasApplied, canReapply })
    : null;
  const f2Chosen = f2 === "chosen" || f2 === "in_progress" || f2 === "after";
  const f2Owner = publicFirstName(owner?.first_name) || "votre hôte";
  const f2GuideExists = useHouseGuideExists(sit.property_id, f2 === "chosen" || f2 === "in_progress");
  const f2SearchHref = similarSearchHref(owner?.city ?? (sit as any).city ?? null, sit.start_date, sit.end_date);
  const [f2PrepareOpen, setF2PrepareOpen] = useState(false);
  const [f2AskGuideOpen, setF2AskGuideOpen] = useState(false);
  const [f2WithdrawOpen, setF2WithdrawOpen] = useState(false);
  const [f2Withdrawing, setF2Withdrawing] = useState(false);
  const f2OpenConversation = () => {
    trackEvent("fiche2_conversation_opened", { source: "sit_detail", metadata: { sit_id: sit.id, state: f2 } });
    void startConversationAndNavigate({ otherUserId: sit.user_id, context: "sit_application", sitId: sit.id }, navigate);
  };
  const f2Withdraw = async () => {
    if (!currentUserId) return;
    setF2Withdrawing(true);
    try {
      // Même geste que « Retirer ma candidature » de Mes candidatures (Sits.tsx).
      const { error } = await supabase
        .from("applications")
        .update({ status: "cancelled" as any })
        .eq("sit_id", sit.id)
        .eq("sitter_id", currentUserId);
      if (error) throw error;
      const { conversationId } = await startConversation({ otherUserId: sit.user_id, context: "sit_application", sitId: sit.id });
      if (conversationId) {
        await postSitEvent(conversationId, "application_withdrawn");
      }
      trackEvent("fiche2_application_withdrawn", { source: "sit_detail", metadata: { sit_id: sit.id } });
      toast.success("Candidature retirée");
      setMyApplicationStatus("cancelled");
      setF2WithdrawOpen(false);
    } catch {
      toast.error("Le retrait n'a pas abouti. Réessayez dans un instant.");
    } finally {
      setF2Withdrawing(false);
    }
  };
  // Lot Z2 (B-12) : même règle pour la barre du haut et la barre fixe mobile.
  const applySurface = sitApplySurface({
    activeRole,
    userRole: user?.role ?? null,
    sitStatus: sit.status,
  });
  const [cancelOpen, setCancelOpen] = useState(false);
  const [ownerAccordSigned, setOwnerAccordSigned] = useState(false);
  const [ownerAccordDeclined, setOwnerAccordDeclined] = useState(false);
  const [sitterAccordSigned, setSitterAccordSigned] = useState<{ accepted_at: string } | null>(
    null,
  );
  const [sitterAccordDeclined, setSitterAccordDeclined] = useState(false);
  const [accordOpen, setAccordOpen] = useState(false);
  const [accordData, setAccordData] = useState<any>(null);
  const [accordLoaded, setAccordLoaded] = useState(false);

  // Statut du commodat (signatures et refus des deux parties), via fonction
  // sécurisée : la RLS de garde_accords masque la ligne de l'autre partie.
  const loadAccordStatus = async () => {
    const { data, error } = await supabase.rpc("get_garde_accord_status" as any, {
      p_garde_id: sit.id,
    });
    if (error || !data) return;
    const d = data as any;
    const proprio = d?.proprio ?? null;
    const gardien = d?.gardien ?? null;
    setOwnerAccordSigned(!!proprio?.accepted);
    setOwnerAccordDeclined(!!proprio?.declined && !proprio?.accepted);
    setSitterAccordSigned(
      gardien?.accepted && gardien?.accepted_at ? { accepted_at: gardien.accepted_at } : null,
    );
    setSitterAccordDeclined(!!gardien?.declined && !gardien?.accepted);
    if (d?.document) setAccordData(d.document);
    setAccordLoaded(true);
  };

  // Lot INV1 : invitation à candidater reçue sur cette garde (bandeau, lecture
  // marquée vue à l'ouverture de la fiche par le gardien invité).
  const [invitation, setInvitation] = useState<MySitInvitation | null>(null);
  useEffect(() => {
    if (!currentUserId || !sit.id) return;
    let cancelled = false;
    void fetchMySitInvitation(sit.id, currentUserId).then(async (inv) => {
      if (cancelled || !inv) return;
      setInvitation(inv);
      if (inv.status === "sent") {
        const viewedAt = await markSitInvitationViewed(inv.id);
        if (!cancelled && viewedAt) setInvitation({ ...inv, status: "viewed", viewed_at: viewedAt });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [sit.id, currentUserId]);
  const invitationState = invitationBannerState(invitation, { sitStatus: sit.status, hasApplied });

  useEffect(() => {
    const showAccord = ["confirmed", "in_progress", "completed"].includes(sit.status);
    if (!showAccord || !currentUserId || !isChosenSitter) return;
    void loadAccordStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sit.id, sit.status, currentUserId, isChosenSitter]);

  const petSpecies: string[] = pets.map((p: any) => p.species);
  // Dérivés partagés (avgRating + formatDate + badges de matching).
  const { avgRating, formatDate, matchingBadges: badges } = useSitDerived({
    reviews,
    pets,
    sitterProfile,
    owner,
    context: "sitter",
    activeRole,
    userRole: user?.role ?? null,
    userFirstName: user?.firstName ?? null,
  });
  // Bandeau "Retour à l'aperçu public" : visible uniquement si l'utilisateur
  // est arrivé via le toggle côté propriétaire (compte both connecté avec
  // ?view=sitter dans l'URL). Pour tout autre cas (anonyme, gardien pur,
  // sitter only, lien partagé recopié), le bandeau n'a pas de sens et
  // pointerait vers un aperçu non pertinent, on le masque.
  const [searchParams] = useSearchParams();
  const fromOwnerToggle =
    searchParams.get("view") === "sitter" &&
    !!user &&
    (user as any).role === "both";

  // Lot J2-A : « Je postule » depuis Alma ouvre le formulaire, une seule fois.
  const [deepLinkDone, setDeepLinkDone] = useState(false);
  useEffect(() => {
    if (deepLinkDone) return;
    const target = applyDeepLinkTarget({
      param: searchParams.get("postuler"),
      acceptingApplications: canStillApply,
      accessLevel,
      hasApplied: Boolean(hasApplied),
      canApplyGuards: Boolean(canApplyGuards),
    });
    if (!target) return;
    setDeepLinkDone(true);
    if (target === "apply") setApplyOpen(true);
    else setCompletionOpen(true);
  }, [deepLinkDone, searchParams, canStillApply, accessLevel, hasApplied, canApplyGuards]);

  // Lot FICHE2 : l'accord se lit sous « Avant la garde » pour le gardien retenu, en bas sinon.
  const accordNode = (isChosenSitter && accordLoaded && ["confirmed", "in_progress", "completed"].includes(sit.status) && (
        <div className="mt-8">
          {accordOpen && accordData ? (
            <AccordDeGarde
              garde={{ ...accordData, gardeId: sit.id }}
              role="gardien"
              onClose={() => {
                setAccordOpen(false);
                void loadAccordStatus();
              }}
            />
          ) : (
            <article
              className="border"
              style={{
                background: "hsl(var(--hero-paper))",
                borderColor: "hsl(var(--border))",
                borderRadius: "16px",
                padding: "20px",
              }}
            >
              <h3
                className="font-heading text-foreground"
                style={{ fontSize: "16px", fontWeight: 600, lineHeight: 1.3 }}
              >
                Notre accord de garde
              </h3>
              <p
                className="text-muted-foreground mt-[8px]"
                style={{ fontSize: "13px", lineHeight: 1.5 }}
              >
                Un accord de garde facultatif est disponible pour cette réservation. Il met par écrit les dates, ce que chacun prévoit et les contacts utiles.
              </p>
              <p
                className="text-muted-foreground mt-[8px]"
                style={{ fontSize: "13px", lineHeight: 1.5 }}
              >
                {!ownerAccordSigned && !ownerAccordDeclined &&
                  "En attente de signature du propriétaire. Dès qu'il aura signé l'accord, vous pourrez le lire et le signer à votre tour."}
                {!ownerAccordSigned && ownerAccordDeclined &&
                  "Le propriétaire a choisi de ne pas signer l'accord de cette garde. La garde reste confirmée ; si vous en ressentez le besoin, échangez ensemble dans la messagerie."}
                {ownerAccordSigned && sitterAccordSigned &&
                  `Vous l'avez signé${
                    sitterAccordSigned.accepted_at
                      ? " le " +
                        format(new Date(sitterAccordSigned.accepted_at), "d MMMM yyyy", { locale: fr })
                      : ""
                  }. Vous pouvez le relire à tout moment.`}
                {ownerAccordSigned && !sitterAccordSigned && sitterAccordDeclined &&
                  "Le propriétaire l'a signé. Vous avez choisi de ne pas le signer pour le moment : il reste disponible si vous changez d'avis."}
                {ownerAccordSigned && !sitterAccordSigned && !sitterAccordDeclined &&
                  "Le propriétaire l'a signé. Vous pouvez le lire et le signer à votre tour, si vous le souhaitez."}
              </p>
              {ownerAccordSigned && accordData && (
                <div className="mt-[14px]">
                  <Button
                    variant="outline"
                    onClick={() => setAccordOpen(true)}
                    className="rounded-full bg-card border-border"
                  >
                    {sitterAccordSigned ? "Voir l'accord" : "Voir et signer l'accord"}
                  </Button>
                </div>
              )}
            </article>
          )}
        </div>
      ));

  return (
    <>
      {fromOwnerToggle && (
        <div className="mb-4 rounded-xl border border-border bg-secondary/30 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs md:text-sm text-foreground/80">
            Vous consultez cette annonce <span className="font-medium text-foreground">comme gardien</span>.
          </p>
          <Button asChild size="sm" variant="outline" className="h-8 text-xs">
            <Link to={`/annonces/${sit.slug || sit.id}`} className="inline-flex items-center gap-1.5">
              <ArrowLeft className="h-3.5 w-3.5" /> Retour à l'aperçu public
            </Link>
          </Button>
        </div>
      )}

      {/* Bandeau d'état terminal, affiché en premier pour que le gardien
          comprenne immédiatement que l'annonce n'est pas/plus actionnable. */}
      {!f2 && <SitterStatusBanner
        status={sit.status}
        unpublishedAt={(sit as any).unpublished_at ?? null}
        unpublishedReason={(sit as any).last_unpublished_reason ?? null}
        city={owner?.city ?? null}
        startDate={sit.start_date}
        endDate={sit.end_date}
        otherSitterChosen={presence === "other_chosen"}
      />}

      {/* Lot Z2 (A-12) : garde publiée dont le début est passé, toujours ouverte. */}
      {isStartedOpenSit(sit) && (
        <p
          className="mb-4 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm font-medium text-foreground"
          data-testid="started-sit-notice"
        >
          {STARTED_SIT_NOTICE}
        </p>
      )}

      {/* Header partagé (compact : back link + actions uniquement) */}
      <SitDetailHeader
        sitId={sit.id}
        sitSlug={sit.slug}
        sitTitle={sit.title}
        sitStatus={sit.status}
        startDate={sit.start_date}
        endDate={sit.end_date}
        flexibleDates={sit.flexible_dates}
        flexibilityNotes={(sit as any).flexibility_notes}

        photos={[
          ...(((property as any)?.photos as string[] | undefined) ?? []),
          ...pets
            .map((p: any) => p?.photo_url)
            .filter((u: any): u is string => typeof u === "string" && u.length > 0),
        ]}
        owner={owner}
        isOwner={false}
        isAuthenticatedNonOwner={!!currentUserId}
        reviewCount={reviews.length}
        avgRating={avgRating}
        compact
      />

      {/* Hero photos + ville + titre : accueil/émotion en premier */}
      <SitImmersiveHero
        sit={sit}
        owner={owner}
        property={property}
        pets={pets}
      />

      {lookPhone && (
        <div className="mt-4">
          <SitLookOwnerPets
            ownerName={publicFirstName(owner?.first_name) || "Votre hôte"}
            avatarUrl={owner?.avatar_url}
            verified={!!owner?.identity_verified}
            quote={firstLine((sit as any).owner_message) || firstLine((sit as any).specific_expectations)}
            pets={pets as any}
          />
        </div>
      )}

      {f2 && (
        <Fiche2StatusCard
          state={f2}
          sitId={sit.id}
          ownerFirstName={f2Owner}
          startDate={sit.start_date}
          endDate={sit.end_date}
          petNames={pets.map((p: any) => p?.name).filter(Boolean)}
          applicationStatus={myApplicationStatus}
          applicationCreatedAt={myApplicationTimes?.createdAt ?? null}
          receiptLine={receiptLine}
          closedTitle={fiche2ClosedTitle({
            applicationStatus: myApplicationStatus,
            sitStatus: sit.status,
            ownerFirstName: publicFirstName(owner?.first_name) || null,
            unpublishedReason: (sit as any).last_unpublished_reason ?? null,
          })}
          withdrawn={myApplicationStatus === "cancelled"}
          hasReviewed={hasReviewedThisSit}
          guideExists={f2GuideExists}
          guideHref={sit.property_id ? `/house-guide/${sit.property_id}` : null}
          searchHref={f2SearchHref}
          onOpenConversation={f2OpenConversation}
          onWithdraw={() => setF2WithdrawOpen(true)}
          onAskGuide={() => setF2AskGuideOpen(true)}
          onReview={() => navigate(`/review/${sit.id}`)}
          onGuideOpened={() => {
            if (sit.property_id) void markHouseGuideRead(sit.property_id);
          }}
        />
      )}
      {f2 === "chosen" && currentUserId && (
        <Fiche2BeforeSteps
          sitId={sit.id}
          propertyId={sit.property_id}
          userId={currentUserId}
          ownerFirstName={f2Owner}
          ownerCity={owner?.city ?? null}
          guideExists={f2GuideExists}
          onWriteArrival={() => setF2PrepareOpen(true)}
          onAskGuide={() => setF2AskGuideOpen(true)}
        />
      )}
      {f2Chosen && accordNode}
      {f2 === "closed" && (
        <Fiche2NearbySits
          sit={{
            id: sit.id,
            city: (sit as any).city ?? owner?.city ?? null,
            departement_code: (sit as any).departement_code ?? null,
            start_date: sit.start_date,
            end_date: sit.end_date,
          }}
        />
      )}

      {badges.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-4 mb-4">
          {badges.map((b) => (
            <span
              key={b}
              className="px-3 py-1.5 rounded-full text-xs font-medium bg-primary/10 text-primary"
            >
              <CheckCircle2 className="inline h-3.5 w-3.5 mr-1 -mt-0.5" aria-hidden="true" />
              {b}
            </span>
          ))}
        </div>
      )}

      {/* Barre de candidature en pilule signature (vague 21).
          data-dashboard-star="sitter" : le sticky mobile ci-dessous utilise
          useStarVisibilityGate("sitter") pour ne s'afficher que lorsque cette
          barre est hors écran. */}
      {applySurface === "switch_space" && (
        <aside
          aria-label="Action de candidature"
          className="mt-4 mb-6 rounded-[20px] border border-border bg-card px-4 md:px-6 py-3 md:py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3"
          data-testid="sit-switch-to-sitter"
        >
          <p className="text-sm text-muted-foreground">Vous consultez cette annonce en espace propriétaire.</p>
          <Button
            variant="outline"
            className="w-full md:w-auto h-11 px-6 rounded-full text-sm font-semibold"
            onClick={() => {
              trackEvent("sit_apply_clicked", {
                source: "sit_detail_switch_space",
                metadata: { sit_id: sit.id },
              });
              switchRole("sitter", "garde");
            }}
          >
            {SWITCH_TO_SITTER_LABEL}
          </Button>
        </aside>
      )}

      {applySurface === "apply" && invitation && invitationState && (
        <InvitationBanner
          invitation={invitation}
          state={invitationState}
          sitId={sit.id}
          sitPeriod={proposalPeriod(sit.start_date, sit.end_date) || null}
          ownerFirstName={owner?.first_name}
          ownerAvatarUrl={owner?.avatar_url}
          autoOpen={searchParams.get(DECLINE_PARAM) === DECLINE_PARAM_VALUE}
          onDeclined={(next) => setInvitation(next)}
        />
      )}

      {applySurface === "apply" && !f2 && (() => {
        const days =
          sit.start_date && sit.end_date
            ? Math.max(1, (daysBetween(sit.start_date, sit.end_date) ?? 0) + 1)
            : 0;
        const showRecap =
          accessLevel !== 1 &&
          canApplyGuards &&
          !hasApplied &&
          canStillApply;
        // Lot LIS8 : au téléphone, le bouton « Postuler » simple vit dans la barre fixée ;
        // la carte reste pour les autres états (envoyée, fermée, complète, profil à compléter).
        const plainApply = !capFull && !!sit.accepting_applications && accessLevel !== 1 && !applicationClosed && !hasApplied && canApplyGuards;
        if (lookPhone && plainApply && !showIdentityInvite) return null;

        const Fact = ({ icon: Icon, label }: { icon: any; label: React.ReactNode }) => (
          <span className="inline-flex items-center gap-1.5 text-muted-foreground" style={{ fontSize: "13px" }}>
            <Icon className="h-3.5 w-3.5 text-primary/70" aria-hidden="true" />
            <span className="text-foreground" style={{ fontWeight: 600 }}>{label}</span>
          </span>
        );

        return (
          <aside
            aria-label="Action de candidature"
            data-dashboard-star="sitter"
            className="mt-4 mb-6 bg-card border border-border"
            style={{
              borderRadius: "20px",
              boxShadow: "0 1px 2px rgba(29,27,22,0.04), 0 8px 24px rgba(29,27,22,0.05)",
            }}
          >
            <div className="px-4 md:px-6 py-3 md:py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-6">
              {showRecap ? (
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 min-w-0">
                  {(owner?.city || owner?.location_label) && <Fact icon={MapPin} label={owner.city || owner.location_label} />}
                  {days > 0 && (
                    <Fact
                      icon={CalendarDays}
                      label={`${days} ${days === 1 ? "jour" : "jours"}`}
                    />
                  )}
                  {pets.length > 0 && (
                    <Fact
                      icon={PawPrint}
                      label={`${pets.length} ${pets.length === 1 ? "animal" : "animaux"}`}
                    />
                  )}
                  {appCount > 0 && (
                    <Fact
                      icon={Users}
                      label={`${appCount} candidature${appCount > 1 ? "s" : ""} déjà reçue${appCount > 1 ? "s" : ""}`}
                    />
                  )}
                </div>
              ) : (
                <div aria-hidden="true" />
              )}

              <div className="w-full md:w-auto md:shrink-0">
                {capFull ? (
                  <div className="rounded-2xl border border-border bg-muted/40 p-4 md:min-w-[16rem]" data-testid="sit-applications-full">
                    <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                      {t("application_cap.badge")}
                    </p>
                    <p className="mt-2 text-sm text-foreground leading-relaxed">
                      {t("application_cap.sitter_message", { max: sit.max_applications })}
                    </p>
                  </div>
                ) : !sit.accepting_applications ? (
                  <Button className="w-full md:w-auto md:min-w-[16rem] h-11 md:h-12 px-6 rounded-full text-base font-semibold" disabled>
                    Candidatures fermées
                  </Button>
                ) : accessLevel === 1 ? (
                  <div className="w-full md:w-auto md:min-w-[16rem] space-y-2">
                    <Button
                      className="w-full md:w-auto md:min-w-[16rem] h-11 md:h-12 px-8 rounded-full text-base font-semibold"
                      style={{ boxShadow: "0 6px 14px rgba(44,109,80,0.24)" }}
                      onClick={() => {
                        trackEvent("sit_apply_clicked", {
                          source: "sit_detail_top_gate",
                          metadata: { sit_id: sit.id },
                        });
                        setCompletionOpen(true);
                      }}
                    >
                      Postuler pour cette garde
                    </Button>
                    <p className="text-center text-xs text-muted-foreground">
                      {missingHint}
                    </p>
                  </div>
                ) : applicationClosed ? (
                  <ClosedApplicationCard
                    status={myApplicationStatus as "cancelled" | "rejected"}
                    createdAt={myApplicationTimes?.createdAt}
                    ownerFirstName={owner?.first_name || ""}
                    canReapply={canReapply}
                    onReapply={() => setApplyOpen(true)}
                  />
                ) : hasApplied ? (
                  <div className="w-full md:w-auto md:min-w-[16rem] space-y-3">
                    <Button className="w-full md:w-auto md:min-w-[16rem] h-11 md:h-12 px-6 rounded-full text-base font-semibold" disabled>
                      <CheckCircle2 className="h-5 w-5 mr-2" aria-hidden="true" /> Candidature envoyée
                    </Button>
                    {/* Lot NOTIF1 : la réponse du propriétaire arrive sur ce téléphone. */}
                    {/* Lot REL1 : mention lue par le seul candidat (option B). */}
                    <OwnerResponsePendingNote sitId={sit.id} applicationStatus={myApplicationStatus} className="text-left" />
                    {receiptLine && (
                      <p className="text-sm text-muted-foreground" data-testid="application-receipt-line">{receiptLine}</p>
                    )}
                    <PushMomentOffer moment="application_sent" className="text-left md:max-w-md" />
                  </div>
                ) : !canApplyGuards ? (
                  <AccessGateBanner
                    level="3A"
                    profileCompletion={profileCompletion}
                    context="guard"
                  />
                ) : (
                  <div className="w-full md:w-auto md:min-w-[16rem] space-y-3">
                    {/* Invitation positive et non bloquante : le bouton reste actif. */}
                    {showIdentityInvite && (
                      <AccessGateBanner
                        level={2}
                        profileCompletion={profileCompletion}
                        context="guard"
                        showIdentityRecommendation
                      />
                    )}
                    <Button
                      className="w-full md:w-auto md:min-w-[16rem] h-11 md:h-12 px-8 rounded-full text-base font-semibold"
                      style={{ boxShadow: "0 6px 14px rgba(44,109,80,0.24)" }}
                      onClick={() => {
                        trackEvent("sit_apply_clicked", {
                          source: "sit_detail_top",
                          metadata: { sit_id: sit.id },
                        });
                        setApplyOpen(true);
                      }}
                    >
                      Postuler pour cette garde
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </aside>
        );
      })()}

      {/* Rencontre, grammaire du ring partagé (vague 21), après l'action */}
      {lookFold("affinite", `Vous et ${publicFirstName(owner?.first_name) || "votre hôte"}`, "Votre affinité, critère par critère",
      <SitterAffinitySection
        sitterProfile={sitterProfile}
        ownerProfile={ownerProfile}
        pets={pets}
        ownerFirstName={owner?.first_name}
        targetId={sit.id}
      />)}

      {/* Whispers Alma, surfacés uniquement si données réelles */}
      {activeRole === "sitter" && sit.status === "published" && !!currentUserId && (
        <>
          <AlmaPopularSitWhisper
            sitId={sit.id}
            applicationsCount={appCount}
            ownerProfile={ownerProfile}
            sitterProfile={sitterProfile}
            pets={pets}
            onApply={() => setApplyOpen(true)}
          />
          {owner?.id && <AlmaReactiveOwnerWhisper ownerId={owner.id} />}
        </>
      )}

      {/* Post-confirmation checklist : gardien retenu seulement (lot X3a, B-03) */}
      {!f2 && isChosenSitter && (sit.status === "confirmed" || sit.status === "in_progress") && (
        <div className="mb-8">
          <PostConfirmationChecklist
            sitId={sit.id}
            sitOwnerId={sit.user_id}
            propertyId={sit.property_id}
            startDate={sit.start_date}
            endDate={sit.end_date}
            ownerCity={owner?.city}
            isOwner={false}
          />
        </div>
      )}

      {/* Lot SC3 : voiture nécessaire, puis la question des trajets si le
          gardien n'a jamais répondu. */}
      <SitCarNeed carRequired={(property as any)?.car_required} userId={user?.id} userRole={user?.role ?? null} sitId={sit.id} />

      {/* Contenu immersif (quick facts, animaux+fiches race, journée type, mot de l'hôte, sidebar) */}
      {lookFold("garde", "Tout sur la garde", "Les animaux, la maison, la journée type, le mot de l'hôte",
      <SitImmersiveBody
        sit={sit}
        owner={owner}
        property={property}
        pets={pets}
        ownerProfile={ownerProfile}
      />)}

      {/* Avis sur l'hôte, trio d'en-tête signature (vague 21) */}
      {lookFold("avis", "Avis sur l'hôte", reviews.length > 0 ? `${reviews.length} avis` : "Pas encore d'avis",
      <section className={lookPhone ? undefined : "mt-10"}>
        <header className="mb-[22px]">
          <div className="flex items-center gap-[8px]">
            <span
              aria-hidden="true"
              className="inline-block bg-secondary"
              style={{ width: "20px", height: "2px" }}
            />
            <p
              className="text-secondary uppercase"
              style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.16em" }}
            >
              Ce que les gardiens en disent
            </p>
          </div>
          <h2
            className="font-heading text-foreground mt-[8px]"
            style={{ fontSize: "20px", fontWeight: 600, lineHeight: 1.25 }}
          >
            Une maison déjà racontée.
          </h2>
        </header>
        <ReviewsTab
          sitId={sit.id}
          sitOwnerId={sit.user_id}
          sitStatus={sit.status}
          sitEndDate={sit.end_date}
          isSitParty={isChosenSitter}
          currentUserId={currentUserId}
          hasReviewedThisSit={hasReviewedThisSit}
        />
      </section>)}

      {/* Commodat : registre carnet (vague 21). Visible dès la confirmation,
          même si le propriétaire n'a pas encore signé : jamais de silence total. */}
      {!f2Chosen && accordNode}

      {/* Annulation adoucie (vague 21), carte pointillée, seul rouge sur la page */}
      {(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const endDate = sit.end_date ? calendarDate(sit.end_date) : null;
        const isPast = endDate ? endDate < today : false;
        // Lot X3a (B-03) : réservé au gardien retenu (candidature acceptée).
        const canSitterCancel =
          !isPast &&
          isChosenSitter &&
          (sit.status === "confirmed" || sit.status === "in_progress");
        if (!canSitterCancel) return null;
        return (
          <section
            className="mt-10 mb-6 bg-card"
            style={{
              borderRadius: "16px",
              border: "1px dashed hsl(var(--border))",
              padding: "18px 20px",
            }}
            aria-labelledby="sitter-cancel-title"
          >
            <h2
              id="sitter-cancel-title"
              className="font-heading text-foreground"
              style={{ fontSize: "15px", fontWeight: 600, lineHeight: 1.3 }}
            >
              Besoin d'annuler votre participation ?
            </h2>
            <p
              className="text-muted-foreground mt-[6px]"
              style={{ fontSize: "12.5px", lineHeight: 1.5 }}
            >
              {sit.status === "in_progress"
                ? "La garde est en cours. Prévenez d'abord l'hôte si possible : une annulation le met en difficulté."
                : "Prévenez d'abord l'hôte directement si possible, puis confirmez ici. Il sera notifié immédiatement."}
            </p>
            <button
              type="button"
              onClick={() => setCancelOpen(true)}
              className="text-destructive hover:underline underline-offset-4 mt-[12px]"
              style={{ fontSize: "12.5px", fontWeight: 700 }}
            >
              Annuler ma participation
            </button>
          </section>
        );
      })()}

      {!lookPhone && <SitFooterReassurance />}

      {/* Note: la barre d'action "Postuler" est désormais affichée tout en haut,
          juste sous le header (cf. ApplyBar plus haut dans ce composant). */}

      {/* Spacer pour éviter que la sticky mobile masque le contenu */}
      {applySurface === "apply" && !f2 && <div className="md:hidden h-20" aria-hidden="true" />}

      {/* Sticky mobile : favoris + CTA principal, padding bottom géré côté layout via safe-area.
          Lot Z2 (B-12) : affichée selon la même règle que la barre du haut. */}
      {applySurface === "apply" && !f2 && (
      <SitMobileStickyApply
        sitId={sit.id}
        state={
          !sit.accepting_applications
            ? "closed"
            : capFull
              ? "full"
              : canReapply
              ? "apply"
              : applicationClosed
              ? "closed"
              : hasApplied
              ? "applied"
              : accessLevel === 1
                ? "complete_profile"
                : !canApplyGuards
                  ? "blocked"
                  : "apply"
        }
        onApply={() => setApplyOpen(true)}
        onCompleteProfile={() => setCompletionOpen(true)}
        completeProfileHint={missingHint}
        blockedReason="Espace gardien requis pour postuler"
        blockedCtaTo="/tarifs"
        blockedCtaLabel="Voir les avantages"
      />
      )}

      {f2 && (
        <Fiche2StickyBar
          state={f2}
          ownerFirstName={f2Owner}
          applicationCreatedAt={myApplicationTimes?.createdAt ?? null}
          hasReviewed={hasReviewedThisSit}
          searchHref={f2SearchHref}
          lookPhone={lookPhone}
          onOpenConversation={f2OpenConversation}
          onReview={() => navigate(`/review/${sit.id}`)}
        />
      )}
      {f2 && currentUserId && (
        <>
          <PrepareSitSheet
            open={f2PrepareOpen}
            onOpenChange={setF2PrepareOpen}
            target={{ sitId: sit.id, ownerId: sit.user_id, ownerFirstName: owner?.first_name ?? null, startDate: sit.start_date }}
            userId={currentUserId}
            sitterFirstName={user?.firstName ?? null}
            chapter="fiche2"
          />
          <OwnerMessageSheet
            open={f2AskGuideOpen}
            onOpenChange={setF2AskGuideOpen}
            sitId={sit.id}
            ownerId={sit.user_id}
            ownerFirstName={publicFirstName(owner?.first_name) || null}
            userId={currentUserId}
            title={`Demander le guide à ${f2Owner}`}
            description="Votre message part dans votre conversation. Vous pouvez le modifier avant de l'envoyer."
            initialText={guideRequestMessage(publicFirstName(owner?.first_name) || null, user?.firstName ?? null)}
            sentEvent="fiche2_guide_requested"
          />
          <AlertDialog open={f2WithdrawOpen} onOpenChange={(o) => { if (!f2Withdrawing) setF2WithdrawOpen(o); }}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Retirer votre candidature ?</AlertDialogTitle>
                <AlertDialogDescription>
                  {f2Owner} reçoit un message et continue avec les autres candidatures. Tant que l'annonce est ouverte, vous pourrez candidater de nouveau.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={f2Withdrawing}>Garder ma candidature</AlertDialogCancel>
                <AlertDialogAction
                  disabled={f2Withdrawing}
                  onClick={(e) => {
                    e.preventDefault();
                    void f2Withdraw();
                  }}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  data-testid="fiche2-withdraw-confirm"
                >
                  {f2Withdrawing ? "Retrait…" : "Retirer"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </>
      )}

      <CompleteProfileToApplyModal
        open={completionOpen}
        onOpenChange={setCompletionOpen}
        sitId={sit.id}
        onReadyToApply={() => setApplyOpen(true)}
      />


      <ApplicationModal
        open={applyOpen}
        onOpenChange={setApplyOpen}
        hideIdentityHint={showIdentityInvite}
        returnToStory
        reapply={canReapply}
        sitId={sit.id}
        ownerId={sit.user_id}
        ownerFirstName={owner?.first_name || ""}
        petNames={pets.map((p: any) => p.name)}
        city={owner?.city || ""}
        startDate={formatDate(sit.start_date)}
        endDate={formatDate(sit.end_date)}
        petSpecies={petSpecies}
        askOptions={sitAsks({
          petSpecies,
          hasRoutine: !!((sit as any).daily_routine ?? "").trim(),
          hasHouseDescription: !!(property?.description ?? "").trim(),
          houseWord: TYPE_LABELS[property?.type] ?? null,
        })}
        onSuccess={() => {
          setHasApplied(true);
          setMyApplicationStatus("pending");
          // Lot Y1 : l'annonce reste ouverte au plafond, seul le compteur suit.
          setAppCount(appCount + 1);
        }}
      />

      <CancelSitModal
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        sitId={sit.id}
        sitTitle={sit.title}
        sitOwnerId={sit.user_id}
        startDate={formatDate(sit.start_date)}
        endDate={formatDate(sit.end_date)}
        onCancelled={(outcome) => {
          // Lot X3a (B-02) : annonce republiée pour d'autres gardiens, ou garde annulée.
          setSit({ ...sit, status: outcome === "republished" ? "published" : "cancelled" });
          setMyApplicationStatus("cancelled");
          setCancelOpen(false);
        }}
      />
    </>
  );
};

export default SitterSitView;
