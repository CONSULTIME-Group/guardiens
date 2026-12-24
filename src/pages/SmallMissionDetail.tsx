import { parisDate } from "@/lib/calendarDate";
import { MISSION_CATEGORIES } from "@/lib/missionCategories";
import PushMomentOffer from "@/components/notifications/PushMomentOffer";
import { useTranslation } from "@/i18n/react";
import { useState, useEffect, useLayoutEffect, useCallback, useRef } from "react";
import { trackEvent } from "@/lib/analytics";
import { captureMissionSource, readMissionSource } from "@/lib/missionResponseSource";
import { logger } from "@/lib/logger";
import { useParams, Link, useNavigate, useSearchParams, useLocation } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";

import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import {
  MapPin, Calendar, Clock, Dog, Flower2, Handshake,
  Heart, MessageSquare, CheckCircle2, Users, XCircle, ThumbsUp,
  ThumbsDown, Star, RotateCcw, Send, Share2, ShieldCheck, Sparkles,
} from "lucide-react";
import { format, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import ReportButton from "@/components/reports/ReportButton";
import PublicLoadError from "@/components/seo/ErrorPage";
import { isIndexableEntraideMission } from "../../supabase/functions/_shared/entraideMissionIndexability.js";
import PageMeta from "@/components/PageMeta";
import { buildMissionTitle, formatCityName } from "@/lib/seoTitle";
import { buildOgImageUrl } from "@/lib/ogImage";
import LegacyProjetRedirect from "@/components/seo/LegacyProjetRedirect";
import { legacyProjetRedirectTarget } from "@/lib/projetSeo";
import { useNeedVisitorSeed } from "@/lib/needVisitorBundle";
import PageBreadcrumb from "@/components/seo/PageBreadcrumb";
import Head from "@/components/seo/Head";
const entraideHeader = "https://erhccyqevdyevpyctsjj.supabase.co/storage/v1/object/public/property-photos/misc/entraide-header.webp";
import { useSubscriptionAccess } from "@/hooks/useSubscriptionAccess";
import { useAccessLevel } from "@/hooks/useAccessLevel";
import AccessGateBanner from "@/components/access/AccessGateBanner";
import MissionPhotoGallery from "@/components/missions/MissionPhotoGallery";
import MissionPublishedBanner from "@/components/missions/MissionPublishedBanner";
import MatchedHelpersInviteBlock from "@/components/missions/MatchedHelpersInviteBlock";
import { AUTHOR_CLOSE_NO_SELECT_REASON, closeMissionWithoutSelection } from "@/lib/missionCloseNoSelect";
import { showMissionInviteBlock } from "@/lib/missionInviteBlock";
import PublicHeader from "@/components/layout/PublicHeader";
import PublicFooter from "@/components/layout/PublicFooter";
import { AppLayout } from "@/components/layout/AppLayout";
import PublicMissionView from "@/components/missions/PublicMissionView";
import RelatedMissionCard from "@/components/missions/RelatedMissionCard";
import MissionResponseCard from "@/components/missions/MissionResponseCard";
import MissionQuestions from "@/components/entraide/MissionQuestions";
import MissionResponseModal from "@/components/missions/MissionResponseModal";
import RescheduleMissionDialog from "@/components/missions/RescheduleMissionDialog";
import EditMissionDescriptionDialog from "@/components/missions/EditMissionDescriptionDialog";
import { isMissionDatePassed, missionReferenceDate, localIsoDay, daysBetween } from "@/lib/missionReschedule";
import ApproximateLocationMap from "@/components/shared/LazyApproximateLocationMap";
import { isAuthorOf } from "@/lib/ownership";
import { isMissionSitMode, sitModeLine } from "@/lib/missionSitMode";
import { sanitizeUserTitle } from "@/lib/sanitizeTitle";
import { haversineDistance } from "@/utils/geo";

import IdentityRecommendedHint from "@/components/missions/IdentityRecommendedHint";
import { avatarImageUrl } from "@/lib/storageImage";
import { MAX_MISSION_MESSAGE_LEN, MIN_MISSION_MESSAGE_LEN, respondToMission } from "@/lib/missionRespond";
import { CLOSURE_DECLINE_TEXT, CLOSURE_DECLINE_TITLE, isClosureDecline } from "@/lib/missionResponseClosure";
import CanHelpDialog from "@/components/entraide/CanHelpDialog";
import { ENTRAIDE_COPY, ENTRAIDE_DURATION_LABELS } from "@/lib/entraideCopy";
import { resolveExchangeLine } from "@/lib/entraideExchange";
import { needExcerpt } from "@/lib/needExcerpt";
import NeedPaperPanel from "@/components/entraide/NeedPaperPanel";
import { needTitleSizeClass, needWhenLabel } from "@/lib/needVisual";
import { notifiedLine, responsesLine, useMissionNotifiedCount, useMissionResponseCount, visibleResponseCount } from "@/lib/missionNotifiedCount";
import { openConversationLabel, pendingResponseText } from "@/lib/missionOfferConversation";


/** Rayon max (km) pour considérer une mission « près de chez vous ». */
const NEAR_RADIUS_KM = 100;

/** Libellés tirés de la source unique, icône fonctionnelle par catégorie. */
const CATEGORY_ICON: Record<string, typeof Dog> = {
  animals: Dog,
  garden: Flower2,
};
const CATEGORY_META: Record<string, { label: string; icon: typeof Dog; colorClass: string }> =
  Object.fromEntries(
    MISSION_CATEGORIES.map((c) => [
      c.key,
      { label: c.label, icon: CATEGORY_ICON[c.key] || Handshake, colorClass: "text-primary" },
    ]),
  );

/** Lot E18 : durées lues dans le lexique (« Plusieurs passages » pour several, n° 38). */
const DURATION_LABELS: Record<string, string> = ENTRAIDE_DURATION_LABELS;

/** Titlecase pour ville saisie en MAJUSCULES (ex: VERGONS → Vergons, AIX-EN-PROVENCE → Aix-en-Provence). */
function titlecaseCity(s?: string | null): string {
  return formatCityName(s);
}

function timeAgoFr(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "à l'instant";
  if (m < 60) return `il y a ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `il y a ${h} h`;
  const d = Math.floor(h / 24);
  if (d < 7) return `il y a ${d} j`;
  const w = Math.floor(d / 7);
  if (w < 5) return `il y a ${w} sem`;
  return parisDate(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}

function memberSince(iso?: string | null): string | null {
  if (!iso) return null;
  const d = parisDate(iso);
  return `Membre depuis ${d.toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}`;
}

const STATUS_LABELS: Record<string, { label: string; className: string }> = {
  open: { label: "Besoin ouvert", className: "bg-success-soft text-success" },
  in_progress: { label: "En cours", className: "bg-info-soft text-info" },
  completed: { label: "Coup de main terminé", className: "bg-muted text-muted-foreground" },
  cancelled: { label: "Besoin clos", className: "bg-muted text-muted-foreground" },
};

const PUBLISHER_BADGES = [
  { key: "coup_de_main_en_or", label: "Coup de main en or", icon: Star, iconColor: "text-warning", bgColor: "bg-warning-soft", borderColor: "border-warning-border", selectedBg: "bg-warning/15" },
  { key: "super_voisin", label: "Personne en or", icon: Heart, iconColor: "text-success", bgColor: "bg-success-soft", borderColor: "border-success-border", selectedBg: "bg-success-soft/80" },
  { key: "on_remet_ca", label: "On remet ça", icon: RotateCcw, iconColor: "text-info", bgColor: "bg-info-soft", borderColor: "border-info-border", selectedBg: "bg-info-soft/80" },
];

const CANDIDATE_BADGES = [
  { key: "guide_aux_petits_oignons", label: "Guide aux petits oignons", icon: Star, iconColor: "text-warning", bgColor: "bg-warning-soft", borderColor: "border-warning-border", selectedBg: "bg-warning/15" },
  { key: "toujours_joignable", label: "Toujours joignable", icon: MessageSquare, iconColor: "text-success", bgColor: "bg-success-soft", borderColor: "border-success-border", selectedBg: "bg-success-soft/80" },
  { key: "on_reviendra", label: "On reviendra", icon: RotateCcw, iconColor: "text-info", bgColor: "bg-info-soft", borderColor: "border-info-border", selectedBg: "bg-info-soft/80" },
];

/* ── Inline Feedback Form ── */
const InlineFeedbackForm = ({
  missionId, receiverId, receiverName, badges, onSubmitted,
}: {
  missionId: string; receiverId: string; receiverName: string;
  badges: typeof PUBLISHER_BADGES; onSubmitted: () => void;
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [positive, setPositive] = useState<boolean | null>(null);
  const [selectedBadge, setSelectedBadge] = useState<string | null>(null);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!user || positive === null) return;
    setSubmitting(true);
    const { error } = await supabase.from("mission_feedbacks" as any).insert({
      mission_id: missionId, giver_id: user.id, receiver_id: receiverId,
      positive, badge_key: selectedBadge, comment: comment.trim() || null,
    });
    setSubmitting(false);
    if (error) {
      if (error.code === "23505") toast({ title: "Retour deja envoyé" });
      else { toast({ variant: "destructive", title: "Erreur" }); return; }
    } else {
      toast({ title: "Merci pour votre retour !" });
    }
    onSubmitted();
  };

  return (
    <div className="bg-card rounded-card border border-border p-5 space-y-4">
      <p className="text-sm font-medium">Votre avis sur {receiverName}</p>

      {/* Thumbs */}
      <div className="flex gap-3">
        <button onClick={() => setPositive(true)} className={`flex-1 flex flex-col items-center gap-1.5 p-3 rounded-field border-2 transition-all ${positive === true ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"}`}>
          <ThumbsUp className={`h-6 w-6 ${positive === true ? "text-primary" : "text-muted-foreground"}`} />
          <span className="text-xs font-medium">Oui</span>
        </button>
        <button onClick={() => setPositive(false)} className={`flex-1 flex flex-col items-center gap-1.5 p-3 rounded-field border-2 transition-all ${positive === false ? "border-destructive bg-destructive/5" : "border-border hover:border-destructive/30"}`}>
          <ThumbsDown className={`h-6 w-6 ${positive === false ? "text-destructive" : "text-muted-foreground"}`} />
          <span className="text-xs font-medium">Non</span>
        </button>
      </div>

      {/* Badge */}
      <div className="space-y-2">
        <p className="text-xs text-muted-foreground">Attribuer un écusson (optionnel)</p>
        {badges.map((b) => {
          const Icon = b.icon;
          const sel = selectedBadge === b.key;
          return (
            <button key={b.key} onClick={() => setSelectedBadge(sel ? null : b.key)}
              className={`w-full flex items-center gap-3 p-2.5 rounded-field border-2 text-left transition-all ${sel ? `${b.selectedBg} ${b.borderColor}` : `${b.bgColor} border-transparent`}`}>
              <Icon className={`h-4 w-4 ${b.iconColor}`} />
              <span className="text-sm font-medium">{b.label}</span>
              {sel && <CheckCircle2 className="h-4 w-4 text-primary ml-auto" />}
            </button>
          );
        })}
      </div>

      {/* Comment */}
      <div>
        <Textarea placeholder="Un mot (optionnel)" value={comment} onChange={e => setComment(e.target.value.slice(0, 100))} maxLength={100} className="min-h-[50px]" />
        <p className="text-xs text-muted-foreground text-right mt-0.5">{comment.length}/100</p>
      </div>

      <Button onClick={handleSubmit} disabled={positive === null || submitting} className="w-full">
        <Send className="h-4 w-4 mr-2" /> {submitting ? "Envoi..." : "Envoyer mon avis"}
      </Button>
    </div>
  );
};

/* ── Main Page ── */
const SmallMissionDetail = () => {
  const { t: tr } = useTranslation();
  const { id: rawId } = useParams<{ id: string }>();
  // Sanitize: trim whitespace + invisible chars (nbsp \u00A0, zero-width) souvent ajoutés par les partages Facebook/messageries
  const id = rawId?.replace(/[\s\u00A0\u200B-\u200D\uFEFF]+/g, "") || undefined;
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const { user } = useAuth();
  const { hasAccess } = useSubscriptionAccess();
  const { level: accessLevel, profileCompletion, canApplyMissions, identityRecommended } = useAccessLevel();
  const { toast } = useToast();

  // Lot SSR-E (20/12/2026) : lecture du serveur, faite comme un visiteur. La page part de ce
  // résultat (fiche dans le HTML, au lieu de l'écran « Chargement du besoin » en noindex) ; sa
  // propre lecture reprend la main pour un membre connecté ou une navigation dans le site.
  const seed = useNeedVisitorSeed(id);
  const seedSkip = useRef(seed ? seed.id : "");
  const [mission, setMission] = useState<any>(seed?.need ?? null);
  const [author, setAuthor] = useState<any>(seed?.author ?? null);
  const [responses, setResponses] = useState<any[]>([]);
  const [loading, setLoading] = useState(!seed);
  const [loadFailed, setLoadFailed] = useState(false);
  const [canonicalRedirect, setCanonicalRedirect] = useState<string | null>(seed?.canonicalRedirect ?? null);
  const [projetRedirect, setProjetRedirect] = useState<string | null>(seed?.projetRedirect ?? null);
  const [submitting, setSubmitting] = useState(false);
  const [hasResponded, setHasResponded] = useState(false);
  const [closeModalOpen, setCloseModalOpen] = useState(false);
  const [closingNoSelect, setClosingNoSelect] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [processingResponseId, setProcessingResponseId] = useState<string | null>(null);
  const [completing, setCompleting] = useState(false);
  const [responseModalOpen, setResponseModalOpen] = useState(false);
  // Lot E18 : fenêtre « Je peux », geste unique de réponse à un besoin.
  const [canHelpOpen, setCanHelpOpen] = useState(false);
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [editDescOpen, setEditDescOpen] = useState(false);

  // Per-person feedback tracking: receiverId → submitted
  const [feedbackSent, setFeedbackSent] = useState<Record<string, boolean>>({});
  // Received feedbacks
  const [receivedFeedbacks, setReceivedFeedbacks] = useState<any[]>([]);
  const [relatedMissions, setRelatedMissions] = useState<any[]>(seed?.related ?? []);

  // Current user's response
  const myResponse = responses.find(r => r.responder_id === user?.id);

  const loadVersion = useRef(0);
  const load = useCallback(async () => {
    const version = ++loadVersion.current;
    const current = () => version === loadVersion.current;
    const commit = (update: () => void) => { if (current()) update(); };
    // Lot SSR-E : première lecture d'un visiteur déjà faite par le serveur pour cette fiche.
    if (!user && id && seedSkip.current === id) { seedSkip.current = ""; return; }
    seedSkip.current = "";
    try {
    commit(() => setLoading(true)); commit(() => setLoadFailed(false)); commit(() => setMission(null)); commit(() => setProjetRedirect(null)); commit(() => setCanonicalRedirect(null));
    if (!id) { commit(() => setLoading(false)); return; }
    if (id.startsWith("demo-")) { navigate("/petites-missions", { replace: true }); return; }

    // Le paramètre d'URL peut être soit un UUID (legacy), soit un slug lisible.
    const isUuidParam = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
    // Visiteurs anonymes : vue publique (colonnes d'affichage uniquement).
    const query = (supabase as any).from(user ? "small_missions" : "public_small_missions").select("*");
    let result;
    try { result = await (isUuidParam ? query.eq("id", id) : query.eq("slug", id)).maybeSingle(); }
    catch { commit(() => setLoadFailed(true)); commit(() => setLoading(false)); return; }
    if (!current()) return;
    if (result.error) { commit(() => setLoadFailed(true)); commit(() => setLoading(false)); return; }
    const m = result.data;
    if (!m) { commit(() => setLoading(false)); return; }

    // Un projet participatif a sa propre page : l'ancien lien y renvoie,
    // en 301 déclaré aux robots (Prerender) et en remplacement côté navigateur.
    const projetTarget = legacyProjetRedirectTarget(m as any);
    if (projetTarget) {
      commit(() => setProjetRedirect(projetTarget));
      commit(() => setLoading(false));
      return;
    }

    // Rétrocompat : si on est arrivé par UUID et qu'un slug existe, on redirige vers l'URL lisible.
    if (isUuidParam && (m as any).slug) {
      commit(() => setCanonicalRedirect(`/petites-missions/${(m as any).slug}`));
      return;
    }
    commit(() => setMission(m));

    // Parallélisation : tous ces appels sont indépendants une fois la mission chargée.
    // Pour "près de chez vous" on charge un pool large (30) puis on filtre par distance
    // côté client (haversine) pour éviter de proposer Vergons (04) à quelqu'un du 93.
    const [authorRes, relatedRes, respsRes, givenFbRes, recFbRes] = await Promise.all([
      supabase.rpc("get_mission_author_public", { _mission_id: m.id }),
      (supabase as any).from("public_small_missions")
        .select("id, slug, title, description, category, city, postal_code, created_at, duration_estimate, photos, mission_type, exchange_offer, latitude, longitude")
        .eq("status", "open")
        .neq("id", m.id)
        .neq("category", "projet")
        .or(`category.eq.${m.category},city.eq.${m.city}`)
        .order("created_at", { ascending: false })
        .limit(30),
      supabase.from("small_mission_responses")
        .select("*")
        .eq("mission_id", m.id).order("created_at", { ascending: false }),
      user
        ? supabase.from("mission_feedbacks" as any).select("receiver_id").eq("mission_id", m.id).eq("giver_id", user.id)
        : Promise.resolve({ data: [] as any[] }),
      user
        ? supabase.from("mission_feedbacks" as any)
            .select("*")
            .eq("mission_id", m.id).eq("receiver_id", user.id)
        : Promise.resolve({ data: [] as any[] }),
    ]);

    if (!current()) return;
    const authorRow: any = Array.isArray(authorRes.data) ? authorRes.data[0] : authorRes.data;
    // Lot E18 : ligne « ce que je propose volontiers » de l'auteur, lue dans la
    // vue publique des personnes disponibles (repli de « En retour »).
    let authorHelpsWith: string | null = null;
    if (authorRow?.user_id) {
      try {
        const { data: hw } = await (supabase as any).from("public_helpers").select("helps_with").eq("id", authorRow.user_id).maybeSingle();
        authorHelpsWith = (hw as { helps_with?: string | null } | null)?.helps_with ?? null;
      } catch { /* repli : phrase fixe */ }
    }
    if (!current()) return;
    commit(() => setAuthor(authorRow ? { ...authorRow, created_at: authorRow.member_since, helps_with: authorHelpsWith } : null));

    // Filtrage par proximité réelle si on connaît les coords de la mission courante.
    const pool = (relatedRes.data || []) as any[];
    let ranked: any[] = pool;
    if (m.latitude && m.longitude) {
      const meLat = m.latitude as number;
      const meLng = m.longitude as number;
      const withDist = pool
        .map((r) => {
          const d = (r.latitude && r.longitude)
            ? haversineDistance({ lat: meLat, lng: meLng }, { lat: r.latitude, lng: r.longitude })
            : Number.POSITIVE_INFINITY;
          return { ...r, __distance_km: d };
        })
        .sort((a, b) => a.__distance_km - b.__distance_km);
      const near = withDist.filter((r) => r.__distance_km <= NEAR_RADIUS_KM);
      // Une seule annonce proche suffit à titrer « Près de chez vous » : on ne
      // mélange alors pas d'annonces lointaines. Sans aucune annonce proche,
      // la sélection reste affichée sous un intitulé neutre.
      ranked = near.length > 0 ? near : withDist;
    }
    commit(() => setRelatedMissions(ranked.slice(0, 3)));

    // Hydratation RLS-safe des responders et givers via la vue publique.
    const respRows = ((respsRes.data as any[]) ?? []).slice();
    const recFbRows = ((recFbRes.data as any[]) ?? []).slice();
    const hydrateIds = Array.from(new Set([
      ...respRows.map((r: any) => r.responder_id).filter(Boolean),
      ...recFbRows.map((f: any) => f.giver_id).filter(Boolean),
    ])) as string[];
    if (hydrateIds.length > 0) {
      const { data: hProfs } = await supabase
        .from("public_profiles")
        .select("id, first_name, avatar_url, identity_verified, created_at")
        .in("id", hydrateIds);
      const hMap = new Map<string, any>();
      // Lot E19 : identité vérifiée et ancienneté, lues par MissionResponseCard.
      (hProfs ?? []).forEach((p: any) => hMap.set(p.id, {
        first_name: p.first_name,
        avatar_url: p.avatar_url,
        identity_verified: p.identity_verified === true,
        created_at: p.created_at ?? null,
      }));
      respRows.forEach((r: any) => { r.responder = r.responder_id ? hMap.get(r.responder_id) ?? null : null; });
      recFbRows.forEach((f: any) => { f.giver = f.giver_id ? hMap.get(f.giver_id) ?? null : null; });
    }
    commit(() => setResponses(respRows));

    if (user) {
      commit(() => setHasResponded(!!(respRows.some((r: any) => r.responder_id === user.id))));
      const sentMap: Record<string, boolean> = {};
      (givenFbRes.data as any[])?.forEach((f: any) => { sentMap[f.receiver_id] = true; });
      commit(() => setFeedbackSent(sentMap));
      commit(() => setReceivedFeedbacks(recFbRows));
    }

    commit(() => setLoading(false));
    } catch (error) {
      logger.warn("[SmallMissionDetail] load failed", { error: String(error) });
      commit(() => setLoadFailed(true)); commit(() => setLoading(false));
    }
  }, [id, user, navigate]);

  useLayoutEffect(() => { void load(); return () => { loadVersion.current += 1; }; }, [load]);

  // Compteur de vues : 1 fois par mission par session (sessionStorage)
  const missionUuid: string | undefined = mission?.id;
  // Lot E21 : « {N} personnes prévenues » dans la barre basse.
  const notifiedCount = useMissionNotifiedCount(missionUuid);
  const publicResponseCount = useMissionResponseCount(missionUuid);
  useEffect(() => {
    if (!missionUuid) return;
    try {
      const key = `mission_viewed_${missionUuid}`;
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
      // .then() est indispensable : le builder supabase-js v2 est lazy,
      // sans souscription la requête HTTP n'est jamais envoyée.
      void supabase.rpc("increment_small_mission_view" as any, { _mission_id: missionUuid }).then(() => {}, () => {});
    } catch { /* silencieux */ }
  }, [missionUuid]);

  // Événement de vue, parité avec sit_view. Le compteur en base dit combien,
  // l'événement dit d'où et pour qui. Une fois par fiche et par montage.
  const viewTrackedRef = useRef<string | null>(null);
  useEffect(() => {
    if (!missionUuid || !mission) return;
    if (viewTrackedRef.current === missionUuid) return;
    viewTrackedRef.current = missionUuid;
    const source = captureMissionSource(missionUuid);
    void trackEvent("mission_view", {
      source: "/petites-missions/:id",
      metadata: {
        mission_id: missionUuid,
        category: (mission as any).category ?? null,
        mission_type: (mission as any).mission_type ?? "besoin",
        has_photo: Array.isArray((mission as any).photos) && (mission as any).photos.length > 0,
        has_exchange_offer: Boolean(((mission as any).exchange_offer || "").trim()),
        viewer_type: user ? "member" : "anonymous",
        arrival_source: source,
      },
    });
  }, [missionUuid, mission, user]);

  // Realtime : l'auteur voit immédiatement les nouvelles propositions et changements de statut.
  // Lot RT1 : réservé aux membres connectés, un visiteur n'ouvre aucune connexion temps réel.
  useEffect(() => {
    if (!missionUuid || !user) return;
    const channel = supabase
      .channel(`mission-detail-${missionUuid}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "small_mission_responses", filter: `mission_id=eq.${missionUuid}` }, () => { load(); })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [missionUuid, load, user]);

  const MIN_MESSAGE_LEN = MIN_MISSION_MESSAGE_LEN;
  const MAX_MESSAGE_LEN = MAX_MISSION_MESSAGE_LEN;

  // Lot Z2 (C-19) : renvoie true seulement quand la réponse est enregistrée,
  // pour que la mesure ne compte jamais un envoi refusé.
  const handleRespond = async (overrideMessage?: string, exchangeDate: string | null = null): Promise<boolean> => {
    if (!user || !id || submitting) return false;
    setSubmitting(true);
    try {
      const outcome = await respondToMission({
        missionId: missionUuid!,
        userId: user.id,
        message: overrideMessage ?? "",
        exchangeDate,
      });
      switch (outcome.kind) {
        case "empty":
          toast({ variant: "destructive", title: "Message vide", description: "Écrivez un mot avant d'envoyer votre réponse." });
          return false;
        case "too_short":
          toast({ variant: "destructive", title: "Message trop court", description: `Ajoutez au moins ${outcome.min} caractères, ou laissez le mot vide.` });
          return false;
        case "missing":
          throw new Error("Besoin introuvable.");
        case "closed":
          toast({ title: ENTRAIDE_COPY.needClosed, description: "Ce besoin est clos, merci pour votre proposition." });
          return false;
        case "own_mission":
          toast({ title: "Ce besoin est le vôtre", description: "Les réponses des autres membres arrivent ici." });
          return false;
        case "duplicate":
          toast({ title: "Déjà envoyé", description: "Votre « Je peux » est déjà parti pour ce besoin." });
          setHasResponded(true);
          return false;
        case "account_not_active":
          toast({ variant: "destructive", title: "Compte non actif", description: "Contactez le support pour rétablir l'accès à l'entraide." });
          return false;
        case "cap_reached":
          toast({
            variant: "destructive",
            title: "Besoin complet pour l'instant",
            description: "5 personnes ont déjà proposé leur aide. Une place se libérera si l'auteur en décline une.",
          });
          return false;
        case "failed":
          throw new Error(outcome.message);
        default:
          break;
      }

      // Optimistic UI : afficher la nouvelle réponse tout de suite en tête de liste
      const inserted = outcome.inserted;
      if (inserted) {
        // Hydratation RLS-safe du responder pour la ligne insérée.
        const { data: meProf } = await supabase
          .from("public_profiles")
          .select("id, first_name, avatar_url")
          .eq("id", user.id)
          .maybeSingle();
        const insertedRow: any = {
          ...(inserted as any),
          responder: meProf ? { first_name: (meProf as any).first_name, avatar_url: (meProf as any).avatar_url } : null,
        };
        setResponses((prev) => {
          if (prev.some((r) => r.id === insertedRow.id)) return prev;
          return [insertedRow, ...prev];
        });
      }
      setHasResponded(true);
      const originFeed = readMissionSource(missionUuid!);
      void trackEvent("mission_response_source", {
        metadata: {
          mission_id: missionUuid,
          source: originFeed.source,
          utm_campaign: originFeed.utm_campaign,
          path: "composer",
        },
      });
      toast({ title: "C'est envoyé", description: `${author?.first_name || "La personne qui demande"} est prévenue et vous répond dans la messagerie.` });
      return true;

      // Note : le fan-out (notif in-app + email) est déclenché côté serveur
      // par le trigger `notify_new_mission_response` sur l'insertion de la
      // réponse. On ne dépend plus du client pour ce chemin critique.
    } catch (err: any) {
      logger.error("[handleRespond]", { err: String(err) });
      toast({ variant: "destructive", title: "Erreur", description: err?.message || "Impossible d'envoyer votre réponse." });
    } finally {
      setSubmitting(false);
    }
    return false;
  };


  // Ouvre la conversation liée à la réponse, en la créant si besoin.
  const openResponseConversation = async (r: { id: string; conversation_id?: string | null } | null | undefined) => {
    if (!r) { navigate("/messages"); return; }
    let convId = r.conversation_id ?? null;
    if (!convId) {
      const { data, error } = await supabase.rpc("open_mission_response_conversation", { p_response_id: r.id });
      if (error || !data) {
        // Lot E23 : un échec se dit, la personne reste sur la fiche.
        toast({ variant: "destructive", title: "Conversation indisponible", description: "Réessayez dans un instant." });
        return;
      }
      convId = data as string;
    }
    navigate(`/messages/${convId}`);
  };

  const handleAcceptResponse = async (responseId: string, mode: "keep" | "decline_others" = "decline_others") => {
    if (processingResponseId) return;
    const resp = responses.find(r => r.id === responseId);
    if (!resp) return;
    setProcessingResponseId(responseId);
    try {
      const pendingOthers = responses.filter(r => r.id !== responseId && r.status === "pending");
      trackEvent("mission_accept_response_cascade_choice", {
        metadata: { mode, pending_count: pendingOthers.length },
      });

      // RPC atomique : accept + in_progress + cascade decline + conversation + message système.
      const { data, error } = await supabase.rpc("accept_mission_response", {
        p_response_id: responseId,
        p_decline_others: mode === "decline_others",
      });
      if (error) throw error;

      const result = (data ?? {}) as any;
      const convId: string | null = result.conversation_id ?? null;
      const declinedIds: string[] = Array.isArray(result.declined_responder_ids)
        ? result.declined_responder_ids
        : [];

      // UI optimiste alignée sur le résultat serveur.
      setMission((prev: any) => (prev?.status === "open" ? { ...prev, status: "in_progress" } : prev));
      setResponses((prev) => prev.map((r) => {
        if (r.id === responseId) return { ...r, status: "accepted" };
        if (mode === "decline_others" && r.status === "pending" && r.id !== responseId) {
          return { ...r, status: "declined" };
        }
        return r;
      }));

      // Lot ENT-MSG1 : le fil existe depuis le « Je peux » et porte déjà le
      // message de la personne choisie ; accept_mission_response y écrit une
      // ligne neutre. Aucun message n'est écrit au nom de l'auteur.

      // Notifications (idempotence côté fonction edge par event_type + target).
      supabase.functions.invoke("notify-mission-event", {
        body: {
          event_type: "mission_accepted",
          mission_id: missionUuid!,
          actor_id: user!.id,
          target_ids: [resp.responder_id],
          metadata: { conversation_id: convId },
        },
      }).catch(() => {});
      if (declinedIds.length > 0) {
        supabase.functions.invoke("notify-mission-event", {
          body: {
            event_type: "mission_declined",
            mission_id: missionUuid!,
            actor_id: user!.id,
            target_ids: declinedIds,
          },
        }).catch(() => {});
      }

      toast({ title: resp.responder?.first_name ? `Vous avez choisi ${resp.responder.first_name}` : "C'est noté, la conversation est ouverte" });
    } catch (err: any) {
      logger.error("[handleAcceptResponse]", { err: String(err) });
      toast({ variant: "destructive", title: "Erreur", description: err?.message || "Le choix n'a pas été enregistré, réessayez dans un instant." });
      setResponses(prev => prev.map(r => r.id === responseId ? { ...r, status: "pending" } : r));
    } finally {
      setProcessingResponseId(null);
    }
  };

  const handleDeclineResponse = async (responseId: string) => {
    if (processingResponseId) return;
    const resp = responses.find(r => r.id === responseId);
    if (!resp) return;
    setProcessingResponseId(responseId);
    try {
      const { error } = await supabase
        .from("small_mission_responses").update({ status: "declined" as any }).eq("id", responseId);
      if (error) throw error;
      setResponses(prev => prev.map(r => r.id === responseId ? { ...r, status: "declined" } : r));

      supabase.functions.invoke("notify-mission-event", {
        body: {
          event_type: "mission_declined",
          mission_id: missionUuid!,
          actor_id: user!.id,
          target_ids: [resp.responder_id],
        },
      }).catch(() => {});
    } catch (err: any) {
      logger.error("[handleDeclineResponse]", { err: String(err) });
      toast({ variant: "destructive", title: "Erreur", description: err?.message || "Impossible de décliner." });
    } finally {
      setProcessingResponseId(null);
    }
  };

  // Lot Y1 (P4-03) : un besoin ouvert ou en cours que l'auteur retire est
  // clos (cancelled, close_reason author_withdrew), jamais effacé : les
  // personnes déjà prévenues gardent un lien qui mène à une page lisible, et
  // les propositions en attente sont refusées avec une notification
  // (trg_close_pending_responses_on_mission_close). Un besoin déjà clos ou
  // terminé reste supprimable ; ses notifications non lues partent avec lui
  // (trg_purge_unread_notifications_of_deleted_mission).
  const handleDeleteMission = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      const stillLive = mission.status === "open" || mission.status === "in_progress";
      const { error } = stillLive
        ? await supabase
            .from("small_missions")
            .update({ status: "cancelled" as any, close_reason: "author_withdrew", closed_at: new Date().toISOString() } as any)
            .eq("id", mission.id)
        : await supabase.from("small_missions").delete().eq("id", mission.id);
      if (error) throw error;
      setDeleteModalOpen(false);
      toast({ title: "Publication retirée", description: "Votre besoin est retiré de la page Entraide." });
      navigate("/petites-missions");
    } catch (err: any) {
      logger.error("[handleDeleteMission]", { err: String(err) });
      toast({
        variant: "destructive",
        title: "Suppression impossible",
        description: err?.message || "Réessayez dans un instant.",
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleCloseNoSelect = async () => {
    if (closingNoSelect) return;
    setClosingNoSelect(true);
    try {
      const pending = responses.filter(r => r.status === "pending");
      // Lot Z2 (C-15) : erreurs lues, date et motif de clôture posés.
      const closed = await closeMissionWithoutSelection(supabase, {
        missionId: mission.id,
        pendingResponseIds: pending.map(r => r.id),
      });
      if (closed.ok === false) throw new Error(closed.message);
      if (pending.length > 0) {
        // Fan-out serveur
        supabase.functions.invoke("notify-mission-event", {
          body: {
            event_type: "mission_cancelled",
            mission_id: missionUuid!,
            actor_id: user!.id,
            target_ids: pending.map(r => r.responder_id),
          },
        }).catch(() => {});
      }
      setMission((prev: any) => ({ ...prev, status: "cancelled", close_reason: AUTHOR_CLOSE_NO_SELECT_REASON }));
      setResponses(prev => prev.map(r => r.status === "pending" ? { ...r, status: "declined" } : r));
      setCloseModalOpen(false);
      toast({ title: ENTRAIDE_COPY.needClosed });
    } catch (err: any) {
      logger.error("[handleCloseNoSelect]", { err: String(err) });
      toast({ variant: "destructive", title: "Erreur", description: err?.message || "Impossible de clôturer." });
    } finally {
      setClosingNoSelect(false);
    }
  };

  const handleMarkCompleted = async () => {
    if (completing) return;
    setCompleting(true);
    try {
      // Lot E2a : fin d'un coup de main par mark_mission_done (rencontre
      // confirmée quand une personne est retenue : compteur et avis).
      const { data: done, error } = await (supabase as any).rpc("mark_mission_done", { p_mission_id: mission.id });
      if (error) throw error;
      if (!done?.ok) throw new Error(done?.reason || "mark_done_failed");
      setMission((prev: any) => ({ ...prev, status: "completed", close_reason: done.counted ? "meetup_confirmed" : "completed_by_author" }));
      if (done.already) return;
      // Batch notifications to accepted responders (compute inline to avoid forward-ref)
      const accepted = responses.filter(r => r.status === "accepted");
      if (accepted.length > 0) {
        supabase.functions.invoke("notify-mission-event", {
          body: {
            event_type: "mission_completed",
            mission_id: missionUuid!,
            actor_id: user!.id,
            target_ids: accepted.map(r => r.responder_id),
          },
        }).catch(() => {});
      }
      toast({ title: "Merci, le coup de main est noté" });
    } catch (err: any) {
      logger.error("[handleMarkCompleted]", { err: String(err) });
      toast({ variant: "destructive", title: "Erreur", description: err?.message || "Réessayez dans un instant." });
    } finally {
      setCompleting(false);
    }
  };

  // Valeurs dérivées (calculées à chaque render, pas de mémoïsation prématurée).
  const hasPublishedFlag = searchParams.get("published") === "1";
  // Lot E18 : jeton « Je peux » de l'email aux aidants (?t=), lu par la fiche
  // pour activer « Je peux » sans connexion (page /entraide/je-peux).
  const rawToken = searchParams.get("t");
  const actionToken = rawToken && /^[a-f0-9]{20,200}$/i.test(rawToken) ? rawToken : null;
  const hasInvitedFlag = searchParams.get("invited") === "1";
  const isAuthor = isAuthorOf(user?.id, mission);
  const showPublishedBanner = Boolean(user?.id) && isAuthor && hasPublishedFlag;
  const showInvitedBanner =
    Boolean(user?.id) &&
    !isAuthor &&
    hasInvitedFlag &&
    mission?.status === "open" &&
    !responses.some((r) => r.responder_id === user?.id);

  // useEffect placé AVANT les early returns pour respecter les règles des Hooks
  // (sinon l'ordre des hooks change entre loading=true et loading=false).
  useEffect(() => {
    if (!loading && mission && hasPublishedFlag && !isAuthor) {
      logger.warn("mission_published_banner.unauthorized_attempt", {
        missionId: mission.id,
        viewerId: user?.id ?? null,
        authorId: mission.user_id,
        anonymous: !user?.id,
        path: typeof window !== "undefined" ? window.location.pathname : null,
      });
    }
  }, [loading, mission, hasPublishedFlag, isAuthor, user?.id]);

  const handleClosePublishedBanner = () => {
    setSearchParams({}, { replace: true });
  };

  if (loadFailed) return <PublicLoadError />;
  if (canonicalRedirect) return <LegacyProjetRedirect target={`${canonicalRedirect}${typeof window === "undefined" ? "" : `${window.location.search}${window.location.hash}`}`} title="Besoin déplacé" description="Ce besoin est à son adresse actuelle." />;

  if (projetRedirect) {
    return <LegacyProjetRedirect target={projetRedirect} />;
  }

  if (loading) {
    return (
      <>
        {!user && <PublicHeader />}
        <PageMeta title="Chargement du besoin" description="Chargement d'un besoin d'entraide Guardiens." noindex noCanonical ready={false} />
        <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10 animate-pulse">
          <div className="h-4 w-48 bg-muted rounded mb-6" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-8 space-y-6">
              <div className="h-64 md:h-80 bg-muted rounded-card" />
              <div className="h-8 w-3/4 bg-muted rounded" />
              <div className="h-4 w-1/2 bg-muted rounded" />
              <div className="space-y-2">
                <div className="h-4 w-full bg-muted rounded" />
                <div className="h-4 w-full bg-muted rounded" />
                <div className="h-4 w-2/3 bg-muted rounded" />
              </div>
            </div>
            <div className="lg:col-span-4 space-y-6">
              <div className="h-72 bg-muted rounded-card" />
              <div className="h-48 bg-muted rounded-card" />
            </div>
          </div>
        </div>
        {!user && <PublicFooter />}
      </>
    );
  }
  if (!mission) return (
    <>
      {!user && <PublicHeader />}
      <PageMeta title="Besoin retiré" description="Ce besoin d'entraide a été retiré par son auteur." noindex noCanonical statusCode={404} />
      <div className="p-6 md:p-10 max-w-3xl mx-auto min-h-[40vh]">
        <h1 className="font-heading text-2xl font-bold mb-2">{tr("mission_detail.not_found_title")}</h1>
        <p className="text-muted-foreground mb-4">{tr("mission_detail.not_found_body")}</p>
        <Link to="/petites-missions"><Button>{tr("mission_detail.see_open")}</Button></Link>
      </div>
      {!user && <PublicFooter />}
    </>
  );

  const catMeta = CATEGORY_META[mission.category] || CATEGORY_META.animals;
  const CatIcon = catMeta.icon;
  const statusMeta = STATUS_LABELS[mission.status] || STATUS_LABELS.open;
  const acceptedResponses = responses.filter(r => r.status === "accepted");
  const pendingResponses = responses.filter(r => r.status === "pending");
  // Plafond serveur de 5 propositions en attente. Il doit se voir sur TOUS les
  // appels à l'action, sinon la personne rédige puis reçoit une erreur serveur.
  const responsesCapReached = pendingResponses.length >= 5;
  const responsesCapMessage =
    "5 personnes ont déjà dit « Je peux ». Une place se libère si l'auteur en remercie une.";
  // Une OFFRE (disponibilité) n'a pas d'échéance : pas de bannière "date dépassée".
  const isOfferMission = (mission as any).mission_type === "offre";
  // Lot X2 : la fin de période prime sur la date souhaitée (même règle que la
  // page Entraide et la clôture automatique), le jour même reste valable.
  const missionRefDate = missionReferenceDate(mission);
  const isDatePassed = !isOfferMission && isMissionDatePassed(mission);
  const shouldNoindex = !isIndexableEntraideMission(mission);

  const handleSharePublishedLink = async () => {
    const cleanUrl = window.location.href.split("?")[0];
    if (typeof navigator !== "undefined" && (navigator as any).share) {
      try {
        await (navigator as any).share({ title: mission.title, url: cleanUrl });
        return;
      } catch { /* annulé → fallback presse-papier */ }
    }
    try {
      await navigator.clipboard.writeText(cleanUrl);
      toast({ title: "Lien copié.", description: "Vous pouvez le partager où vous voulez." });
    } catch {
      toast({ title: "Copie impossible.", description: "Sélectionnez l'URL manuellement.", variant: "destructive" });
    }
  };

  // ─── Vue publique (non connecté) : layout éditorial dédié ───
  if (!user) {
    return (
      <>
        <PublicHeader />
        <PublicMissionView
          mission={mission}
          author={author}
          catMeta={{ label: catMeta.label }}
          durationLabel={mission.duration_estimate ? (DURATION_LABELS[mission.duration_estimate] || mission.duration_estimate) : null}
          relatedMissions={relatedMissions}
          relatedNear={relatedMissions.some(
            (rm: any) => typeof rm.__distance_km === "number" && rm.__distance_km <= NEAR_RADIUS_KM,
          )}
          titlecaseCity={titlecaseCity}
          timeAgoFr={timeAgoFr}
          memberSinceLong={memberSince}
          onShare={handleSharePublishedLink}
          viewCount={(mission as any).view_count ?? 0}
          responsesCount={visibleResponseCount(responses.length, publicResponseCount)}
          noindex={shouldNoindex}
          canHelpToken={actionToken}
          helpsWith={author?.helps_with ?? null}
          notifiedCount={notifiedCount}
        />
        <PublicFooter />
      </>
    );
  }

  const heroImage = mission.photos?.[0] || null;
  const extraPhotos = (mission.photos || []).slice(1);
  const cityLabel = titlecaseCity(mission.city) || "France";
  const displayTitle = sanitizeUserTitle(mission.title) || mission.title;
  const durationLabel = mission.duration_estimate ? (DURATION_LABELS[mission.duration_estimate] || mission.duration_estimate) : null;

  /** Lot E18 : ouvre la fenêtre « Je peux » (geste unique, mesure mission_can_help). */
  const openCanHelp = (source: "page" | "sticky") => {
    try {
      // Même événement que l'ancienne fenêtre de réponse (n° 41), continuité de la mesure.
      trackEvent("mission_response_modal_opened", { metadata: { mission_id: mission.id, mission_type: "besoin", source } });
    } catch { /* mesure non bloquante */ }
    setCanHelpOpen(true);
  };
  /** Ancienne offre d'aide (mission_type offre) : fenêtre de message libre. */
  const openOfferModal = () => {
    setResponseModalOpen(true);
    trackEvent("mission_response_modal_opened", { metadata: { mission_id: mission.id, mission_type: "offre" } });
  };
  const exchangeLine = resolveExchangeLine({
    exchangeOffer: mission.exchange_offer,
    helpsWith: author?.helps_with ?? null,
    firstName: author?.first_name ?? null,
  });

  /* ── Sidebar contextuelle ─────────────────────────────────────────── */
  const renderSidebarCard = () => {
    // Author : récap propositions
    if (isAuthor) {
      return (
        <div className="bg-card p-5 rounded-card shadow-sm border border-border space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Votre besoin</p>
            <span className={`inline-flex items-center gap-2 text-sm font-medium ${mission.status === "open" ? "text-success" : "text-muted-foreground"}`}>
              <span className={`w-2 h-2 rounded-full ${mission.status === "open" ? "bg-success" : "bg-muted-foreground/50"}`} />
              {statusMeta.label}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="bg-muted/50 rounded-card p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Réponses</p>
              <p className="font-heading text-3xl font-bold text-foreground leading-none">{responses.length}</p>
            </div>
            <div className="bg-muted/50 rounded-card p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">En attente</p>
              <p className="font-heading text-3xl font-bold text-foreground leading-none">{pendingResponses.length}</p>
            </div>
          </div>
          {(mission.status === "open" || mission.status === "in_progress") && responses.length > 0 && (
            <a href="#reponses" className="block">
              <Button className="w-full rounded-full" size="lg">Voir les réponses</Button>
            </a>
          )}
          {mission.status === "in_progress" && (
            <Button onClick={handleMarkCompleted} disabled={completing} variant="outline" className="w-full rounded-full gap-2">
              <CheckCircle2 className="h-4 w-4" /> {completing ? "Validation…" : "Le coup de main a eu lieu"}
            </Button>
          )}
          {(mission.status === "open" || mission.status === "in_progress") && (
            <Button onClick={() => setEditDescOpen(true)} variant="outline" className="w-full rounded-full">
              Modifier la description
            </Button>
          )}
          {mission.status === "open" && (
            <button onClick={() => setCloseModalOpen(true)} className="text-xs text-muted-foreground hover:text-destructive w-full text-center transition-colors">
              Clore ce besoin
            </button>
          )}
          <button
            onClick={() => setDeleteModalOpen(true)}
            className="text-xs text-muted-foreground hover:text-destructive w-full text-center transition-colors"
          >
            Retirer cette publication
          </button>
        </div>
      );
    }

    // Candidat avec réponse existante
    if (myResponse) {
      if (myResponse.status === "accepted" && mission.status === "in_progress") {
        return (
          <div className="bg-card p-5 rounded-card shadow-sm border border-success-border space-y-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-success" />
              <p className="font-heading text-lg font-semibold text-success">C'est vous qui aidez</p>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {author?.first_name || "L'auteur"} vous a choisi(e). Organisez la suite dans la messagerie.
            </p>
            <Button onClick={() => void openResponseConversation(myResponse)} className="w-full rounded-full gap-2" size="lg">
              <MessageSquare className="h-4 w-4" /> Aller à la messagerie
            </Button>
            {/* Lot REC3 : le membre retenu libère sa place, le besoin se rouvre. */}
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <button
                  type="button"
                  className="min-h-[44px] w-full text-sm font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground"
                  data-testid="release-my-place"
                >
                  Un empêchement ? Je libère ma place
                </button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Libérer votre place ?</AlertDialogTitle>
                  <AlertDialogDescription>
                    {author?.first_name || "L'auteur"} est prévenu(e) tout de suite et son besoin s'ouvre de nouveau
                    aux membres proches.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Je reste</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    onClick={async () => {
                      const { data, error } = await (supabase.rpc as any)("withdraw_my_accepted_response", { p_mission_id: mission.id });
                      if (error) {
                        toast({ variant: "destructive", title: "Votre place reste réservée", description: "Le changement a échoué. Réessayez dans un instant." });
                        return;
                      }
                      const nextResponse = "withdrawn"; const nextNeed = "open";
                      setResponses((prev) => prev.map((r) => (r.id === myResponse.id ? { ...r, status: nextResponse } : r)));
                      if ((data as { reopened?: boolean } | null)?.reopened) setMission({ ...mission, status: nextNeed });
                      void trackEvent("mission_response_withdrawn", { metadata: { mission_id: mission.id, response_id: myResponse.id, was_accepted: true } });
                      toast({ title: "Votre place est libérée", description: `${author?.first_name || "L'auteur"} est prévenu(e).` });
                    }}
                  >
                    Je libère ma place
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        );
      }
      if (myResponse.status === "pending") {
        return (
          <div className="bg-card p-5 rounded-card shadow-sm border border-border space-y-3">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-info" />
              <p className="font-heading text-lg font-semibold">Votre « Je peux » est parti</p>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed" data-testid="my-response-pending-text">
              {pendingResponseText(author?.first_name)}
            </p>
            {/* Lot NOTIF1 : la réponse arrive aussi sur ce téléphone. */}
            <PushMomentOffer moment="help_offered" />
            {myResponse.exchange_date && (
              <p className="text-sm text-foreground">Vous avez proposé le {format(parseISO(myResponse.exchange_date), "EEEE d MMMM", { locale: fr })}.</p>
            )}
            <p className="text-xs text-muted-foreground">Envoyée {timeAgoFr(myResponse.created_at)}.</p>
            {/* Lot ENT-MSG1 : le « Je peux » a ouvert le fil avec l'auteur. */}
            <Button
              onClick={() => void openResponseConversation(myResponse)}
              className="w-full rounded-full gap-2 min-h-11"
              data-testid="my-response-open-conversation"
            >
              <MessageSquare className="h-4 w-4" aria-hidden="true" /> {openConversationLabel(author?.first_name)}
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="sm" className="w-full rounded-full">
                  Retirer ma réponse
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Retirer votre réponse ?</AlertDialogTitle>
                  <AlertDialogDescription>
                    {author?.first_name || "L'auteur"} en sera informé(e). Tant que le besoin est
                    ouvert, vous pourrez proposer à nouveau votre aide depuis la page Entraide.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    onClick={async () => {
                      const { error } = await supabase
                        .from("small_mission_responses")
                        .update({ status: "withdrawn" as any })
                        .eq("id", myResponse.id);
                      if (error) {
                        toast({ variant: "destructive", title: "Erreur", description: error.message });
                        return;
                      }
                      // On garde hasResponded=true : la ligne reste en BDD (status=withdrawn), la réponse peut être réactivée depuis la page Entraide tant que le besoin est ouvert.
                      setResponses(prev => prev.map(r =>
                        r.id === myResponse.id ? { ...r, status: "withdrawn" } : r,
                      ));
                      trackEvent("mission_response_withdrawn", {
                        metadata: { mission_id: missionUuid!, response_id: myResponse.id },
                      });
                      // Fan-out serveur (notif + email auteur)
                      supabase.functions.invoke("notify-mission-event", {
                        body: {
                          event_type: "mission_response_withdrawn",
                          mission_id: missionUuid!,
                          actor_id: user!.id,
                          target_ids: [mission.user_id],
                        },
                      }).catch(() => {});
                      toast({ title: "Réponse retirée" });
                    }}
                  >
                    Retirer définitivement
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        );
      }
      // Lot E17 : un besoin clos sans choix (decline_reason « mission_closed »,
      // posé par la clôture) se distingue d'une autre personne choisie.
      if (myResponse.status === "declined" && isClosureDecline(myResponse)) {
        return (
          <div className="bg-card p-5 rounded-card shadow-sm border border-border space-y-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              <p className="font-heading text-lg font-semibold text-foreground">{CLOSURE_DECLINE_TITLE}</p>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{CLOSURE_DECLINE_TEXT}</p>
            <Link to="/petites-missions" className="block">
              <Button variant="outline" className="w-full rounded-full">Voir d'autres coups de main</Button>
            </Link>
          </div>
        );
      }
      if (myResponse.status === "declined") {
        return (
          <div className="bg-card p-5 rounded-card shadow-sm border border-border space-y-3">
            <div className="flex items-center gap-2">
              <XCircle className="h-5 w-5 text-muted-foreground" />
              <p className="font-heading text-lg font-semibold text-muted-foreground">Non retenu(e)</p>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Quelqu'un d'autre a été choisi cette fois. Merci d'avoir osé proposer.
            </p>
            <Link to="/petites-missions" className="block">
              <Button variant="outline" className="w-full rounded-full">Voir d'autres coups de main</Button>
            </Link>
          </div>
        );
      }
      if (myResponse.status === "withdrawn") {
        return (
          <div className="bg-card p-5 rounded-card shadow-sm border border-border space-y-3">
            <p className="font-heading text-lg font-semibold text-muted-foreground">Réponse retirée</p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Vous avez retiré votre proposition sur ce besoin.
            </p>
            <Link to="/petites-missions" className="block">
              <Button variant="outline" className="w-full rounded-full">Voir d'autres coups de main</Button>
            </Link>
          </div>
        );
      }
      return null;
    }

    // Visiteur connecté, gate (profil incomplet). Lot E18 : arrivé par
    // l'email aux aidants avec son jeton, il répond comme depuis l'email.
    if (mission.status === "open" && accessLevel === 1) {
      return (
        <div className="bg-card p-5 rounded-card shadow-sm border border-border space-y-4">
          {actionToken && (mission as any).mission_type !== "offre" && (
            <Link to={`/entraide/je-peux?t=${actionToken}`} className="block">
              <Button className="w-full rounded-full font-bold text-base" size="lg">{ENTRAIDE_COPY.canHelp}</Button>
            </Link>
          )}
          <AccessGateBanner level={accessLevel} profileCompletion={profileCompletion} context="mission" />
        </div>
      );
    }

    // Visiteur connecté qui peut répondre : un seul geste, « Je peux », qui
    // ouvre la fenêtre (lot E18, n° 39 et 40 du registre).
    if (mission.status === "open" && canApplyMissions) {
      const isOffer = (mission as any).mission_type === "offre";
      const authorName = author?.first_name || "l'auteur du besoin";
      return (
        <div className="bg-card p-5 rounded-card shadow-sm border border-border space-y-4">
          <div>
            <p className="font-heading text-lg font-bold text-foreground leading-snug">
              {isOffer ? "Solliciter cette aide" : `Un coup de main pour ${author?.first_name || "ce besoin"} ?`}
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed mt-1">
              Votre réponse arrive chez {authorName} seul(e). Vous vous organisez ensemble dans la messagerie, et la rencontre reste libre.
            </p>
          </div>
          {responsesCapReached ? (
            <div className="rounded-card border border-warning/40 bg-warning-soft/40 p-4 text-sm text-foreground/85">
              <p className="font-medium">Besoin complet pour l'instant.</p>
              <p className="mt-1 text-muted-foreground">{responsesCapMessage}</p>
            </div>
          ) : (
            <Button
              className="hidden lg:inline-flex w-full rounded-full font-bold text-base"
              size="lg"
              disabled={submitting}
              onClick={() => (isOffer ? openOfferModal() : openCanHelp("page"))}
            >
              {isOffer ? "Solliciter cette aide" : ENTRAIDE_COPY.canHelp}
            </Button>
          )}
          <p className="text-sm text-muted-foreground">
            Vous pouvez retirer votre réponse tant que {authorName} n'a pas choisi.
          </p>
        </div>
      );
    }

    // Mission fermée / autres cas, état neutre
    return (
      <div className="bg-card p-5 rounded-card shadow-sm border border-border space-y-3">
        <p className="font-heading text-lg font-semibold">{statusMeta.label}</p>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {mission.status === "in_progress" && "Ce coup de main est en cours d'organisation."}
          {mission.status === "completed" && "Le coup de main a eu lieu. Merci à celles et ceux qui ont aidé."}
          {mission.status === "cancelled" && "Ce besoin est clos, merci à celles et ceux qui ont proposé leur aide."}
        </p>
        <Link to="/petites-missions" className="block">
          <Button variant="outline" className="w-full rounded-full">Voir d'autres coups de main</Button>
        </Link>
      </div>
    );
  };

  return (
    <AppLayout>
    <div className="text-foreground">
      <PageMeta
        title={buildMissionTitle(displayTitle, mission.city)}
        description={(() => {
          const raw = mission.description?.trim();
          if (raw && raw.length >= 60) return raw.slice(0, 155);
          const parts = [
            `${catMeta.label} à ${cityLabel}`,
            exchangeLine.kind !== "fixed" ? `En retour : ${exchangeLine.text}` : null,
            "Coup de main entre particuliers : un service contre un service, 0 €.",
          ].filter(Boolean);
          return parts.join(". ").slice(0, 155);
        })()}
        image={mission.photos?.[0] || buildOgImageUrl({ title: displayTitle, subtitle: `Coup de main à ${cityLabel}`, kind: "mission" })}
        type="article"
        publishedAt={mission.created_at}
        noindex={shouldNoindex}
      />
      <Head>
        {/* Balisage non marchand : ni Service, ni Offer, ni prix, ni provider.
            Un coup de main s'échange contre un service, jamais contre de l'argent. */}
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: displayTitle,
          description: mission.description?.slice(0, 300),
          inLanguage: "fr-FR",
          about: { "@type": "Thing", name: catMeta.label },
          contentLocation: { "@type": "Place", name: cityLabel },
          datePublished: mission.created_at,
        })}</script>
      </Head>

      <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 md:py-8">
        {/* Breadcrumb */}
        <div className="mb-6">
          <PageBreadcrumb items={[{ label: "Entraide", href: "/petites-missions" }, { label: displayTitle }]} />
        </div>

        {/* Banner publication */}
        {showPublishedBanner && (
          <div className="mb-6">
            <MissionPublishedBanner
              missionTitle={mission.title}
              isAuthor={isAuthor}
              published
              onClose={handleClosePublishedBanner}
              onToast={(t) => toast(t)}
              waveAudience={typeof (location.state as { waveAudience?: unknown } | null)?.waveAudience === "number" ? (location.state as { waveAudience: number }).waveAudience : null}
            />
          </div>
        )}

        {/* Bannière d'invitation côté gardien */}
        {showInvitedBanner && (
          <div className="mb-6 bg-info-soft border border-info-border rounded-card p-4 flex items-start gap-3">
            <Sparkles className="h-5 w-5 text-info shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-medium text-info">{author?.first_name ? `${author.first_name} vous invite à donner un coup de main` : "Vous êtes invité(e) à donner un coup de main"}</p>
              <p className="text-sm text-info/80 mt-1">
                Lisez le besoin, puis dites « Je peux » si le moment vous va.
              </p>
            </div>
          </div>
        )}

        {/* Bloc d'invitation directe pour l'auteur, tant que le besoin est ouvert
            et sans proposition vivante (lot Z2, C-18). */}
        {showMissionInviteBlock({ isAuthor, status: mission.status, responses }) && (
          <MatchedHelpersInviteBlock
            missionId={mission.id}
            missionCategory={mission.category}
            ownerId={mission.user_id}
            ownerLat={mission.latitude}
            ownerLng={mission.longitude}
          />
        )}

        {/* Banners statut */}
        {mission.status === "in_progress" && acceptedResponses.length > 0 && (
          <div className="bg-success-soft border border-success-border rounded-card p-4 mb-6 flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-success shrink-0" />
            <p className="text-sm font-medium text-success">
              Coup de main organisé avec {acceptedResponses.map(r => r.responder?.first_name).filter(Boolean).join(", ")}
            </p>
          </div>
        )}
        {mission.status === "completed" && (
          <div className="bg-muted border border-border rounded-card p-4 mb-6 flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-muted-foreground" />
            <p className="text-sm font-medium text-muted-foreground">Le coup de main a eu lieu</p>
          </div>
        )}
        {mission.status === "cancelled" && (
          <div className="bg-muted border border-border rounded-card p-4 mb-6 flex items-center gap-2">
            <XCircle className="h-5 w-5 text-muted-foreground" />
            <p className="text-sm font-medium text-muted-foreground">{ENTRAIDE_COPY.needClosed}</p>
          </div>
        )}

        {/* Bannière "date dépassée" (Chantier 8 EntraideHub Pass 1) */}
        {isDatePassed && (mission.status === "open" || mission.status === "in_progress") && missionRefDate && (
          <ExpiredMissionBanner
            missionId={mission.id}
            refDate={missionRefDate}
            isAuthor={isAuthor}
            onReschedule={() => setRescheduleOpen(true)}
          />
        )}
        {isAuthor && (
          <EditMissionDescriptionDialog
            open={editDescOpen}
            onOpenChange={setEditDescOpen}
            mission={mission}
            onSaved={(patch) => setMission((prev: any) => (prev ? { ...prev, ...patch } : prev))}
          />
        )}
        {isAuthor && (
          <RescheduleMissionDialog
            open={rescheduleOpen}
            onOpenChange={setRescheduleOpen}
            mission={mission}
            onSaved={(patch) => setMission((prev: any) => (prev ? { ...prev, ...patch } : prev))}
          />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 lg:gap-10 items-start">
          {/* ── COLONNE PRINCIPALE ── */}
          <article className="lg:col-span-8 min-w-0">
            <header className="mb-6 md:mb-8">
              {/* Chip "Connecté" : ancre visuelle d'identité (utile surtout sur
                  mobile où la Sidebar est masquée). */}
              {user && (
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 mb-4 pl-1 pr-3 py-1 rounded-full bg-success-soft border border-success-border hover:opacity-90 transition-opacity max-w-full"
                  aria-label="Retour à votre espace"
                >
                  {(user as any).avatarUrl ? (
                    <img
                      src={avatarImageUrl((user as any).avatarUrl, 24)}
                      alt=""
                      className="w-6 h-6 rounded-full object-cover shrink-0"
                    />
                  ) : (
                    <span className="w-6 h-6 rounded-full bg-success text-success-foreground flex items-center justify-center text-[10px] font-bold shrink-0">
                      {((user as any).firstName || "?").charAt(0).toUpperCase()}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-success min-w-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-success shrink-0" />
                    <span className="truncate">
                      Connecté{(user as any).firstName ? ` · ${(user as any).firstName}` : ""}
                    </span>
                  </span>
                </Link>
              )}
              {/* Lot E21 : eyebrow de la charte à la place de la pastille catégorie. */}
              <div className="flex items-center gap-2 mb-3 md:mb-4 flex-wrap">
                <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-terra" data-testid="need-eyebrow">
                  <span className="inline-block h-px w-5 bg-terra" aria-hidden />
                  Coup de main · {cityLabel}
                </p>
                {mission.status !== "open" && (
                  <span className={`px-2.5 py-1 rounded-field text-sm font-semibold ${statusMeta.className}`}>
                    {statusMeta.label}
                  </span>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSharePublishedLink}
                  className="gap-1.5 rounded-full ml-auto h-8 px-3"
                  aria-label="Partager ce besoin"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Partager</span>
                </Button>
              </div>
              <h1 className={`font-heading ${needTitleSizeClass(displayTitle)} leading-[1.2] font-bold mb-3 text-foreground break-words [text-wrap:balance]`}>
                {displayTitle}
              </h1>
              {isMissionSitMode(mission.sit_mode) && (
                <p className="mb-3 inline-flex items-center rounded-full border border-border bg-muted/40 px-3 py-1 text-xs sm:text-sm text-foreground">
                  {sitModeLine(mission.sit_mode, author?.first_name)}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 min-w-0">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{cityLabel}{mission.postal_code ? ` (${mission.postal_code.slice(0, 2)})` : ""}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 shrink-0" />
                  Publié {timeAgoFr(mission.created_at)}
                </span>
                {durationLabel && (
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 shrink-0" />
                    {durationLabel}
                  </span>
                )}
                {responses.length > 0 && (
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 shrink-0" />
                    {responses.length} réponse{responses.length > 1 ? "s" : ""}
                  </span>
                )}
              </div>
            </header>

            {/* Image principale : la photo réelle, sinon le panneau gouache
                (lot E21, décision de Jérémie du 25/10/2026). */}
            {!heroImage && (
              <NeedPaperPanel
                className="mb-5 md:mb-8"
                category={mission.category}
                title={mission.title}
                description={mission.description}
                city={cityLabel}
              />
            )}
            {heroImage && (
              <div className="mb-5 md:mb-8 rounded-card  overflow-hidden border border-border bg-muted">
                <img
                  src={heroImage}
                  alt={displayTitle}
                  className="w-full aspect-video object-cover"
                  loading="eager"
                />
              </div>
            )}

            {/* Photos additionnelles */}
            {extraPhotos.length > 0 && (
              <div className="mb-8">
                <MissionPhotoGallery photos={mission.photos!} />
              </div>
            )}

            <div className="max-w-2xl space-y-6 md:space-y-8">
              {/* Auteur */}
              {author && (() => {
                const AuthorInner = (
                  <>
                    <div className="shrink-0">
                      {author.avatar_url ? (
                        <img
                          src={avatarImageUrl(author.avatar_url, 48)}
                          alt={author.first_name || "Auteur"}
                          className="w-12 h-12 rounded-full object-cover border border-border"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center font-heading text-base font-bold text-foreground">
                          {author.first_name?.charAt(0) || "?"}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-base font-semibold text-foreground flex items-center gap-2 flex-wrap">
                        {(mission as any).mission_type === "offre" ? "Proposé par" : "Demandé par"} {author.first_name || "un membre"}
                        {author.identity_verified && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-success bg-success-soft px-2 py-0.5 rounded-full">
                            <ShieldCheck className="h-3 w-3" /> Vérifié
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {[memberSince(author.created_at), titlecaseCity(author.city) || null].filter(Boolean).join(" · ")}
                      </p>
                      {author.user_id && (
                        <p className="text-xs text-primary font-medium mt-1 group-hover:underline">
                          Voir son profil →
                        </p>
                      )}
                    </div>
                    {!isAuthor && (
                      <div className="flex items-center gap-2 shrink-0">
                        <ReportButton targetId={mission.id} targetType="small_mission" />
                      </div>
                    )}
                  </>
                );
                return author.user_id ? (
                  <Link
                    to={`/gardiens/${author.user_id}`}
                    className="group flex items-center gap-4 pb-6 border-b border-border hover:opacity-90 transition-opacity"
                  >
                    {AuthorInner}
                  </Link>
                ) : (
                  <div className="flex items-center gap-4 pb-6 border-b border-border">
                    {AuthorInner}
                  </div>
                );
              })()}

              {/* Lot E21 : blocs « Quand » et « Durée », 14 px au moins. */}
              {(mission as any).mission_type !== "offre" && (
                <dl className="grid grid-cols-2 gap-2.5" data-testid="need-facts">
                  <div className="rounded-field border border-border bg-card px-3 py-2.5">
                    <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Quand</dt>
                    <dd className="mt-0.5 text-[15px] font-medium text-foreground">{needWhenLabel(mission.date_needed, mission.end_date)}</dd>
                  </div>
                  <div className="rounded-field border border-border bg-card px-3 py-2.5">
                    <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Durée</dt>
                    <dd className="mt-0.5 text-[15px] font-medium text-foreground">{durationLabel || "À convenir ensemble"}</dd>
                  </div>
                </dl>
              )}

              {/* Description */}
              <section>
                <div className="flex items-center gap-2 mb-3 flex-wrap">
                  <h2 className="font-heading text-xl md:text-2xl font-bold text-foreground">
                    {(mission as any).mission_type === "offre" ? "La proposition" : "Le besoin"}
                  </h2>
                  {(mission as any).mission_type === "offre" && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-success/15 text-success text-[11px] font-body font-semibold tracking-wide">
                      Propose son aide
                    </span>
                  )}
                </div>
                <div className="space-y-4 text-base md:text-[17px] leading-relaxed text-foreground/85 whitespace-pre-wrap">
                  {mission.description}
                </div>
              </section>

              {/* En retour (lot E18) : une seule fois sur la fiche, la ligne de
                  l'auteur, sinon sa ligne « ce que je propose volontiers »,
                  sinon la phrase fixe en corps normal, sans guillemets. */}
              {exchangeLine.kind === "fixed" ? (
                <p className="text-base text-foreground/85 leading-relaxed" data-testid="mission-exchange-line">{exchangeLine.text}</p>
              ) : (
                <aside className="rounded-card bg-terra-soft px-4 py-3.5 space-y-1" data-testid="mission-exchange-line">
                  <p className="text-xs font-semibold uppercase tracking-wider text-terra">{exchangeLine.label}</p>
                  <p className="font-heading text-lg leading-snug text-foreground">{exchangeLine.text}</p>
                </aside>
              )}

              {/* Lot E24 : questions publiques ; l'auteur répond sous chacune. */}
              {(mission as { category?: string | null }).category !== "projet" && mission.mission_type !== "offre" && (
                <MissionQuestions
                  missionId={mission.id}
                  authorFirstName={author?.first_name ?? null}
                  needTitle={displayTitle}
                  userId={user?.id ?? null}
                  isAuthor={isAuthor}
                  isOpen={mission.status === "open"}
                  loginRedirect={`/petites-missions/${(mission as { slug?: string | null }).slug || mission.id}`}
                />
              )}
            </div>
          </article>

          {/* ── SIDEBAR ── */}
          <aside id="proposer-aide" className="lg:col-span-4 lg:sticky lg:top-6 space-y-4 scroll-mt-20">
            {renderSidebarCard()}

            {/* ── Fiche récap : auteur, période, animal, preuve sociale ── */}
            <div className="bg-card rounded-card border border-border shadow-sm divide-y divide-border">
              {/* Auteur */}
              {author && (
                <div className="p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2.5">
                    {(mission as any).mission_type === "offre" ? "Proposé par" : "Demandé par"}
                  </p>
                  {(() => {
                    const AuthorRow = (
                      <>
                        {author.avatar_url ? (
                          <img
                            src={avatarImageUrl(author.avatar_url, 40)}
                            alt={author.first_name || "Auteur"}
                            className="w-10 h-10 rounded-full object-cover shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center font-heading text-sm font-bold text-foreground shrink-0">
                            {author.first_name?.charAt(0) || "?"}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-foreground truncate flex items-center gap-1.5">
                            <span className="truncate">{author.first_name || "Un membre"}</span>
                            {author.identity_verified && (
                              <ShieldCheck className="h-3.5 w-3.5 text-success shrink-0" aria-label="Identité vérifiée" />
                            )}
                          </p>
                          <p className="text-[11px] text-muted-foreground truncate">
                            {[memberSince(author.created_at), titlecaseCity(author.city) || null].filter(Boolean).join(" · ")}
                          </p>
                        </div>
                      </>
                    );
                    return author.user_id ? (
                      <Link
                        to={`/gardiens/${author.user_id}`}
                        className="flex items-center gap-3 hover:opacity-80 transition-opacity"
                      >
                        {AuthorRow}
                      </Link>
                    ) : (
                      <div className="flex items-center gap-3">{AuthorRow}</div>
                    );
                  })()}
                </div>
              )}

              {/* Faits : l'animal (période et durée passent dans la colonne principale, lot E21) */}
              {mission.category === "animals" && (mission.pet_species || mission.pet_size) && (
                <dl className="p-4">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-0.5 inline-flex items-center gap-1.5">
                    <Dog className="h-3 w-3" /> Animal
                  </dt>
                  <dd className="text-sm font-semibold text-foreground capitalize truncate">
                    {[mission.pet_species, mission.pet_size].filter(Boolean).join(" · ")}
                  </dd>
                </dl>
              )}

              {/* Preuve sociale */}
              {(((mission as any).view_count ?? 0) > 0 || responses.length > 0) && (
                <div className="p-4 grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-0.5">Vues</p>
                    <p className="font-heading text-lg font-bold text-foreground leading-none">
                      {(mission as any).view_count ?? 0}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-0.5">Réponses</p>
                    <p className="font-heading text-lg font-bold text-foreground leading-none">
                      {responses.length}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Localisation approximative */}
            <div className="bg-card rounded-card overflow-hidden shadow-sm border border-border">
              <ApproximateLocationMap
                city={mission.city}
                postalCode={mission.postal_code}
                lat={mission.latitude}
                lng={mission.longitude}
                className="h-44"
              />
              <div className="p-4">
                <p className="font-semibold text-sm text-foreground mb-1">Localisation approximative</p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  L'adresse exacte est partagée après mise en relation.
                </p>
              </div>
            </div>
          </aside>
        </div>

        {/* ══════════════════════════════════════════════════════ */}
        {/* ── Réponses privées : chaque proposition n'est lue que par son auteur et par l'auteur de l'annonce ── */}
        {/* ══════════════════════════════════════════════════════ */}
        {(mission.status === "open" || mission.status === "in_progress" || mission.status === "completed") && (
          <section id="reponses" className="mt-8 md:mt-12 pt-6 md:pt-8 border-t border-border scroll-mt-8">
            <div className="max-w-3xl">
              <div className="flex items-center gap-3 mb-3">
                <MessageSquare className="h-5 w-5 text-primary" />
                <h2 className="font-heading text-2xl md:text-3xl font-bold">
                  Réponses <span className="text-muted-foreground font-normal">({responses.length})</span>
                </h2>
              </div>

              {/* Explainer : quoi faire + rôle de la personne retenue */}
              <div className="bg-muted/40 border border-border rounded-card p-4 mb-5 text-sm text-foreground/80 leading-relaxed">
                {isAuthor ? (
                  <>
                    <span className="font-semibold text-foreground">Vous êtes l'auteur.</span>{" "}
                    Chaque proposition ci-dessous n'est visible que par vous et la personne qui l'a écrite.
                    Quand une réponse vous convient, cliquez sur
                    <span className="font-semibold text-foreground"> « Choisir »</span> suivi de son prénom :
                    la conversation s'ouvre, et cette personne apparaît ici et sur son profil public.
                    Une question avant de choisir ? Écrivez à la personne depuis sa réponse.
                  </>
                ) : (
                  <>
                    <span className="font-semibold text-foreground">Votre réponse reste privée.</span>{" "}
                    {author?.first_name || "L'auteur"} seul(e) la lit. Si {author?.first_name || "l'auteur"} vous
                    <span className="font-semibold text-foreground"> choisit</span>, votre prénom apparaît ici et sur votre profil public.
                  </>
                )}
              </div>

              {responses.length === 0 ? (
                <div className="bg-muted/40 rounded-card p-6 text-center mb-5">
                  <p className="text-muted-foreground">
                    {isAuthor ? "Les réponses arrivent ici." : "Vous seriez la première réponse."}
                  </p>
                </div>
              ) : (
                <ul
                  className="space-y-3 mb-6 list-none p-0"
                  aria-label={`Réponses au besoin (${responses.length})`}
                >
                  {responses.map((r: any) => (
                    <li key={r.id}>
                      <MissionResponseCard
                        response={r}
                        isAuthor={isAuthor}
                        currentUserId={user?.id}
                        missionOwnerId={mission.user_id}
                        processing={processingResponseId === r.id}
                        pendingCount={pendingResponses.length}
                        onSelect={(mode) => handleAcceptResponse(r.id, mode)}
                        onDecline={() => handleDeclineResponse(r.id)}
                        onOpenMessages={() => openResponseConversation(r)}
                      />
                    </li>
                  ))}
                </ul>
              )}

              {/* Zone live pour annoncer l'ajout d'une réponse aux lecteurs d'écran */}
              <div className="sr-only" aria-live="polite" aria-atomic="true">
                {responses.length > 0 ? `${responses.length} réponse${responses.length > 1 ? "s" : ""} envoyée${responses.length > 1 ? "s" : ""}.` : ""}
              </div>

              {/* Lot E18 : le geste unique « Je peux » vit dans l'encart et la
                  barre basse ; ici, le rappel du nombre de réponses. */}
              {!isAuthor && mission.status === "open" && canApplyMissions && !hasResponded && (
                <section id="composer" className="scroll-mt-24 space-y-3" aria-labelledby="composer-heading">
                  <h3 id="composer-heading" className="sr-only">Répondre à ce besoin</h3>
                  {pendingResponses.length > 0 && !responsesCapReached && (
                    <p className="text-sm text-muted-foreground">
                      {pendingResponses.length} personne{pendingResponses.length > 1 ? "s ont" : " a"} déjà dit « Je peux » (5 au plus).
                    </p>
                  )}
                  {responsesCapReached && (
                    <div className="rounded-card border border-warning/40 bg-warning-soft/40 p-4 text-sm text-foreground/85">
                      <p className="font-medium">Besoin complet pour l'instant.</p>
                      <p className="mt-1 text-muted-foreground">{responsesCapMessage}</p>
                    </div>
                  )}
                  {identityRecommended && <IdentityRecommendedHint />}
                  {(mission as any).mission_type === "offre" && !responsesCapReached && (
                    <Button size="lg" variant="outline" className="rounded-full gap-1.5" onClick={openOfferModal}>
                      <Send className="h-3.5 w-3.5" aria-hidden="true" />
                      Solliciter cette aide
                    </Button>
                  )}
                </section>
              )}


              {/* États composer : déjà répondu / non éligible */}
              {!isAuthor && hasResponded && (
                <div className="bg-success-soft/40 border border-success/30 rounded-card p-4 text-sm text-foreground/80 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
                  Votre « Je peux » est parti. {author?.first_name || "L'auteur"} vous répond dans la messagerie, une notification vous prévient.
                </div>
              )}
              {!isAuthor && mission.status === "open" && !canApplyMissions && accessLevel === 1 && (
                <div className="rounded-card border border-border p-4">
                  <AccessGateBanner level={accessLevel} profileCompletion={profileCompletion} context="mission" />
                </div>
              )}
            </div>
          </section>
        )}

        {/* ══════════════════════════════════════════════════════ */}
        {/* ── PUBLISHER : Avis post-mission ── */}
        {/* ══════════════════════════════════════════════════════ */}
        {isAuthor && mission.status === "completed" && acceptedResponses.length > 0 && (
          <section className="mt-8 md:mt-12 pt-6 md:pt-8 border-t border-border">
            <h2 className="font-heading text-2xl md:text-3xl font-bold mb-6">Laisser un avis</h2>
            <div className="space-y-4 max-w-3xl">
              {acceptedResponses.map(r => (
                <div key={r.id}>
                  {feedbackSent[r.responder_id] ? (
                    <div className="bg-muted/50 rounded-card p-4 flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="h-4 w-4 text-success" />
                      Avis envoyé pour {r.responder?.first_name}
                    </div>
                  ) : (
                    <InlineFeedbackForm
                      missionId={missionUuid!}
                      receiverId={r.responder_id}
                      receiverName={r.responder?.first_name || "l'aidant"}
                      badges={PUBLISHER_BADGES}
                      onSubmitted={() => setFeedbackSent(prev => ({ ...prev, [r.responder_id]: true }))}
                    />
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ══════════════════════════════════════════════════════ */}
        {/* ── CANDIDAT accepté + terminé : avis ── */}
        {/* ══════════════════════════════════════════════════════ */}
        {!isAuthor && myResponse?.status === "accepted" && mission.status === "completed" && (
          <section className="mt-8 md:mt-12 pt-6 md:pt-8 border-t border-border max-w-3xl">
            <h2 className="font-heading text-2xl md:text-3xl font-bold mb-6">Votre retour sur ce coup de main</h2>
            {feedbackSent[mission.user_id] ? (
              <div className="bg-muted/50 rounded-card p-4 flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className="h-4 w-4 text-success" />
                Vous avez donné votre avis, merci !
              </div>
            ) : (
              <InlineFeedbackForm
                missionId={missionUuid!}
                receiverId={mission.user_id}
                receiverName={author?.first_name || "l'auteur du besoin"}
                badges={CANDIDATE_BADGES}
                onSubmitted={() => setFeedbackSent(prev => ({ ...prev, [mission.user_id]: true }))}
              />
            )}
          </section>
        )}

        {/* Avis reçus */}
        {receivedFeedbacks.length > 0 && (
          <section className="mt-12 max-w-3xl">
            <h3 className="font-heading text-xl font-bold mb-4">Avis reçus</h3>
            <div className="space-y-3">
              {receivedFeedbacks.map((fb: any) => (
                <div key={fb.id} className="bg-card rounded-card border border-border p-4 flex items-start gap-3">
                  {fb.giver?.avatar_url ? (
                    <img src={avatarImageUrl(fb.giver.avatar_url, 36)} className="w-9 h-9 rounded-full object-cover" />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-xs font-bold">{fb.giver?.first_name?.charAt(0)}</div>
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{fb.giver?.first_name}</p>
                    {fb.positive !== null && (
                      <span className={`inline-flex items-center gap-1 text-xs mt-1 ${fb.positive ? "text-success" : "text-destructive"}`}>
                        {fb.positive ? <ThumbsUp className="h-3 w-3" /> : <ThumbsDown className="h-3 w-3" />}
                        {fb.positive ? "Positif" : "Négatif"}
                      </span>
                    )}
                    {fb.comment && <p className="text-sm text-muted-foreground mt-1">{fb.comment}</p>}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ══════════════════════════════════════════════════════ */}
        {/* ── Recommandations ── */}
        {/* ══════════════════════════════════════════════════════ */}
        {relatedMissions.length > 0 && (() => {
          // Vérifie qu'au moins UNE suggestion est dans le rayon "près de chez vous".
          // Sinon on titre honnêtement pour ne pas mentir au lecteur.
          const anyNear = relatedMissions.some(
            (rm: any) => typeof rm.__distance_km === "number" && rm.__distance_km <= NEAR_RADIUS_KM,
          );
          const sectionTitle = anyNear ? "Près de chez vous" : "D'autres coups de main";
          const sectionSubtitle = anyNear
            ? `D'autres coups de main à ${cityLabel} et alentours`
            : "Voici des besoins récents ailleurs en France.";
          return (
            <section className="mt-8 md:mt-12 pt-6 md:pt-8 border-t border-border">
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 gap-3">
                <div>
                  <h2 className="font-heading text-2xl md:text-3xl font-bold mb-1">{sectionTitle}</h2>
                  <p className="text-muted-foreground text-sm">{sectionSubtitle}</p>
                </div>
                <Link
                  to="/petites-missions"
                  className="font-bold text-sm border-b-2 border-foreground pb-0.5 hover:opacity-70 transition-opacity self-start md:self-auto"
                >
                  Tout parcourir
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {relatedMissions.slice(0, 3).map((rm) => (
                  <RelatedMissionCard
                    key={rm.id}
                    to={`/petites-missions/${rm.slug || rm.id}`}
                    photo={Array.isArray(rm.photos) ? rm.photos[0] : null}
                    category={rm.category}
                    title={sanitizeUserTitle(rm.title) || rm.title}
                    description={rm.description ?? null}
                    city={titlecaseCity(rm.city)}
                    timeAgo={timeAgoFr(rm.created_at)}
                  />
                ))}
              </div>
            </section>
          );
        })()}
      </div>

      {/* Close without selection modal */}
      <Dialog open={closeModalOpen} onOpenChange={setCloseModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Clore ce besoin ?</DialogTitle>
          </DialogHeader>
          <DialogDescription>
            {pendingResponses.length > 0
              ? `Le besoin se ferme. ${pendingResponses.length} personne${pendingResponses.length > 1 ? "s" : ""} en attente ${pendingResponses.length > 1 ? "reçoivent" : "reçoit"} un merci.`
              : "Le besoin se ferme et quitte la page Entraide."}
          </DialogDescription>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCloseModalOpen(false)}>Annuler</Button>
            <Button variant="destructive" onClick={handleCloseNoSelect} disabled={closingNoSelect}>
              {closingNoSelect ? "Clôture..." : "Clore"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Retrait par l'auteur (lot Y1, P4-03) */}
      <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Retirer cette publication ?</DialogTitle>
          </DialogHeader>
          <DialogDescription>
            Votre besoin sera clos et retiré de la page Entraide. Les personnes qui ont proposé leur aide seront prévenues.
          </DialogDescription>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteModalOpen(false)}>Annuler</Button>
            <Button variant="destructive" onClick={handleDeleteMission} disabled={deleting}>
              {deleting ? "Retrait..." : "Retirer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Lot E18 : fenêtre « Je peux » (CanHelpDialog, lot E13), geste unique. */}
      <CanHelpDialog
        open={canHelpOpen}
        firstName={author?.first_name ?? null}
        needTitle={displayTitle}
        needMeta={[cityLabel, durationLabel].filter(Boolean).join(" · ") || null}
        needDescription={needExcerpt(mission.description, mission.title)}
        needDateNeeded={mission.date_needed ?? null}
        needEndDate={mission.end_date ?? null}
        sending={submitting}
        onCancel={() => setCanHelpOpen(false)}
        onSend={async (message, exchangeDate) => {
          const sent = await handleRespond(message, exchangeDate);
          if (sent) {
            try {
              trackEvent("mission_can_help", { metadata: { mission_id: mission.id, source: "page", with_date: Boolean(exchangeDate) } });
            } catch { /* mesure non bloquante */ }
          }
          setCanHelpOpen(false);
        }}
      />

      {/* Modale de réponse d'une ancienne offre d'aide (mission_type offre) */}
      <MissionResponseModal
        open={responseModalOpen}
        onOpenChange={setResponseModalOpen}
        missionType={((mission as any).mission_type === "offre" ? "offre" : "besoin") as "besoin" | "offre"}
        authorFirstName={author?.first_name}
        submitting={submitting}
        onSubmit={async (msg) => {
          const sent = await handleRespond(msg);
          if (sent) {
            trackEvent("mission_response_submitted_from_modal", {
              metadata: { mission_id: mission.id },
            });
          }
          setResponseModalOpen(false);
        }}
      />

    </div>
      {/* Barre basse mobile (lot E18) : le même geste « Je peux », qui ouvre la fenêtre. */}
      {!isAuthor && mission.status === "open" && canApplyMissions && !hasResponded && (
        <div className="lg:hidden fixed bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px))] md:bottom-[var(--cookie-banner-h,0px)] left-0 right-0 z-40 bg-background/95 backdrop-blur border-t border-border px-4 py-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] shadow-[0_-8px_24px_-12px_hsl(var(--foreground)/0.15)]" data-testid="mission-sticky-bar">
          {responsesCapReached ? (
            <p className="text-sm text-center text-muted-foreground leading-relaxed">
              Besoin complet pour l'instant. {responsesCapMessage}
            </p>
          ) : (
            <div className="flex items-center gap-3">
              {notifiedLine(notifiedCount) && (
                <div className="flex min-w-0 flex-1 flex-col" data-testid="mission-notified-line">
                  <span className="text-sm font-semibold text-foreground">{notifiedLine(notifiedCount)}</span>
                  <span className="text-sm text-muted-foreground">{responsesLine(visibleResponseCount(responses.length, publicResponseCount))}</span>
                </div>
              )}
              <Button
                size="lg"
                className={`${notifiedLine(notifiedCount) ? "shrink-0 px-7" : "w-full"} min-h-12 rounded-full font-bold text-base`}
                onClick={() => ((mission as any).mission_type === "offre" ? openOfferModal() : openCanHelp("sticky"))}
              >
                {(mission as any).mission_type === "offre" ? "Solliciter cette aide" : ENTRAIDE_COPY.canHelp}
              </Button>
            </div>
          )}
        </div>
      )}
    </AppLayout>
  );
};

/**
 * Bannière "date dépassée" (Chantier 8 EntraideHub Pass 1, lot X2).
 * Affichée en tête d'un besoin dont la période est terminée (fin de période,
 * sinon date souhaitée) et de statut open|in_progress.
 * Auteur : bouton « Reporter », qui ouvre le choix d'une nouvelle date sur la page.
 * Autre visiteur : simple info textuelle.
 */
const ExpiredMissionBanner = ({
  missionId,
  refDate,
  isAuthor,
  onReschedule,
}: {
  missionId: string;
  refDate: string;
  isAuthor: boolean;
  onReschedule: () => void;
}) => {
  const daysOverdue = Math.max(0, daysBetween(refDate, localIsoDay()));
  const seenRef = useRef(false);
  useEffect(() => {
    if (seenRef.current) return;
    seenRef.current = true;
    void trackEvent("mission_expired_badge_seen", {
      metadata: { mission_id: missionId, days_overdue: daysOverdue },
    });
  }, [missionId, daysOverdue]);
  const formatted = (() => {
    try { return format(parseISO(refDate), "d MMMM yyyy", { locale: fr }); } catch { return refDate; }
  })();
  return (
    <div className="bg-warning/10 border border-warning/40 rounded-card p-4 mb-6 flex flex-col sm:flex-row sm:items-center gap-3">
      <div className="flex-1 min-w-0">
        <p className="font-medium text-warning-foreground">
          {isAuthor
            ? `La date de ce besoin était le ${formatted}, il y a ${daysOverdue} jour${daysOverdue > 1 ? "s" : ""}.`
            : `La date souhaitée (${formatted}) est passée depuis ${daysOverdue} jour${daysOverdue > 1 ? "s" : ""}.`}
        </p>
        {isAuthor && (
          <p className="text-sm text-warning-foreground/80 mt-1">
            Reportez-la à une nouvelle date, ou clôturez-la si elle n'est plus d'actualité.
          </p>
        )}
      </div>
      {isAuthor && (
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              void trackEvent("mission_expired_reschedule_clicked", { metadata: { mission_id: missionId } });
              onReschedule();
            }}
          >
            Reporter
          </Button>
        </div>
      )}
    </div>
  );
};

export default SmallMissionDetail;
