/**
 * Lot MSG6 (30/12/2026) : la suite à donner, dans une conversation de garde.
 *
 * Trois moments, jamais ailleurs :
 *   reply   le propriétaire n'a encore rien répondu à une candidature ;
 *   resume  les deux se sont écrit, puis plus rien depuis trois jours ;
 *   nudge   le gardien a écrit une seule fois et attend depuis trois jours.
 * Le message est assemblé ici, sans intelligence artificielle (seule la voix du membre, s'il
 * choisit de dicter, est transcrite) : la question d'un
 * autre membre ne quitte pas la conversation (accord de Jérémie, 30/12, 18 h 03).
 */
import { shouldOfferApplicationReply, OPEN_APPLICATION_STATUSES } from "@/lib/alma/applicationReply";

export type NextStep = "reply" | "resume" | "nudge";

export const SILENCE_MS = 3 * 24 * 60 * 60 * 1000;
const MAX_QUESTIONS = 3;
const MAX_QUESTION_LENGTH = 160;

export interface NextStepMessage { sender_id: string; content: string | null; is_system: boolean; created_at: string }

export interface NextStepInput {
  loaded: boolean;
  /** Vrai s'il reste des messages plus anciens : les comptes seraient faux. */
  partial: boolean;
  userId: string;
  isOwner: boolean;
  firstName: string | null | undefined;
  sit: { id: string | null; status?: string | null; startDate?: string | null };
  applicationStatus: string | null;
  messages: NextStepMessage[];
  now?: Date;
}

export function nextStep(i: NextStepInput): NextStep | null {
  const now = i.now ?? new Date();
  if (!i.loaded || !i.firstName?.trim() || !i.sit.id || i.sit.status !== "published") return null;
  if (!i.applicationStatus || !OPEN_APPLICATION_STATUSES.includes(i.applicationStatus)) return null;
  if (i.sit.startDate && i.sit.startDate.slice(0, 10) < localDay(now)) return null;
  const real = i.messages.filter((m) => !m.is_system);
  const mine = real.filter((m) => m.sender_id === i.userId).length;
  const theirs = real.length - mine;
  if (!i.partial && shouldOfferApplicationReply({ loaded: true, isOwner: i.isOwner, sitId: i.sit.id, applicationStatus: i.applicationStatus, myMessages: mine, theirMessages: theirs })) return "reply";
  // Une proposition d'appel ou un message automatique compte aussi comme un signe de vie.
  const last = i.messages[i.messages.length - 1];
  if (!last || now.getTime() - new Date(last.created_at).getTime() < SILENCE_MS) return null;
  if (i.isOwner) return mine > 0 && (theirs > 0 || i.partial) ? "resume" : null;
  // Une seule relance : dès le second message du gardien, la ligne disparaît.
  return !i.partial && mine === 1 && theirs === 0 ? "nudge" : null;
}

/**
 * Une question tapée sans point d'interrogation. Seulement les tournures sûres, en tête de phrase :
 * mieux vaut en manquer une que d'appeler question une phrase qui n'en est pas (« Rendez-vous le 13 »,
 * « Quand je garde une maison », « Quelle belle maison »).
 */
const ASKS = new RegExp(
  "^(?:(?:et|sinon|aussi|du coup|par contre|bonjour|bonsoir|merci)[\\s,]+)*(?:" + [
    "est[- ]ce qu(?:e\\b|['’])",
    "(?:à )?quel(?:le)?s? (?:est|sont|serait|seraient|heure|jours?)\\b",
    "combien (?:de|d['’]|avez|y)",
    "y[ -]a[- ]t[- ]il\\b",
    "(?:puis-je|faut-il|faudra-t-il|serait-il|est-il|est-elle|sont-ils|sont-elles)(?![\\wà-ÿ-])",
    "(?:(?:où|quand|comment|pourquoi) )?(?:avez|aurez|auriez|êtes|serez|seriez|pouvez|pourrez|pourriez|voulez|voudriez|souhaitez|préférez|acceptez|cherchez|pensez|partez|habitez|recherchez)-vous\\b",
  ].join("|") + ")", "i");

/** Les vraies questions posées par l'autre personne, mot pour mot. */
export function questionsFrom(texts: Array<string | null | undefined>): string[] {
  const out: string[] = [];
  for (const raw of texts) {
    const text = (raw ?? "").replace(/https?:\/\/\S+/g, " ");
    for (const m of text.match(/[^.!?…\n]+[.!?…]?/g) ?? []) {
      const q = m.replace(/\s+/g, " ").replace(/^[\s,;:)»-]+/, "").replace(/[.!…]$/, "").trim();
      if (!q.endsWith("?") && !ASKS.test(q)) continue;
      if (q.length < 8 || /\b(comment (allez|vas)|vous allez bien|(ç|c)a va)\b/i.test(q)) continue;
      const shown = q.length > MAX_QUESTION_LENGTH ? `${q.slice(0, MAX_QUESTION_LENGTH).replace(/\s+\S*$/, "")}… ?` : q;
      if (!out.includes(shown)) out.push(shown);
    }
  }
  return out.slice(0, MAX_QUESTIONS);
}

