/**
 * <AlmaDock />, la conversation avec Alma et ses bulles.
 *
 * Lot ALM14 (30/12/2026) : plus de pastille flottante. On ouvre Alma par son
 * portrait dans l'en-tête, par « Demander à Alma » dans le menu, ou depuis
 * l'accueil (`AlmaEntry`, `AlmaHomeLine`, évènement `alma:open-dock`).
 *
 * Lot ALM16 (30/12/2026) : repliée par défaut. Rien ne s'affiche de soi-même,
 * un point sur le portrait dit qu'elle a un mot. Un toucher ouvre une petite
 * demande (`AlmaQuickAsk`, écrire ou parler) ; la conversation vient avec la réponse.
 *
 * Ne change AUCUNE logique du scheduler (canEmit, queue, dismissCurrent).
 */
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLocation, useNavigate } from "@/lib/router-compat";
import { isAlmaBubbleHiddenOn } from "@/lib/alma/bubbleVisibility";
import { almaGreeting, almaOpeningIdeas } from "@/lib/alma/openingIdeas";

import { openAlmaConversation, sendAlmaMessage, sendAlmaReplyChip } from "@/lib/alma/conversation-store";
import { AlmaConversation } from "./AlmaConversation";
import { useAlmaJournal } from "@/hooks/useAlmaJournal";
import type { AlmaJournalEntry } from "@/lib/alma/journal";
import {
  getAlmaConversationState,
  setAlmaMoodContext,
  subscribeAlmaConversation,
} from "@/lib/alma/conversation-store";
import { autoDismissDelay, shouldScheduleAutoDismiss } from "@/lib/alma/auto-dismiss";
import { resolvePanelLine } from "@/lib/alma/dock-panel";
import {
  ALMA_COMPOSER_INTRO_STORAGE_KEY,
  promptSurfaceFromPath,
  resolveVariedStarters,
  rememberStarters,
  ALMA_STARTERS_RECENT_KEY,
  shouldShowComposerIntro,
} from "@/lib/alma/prompt-starters";

import { cn } from "@/lib/utils";
import { formatFirstName } from "@/lib/formatFirstName";
import { useAlmaMood } from "@/hooks/useAlmaMood";
import { useAlma } from "@/contexts/AlmaContext";
import { useAlmaFrequency } from "@/hooks/useAlmaFrequency";
import { useAlmaInstallSuggestion } from "@/hooks/usePwaInstall";
import { useAlmaEvolution, type AlmaStage } from "@/hooks/useAlmaEvolution";
import { useAlmaBond } from "@/hooks/useAlmaBond";
import { useAlmaMoment } from "@/hooks/useAlmaMoment";
import { bondHeaderLine, todayParis } from "@/lib/alma/bond";
import { AlmaMomentBubble } from "./AlmaMomentBubble";
import AlmaQuickAsk from "./AlmaQuickAsk";
import { profileNudgeAllowed } from "@/lib/alma/profileNudge";
import { useAuth } from "@/contexts/AuthContext";
import { trackEvent } from "@/lib/analytics";
import { resolveAlmaCtaHref } from "@/lib/alma/cta-actions";
import { replyChipForWhisper } from "@/lib/alma/peekReply";
import type { AlmaWhisper as AlmaWhisperT, AlmaDismissReason } from "@/lib/alma/whisper-types";
import {
  ALMA_OPEN_DOCK_EVENT,
  setAlmaDockListening,
  setAlmaHasWord,
  setAlmaPanelOpen,
  takePendingAlmaOpen,
  type AlmaDockOpenDetail,
} from "@/lib/alma/dock-events";


// Libellé court affiché dans l'en-tête du panneau. La clé technique « complice »
// est conservée pour la rétrocompat BDD, seul le rendu FR change en « Proche ».
const STAGE_SHORT_LABEL: Record<AlmaStage, string> = {
  nouvelle: "Nouvelle",
  eveillee: "Éveillée",
  complice: "Proche",
  fidele: "Fidèle",
};


interface Proposition {
  message: string;
  ctaLabel: string;
  ctaTo: string;
}

