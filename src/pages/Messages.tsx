import { isMemberUnavailable, MEMBER_UNAVAILABLE_TEXT } from "@/lib/blocking";
import LoadFailed from "@/components/shared/LoadFailed";
import { saveQuietly } from "@/lib/checkedWrite";
import { useState, useEffect, useRef, useCallback } from "react";
import { getMemberAvatarUrl, getMemberDisplayName, getMemberInitial } from "@/lib/memberUtils";
import Head from "@/components/seo/Head";
import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/lib/logger";
import ProAvatarBadge from "@/components/badges/ProAvatarBadge";
import { useAuth } from "@/contexts/AuthContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Archive, Home, HeartHandshake, Loader2, MessageCircle, ChevronDown, Video } from "lucide-react";
import { isLookOn } from "@/lib/lookPreview";
import { lookConversationOrder, lookConversationContext, LOOK_MESSAGES_FIRST } from "@/lib/lookMessages";
import EmptyState from "@/components/shared/EmptyState";
import PageMeta from "@/components/PageMeta";
import { format, isToday, isYesterday, isSameDay } from "date-fns";
import { fr } from "date-fns/locale";
import { useQueryClient } from "@tanstack/react-query";
import { useSearchParams, Link, useNavigate, useParams } from "@/lib/router-compat";
import { useIsBelow, useIsMobile } from "@/hooks/use-mobile";
import HouseGuideBlock from "@/components/messages/HouseGuideBlock";
import ConversationHeader from "@/components/messages/ConversationHeader";
import MissionChooseBanner from "@/components/messages/MissionChooseBanner";
import DaySeparator from "@/components/messages/DaySeparator";
import MessageBubble from "@/components/messages/MessageBubble";
import MessageComposer from "@/components/messages/MessageComposer";
import VideoCallSheet from "@/components/messages/VideoCallSheet";
import VideoCallCard from "@/components/messages/VideoCallCard";
import { useVideoCalls } from "@/hooks/useVideoCalls";
import { bannerCall, hiddenSupersededMessageIds, relativeWhen } from "@/lib/videoCall";
import ContactSharingNotice from "@/components/messages/ContactSharingNotice";
import MessagesListSkeleton from "@/components/messages/MessagesListSkeleton";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "@/i18n/react";
import { useSubscriptionAccess } from "@/hooks/useSubscriptionAccess";
import { trackFirstAction, trackEvent } from "@/lib/analytics";
import { uploadFailureMetadata, type UploadFailureStage } from "@/lib/uploadFailure";
import { describeRetainedText, moderateContent, RETENTION_TITLE } from "@/lib/moderation";
import { appStatusBadge as appStatusLabels } from "@/lib/messageStatus";
import { useAutoOpenConversation } from "@/hooks/useAutoOpenConversation";
import { toast as toastSonner } from "sonner";
import AlmaMessageOpener from "@/components/ai/alma/AlmaMessageOpener";
import { cowriteEdited, trackCowrite, type CowriteMoment } from "@/lib/alma/cowrite";
import NextStep, { STEP_MOMENT } from "@/components/messages/NextStep";
import { capitalizeFirstName } from "@/lib/displayName";
import { nextStep, questionsFrom } from "@/lib/messages/nextStep";
import { AlmaStagnantConversationWhisper } from "@/components/ai/alma/wiring/AlmaStagnantConversationWhisper";
import { latestVideoInviteId, videoInviteState, isVideoInvite } from "@/lib/videoInvite";
import { useHideBottomNav, useHideTopBar } from "@/components/layout/ChromeVisibility";
import { avatarImageUrl } from "@/lib/storageImage";
import { compressMessagePhotoFile } from "@/lib/compressImage";
import { shouldPrefillDraft } from "@/lib/conversation";
import { keepDraft, takeDraft } from "@/lib/messages/pendingDraft";
import { hasInAppHistory } from "@/lib/backNavigation";
import { isConversationVisibleInRole } from "@/lib/conversationVisibility";
import { isConversationArchived, isUnsentFromOther, scrollThreadToEnd } from "@/lib/messagesInbox";


const MESSAGES_PAGE_SIZE = 50;

interface Conversation {
  id: string;
  sit_id: string | null;
  small_mission_id: string | null;
  owner_id: string;
  sitter_id: string;
  updated_at: string;
  archived_by: string[];
  context_type: string | null;
  last_message_at?: string | null;
  sit?: { title: string; status: string; property_id: string; start_date?: string | null; end_date?: string | null; city?: string | null } | null;
  small_mission?: { id: string; title?: string | null; city?: string | null; date_needed?: string | null } | null;
  other_user?: { id: string; first_name: string; avatar_url: string | null; identity_verified: boolean; pro_status?: string | null; city?: string | null; is_founder?: boolean; last_seen_at?: string | null; show_last_seen?: boolean } | null;
  last_message?: { content: string; created_at: string; sender_id: string; is_system?: boolean } | null;
  unread_count: number;
  application_status?: string | null;
  other_user_rating?: number;
  other_user_is_emergency?: boolean;
}

interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  photo_url: string | null;
  is_system: boolean;
  read_at: string | null;
  created_at: string;
  metadata: { action?: string; actor?: string; actor_id?: string; garde_id?: string; actor_name?: string; dates?: string; kind?: string; room_url?: string } | null;
}


const formatListDate = (d: string) => {
  const date = new Date(d);
  if (isToday(date)) return format(date, "HH:mm");
  if (isYesterday(date)) return "Hier";
  return format(date, "d MMM", { locale: fr });
};

const capitalize = (s?: string | null) => {
  if (!s) return "";
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
};

type ConvPill = "all" | "garde" | "mission" | "archived";