export function stepLabel(step: NextStep, name: string, questions: number): string {
  if (step === "nudge") return `Relancer ${name}`;
  if (step === "resume") return `La suite avec ${name}`;
  if (questions === 0) return `Des questions à poser à ${name} ?`;
  return questions === 1 ? `${name} vous a posé une question` : `${name} vous a posé des questions`;
}

/** Ce que le propriétaire veut souvent savoir. Faire connaissance reste une question, jamais une condition. */
export function usualQuestions(startDate?: string | null): string[] {
  const d = startDate ? day(startDate) : null;
  return [
    d ? `À quelle heure pensez-vous arriver le ${ordinal(d)} ?` : "Quand pensez-vous arriver ?",
    "Serez-vous là le soir et la nuit ?",
    "Aimeriez-vous faire connaissance avant ?",
  ];
}

export function composeReply(name: string, askedCount: number, answer: string, asks: string[]): string {
  const parts = [`Bonjour ${name}, merci pour votre message.`];
  if (answer.trim()) parts.push(`Pour ${askedCount > 1 ? "vos questions" : "votre question"} : ${asSentence(answer)}`);
  parts.push(asks.length ? askAll(asks) : "Et vous, qu'aimeriez-vous savoir d'autre ?");
  return bind(parts.join("\n\n"));
}

export function composeQuestions(name: string, asks: string[]): string {
  return bind(`Bonjour ${name}, je reviens vers vous pour la garde.\n\n${askAll(asks)}`);
}

export interface Deadline { id: string; label: string; phrase: string }

export function deadlines(now: Date = new Date()): Deadline[] {
  const plus = (n: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + n);
  return [
    { id: "demain", label: "Demain", phrase: `demain, ${long(plus(1))}` },
    { id: "jours", label: `D'ici ${long(plus(4))}`, phrase: `d'ici ${long(plus(4))}` },
    { id: "semaine", label: "D'ici une semaine", phrase: `d'ici ${long(plus(7))}` },
  ];
}

export function composeThinking(name: string, d: Deadline): string {
  return bind(`Bonjour ${name}, je prends encore un peu de temps pour réfléchir à la garde.\n\nJe vous donne ma réponse ${d.phrase}.`);
}

export function composeNudge(name: string, startDate?: string | null, endDate?: string | null): string {
  const what = startDate && endDate ? `la garde ${range(day(startDate), day(endDate))}` : "votre garde";
  return bind(`Bonjour ${name}, ${what} m'intéresse toujours. Avez-vous eu le temps de lire ma candidature ?\n\nJe réponds volontiers à vos questions. Et si vous avez déjà trouvé quelqu'un, un petit mot suffit.`);
}

// ── Écriture ──

const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const DAYS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const COUNT = ["", "une question", "deux questions", "trois questions"];
/** Premiers mots qui perdent leur majuscule après deux-points. Un prénom la garde. */
const COMMON_FIRST = /^(Oui|Non|Si|Parfois|Souvent|Jamais|Toujours|Les?|La|L'|Ils?|Elles?|Je|J'|Nous|On|C'est|Ce|Il|En|À|Pas|Un|Une|Des|Nos|Notre|Mes|Mon|Ma|Tout|Tous|Avec|Sans|Vous)(?=[\s,'’]|$)/;

function day(iso: string): Date { const [y, m, d] = iso.slice(0, 10).split("-").map(Number); return new Date(y, m - 1, d); }
function localDay(d: Date): string { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
function ordinal(d: Date): string { return d.getDate() === 1 ? "1er" : String(d.getDate()); }
function long(d: Date): string { return `${DAYS[d.getDay()]} ${ordinal(d)} ${MONTHS[d.getMonth()]}`; }
function range(a: Date, b: Date): string {
  if (a.getTime() === b.getTime()) return `du ${ordinal(a)} ${MONTHS[a.getMonth()]}`;
  const same = a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear();
  return `du ${ordinal(a)}${same ? "" : ` ${MONTHS[a.getMonth()]}`} au ${ordinal(b)} ${MONTHS[b.getMonth()]}`;
}
/** Espaces insécables : ni « ? » ni « janvier » seul en début de ligne. */
function bind(s: string): string { return s.replace(/ ([?!:])/g, "\u00A0$1").replace(new RegExp(`(\\d|1er) (${MONTHS.join("|")})`, "g"), "$1\u00A0$2"); }
function lower(s: string): string { return s.charAt(0).toLowerCase() + s.slice(1); }
function asSentence(answer: string): string {
  const t = answer.trim().replace(/\s+/g, " ");
  const s = COMMON_FIRST.test(t) || /^L['’]/.test(t) || /^J['’]/.test(t) ? lower(t) : t;
  return /[.!?…]$/.test(s) ? s : `${s}.`;
}
function askAll(asks: string[]): string {
  const [first, ...rest] = asks;
  const tail = rest.map((q, i) => (i === rest.length - 1 ? `Et ${lower(q)}` : q)).join(" ");
  return `J'ai ${COUNT[asks.length] ?? "quelques questions"} : ${lower(first)}${tail ? ` ${tail}` : ""}`;
}