function buildProposition(
  evolution: ReturnType<typeof useAlmaEvolution>["data"],
  activeRole: "owner" | "sitter",
): Proposition | null {
  if (!evolution) return null;
  const { signals } = evolution;

  if (profileNudgeAllowed(signals.profileCompletion)) {
    return {
      message: "Complétons votre profil pour qu'Alma vous accompagne mieux.",
      ctaLabel: "Compléter mon profil",
      ctaTo: activeRole === "sitter" ? "/profile" : "/owner-profile",
    };
  }
  if (!signals.identityVerified) {
    return {
      message: "Vérifions votre identité pour rassurer la communauté.",
      ctaLabel: "Vérifier mon identité",
      ctaTo: "/settings?section=security&src=alma_dock",
    };
  }
  if (activeRole === "owner") {
    if (signals.hasDraftSit) {
      return {
        message: "Reprenons votre brouillon d'annonce, il n'attend que vous.",
        ctaLabel: "Reprendre le brouillon",
        ctaTo: "/sits",
      };
    }
    if (signals.publishedSitsCount === 0 && signals.allSitsCount === 0) {
      return {
        message: "Publions votre première annonce pour trouver une personne de confiance.",
        ctaLabel: "Publier une annonce",
        ctaTo: "/sits/create",
      };
    }
  } else {
    if (signals.applicationsCount === 0) {
      return {
        message: "Trouvons une garde qui vous ressemble près de chez vous.",
        ctaLabel: "Voir les annonces",
        ctaTo: "/annonces",
      };
    }
  }
  // Aucune proposition de repli : l'ancien CTA vers /conseils doublonnait
  // avec « Un conseil ? » du menu. Sans signal, le panneau affiche l'humeur.
  return null;
}



function useIsRadixModalOpen(): boolean {
  const [isOpen, setIsOpen] = useState(false);
  useEffect(() => {
    if (typeof document === "undefined") return;
    const compute = () => {
      // On ne considère comme "modale bloquante" que les vraies dialog /
      // alertdialog Radix. Les DropdownMenu / Popover (role="menu") ne
      // doivent PAS démonter le dock, sinon le menu d'Alma se ferme
      // instantanément à l'ouverture et ses items deviennent incliquables.
      const openDialogs = Array.from(
        document.querySelectorAll<HTMLElement>('[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"]'),
      );
      const hasOpenDialog = openDialogs.some(
        (dialog) => dialog.dataset.almaConversationDialog !== "true",
      );
      setIsOpen(hasOpenDialog);
    };

    compute();
    const mo = new MutationObserver(compute);
    mo.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-state", "data-scroll-locked"],
    });
    return () => mo.disconnect();
  }, []);
  return isOpen;
}

// Source unique : `src/lib/alma/surfaces.ts`, partagée avec le diagnostic admin.
export { surfaceFromPath } from "@/lib/alma/surfaces";
import { surfaceFromPath } from "@/lib/alma/surfaces";
import { factSeenPayload, firstDisplayOf, isHumorFact } from "@/lib/alma/factDisplay";
import { markHumorShown } from "@/lib/alma/factSurfaces";
import { whisperPanelMessage } from "@/lib/alma/whisper-triggers";
import { markGoogleReviewInviteRead } from "@/lib/alma/googleReview";

/**
 * Retour visible de la dictée : écoute en cours, transcription en cours,
 * et message d'échec renvoyé par la fonction quand il existe.
 */
export function VoiceStatusLine({
  status,
  error,
}: {
  status: "idle" | "recording" | "transcribing";
  error: string | null;
}) {
  return (
    <div aria-live="polite" className="mt-1 min-h-[16px] px-1">
      {status === "recording" && (
        <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <span className="h-2 w-2 rounded-full bg-destructive animate-pulse" />
          Je vous écoute
        </p>
      )}
      {status === "transcribing" && (
        <p className="text-[11px] text-muted-foreground">Je transcris</p>
      )}
      {status === "idle" && error && (
        <p className="text-[11px] text-muted-foreground">{error}</p>
      )}
    </div>
  );
}


export function AlmaDock() {
  // Défense en profondeur : ne rien monter pour un visiteur anonyme, même
  // si le composant est appelé hors AppLayout par régression.
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return null;
  return <AlmaDockInner />;
}

