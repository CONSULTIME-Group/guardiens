/**
 * Vue propriétaire de l'annonce de garde (`/sits/:id` quand on est l'owner).
 *
 * Comportements préservés depuis l'ancien `SitDetail.tsx` :
 * - Bandeau brouillon + dialogue de confirmation de publication (avec rappel des dates)
 * - Bandeau d'alerte gardien d'urgence (≤ 15 jours)
 * - Boutons de partage (annonce publiée)
 * - Historique des modifications de dates
 * - PostConfirmationChecklist côté propriétaire
 * - Onglets : Candidatures, Animaux, Logement (avec overrides + CTA profil), Attentes, Avis
 * - Réouverture des candidatures (compteur ±)
 * - Bloc "Gérer cette garde" (OwnerSitManagement) + modal d'annulation
 */
import { saveOrWarn } from "@/lib/checkedWrite";
import LookMaybeFold from "@/components/look/LookMaybeFold";
import { useIsMobile } from "@/hooks/use-mobile";
import { isLookOn } from "@/lib/lookPreview";
import { calendarDate } from "@/lib/calendarDate";
import { useState, useEffect, useCallback, useRef } from "react";
import { Calendar, MapPin, Star, Home, Users, ChevronDown } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "@/lib/router-compat";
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
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import { supabase } from "@/integrations/supabase/client";
import {
  OPEN_APPLICATION_STATUSES,
  declineOpenApplications,
  formatOpenApplicationLabel,
  type OpenApplication,
} from "@/lib/declineOpenApplications";
import { logger } from "@/lib/logger";
import { avatarImageUrl } from "@/lib/storageImage";
import { useAcceptApplication } from "@/hooks/useAcceptApplication";
import { buildPlatformCandidates, type PlatformCandidate } from "@/lib/platformCandidates";
import { useToast } from "@/hooks/use-toast";
import { formatSitPeriod } from "@/lib/dateRange";
import { MissingSitCityInline } from "@/components/sits/owner/MissingSitCityBanner";
import PresentAnimalBanner from "@/components/sits/owner/PresentAnimalBanner";
import {
  getSitPublishBlockers,
  getBlockingBlockers,
  getSitPublishRequirements,
  buildSitPublishInput,
  needsCreateFormToPublish,
  MIN_SUB_DESCRIPTION,
} from "@/lib/sitPublishRules";

import EmergencyAlertBanner from "@/components/sits/EmergencyAlertBanner";
import SitDateHistory from "@/components/sits/SitDateHistory";
import ApplicationsList from "@/components/sits/ApplicationsList";
import PostConfirmationChecklist from "@/components/sits/PostConfirmationChecklist";
import AccordOwnerStatusBanner from "@/components/gardes/AccordOwnerStatusBanner";
import AccordDeGarde from "@/components/gardes/LazyAccordDeGarde";
import { buildAccordDeGardeData, fetchAccordHouseGuide } from "@/lib/accordDeGarde";
import CancelSitModal from "@/components/sits/CancelSitModal";
import OwnerSitManagement from "@/components/sits/shared/OwnerSitManagement";
import RemoveSitDialog from "@/components/sits/owner/RemoveSitDialog";
import { canShowRemoveSit } from "@/lib/removeSit";
import SitPhotoManager from "@/components/sits/owner/SitPhotoManager";
import DraftChecklist from "@/components/sits/owner/DraftChecklist";
import InviteSittersBlock from "@/components/sits/owner/InviteSittersBlock";
import SentProposalsBlock from "@/components/sits/owner/SentProposalsBlock";
import AnimalMentionDialog from "@/components/sits/owner/AnimalMentionDialog";
import PublishPhotoPromptDialog from "@/components/sits/owner/PublishPhotoPromptDialog";
import { loadHomePhotoGap, type HomePhotoGap } from "@/lib/homePhotos";
import {
  countPropertyPhotos,
  shouldPromptPublishPhotos,
  propertyPhotoUrls,
  PUBLISH_PHOTO_PROMPT_HREF,
} from "@/lib/publishPhotoPrompt";

import { shouldPromptAnimalMention } from "@/lib/sitAnimalMention";
import { trackEvent } from "@/lib/analytics";
import { sendTransactionalEmail } from "@/lib/sendTransactionalEmail";
import { SITE_URL } from "@/lib/seo";
import { publicFirstName } from "@/lib/displayName";

import SitDetailHeader from "./SitDetailHeader";
import SitFooterReassurance from "./SitFooterReassurance";
import PublishedNextSteps from "@/components/sits/owner/PublishedNextSteps";
import PublishedProfileBoosts from "@/components/sits/owner/PublishedProfileBoosts";
import PushMomentOffer from "@/components/notifications/PushMomentOffer";
import ReopenApplicationsCard from "./ReopenApplicationsCard";
import { isCapReached } from "@/lib/applicationCap";
import SitOverridesEditor from "./SitOverridesEditor";
import { useSitDerived } from "./useSitDerived";
import SitImmersiveContent from "./SitImmersiveContent";
import ReviewsTab from "./tabs/ReviewsTab";
import type { SitData } from "./types";
import ClosedSitOwnerNotice from "@/components/sits/owner/ClosedSitOwnerNotice";
import { otherCandidatesNotice, ACCEPT_UNDO_LINE } from "@/lib/acceptCopy";

interface OwnerGalleryPhoto {
  id: string;
  photo_url: string;
}

interface OwnerSitViewProps {
  sit: SitData;
  setSit: (sit: SitData) => void;
  owner: any;
  property: any;
  pets: any[];
  ownerProfile: any;
  reviews: any[];
  coords: { lat: number; lng: number } | null;
  appCount: number;
  pendingAppCount: number;
  hasReviewedThisSit: boolean;
  initialLogementOverride: string;
  initialAnimauxOverride: string;
  ownerGallery: OwnerGalleryPhoto[];
  setOwnerGallery: (photos: OwnerGalleryPhoto[]) => void;
  currentUserId: string;
}


const CandidateAvatar = ({ c }: { c: PlatformCandidate }) =>
  c.avatarUrl ? (
    <img src={avatarImageUrl(c.avatarUrl, 80)} alt="" width={40} height={40} className="h-10 w-10 shrink-0 rounded-full object-cover" loading="lazy" />
  ) : (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted font-heading text-foreground" aria-hidden="true">
      {c.firstName.charAt(0).toUpperCase()}
    </span>
  );

