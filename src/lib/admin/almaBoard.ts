/** Lot ALM1 (23/12/2026) : règles pures de /admin/alma, sur la réponse d'admin_alma_board. */
import { almaPageKindLabel, ALMA_PAGE_LABELS } from "../../../supabase/functions/_shared/alma-page-labels";
import { CORRECTION_PATHS } from "../../../supabase/functions/_shared/alma-corrections";
import { foldText } from "../../../supabase/functions/_shared/alma-site-knowledge";
import { ALMA_VERSION } from "../../../supabase/functions/_shared/alma-version";

export type AlmaPeriod = 7 | 30 | 90;
export const ALMA_PERIODS: AlmaPeriod[] = [30, 7, 90];

export interface AlmaTalk {
  id: string; at: string; userId: string; name: string; city: string; role: string; pagePath: string | null;
  question: string; answer: string | null; action: string | null; clicked: boolean; gesture: boolean;
  verdict: "juste" | "fausse" | null; correctionId: string | null; writtenAt: string | null;
}
export interface AlmaCorrectionRow { id: string; question: string; triggers: string[]; answer: string; path: string | null; active: boolean }
export interface AlmaMoment { key: string; label: string; seen: number; used: number; sent: number }
export interface AlmaBoard {
  days: number; talks: AlmaTalk[];
  hides: { members: number; firstDay: number; total: number; weeks: { week: string; n: number }[] };
  moments: AlmaMoment[]; applications: { withDraft: number; total: number };
  said: { shown: number; members: number; replies: number; top: { content: string; n: number }[] };
  corrections: AlmaCorrectionRow[];
  replay: { at: string; version: string | null; total: number; passed: number; failed: number } | null;
  texts: { active: number; total: number }; moods: number;
}

const num = (v: unknown) => Number(v) || 0;
const str = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v.trim() : null);
const list = (v: unknown): any[] => (Array.isArray(v) ? v : []);

const MOMENTS: [string, string][] = [
  ["candidature", "Écrire une candidature"], ["reponse_candidature", "Répondre à une candidature"],
  ["annonce", "Écrire son annonce de garde"], ["besoin", "Demander un coup de main"], ["premier_message", "Écrire un premier message"],
  ["reponse_guidee", "Répondre à un candidat, pas à pas"], ["suite_echange", "Reprendre un échange arrêté"], ["relance_candidature", "Relancer sa candidature"],
];

export function normalizeAlmaBoard(raw: any): AlmaBoard {
  const cowrite = list(raw?.cowrite);
  return {
    days: num(raw?.days) || 30,
    talks: list(raw?.conversations).map((c) => ({
      id: String(c.id), at: String(c.at), userId: String(c.user_id), name: str(c.first_name) ?? "Un membre", city: str(c.city) ?? "",
      role: c.role === "owner" ? "propriétaire" : "gardien", pagePath: str(c.page_path), question: str(c.question) ?? "", answer: str(c.answer),
      action: str(c.action), clicked: c.clicked === true, gesture: c.gesture === true,
      verdict: c.verdict === "juste" || c.verdict === "fausse" ? c.verdict : null, correctionId: str(c.correction_id), writtenAt: str(c.written_at),
    })),
    hides: {
      members: num(raw?.hides?.members), firstDay: num(raw?.hides?.first_day), total: num(raw?.hides?.total),
      weeks: list(raw?.hides?.weeks).map((w) => ({ week: String(w.week), n: num(w.n) })),
    },
    moments: MOMENTS.map(([key, label]) => {
      const r = cowrite.find((x) => x.moment === key);
      return { key, label, seen: num(r?.seen), used: num(r?.used), sent: num(r?.sent) };
    }).filter((m) => m.seen + m.used + m.sent > 0),
    applications: { withDraft: num(raw?.applications?.with_draft), total: num(raw?.applications?.total) },
    said: {
      shown: num(raw?.said?.shown), members: num(raw?.said?.members), replies: num(raw?.said?.replies),
      top: list(raw?.said?.top).map((t) => ({ content: String(t.content ?? ""), n: num(t.n) })),
    },
    corrections: list(raw?.corrections).map((c) => ({ id: String(c.id), question: String(c.question ?? ""), triggers: list(c.triggers).map(String), answer: String(c.answer ?? ""), path: str(c.path), active: c.active !== false })),
    replay: raw?.replay ? { at: String(raw.replay.at), version: str(raw.replay.version), total: num(raw.replay.total), passed: num(raw.replay.passed), failed: num(raw.replay.failed) } : null,
    texts: { active: num(raw?.texts?.active), total: num(raw?.texts?.total) }, moods: num(raw?.moods),
  };
}