const Messages = () => {
  const { user, activeRole, logout } = useAuth();
  const isMobile = useIsMobile();
  // Lot MSG4 : sous 1 200 px, menu, liste et fil côte à côte poussaient le bouton
  // d'envoi hors de l'écran. Un seul volet à la fois, comme au téléphone.
  const onePane = useIsBelow(1200);
  const { toast } = useToast();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { hasAccess, loading: subLoading } = useSubscriptionAccess();
  const effectiveRole = user?.role === "both" ? activeRole : user?.role;
  const [searchParams, setSearchParams] = useSearchParams();
  const { conversationId: routeConvId } = useParams<{ conversationId: string }>();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConv, setActiveConv] = useState<Conversation | null>(null);
  // Lot LIEN1 : conversation demandée par l'URL et rattachée à un autre
  // compte (lien d'email ouvert sous un autre compte du même appareil).
  const [unavailableConvId, setUnavailableConvId] = useState<string | null>(null);
  useEffect(() => {
    if (activeConv && unavailableConvId) setUnavailableConvId(null);
  }, [activeConv, unavailableConvId]);
  useEffect(() => {
    if (!unavailableConvId) return;
    void trackEvent("message_thread_unavailable", { metadata: { conversation_id: unavailableConvId } });
  }, [unavailableConvId]);
  // Fil ouvert sur mobile : la barre basse et son bouton flottant recouvriraient
  // le champ de saisie, on les retire tant que la conversation est affichée.
  useHideBottomNav(isMobile && !!activeConv);
  // Le fil porte son propre en tête avec un retour : la barre supérieure
  // applicative est retirée pour ne jamais afficher deux flèches retour.
  useHideTopBar(isMobile && !!activeConv);
  // Fermer un fil : on revient a la liste. Si le fil a ete empile dans
  // l'historique, on depile pour rester coherent avec le geste de retour
  // systeme ; sinon (ouverture directe par lien profond), on remplace.
  const closeConv = useCallback(() => {
    // Lot MSG5 : la clé d'adresse est toujours remplie depuis TanStack, un lien
    // d'email ramenait donc hors de Guardiens. Même règle que BackButton.
    if (hasInAppHistory()) navigate(-1);
    else navigate("/messages", { replace: true });
  }, [navigate]);
  const convListRef = useRef<HTMLDivElement | null>(null);
  const savedScrollRef = useRef<number>(0);
  const [messages, setMessages] = useState<Message[]>([]);
  const lastMessageId = messages.length ? messages[messages.length - 1].id : "";
  const { calls: videoCalls, reload: reloadVideoCalls } = useVideoCalls(activeConv?.id, `${messages.length}:${lastMessageId}`);
  // Lot ALMA2 : fil dont les messages sont lus. Les aides d'Alma attendent
  // cette lecture (la bulle « premier message » s'affichait pendant le
  // chargement, sur des fils déjà garnis : 1 007 affichages, 0 fil vide).
  const [messagesLoadedFor, setMessagesLoadedFor] = useState<string | null>(null);
  // Brouillon d'Alma inséré dans le champ, pour mesurer l'envoi (alma_cowrite_sent).
  const almaDraftRef = useRef<{ convId: string; text: string; moment: CowriteMoment } | null>(null);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  // Lot HYG4 : une panne se dit, elle ne se lit pas comme « aucune conversation ».
  const [listFailed, setListFailed] = useState(false);
  const [threadFailedFor, setThreadFailedFor] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  // Lot VID1 : l'appel vidéo se propose dans une feuille, avec un moment et un mot.
  const [videoSheetOpen, setVideoSheetOpen] = useState(false);
  const [videoAnswerCallId, setVideoAnswerCallId] = useState<string | null>(null);
  const [pill, setPill] = useState<ConvPill>("all");
  const [searchFilter, setSearchFilter] = useState("");
  // Lot LIS7 (14/12/2026, maquette « Messages · après ») : au téléphone avec l'allure, une ligne par
  // conversation avec son contexte, les réponses qui attendent d'abord, les anciennes repliées.
  const [lookShowAll, setLookShowAll] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesScrollRef = useRef<HTMLDivElement>(null);
  const [showScrollBtn, setShowScrollBtn] = useState(false);

  const handleMessagesScroll = useCallback(() => {
    const el = messagesScrollRef.current;
    if (!el) return;
    const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBtn(distFromBottom > 200);
  }, []);

  // Lot MSG1 : on fait défiler le seul fil des messages. scrollIntoView
  // faisait aussi défiler la page et sortait l'en-tête de la conversation
  // (Choisir, Décliner, Revenir sur mon choix) de l'écran à l'ordinateur.
  const scrollToBottom = useCallback(() => {
    scrollThreadToEnd(messagesScrollRef.current, "smooth");
  }, []);
  // Pagination des messages
  const [hasMoreMessages, setHasMoreMessages] = useState(false);
  const [loadingMoreMessages, setLoadingMoreMessages] = useState(false);
  const [galleryUrls, setGalleryUrls] = useState<Set<string>>(new Set());
  const [savingGalleryUrl, setSavingGalleryUrl] = useState<string | null>(null);

  const isInitialMessagesLoad = useRef(true);

  // Copie mutable de la liste courante : lue dans le callback Realtime pour que
  // le canal `messages-list-${user.id}` ne soit pas détruit et recréé à chaque
  // mise à jour de `conversations`.
  const conversationsRef = useRef<Conversation[]>([]);
  useEffect(() => {
    conversationsRef.current = conversations;
  }, [conversations]);

  const loadConversations = useCallback(async () => {
    if (!user) return;
    const { data: convs, error: convsError } = await supabase
      .from("conversations")
      .select("*")
      .or(`owner_id.eq.${user.id},sitter_id.eq.${user.id}`)
      .order("updated_at", { ascending: false });

    setListFailed(!!convsError);
    if (convsError || !convs) { setLoading(false); return; }

    // Collecte les IDs des partenaires puis délègue le filtrage à une RPC
    // SECURITY DEFINER : on n'expose jamais l'identité d'un bloqueur non déjà
    // visible côté client (le caller passe uniquement des IDs déjà connus).
    const otherIdsAll = Array.from(new Set(
      convs.map((c: any) => (c.owner_id === user.id ? c.sitter_id : c.owner_id)).filter(Boolean)
    ));
    let hiddenSet = new Set<string>();
    if (otherIdsAll.length > 0) {
      const { data: hiddenRows, error: hiddenError } = await (supabase as any)
        .rpc("filter_blocked_partners", { p_other_ids: otherIdsAll });
      // Sans la liste des blocages, on n'affiche rien plutôt qu'une personne bloquée.
      if (hiddenError) { setListFailed(true); setLoading(false); return; }
      hiddenSet = new Set(((hiddenRows as string[] | null) || []));
    }

    const filteredConvs = convs.filter((conv: any) => {
      const otherId = conv.owner_id === user.id ? conv.sitter_id : conv.owner_id;
      return !hiddenSet.has(otherId);
    });

    const otherIds = filteredConvs.map((conv: any) => conv.owner_id === user.id ? conv.sitter_id : conv.owner_id);
    const convIds = filteredConvs.map((conv: any) => conv.id);
    const sitIds = filteredConvs.map((conv: any) => conv.sit_id).filter(Boolean);
    const missionIds = filteredConvs.map((conv: any) => conv.small_mission_id).filter(Boolean);

    // Court-circuit : aucune conversation filtrée, aucune requête à lancer.
    if (otherIds.length === 0 && convIds.length === 0) {
      setConversations([]);
      setLoading(false);
      return;
    }

    const [profilesRes, allLastMsgsRes, allUnreadRes, ratingsRes, emergencyRes, sitsRes, applicationsRes, missionsRes, prefsRes] = await Promise.all([
      supabase.from("public_profiles").select("id, first_name, avatar_url, identity_verified, city, is_founder").in("id", otherIds),
      supabase.from("messages").select("conversation_id, content, created_at, sender_id, is_system").in("conversation_id", convIds).order("created_at", { ascending: false }),
      supabase.from("messages").select("conversation_id, id").in("conversation_id", convIds).neq("sender_id", user.id).is("read_at", null),
      supabase.from("reviews").select("reviewee_id, overall_rating").in("reviewee_id", otherIds).eq("published", true),
      supabase.from("emergency_sitter_profiles").select("user_id, is_active").in("user_id", otherIds).eq("is_active", true),
      sitIds.length > 0
        ? supabase.from("sits").select("id, title, status, property_id, start_date, end_date, user_id, city").in("id", sitIds)
        : Promise.resolve({ data: [], error: null }),
      sitIds.length > 0
        ? supabase.from("applications").select("sit_id, sitter_id, status").in("sit_id", sitIds)
        : Promise.resolve({ data: [], error: null }),
      missionIds.length > 0
        ? supabase.from("small_missions").select("id, title, city, date_needed").in("id", missionIds)
        : Promise.resolve({ data: [], error: null }),
      otherIds.length > 0
        ? supabase.from("notification_preferences").select("user_id, show_last_seen").in("user_id", otherIds)
        : Promise.resolve({ data: [], error: null }),
    ]);

    // Map RGPD: respect show_last_seen pref (default true if no row)
    const showLastSeenMap = new Map<string, boolean>();
    (prefsRes.data || []).forEach((p: any) => {
      showLastSeenMap.set(p.user_id, p.show_last_seen !== false);
    });

    const profilesMap = new Map((profilesRes.data || []).map((p: any) => [p.id, p]));

    // Comptes effacés : la fiche est anonymisée, pas détruite. Le fil reste
    // lisible pour l'interlocuteur, sous le nom neutre "Membre supprimé".
    const missingOtherIds = Array.from(new Set(otherIds.filter((id: string) => id && !profilesMap.has(id))));
    if (missingOtherIds.length > 0) {
      const { data: anonProfiles } = await supabase.rpc("get_member_display" as any, {
        _ids: missingOtherIds,
      });
      (anonProfiles as any[] | null)?.forEach((p: any) => {
        profilesMap.set(p.id, {
          id: p.id,
          first_name: p.first_name,
          avatar_url: p.avatar_url,
          identity_verified: false,
          city: null,
          is_founder: false,
          pro_status: null,
          is_deleted: Boolean(p.is_deleted),
        });
      });
    }


    // Résoudre la ville du propriétaire pour chaque sit (lieu de la garde)
    //, distinct de other_user.city qui peut être la ville du gardien.
    const ownerIdsForSits = Array.from(new Set((sitsRes.data || []).map((s: any) => s.user_id).filter(Boolean)));
    const missingOwnerIds = ownerIdsForSits.filter((id: string) => !profilesMap.has(id));
    if (missingOwnerIds.length > 0) {
      const { data: ownerProfiles } = await supabase
        .from("public_profiles").select("id, city").in("id", missingOwnerIds);
      (ownerProfiles || []).forEach((p: any) => {
        if (!profilesMap.has(p.id)) profilesMap.set(p.id, p);
      });
    }
    const sitsMap = new Map((sitsRes.data || []).map((s: any) => {
      const ownerCity = s.user_id ? (profilesMap.get(s.user_id)?.city ?? null) : null;
      return [s.id, { ...s, city: ownerCity }];
    }));
    const missionsMap = new Map((missionsRes.data || []).map((m: any) => [m.id, m]));

    const lastMsgMap = new Map<string, any>();
    (allLastMsgsRes.data || []).forEach((m: any) => {
      if (!lastMsgMap.has(m.conversation_id)) lastMsgMap.set(m.conversation_id, m);
    });

    const unreadMap = new Map<string, number>();
    (allUnreadRes.data || []).forEach((m: any) => {
      unreadMap.set(m.conversation_id, (unreadMap.get(m.conversation_id) || 0) + 1);
    });

    const appMap = new Map<string, string>();
    (applicationsRes.data || []).forEach((a: any) => {
      appMap.set(`${a.sit_id}-${a.sitter_id}`, a.status);
    });

    const ratingMap = new Map<string, { sum: number; count: number }>();
    (ratingsRes.data || []).forEach((r: any) => {
      const cur = ratingMap.get(r.reviewee_id) || { sum: 0, count: 0 };
      ratingMap.set(r.reviewee_id, { sum: cur.sum + r.overall_rating, count: cur.count + 1 });
    });

    const emergencySet = new Set((emergencyRes.data || []).map((e: any) => e.user_id));

    const enriched = filteredConvs.map((conv: any) => {
      const otherId = conv.owner_id === user.id ? conv.sitter_id : conv.owner_id;
      const sitterId = conv.sitter_id;
      const appStatus = conv.sit_id ? appMap.get(`${conv.sit_id}-${sitterId}`) : null;
      const rating = ratingMap.get(otherId);
      return {
        ...conv,
        archived_by: conv.archived_by || [],
        sit: conv.sit_id ? (sitsMap.get(conv.sit_id) || null) : null,
        small_mission: conv.small_mission_id ? (missionsMap.get(conv.small_mission_id) || null) : null,
        other_user: (() => {
          const p = profilesMap.get(otherId);
          if (!p) return null;
          return { ...p, show_last_seen: showLastSeenMap.get(otherId) ?? true };
        })(),
        last_message: lastMsgMap.get(conv.id) || null,
        unread_count: unreadMap.get(conv.id) || 0,
        application_status: appStatus || null,
        other_user_rating: rating ? rating.sum / rating.count : 0,
        other_user_is_emergency: emergencySet.has(otherId),
      } as Conversation;
    });

    enriched.sort((a, b) => {
      if (a.unread_count > 0 && b.unread_count === 0) return -1;
      if (a.unread_count === 0 && b.unread_count > 0) return 1;
      const aDate = a.last_message?.created_at || a.updated_at;
      const bDate = b.last_message?.created_at || b.updated_at;
      return new Date(bDate).getTime() - new Date(aDate).getTime();
    });

    setConversations(enriched);
    setLoading(false);
  }, [user]);

  useEffect(() => { loadConversations(); }, [loadConversations]);

  // ── Auto-open : extrait dans un hook dédié (?gardien=, ?c=, fallback unread desktop) ──
  useAutoOpenConversation<Conversation>({
    user: user ? { id: user.id } : null,
    conversations,
    setConversations,
    activeConv,
    setActiveConv,
    loading,
    isMobile: onePane,
    routeConvId: routeConvId ?? null,
    onUnavailable: (convId) => setUnavailableConvId(convId),
    enrichConv: (raw, otherProfile) => ({
      ...(raw as any),
      archived_by: raw.archived_by || [],
      sit: null,
      small_mission: null,
      other_user: otherProfile || null,
      last_message: null,
      unread_count: 0,
      application_status: null,
      other_user_rating: 0,
      other_user_is_emergency: false,
    }) as Conversation,
  });

  // ── Pré-remplissage du brouillon via `?draft=` ──
  // Permet à un appelant externe (carte « Prêts à aider », carrousel
  // « Coup de main », activation de rôle) d'amorcer le 1er message. Lot E3 :
  // le brouillon est lu une seule fois et retiré de l'adresse, puis posé
  // après le chargement des messages de la conversation visée (la remise à
  // zéro du champ au changement de conversation ne l'efface plus), et
  // seulement si la conversation est vierge (shouldPrefillDraft).
  // Lot FP2b : gardé hors du composant (la page est remontée entre `?c=` et
  // `/messages/:id`). `choisie=1` : la personne vient de toucher une question,
  // son brouillon est posé même dans une conversation déjà entamée.
  const routeConvIdRef = useRef(routeConvId);
  routeConvIdRef.current = routeConvId;
  useEffect(() => {
    const draft = searchParams.get("draft");
    if (!draft) return;
    keepDraft({ convId: searchParams.get("c") ?? routeConvId ?? null, text: draft, chosen: searchParams.get("choisie") === "1" });
    const next = new URLSearchParams(searchParams);
    next.delete("draft");
    next.delete("choisie");
    setSearchParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // ── Realtime sur la liste : tout INSERT sur une conversation de l'utilisateur ──
  // déclenche un rechargement debouncé de la liste pour rafraîchir badges et tri.
  useEffect(() => {
    if (!user) return;
    let timer: number | undefined;
    const debouncedReload = () => {
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => loadConversations(), 400);
    };
    const channel = supabase
      .channel(`messages-list-${user.id}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        (payload) => {
          const msg = payload.new as Message;
          // Ne déclenche que si le message concerne une de nos conversations connues
          if (conversationsRef.current.some((c) => c.id === msg.conversation_id)) {
            debouncedReload();
          }
        }
      )
      .subscribe();
    return () => {
      if (timer) window.clearTimeout(timer);
      supabase.removeChannel(channel);
    };
  }, [user, loadConversations]);

  // Lot MSG3 : un fil ouvert est lu partout, pastilles comprises, sans attendre
  // le prochain rafraîchissement de la navigation.
  const markConversationSeen = useCallback((convId: string) => {
    setConversations((prev) => prev.map((c) => (c.id === convId ? { ...c, unread_count: 0 } : c)));
    queryClient.invalidateQueries({ queryKey: ["nav-badge-counts"] });
  }, [queryClient]);

  // ── Chargement messages avec pagination (50 derniers d'abord) ──
  const loadMessages = useCallback(async (convId: string) => {
    isInitialMessagesLoad.current = true;
    const { data, count, error } = await supabase
      .from("messages")
      .select("*", { count: "exact" })
      .eq("conversation_id", convId)
      .order("created_at", { ascending: false })
      .limit(MESSAGES_PAGE_SIZE);
    setThreadFailedFor(error ? convId : null);
    if (error) return;
    const ordered = ((data as Message[]) || []).slice().reverse();
    setMessages(ordered);
    setMessagesLoadedFor(convId);
    setHasMoreMessages((count || 0) > ordered.length);

    // Seule la page posée sur l'adresse finale prend le brouillon : celle qui
    // va être remontée le poserait dans un champ sur le point de disparaître.
    const pending = routeConvIdRef.current === convId ? takeDraft(convId) : null;
    if (pending) {
      setNewMessage((current) =>
        shouldPrefillDraft({ messages: ordered, currentInput: current, chosen: pending.chosen }).shouldPrefill ? pending.text : current,
      );
    }

    if (user) {
      await saveQuietly(supabase
        .from("messages")
        .update({ read_at: new Date().toISOString() })
        .eq("conversation_id", convId)
        .neq("sender_id", user.id)
        .is("read_at", null), "messages-lus");
      markConversationSeen(convId);
    }
  }, [user, markConversationSeen]);

  // ── Galerie du gardien : peut-on rattacher les photos de cette conversation ? ──
  const canSaveToGallery = !!(
    user &&
    activeConv?.sit &&
    activeConv.sitter_id === user.id &&
    activeConv.application_status === "accepted" &&
    (activeConv.sit.status === "in_progress" || activeConv.sit.status === "completed")
  );

  // Précharge en une requête les photos déjà présentes dans la galerie du gardien.
  useEffect(() => {
    if (!user || !canSaveToGallery) { setGalleryUrls(new Set()); return; }
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("sitter_gallery")
        .select("photo_url")
        .eq("user_id", user.id);
      if (cancelled) return;
      setGalleryUrls(new Set((data || []).map((r: any) => r.photo_url).filter(Boolean)));
    })();
    return () => { cancelled = true; };
  }, [user, canSaveToGallery, activeConv?.id]);

  const handleSaveToGallery = useCallback(async (photoUrl: string) => {
    if (!user || !activeConv?.sit || galleryUrls.has(photoUrl)) return;
    setSavingGalleryUrl(photoUrl);
    const { error } = await supabase.from("sitter_gallery").insert({
      user_id: user.id,
      photo_url: photoUrl,
      sit_id: activeConv.sit_id,
      source: "guardiens",
      city: activeConv.sit.city ?? null,
      caption: null as never,
    });
    setSavingGalleryUrl(null);
    if (error) {
      toastSonner.error("La photo n'a pas pu être ajoutée à votre galerie. Réessayez dans un instant.");
      return;
    }
    setGalleryUrls((prev) => new Set(prev).add(photoUrl));
    toastSonner.success("Photo ajoutée à votre galerie.");
  }, [user, activeConv, galleryUrls]);



  const loadOlderMessages = useCallback(async () => {
    if (!activeConv || loadingMoreMessages || messages.length === 0) return;
    setLoadingMoreMessages(true);
    const oldest = messages[0];
    const scrollEl = messagesScrollRef.current;
    const prevScrollHeight = scrollEl?.scrollHeight ?? 0;

    const { data } = await supabase
      .from("messages")
      .select("*")
      .eq("conversation_id", activeConv.id)
      .lt("created_at", oldest.created_at)
      .order("created_at", { ascending: false })
      .limit(MESSAGES_PAGE_SIZE);
    const older = ((data as Message[]) || []).slice().reverse();
    setMessages((prev) => [...older, ...prev]);
    setHasMoreMessages(older.length === MESSAGES_PAGE_SIZE);
    setLoadingMoreMessages(false);

    // Préserve la position visuelle après prepend
    requestAnimationFrame(() => {
      if (scrollEl) {
        scrollEl.scrollTop = scrollEl.scrollHeight - prevScrollHeight;
      }
    });
  }, [activeConv, loadingMoreMessages, messages]);

  // Le champ n'est vidé qu'au vrai changement de conversation : loadMessages
  // change d'identité quand l'objet user est rafraîchi, ce qui effaçait la
  // saisie en cours et le brouillon prérempli (lot E3).
  const inputConvIdRef = useRef<string | null>(null);
  useEffect(() => {
    const convId = activeConv?.id ?? null;
    if (inputConvIdRef.current !== convId) {
      inputConvIdRef.current = convId;
      setNewMessage("");
    }
    if (!activeConv) return;
    loadMessages(activeConv.id);
  }, [activeConv?.id, loadMessages]);

  // Realtime
  useEffect(() => {
    if (!activeConv) return;
    const channel = supabase
      .channel(`messages-${activeConv.id}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: `conversation_id=eq.${activeConv.id}` }, (payload) => {
        const newMsg = payload.new as Message;
        setMessages(prev => [...prev, newMsg]);
        if (user && newMsg.sender_id !== user.id) {
          // Le builder Supabase est paresseux : sans consommation de la promesse
          // aucune requête HTTP n'était émise et `read_at` restait NULL.
          void (async () => {
            const { error } = await supabase
              .from("messages")
              .update({ read_at: new Date().toISOString() })
              .eq("id", newMsg.id);
            if (error) {
              logger.error("[Messages] update read_at a échoué", { error: error.message, messageId: newMsg.id });
            } else {
              markConversationSeen(newMsg.conversation_id);
            }
          })();
        }
      })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "messages", filter: `conversation_id=eq.${activeConv.id}` }, (payload) => {
        const updated = payload.new as Message;
        setMessages(prev => prev.map(m => m.id === updated.id ? updated : m));
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [activeConv, user]);

  useEffect(() => {
    // Premier rendu d'une conversation : scroll instantané au bas (pas d'animation longue).
    // Nouveaux messages ensuite : scroll fluide.
    const behavior: ScrollBehavior = isInitialMessagesLoad.current ? "auto" : "smooth";
    scrollThreadToEnd(messagesScrollRef.current, behavior);
    if (isInitialMessagesLoad.current) isInitialMessagesLoad.current = false;
  }, [messages]);

  // Lot MSG2 : un seul envoi à la fois. L'état sending ne suffit pas : la
  // touche Entrée et un double toucher relançaient l'envoi avant le rendu,
  // et le champ n'est vidé qu'après la modération.
  const sendingRef = useRef(false);
  const sendOnce = async (text: string, fromField: boolean): Promise<boolean> => {
    if (!user || !activeConv || !text.trim()) return false;
    if (sendingRef.current) return false;
    sendingRef.current = true;
    try {
      return await sendMessage(text, fromField);
    } finally {
      sendingRef.current = false;
    }
  };
  const handleSend = () => sendOnce(newMessage, true);

  /** Rend vrai quand le message est parti. Un texte venu du panneau laisse le champ intact. */
  const sendMessage = async (text: string, fromField: boolean): Promise<boolean> => {
    if (!user || !activeConv) return false;
    setSending(true);
    const trimmed = text.trim();
    // Modération pré-envoi sur tous les messages (la passe LLM est arbitrée côté edge function).
    {
      const verdict = await moderateContent("message", trimmed);
      if (verdict.status === "block") {
        // Lot J2c : décision automatique, règle en cause, examen humain sur demande.
        toast({
          variant: "destructive",
          title: RETENTION_TITLE.message,
          description: describeRetainedText("message", verdict),
        });
        setSending(false);
        return false;
      }
      if (verdict.status === "warning" && verdict.suggestion) {
        toast({ title: "Conseil", description: verdict.suggestion });
      }
    }

    const { error } = await supabase.from("messages").insert({ conversation_id: activeConv.id, sender_id: user.id, content: trimmed });
    if (error) {
      // L'insert a échoué : le texte saisi est conservé, aucun succès n'est tracé.
      logger.error("[Messages] envoi du message a échoué", { code: error.code, message: error.message });
      toast({
        variant: "destructive",
        title: "Message non envoyé",
        description: isMemberUnavailable(error) ? MEMBER_UNAVAILABLE_TEXT : "Votre message a été conservé. Réessayez.",
      });
      setSending(false);
      return false;
    }
    // last_message_at + first_message_sent gérés automatiquement par trigger DB
    try { await trackFirstAction("message_sent", { conversation_id: activeConv.id }); } catch {}
    const almaDraft = almaDraftRef.current;
    if (fromField && almaDraft && almaDraft.convId === activeConv.id) {
      trackCowrite("sent", almaDraft.moment, { edited: cowriteEdited(almaDraft.text, trimmed) });
      almaDraftRef.current = null;
    }
    if (fromField) setNewMessage("");
    setSending(false);
    loadConversations();
    return true;
  };

  // (handleKeyDown et handlePhotoUpload sont désormais portés par MessageComposer)

  const handleArchive = async (conv: Conversation) => {
    if (!user) return;
    const newArchived = conv.archived_by.includes(user.id)
      ? conv.archived_by.filter(id => id !== user.id)
      : [...conv.archived_by, user.id];
    const { error } = await supabase.from("conversations").update({ archived_by: newArchived } as any).eq("id", conv.id);
    if (error) {
      toast({ variant: "destructive", title: "Conversation non rangée", description: "Réessayez dans un instant." });
      return;
    }
    setConversations(prev => prev.map(c => c.id === conv.id ? { ...c, archived_by: newArchived } : c));
    if (activeConv?.id === conv.id && !conv.archived_by.includes(user.id)) closeConv();
    toast({ title: conv.archived_by.includes(user.id) ? "Conversation désarchivée" : "Conversation archivée" });
  };

  // ─── Reset active conv when role changes ───
  const roleRef = useRef(activeRole);
  useEffect(() => {
    if (roleRef.current === activeRole) return; // pas au montage : preserve les liens profonds
    roleRef.current = activeRole;
    if (routeConvId) navigate("/messages", { replace: true });
    setActiveConv(null);
    loadConversations();
  }, [activeRole]); // eslint-disable-line react-hooks/exhaustive-deps

  // ─── Filtering ───
  const filteredConversations = conversations.filter(conv => {
    if (user && isUnsentFromOther(conv, user.id)) return false;
    // Lot MSG3 : archivée à la main, ou garde terminée ou annulée depuis plus
    // de 30 jours sans message ; un message non lu la garde dans la liste.
    const isArchived = isConversationArchived({
      userId: user?.id || "",
      archivedBy: conv.archived_by,
      sitStatus: conv.sit?.status,
      unreadCount: conv.unread_count,
      lastActivityAt: conv.last_message?.created_at || conv.updated_at,
    });
    if (pill === "archived") return isArchived;
    if (isArchived) return false;

    const isMission = !!conv.small_mission_id;
    if (user && !isConversationVisibleInRole({
      userId: user.id,
      userRole: user.role,
      activeRole: effectiveRole,
      ownerId: conv.owner_id,
      sitterId: conv.sitter_id,
      sitId: conv.sit_id,
      smallMissionId: conv.small_mission_id,
      unreadCount: conv.unread_count,
    })) return false;

    if (pill === "garde") return !!conv.sit_id;
    if (pill === "mission") return isMission;
    return true; // "all"
  });

  const displayConversations = filteredConversations.filter(conv => {
    if (!searchFilter.trim()) return true;
    const q = searchFilter.toLowerCase();
    const matchName = conv.other_user?.first_name?.toLowerCase().includes(q);
    const matchSit = conv.sit?.title?.toLowerCase().includes(q);
    return matchName || matchSit;
  });

  const showList = !activeConv || !onePane;
  const lookList = isMobile && isLookOn();
  const lookWaiting = displayConversations.filter((c) => c.unread_count > 0).length;
  const showThread = !!activeConv;

  // Une seule proposition d'appel vidéo active par conversation.
  const activeVideoInviteId = latestVideoInviteId(messages);
  // Lot VID1 : une série de propositions remplacées tient en une ligne.
  const hiddenCallMsgIds = hiddenSupersededMessageIds(messages as any, videoCalls);
  const hiddenAfter = new Map<string, number>();
  {
    let head: string | null = null;
    for (const m of messages) {
      if (hiddenCallMsgIds.has(m.id)) {
        if (head) hiddenAfter.set(head, (hiddenAfter.get(head) ?? 0) + 1);
      } else {
        head = m.id;
      }
    }
  }
  const callsById = new Map(videoCalls.map((c) => [c.id, c]));
  const liveCall = user ? bannerCall(videoCalls, user.id) : null;
  // « Marie-Christine » garde ses deux majuscules ; « votre contact » et « Ancien membre » restent tels quels.
  const otherShown = getMemberDisplayName(activeConv?.other_user ?? null, "votre contact");
  const otherFirst = otherShown === activeConv?.other_user?.first_name ? capitalizeFirstName(otherShown) : capitalize(otherShown);


  // Lot MSG6 : la suite à donner, assemblée sur place, sans envoi à une IA.
  const suite = user && activeConv ? nextStep({
    loaded: messagesLoadedFor === activeConv.id,
    partial: hasMoreMessages,
    userId: user.id,
    isOwner: activeConv.owner_id === user.id,
    firstName: activeConv.other_user?.first_name,
    sit: { id: activeConv.sit_id, status: activeConv.sit?.status, startDate: activeConv.sit?.start_date },
    applicationStatus: activeConv.application_status ?? null,
    messages,
  }) : null;

  if (loading) {
    return (
      <div className="flex h-screen overflow-hidden">
        <Head><meta name="robots" content="noindex, nofollow" /></Head>
        <div className={`${onePane ? "w-full" : "w-80 shrink-0 border-r border-border"} flex flex-col bg-card`}>
          <MessagesListSkeleton />
        </div>
        {!onePane && <div className="flex-1 bg-background" aria-hidden="true" />}
      </div>
    );
  }

  const pills: { value: ConvPill; label: string }[] = [
    { value: "all", label: "Tout" },
    { value: "garde", label: "Gardes" },
    { value: "mission", label: "Entraide" },
    { value: "archived", label: "Archivées" },
  ];

  const renderConvItem = (conv: Conversation) => {
    const hasUnread = conv.unread_count > 0;
    const appInfo = conv.application_status ? appStatusLabels[conv.application_status] : null;
    const isOwner = conv.owner_id === user?.id;
    const isMission = !!conv.small_mission_id;
    const hasSitContext = !!conv.sit_id;
    // Affiche le titre réel de l'annonce/mission (plus utile que « Votre annonce »).
    // Pour un échange privé (ni sit ni mission), pas de subtitle trompeur.
    const contextTitle = isMission
      ? (conv.small_mission?.title || "Coup de main")
      : hasSitContext
        ? (conv.sit?.title || (isOwner ? "Votre annonce" : "Vous avez postulé"))
        : null;
    const roleLabel = contextTitle;

    return (
      <div key={conv.id} className="group relative">
        <button
          type="button"
          onClick={() => {
            if (convListRef.current) {
              savedScrollRef.current = convListRef.current.scrollTop;
            }
            navigate(`/messages/${conv.id}`);
          }}
          className={`w-full flex items-start gap-3 px-4 py-3.5 pr-10 text-left transition-colors ${activeConv?.id === conv.id ? "bg-primary/10" : "hover:bg-primary/5"}`}
        >
          <div className="relative shrink-0">
            {getMemberAvatarUrl(conv.other_user) ? (
              <img src={avatarImageUrl(getMemberAvatarUrl(conv.other_user), 44)} alt="" width={44} height={44} loading="lazy" decoding="async" className="w-11 h-11 rounded-full object-cover" />
            ) : (
              <div className="w-11 h-11 rounded-full bg-secondary/[0.12] flex items-center justify-center text-secondary font-heading text-base">
                {getMemberInitial(conv.other_user)}
              </div>
            )}
            <ProAvatarBadge status={conv.other_user?.pro_status} size="sm" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className={`text-[15px] truncate capitalize ${hasUnread ? "font-semibold text-foreground" : "font-medium text-foreground"}`}>
                  {capitalize(getMemberDisplayName(conv.other_user, "Utilisateur"))}
                </span>
                {appInfo && !isMission && (
                  <span className={`${appInfo.className} rounded-full px-2 py-0.5 text-xs shrink-0`}>
                    {appInfo.label}
                  </span>
                )}
              </div>
              <span className="text-xs text-muted-foreground shrink-0">
                {formatListDate(conv.last_message?.created_at || conv.updated_at)}
              </span>
            </div>
            {roleLabel && (
              <p className="font-heading italic text-[12px] text-muted-foreground truncate mt-0.5">{roleLabel}</p>
            )}
            <div className="flex items-center justify-between gap-2 mt-1">
              {conv.last_message?.is_system ? (
                <p className={`text-sm truncate italic ${hasUnread ? "text-foreground/80" : "text-muted-foreground"}`}>
                  {conv.last_message?.content || ""}
                </p>
              ) : (
                <p className={`text-sm truncate ${hasUnread ? "text-foreground font-medium" : "text-muted-foreground"}`}>
                  {conv.last_message?.sender_id === user?.id ? "Vous : " : ""}
                  {conv.last_message ? (conv.last_message.content || "Photo") : "Conversation ouverte"}
                </p>
              )}
              {hasUnread && (
                <span className="bg-primary text-primary-foreground text-[10px] rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 shrink-0 font-semibold tabular-nums">
                  {conv.unread_count}
                </span>
              )}
            </div>
          </div>
        </button>
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); handleArchive(conv); }}
          className="absolute top-2 right-2 p-1 rounded hover:bg-accent opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-opacity"
          title={conv.archived_by.includes(user?.id || "") ? "Désarchiver" : "Archiver"}
          aria-label={conv.archived_by.includes(user?.id || "") ? "Désarchiver cette conversation" : "Archiver cette conversation"}
        >
          <Archive className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
        </button>
      </div>
    );
  };

  const renderLookItem = (conv: Conversation, i: number, arr: Conversation[]) => {
    const hasUnread = conv.unread_count > 0;
    const avatar = getMemberAvatarUrl(conv.other_user);
    const context = lookConversationContext(conv);
    return (
      <button
        key={conv.id}
        type="button"
        data-testid="conversation-look-row"
        onClick={() => {
          if (convListRef.current) savedScrollRef.current = convListRef.current.scrollTop;
          navigate(`/messages/${conv.id}`);
        }}
        className={`flex min-h-[84px] w-full items-center gap-3 py-2 text-left ${i < arr.length - 1 ? "border-b border-border" : ""}`}
      >
        {avatar ? (
          <img src={avatarImageUrl(avatar, 104)} alt="" width={52} height={52} loading="lazy" decoding="async" className="h-[52px] w-[52px] shrink-0 rounded-full object-cover" />
        ) : (
          <span aria-hidden="true" className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full bg-secondary/[0.12] font-heading text-lg text-secondary">
            {getMemberInitial(conv.other_user)}
          </span>
        )}
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-baseline justify-between gap-2">
            <span className={`truncate text-[18px] ${hasUnread ? "font-bold" : "font-semibold"} text-foreground`}>
              {capitalize(getMemberDisplayName(conv.other_user, "Utilisateur"))}
            </span>
            <span className="shrink-0 text-[15px] text-muted-foreground">{formatListDate(conv.last_message?.created_at || conv.updated_at)}</span>
          </span>
          {context && <span className="truncate text-[15px] font-semibold text-[#8A5D3B]">{context}</span>}
          <span className={`truncate text-[16px] ${hasUnread ? "text-foreground" : "text-muted-foreground"}`}>
            {conv.last_message?.sender_id === user?.id ? "Vous : " : ""}
            {conv.last_message ? (conv.last_message.content || "Photo") : "Conversation ouverte"}
          </span>
        </span>
        {hasUnread ? (
          <span className="h-3 w-3 shrink-0 rounded-full bg-secondary" aria-label={`${conv.unread_count} non lu${conv.unread_count > 1 ? "s" : ""}`} />
        ) : (
          <span className="w-3 shrink-0" aria-hidden="true" />
        )}
      </button>
    );
  };

  const renderGroup = (key: string, title: string, convs: Conversation[], unreadCount: number, _icon: React.ReactNode) => (
    <section key={key} aria-label={title} className="pt-5">
      <div className="px-4 pb-2 flex items-center gap-3">
        <span className="h-px w-3.5 bg-secondary/60" aria-hidden="true" />
        <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-secondary m-0 truncate flex-1">
          {title}
        </h2>
        {unreadCount > 0 && (
          <span
            className="bg-primary text-primary-foreground rounded-full min-w-[18px] h-[18px] px-1 text-[10px] flex items-center justify-center font-semibold shrink-0 tabular-nums"
            aria-label={`${unreadCount} non lu${unreadCount > 1 ? "s" : ""}`}
          >
            {unreadCount}
          </span>
        )}
      </div>
      {convs.map(renderConvItem)}
    </section>
  );


  // Group conversations by sit
  const groups = new Map<string, { title: string; convs: Conversation[]; unreadCount: number }>();
  const noSitGroup: Conversation[] = [];
  displayConversations.forEach(conv => {
    if (conv.sit_id && conv.sit?.title) {
      const existing = groups.get(conv.sit_id);
      if (existing) {
        existing.convs.push(conv);
        existing.unreadCount += conv.unread_count;
      } else {
        groups.set(conv.sit_id, { title: conv.sit.title, convs: [conv], unreadCount: conv.unread_count });
      }
    } else {
      noSitGroup.push(conv);
    }
  });

  // La barre supérieure collante de la coquille occupe déjà de la place au
  // dessus, dans le même flux : on la retranche de la hauteur du fil, sinon
  // le composer sort du bas de l'écran.
  return (
    <>
    <PageMeta title="Messages" description="Vos échanges avec les membres de Guardiens." noindex nofollow noCanonical />
    <div
      className={
        isMobile && !activeConv
          ? "flex flex-col md:h-screen md:flex-row md:overflow-hidden"
          : "flex h-[calc(100svh-var(--app-topbar-h,0px))] md:h-screen overflow-hidden"
      }
    >
      <Head><meta name="robots" content="noindex, nofollow" /></Head>

      {/* ═══ CONVERSATION LIST ═══ */}
      {showList && (
        <div className={`${onePane && activeConv ? "hidden" : ""} ${onePane ? "w-full" : "w-80 shrink-0 border-r border-border"} flex flex-col bg-card`}>
          <div className="sticky top-[var(--app-topbar-h,0px)] md:top-0 z-10 bg-card border-b border-border px-4 pt-3 pb-3 space-y-3">
            {lookList ? (
              <div className="flex flex-col gap-1" data-testid="messages-look-head">
                <h1 className="m-0 font-heading text-[26px] font-semibold leading-tight">{pill === "archived" ? "Conversations archivées" : "Messages"}</h1>
                {pill === "archived" ? (
                  <button type="button" onClick={() => setPill("all")} className="flex min-h-[44px] w-fit items-center text-[16px] font-semibold text-primary underline underline-offset-4">
                    Revenir aux conversations
                  </button>
                ) : lookWaiting > 0 ? (
                  <span className="text-[16px] text-muted-foreground">
                    {lookWaiting} {lookWaiting > 1 ? "conversations attendent" : "conversation attend"} votre lecture
                  </span>
                ) : null}
              </div>
            ) : (
              <>
            {/* Titre Playfair + rôle */}
            <div className="flex items-end justify-between gap-2">
              <h1 className="font-heading text-[20px] font-semibold leading-tight truncate">Vos échanges</h1>
              <span className="text-[12px] text-muted-foreground truncate shrink-0 pb-0.5">
                {effectiveRole === "owner" ? "Espace propriétaire" : "Espace gardien"}
              </span>
            </div>

            {/* Recherche pilule (uniquement si >=5 conversations) */}
            {conversations.length >= 5 && (
              <Input
                value={searchFilter}
                onChange={e => setSearchFilter(e.target.value)}
                placeholder="Filtrer par annonce ou prénom…"
                aria-label="Filtrer les conversations par annonce ou prénom"
                className="h-9 text-xs rounded-full w-full bg-background"
              />
            )}

            {/* Pills compactes */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              <div className="flex gap-1.5 shrink-0" role="tablist" aria-label="Filtrer les conversations">
                {pills.map(p => (
                  <button
                    key={p.value}
                    type="button"
                    role="tab"
                    aria-selected={pill === p.value}
                    onClick={() => setPill(p.value)}
                    className={`rounded-full px-3 py-1 text-xs leading-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      pill === p.value
                        ? "bg-primary/10 text-primary font-medium"
                        : "border border-border text-muted-foreground hover:border-primary"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
              </>
            )}
          </div>

          {unavailableConvId && !activeConv && (
            <div
              role="status"
              data-testid="conversation-other-account"
              className="mx-4 mt-3 rounded-xl border border-border bg-background p-4 space-y-3"
            >
              <h2 className="font-heading text-[16px] font-semibold leading-snug">
                Cette conversation est rattachée à un autre compte
              </h2>
              <p className="text-sm text-muted-foreground">
                Vous êtes connecté avec {user?.email || "un autre compte"}. Pour la lire, connectez-vous avec le compte qui a reçu l'email.
              </p>
              <div className="flex flex-col gap-2">
                <Button
                  className="min-h-[44px]"
                  onClick={async () => {
                    const next = `/messages/${unavailableConvId}`;
                    setUnavailableConvId(null);
                    await logout();
                    navigate(`/login?redirect=${encodeURIComponent(next)}`, { replace: true });
                  }}
                >
                  Changer de compte
                </Button>
                <Button
                  variant="outline"
                  className="min-h-[44px]"
                  onClick={() => {
                    setUnavailableConvId(null);
                    navigate("/messages", { replace: true });
                  }}
                >
                  Rester sur ce compte
                </Button>
              </div>
            </div>
          )}

          <div
            ref={(el) => {
              convListRef.current = el;
              // Restore scroll position when list is re-shown (mobile back navigation)
              if (el && savedScrollRef.current > 0) {
                el.scrollTop = savedScrollRef.current;
              }
            }}
            className={
              isMobile
                ? "pb-[calc(var(--bottom-nav-h,0px)+1rem+env(safe-area-inset-bottom))]"
                : "flex-1 overflow-y-auto overflow-x-hidden md:pb-0"
            }
            role="region"
            aria-label="Liste des conversations"
          >
            {listFailed && conversations.length === 0 ? (
              <div className="p-4">
                <LoadFailed what="Vos conversations n'ont pas pu s'afficher." onRetry={() => { setLoading(true); void loadConversations(); }} />
              </div>
            ) : displayConversations.length === 0 ? (
              <div className="p-4">
                {pill === "archived" ? (
                  <EmptyState illustration="sleepingCat" title="Vos conversations archivées" description="Elles se rangent ici quand vous les archivez." />
                ) : (
                  <EmptyState
                    illustration={isMobile ? "emptyMailbox" : undefined}
                    title={pill === "mission" ? "Vos échanges d'entraide" : pill === "garde" ? "Vos échanges de garde" : "Vos conversations commencent ici"}
                    description={pill === "mission"
                      ? "Ils s'affichent ici dès qu'un voisin vous répond ou que vous proposez un coup de main."
                      : "Vos conversations avec les gardiens et propriétaires s'affichent ici."}
                    actionLabel={pill === "mission" ? "Voir l'entraide" : "Découvrir les annonces"}
                    actionTo={pill === "mission" ? "/petites-missions" : "/search"}
                  />
                )}
              </div>
            ) : lookList ? (
              <div className="flex flex-col px-4" data-testid="messages-look-list">
                {(() => {
                  const ordered = lookConversationOrder(displayConversations);
                  const shown = lookShowAll ? ordered : ordered.slice(0, LOOK_MESSAGES_FIRST);
                  return (
                    <>
                      {shown.map(renderLookItem)}
                      {ordered.length > shown.length && (
                        <button
                          type="button"
                          onClick={() => setLookShowAll(true)}
                          data-testid="messages-look-more"
                          className="mt-3 flex min-h-[52px] w-full items-center justify-center rounded-xl border border-dashed border-[#CFC4B3] text-[17px] font-semibold text-foreground"
                        >
                          Conversations plus anciennes ({ordered.length - shown.length})
                        </button>
                      )}
                      {pill !== "archived" && (
                        <button type="button" onClick={() => setPill("archived")} className="mt-2 flex min-h-[48px] w-fit items-center text-[16px] text-muted-foreground underline underline-offset-4">
                          Conversations archivées
                        </button>
                      )}
                    </>
                  );
                })()}
              </div>
            ) : effectiveRole === "sitter" ? (
              <>{displayConversations.map(renderConvItem)}</>
            ) : (
              <>
                {Array.from(groups.entries()).map(([sitId, g]) =>
                  renderGroup(sitId, g.title, g.convs, g.unreadCount, <Home className="h-3.5 w-3.5 text-muted-foreground shrink-0" />)
                )}
                {noSitGroup.length > 0 &&
                  renderGroup("no-sit", "Autres échanges", noSitGroup, noSitGroup.reduce((s, c) => s + c.unread_count, 0), <HeartHandshake className="h-3.5 w-3.5 text-muted-foreground shrink-0" />)
                }
              </>
            )}
          </div>
        </div>
      )}

      {/* ═══ MESSAGE THREAD ═══ */}
      {showThread ? (
        <div className={`${onePane ? "w-full" : "flex-1"} min-w-0 flex flex-col bg-background relative`}>
          <ConversationHeader
            conv={activeConv}
            userId={user?.id}
            userRole={effectiveRole}
            isMobile={onePane}
            onBack={closeConv}
            onArchive={() => activeConv && handleArchive(activeConv)}
            onActionDone={() => { loadConversations(); if (activeConv) loadMessages(activeConv.id); }}
            otherUserRating={activeConv.other_user_rating}
            isFounder={activeConv.other_user?.is_founder || false}
            isEmergencySitter={activeConv.other_user_is_emergency}
            onBlock={() => {
              closeConv();
              loadConversations();
            }}
          />

          {activeConv.small_mission_id && user?.id && activeConv.other_user?.id && (
            <MissionChooseBanner
              missionId={activeConv.small_mission_id}
              userId={user.id}
              otherUserId={activeConv.other_user.id}
              otherFirstName={activeConv.other_user.first_name}
              onChosen={() => { loadConversations(); loadMessages(activeConv.id); }}
            />
          )}

          {liveCall && (
            <Link
              to={`/appel/${liveCall.id}`}
              className="flex min-h-[52px] items-center gap-2.5 border-b border-[#C9DCCF] bg-[#E3EDE6] px-4 text-foreground"
              data-testid="video-call-banner"
            >
              <Video className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
              <span className="flex-1 text-[15px]">
                <b>Appel avec {otherFirst}</b> {liveCall.is_now ? "maintenant" : relativeWhen(new Date(liveCall.slot_at))}
              </span>
              <span className="text-[15px] font-bold text-primary">Rejoindre</span>
            </Link>
          )}

          {/* Messages with day separators */}
          <div
            ref={messagesScrollRef}
            onScroll={handleMessagesScroll}
            className="flex-1 overflow-y-auto space-y-0 pb-4 bg-background"
            role="log"
            aria-live="polite"
            aria-relevant="additions"
            aria-label="Historique des messages"
          >
            <ContactSharingNotice conversationId={activeConv.id} />

            {(activeConv.sit?.status === "confirmed" || activeConv.sit?.status === "in_progress") && activeConv.sit?.property_id && (
              <HouseGuideBlock
                propertyId={activeConv.sit.property_id}
                ownerFirstName={activeConv.owner_id === user?.id ? null : (activeConv.other_user?.first_name ?? null)}
              />
            )}

            <div className="p-4 space-y-1" data-alma-safe-area>
              {messages.length === 0 && !hasMoreMessages && (
                <div className="flex flex-col items-center justify-center py-16 px-6 text-center gap-3">
                  <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center" aria-hidden="true">
                    <MessageCircle className="h-6 w-6 text-primary/50" strokeWidth={1.5} aria-hidden="true" />
                  </div>
                  <p className="text-sm font-medium text-foreground">Démarrez la conversation</p>
                  <p className="text-xs text-muted-foreground max-w-[220px] leading-relaxed">
                    Présentez-vous et dites en quelques mots ce qui vous a amené à contacter {capitalize(getMemberDisplayName(activeConv.other_user, "cette personne"))}.
                  </p>
                </div>
              )}
              {hasMoreMessages && (
                <div className="flex justify-center py-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={loadOlderMessages}
                    disabled={loadingMoreMessages}
                    className="text-xs text-muted-foreground gap-2"
                  >
                    {loadingMoreMessages && <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />}
                    {loadingMoreMessages ? "Chargement…" : "Voir messages plus anciens"}
                  </Button>
                </div>
              )}
              {messages.map((msg, idx) => {
                const prevMsg = idx > 0 ? messages[idx - 1] : null;
                const showDaySep = !prevMsg || !isSameDay(new Date(msg.created_at), new Date(prevMsg.created_at));
                const isMe = msg.sender_id === user?.id;

                const nextMsg = idx < messages.length - 1 ? messages[idx + 1] : null;
                // Dernière bulle du groupe : expéditeur différent ou dernier message ou day sep suivant
                const isLastInGroup = !nextMsg || nextMsg.sender_id !== msg.sender_id || !isSameDay(new Date(msg.created_at), new Date(nextMsg.created_at));

                if (hiddenCallMsgIds.has(msg.id)) return null;
                const callId = (msg.metadata as { kind?: string; call_id?: string } | null)?.kind === "video_call"
                  ? (msg.metadata as { call_id?: string }).call_id
                  : undefined;
                if (callId && user) {
                  return (
                    <div key={msg.id}>
                      {showDaySep && <DaySeparator date={msg.created_at} />}
                      <VideoCallCard
                        call={callsById.get(callId)}
                        userId={user.id}
                        otherFirstName={otherFirst}
                        hiddenCount={hiddenAfter.get(msg.id) ?? 0}
                        onChanged={() => { void reloadVideoCalls(); loadConversations(); }}
                        onOtherTime={(id) => { setVideoAnswerCallId(id); setVideoSheetOpen(true); }}
                        onNewProposal={() => { setVideoAnswerCallId(null); setVideoSheetOpen(true); }}
                      />
                    </div>
                  );
                }

                return (
                  <div key={msg.id}>
                    {showDaySep && <DaySeparator date={msg.created_at} />}
                    <div className={isLastInGroup ? "pb-2" : "pb-0.5"}>
                      <MessageBubble
                        msg={msg}
                        isMe={isMe}
                        isLastInGroup={isLastInGroup}
                        readerRole={activeConv.owner_id === user?.id ? "proprio" : "gardien"}
                        canSaveToGallery={canSaveToGallery && isMe && !!msg.photo_url}
                        isInGallery={!!msg.photo_url && galleryUrls.has(msg.photo_url)}
                        savingToGallery={!!msg.photo_url && savingGalleryUrl === msg.photo_url}
                        onSaveToGallery={handleSaveToGallery}
                        videoInviteState={isVideoInvite(msg) ? videoInviteState(msg, activeVideoInviteId) : undefined}
                      />

                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Scroll-to-bottom FAB */}
          {showScrollBtn && (
            <button
              type="button"
              onClick={scrollToBottom}
              aria-label="Défiler jusqu'aux derniers messages"
              style={{ bottom: "calc(var(--composer-h, 66px) + 14px)" }}
              className="absolute right-4 z-10 bg-card border border-border shadow-md rounded-full w-10 h-10 flex items-center justify-center text-muted-foreground hover:bg-accent transition-all"
            >
              <ChevronDown className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>
          )}

          {/* Input or Paywall, only gate sit conversations for non-subscribed sitters */}
          {effectiveRole === "sitter" && !hasAccess && !activeConv.small_mission_id ? (
            <div className="border-t border-border bg-background p-4 mb-16 md:mb-0">
              <div className="bg-secondary/[0.12] border border-secondary/30 rounded-2xl p-4">
                <p className="font-heading text-[16px] font-semibold text-foreground">
                  Cette conversation vous attend.
                </p>
                <p className="text-[12.5px] text-muted-foreground mt-1 leading-relaxed">
                  L'espace gardien ouvre les réponses aux annonces de garde.
                </p>
                <Link
                  to="/mon-abonnement"
                  className="inline-block mt-2 text-[12px] font-bold text-primary hover:underline"
                >
                  Voir mon accès
                </Link>
              </div>
            </div>
          ) : (
            <>
              {threadFailedFor === activeConv.id && messagesLoadedFor !== activeConv.id && (
                <div className="p-4">
                  <LoadFailed what="Vos messages n'ont pas pu s'afficher." onRetry={() => void loadMessages(activeConv.id)} />
                </div>
              )}
              {messagesLoadedFor === activeConv.id && messages.length === 0 && user && activeConv.other_user?.id && (activeConv.sit_id || activeConv.small_mission_id) && (
                <AlmaMessageOpener
                  audience={activeConv.owner_id === user.id ? "owner" : "sitter"}
                  otherFirstName={activeConv.other_user?.first_name}
                  sitId={activeConv.sit_id}
                  missionId={activeConv.small_mission_id}
                  otherUserId={activeConv.other_user.id}
                  onDraftReady={(text) => {
                    setNewMessage(text);
                    almaDraftRef.current = { convId: activeConv.id, text, moment: "premier_message" };
                  }}
                />
              )}
              {user && activeConv.owner_id === user.id && messages.length > 0 && (
                <AlmaStagnantConversationWhisper
                  conversationId={activeConv.id}
                  audience="owner"
                  otherFirstName={activeConv.other_user?.first_name ?? null}
                  messages={messages}
                  applicationStatus={activeConv.application_status ?? null}
                  sitStartDate={activeConv.sit?.start_date ?? null}
                  onProposeMeeting={(tpl) => {
                    setNewMessage(tpl);
                    setTimeout(() => {
                      const ta = document.querySelector<HTMLTextAreaElement>(
                        'textarea[placeholder], textarea',
                      );
                      ta?.focus();
                    }, 0);
                  }}
                />
              )}
              <MessageComposer
              top={suite && user && (
                <NextStep
                  key={`${activeConv.id}-${suite}`}
                  step={suite}
                  name={otherFirst}
                  asked={suite === "reply" ? questionsFrom(messages.filter((m) => !m.is_system && m.sender_id !== user.id).map((m) => m.content)) : []}
                  startDate={activeConv.sit?.start_date}
                  endDate={activeConv.sit?.end_date}
                  onSend={async (text, prepared) => {
                    const sent = await sendOnce(text, false);
                    if (sent) trackCowrite("sent", STEP_MOMENT[suite], { edited: cowriteEdited(prepared, text) });
                    return sent;
                  }}
                  onCall={() => { setVideoAnswerCallId(null); setVideoSheetOpen(true); }}
                />
              )}
              value={newMessage}
              onChange={setNewMessage}
              onSend={handleSend}
              onProposeVideoCall={() => { setVideoAnswerCallId(null); setVideoSheetOpen(true); }}
              videoLabel={!isMobile}

              onPickPhoto={async (file) => {
                if (!user || !activeConv) return;
                // Échec définitif : mesure + formulation unique (le rejet de
                // loadImage est un ProgressEvent sans message exploitable).
                const fail = (stage: UploadFailureStage, err: unknown) => {
                  void trackEvent("message_photo_upload_failed", {
                    metadata: uploadFailureMetadata(file, stage, err),
                  });
                  toast({ title: t("upload.photo_failed"), variant: "destructive" });
                };
                // Compression avant envoi (1200 px, repli dégradé 768 px) : jamais de brut.
                let toUpload: File;
                try {
                  toUpload = await compressMessagePhotoFile(file);
                } catch (err) {
                  fail("compress", err);
                  return;
                }
                const ext = toUpload.name.split(".").pop();
                // Le premier segment DOIT etre l'identifiant utilisateur :
                // les regles de securite du stockage l'exigent.
                const path = `${user.id}/messages/${activeConv.id}/${Date.now()}.${ext}`;
                const { error } = await supabase.storage.from("property-photos").upload(path, toUpload);
                if (error) { fail("upload", error); return; }
                const { data: urlData } = supabase.storage.from("property-photos").getPublicUrl(path);
                const { error: insertError } = await supabase.from("messages").insert({
                  conversation_id: activeConv.id, sender_id: user.id, content: "", photo_url: urlData.publicUrl,
                });
                if (insertError) { fail("persist", insertError); return; }
                await saveQuietly(supabase.from("conversations").update({ updated_at: new Date().toISOString() }).eq("id", activeConv.id), "conversation-date");
                loadConversations();
              }}
              sending={sending}
            />
            </>
          )}

          {user && activeConv.other_user?.id && (
            <VideoCallSheet
              open={videoSheetOpen}
              onOpenChange={setVideoSheetOpen}
              conversationId={activeConv.id}
              otherFirstName={otherFirst}
              context={activeConv.sit_id ? "garde" : activeConv.small_mission_id ? "entraide" : "autre"}
              answerCallId={videoAnswerCallId}
              onSent={() => { loadMessages(activeConv.id); void reloadVideoCalls(); loadConversations(); }}
            />
          )}
        </div>
      ) : !onePane ? (
        /* Empty state desktop, gouache emptyMailbox conforme à la charte */
        <div className="flex-1 flex flex-col items-center justify-center h-full bg-background">
          {(() => {
            const isOwnerActive = effectiveRole === "owner";
            const emptyActionLabel = pill === "mission"
              ? "Voir l'entraide"
              : isOwnerActive
                ? "Trouver un gardien"
                : "Rechercher une annonce";
            const emptyActionTo = pill === "archived"
              ? undefined
              : pill === "mission"
                ? "/petites-missions"
                : isOwnerActive
                  ? "/recherche-gardiens"
                  : "/search";
            return (
              <EmptyState
                illustration="emptyMailbox"
                title="Vos échanges"
                description="Sélectionnez une conversation ou lancez une recherche pour démarrer un échange."
                actionLabel={emptyActionLabel}
                actionTo={emptyActionTo}
              />
            );
          })()}
        </div>
      ) : null}
    </div>
    </>
  );
};

export default Messages;