function AlmaDockInner() {
  const { currentWhisper, dismissCurrent, requestNextTip, quietToday } = useAlma();
  const { frequency, loading: frequencyLoading } = useAlmaFrequency();
  const { activeRole, user } = useAuth();
  const userId = user?.id ?? null;

  const { data: evolution } = useAlmaEvolution();
  const isModalOpen = useIsRadixModalOpen();
  const location = useLocation();
  const navigate = useNavigate();

  const [expanded, setExpanded] = useState(false);
  // Lot A7 : le lien avec Alma (en-tête et bulle de moment). Lu hors du
  // tableau de bord ou panneau ouvert, pour garder le budget de /dashboard.
  const noBubbleHere = isAlmaBubbleHiddenOn(location.pathname);
  const { bond } = useAlmaBond(expanded || !noBubbleHere);
  const bondLine = bondHeaderLine(bond, todayParis());
  const moment = useAlmaMoment({
    userId,
    bond,
    frequency,
    frequencyLoading,
    role: activeRole === "owner" ? "owner" : "sitter",
    enabled: !expanded && !noBubbleHere && !frequencyLoading && !quietToday,
  });
  const [userCollapsed, setUserCollapsed] = useState(false);
  // Lot ALM16 : la petite demande, ouverte par un toucher sur le portrait ou le menu.
  const [quick, setQuick] = useState(false);
  // Ordinateur : à côté du menu, ou sous le portrait des pages publiques. Téléphone : sous l'en-tête (classes).
  const [quickPlace, setQuickPlace] = useState<CSSProperties | undefined>();
  const [entryContext, setEntryContext] = useState<AlmaDockOpenDetail | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  // Fil de conversation, stocké hors React pour survivre au démontage du
  // dock provoqué par une modale Radix.
  const conversation = useSyncExternalStore(
    subscribeAlmaConversation,
    getAlmaConversationState,
  );
  useAlmaInstallSuggestion(!quietToday && !frequencyLoading && frequency !== "silent" && !isModalOpen && !conversation.open);

  // Humeur du jour. Elle colore la ligne du panneau, l'avatar, et elle est
  // transmise à la conversation pour qu'Alma parle de l'humeur affichée.
  const almaMood = useAlmaMood({
    silent: frequency === "silent",
    conversationOpen: conversation.open,
  });

  useEffect(() => {
    setAlmaMoodContext({ mood: almaMood.chatMood, line: almaMood.chatLine });
  }, [almaMood.chatMood, almaMood.chatLine]);

  // Auto-timer d'auto-dismiss pour le whisper courant.
  const timerRef = useRef<number | null>(null);
  const remainingRef = useRef<number>(0);
  const startedAtRef = useRef<number>(0);
  const pausedRef = useRef<boolean>(false);

  const isSilent = frequency === "silent";

  // Lot ALM16 : un whisper ne s'affiche plus de lui-même, il attend derrière le point du portrait.
  useEffect(() => {
    if (currentWhisper) setUserCollapsed(false);
    else if (userCollapsed) setExpanded(false);
  }, [currentWhisper?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Lot ALM14 : la porte d'entrée (portrait, menu, accueil) passe par cet évènement. Un geste
  // fait avant que ce composant soit chargé est repris au montage.
  const openRef = useRef<(detail: AlmaDockOpenDetail) => void>(() => undefined);
  useEffect(() => {
    const onOpen = (event: Event) => openRef.current((event as CustomEvent<AlmaDockOpenDetail>).detail ?? {});
    window.addEventListener(ALMA_OPEN_DOCK_EVENT, onOpen);
    setAlmaDockListening(true);
    const waiting = takePendingAlmaOpen();
    if (waiting) openRef.current(waiting);
    return () => {
      setAlmaDockListening(false);
      window.removeEventListener(ALMA_OPEN_DOCK_EVENT, onOpen);
    };
  }, []);

  const doDismiss = useCallback(
    (reason: AlmaDismissReason, actionId?: string) => {
      dismissCurrent(reason, actionId);
    },
    [dismissCurrent],
  );


  // Lot ALM16 : un mot resté replié vaut pour la page où il est né. Il part avec elle.
  const pathRef = useRef(location.pathname);
  useEffect(() => {
    if (pathRef.current === location.pathname) return;
    pathRef.current = location.pathname;
    setQuick(false);
    if (currentWhisper && !expanded) doDismiss("navigation");
  }, [location.pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-dismiss timer (20s défaut, ou whisper.autoDismissMs).
  // Une conversation ouverte suspend ce timer : le message reste à l'écran,
  // il est devenu le premier message du fil.
  useEffect(() => {
    if (
      !shouldScheduleAutoDismiss({
        hasWhisper: !!currentWhisper,
        conversationOpen: conversation.open || !expanded,
      })
    ) {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = null;
      return;
    }
    const total = autoDismissDelay(currentWhisper?.autoDismissMs);
    suspendedRef.current = false;
    pausedRef.current = false;
    remainingRef.current = total;

    startedAtRef.current = Date.now();
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => doDismiss("timeout"), total);
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = null;
    };
  }, [currentWhisper?.id, conversation.open, expanded, doDismiss]); // eslint-disable-line react-hooks/exhaustive-deps

  const pauseTimer = () => {
    if (pausedRef.current || !timerRef.current) return;
    const elapsed = Date.now() - startedAtRef.current;
    remainingRef.current = Math.max(0, remainingRef.current - elapsed);
    window.clearTimeout(timerRef.current);
    timerRef.current = null;
    pausedRef.current = true;
  };
  const resumeTimer = () => {
    // N5 : dès que la personne a touché le champ, le compte à rebours ne
    // repart jamais. Elle est en train d'écrire, Alma attend.
    if (suspendedRef.current) return;
    if (!pausedRef.current || !currentWhisper) return;
    pausedRef.current = false;
    startedAtRef.current = Date.now();
    timerRef.current = window.setTimeout(
      () => doDismiss("timeout"),
      remainingRef.current > 0 ? remainingRef.current : 20_000,
    );
  };

  // Suspension définitive du compte à rebours, déclenchée par le focus du
  // champ ou la première frappe.
  const suspendedRef = useRef(false);
  const suspendAutoDismiss = useCallback(() => {
    suspendedRef.current = true;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = null;
    pausedRef.current = true;
  }, []);

  // Entonnoir de découvrabilité (N6). Une mesure par ouverture de panneau.
  const [focusSignal, setFocusSignal] = useState(0);
  const composerSeenRef = useRef(false);
  const composerFocusedRef = useRef(false);
  const composerTypedRef = useRef(false);


  

  // Résolution du CTA principal (route interne le cas échéant).
  const whisper: AlmaWhisperT | null = (() => {
    if (!currentWhisper) return null;
    const ctaAction = (currentWhisper.metadata as any)?.cta_action as string | undefined;
    const href = resolveAlmaCtaHref(ctaAction);
    if (href && currentWhisper.primaryAction) {
      return {
        ...currentWhisper,
        primaryAction: {
          ...currentWhisper.primaryAction,
          onClick: () => navigate(href),
        },
      };
    }
    return currentWhisper;
  })();

  // Lot ALMA1 : comptage à l'affichage réel. Un aperçu rendu, ou le panneau
  // ouvert sur le murmure, compte une fois par murmure ; un fait compté vu
  // porte son mode d'affichage, une blague montrée ferme l'humour de la visite.
  // Lot ALMA2 : fenêtre ouverte, rien n'est rendu : rien n'est compté vu.
  const dockRendered = !isModalOpen;
  const peekVisible = dockRendered && quick && !!whisper && !expanded;
  const panelShowsWhisper = dockRendered && expanded && !!whisper && !entryContext?.instantLine;
  const peekTrackedRef = useRef<Set<string>>(new Set());
  const factSeenRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (!whisper) return;
    if (peekVisible && firstDisplayOf(peekTrackedRef.current, whisper.id)) {
      trackEvent("alma_whisper_peek_shown" as any, {
        metadata: {
          surface: surfaceFromPath(location.pathname, activeRole),
          whisper_type: whisper.type,
          // Lot ALMA4 : puce de réponse affichée avec l'aperçu, ou null.
          chip: replyChipForWhisper(whisper)?.kind ?? null,
        },
      });
    }
    const display = peekVisible ? "peek" : panelShowsWhisper ? "panel" : null;
    if (!display) return;
    const payload = factSeenPayload(whisper, display);
    if (!payload || !firstDisplayOf(factSeenRef.current, whisper.id)) return;
    trackEvent("alma_cultural_fact_seen", { metadata: { ...payload } });
    if (isHumorFact(payload)) markHumorShown();
  }, [peekVisible, panelShowsWhisper, whisper?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleAction = (onClick: () => void, actionId: string) => {
    if (!whisper) return;
    trackEvent("alma_whisper_action_clicked", {
      // Lot A2 : le fait d'origine d'une relance, pour mesurer chaque bouton.
      metadata: { whisper_type: whisper.type, action_id: actionId, fact_id: (whisper.metadata as any)?.fact_id ?? null },
    });
    onClick();
    doDismiss("action_clicked", actionId);
  };


  const restoreTriggerFocus = useCallback(() => {
    const trigger = triggerRef.current;
    triggerRef.current = null;
    window.requestAnimationFrame(() => {
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    });
  }, []);

  const rawProposition = !whisper && !isSilent ? buildProposition(evolution, activeRole) : null;
  // Ne jamais proposer une action qui pointe vers la page courante.
  const proposition = rawProposition && rawProposition.ctaTo.split(/[?#]/)[0] === location.pathname ? null : rawProposition;
  const stage = bond?.stage ?? evolution?.stage ?? null;
  const surface = surfaceFromPath(location.pathname, activeRole);

  // Une seule ligne de texte dans le panneau : le whisper prime, puis la
  // proposition contextuelle, puis l'humeur du jour.
  const panelLine = resolvePanelLine({
    whisperMessage: entryContext?.instantLine ?? whisperPanelMessage(whisper),
    propositionMessage: proposition?.message ?? null,
    moodLine: isSilent ? null : almaMood.line,
  });

  // Expose l'état déplié via un attribut body : le panneau réserve son
  // espace au lieu de chevaucher le contenu (règle globale sur #main-content
  // dans index.css, plus le opt-in [data-alma-safe-area] de /messages).
  useEffect(() => {
    if (typeof document === "undefined") return;
    if (expanded) {
      document.body.dataset.almaDockExpanded = "true";
      setAlmaPanelOpen(true);
    } else {
      delete document.body.dataset.almaDockExpanded;
    }
    return () => {
      setAlmaPanelOpen(false);
      delete document.body.dataset.almaDockExpanded;
    };
  }, [expanded]);

  // Ouverture du panneau tracée avec son origine (N6).
  openRef.current = (detail) => {
    if (location.pathname === "/alma") return; // La page d'Alma place le curseur elle-même.
    // Portrait et menu : la petite demande, sauf si l'on se parle déjà. Un second toucher la replie.
    const door = detail.origin === "header" || detail.origin === "menu" || detail.origin === "thread";
    if (door && !detail.subject && !detail.instantLine && !conversation.open && !expanded) {
      triggerRef.current = detail.trigger ?? null;
      setEntryContext(null);
      composerTypedRef.current = false;
      if (!quick) trackEvent("alma_quick_opened" as any, { metadata: { surface: surfaceFromPath(location.pathname, activeRole), origin: detail.origin, has_word: hasWord } });
      const r = detail.trigger?.getBoundingClientRect();
      setQuickPlace(
        !r || window.innerWidth < 768
          ? undefined
          : r.left < window.innerWidth / 2
            ? { left: r.right + 14, right: "auto", top: Math.max(12, Math.min(r.top - 8, window.innerHeight - 420)) }
            : { left: "auto", right: Math.max(16, window.innerWidth - r.right), top: r.bottom + 10 },
      );
      setQuick(!quick);
      return;
    }
    setQuick(false);
    triggerRef.current = detail.trigger ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    setEntryContext(detail);
    setExpanded(true);
    setUserCollapsed(false);
    composerSeenRef.current = false;
    composerFocusedRef.current = false;
    composerTypedRef.current = false;
    trackEvent("alma_dock_expanded" as any, {
      metadata: { surface: surfaceFromPath(location.pathname, activeRole), origin: detail.origin ?? "card" },
    });
    setFocusSignal((value) => value + 1);
  };
  const openPanel = useCallback(
    (origin: "reply_chip" | "quick", trigger?: HTMLElement | null) => {
      setQuick(false);
      triggerRef.current = trigger ?? (
        document.activeElement instanceof HTMLElement ? document.activeElement : null
      );
      setEntryContext(null);
      setExpanded(true);
      setUserCollapsed(false);
      composerSeenRef.current = false;
      composerFocusedRef.current = false;
      composerTypedRef.current = false;
      trackEvent("alma_dock_expanded" as any, {
        metadata: { surface: surfaceFromPath(location.pathname, activeRole), origin },
      });
      setFocusSignal((value) => value + 1);
    },
    [location.pathname, activeRole],
  );

  // Lot ALMA4 : puce de réponse sous l'aperçu d'un fait. Le panneau s'ouvre
  // sur le fait, la puce devient le message du membre, alma-chat répond par
  // son chemin scripté (aucun appel au modèle). Le murmure est clos : le
  // fait vit désormais dans le fil.
  const peekChip = replyChipForWhisper(whisper);
  // Lot ALMA4b : panneau ouvert par une puce, le fil commence par le fait ;
  // la page du jour reste de côté jusqu'à la fermeture.
  const [replyThread, setReplyThread] = useState(false);
  useEffect(() => {
    if (!expanded) setReplyThread(false);
  }, [expanded]);
  const onPeekChip = useCallback(
    (trigger: HTMLElement) => {
      if (!whisper || !peekChip) return;
      const surface = surfaceFromPath(location.pathname, activeRole);
      trackEvent("alma_whisper_reply_clicked", {
        metadata: { chip: peekChip.kind, fact_id: peekChip.factId, fact_type: peekChip.factType, surface },
      });
      const factText = whisper.message;
      openPanel("reply_chip", trigger);
      void sendAlmaReplyChip({
        factText,
        chipLabel: peekChip.label,
        factId: peekChip.factId,
        surface,
        activeRole: activeRole === "owner" ? "owner" : "sitter",
      });
      // Lot ALMA4b : aucun identifiant d'action. Une réponse d'un geste est
      // une parole, pas une action du murmure : elle reste hors du « taux
      // d'action » des murmures (admin_a10_whisper_stats compte action_taken)
      // et se lit sur alma_whisper_reply_clicked.
      setReplyThread(true);
      doDismiss("action_clicked");
    },
    [whisper, peekChip, location.pathname, activeRole, openPanel, doDismiss],
  );

  const composerSurface = surfaceFromPath(location.pathname, activeRole);

  // Amorces contextuelles (N2 B). La surface d'amorces est distincte de la
  // surface du scheduler : elle couvre la messagerie, les réglages et le
  // guide de la maison.
  const promptSurface = promptSurfaceFromPath(location.pathname);
  const [listingWithoutApplication, setListingWithoutApplication] = useState(false);
  useEffect(() => {
    if (!userId || !expanded || promptSurface !== "my_sits" || activeRole !== "owner") return;
    let alive = true;
    void (async () => {
      try {
        const { data: sits } = await supabase
          .from("sits")
          .select("id")
          .eq("user_id", userId)
          .eq("status", "published");
        const ids = (sits ?? []).map((s) => s.id);
        if (ids.length === 0) return;
        const { data: apps } = await supabase
          .from("applications")
          .select("id")
          .in("sit_id", ids)
          .limit(1);
        if (alive) setListingWithoutApplication((apps?.length ?? 0) === 0);
      } catch {
        // Signal absent : les amorces restent celles de la surface.
      }
    })();
    return () => {
      alive = false;
    };
  }, [userId, expanded, promptSurface, activeRole]);


  // Lot ALMA2b : réponses proposées variées. Les amorces montrées aux
  // dernières ouvertures (6 au plus, par membre) sont lues à l'ouverture du
  // panneau et écartées tant que le vivier le permet ; la graine change
  // chaque jour. L'affichage reste stable pendant une ouverture.
  const starterRecentKey = `${ALMA_STARTERS_RECENT_KEY}:${userId ?? "anon"}`;
  const [starterRecent, setStarterRecent] = useState<string[]>([]);
  // Lu au montage et à chaque fermeture, jamais panneau ouvert : les amorces
  // ne changent pas sous les yeux du membre.
  useEffect(() => {
    if (expanded) return;
    try {
      const raw = localStorage.getItem(starterRecentKey);
      const parsed = raw ? JSON.parse(raw) : [];
      setStarterRecent(Array.isArray(parsed) ? parsed.filter((s: unknown): s is string => typeof s === "string") : []);
    } catch {
      setStarterRecent([]);
    }
  }, [expanded, starterRecentKey]);
  const defaultStarters = resolveVariedStarters({
    surface: promptSurface,
    ctx: {
      hasDraftSit: evolution?.signals.hasDraftSit ?? false,
      hasPublishedSitWithoutApplication: listingWithoutApplication,
      activeRole: activeRole === "owner" ? "owner" : "sitter",
    },
    whisperType: currentWhisper?.type ?? null,
    seed: Math.floor(Date.now() / 86_400_000),
    recent: starterRecent,
  });
  const starters = entryContext?.readyReplies?.slice(0, 2) ?? defaultStarters;
  const onStartersShown = useCallback(
    (shown: string[]) => {
      try {
        const raw = localStorage.getItem(starterRecentKey);
        const parsed = raw ? JSON.parse(raw) : [];
        const prev = Array.isArray(parsed) ? parsed.filter((s: unknown): s is string => typeof s === "string") : [];
        localStorage.setItem(starterRecentKey, JSON.stringify(rememberStarters(prev, shown)));
      } catch {
        /* stockage indisponible : la graine du jour varie seule */
      }
    },
    [starterRecentKey],
  );
  const conversationAction = whisper?.primaryAction
    ? {
        label: whisper.primaryAction.label,
        onClick: () => handleAction(whisper.primaryAction!.onClick, whisper.primaryAction!.actionId),
      }
    : proposition
      ? {
          label: proposition.ctaLabel,
          onClick: () => {
            navigate(proposition.ctaTo);
            setExpanded(false);
          },
        }
      : null;

  // Phrase de présentation, une seule fois par personne.
  const introKey = userId
    ? `${ALMA_COMPOSER_INTRO_STORAGE_KEY}:${userId}`
    : ALMA_COMPOSER_INTRO_STORAGE_KEY;
  const [showIntro, setShowIntro] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    setShowIntro(shouldShowComposerIntro(window.localStorage.getItem(introKey)));
  }, [introKey]);
  const onIntroSeen = useCallback(() => {
    if (typeof window !== "undefined") window.localStorage.setItem(introKey, "true");
  }, [introKey]);

  // Page du jour d'Alma (lot Y) : entrées déterministes lues à l'ouverture.
  // Lot ALMA3 : un murmure qui porte son message de panneau (lien dans un mot)
  // passe avant la page du jour, sinon le message ne s'afficherait pas.
  const whisperOwnsPanel = !!whisper && whisperPanelMessage(whisper) !== whisper.message;
  const { page: journal, markActed } = useAlmaJournal(
    userId ?? undefined,
    activeRole === "owner" ? "owner" : "sitter",
    expanded,
  );
  const journalShownRef = useRef(false);
  useEffect(() => {
    if (!expanded) {
      journalShownRef.current = false;
      return;
    }
    if (journalShownRef.current || journal.entries.length === 0) return;
    journalShownRef.current = true;
    trackEvent("alma_journal_page_shown" as any, {
      metadata: {
        surface: composerSurface,
        rule_keys: journal.entries.map((entry) => entry.ruleKey).join(","),
        entries_count: journal.entries.length,
      },
    });
  }, [composerSurface, expanded, journal.entries]);

  const onJournalAction = useCallback(
    (entry: AlmaJournalEntry) => {
      markActed(entry.ruleKey);
      trackEvent("alma_journal_action_clicked" as any, {
        metadata: { surface: composerSurface, rule_key: entry.ruleKey },
      });
    },
    [composerSurface, markActed],
  );

  const onJournalReply = useCallback(
    (reply: string, ruleKey: string) => {
      trackEvent("alma_journal_reply_clicked" as any, {
        metadata: { surface: composerSurface, rule_key: ruleKey, label: reply },
      });
    },
    [composerSurface],
  );

  const onStarterClick = useCallback(
    (label: string) => {
      trackEvent("alma_prompt_suggestion_clicked" as any, {
        metadata: { surface: composerSurface, label },
      });
    },
    [composerSurface],
  );

  const onComposerSeen = useCallback(() => {
    if (composerSeenRef.current) return;
    composerSeenRef.current = true;
    trackEvent("alma_composer_seen" as any, { metadata: { surface: composerSurface } });
  }, [composerSurface]);


  const onComposerFocused = useCallback(() => {
    suspendAutoDismiss();
    if (composerFocusedRef.current) return;
    composerFocusedRef.current = true;
    trackEvent("alma_composer_focused" as any, { metadata: { surface: composerSurface } });
  }, [composerSurface, suspendAutoDismiss]);

  const onComposerTyped = useCallback(() => {
    suspendAutoDismiss();
    if (composerTypedRef.current) return;
    composerTypedRef.current = true;
    trackEvent("alma_composer_typed" as any, { metadata: { surface: composerSurface } });
  }, [composerSurface, suspendAutoDismiss]);

  // Action utilisateur : demande explicite d'un conseil. Contourne le quota

  // de session proactif et le verrou de surface (initiée par l'utilisateur),
  // et affiche un repli bienveillant si tout a déjà été vu.
  const askForTip = useCallback(
    () => {
      trackEvent("alma_whisper_action_clicked", {
        metadata: { whisper_type: "on_demand_tip", action_id: "on_demand_popover" },
      });
      void requestNextTip({
        surface: surfaceFromPath(location.pathname, activeRole),
        preferNudge: false,
        onDemand: true,
        emptyMessage: "Rien de neuf pour l'instant, revenez un peu plus tard.",
      });
      triggerRef.current = document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
      setEntryContext(null);
      setExpanded(true);
      setUserCollapsed(false);
      setFocusSignal((value) => value + 1);
    },
    [location.pathname, activeRole, requestNextTip],
  );

  const hasWord = !isSilent && (!!currentWhisper || (!noBubbleHere && !!moment.celebration));
  useEffect(() => {
    setAlmaHasWord(hasWord);
    return () => setAlmaHasWord(false);
  }, [hasWord]);
  useEffect(() => {
    if (!expanded) setAlmaPanelOpen(quick);
  }, [quick, expanded]);

  if (isModalOpen || location.pathname === "/alma") return null;
  // Lot ALM14 : rien à dire de particulier, Alma se présente par ce qu'elle sait faire.
  const plainOpening = !whisper && !entryContext?.instantLine;
  const role = activeRole === "owner" ? "owner" : "sitter";

  return (
    <div
      data-alma-dock={expanded ? "ouvert" : "replie"}
      className={cn(
        "fixed z-40 pointer-events-none flex flex-col items-end",
        // Téléphone : sous l'en-tête, au pied du portrait.
        "left-3 right-3 top-[calc(var(--app-topbar-h,3.75rem)+0.5rem)]",
      )}
      style={quickPlace}
    >
      {expanded && (
        <AlmaConversation
          open={expanded}
          onOpenChange={(open) => {
            if (open) return;
            setExpanded(false);
            setUserCollapsed(true);
            if (whisper) doDismiss("closed_manually");
            restoreTriggerFocus();
          }}
          surface={surfaceFromPath(location.pathname, activeRole)}
          activeRole={activeRole === "owner" ? "owner" : "sitter"}
          initialMessage={plainOpening ? almaGreeting(user?.firstName) : panelLine}
          ideas={plainOpening ? almaOpeningIdeas(role) : undefined}
          placeholder={entryContext?.placeholder}
          onAskTip={askForTip}
          moodLine={isSilent || whisper ? null : almaMood.line}
          stageLabel={stage ? STAGE_SHORT_LABEL[stage] : undefined}
          stage={stage ?? undefined}
          bondLine={bondLine}
          subject={entryContext?.subject}
          focusSignal={focusSignal}
          starters={starters}
          showIntro={showIntro}
          onIntroSeen={onIntroSeen}
          onStarterClick={onStarterClick}
          onStartersShown={onStartersShown}
          onExternalLinkFollowed={() => {
            if (whisper?.type !== "community_google_review") return;
            handleAction(() => {
              if (userId) void markGoogleReviewInviteRead(userId);
            }, "google_review");
          }}
          onSeen={onComposerSeen}
          onFocus={onComposerFocused}
          onTyped={onComposerTyped}
          action={conversationAction}
          journal={whisperOwnsPanel || replyThread ? null : plainOpening ? { entries: journal.entries.slice(0, 1), invitation: null } : journal}
          onJournalAction={onJournalAction}
          onJournalReply={onJournalReply}
        />
      )}

      {quick && !expanded && (
        <AlmaQuickAsk
          greeting={user?.firstName ? `Je vous écoute, ${formatFirstName(user.firstName)}.` : "Je vous écoute."}
          placeholder="Écrivez-moi"
          onTyped={onComposerTyped}
          onClose={() => { setQuick(false); restoreTriggerFocus(); }}
          onSend={(text, inputMode) => {
            openPanel("quick", triggerRef.current);
            openAlmaConversation();
            void sendAlmaMessage({ text, surface, activeRole: role, inputMode });
          }}
          word={whisper && !isSilent ? (
            <div data-testid="alma-word" className="mt-2 rounded-[16px] bg-[#FBF6EB] px-3.5 pb-1 pt-3 dark:bg-muted">
              <p className="m-0 text-[16px] leading-snug text-foreground">{whisper.message}</p>
              <div className="mt-1 flex flex-wrap items-center gap-x-5">
                {peekChip && <button type="button" data-testid="alma-word-chip" onClick={(e) => onPeekChip(e.currentTarget)} className="min-h-11 text-[16px] font-semibold text-primary underline underline-offset-4">{peekChip.label}</button>}
                {whisper.primaryAction && <button type="button" onClick={() => { setQuick(false); handleAction(whisper.primaryAction!.onClick, whisper.primaryAction!.actionId); }} className="min-h-11 text-left text-[16px] font-semibold text-primary underline underline-offset-4">{whisper.primaryAction.label}</button>}
                <button type="button" onClick={() => doDismiss("closed_manually")} className="min-h-11 text-[16px] text-foreground/75 underline underline-offset-4">C'est lu</button>
              </div>
            </div>
          ) : !noBubbleHere && !isSilent && moment.celebration ? (
            <div className="mt-2">
              <AlmaMomentBubble
                celebration={moment.celebration}
                onDismiss={moment.dismiss}
                onAction={() => {
                  const href = moment.celebration!.action.href;
                  setQuick(false);
                  moment.act();
                  navigate(href);
                }}
              />
            </div>
          ) : null}
        />
      )}
    </div>
  );
}


export default AlmaDock;