/** Nom de la page où la question a été posée. */
export const pageName = (path: string | null): string | null => (path ? almaPageKindLabel(path) : null);

const TOPICS: { label: string; re: RegExp }[] = [
  { label: "répondre à quelqu'un ou lui écrire", re: /\b(repondre|reponse|reponses|lui ecrire|entrer en contact|bonjour (veronique|christine)|je suis indisponible|dates ne me conviennent)\b/ },
  { label: "vérifier son identité ou ajouter une photo", re: /\b(identite|selfie|photos?)\b/ },
  { label: "se rendre disponible", re: /\b(me (mettre|rendre) disponible|dates de disponibilites?|ma disponibilite)\b/ },
  { label: "régler ses alertes", re: /\balertes?\b/ },
  { label: "publier ou retirer une annonce", re: /\b(publier|depublier|supprimer|mon annonce)\b/ },
  { label: "trouver une garde", re: /\b(garde me correspond|gardes?|home sitting|house sitting)\b/ },
];

/** Les trois sujets qui réunissent le plus de membres, chaque question comptée dans un seul sujet. */
export function topTopics(talks: AlmaTalk[]): { label: string; people: number }[] {
  const by = new Map<string, Set<string>>();
  for (const t of talks) {
    if (t.gesture) continue;
    const topic = TOPICS.find((x) => x.re.test(foldText(t.question)));
    if (!topic) continue;
    by.set(topic.label, (by.get(topic.label) ?? new Set()).add(t.userId));
  }
  return [...by].map(([label, s]) => ({ label, people: s.size })).filter((x) => x.people > 1)
    .sort((a, b) => b.people - a.people).slice(0, 3);
}

export const recentTalks = (b: AlmaBoard, now = Date.now()) => b.talks.filter((t) => now - new Date(t.at).getTime() <= b.days * 86_400_000);
export const peopleCount = (talks: AlmaTalk[]) => new Set(talks.map((t) => t.userId)).size;

export interface AlmaPerson { userId: string; talks: AlmaTalk[] }
/** Réponses à relire, une personne à la fois, la plus récente d'abord. Les réponses d'un geste sont des textes déjà écrits. */
export function toRead(talks: AlmaTalk[]): AlmaPerson[] {
  const by = new Map<string, AlmaTalk[]>();
  for (const t of talks) if (!t.gesture && !t.verdict && t.answer) by.set(t.userId, [...(by.get(t.userId) ?? []), t]);
  return [...by].map(([userId, ts]) => ({ userId, talks: ts }));
}

/** Réponses fausses en attente d'une correction, puis membres à prévenir une fois la correction écrite. */
export const toCorrect = (talks: AlmaTalk[]) => talks.filter((t) => t.verdict === "fausse" && !t.correctionId);
export function toTell(talks: AlmaTalk[]): AlmaTalk[] {
  const seen = new Set<string>();
  return talks.filter((t) => t.verdict === "fausse" && !!t.correctionId && !t.writtenAt && !seen.has(t.userId) && !!seen.add(t.userId));
}

export function replayStale(b: AlmaBoard, version: string = ALMA_VERSION): boolean {
  return !b.replay || b.replay.version !== version;
}

/** Message proposé au membre ; modifiable avant l'envoi. */
export function apology(t: AlmaTalk, c: AlmaCorrectionRow | undefined): string {
  const name = t.name === "Un membre" ? "" : ` ${t.name}`;
  const q = t.question.replace(/\s+/g, " ").replace(/[\s?.!]+$/, "");
  return `Bonjour${name},\n\nVous aviez demandé à Alma « ${q} », et sa réponse était fausse. ${c?.answer ?? "Voici la bonne réponse : "}\n\nBonne journée,\nJérémie`;
}

export const CORRECTION_PAGES = CORRECTION_PATHS.map((path) => ({ path: path as string, label: ALMA_PAGE_LABELS[path] ?? path }));
/** Formulations écrites en liste, séparées par une virgule ou un retour à la ligne. */
export const splitTriggers = (s: string) => [...new Set(s.split(/[,\n;]+/).map((t) => t.trim()).filter(Boolean))].slice(0, 20);
export { correctionMatches } from "../../../supabase/functions/_shared/alma-corrections";
