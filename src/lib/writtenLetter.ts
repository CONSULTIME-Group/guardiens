/**
 * Lot POST2 (31/12/2026, « Oui, coder » de Jérémie, maquette
 * https://claude.ai/artifact/8Bxg49Q3Sr4sKu8JTe2XRD) : le gardien écrit sa candidature.
 *
 * Le mot s'ouvre vide. Les dates, les personnes, le trajet et les questions se touchent ; rien
 * n'est coché d'avance. À l'envoi, le tout forme un seul texte (`applications.message`). Avant ce
 * lot, 47 candidatures sur 132 (10/11 au 30/12/2026) partaient sans un mot du gardien.
 */
import { useFeatureFlag } from "@/hooks/useFeatureFlag";
import { asksSentence, type SitAsk } from "@/lib/fiche1";
import { formatCityLabel } from "@/lib/cityLabel";

export const WRITTEN_LETTER_FLAG = "candidature_ecrite";

/** Interrupteur `candidature_ecrite` ; ?apercu=candidature montre l'écran sans l'allumer. */
export function useWrittenLetter(): { on: boolean; loading: boolean } {
  const flag = useFeatureFlag(WRITTEN_LETTER_FLAG);
  const preview = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("apercu") === "candidature";
  return { on: preview || flag.enabled, loading: !preview && flag.loading };
}

export type DatesAnswer = "all" | "part";
export type WhoAnswer = "one" | "two" | "family";
export type TravelAnswer = "car" | "train" | "open";

export interface LetterAnswers {
  dates: DatesAnswer | null;
  /** Dates écrites par le gardien quand il n'est libre qu'une partie du temps. */
  part: string;
  who: WhoAnswer | null;
  travel: TravelAnswer | null;
  /** Libellés des questions touchées. */
  asks: string[];
  /** Le gardien précise qu'il voyage avec ses animaux ou ses enfants. */
  companions: boolean;
}

export const EMPTY_ANSWERS: LetterAnswers = { dates: null, part: "", who: null, travel: null, asks: [], companions: false };

export function answeredCount(a: LetterAnswers): number {
  return [a.dates, a.who, a.travel, a.asks.length > 0, a.companions].filter(Boolean).length;
}

const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

/** « 13 février 2027 », tel que les fiches l'écrivent. */
function parseDay(text: string): { day: number; month: number; year: number } | null {
  const m = /^(\d{1,2})(?:er)? (\S+) (\d{4})$/.exec(text.trim());
  const month = m ? MONTHS.indexOf(m[2].toLocaleLowerCase("fr")) : -1;
  return m && month >= 0 ? { day: Number(m[1]), month, year: Number(m[3]) } : null;
}

export interface SitWindow {
  /** « Du 13 au 20 février, êtes-vous libre ? » */
  question: string;
  /** « Je suis libre du 13 au 20 février 2027. » */
  free: string;
}

/** La question des dates et sa réponse ; null sans dates lisibles ou une fois la garde finie. */
export function sitWindow(startDate: string, endDate: string, today = new Date()): SitWindow | null {
  const s = parseDay(startDate);
  const e = parseDay(endDate);
  if (!s || !e) return null;
  const num = (d: { day: number; month: number; year: number }) => d.year * 10000 + d.month * 100 + d.day;
  const now = num({ day: today.getDate(), month: today.getMonth(), year: today.getFullYear() });
  if (num(e) < now) return null;
  const day = (d: number) => (d === 1 ? "1er" : String(d));
  const end = `${day(e.day)} ${MONTHS[e.month]}`;
  // Garde déjà commencée : « du 28 décembre » n'a plus de sens, on parle de ce qui reste.
  if (num(s) < now) return { question: `D'aujourd'hui au ${end}, êtes-vous libre ?`, free: `Je suis libre dès maintenant et jusqu'au ${end} ${e.year}.` };
  if (num(s) === num(e)) return { question: `Le ${end}, êtes-vous libre ?`, free: `Je suis libre le ${end} ${e.year}.` };
  const sameYear = s.year === e.year;
  const start = `${day(s.day)}${sameYear && s.month === e.month ? "" : ` ${MONTHS[s.month]}`}`;
  return {
    question: `Du ${start} au ${end}, êtes-vous libre ?`,
    free: `Je suis libre du ${start}${sameYear ? "" : ` ${s.year}`} au ${end} ${e.year}.`,
  };
}

