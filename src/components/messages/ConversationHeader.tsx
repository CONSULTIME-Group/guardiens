import { useState, useEffect } from "react";
import { getMemberAvatarUrl, getMemberDisplayName, getMemberInitial, isMemberLinkable } from "@/lib/memberUtils";

import { Link, useNavigate } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Archive, ExternalLink, CheckCircle2, Star, Home, Calendar, MapPin, Flag, CheckCircle, XCircle, Loader2, Ban, MoreHorizontal } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import HelpButton from "./HelpButton";
import MissionFeedbackModal from "@/components/missions/MissionFeedbackModal";
import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/lib/logger";
import { reportError } from "@/lib/errorLogger";
import { useAcceptApplication } from "@/hooks/useAcceptApplication";
import { OPEN_APPLICATION_STATUSES } from "@/lib/declineOpenApplications";
import { isOpenApplicationStatus } from "@/lib/applicationSitState";
import { conversationSitBanner } from "@/lib/conversationSitBanner";
import { sendTransactionalEmail } from "@/lib/sendTransactionalEmail";
import { chooseMissionResponse, declineMissionResponse } from "@/lib/missionResponseDecision";
import { toast } from "sonner";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { appStatusBadge } from "@/lib/messageStatus";
import ContextHeaderCard from "./ContextHeaderCard";
import PresenceBadge from "./PresenceBadge";
import ProAvatarBadge from "@/components/badges/ProAvatarBadge";
import { avatarImageUrl } from "@/lib/storageImage";
import { calendarDate, daysFromToday } from "@/lib/calendarDate";
import { sitterProfileHref } from "@/lib/sitterProfileV2";
import { otherCandidatesNotice, ACCEPT_UNDO_LINE } from "@/lib/acceptCopy";

interface ConversationHeaderProps {
  conv: any;
  userId?: string;
  userRole?: string;
  isMobile: boolean;
  onBack: () => void;
  onArchive: () => void;
  onActionDone: () => void;
  onBlock?: () => void;
  otherUserRating?: number;
  isFounder?: boolean;
  isEmergencySitter?: boolean;
  // Context card props (merged from ContextHeaderCard)
  contextType?: string | null;
  contextSit?: { id?: string; title?: string | null; start_date?: string | null; end_date?: string | null; status?: string } | null;
  otherCity?: string | null;
  otherUserId?: string | null;
}


const capitalize = (s?: string | null) => {
  if (!s) return "";
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
};

const formatShortDate = (d: string) => {
  try { return format(calendarDate(d), "d MMM", { locale: fr }); } catch { return d; }
};

/** Lot CONV1 : « Sylvie gardera votre maison du 3 octobre 2027 au 15 octobre 2027. La garde est alors confirmée. » */
export const acceptDatesSentence = (name: string, start?: string | null, end?: string | null) => {
  const long = (d?: string | null) => {
    if (!d) return "";
    try { return format(new Date(`${d.slice(0, 10)}T12:00:00`), "d MMMM yyyy", { locale: fr }); } catch { return ""; }
  };
  const a = long(start);
  const b = long(end);
  const dates = a && b ? ` du ${a} au ${b}` : "";
  return `${name} gardera votre maison${dates}. La garde est alors confirmée.`;
};

/** Lot CONV1 : « Un message préviendra Eliane et Roselyne que vous avez choisi une autre personne. » */
export const otherCandidatesSentence = (names: string[]) => otherCandidatesNotice(names);

