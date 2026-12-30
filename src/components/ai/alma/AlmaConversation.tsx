import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { ArrowRight, Lightbulb, Mail, MessagesSquare, Mic, MoreHorizontal, Route, SlidersHorizontal, Send, Square } from "lucide-react";
import { useNavigate } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { AlmaOpeningIdea } from "@/lib/alma/openingIdeas";
import AlmaSpeakChoice from "./AlmaSpeakChoice";
import { AlmaAvatarAnimated } from "./AlmaAvatarAnimated";
import { VoiceStatusLine } from "./AlmaDock";
import { useAlmaVoiceInput } from "@/hooks/useAlmaVoiceInput";
import { ALMA_COMPOSER_INTRO } from "@/lib/alma/prompt-starters";
import type { AlmaJournalEntry, AlmaJournalPage } from "@/lib/alma/journal";
import {
  getAlmaConversationState,
  openAlmaConversation,
  openAlmaHumanContact,
  sendAlmaFeedback,
  sendAlmaMessage,
  subscribeAlmaConversation,
} from "@/lib/alma/conversation-store";
import { ALMA_HUMAN_CONTACT_LABEL, AlmaHumanContactForm } from "./AlmaHumanContact";
import AlmaGesture from "./AlmaGesture";
import AlmaWork from "./AlmaWork";
import { almaGestureKind } from "@/lib/almaGestures";
import { trackEvent } from "@/lib/analytics";
import { isAllowedExternalLink, openGoogleReview } from "@/lib/alma/googleReview";
import { ALMA_PAGE_LABELS, almaPageKindLabel, almaPageLabel } from "../../../../supabase/functions/_shared/alma-page-labels";

export const ALMA_THINKING_LINES = [
  "Je regarde.",
  "Je cherche dans mes notes.",
  "Deux secondes, je vérifie.",
  "Je relis, je veux être sûre.",
  "Je fouille un peu.",
  "J'y suis presque.",
] as const;

/** Lot J4 : libellés partagés avec le serveur, créer = demander, parcourir = proposer. */
const SECTION_LABELS: Record<string, string> = ALMA_PAGE_LABELS;

const PUBLIC_SOURCE_TITLES: Record<string, string> = {
  "/faq": "La FAQ",
  "/conseils": "Les conseils d'Alma",
  "/actualites": "Le journal",
  "/associations": "Les associations",
  "/guides": "Les guides locaux",
  "/races": "Les fiches de race",
};

interface ExtractedLink {
  href: string;
  title: string;
  kind: "source" | "action";
  label?: string;
}

/** Lot A3 : nature du lien suivi depuis la conversation. */
export interface AlmaLinkClick {
  kind: "action" | "chip" | "inline_link" | "source" | "journal" | "carnet";
  /** Motif calculé par le moteur (action principale) ou règle du journal. */
  reason?: string;
}