export interface LetterContext {
  window: SitWindow | null;
  /** Commune du profil du gardien. */
  sitterCity?: string | null;
  sitCity?: string | null;
  askOptions: SitAsk[];
  /** « mes animaux (un chien) et mes enfants », quand l'annonce ne les accepte pas. */
  companions?: string | null;
}

/** Les phrases tirées des réponses touchées, et d'elles seules. */
export function answerSentences(a: LetterAnswers, ctx: LetterContext): string[] {
  const out: string[] = [];
  if (a.dates === "all" && ctx.window) out.push(ctx.window.free);
  if (a.dates === "part") {
    const part = a.part.trim().replace(/[.\s]+$/, "");
    out.push(part ? `Je suis libre sur une partie des dates : ${part}.` : "Je suis libre sur une partie des dates.");
  }
  const who = a.who === "one" ? "Je viens sans accompagnant" : a.who === "two" ? "Nous venons à deux" : a.who === "family" ? "Nous venons en famille" : "";
  const by = a.travel === "car" ? "en voiture" : a.travel === "train" ? "en train ou en car" : "";
  if (who || by) {
    const home = formatCityLabel(ctx.sitterCity);
    const from = home && home !== formatCityLabel(ctx.sitCity) ? `depuis ${home.replace(/^Le(s?) /, "le$1 ")}` : "";
    out.push(`${[who || `Je viens ${by}`, who ? by : "", from].filter(Boolean).join(", ")}.`);
  }
  if (a.travel === "open") out.push("Le trajet reste à voir ensemble.");
  if (a.companions && ctx.companions) out.push(`Je précise que je voyage habituellement avec ${ctx.companions}.`);
  const asks = asksSentence(ctx.askOptions.filter((o) => a.asks.includes(o.label)).map((o) => o.phrase));
  if (asks) out.push(asks.replace("J'aimerais aussi en", "J'aimerais en"));
  return out;
}

/** Sans mot ni réponse, le propriétaire lit au moins de quoi il s'agit. */
export const BARE_LETTER = "Je vous propose ma candidature pour cette garde.";

export function letterGreeting(ownerName: string | null | undefined): string {
  return ownerName ? `Bonjour ${ownerName},` : "Bonjour,";
}

/** Le texte envoyé : le bonjour, le mot du gardien tel qu'il l'a écrit, puis ses réponses. */
export function composeLetter(ownerName: string | null | undefined, note: string, sentences: string[]): string {
  return [letterGreeting(ownerName), note.trim(), sentences.join(" ") || (note.trim() ? "" : BARE_LETTER)].filter(Boolean).join("\n\n");
}

/** Le mot d'une candidature reprise, sans le bonjour que la fenêtre ajoute déjà. */
export function noteFromLetter(letter: string): string {
  return letter.trim().replace(/^bonjour[^\n,!.]{0,40}[,!.]?[ \t]*(\n+|$)/i, "").trim();
}

/** Alma relit un mot déjà commencé, jamais une zone vide. */
export const ALMA_REVIEW_MIN = 40;

const DRAFT_KEY = (sitId: string) => `guardiens_application_note:${sitId}`;

export function readLetterDraft(sitId: string): { note: string; answers: LetterAnswers } {
  try {
    const raw = JSON.parse(sessionStorage.getItem(DRAFT_KEY(sitId)) ?? "null");
    if (raw && typeof raw.note === "string") return { note: raw.note, answers: { ...EMPTY_ANSWERS, ...raw.answers } };
  } catch {
    /* stockage indisponible ou illisible : la fenêtre s'ouvre vide */
  }
  return { note: "", answers: EMPTY_ANSWERS };
}

export function storeLetterDraft(sitId: string, note: string, answers: LetterAnswers): void {
  try {
    if (note.trim() || answeredCount(answers) > 0) sessionStorage.setItem(DRAFT_KEY(sitId), JSON.stringify({ note, answers }));
    else sessionStorage.removeItem(DRAFT_KEY(sitId));
  } catch {
    /* stockage indisponible : le mot reste dans la fenêtre */
  }
}