const ConversationHeader = ({
  conv, userId, userRole, isMobile, onBack, onArchive, onActionDone, onBlock,
  otherUserRating, isFounder, isEmergencySitter,
  contextType, contextSit, otherCity, otherUserId,
}: ConversationHeaderProps) => {
  const navigate = useNavigate();
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [reportDetails, setReportDetails] = useState("");
  const [reportSending, setReportSending] = useState(false);
  const [blockOpen, setBlockOpen] = useState(false);
  const [blockSending, setBlockSending] = useState(false);
  const [missionData, setMissionData] = useState<any>(null);
  const [responseData, setResponseData] = useState<any>(null);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [hasFeedback, setHasFeedback] = useState(false);

  const isOwner = conv.owner_id === userId;
  // pending, viewed, discussing : l'ouverture de la conversation passe
  // pending en viewed (mark_sit_applications_viewed), le bouton doit rester.
  const isPendingApp = isOpenApplicationStatus(conv.application_status);
  const isConfirmed = conv.sit?.status === "confirmed";
  // Lot Z : bandeaux de garde réservés à la candidature acceptée de cette
  // conversation ; l'avis suit isSitReviewable (archivée comprise).
  const sitBanner = conversationSitBanner({
    sitStatus: conv.sit?.status,
    sitEndDate: conv.sit?.end_date,
    applicationStatus: conv.application_status,
  });
  const isInProgress = sitBanner === "in_progress";
  const isCompleted = sitBanner === "reviewable";
  const isSmallMission = !!(conv as any).small_mission_id;
  const sitterName = capitalize(conv.other_user?.first_name) || "le gardien";
  const appBadge = conv.application_status ? appStatusBadge[conv.application_status] : null;

  // Propriétaire ouvre une conversation liée à une candidature : marque
  // silencieusement toutes ses candidatures pending sur ce sit comme "viewed".
  // Idempotent, non bloquant. La RPC vérifie l'ownership côté serveur.
  // N'affecte pas les relances (cron traite pending + viewed comme sans réponse).
  // Le builder Supabase est paresseux : il faut consommer la promesse, sinon
  // aucune requête n'est émise.
  useEffect(() => {
    if (!isOwner || !conv.sit_id) return;
    const sitId = conv.sit_id;
    void (async () => {
      const { data, error } = await supabase.rpc("mark_sit_applications_viewed" as any, { p_sit_id: sitId });
      if (error) {
        logger.error("mark_sit_applications_viewed failed", { sitId, code: error.code, message: error.message });
        return;
      }
      logger.info("mark_sit_applications_viewed ok", { sitId, updated: data });
    })();
  }, [isOwner, conv.sit_id]);


  // Mission exchange roles
  const isInitiator = responseData?.responder_id === userId;
  const isRecipient = missionData?.user_id === userId;

  // Load mission data if small_mission_id
  useEffect(() => {
    const missionId = (conv as any).small_mission_id;
    if (!missionId) return;

    const load = async () => {
      const [{ data: mission }, { data: response }] = await Promise.all([
        supabase.from("small_missions")
          .select("id, title, exchange_offer, date_needed, user_id, status, close_reason, category")
          .eq("id", missionId)
          .single(),
        supabase.from("small_mission_responses")
          .select("id, status, responder_id, conversation_id")
          .eq("mission_id", missionId)
          .eq("conversation_id", conv.id)
          .maybeSingle(),
      ]);
      setMissionData(mission);
      setResponseData(response);
    };
    load();

    // Realtime
    const channel = supabase
      .channel(`response-${conv.id}`)
      .on("postgres_changes", {
        event: "UPDATE",
        schema: "public",
        table: "small_mission_responses",
        filter: `conversation_id=eq.${conv.id}`,
      }, (payload) => setResponseData(payload.new))
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [conv.id, (conv as any).small_mission_id]);

  // Lot Z : même chemin que le bandeau « Choisir » et la page du besoin
  // (accept_mission_response puis notify-mission-event). L'ancien code
  // écrivait la notification de l'autre personne depuis le navigateur,
  // refusée par la RLS : la personne n'était jamais prévenue.
  const [deciding, setDeciding] = useState(false);
  const handleAcceptExchange = async () => {
    if (!responseData?.id || !missionData?.id || !userId || deciding) return;
    setDeciding(true);
    const result = await chooseMissionResponse({
      responseId: responseData.id,
      missionId: missionData.id,
      actorId: userId,
      responderId: responseData.responder_id,
      declineOthers: missionData.category !== "projet",
    });
    setDeciding(false);
    if (result.ok === false) {
      toast.error(result.reason === "not_pending"
        ? "Cette proposition a déjà reçu une réponse."
        : "Réessayez dans un instant pour accepter l'échange.");
      onActionDone();
      return;
    }
    setResponseData((prev: any) => ({ ...prev, status: "accepted" }));
    setMissionData((prev: any) => (prev?.status === "open" ? { ...prev, status: "in_progress" } : prev));
    toast.success(`C'est noté, ${capitalize(conv.other_user?.first_name) || "cette personne"} vous aide.`);
    onActionDone();
  };

  const handleDeclineExchange = async () => {
    if (!responseData?.id || !missionData?.id || !userId || deciding) return;
    setDeciding(true);
    const result = await declineMissionResponse({
      responseId: responseData.id,
      missionId: missionData.id,
      actorId: userId,
      responderId: responseData.responder_id,
    });
    setDeciding(false);
    if (result.ok === false) {
      toast.error(result.reason === "not_pending"
        ? "Cette proposition a déjà reçu une réponse."
        : "Réessayez dans un instant pour décliner l'échange.");
      onActionDone();
      return;
    }
    setResponseData((prev: any) => ({ ...prev, status: "declined" }));
    onActionDone();
  };

  // Lot E2a : la fin d'un coup de main passe par mark_mission_done (auteur ou
  // personne retenue). L'ancien code écrivait un statut de réponse inexistant :
  // l'écriture échouait sans message et l'avis n'était jamais proposé.
  const [markingDone, setMarkingDone] = useState(false);
  const handleMarkDone = async () => {
    if (!missionData?.id || markingDone) return;
    setMarkingDone(true);
    try {
      const { data, error } = await (supabase as any).rpc("mark_mission_done", { p_mission_id: missionData.id });
      if (error) throw error;
      if (!data?.ok) {
        toast.error(data?.reason === "forbidden"
          ? "L'auteur du besoin et la personne retenue peuvent marquer ce coup de main comme terminé."
          : data?.reason === "cancelled" ? "Ce besoin est clôturé." : "Réessayez dans un instant pour marquer ce coup de main comme terminé.");
        return;
      }
      setMissionData((prev: any) => ({ ...prev, status: "completed", close_reason: data.counted ? "meetup_confirmed" : prev?.close_reason }));
      onActionDone();
    } catch {
      toast.error("Réessayez dans un instant pour marquer ce coup de main comme terminé.");
    } finally {
      setMarkingDone(false);
    }
  };

  // Check if user already left feedback for this mission
  useEffect(() => {
    if (!missionData?.id || !userId) return;
    supabase.from("mission_feedbacks")
      .select("id")
      .eq("mission_id", missionData.id)
      .eq("giver_id", userId)
      .maybeSingle()
      .then(({ data }) => setHasFeedback(!!data));
  }, [missionData?.id, userId]);

  // Determine "Voir l'annonce" link
  const annonceLinkHref = conv.sit_id
    ? (isOwner ? `/sits/${conv.sit_id}` : `/annonces/${conv.sit_id}`)
    : null;

  const reportedUserId = conv.owner_id === userId ? conv.sitter_id : conv.owner_id;

  const handleReport = async () => {
    if (!userId || !reportReason.trim()) return;
    setReportSending(true);
    const { error } = await supabase.from("reports").insert({
      reporter_id: userId,
      target_type: "user",
      target_id: reportedUserId,
      report_type: "inappropriate",
      reason: reportReason.trim(),
      details: reportDetails.trim().slice(0, 300) || null,
    });
    setReportSending(false);
    if (error) {
      toast.error("Une erreur est survenue, réessayez.");
      return;
    }
    toast.success("Signalement envoyé. Notre équipe l'examine.");
    setReportOpen(false);
    setReportReason("");
    setReportDetails("");
  };

  const { acceptApplication, accepting, accordDialog } = useAcceptApplication({
    onAccepted: () => onActionDone(),
    onAccordClosed: () => onActionDone(),
  });
  const [acceptConfirmOpen, setAcceptConfirmOpen] = useState(false);
  // Lot CONV1 (16/12/2026, acceptation par erreur de Karine) : le choix d'un
  // gardien nomme les dates et les autres candidats prévenus ; le déclin demande
  // une confirmation.
  const [declineConfirmOpen, setDeclineConfirmOpen] = useState(false);
  const [declining, setDeclining] = useState(false);
  const [otherCandidates, setOtherCandidates] = useState<string[] | null>(null);
  // Lot ANNUL2 : le propriétaire peut revenir sur son choix dans l'heure.
  const [undoDeadline, setUndoDeadline] = useState<Date | null>(null);
  const [undoOpen, setUndoOpen] = useState(false);
  const [undoing, setUndoing] = useState(false);
  useEffect(() => {
    if (!isOwner || !conv.sit_id || conv.application_status !== "accepted" || conv.sit?.status !== "confirmed") {
      setUndoDeadline(null);
      return;
    }
    let cancelled = false;
    void (async () => {
      const { data, error } = await supabase.rpc("accept_undo_deadline" as any, { p_sit_id: conv.sit_id });
      if (cancelled) return;
      // Fonction absente (site publié avant la migration) ou délai passé : rien.
      if (error || !data) { setUndoDeadline(null); return; }
      const d = new Date(data as string);
      setUndoDeadline(d.getTime() > Date.now() ? d : null);
    })();
    return () => { cancelled = true; };
  }, [isOwner, conv.sit_id, conv.application_status, conv.sit?.status]);
  useEffect(() => {
    if (!undoDeadline) return;
    const ms = undoDeadline.getTime() - Date.now();
    if (ms <= 0) { setUndoDeadline(null); return; }
    const t = window.setTimeout(() => setUndoDeadline(null), ms);
    return () => window.clearTimeout(t);
  }, [undoDeadline]);
  const handleUndoAccept = async () => {
    if (!conv.sit_id) return;
    setUndoing(true);
    const { data: app } = await supabase
      .from("applications")
      .select("id")
      .eq("sit_id", conv.sit_id)
      .eq("sitter_id", conv.sitter_id)
      .eq("status", "accepted")
      .maybeSingle();
    const { error } = app
      ? await supabase.rpc("undo_accept_application" as any, { p_application_id: app.id })
      : { error: { message: "application_not_found" } as any };
    setUndoing(false);
    setUndoOpen(false);
    if (error) {
      logger.error("undo_accept_application failed", { sitId: conv.sit_id, error: error.message });
      toast.error(String(error.message || "").includes("undo_too_late")
        ? "Le délai d'une heure est passé. Écrivez-nous depuis la page Contact."
        : "Le retour arrière n'a pas abouti. Réessayez dans un instant.");
      setUndoDeadline(null);
      onActionDone();
      return;
    }
    setUndoDeadline(null);
    toast.success("Votre garde est de nouveau ouverte aux candidatures.");
    onActionDone();
  };
  useEffect(() => {
    if (!acceptConfirmOpen || !conv.sit_id) return;
    let cancelled = false;
    setOtherCandidates(null);
    void (async () => {
      const { data: apps } = await supabase
        .from("applications")
        .select("sitter_id")
        .eq("sit_id", conv.sit_id)
        .neq("sitter_id", conv.sitter_id)
        .in("status", [...OPEN_APPLICATION_STATUSES]);
      const ids = (apps ?? []).map((a: any) => a.sitter_id).filter(Boolean);
      if (ids.length === 0) {
        if (!cancelled) setOtherCandidates([]);
        return;
      }
      const { data: profs } = await supabase.from("public_profiles").select("id, first_name").in("id", ids);
      const names = ids.map((id: string) => capitalize((profs ?? []).find((p: any) => p.id === id)?.first_name) || "un candidat");
      if (!cancelled) setOtherCandidates(names);
    })();
    return () => { cancelled = true; };
  }, [acceptConfirmOpen, conv.sit_id, conv.sitter_id]);

  // Acceptation : chemin unique via useAcceptApplication (RPC accept_application).
  const handleAcceptApplication = async () => {
    if (!conv.sit_id) return;
    const { data: app, error } = await supabase
      .from("applications")
      .select("id, status")
      .eq("sit_id", conv.sit_id)
      .eq("sitter_id", conv.sitter_id)
      .maybeSingle();
    if (error || !app) {
      logger.error("conversation accept: application lookup failed", { sitId: conv.sit_id, error: error?.message });
      if (error) reportError(error, { component: "ConversationHeader", sit_id: conv.sit_id });
      toast.error("Candidature introuvable. Rechargez la page puis réessayez.");
      setAcceptConfirmOpen(false);
      return;
    }
    const ok = await acceptApplication({
      applicationId: app.id,
      sitId: conv.sit_id,
      sitterId: conv.sitter_id,
      sitterFirstName: conv.other_user?.first_name ?? null,
    });
    setAcceptConfirmOpen(false);
    if (!ok) onActionDone();
  };

  // Déclin : le trigger autorise le propriétaire à passer une candidature
  // ouverte en rejected. Le filtre sur les statuts ouverts et le .select
  // évitent de décliner une candidature déjà acceptée entre-temps.
  const handleDeclineApplication = async () => {
    if (!conv.sit_id) return;
    setDeclining(true);
    const { data: updated, error } = await supabase
      .from("applications")
      .update({ status: "rejected" })
      .eq("sit_id", conv.sit_id)
      .eq("sitter_id", conv.sitter_id)
      .in("status", [...OPEN_APPLICATION_STATUSES])
      .select("id");
    setDeclining(false);
    setDeclineConfirmOpen(false);
    if (error) {
      logger.error("conversation decline failed", { sitId: conv.sit_id, error: error.message });
      reportError(error, { component: "ConversationHeader", sit_id: conv.sit_id });
      toast.error("Le déclin n'a pas abouti. Réessayez dans un instant.");
      return;
    }
    if (!updated || updated.length === 0) {
      toast.info("Cette candidature a déjà reçu une réponse.");
      onActionDone();
      return;
    }
    toast.success("Candidature déclinée");

    // Email transactionnel, sitter informé du refus (non-bloquant)
    sendTransactionalEmail({
      templateName: "application-declined",
      recipientUserId: conv.sitter_id,
      idempotencyKey: `app-declined-${updated[0].id}`,
      templateData: { sitTitle: conv.sit?.title ?? "" },
    }).catch(() => {});

    onActionDone();
  };

  // Lot MSG4 : au téléphone, choisir ou décliner passe sous le prénom, qui restait caché.
  const twoRows = isOwner && (isPendingApp || !!undoDeadline);

  return (
    <div className="border-b border-border bg-card">
      {/* Line 1, Avatar + Name + Badge + Actions */}
      <div className={`flex items-start justify-between gap-3 p-4 ${twoRows ? "max-md:flex-wrap" : ""}`}>
        <div className={`flex items-center gap-3 min-w-0 ${twoRows ? "max-md:w-full" : ""}`}>
          {isMobile && (
            <button type="button" onClick={onBack} className="p-1 hover:bg-accent rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="Retour à la liste des conversations">
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
          {conv.other_user?.id && isMemberLinkable(conv.other_user) ? (
            <Link to={sitterProfileHref(conv.other_user.id, "conversation")} className="shrink-0 relative block">
              {getMemberAvatarUrl(conv.other_user) ? (
                <img src={avatarImageUrl(getMemberAvatarUrl(conv.other_user), 44)} alt={`Photo de ${getMemberDisplayName(conv.other_user, 'utilisateur')}`} className="w-11 h-11 rounded-full object-cover hover:ring-2 hover:ring-primary/50 transition-all" />
              ) : (
                <div className="w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium text-sm hover:ring-2 hover:ring-primary/50 transition-all">
                  {getMemberInitial(conv.other_user)}
                </div>
              )}
              <ProAvatarBadge status={conv.other_user?.pro_status} size="sm" />
            </Link>
          ) : getMemberAvatarUrl(conv.other_user) ? (
            <img src={avatarImageUrl(getMemberAvatarUrl(conv.other_user), 40)} alt={`Photo de ${getMemberDisplayName(conv.other_user, 'utilisateur')}`} className="w-10 h-10 rounded-full object-cover" />
          ) : (
            <div className="w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium text-sm">
              {getMemberInitial(conv.other_user)}
            </div>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {conv.other_user?.id && isMemberLinkable(conv.other_user) ? (
                <Link to={sitterProfileHref(conv.other_user.id, "conversation")} className="font-semibold text-base hover:text-primary transition-colors capitalize">
                  {capitalize(getMemberDisplayName(conv.other_user, 'Membre'))}
                </Link>
              ) : (
                <span className="font-semibold text-base capitalize">
                  {capitalize(getMemberDisplayName(conv.other_user, 'Membre'))}
                </span>
              )}
              
              {/* MOD 3/7, Application status badge in header */}
              {appBadge && !isSmallMission && (
                <span className={`${appBadge.className} rounded-full px-2 py-0.5 text-xs shrink-0`}>
                  {appBadge.label}
                </span>
              )}
              {otherUserRating !== undefined && otherUserRating > 0 && (
                <span className="flex items-center gap-0.5 text-xs text-muted-foreground ml-1" aria-label={`Note ${otherUserRating.toFixed(1)} sur 5`}>
                  <Star className="h-3 w-3 text-secondary fill-secondary" aria-hidden="true" /> <span aria-hidden="true">{otherUserRating.toFixed(1)}</span>
                </span>
              )}
            </div>
            {/* Contexte de garde fondu dans l'en tête en mobile, une ligne discrète */}
            {isMobile && conv.sit_id && conv.sit?.title && (
              <p className="md:hidden text-[11px] text-muted-foreground truncate mt-0.5" title={conv.sit.title}>
                {conv.sit.title}
                {conv.sit?.start_date && `, ${formatShortDate(conv.sit.start_date)}`}
                {conv.sit?.start_date && conv.sit?.end_date && ` au ${formatShortDate(conv.sit.end_date)}`}
                {conv.sit?.city && `, ${capitalize(conv.sit.city)}`}
              </p>
            )}
            {/* Présence inline sous le nom, RGPD : show_last_seen géré côté appelant */}
            {conv.other_user?.last_seen_at && conv.other_user?.show_last_seen !== false && (
              <PresenceBadge
                lastSeenAt={conv.other_user.last_seen_at}
                variant="inline"
              />
            )}
          </div>
        </div>

        {/* Right side */}
        <div className={`flex items-center gap-1 md:gap-2 shrink-0 ${twoRows ? "max-md:w-full max-md:justify-end" : ""}`}>
          {annonceLinkHref && (
            <Button asChild size="sm" variant="outline" className="hidden min-[1400px]:inline-flex gap-1.5 border-primary text-primary hover:bg-primary/5">
              <Link to={annonceLinkHref}>
                Voir l'annonce <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </Button>
          )}
          {annonceLinkHref && (
            <Button asChild size="icon" variant="outline" className="min-[1400px]:hidden h-9 w-9 border-primary text-primary hover:bg-primary/5" data-testid="conv1-annonce-phone">
              <Link to={annonceLinkHref} aria-label="Voir l'annonce" title="Voir l'annonce">
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          )}
          {isOwner && isPendingApp && (
            <>
              <Button size="sm" className="gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground" onClick={() => setAcceptConfirmOpen(true)} disabled={accepting}>
                <CheckCircle2 className="h-3.5 w-3.5" /> {`Choisir ${sitterName}`}
              </Button>
              <Button size="sm" variant="outline" onClick={() => setDeclineConfirmOpen(true)} disabled={declining}>
                Décliner
              </Button>
            </>
          )}
          {isOwner && undoDeadline && (
            <Button size="sm" variant="outline" onClick={() => setUndoOpen(true)} disabled={undoing} data-testid="annul2-undo">
              Revenir sur mon choix
            </Button>
          )}
          {isConfirmed && conv.sit?.property_id && (
            <Button asChild size="sm" variant="outline" className="gap-1.5">
              <Link to={`/house-guide/${conv.sit.property_id}`}>
                <Home className="h-3.5 w-3.5" /> Guide
              </Link>
            </Button>
          )}
          {/* Desktop : actions inline */}
          <button type="button" onClick={() => setReportOpen(true)} className="hidden min-[1400px]:inline-flex p-2 rounded-lg hover:bg-accent text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={`Signaler ${sitterName}`}>
            <Flag className="h-4 w-4" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => setBlockOpen(true)} className="hidden min-[1400px]:inline-flex p-2 rounded-lg hover:bg-accent text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={`Bloquer ${sitterName}`}>
            <Ban className="h-4 w-4" aria-hidden="true" />
          </button>
          <button type="button" onClick={onArchive} className="hidden min-[1400px]:inline-flex p-2 rounded-lg hover:bg-accent text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="Archiver cette conversation">
            <Archive className="h-4 w-4" aria-hidden="true" />
          </button>

          {/* Sous 1 400 px (lot MSG4) : menu condensé ⋯ */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button type="button" className="min-[1400px]:hidden p-3 rounded-lg hover:bg-accent text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="Plus d'actions">
                <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              {annonceLinkHref && (
                <>
                  <DropdownMenuItem onClick={() => navigate(annonceLinkHref)}>
                    <ExternalLink className="h-4 w-4 mr-2" /> Voir l'annonce
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                </>
              )}
              <DropdownMenuItem onClick={onArchive}>
                <Archive className="h-4 w-4 mr-2" /> Archiver
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setReportOpen(true)}>
                <Flag className="h-4 w-4 mr-2" /> Signaler
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setBlockOpen(true)} className="text-destructive focus:text-destructive">
                <Ban className="h-4 w-4 mr-2" /> Bloquer
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Line 2, Sit context: title + dates + city (du propriétaire = lieu de la garde) */}
      {conv.sit_id && conv.sit?.title && (
        <div className="hidden md:block px-4 py-2 border-t border-border/50 bg-accent/30">
          <p
            className="text-sm font-medium text-foreground truncate"
            title={conv.sit.title}
          >
            {conv.sit.title}
          </p>
          {(conv.sit?.start_date || conv.sit?.city) && (
            <div className="flex items-center flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground mt-0.5">
              {conv.sit?.start_date && (
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {formatShortDate(conv.sit.start_date)}
                  {conv.sit?.end_date && ` → ${formatShortDate(conv.sit.end_date)}`}
                </span>
              )}
              {conv.sit?.city && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" /> {capitalize(conv.sit.city)}
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Inline context card (sitter_inquiry / helper_inquiry / owner_pitch) */}
      <ContextHeaderCard
        contextType={conv.context_type ?? null}
        isOwner={isOwner}
        sit={conv.sit ? { ...conv.sit, id: conv.sit_id || undefined } : null}
        otherFirstName={conv.other_user?.first_name}
        otherCity={conv.other_user?.city ?? null}
        otherUserId={conv.other_user?.id ?? null}
      />

      {/* Small mission contextual banners */}
      {isSmallMission && missionData && responseData && responseData.status === "pending" && (
        <div className="px-4 py-3 bg-muted/50 border-t border-border">
          <p className="text-xs text-muted-foreground mb-0.5">Mission</p>
          <p className="text-sm font-medium text-foreground">{missionData.title}</p>
          <div className="flex items-center flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground mt-0.5">
            {missionData.date_needed && (
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" /> {formatShortDate(missionData.date_needed)}
              </span>
            )}
            {(conv.small_mission?.city) && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3" /> {capitalize(conv.small_mission.city)}
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-1 mb-2">
            En échange : {missionData.exchange_offer}
          </p>
          {isRecipient && (
            <div className="flex gap-2">
              <Button size="sm" onClick={handleAcceptExchange} disabled={deciding}>Accepter l'échange</Button>
              <Button size="sm" variant="outline" onClick={handleDeclineExchange} disabled={deciding}>Décliner</Button>
            </div>
          )}
          {isInitiator && (
            <p className="text-xs text-muted-foreground italic">En attente de réponse…</p>
          )}
        </div>
      )}
      {isSmallMission && missionData && responseData && responseData.status === "accepted" && missionData.status !== "completed" && (
        <div className="px-4 py-2 bg-success-soft border-t border-success-border flex items-center gap-2">
          <CheckCircle className="text-success w-4 h-4 shrink-0" />
          <span className="text-sm text-success-foreground font-medium">Échange accepté</span>
          {missionData.date_needed && (daysFromToday(missionData.date_needed) ?? 1) <= 0 && (
            <Button
              size="sm"
              variant="outline"
              className="ml-auto border-success-border text-success-foreground hover:bg-success-soft"
              onClick={handleMarkDone}
              disabled={markingDone}
            >
              Marquer comme terminé
            </Button>
          )}
        </div>
      )}
      {isSmallMission && missionData && responseData && responseData.status === "declined" && (
        <div className="px-4 py-2 bg-muted border-t border-border flex items-center gap-2">
          <XCircle className="text-muted-foreground w-4 h-4 shrink-0" />
          <span className="text-sm text-muted-foreground">Échange décliné</span>
        </div>
      )}
      {isSmallMission && missionData && responseData && responseData.status === "accepted" && missionData.status === "completed" && missionData.close_reason !== "meetup_not_happened" && (
        <div className="px-4 py-2 bg-primary/5 border-t border-primary/20 flex items-center gap-2">
          <CheckCircle className="text-primary w-4 h-4 shrink-0" />
          <span className="text-sm text-primary font-medium">Échange terminé</span>
          {hasFeedback ? (
            <span className="ml-auto text-xs text-muted-foreground flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5 text-primary" /> Avis envoyé
            </span>
          ) : (
            <Button
              size="sm"
              variant="ghost"
              className="ml-auto text-primary hover:bg-primary/10"
              onClick={() => setFeedbackOpen(true)}
            >
              Laisser un avis →
            </Button>
          )}
        </div>
      )}
      {/* Identification mission lorsqu'AUCUNE proposition n'est en cours :
          on doit quand même voir titre + date + lieu pour s'y retrouver. */}
      {isSmallMission && !responseData && (
        <div className="px-4 py-2 border-t border-border/50 bg-accent/30">
          <p className="text-xs text-muted-foreground mb-0.5">Entraide</p>
          {missionData?.title && (
            <p className="text-sm font-medium text-foreground truncate" title={missionData.title}>
              {missionData.title}
            </p>
          )}
          {(missionData?.date_needed || conv.small_mission?.city) && (
            <div className="flex items-center flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground mt-0.5">
              {missionData?.date_needed && (
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" /> {formatShortDate(missionData.date_needed)}
                </span>
              )}
              {conv.small_mission?.city && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" /> {capitalize(conv.small_mission.city)}
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Status banners */}
      {isInProgress && (
        <div className="bg-primary/5 border-t border-primary/20 px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-primary font-medium animate-pulse">
            <CheckCircle2 className="h-4 w-4" /> Garde en cours
          </div>
          {conv.sit?.property_id && (
            <HelpButton
              propertyId={conv.sit.property_id}
              ownerId={conv.owner_id}
              ownerName={capitalize(conv.other_user?.first_name) || "le propriétaire"}
              sitId={conv.sit_id || undefined}
              sitCity={conv.sit?.city || undefined}
              conversationId={conv.id}
              isOwner={isOwner}
            />
          )}
        </div>
      )}

      {isCompleted && (
        <div className="bg-accent border-t border-border px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-medium">
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" /> Garde terminée
          </div>
          <Link to={`/review/${conv.sit_id}`} className="text-xs font-medium text-primary hover:underline flex items-center gap-1">
            <Star className="h-3.5 w-3.5" /> Laisser un avis
          </Link>
        </div>
      )}

      {/* Report dialog */}
      <Dialog open={reportOpen} onOpenChange={setReportOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Signaler ce membre</DialogTitle>
            <DialogDescription>
              Décrivez en quelques mots la raison du signalement. Notre équipe l'examine.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Textarea
              placeholder="Décrivez le problème en quelques mots"
              aria-label="Motif du signalement"
              value={reportReason}
              onChange={e => setReportReason(e.target.value.slice(0, 300))}
              maxLength={300}
              className="min-h-[100px]"
            />
            <p className="text-xs text-muted-foreground text-right" aria-live="polite">{reportReason.length}/300</p>
          </div>
          <div className="space-y-2 rounded-lg border border-border bg-accent/40 p-3">
            <label className="text-sm font-medium block">Expliquez ce qui se passe (recommandé)</label>
            <Textarea
              placeholder="Décrivez ce qui vous a semblé suspect ou inapproprié"
              aria-label="Détails du signalement"
              value={reportDetails}
              onChange={e => setReportDetails(e.target.value.slice(0, 300))}
              maxLength={300}
              className="min-h-[80px]"
            />
            <p className="text-xs text-muted-foreground text-right" aria-live="polite">{reportDetails.length}/300</p>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setReportOpen(false)}>Annuler</Button>
            <Button onClick={handleReport} disabled={reportSending || !reportReason.trim()}>
              Envoyer le signalement
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Block dialog */}
      <Dialog open={blockOpen} onOpenChange={setBlockOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Bloquer {capitalize(getMemberDisplayName(conv.other_user, 'Membre'))} ?</DialogTitle>
            <DialogDescription>
              Cette personne ne pourra plus vous envoyer de messages et n'apparaîtra plus dans vos conversations.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setBlockOpen(false)}>Annuler</Button>
            <Button
              variant="destructive"
              disabled={blockSending}
              onClick={async () => {
                if (!userId || !reportedUserId) return;
                setBlockSending(true);
                const { error } = await supabase.from("blocked_users").insert({
                  blocker_id: userId,
                  blocked_id: reportedUserId,
                } as any);
                setBlockSending(false);
                if (error) {
                  if (error.code === "23505") {
                    toast.info("Ce membre est déjà bloqué");
                  } else {
                    toast.error("Erreur, réessayez.");
                  }
                  setBlockOpen(false);
                  return;
                }
                toast.success(`${capitalize(getMemberDisplayName(conv.other_user, 'Membre'))} a été bloqué(e)`);
                setBlockOpen(false);
                onBlock?.();
              }}
            >
              {blockSending ? "…" : "Bloquer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Mission feedback modal */}
      {isSmallMission && missionData && (
        <MissionFeedbackModal
          open={feedbackOpen}
          onOpenChange={setFeedbackOpen}
          missionId={missionData.id}
          receiverId={conv.other_user?.id || (isOwner ? conv.sitter_id : conv.owner_id)}
          receiverName={capitalize(conv.other_user?.first_name) || "ce membre"}
          onSubmitted={() => {
            setHasFeedback(true);
            onActionDone();
          }}
        />
      )}
      <Dialog open={acceptConfirmOpen} onOpenChange={(o) => !accepting && setAcceptConfirmOpen(o)}>
        <DialogContent className="max-w-md" data-testid="conv1-accept-dialog">
          <DialogHeader>
            <DialogTitle className="font-heading">
              {`Choisir ${sitterName} pour votre garde ?`}
            </DialogTitle>
            <DialogDescription asChild>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p className="m-0">
                  {acceptDatesSentence(sitterName, conv.sit?.start_date, conv.sit?.end_date)}
                </p>
                {otherCandidates && otherCandidates.length > 0 && (
                  <p className="m-0">{otherCandidatesSentence(otherCandidates)}</p>
                )}
                <p className="m-0">{ACCEPT_UNDO_LINE}</p>
                <p className="m-0">Prenez le temps d'échanger d'abord si vous le souhaitez : un message, un appel ou une rencontre.</p>
              </div>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setAcceptConfirmOpen(false)} disabled={accepting}>Échanger d'abord</Button>
            <Button onClick={handleAcceptApplication} disabled={accepting || otherCandidates === null}>
              {accepting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {`Choisir ${sitterName}`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={undoOpen} onOpenChange={(o) => !undoing && setUndoOpen(o)}>
        <DialogContent className="max-w-md" data-testid="annul2-undo-dialog">
          <DialogHeader>
            <DialogTitle className="font-heading">Revenir sur votre choix ?</DialogTitle>
            <DialogDescription>
              {`Votre garde redevient ouverte aux candidatures. ${sitterName} et les autres candidats retrouvent leur candidature en attente, un message les prévient. Possible jusqu'à ${undoDeadline ? format(undoDeadline, "HH'h'mm", { locale: fr }) : ""}.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setUndoOpen(false)} disabled={undoing}>Garder mon choix</Button>
            <Button onClick={handleUndoAccept} disabled={undoing}>
              {undoing ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Revenir sur mon choix
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={declineConfirmOpen} onOpenChange={(o) => !declining && setDeclineConfirmOpen(o)}>
        <DialogContent className="max-w-md" data-testid="conv1-decline-dialog">
          <DialogHeader>
            <DialogTitle className="font-heading">{`Décliner la candidature de ${sitterName} ?`}</DialogTitle>
            <DialogDescription>{`${sitterName} recevra un message qui l'en informe.`}</DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeclineConfirmOpen(false)} disabled={declining}>Garder la candidature</Button>
            <Button variant="destructive" onClick={handleDeclineApplication} disabled={declining}>
              {declining ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Décliner
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {accordDialog}
    </div>
  );
};

export default ConversationHeader;