const OwnerSitView = ({
  sit,
  setSit,
  owner,
  property,
  pets,
  ownerProfile,
  reviews,
  coords,
  appCount,
  pendingAppCount,
  hasReviewedThisSit,
  initialLogementOverride,
  initialAnimauxOverride,
  ownerGallery,
  setOwnerGallery,
  currentUserId,
}: OwnerSitViewProps) => {
  // Lot LIS17 (14/12/2026, revue de tous les écrans au téléphone) : gestion de l'annonce au téléphone.
  const lookPhone = useIsMobile() && isLookOn();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [publishing, setPublishing] = useState(false);
  const [publishConfirmOpen, setPublishConfirmOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [unpublishConfirmOpen, setUnpublishConfirmOpen] = useState(false);
  const [unpublishing, setUnpublishing] = useState(false);
  const [unpublishReason, setUnpublishReason] = useState<string>("");
  const [unpublishReasonOther, setUnpublishReasonOther] = useState<string>("");
  const [pendingAppsToCancel, setPendingAppsToCancel] = useState<number>(0);
  // Candidatures ouvertes (pending, viewed) au moment de la dépublication :
  // filet de sécurité, on les nomme et on propose de les décliner d'abord.
  const [openApps, setOpenApps] = useState<OpenApplication[]>([]);
  const [removeOpen, setRemoveOpen] = useState(false);
  // Personnes avec candidature ou conversation, pour le motif « via la plateforme ».
  const [platformCandidates, setPlatformCandidates] = useState<PlatformCandidate[]>([]);
  const [acceptingSitterId, setAcceptingSitterId] = useState<string | null>(null);
  const { acceptApplication, accepting: acceptingFromUnpublish, accordDialog } = useAcceptApplication();
  const [decliningApps, setDecliningApps] = useState(false);
  const [logementOverride, setLogementOverride] = useState(initialLogementOverride);
  const [animauxOverride, setAnimauxOverride] = useState(initialAnimauxOverride);
  const [internalAppCount, setInternalAppCount] = useState(appCount);
  // Marqueur "vient juste de publier" → déclenche scroll + highlight du bloc d'invitation
  const [justPublished, setJustPublished] = useState(false);
  // Segmentation candidatures (À traiter / Vues / En discussion / Refusées)
  const [appChipFilter, setAppChipFilter] = useState<"pending" | "viewed" | "discussing" | "declined" | null>(null);
  const [appStatusCounts, setAppStatusCounts] = useState<{ pending: number; viewed: number; discussing: number; declined: number }>({
    pending: pendingAppCount,
    viewed: 0,
    discussing: 0,
    declined: 0,
  });

  // Porte de sortie honnête depuis l'email de relance : le lien secondaire
  // « J'ai finalement trouvé autrement » pointe sur #depublier et ouvre
  // le même parcours que le bouton, candidatures ouvertes comprises.
  const unpublishHashHandled = useRef(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.location.hash !== "#depublier") return;
    if (sit.status !== "published") return;
    if (unpublishHashHandled.current) return;
    unpublishHashHandled.current = true;
    void requestUnpublish();
    // requestUnpublish est stable pour ce montage, le verrou évite toute
    // double ouverture et toute boucle de rendu.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sit.status]);


  // Recompte par statut à l'arrivée + quand appCount change (proxy refetch).
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const { data } = await supabase
        .from("applications")
        .select("status")
        .eq("sit_id", sit.id);
      if (cancelled || !data) return;
      const counts = { pending: 0, viewed: 0, discussing: 0, declined: 0 };
      for (const a of data as any[]) {
        if (a.status === "pending") counts.pending++;
        else if (a.status === "viewed") counts.viewed++;
        else if (a.status === "discussing") counts.discussing++;
        else if (a.status === "rejected" || a.status === "owner_withdrew" || a.status === "cancelled") counts.declined++;
      }
      setAppStatusCounts(counts);
    })();
    return () => { cancelled = true; };
  }, [sit.id, appCount, pendingAppCount]);

  // sync if parent re-fetches
  useEffect(() => setInternalAppCount(appCount), [appCount]);

  // Marque silencieusement les candidatures "pending" de ce sit en "viewed"
  // dès que le propriétaire ouvre son OwnerSitView (la section #candidatures
  // est toujours rendue sur cette route). Idempotent, non bloquant.
  // Le cron nudge-owner-pending-application traite viewed comme toujours
  // sans réponse : marquer "viewed" ne coupe donc PAS les relances.
  // Attention : le builder Supabase est paresseux, la requête HTTP n'est émise
  // qu'au moment du `then`. Un simple `void supabase.rpc(...)` n'envoyait donc
  // jamais rien, ce qui explique que viewed_at soit resté NULL partout.
  useEffect(() => {
    if (!sit?.id) return;
    void (async () => {
      const { data, error } = await supabase.rpc("mark_sit_applications_viewed" as any, { p_sit_id: sit.id });
      if (error) {
        logger.error("mark_sit_applications_viewed failed", { sitId: sit.id, code: error.code, message: error.message });
        return;
      }
      logger.info("mark_sit_applications_viewed ok", { sitId: sit.id, updated: data });
    })();
  }, [sit?.id]);


  // Sauvegarde debounced des overrides logement/animaux.
  // - Stocke la dernière valeur en attente dans `pendingOverrides` (ref)
  //   pour pouvoir flusher de manière synchrone en cas de unmount/navigation.
  // - Sans ce flush, l'utilisateur qui quitte la page < 800ms après son
  //   dernier caractère perd sa saisie.
  const overrideSaveTimeout = useRef<NodeJS.Timeout | null>(null);
  const pendingOverrides = useRef<Partial<Record<"logement_override" | "animaux_override", string>>>(
    {},
  );

  const flushOverrides = useCallback(async () => {
    if (overrideSaveTimeout.current) {
      clearTimeout(overrideSaveTimeout.current);
      overrideSaveTimeout.current = null;
    }
    const payload = pendingOverrides.current;
    if (Object.keys(payload).length === 0) return;
    pendingOverrides.current = {};
    const saved = await saveOrWarn(supabase.from("sits").update(payload as any).eq("id", sit.id), "annonce-texte", "Votre texte n'est pas enregistré. Il repart à la prochaine modification.");
    // Ce qui n'est pas parti est gardé, une saisie plus récente l'emporte.
    if (!saved) pendingOverrides.current = { ...payload, ...pendingOverrides.current };
  }, [sit.id]);

  const saveOverride = useCallback(
    (field: "logement_override" | "animaux_override", value: string) => {
      pendingOverrides.current[field] = value;
      if (overrideSaveTimeout.current) clearTimeout(overrideSaveTimeout.current);
      overrideSaveTimeout.current = setTimeout(() => {
        void flushOverrides();
      }, 800);
    },
    [flushOverrides],
  );

  // Flush à l'unmount + au beforeunload (fermeture/onglet) pour ne rien perdre.
  useEffect(() => {
    const handleBeforeUnload = () => {
      void flushOverrides();
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      void flushOverrides();
    };
  }, [flushOverrides]);

  const isDraft = sit.status === "draft";
  // canCancel, propriétaire :
  // - confirmed uniquement : la modale d'annulation génère un avis envers
  //   le gardien accepté ; sans gardien (published) ce flux n'a pas de sens
  //   (utiliser Archiver / Supprimer à la place).
  // - bloqué dès que la date de fin est passée : on n'annule pas une garde
  //   déjà terminée, le lifecycle l'auto-archive ou l'auto-complète.
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const endDate = sit.end_date ? calendarDate(sit.end_date) : null;
  const isPast = endDate ? endDate < today : false;
  // Lot REC3 : une garde en cours se termine aussi côté propriétaire (le
  // gardien pouvait déjà annuler sa participation pendant le séjour).
  const inProgress = sit.status === "in_progress";
  const canCancel = !isPast && (sit.status === "confirmed" || inProgress);
  // canUnpublish, propriétaire d'une annonce publiée sans gardien accepté :
  // on remet simplement en brouillon (pas d'avis, pas de notification gardien).
  const canUnpublish = !isPast && sit.status === "published";
  // canArchive, propriétaire d'une annonce terminée ou annulée : archive
  // manuelle immédiate (sinon le cron le fait automatiquement après 7 jours).
  const canArchive = sit.status === "completed" || sit.status === "cancelled";
  // Lot SUPPR1 : « Supprimer l'annonce » sauf garde terminée ou archivée.
  const canRemove = canShowRemoveSit(sit.status) && !!currentUserId && currentUserId === sit.user_id;

  const handleArchive = async () => {
    const { error } = await supabase.rpc("archive_sit" as any, { p_sit_id: sit.id });
    if (error) {
      toast({
        variant: "destructive",
        title: "Archivage impossible",
        description: "Réessayez ou contactez le support.",
      });
      return;
    }
    setSit({ ...sit, status: "archived" } as any);
    toast({ title: "Annonce archivée" });
  };

  // Étape 1 : ouvre la modale de confirmation en pré-comptant les candidatures
  // actives qui seront clôturées, l'owner doit voir l'impact avant de cliquer.
  // Les deux requêtes partagent la même définition de « candidature ouverte »,
  // OPEN_APPLICATION_STATUSES (pending, viewed, discussing), qui est aussi
  // l'ensemble annulé par le RPC unpublish_sit.
  // Motif « via la plateforme » : on accepte la candidature choisie via le
  // chemin unique, l'annonce passe en confirmed. Rien n'est dépublié ni annulé.
  const handleConfirmWithCandidate = async (c: PlatformCandidate) => {
    if (!c.applicationId || acceptingFromUnpublish) return;
    setAcceptingSitterId(c.sitterId);
    const ok = await acceptApplication({
      applicationId: c.applicationId,
      sitId: sit.id,
      sitterId: c.sitterId,
      sitterFirstName: c.firstName,
    });
    setAcceptingSitterId(null);
    if (ok) {
      void trackEvent("unpublish_redirected_to_accept", { metadata: { sit_id: sit.id } });
      setSit({ ...sit, status: "confirmed", accepting_applications: false } as any);
      setUnpublishConfirmOpen(false);
    }
  };

  const requestUnpublish = async () => {
    const { data: openRows, error: openError } = await supabase
      .from("applications")
      .select("id, sitter_id, created_at, status")
      .eq("sit_id", sit.id)
      .in("status", [...OPEN_APPLICATION_STATUSES])
      .order("created_at", { ascending: true });

    // Lot HYG4 : sans cette liste, la fenêtre annonçait zéro candidat et la dépublication
    // fermait leurs candidatures sans un mot.
    if (openError) {
      toast({ variant: "destructive", title: "Vos candidatures n'ont pas pu être lues", description: "Votre annonce reste en ligne. Réessayez dans un instant." });
      return;
    }
    const rows = (openRows ?? []) as Array<{ id: string; sitter_id: string; created_at: string; status: string }>;
    setPendingAppsToCancel(rows.length);

    const { data: convRows } = await supabase
      .from("conversations")
      .select("sitter_id")
      .eq("sit_id", sit.id)
      .eq("owner_id", currentUserId);
    const convSitterIds = ((convRows ?? []) as Array<{ sitter_id: string | null }>).map((c) => c.sitter_id);

    const sitterIds = [
      ...new Set([...rows.map((r) => r.sitter_id), ...convSitterIds].filter((x): x is string => !!x)),
    ];
    const nameById = new Map<string, string>();
    let profRows: any[] = [];
    if (sitterIds.length > 0) {
      const { data: profs } = await supabase
        .from("public_profiles")
        .select("id, first_name, city, avatar_url")
        .in("id", sitterIds);
      profRows = (profs ?? []) as any[];
      profRows.forEach((p: any) => nameById.set(p.id, p.first_name ?? ""));
    }
    setPlatformCandidates(
      buildPlatformCandidates({
        openApplications: rows,
        conversationSitterIds: convSitterIds,
        profiles: profRows,
        ownerId: currentUserId,
      }),
    );
    setOpenApps(
      rows.map((r) => ({
        id: r.id,
        sitter_id: r.sitter_id,
        created_at: r.created_at,
        first_name: nameById.get(r.sitter_id) || "Candidat",
        status: r.status,
      })),
    );

    setUnpublishReason("");
    setUnpublishReasonOther("");
    setUnpublishConfirmOpen(true);
  };


  // Étape 2 : exécute la dépublication via le RPC sécurisé.
  // Le RPC valide : auth, ownership, status=published, end_date >= today.
  // Côté client on ne fait QUE le mapping des erreurs typées → message FR.
  const handleUnpublish = async (declineOpenFirst = false) => {
    if (unpublishing) return;
    if (!unpublishReason) return;
    // « Via la plateforme » confirme la garde, il ne dépublie jamais.
    if (unpublishReason === "found_onplatform") return;
    setUnpublishing(true);

    // Filet de sécurité : si l'owner a choisi de répondre, on décline les
    // candidatures ouvertes AVANT de dépublier, en série et via la file
    // d'envoi habituelle. Sans ce passage, le RPC unpublish_sit annule
    // directement les candidatures pending, viewed et discussing, sans message
    // ni email : la clôture automatique des candidatures orphelines ne prend
    // pas le relais, elle ne balaie que les sits cancelled, archived ou
    // expired, or une dépublication produit un draft.
    let declinedCount = 0;
    if (declineOpenFirst && openApps.length > 0 && currentUserId) {
      setDecliningApps(true);
      const result = await declineOpenApplications({
        applications: openApps,
        sitId: sit.id,
        sitTitle: sit.title ?? "",
        ownerId: currentUserId,
      });
      declinedCount = result.declined;
      setDecliningApps(false);
      if (result.failed > 0) {
        toast({
          variant: "destructive",
          title: "Certains déclins ont échoué",
          description: `${result.failed} candidature${result.failed > 1 ? "s n'ont" : " n'a"} pas pu être déclinée${result.failed > 1 ? "s" : ""}. L'annonce est quand même dépubliée.`,
        });
      }
    }

    const reasonText =
      unpublishReason === "other"
        ? unpublishReasonOther.trim() || "other"
        : unpublishReason;

    const { data, error } = await supabase.rpc("unpublish_sit", {
      p_sit_id: sit.id,
      p_reason: reasonText,
    } as any);

    if (error) {
      const raw = error.message || "";
      const code = raw.includes(":") ? raw.split(":")[0] : raw;
      const friendly: Record<string, { title: string; description: string }> = {
        NOT_AUTHENTICATED: {
          title: "Connexion requise",
          description: "Reconnectez-vous pour dépublier cette annonce.",
        },
        SIT_NOT_FOUND: {
          title: "Annonce introuvable",
          description: "Cette annonce n'existe plus ou a déjà été supprimée.",
        },
        FORBIDDEN: {
          title: "Action non autorisée",
          description: "Seul le propriétaire de l'annonce peut la dépublier.",
        },
        INVALID_STATUS: {
          title: "Dépublication impossible",
          description:
            "Cette annonce n'est pas dans un état permettant la dépublication (déjà confirmée, annulée ou en brouillon).",
        },
        SIT_ENDED: {
          title: "Dates passées",
          description:
            "Cette annonce est terminée : utilisez Archiver ou Supprimer plutôt que Dépublier.",
        },
      };
      const mapped = friendly[code] ?? {
        title: "Dépublication impossible",
        description: "Une erreur est survenue. Réessayez ou contactez le support.",
      };
      setUnpublishing(false);
      toast({ variant: "destructive", ...mapped });
      return;
    }

    const count = (data as number | null) ?? 0;

    // Mesure de la sortie d'annonce, jamais bloquante pour la dépublication.
    const publishedAt = (sit as any).published_at as string | null | undefined;
    void trackEvent("sit_unpublished", {
      metadata: {
        reason: reasonText,
        open_applications: pendingAppsToCancel,
        declined_first: declineOpenFirst,
        days_since_published: publishedAt
          ? Math.max(0, Math.floor((Date.now() - new Date(publishedAt).getTime()) / 86400000))
          : null,
      },
    });

    // Retour du fondateur au propriétaire, adapté au motif déjà déclaré.
    // L'envoi est volontairement non bloquant : la dépublication reste réussie
    // même si l'email échoue, et aucune erreur n'est affichée. Les préférences
    // (email_preferences.product_emails) et la liste de suppression sont
    // appliquées côté fonction d'envoi.
    if (currentUserId) {
      const today = new Date().toISOString().slice(0, 10);
      void sendTransactionalEmail({
        templateName: "listing-unpublished-feedback",
        recipientUserId: currentUserId,
        idempotencyKey: `unpublished-feedback-${sit.id}-${today}`,
        templateData: {
          firstName: publicFirstName(ownerProfile?.first_name ?? ""),
          sitTitle: sit.title ?? "",
          // URL canonique de production, jamais l'origine de prévisualisation.
          sitUrl: `${SITE_URL}/sits/${sit.id}`,
          reason: unpublishReason,
        },
      }).catch(() => undefined);
    }


    setSit({
      ...sit,
      status: "draft",
      unpublished_at: new Date().toISOString(),
      last_unpublished_reason: reasonText,
    } as any);
    setUnpublishConfirmOpen(false);
    setUnpublishing(false);
    toast({
      title: "Annonce dépubliée",
      description:
        count > 0
          ? `Repassée en brouillon. ${count} candidature${count > 1 ? "s" : ""} en cours ${count > 1 ? "ont" : "a"} été clôturée${count > 1 ? "s" : ""}.`
          : "Elle est repassée en brouillon. Vous pouvez la republier quand vous voulez depuis l'onglet « Brouillons ».",
    });
    if (declinedCount > 0) {
      toast({
        title: `${declinedCount} candidature${declinedCount > 1 ? "s déclinées" : " déclinée"}`,
        description: `${declinedCount} candidat${declinedCount > 1 ? "s ont" : " a"} été notifié${declinedCount > 1 ? "s" : ""} par message et par email.`,
      });
    }
    setOpenApps([]);
  };
  /**
   * Un brouillon jamais publié n'a pas été validé en deux champs par le
   * formulaire de création : sa publication passe par ce formulaire, pour que
   * les deux écrans ne rendent plus deux verdicts opposés sur la même annonce.
   */
  const publishNeedsForm = isDraft && needsCreateFormToPublish(sit as any);
  // Règles de publication : source unique, voir src/lib/sitPublishRules.ts.
  const publishBlockers = getSitPublishBlockers(
    buildSitPublishInput({
      sit: sit as any,
      property: property as any,
      galleryPhotos: ownerGallery,
      pets: pets as any,
      ownerCity: owner?.city ?? null,
    }),
    { viaCreateForm: publishNeedsForm, resumeHref: `/sits/create?resume=${sit.id}` },
  );
  const canPublish = getBlockingBlockers(publishBlockers).length === 0;



  // Dérivés partagés (avgRating + formatDate), voir useSitDerived.
  const { avgRating, formatDate } = useSitDerived({
    reviews,
    context: "owner",
  });

  // Commodat : ouverture du document côté propriétaire (signature ou relecture)
  const [accordOpen, setAccordOpen] = useState(false);
  const [accordData, setAccordData] = useState<any>(null);
  const [accordLoading, setAccordLoading] = useState(false);
  const [accordRefreshKey, setAccordRefreshKey] = useState(0);

  const handleSignAccord = async () => {
    if (accordLoading) return;
    setAccordLoading(true);
    try {
      const { data: acceptedApp, error: acceptedError } = await supabase
        .from("applications")
        .select("sitter_id")
        .eq("sit_id", sit.id)
        .eq("status", "accepted")
        .maybeSingle();
      if (acceptedError) throw acceptedError;
      let gardienPrenom = "Votre gardien";
      if (acceptedApp?.sitter_id) {
        const { data: sp } = await supabase
          .from("public_profiles")
          .select("first_name")
          .eq("id", acceptedApp.sitter_id)
          .maybeSingle();
        if (sp?.first_name) gardienPrenom = sp.first_name;
      }
      // Lot Z : l'accord reprend le guide de la maison et les préférences du
      // propriétaire (src/lib/accordDeGarde.ts). Aucune lecture de téléphone
      // (colonne absente) ni montant vétérinaire imposé.
      const guide = await fetchAccordHouseGuide(
        supabase as any,
        (sit as any).property_id ?? (property as any)?.id,
      );
      setAccordData(
        buildAccordDeGardeData({
          sitId: sit.id,
          dateDebut: formatDate(sit.start_date),
          dateFin: formatDate(sit.end_date),
          adresse: (sit as any).city || owner?.city || "",
          ownerFirstName: owner?.first_name ?? "",
          sitterFirstName: gardienPrenom,
          pets: (pets ?? []) as any[],
          guide,
          ownerRules: ownerProfile as any,
        }),
      );
      setAccordOpen(true);
    } catch (e) {
      logger.error("handleSignAccord failed", { sitId: sit.id, error: String(e) });
      toast({
        variant: "destructive",
        title: "Ouverture impossible",
        description: "L'accord de garde n'a pas pu être préparé. Réessayez dans un instant.",
      });
    } finally {
      setAccordLoading(false);
    }
  };

  /**
   * Publication d'un brouillon depuis /sits (republication incluse).
   * Le signal « texte avec animaux, fiche sans animaux » s'applique ici
   * aussi (décision du 20/08/2026) : le cas à l'origine du chantier est une
   * republication. Signal uniquement, la publication n'est jamais bloquée.
   */
  const [animalMentionOpen, setAnimalMentionOpen] = useState(false);
  const [photoPromptOpen, setPhotoPromptOpen] = useState(false);
  const propertyPhotoCount = countPropertyPhotos((property as any)?.photos);
  const [photoPromptGap, setPhotoPromptGap] = useState<HomePhotoGap | undefined>(undefined);
  // Lot PHOTO1 : sur l'annonce en ligne, « Montrez votre maison » tant que les
  // photos manquent. Une lecture seulement à partir de trois photos.
  const [publishedHomeGap, setPublishedHomeGap] = useState<HomePhotoGap | undefined>(undefined);
  const propertyPhotoKey = propertyPhotoUrls((property as any)?.photos).join("|");
  useEffect(() => {
    if (sit.status !== "published" || !currentUserId) return;
    let cancelled = false;
    void loadHomePhotoGap(currentUserId, propertyPhotoKey ? propertyPhotoKey.split("|") : []).then((g) => {
      if (!cancelled) setPublishedHomeGap(g);
    });
    return () => { cancelled = true; };
  }, [sit.status, currentUserId, propertyPhotoKey]);


  const handlePublish = async () => {
    if (!isDraft || publishing) return;
    if (
      shouldPromptAnimalMention(
        {
          title: sit.title,
          absenceReason: sit.absence_reason,
          sitterExpectations: sit.sitter_expectations,
          specificExpectations: sit.specific_expectations,
        },
        pets?.length ?? 0,
      )
    ) {
      void trackEvent("sit_animal_mention_prompt_shown", {
        source: "republish_owner_view",
        metadata: { sit_id: sit.id },
      });
      setAnimalMentionOpen(true);
      return;
    }
    // Recommandation de photos du logement, jamais bloquante
    // (règle : src/lib/publishPhotoPrompt.ts).
    // Lot PHOTO1 : trois photos sans le logement visible déclenchent aussi le rappel.
    const gap = shouldPromptPublishPhotos(propertyPhotoCount)
      ? (propertyPhotoCount === 0 ? "no_photo" : "few")
      : currentUserId
        ? await loadHomePhotoGap(currentUserId, propertyPhotoUrls((property as any)?.photos))
        : "none";
    if (gap !== "none") {
      void trackEvent("sit_publish_photo_prompt_shown", {
        source: "republish_owner_view",
        metadata: { sit_id: sit.id, photo_count: propertyPhotoCount, gap },
      });
      setPhotoPromptGap(gap);
      setPhotoPromptOpen(true);
      return;
    }
    void runPublish();
  };


  const runPublish = async () => {
    if (!isDraft || publishing) return;
    setPublishing(true);
    const { error } = await supabase
      .from("sits")
      .update({ status: "published" as any })
      .eq("id", sit.id)
      .eq("user_id", currentUserId);
    setPublishing(false);
    if (error) {
      toast({
        variant: "destructive",
        title: "Publication impossible",
        description: "Le brouillon n'a pas pu être publié.",
      });
      return;
    }
    setSit({ ...sit, status: "published" });
    setJustPublished(true);
    // Lot MES1 : une publication depuis la fiche compte comme les autres.
    void trackEvent("sit_publish_succeeded", {
      source: "owner_sit_view",
      metadata: { sit_id: sit.id, flow: "owner_sit_view" },
    });
    // Scroll vers le bloc d'invitation et l'ouvrir automatiquement
    requestAnimationFrame(() => {
      setTimeout(() => {
        const el = document.getElementById("invite-sitters-block");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 250);
    });
    toast({
      title: "Annonce publiée",
      description:
        "Place à l'action : proposez votre annonce directement à des gardiens (favoris, recherche, département…).",
      duration: 6000,
    });
  };

  // Lot V1 (email de Noël v3) : « Publier mon annonce » de la page
  // /annonce-noel mène ici avec ?publier=1, après connexion si besoin. Le
  // clic lance la même publication que le bouton de la fiche (signaux
  // animaux et photos compris), une seule fois, et seulement quand tous les
  // prérequis sont remplis ; sinon la liste de publication reste affichée.
  const [publishParams, setPublishParams] = useSearchParams();
  const autoPublishDone = useRef(false);
  const wantsAutoPublish = publishParams.get("publier") === "1";
  useEffect(() => {
    if (autoPublishDone.current || !wantsAutoPublish) return;
    if (!isDraft || publishNeedsForm || !canPublish || publishing) return;
    autoPublishDone.current = true;
    const next = new URLSearchParams(publishParams);
    next.delete("publier");
    setPublishParams(next, { replace: true });
    void handlePublish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wantsAutoPublish, isDraft, publishNeedsForm, canPublish, publishing]);

  return (
    <>
      {/* Lot L1 : commune manquante (annonce publiée ou brouillon). */}
      <div id="sit-city-field" className="scroll-mt-24 empty:hidden mb-4">
        <MissingSitCityInline
          sit={sit as any}
          ownerCity={owner?.city ?? null}
          applicationsCount={internalAppCount}
          userId={sit.user_id}
          onSaved={(city) => setSit({ ...(sit as any), city })}
        />
      </div>
      {/* Lot L4 : annonce publiée qui cite un animal sans fiche animal. */}
      <div className="empty:hidden mb-4">
        <PresentAnimalBanner
          sit={{ id: sit.id, status: sit.status, title: sit.title, absenceReason: sit.absence_reason, sitterExpectations: sit.sitter_expectations, specificExpectations: sit.specific_expectations }}
          petCount={pets?.length ?? 0}
        />
      </div>
      {/* Brouillon : checklist de publication (remplace l'ancien bandeau) */}
      {isDraft && (
        <DraftChecklist
          blockers={publishBlockers}
          requirements={getSitPublishRequirements("single-block", {
            viaCreateForm: publishNeedsForm,
          })}
          publishLabel={publishNeedsForm ? "Terminer dans le formulaire" : "Publier l'annonce"}
          readyMessage={
            publishNeedsForm
              ? `Dernière étape : le formulaire vous demandera de répartir votre description en deux questions, la raison de la garde et vos attentes, ${MIN_SUB_DESCRIPTION} caractères minimum chacune.`
              : "Tout est prêt. Publiez votre annonce pour qu'elle apparaisse dans la recherche."
          }
          editHref={`/sits/${sit.id}/edit`}

          publishing={publishing}
          onPublish={() => {
            if (!canPublish) return;
            if (publishNeedsForm) {
              toast({
                title: "Dernière étape dans le formulaire",
                description:
                  "Cette annonce n'a jamais été publiée : finalisez sa description en deux questions, puis publiez.",
              });
              navigate(`/sits/create?resume=${sit.id}`);
              return;
            }
            setPublishConfirmOpen(true);
          }}

        />

      )}
      {/* Propositions privées envoyées depuis la fiche d'un gardien (lot I2) */}
      <SentProposalsBlock
        sitId={sit.id}
        isDraft={isDraft}
      />

      {/* Confirmation publication, rappel des dates exactes */}
      <AlertDialog open={publishConfirmOpen} onOpenChange={setPublishConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la publication</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3 pt-2">
                <p>Vérifiez les informations avant que votre annonce ne devienne visible :</p>
                <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm space-y-1.5">
                  <div className="flex items-center gap-2 text-foreground font-medium">
                    <Calendar className="h-4 w-4 text-primary shrink-0" />
                    <span>
                      {formatSitPeriod(sit.start_date, sit.end_date) || "Dates non renseignées"}
                    </span>
                  </div>
                  {(owner?.city || owner?.location_label) && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="h-4 w-4 shrink-0" />
                      <span>{owner.city || owner.location_label}</span>
                    </div>
                  )}
                  {sit.flexible_dates && (
                    <p className="text-xs text-muted-foreground italic">Dates flexibles</p>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  Vous pourrez toujours modifier l'annonce après publication.
                </p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                setPublishConfirmOpen(false);
                await handlePublish();
              }}
            >
              Publier
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Confirmation dépublication, précise l'impact (candidatures clôturées). */}
      <AlertDialog open={unpublishConfirmOpen} onOpenChange={(o) => !unpublishing && setUnpublishConfirmOpen(o)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Dépublier cette annonce ?</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3 pt-2">
                <p>
                  L'annonce sera <strong>dépubliée et repassera en brouillon</strong>. Elle ne sera plus
                  visible des gardiens, vous pourrez la republier à tout moment depuis
                  l'onglet « Brouillons ».
                </p>
                {openApps.length > 0 && (
                  <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm">
                    <p className="text-foreground">
                      <strong>
                        {openApps.length} candidature{openApps.length > 1 ? "s" : ""} attend
                        {openApps.length > 1 ? "ent" : ""} encore votre réponse.
                      </strong>
                    </p>
                    <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                      {openApps.map((a) => (
                        <li key={a.id}>{formatOpenApplicationLabel(a)}</li>
                      ))}
                    </ul>
                    <p className="text-xs text-muted-foreground mt-2">
                      Vous pouvez les décliner maintenant, ou dépublier sans les traiter.
                    </p>
                  </div>
                )}
                {openApps.length === 0 && pendingAppsToCancel > 0 && (
                  <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm">
                    <p className="text-foreground">
                      <strong>
                        {pendingAppsToCancel} candidature{pendingAppsToCancel > 1 ? "s" : ""} en cours
                      </strong>{" "}
                      {pendingAppsToCancel > 1 ? "seront clôturées" : "sera clôturée"}.
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Les gardiens concernés ne pourront plus échanger sur cette annonce.
                    </p>
                  </div>
                )}

              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-3 pt-1">
            <p className="text-sm font-medium text-foreground">
              Pourquoi dépubliez-vous cette annonce&nbsp;? <span className="text-destructive">*</span>
            </p>
            <RadioGroup
              value={unpublishReason}
              onValueChange={setUnpublishReason}
              disabled={unpublishing}
              className="gap-2"
            >
              {[
                { v: "found_offline", l: "J'ai trouvé une solution hors plateforme" },
                { v: "found_onplatform", l: "J'ai trouvé un gardien via la plateforme" },
                { v: "plans_changed", l: "Mes dates ou mes plans ont changé" },
                { v: "no_relevant_apps", l: "Je n'ai pas reçu de candidatures adaptées" },
                { v: "other", l: "Autre raison" },
              ].filter((opt) => opt.v !== "found_onplatform" || platformCandidates.length > 0).map((opt) => (
                <div key={opt.v} className="flex items-center gap-2">
                  <RadioGroupItem id={`unpublish-${opt.v}`} value={opt.v} />
                  <Label htmlFor={`unpublish-${opt.v}`} className="text-sm font-normal cursor-pointer">
                    {opt.l}
                  </Label>
                </div>
              ))}
            </RadioGroup>
            {unpublishReason === "other" && (
              <Textarea
                placeholder="Précisez (facultatif)…"
                value={unpublishReasonOther}
                onChange={(e) => setUnpublishReasonOther(e.target.value)}
                rows={3}
                maxLength={500}
                disabled={unpublishing}
              />
            )}
            {unpublishReason === "found_onplatform" && (
              <div className="space-y-2 rounded-lg border border-border bg-muted/30 p-3" data-testid="found-onplatform-picker">
                <p className="font-heading text-base text-foreground">Avec qui la garde se fait-elle ?</p>
                <p className="text-xs text-muted-foreground">
                  Choisissez la personne retenue : la garde est confirmée. {otherCandidatesNotice()} {ACCEPT_UNDO_LINE}
                </p>
                <ul className="space-y-2">
                  {platformCandidates.map((c) => (
                    <li key={c.sitterId}>
                      {c.applicationId ? (
                        <button
                          type="button"
                          disabled={acceptingFromUnpublish}
                          onClick={() => void handleConfirmWithCandidate(c)}
                          className="flex w-full items-center gap-3 rounded-lg border border-border bg-card p-2 text-left transition-colors hover:border-primary disabled:opacity-60"
                        >
                          <CandidateAvatar c={c} />
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-medium text-foreground">{c.firstName}</span>
                            {c.city && <span className="block text-xs text-muted-foreground">{c.city}</span>}
                          </span>
                          <span className="text-xs font-medium text-primary">
                            {acceptingSitterId === c.sitterId ? "Confirmation…" : "Confirmer la garde"}
                          </span>
                        </button>
                      ) : (
                        <div className="flex w-full items-center gap-3 rounded-lg border border-dashed border-border p-2">
                          <CandidateAvatar c={c} />
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-medium text-foreground">{c.firstName}</span>
                            <span className="block text-xs text-muted-foreground">
                              Invitez {c.firstName} à candidater depuis la messagerie pour confirmer la garde.
                            </span>
                          </span>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => setUnpublishReason("found_offline")}
                  className="text-sm text-primary underline underline-offset-2"
                >
                  Avec une personne rencontrée ailleurs
                </button>
              </div>
            )}
            <p className="text-xs text-muted-foreground">
              Votre retour nous aide à améliorer la plateforme, il reste confidentiel.
            </p>
          </div>

          <AlertDialogFooter className="flex-col sm:flex-col sm:space-x-0 gap-2">
            {openApps.length > 0 && unpublishReason !== "found_onplatform" && (
              <AlertDialogAction
                onClick={(e) => {
                  e.preventDefault();
                  void handleUnpublish(true);
                }}
                disabled={unpublishing || !unpublishReason}
                className="w-full"
              >
                {decliningApps
                  ? "Envoi des réponses…"
                  : "Décliner ces candidatures et dépublier"}
              </AlertDialogAction>
            )}
            {unpublishReason !== "found_onplatform" && (
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                void handleUnpublish(false);
              }}
              disabled={unpublishing || !unpublishReason}
              className="w-full bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {unpublishing && !decliningApps
                ? "Dépublication…"
                : openApps.length > 0
                  ? "Dépublier sans les traiter"
                  : "Dépublier"}
            </AlertDialogAction>
            )}
            <AlertDialogCancel disabled={unpublishing} className="w-full mt-0">
              Annuler
            </AlertDialogCancel>
          </AlertDialogFooter>

        </AlertDialogContent>
      </AlertDialog>

      {accordDialog}

      {/* Lot X3a (A-04) : annonce expirée ou annulée, ce qu'elle est devenue et la suite. */}
      <ClosedSitOwnerNotice sitId={sit.id} sitTitle={sit.title} status={sit.status} />

      {/* Emergency sitter alert, owner only, published sit starting within 15 days */}
      {sit.status === "published" && owner?.city && (
        <EmergencyAlertBanner
          sitId={sit.id}
          sitCity={owner.city}
          startDate={sit.start_date}
        />
      )}

      {/* Header partagé (compact), actions Partager / Modifier / Aperçu gardien + statut.
          Le partage est désormais une icône dans le header (plus de gros bloc). */}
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
        isOwner
        isAuthenticatedNonOwner={false}
        reviewCount={reviews.length}
        avgRating={avgRating}
        compact
        ownerCity={owner?.city ?? null}
      />

      {/* Historique des modifications de dates */}
      <SitDateHistory sitId={sit.id} />

      {/* Post-confirmation checklist */}
      {(sit.status === "confirmed" || sit.status === "in_progress") && (
        <div className="mb-8">
          <AccordOwnerStatusBanner
            sitId={sit.id}
            sitStatus={sit.status}
            onSignAccord={handleSignAccord}
            refreshKey={accordRefreshKey}
          />
          {accordOpen && accordData && (
            <div className="mb-6">
              <AccordDeGarde
                garde={accordData}
                role="proprio"
                onClose={() => {
                  setAccordOpen(false);
                  setAccordRefreshKey((k) => k + 1);
                }}
              />
            </div>
          )}
          <PostConfirmationChecklist
            sitId={sit.id}
            sitOwnerId={sit.user_id}
            propertyId={sit.property_id}
            startDate={sit.start_date}
            endDate={sit.end_date}
            ownerCity={owner?.city}
            isOwner
          />
        </div>
      )}

      {/* Bloc candidatures reçues. Ordre dynamique :
          - S'il y a au moins une candidature, on remonte cette section AVANT
            l'aperçu et l'invitation (priorité au traitement).
          - Sinon on garde l'ordre historique (aperçu + invitation en tête). */}
      {(() => {
        const applicationsBlock = (
          <section id="candidatures" key="apps" className="mt-8 mb-8 rounded-2xl border border-border bg-card p-5 md:p-6 scroll-mt-24">
            <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Candidatures reçues ({internalAppCount})
              {pendingAppCount > 0 && (
                <span className="w-2 h-2 rounded-full bg-primary inline-block" />
              )}
            </h2>

            {/* Chips segmentation (scrollables sur mobile) */}
            {internalAppCount > 0 && (
              <div
                className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-hide -mx-1 px-1"
                role="tablist"
                aria-label="Filtrer les candidatures par statut"
              >
                {(
                  [
                    {
                      key: "pending" as const,
                      label: "À traiter",
                      // Une candidature vue ou en discussion attend toujours une
                      // décision : elle doit compter, sinon le propriétaire croit
                      // que tout est traité alors que rien n'est confirmé.
                      count: appStatusCounts.pending + appStatusCounts.viewed + appStatusCounts.discussing,
                      dot: appStatusCounts.pending + appStatusCounts.viewed + appStatusCounts.discussing > 0,
                    },
                    { key: "viewed" as const, label: "Vues", count: appStatusCounts.viewed },
                    { key: "discussing" as const, label: "En discussion", count: appStatusCounts.discussing },
                    { key: "declined" as const, label: "Refusées", count: appStatusCounts.declined },
                  ]
                ).map((chip) => {
                  const active = appChipFilter === chip.key;
                  return (
                    <button
                      key={chip.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setAppChipFilter(active ? null : chip.key)}
                      className={
                        "shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors " +
                        (active
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-background text-muted-foreground border-border hover:text-foreground hover:border-primary/40")
                      }
                    >
                      {chip.label}
                      <span
                        className={
                          "inline-flex items-center justify-center min-w-[18px] h-[18px] rounded-full text-[10px] px-1 font-semibold " +
                          (active
                            ? "bg-primary-foreground/20 text-primary-foreground"
                            : "bg-muted text-muted-foreground")
                        }
                      >
                        {chip.count}
                      </span>
                      {chip.dot && (
                        <span className="w-1.5 h-1.5 rounded-full bg-destructive inline-block" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Lot Y1 : au plafond, l'annonce reste ouverte ; le propriétaire
                relève le nombre souhaité, ou rouvre une annonce qu'il a close. */}
            {sit.status === "published" &&
              (!sit.accepting_applications || isCapReached(sit.max_applications, internalAppCount)) && (
              <div className="mb-4">
                <ReopenApplicationsCard
                  sit={sit}
                  setSit={setSit}
                  internalAppCount={internalAppCount}
                  mode={sit.accepting_applications ? "full" : "closed"}
                />
              </div>
            )}
            {sit.accepting_applications && sit.max_applications && !isCapReached(sit.max_applications, internalAppCount) && (
              <p className="text-xs text-muted-foreground mb-3">
                {internalAppCount === 0
                  ? `Jusqu'à ${sit.max_applications} candidature${sit.max_applications > 1 ? "s" : ""} possible${sit.max_applications > 1 ? "s" : ""}`
                  : `${internalAppCount} candidature${internalAppCount > 1 ? "s" : ""} reçue${internalAppCount > 1 ? "s" : ""} sur ${sit.max_applications} possible${sit.max_applications > 1 ? "s" : ""}`}
              </p>
            )}
            <ApplicationsList
              sitId={sit.id}
              sitTitle={sit.title}
              petNames={pets.map((p: any) => p.name)}
              startDate={formatDate(sit.start_date)}
              endDate={formatDate(sit.end_date)}
              propertyId={sit.property_id}
              sitStatus={sit.status}
              statusFilter={appChipFilter}
            />
          </section>
        );

        // Lot LIS17 : au téléphone, quand il y a mieux à faire (candidatures, invitation), l'annonce
        // telle que les gardiens la voient se replie sur une ligne.
        const immersiveBlock = (
          <LookMaybeFold
            key="immersive"
            on={lookPhone && (internalAppCount > 0 || sit.status === "published")}
            id="annonce"
            title="Votre annonce, telle que les gardiens la voient"
            sub="Photos, la garde, les animaux, le logement"
          >
            <SitImmersiveContent
              sit={sit}
              owner={owner}
              property={property}
              pets={pets}
              ownerProfile={ownerProfile}
            />
          </LookMaybeFold>
        );

        const inviteBlock = sit.status === "published" ? (
          <InviteSittersBlock
            key="invite"
            sitId={sit.id}
            ownerId={currentUserId}
            sitTitle={sit.title}
            sitCity={owner?.city ?? null}
            ownerPostalCode={owner?.postal_code ?? null}
            ownerCountry={(owner as any)?.country ?? null}
            startDate={sit.start_date}
            endDate={sit.end_date}
            highlight={justPublished}
          />
        ) : null;

        // Lot PUB1 : annonce en ligne sans candidature, l'invitation des
        // gardiens à proximité passe en tête, puis les candidatures, ce qui va
        // se passer, et l'aperçu de l'annonce.
        if (internalAppCount > 0) return <>{applicationsBlock}{immersiveBlock}{inviteBlock}</>;
        // Lot NOTIF1 : être prévenu des candidatures sur ce téléphone, juste après « Ce qui va se passer ».
        if (sit.status === "published") return <>{inviteBlock}{applicationsBlock}<PublishedNextSteps key="next" /><PublishedProfileBoosts key="boosts" avatarUrl={owner?.avatar_url} bio={owner?.bio} petsCount={(pets ?? []).length} sitId={sit.id} homePhotoGap={publishedHomeGap} /><PushMomentOffer key="push" moment="sit_published" className="mb-8" />{immersiveBlock}</>;
        return <>{immersiveBlock}{inviteBlock}{applicationsBlock}</>;
      })()}



      {/* Photos & couverture, ouvert par défaut pour rendre le choix visible sans clic */}
      <Collapsible defaultOpen={!lookPhone} className="mt-2 mb-8 rounded-2xl border border-border bg-card">
        <CollapsibleTrigger className="group w-full flex items-center justify-between gap-2 p-5 md:p-6 text-left">
          <div>
            <h2 className="text-base font-semibold flex items-center gap-2 flex-wrap">
              <Home className="h-5 w-5 text-primary" /> Photos et couverture
              <span className="inline-flex items-center rounded-full border border-primary/30 bg-primary/5 text-primary px-2 py-0.5 text-[11px] font-medium">
                Vérifiez votre couverture
              </span>
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Gérer la galerie et choisir la photo de couverture de cette annonce.
            </p>
          </div>
          <ChevronDown className="h-5 w-5 text-muted-foreground shrink-0 transition-transform group-data-[state=open]:rotate-180" />
        </CollapsibleTrigger>

        <CollapsibleContent className="px-5 md:px-6 pb-5 md:pb-6">
          <SitPhotoManager
            sitId={sit.id}
            ownerId={currentUserId}
            initialCoverPhotoUrl={(sit as any).cover_photo_url ?? null}
            initialGallery={ownerGallery}
            onCoverChange={(url) => {
              setSit({ ...sit, cover_photo_url: url } as any);
            }}
          />
        </CollapsibleContent>
      </Collapsible>

      <Collapsible className="mt-2 mb-8 rounded-2xl border border-border bg-card">
        <CollapsibleTrigger className="group w-full flex items-center justify-between gap-2 p-5 md:p-6 text-left">
          <div>
            <h2 className="text-base font-semibold flex items-center gap-2">
              <Home className="h-5 w-5 text-primary" /> Notes spécifiques à cette garde
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Précisions logement / animaux qui ne s'appliquent qu'à cette annonce
              (optionnel).
            </p>
          </div>
          <ChevronDown className="h-5 w-5 text-muted-foreground shrink-0 transition-transform group-data-[state=open]:rotate-180" />
        </CollapsibleTrigger>
        <CollapsibleContent className="px-5 md:px-6 pb-5 md:pb-6 space-y-4">
          <p className="text-xs text-muted-foreground">
            Le logement et les animaux se gèrent depuis votre profil, les modifications
            s'appliquent à toutes vos annonces.{" "}
            <Link to="/owner-profile" className="text-primary hover:underline">
              Modifier mon profil →
            </Link>
          </p>
          <SitOverridesEditor
            logementOverride={logementOverride}
            setLogementOverride={setLogementOverride}
            animauxOverride={animauxOverride}
            setAnimauxOverride={setAnimauxOverride}
            saveOverride={saveOverride}
          />
        </CollapsibleContent>
      </Collapsible>

      {/* Avis (lot LIS17 : replié au téléphone) */}
      <LookMaybeFold on={lookPhone} id="avis" title={`Avis (${reviews.length})`} sub={reviews.length === 0 ? "Après la garde, vous laissez un avis" : "Ce qui a été dit de cette garde"} last>
      <section className="mt-8">
        <h2 className={lookPhone ? "sr-only" : "text-lg font-semibold mb-4 flex items-center gap-2"}>
          <Star className="h-5 w-5 text-primary" /> Avis ({reviews.length})
        </h2>
        <ReviewsTab
          sitId={sit.id}
          sitOwnerId={sit.user_id}
          sitStatus={sit.status}
          sitEndDate={sit.end_date}
          currentUserId={currentUserId}
          hasReviewedThisSit={hasReviewedThisSit}
        />
      </section>
      </LookMaybeFold>

      {/* Bloc unifié de gestion */}
      <OwnerSitManagement
        sitId={sit.id}
        propertyId={sit.property_id}
        status={sit.status}
        canCancel={canCancel}
        inProgress={inProgress}
        onCancelClick={() => setCancelOpen(true)}
        canUnpublish={canUnpublish}
        onUnpublishClick={requestUnpublish}
        canArchive={canArchive}
        onArchiveClick={handleArchive}
        canRemove={canRemove}
        onRemoveClick={() => setRemoveOpen(true)}
      />

      {canRemove && currentUserId && (
        <RemoveSitDialog
          open={removeOpen}
          onOpenChange={setRemoveOpen}
          sit={{ id: sit.id, title: sit.title ?? null, status: sit.status }}
          ownerId={currentUserId}
          onRemoved={() => navigate("/sits")}
          onCancelGarde={canCancel ? () => setCancelOpen(true) : undefined}
        />
      )}

      <SitFooterReassurance />

      <CancelSitModal
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        sitId={sit.id}
        sitTitle={sit.title}
        sitOwnerId={sit.user_id}
        inProgress={inProgress}
        startDate={formatDate(sit.start_date)}
        endDate={formatDate(sit.end_date)}
        onCancelled={() => {
          setSit({ ...sit, status: "cancelled" });
          setCancelOpen(false);
        }}
      />

      {/* Signal animaux à la republication : jamais bloquant, le
          propriétaire peut ajouter ses animaux ou publier quand même. */}
      <AnimalMentionDialog
        open={animalMentionOpen}
        onOpenChange={setAnimalMentionOpen}
        onAddPets={() => {
          setAnimalMentionOpen(false);
          void trackEvent("sit_animal_mention_add_pets", {
            source: "republish_owner_view",
            metadata: { sit_id: sit.id },
          });
          navigate("/owner-profile?section=animals");
        }}
        onPublishAnyway={() => {
          setAnimalMentionOpen(false);
          void trackEvent("sit_animal_mention_publish_anyway", {
            source: "republish_owner_view",
            metadata: { sit_id: sit.id },
          });
          void runPublish();
        }}
      />

      {/* Recommandation de photos du logement : « Publier ainsi » publie. */}
      <PublishPhotoPromptDialog
        open={photoPromptOpen}
        onOpenChange={setPhotoPromptOpen}
        photoCount={propertyPhotoCount}
        gap={photoPromptGap}
        onAddPhotos={() => {
          setPhotoPromptOpen(false);
          void trackEvent("sit_publish_photo_prompt_add_photos", {
            source: "republish_owner_view",
            metadata: { sit_id: sit.id, photo_count: propertyPhotoCount, decision: "add_photos" },
          });
          navigate(PUBLISH_PHOTO_PROMPT_HREF);
        }}
        onPublishAnyway={() => {
          setPhotoPromptOpen(false);
          void trackEvent("sit_publish_photo_prompt_publish_anyway", {
            source: "republish_owner_view",
            metadata: { sit_id: sit.id, photo_count: propertyPhotoCount, decision: "publish_anyway" },
          });
          void runPublish();
        }}
      />

    </>
  );
};

export default OwnerSitView;