/** Chemin mesuré : adresse interne sans paramètres ni ancre. */
export function almaClickPath(path: string): string {
  return path.split(/[?#]/)[0] || "/";
}

/**
 * Lot A3 : événement alma_action_clicked. Le motif vaut celui du moteur pour
 * le bouton principal, sinon la nature du lien.
 */
export function trackAlmaActionClick(path: string, click: AlmaLinkClick, surface: string) {
  void trackEvent("alma_action_clicked", {
    metadata: {
      reason: click.reason || click.kind,
      kind: click.kind,
      path: almaClickPath(path),
      surface,
    },
  });
}

export type AlmaMessageSegment =
  | { type: "text"; value: string }
  | { type: "link"; href: string; title: string; external?: true };

interface ParsedMessage {
  /** Texte lisible, chaque chemin remplacé par le nom de sa page. */
  text: string;
  /** Texte découpé, les noms de page deviennent des liens dans la phrase. */
  segments: AlmaMessageSegment[];
  links: ExtractedLink[];
}

function normalizeInternalPath(href: string): string | null {
  if (href.startsWith("/")) return href;
  try {
    const url = new URL(href);
    if (url.hostname !== "guardiens.fr" && !url.hostname.endsWith(".guardiens.fr")) return null;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return null;
  }
}

/**
 * Lot A5 : pages de contenu public (article, ville, race, guide) citées comme
 * sources ; elles gardent leur titre propre et une étiquette de nature.
 */
const CONTENT_SOURCE_PATH = /^\/(actualites|guides|races|house-sitting|departement|associations|auteurs)\/[^/]+/;

function sourceLabel(path: string): string {
  if (path.includes("faq")) return "Dans la FAQ";
  if (path.includes("conseil")) return "Conseil";
  // Lot A5 : la nature de la page vient de la carte (« Fiche d'une annonce »),
  // plus de « Le journal » pour une annonce ou une page de ville.
  return almaPageKindLabel(path) ?? "Le journal";
}

function readableSourceTitle(path: string): string {
  const knownTitle = PUBLIC_SOURCE_TITLES[path];
  if (knownTitle) return knownTitle;
  const segments = path.split("/").filter(Boolean);
  const lastSegment = segments.at(-1) ?? "Page";
  let decoded = lastSegment;
  try {
    decoded = decodeURIComponent(lastSegment);
  } catch {
    decoded = lastSegment;
  }
  const words = decoded.replace(/[-_]+/g, " ").trim() || "Page";
  return `${words.charAt(0).toLocaleUpperCase("fr-FR")}${words.slice(1)}`;
}

function extractedLink(path: string): ExtractedLink {
  const basePath = path.split(/[?#]/)[0];
  // Lot A5 : une source publique (FAQ, conseils, article, ville) reste une source.
  const publicSource = basePath in PUBLIC_SOURCE_TITLES || CONTENT_SOURCE_PATH.test(basePath);
  // Lot A2 : la rubrique exacte (/settings?section=spaces) d'abord.
  const menuLabel = publicSource ? null : almaPageLabel(path) ?? SECTION_LABELS[basePath];
  return menuLabel
    ? { href: path, title: menuLabel, kind: "action" }
    : {
        href: path,
        title: readableSourceTitle(basePath),
        kind: "source",
        label: sourceLabel(basePath),
      };
}

/**
 * Un chemin ne compte comme adresse que s'il ouvre un mot, donc précédé d'un
 * début de texte, d'une espace ou d'une ouverture de citation, et s'il porte
 * au moins une lettre. Cela laisse intacts « et/ou », « 24h/24 » et les dates
 * du type 13/09/2026.
 */
function looksLikePath(path: string): boolean {
  const firstSegment = path.split(/[?#]/)[0].split("/")[1] ?? "";
  return /[a-zA-ZÀ-ÿ]/.test(firstSegment);
}

/** Retire une ligne technique restée dans le texte, où qu'elle soit. */
function stripTechnicalLines(content: string): string {
  return content
    .replace(/[ \t]*CLASSEMENT\s*:\s*(\{[^{}]*\})?[^\n]*/g, "")
    .replace(/^[ \t*_]*BROUILLON[ \t*_]*:[^\n]*$/gim, "");
}

/**
 * Lot J4 : un chemin n'est jamais retiré en laissant un vide (« sur la page . »).
 * Il est remplacé, dans la phrase, par le nom de sa page, rendu en lien.
 */
export function parseAlmaMessage(content: string): ParsedMessage {
  const links: ExtractedLink[] = [];
  const found: AlmaMessageSegment[] = [];
  const mark = (href: string, title: string, external = false) => {
    found.push(external ? { type: "link", href, title, external: true } : { type: "link", href, title });
    return `\u0000${found.length - 1}\u0000`;
  };
  const remember = (link: ExtractedLink) => {
    if (!links.some((l) => l.href === link.href)) links.push(link);
  };

  const markdownPattern = /\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]+)\)/g;
  let text = stripTechnicalLines(content).replace(markdownPattern, (_match, title: string, href: string) => {
    // Lot ALMA3 : un lien externe de la liste fermée (avis Google) reste un lien dans le mot.
    if (isAllowedExternalLink(href)) return mark(href.trim(), title.trim(), true);
    const path = normalizeInternalPath(href);
    if (!path) return title;
    const link = extractedLink(path);
    remember(link);
    return mark(path, title.trim() || link.title);
  });

  const absolutePattern = /https?:\/\/(?:www\.)?guardiens\.fr\/[a-zA-Z0-9À-ÿ_?&=#./-]+/g;
  const pathPattern = /(^|[\s("'«])(\/[a-zA-Z0-9À-ÿ_?&=#./-]+)/gu;

  const consume = (href: string): string | null => {
    const trailing = href.match(/[.,;:!?]+$/)?.[0] ?? "";
    const cleanHref = trailing ? href.slice(0, -trailing.length) : href;
    const path = normalizeInternalPath(cleanHref);
    if (!path) return null;
    const link = extractedLink(path);
    remember(link);
    return `${mark(path, link.title)}${trailing}`;
  };

  text = text.replace(absolutePattern, (href) => consume(href) ?? href);
  text = text.replace(pathPattern, (match, prefix: string, href: string) => {
    const trailing = href.match(/[.,;:!?]+$/)?.[0] ?? "";
    const cleanHref = trailing ? href.slice(0, -trailing.length) : href;
    if (!looksLikePath(cleanHref)) return match;
    const result = consume(href);
    return result === null ? match : `${prefix}${result}`;
  });

  text = text.replace(/[ \t]{2,}/g, " ").replace(/\n{3,}/g, "\n\n").trim();

  const segments: AlmaMessageSegment[] = [];
  for (const [i, part] of text.split("\u0000").entries()) {
    if (i % 2 === 1) segments.push(found[Number(part)]);
    else if (part) segments.push({ type: "text", value: part });
  }
  const plain = segments.map((s) => (s.type === "text" ? s.value : s.title)).join("");
  return { text: plain, segments, links };
}

function useVisualViewportHeight(): number {
  const [height, setHeight] = useState(() =>
    typeof window === "undefined" ? 800 : window.innerHeight,
  );
  useEffect(() => {
    if (typeof window === "undefined") return;
    const viewport = window.visualViewport;
    const update = () => setHeight(viewport?.height ?? window.innerHeight);
    update();
    viewport?.addEventListener("resize", update);
    viewport?.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    return () => {
      viewport?.removeEventListener("resize", update);
      viewport?.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return height;
}

function useDesktopLayout(): boolean {
  const [desktop, setDesktop] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(min-width: 768px)").matches,
  );
  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const update = () => setDesktop(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return desktop;
}

interface AlmaConversationProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  surface: string;
  activeRole: "owner" | "sitter";
  initialMessage: string;
  moodLine?: string | null;
  stageLabel?: string;
  stage?: "nouvelle" | "eveillee" | "complice" | "fidele";
  /** Lot A7 : « Avec vous depuis le 3 septembre · Proche », lien vers le carnet. */
  bondLine?: string | null;
  subject?: string;
  focusSignal?: number;
  starters?: string[];
  showIntro?: boolean;
  onIntroSeen?: () => void;
  onStarterClick?: (label: string) => void;
  /** Lot ALMA3 : un lien externe de la liste fermée a été suivi (avis Google). */
  onExternalLinkFollowed?: (href: string) => void;
  /** Lot ALMA2c : amorces réellement à l'écran (rotation des réponses proposées). */
  onStartersShown?: (shown: string[]) => void;
  onSeen?: () => void;
  onFocus?: () => void;
  onTyped?: () => void;
  action?: { label: string; onClick: () => void } | null;
  /** Page du jour d'Alma (lot Y), affichée avant toute conversation. */
  journal?: AlmaJournalPage | null;
  onJournalAction?: (entry: AlmaJournalEntry) => void;
  onJournalReply?: (reply: string, ruleKey: string) => void;
  /** Lot ALM14 : ce qu'elle sait faire, montré tant que rien n'a été écrit. */
  ideas?: AlmaOpeningIdea[];
  /** Exemple montré dans le champ, donné par la page d'où l'on vient. */
  placeholder?: string;
  onAskTip?: () => void;
  /** Lot ALM16 : « page », la conversation occupe la page d'Alma, sans fenêtre. */
  layout?: "sheet" | "page";
  /** Page : ce qui précède et ce qui suit les demandes, tant que rien n'est écrit. */
  welcome?: ReactNode;
  after?: ReactNode;
}

export function AlmaConversation({
  open,
  onOpenChange,
  surface,
  activeRole,
  initialMessage,
  moodLine,
  stageLabel,
  stage,
  bondLine,
  subject,
  focusSignal,
  starters,
  showIntro,
  onIntroSeen,
  onStarterClick,
  onStartersShown,
  onExternalLinkFollowed,
  onSeen,
  onFocus,
  onTyped,
  action,
  journal,
  onJournalAction,
  onJournalReply,
  ideas,
  placeholder: givenPlaceholder,
  onAskTip,
  layout = "sheet",
  welcome,
  after,
}: AlmaConversationProps) {
  const page = layout === "page";
  const state = useSyncExternalStore(subscribeAlmaConversation, getAlmaConversationState);
  const shownStarters = open && !(journal?.invitation && !state.open) && starters && starters.length > 0
    ? starters.slice(0, 2)
    : [];
  const shownStartersKey = shownStarters.join("|");
  useEffect(() => {
    if (shownStartersKey) onStartersShown?.(shownStartersKey.split("|"));
  }, [shownStartersKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const [draft, setDraft] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [compactHeader, setCompactHeader] = useState(false);
  const [thinkingLine, setThinkingLine] = useState<string>(ALMA_THINKING_LINES[0]);
  const previousThinkingRef = useRef(-1);
  const viewportHeight = useVisualViewportHeight();
  const desktopLayout = useDesktopLayout();
  const threadRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const dictatedRef = useRef(false);
  const navigate = useNavigate();

  const voice = useAlmaVoiceInput((text) => {
    dictatedRef.current = true;
    setDraft((current) => (current ? `${current} ${text}` : text));
    inputRef.current?.focus({ preventScroll: true });
  });

  useEffect(() => {
    if (!open) return;
    onSeen?.();
    if (showIntro) onIntroSeen?.();
  }, [open, onIntroSeen, onSeen, showIntro]);

  useEffect(() => {
    if (!focusSignal || !open) return;
    inputRef.current?.focus({ preventScroll: true });
  }, [focusSignal, open]);

  useEffect(() => {
    if (!state.sending) return;
    let next = Math.floor(Math.random() * ALMA_THINKING_LINES.length);
    if (next === previousThinkingRef.current) next = (next + 1) % ALMA_THINKING_LINES.length;
    previousThinkingRef.current = next;
    setThinkingLine(ALMA_THINKING_LINES[next]);
  }, [state.sending]);

  useEffect(() => {
    const last = state.messages[state.messages.length - 1];
    if (last?.results || last?.tasks) { scrollToAnswer(); return; }
    const thread = threadRef.current;
    // Rien n'est encore écrit : la page se lit depuis le haut.
    if (thread) thread.scrollTop = page && state.messages.length === 0 ? 0 : thread.scrollHeight;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.messages.length, state.sending]);

  const journalEntries = journal?.entries ?? [];
  const hasJournal = journalEntries.length > 0;

  const messages = useMemo(
    () => state.open
      ? state.messages
      : page || (hasJournal && !ideas)
        ? []
        : [{ id: "alma-opening", role: "alma" as const, content: initialMessage }],
    [hasJournal, ideas, initialMessage, page, state.messages, state.open],
  );

  const placeholder = givenPlaceholder ?? (subject === "raconter la maison"
    ? "Répondre à Alma"
    : subject
      ? `Répondre au sujet : ${subject}`
      : "Posez votre question à Alma");

  const send = (text: string) => {
    const message = text.trim();
    if (!message || state.sending) return;
    const inputMode = dictatedRef.current ? "voice" : "keyboard";
    dictatedRef.current = false;
    setDraft("");
    openAlmaConversation(initialMessage);
    void sendAlmaMessage({ text: message, surface, activeRole, inputMode });
  };

  const submit = () => send(draft);

  // Suivre un lien ferme le panneau : la page d'arrivée reste utilisable.
  // Lot A3 : chaque lien suivi depuis la conversation est mesuré
  // (alma_action_clicked), chemin sans paramètres.
  const scrollToEnd = () => {
    const thread = threadRef.current;
    if (thread) thread.scrollTop = thread.scrollHeight;
  };

  // Lot ALM6 : une réponse plus haute que l'écran se lit depuis son début.
  const scrollToAnswer = () => {
    const thread = threadRef.current;
    const answer = thread?.querySelector("article:last-of-type");
    if (!thread || !answer) return;
    thread.scrollTop += answer.getBoundingClientRect().top - thread.getBoundingClientRect().top;
  };

  const followLink = (href: string, click: AlmaLinkClick) => {
    if (isAllowedExternalLink(href)) {
      openGoogleReview("alma_panel");
      onExternalLinkFollowed?.(href);
      return;
    }
    const path = normalizeInternalPath(href);
    if (!path) return;
    trackAlmaActionClick(path, click, surface);
    onOpenChange(false);
    navigate(path);
  };

  const journalTurns = journalEntries.map((entry, index) => (
            <article
              key={entry.ruleKey}
              data-testid="alma-journal-entry"
              data-rule-key={entry.ruleKey}
              className={cn("alma-turn", index > 0 && "border-t border-[hsl(var(--line-soft))]")}
            >
              <div className="mb-2 flex items-center gap-2" aria-hidden="true">
                <span className="text-[10.5px] font-bold uppercase text-terra [letter-spacing:.16em]">{entry.typeLabel}</span>
                <span className="h-px flex-1 bg-[hsl(var(--line-soft))]" />
              </div>
              <p className="alma-turn-alma whitespace-pre-line">{entry.text}</p>
              {entry.action && (
                <button
                  type="button"
                  data-testid="alma-journal-action"
                  onClick={() => {
                    onJournalAction?.(entry);
                    followLink(entry.action!.href, { kind: "journal", reason: entry.ruleKey });
                  }}
                  className="alma-action-link mt-3 inline-flex min-h-11 items-center gap-2 text-left text-[13px] font-bold text-pine focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span>{entry.action.label}</span><ArrowRight className="h-4 w-4" aria-hidden />
                </button>
              )}
            </article>
          ));

  const thread = (
    <>
        <div
          ref={threadRef}
          className={cn("alma-conversation-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain", page ? "px-4 py-5 md:px-8 md:py-8" : "px-5 py-4 md:px-6")}
          role="log"
          aria-live="polite"
          onScroll={(event) => {
            if (window.matchMedia("(max-width: 767px)").matches) {
              setCompactHeader(event.currentTarget.scrollTop > 24);
            }
          }}
        >
          <div className={page ? "mx-auto max-w-[40rem]" : undefined}>
          {!state.open && welcome}
          {settingsOpen && (
            <div className="pb-5">
              <AlmaSpeakChoice source="conversation" />
              <button type="button" onClick={() => setSettingsOpen(false)} className="mt-2 inline-flex min-h-11 items-center text-[16px] font-semibold text-primary underline underline-offset-4">Revenir à la conversation</button>
            </div>
          )}

          {!ideas && journalTurns}

          {hasJournal && journal?.invitation && (
            <p
              data-testid="alma-journal-invitation"
              className="alma-turn alma-turn-alma border-t border-[hsl(var(--line-soft))]"
            >
              {journal.invitation.question}
            </p>
          )}

          {messages.map((message, index) => {
            const parsed = parseAlmaMessage(message.content);
            return (
              <article
                key={message.id}
                className={cn("alma-turn", (index > 0 || (hasJournal && !ideas)) && "border-t border-[hsl(var(--line-soft))]")}
              >
                {message.role === "alma" ? (
                  <div>
                    <div className="mb-2 flex items-center gap-2" aria-hidden="true">
                      <span className="text-[10.5px] font-bold uppercase text-terra [letter-spacing:.16em]">ALMA</span>
                      <span className="h-px flex-1 bg-[hsl(var(--line-soft))]" />
                    </div>
                    {parsed.segments.length > 0 && (
                      <p className="alma-turn-alma whitespace-pre-line">
                        {parsed.segments.map((segment, segIndex) => segment.type === "text" ? (
                          <span key={segIndex}>{segment.value}</span>
                        ) : (
                          <button
                            key={segIndex}
                            type="button"
                            data-testid="alma-inline-link"
                            onClick={() => followLink(segment.href, { kind: "inline_link" })}
                            className="inline font-semibold text-pine underline underline-offset-4 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {segment.title}
                          </button>
                        ))}
                      </p>
                    )}
                    {parsed.links.filter((link) => link.kind === "source").map((link) => (
                      <button
                        key={`${message.id}-${link.href}`}
                        type="button"
                        onClick={() => followLink(link.href, { kind: "source" })}
                        className="alma-source-card notebook-card mt-3 block w-full bg-card p-4 text-left focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span className="block text-[10.5px] font-bold uppercase text-terra [letter-spacing:.16em]">{link.label}</span>
                        <span className="mt-1 block font-heading text-[15px] text-foreground">{link.title}</span>
                        <span className="mt-2 inline-block text-xs text-muted-foreground underline underline-offset-4">Lire la source</span>
                      </button>
                    ))}
                    {/* Lot J2-A : action calculée côté serveur, un bouton sous la bulle. */}
                    {/* Lot J4 : un seul bouton principal, toujours celui du moteur. */}
                    {/* Lot ALM4 : un geste s'exécute sur place, au toucher du membre. */}
                    {message.action && (
                      <AlmaGesture
                        kind={almaGestureKind(message.action.reason)}
                        path={message.action.path}
                        // La carte arrive après la réponse : le fil descend jusqu'à elle.
                        onReady={index === messages.length - 1 ? scrollToEnd : undefined}
                        onFollow={(path) => followLink(path, { kind: "action", reason: message.action!.reason })}
                      >
                        <Button
                          type="button"
                          data-testid="alma-message-action"
                          onClick={() => {
                            const click: AlmaLinkClick = { kind: "action", reason: message.action!.reason };
                            if (message.action!.path === "/contact") {
                              trackAlmaActionClick("/contact", click, surface);
                              openAlmaHumanContact();
                            } else {
                              followLink(message.action!.path, click);
                            }
                          }}
                          className="mt-3 h-auto min-h-11 max-w-full justify-start gap-2 !whitespace-normal py-2 text-left text-[13px] font-bold leading-snug"
                        >
                          <span>{message.action.label}</span><ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
                        </Button>
                      </AlmaGesture>
                    )}
                    {/* Lot ALM6 : ce que l'agent a trouvé et préparé, à relire et à toucher. */}
                    {(message.results || message.tasks) && (
                      <AlmaWork
                        results={message.results}
                        tasks={message.tasks}
                        onReady={index === messages.length - 1 ? scrollToAnswer : undefined}
                        onFollow={(path, reason) => followLink(path, { kind: "action", reason })}
                      />
                    )}
                    {/* Lot J3 : le contact humain est un lien secondaire discret ; l'action principale reste celle du moteur. */}
                    {message.humanContact && message.action?.path !== "/contact" && (
                      <button
                        type="button"
                        data-testid="alma-human-contact-link"
                        onClick={openAlmaHumanContact}
                        className="mt-2 inline-flex min-h-11 items-center text-left text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {ALMA_HUMAN_CONTACT_LABEL}
                      </button>
                    )}
                    {message.chips && message.chips.length > 0 && index === messages.length - 1 && (
                      <div className="no-scrollbar mt-3 flex flex-nowrap gap-2 overflow-x-auto pb-1" data-testid="alma-message-chips">
                        {message.chips.map((chip) => (
                          <Button
                            key={`${message.id}-${chip.label}`}
                            type="button"
                            variant="outline"
                            onClick={() => (chip.path ? followLink(chip.path, { kind: "chip" }) : chip.prompt ? send(chip.prompt) : undefined)}
                            className="h-11 shrink-0 px-3 text-xs font-normal text-muted-foreground"
                          >
                            {chip.label}
                          </Button>
                        ))}
                      </div>
                    )}
                    {message.conversationId && (
                      <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground" data-testid="alma-feedback">
                        {message.feedback ? (
                          <span>{message.feedback === "useful" ? "Merci, c'est noté." : "Merci, Jérémie et Elisa peuvent reprendre la suite."}</span>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => void sendAlmaFeedback(message.id, "useful")}
                              className="min-h-11 rounded px-2 underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              Utile
                            </button>
                            <span aria-hidden>·</span>
                            <button
                              type="button"
                              onClick={() => void sendAlmaFeedback(message.id, "not_useful")}
                              className="min-h-11 rounded px-2 underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              Pas utile
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="alma-turn-user ml-auto whitespace-pre-line">{message.content}</p>
                )}
              </article>
            );
          })}

          {!state.open && ideas && (
            <ul className="m-0 list-none p-0" data-testid="alma-opening-ideas" aria-label="Ce que vous pouvez demander">
              {ideas.map((idea) => (
                <li key={idea.key} className="border-b border-border">
                  <button
                    type="button"
                    onClick={() => {
                      onStarterClick?.(idea.title);
                      setDraft(idea.begin);
                      requestAnimationFrame(() => {
                        const field = inputRef.current;
                        field?.focus({ preventScroll: true });
                        field?.setSelectionRange(field.value.length, field.value.length);
                      });
                    }}
                    className="flex min-h-[62px] w-full items-center gap-3 py-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-[17px] font-semibold leading-snug text-foreground">{idea.title}</span>
                      <span className="mt-0.5 block text-[15px] leading-snug text-foreground/75">{idea.hint}</span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-primary" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {!state.open && ideas && hasJournal && <div className="mt-7">{journalTurns}</div>}

          {!state.open && !(ideas && hasJournal) && action && (
              <Button data-testid="alma-panel-action" variant="link" onClick={action.onClick} className="alma-action-link mt-2 h-11 px-0 text-[13px] font-bold text-pine">
              {action.label}<ArrowRight className="h-4 w-4" aria-hidden />
            </Button>
          )}

          {state.sending && (
            <div className="alma-thinking flex items-center gap-3 border-t border-[hsl(var(--line-soft))] py-4" aria-live="polite">
              <AlmaAvatarAnimated size={32} mood="thinking" stage={stage} aria-hidden />
              <span className="font-heading text-sm italic text-muted-foreground">{thinkingLine}</span>
              <span className="sr-only">Alma prépare sa réponse.</span>
            </div>
          )}
          {state.error && <p className="py-3 text-xs text-destructive">{state.error}</p>}
          {state.contactOpen && <AlmaHumanContactForm surface={surface} />}
          {!state.open && after}
          </div>
        </div>

        <footer className={cn("alma-conversation-composer shrink-0 border-t border-[hsl(var(--line-soft))] px-4 pt-3 md:pb-5", page ? "bg-background pb-2 md:px-8" : "bg-[hsl(var(--hero-paper))] pb-[calc(env(safe-area-inset-bottom)+1rem)] md:px-5")}>
          <div className={page ? "mx-auto max-w-[40rem]" : undefined}>
          {showIntro && !ideas && <p data-testid="alma-composer-intro" className="alma-voice mb-2 text-xs">{ALMA_COMPOSER_INTRO}</p>}
          <div className="flex items-end gap-2">
            <textarea
              ref={inputRef}
              value={draft}
              onChange={(event) => {
                if (event.target.value.length > 0 && draft.length === 0) onTyped?.();
                setDraft(event.target.value);
              }}
              onFocus={onFocus}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  submit();
                }
              }}
              rows={1}
              maxLength={2000}
              placeholder={placeholder}
              aria-label="Votre message pour Alma"
              className="alma-field min-h-11 max-h-24 flex-1 resize-none bg-card"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={voice.supported ? voice.toggle : undefined}
              disabled={!voice.supported || voice.status === "transcribing"}
              aria-label={voice.supported ? (voice.status === "recording" ? "Arrêter la dictée" : "Dicter votre message") : "Dictée disponible sur les navigateurs qui la prennent en charge"}
              aria-pressed={voice.status === "recording"}
              className={cn(
                "h-[46px] w-[46px] shrink-0 rounded-full md:h-11 md:w-11",
                voice.status === "recording" ? "bg-destructive text-destructive-foreground" : "bg-terra-soft text-terra hover:bg-terra-soft/80",
              )}
            >
              {voice.status === "recording" ? <Square className="h-4 w-4" /> : <Mic className="h-5 w-5" />}
            </Button>
            {draft.trim().length > 0 && (
              <Button
                type="button"
                size="icon"
                onClick={submit}
                disabled={state.sending}
                aria-label="Envoyer à Alma"
                className="alma-primary-shadow h-10 w-10 shrink-0 rounded-full md:h-11 md:w-11"
              >
                <Send className="h-4 w-4" />
              </Button>
            )}
          </div>
          {!state.open && journal?.invitation && (
            <div className="no-scrollbar mt-2 flex flex-nowrap gap-2 overflow-x-auto pb-1" data-testid="alma-journal-replies">
              {journal.invitation.replies.map((reply) => (
                <Button
                  key={reply}
                  type="button"
                  variant="outline"
                  onClick={() => {
                    onJournalReply?.(reply, journalEntries[0]?.ruleKey ?? "");
                    send(reply);
                  }}
                  className="h-11 shrink-0 px-3 text-xs font-normal text-muted-foreground"
                >
                  {reply}
                </Button>
              ))}
            </div>
          )}
          {!(journal?.invitation && !state.open) && starters && starters.length > 0 && (
            <div className="no-scrollbar mt-2 flex flex-nowrap gap-2 overflow-x-auto pb-1" data-testid="alma-prompt-starters">
              {starters.slice(0, 2).map((label) => (
                <Button
                  key={label}
                  type="button"
                  variant="outline"
                  onClick={() => { onStarterClick?.(label); send(label); }}
                  className="h-11 shrink-0 px-3 text-xs font-normal text-muted-foreground"
                >
                  {label}
                </Button>
              ))}
            </div>
          )}
          <VoiceStatusLine status={voice.status} error={voice.error} />
          </div>
        </footer>
    </>
  );

  if (page) return <div data-testid="alma-page-conversation" className="alma-page-conversation flex min-h-0 flex-1 flex-col">{thread}</div>;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="alma"
        data-alma-conversation-dialog="true"
        data-testid="alma-dock-panel"
        className="alma-conversation-sheet flex gap-0 overflow-hidden p-0"
        style={{ height: viewportHeight }}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          inputRef.current?.focus({ preventScroll: true });
        }}
      >
        <SheetTitle className="sr-only">Conversation avec Alma</SheetTitle>
        <SheetDescription className="sr-only">Posez une question à Alma.</SheetDescription>

        <header className={cn("alma-conversation-header shrink-0", compactHeader && "is-compact")}>
          <div className="alma-sheet-handle md:hidden" aria-hidden="true" />
          <div className="flex items-center gap-3 pr-20">
            <AlmaAvatarAnimated
              size={compactHeader ? 32 : desktopLayout ? 64 : 46}
              mood={state.sending ? "thinking" : "idle"}
              stage={stage}
              showHalo
              aria-hidden
            />
            <div className="min-w-0 flex-1">
              <p className="font-heading text-[19px] leading-tight text-foreground">Alma</p>
              {/* Lot L4, transparence (règlement européen sur l'IA, article 50). */}
              <p className="text-[11px] text-muted-foreground">Compagne IA de Guardiens</p>
              {bondLine ? (
                // Lot A7 : le lien, calculé par le module partagé ; mène au carnet.
                <button
                  type="button"
                  data-testid="alma-bond-line"
                  onClick={() => followLink("/alma#carnet", { kind: "carnet" })}
                  aria-label={`${bondLine}. Ouvrir notre carnet`}
                  className="mt-1 text-left text-[11.5px] font-semibold text-terra underline-offset-2 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {bondLine}
                </button>
              ) : (
                <p className="mt-1 text-[10.5px] font-bold uppercase text-terra [letter-spacing:.16em]">
                  {stageLabel ?? "Votre assistante"}
                </p>
              )}
              {moodLine && (
                <p className="alma-header-mood mt-1 font-heading text-[13px] italic text-muted-foreground">
                  {moodLine}
                </p>
              )}
            </div>
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <button type="button" aria-label="Réglages d'Alma" className="absolute right-12 top-1.5 flex h-11 w-11 items-center justify-center rounded-full text-foreground/75 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <MoreHorizontal className="h-5 w-5" aria-hidden />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="z-[80] w-72">
                <DropdownMenuItem className="min-h-11 cursor-pointer text-[15px]" onSelect={() => setSettingsOpen(true)}><SlidersHorizontal className="mr-2 h-4 w-4" aria-hidden />Quand Alma vous parle</DropdownMenuItem>
                <DropdownMenuItem className="min-h-11 cursor-pointer text-[15px]" onSelect={() => { setSettingsOpen(false); onAskTip?.(); }}><Lightbulb className="mr-2 h-4 w-4" aria-hidden />Un conseil</DropdownMenuItem>
                <DropdownMenuItem className="min-h-11 cursor-pointer text-[15px]" onSelect={() => followLink("/alma#carnet", { kind: "carnet" })}><Route className="mr-2 h-4 w-4" aria-hidden />Notre carnet</DropdownMenuItem>
                <DropdownMenuItem className="min-h-11 cursor-pointer text-[15px]" onSelect={() => followLink("/alma", { kind: "carnet" })}><MessagesSquare className="mr-2 h-4 w-4" aria-hidden />Nos conversations</DropdownMenuItem>
                <DropdownMenuItem className="min-h-11 cursor-pointer text-[15px]" onSelect={() => { setSettingsOpen(false); openAlmaConversation(initialMessage); openAlmaHumanContact(); }}><Mail className="mr-2 h-4 w-4" aria-hidden />Écrire à Jérémie et Elisa</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <div className="alma-gold-rule mt-3 h-px w-[85%]" aria-hidden="true" />
        </header>

        {thread}
      </SheetContent>
    </Sheet>
  );
}

export default AlmaConversation;
