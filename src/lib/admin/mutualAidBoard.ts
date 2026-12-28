/** Lot PIL1 (23/12/2026) : règles pures de l'onglet « Chiffres » d'Entraide & sorties, sur la réponse d'admin_mutual_aid_board. */
import { properName } from "@/lib/admin/gestures";

/** Nul : depuis le début. */
export type MutualAidPeriod = 90 | 30 | null;
export const MUTUAL_AID_PERIODS: { value: MutualAidPeriod; label: string }[] = [
  { value: 90, label: "90 jours" }, { value: 30, label: "30 jours" }, { value: null, label: "Depuis le début" },
];

export interface MutualAidNeeds { published: number; members: number; proposed: number; talked: number; kept: number; confirmed: number; names: string[]; medianDays: number | null }
export interface MutualAidMonth { month: string; n: number }
export interface WaitingNeed { id: string; author: string; city: string; since: string; proposals: number; helper: string | null }
export interface StoppedMember { userId: string; name: string; city: string; at: string }
export interface MutualAidEmail { template: string; received: number; opened: number; clicked: number; firstAt: string | null }
export interface MutualAidBoard {
  days: MutualAidPeriod; needs: MutualAidNeeds; months: MutualAidMonth[]; waiting: WaitingNeed[]; stopped: StoppedMember[];
  composer: { opened: number; leftFirst: number; published: number };
  helpers: { total: number; recent: number; described: number; joined: number; joinedReady: number };
  emails: MutualAidEmail[];
}

const num = (v: unknown) => Number(v) || 0;
const str = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v.trim() : null);
const list = (v: unknown): any[] => (Array.isArray(v) ? v : []);
const s = (n: number) => (n > 1 ? "s" : "");

export function normalizeMutualAidBoard(raw: any): MutualAidBoard {
  // Une réponse sans ses chiffres est une lecture en échec, jamais une page de zéros.
  if (!raw?.needs || !Array.isArray(raw?.months)) throw new Error("réponse vide");
  const n = raw.needs;
  return {
    days: raw.days === 30 || raw.days === 90 ? raw.days : null,
    needs: {
      published: num(n.published), members: num(n.members), proposed: num(n.proposed), talked: num(n.talked), kept: num(n.kept), confirmed: num(n.confirmed),
      names: list(n.names).map((x) => properName(String(x))), medianDays: n.median_days == null ? null : Number(n.median_days),
    },
    months: list(raw.months).map((m) => ({ month: String(m.month), n: num(m.n) })),
    waiting: list(raw.waiting).map((w) => ({ id: String(w.id), author: properName(str(w.first_name) ?? "") || "L'auteur", city: properName(str(w.city) ?? ""), since: String(w.since), proposals: num(w.proposals), helper: properName(str(w.helper) ?? "") || null })),
    stopped: list(raw.stopped).map((m) => ({ userId: String(m.user_id), name: properName(str(m.first_name) ?? "") || "Un membre", city: properName(str(m.city) ?? ""), at: String(m.at) })),
    composer: { opened: num(raw.composer?.opened), leftFirst: num(raw.composer?.left_first), published: num(raw.composer?.published) },
    helpers: { total: num(raw.helpers?.total), recent: num(raw.helpers?.recent), described: num(raw.helpers?.described), joined: num(raw.helpers?.joined), joinedReady: num(raw.helpers?.joined_ready) },
    emails: list(raw.emails).map((e) => ({ template: String(e.template), received: num(e.received), opened: num(e.opened), clicked: num(e.clicked), firstAt: str(e.first_at) })),
  };
}

export const number = (n: number) => n.toLocaleString("fr-FR");

export function headline({ needs, days }: MutualAidBoard): string {
  const when = days ? `en ${days} jours` : "depuis le début";
  if (needs.published === 0) return `Aucun besoin publié ${when}`;
  const found = needs.kept === 0 ? "aucun n'a encore trouvé sa personne" : needs.kept === 1 ? "1 a trouvé sa personne" : `${number(needs.kept)} ont trouvé leur personne`;
  return `${number(needs.published)} besoin${s(needs.published)} ${when}, ${found}`;
}

const PARTS: Record<number, string> = { 2: "deux", 3: "trois", 4: "quatre", 5: "cinq", 6: "six" };
/** « Un besoin sur quatre » quand la part tombe juste, sinon les deux nombres. */
export function proposedShare({ published, proposed }: MutualAidNeeds): string {
  const k = proposed > 0 ? Math.round(published / proposed) : 0;
  if (PARTS[k] && Math.abs(proposed / published - 1 / k) < 0.03) return `Un besoin sur ${PARTS[k]} reçoit une proposition.`;
  return `${number(proposed)} besoin${s(proposed)} sur ${number(published)} ${proposed > 1 ? "reçoivent" : "reçoit"} une proposition.`;
}

const LONG_MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const SHORT_MONTHS = ["janv.", "févr.", "mars", "avril", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const monthIndex = (month: string) => Number(month.slice(5, 7)) - 1;
export const shortMonth = (month: string) => SHORT_MONTHS[monthIndex(month)] ?? month;

/** Mois du plus haut quand les mois finis ont nettement baissé depuis ; le mois en cours est incomplet, il ne compte pas. */
export function fallingSince(months: MutualAidMonth[]): string | null {
  const full = months.slice(0, -1);
  const last = full[full.length - 1];
  if (!last) return null;
  const peak = full.reduce((a, b) => (b.n >= a.n ? b : a), full[0]);
  return peak !== last && peak.n >= 10 && last.n <= peak.n * 0.6 ? LONG_MONTHS[monthIndex(peak.month)] : null;
}

/** Trois phrases au plus, chacune seulement quand les nombres la portent. */
export function reading(b: MutualAidBoard): string {
  if (b.needs.published === 0) return "";
  const silent = b.needs.proposed >= 4 && b.needs.talked / b.needs.proposed < 0.5;
  const since = fallingSince(b.months);
  return [
    proposedShare(b.needs),
    silent && "Ensuite, l'auteur répond rarement.",
    since && `${silent ? "Et les" : "Les"} besoins publiés baissent depuis ${since}.`,
  ].filter(Boolean).join(" ");
}

const joinNames = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} et ${names[names.length - 1]}`);

export interface JourneyStep { key: string; n: number; label: string; detail: string }
export function journey({ needs: n }: MutualAidBoard): JourneyStep[] {
  const silent = Math.max(0, n.proposed - n.talked);
  const d = n.medianDays == null ? null : Math.round(n.medianDays);
  return [
    { key: "published", n: n.published, label: `besoin${s(n.published)} publié${s(n.published)}`, detail: `par ${number(n.members)} membre${s(n.members)}` },
    { key: "proposed", n: n.proposed, label: n.proposed > 1 ? "reçoivent une proposition" : "reçoit une proposition", detail: d == null ? "" : d === 0 ? "le jour même, en général" : `au bout de ${d} jour${s(d)}, en général` },
    { key: "talked", n: n.talked, label: `auteur${s(n.talked)} ${n.talked > 1 ? "ont" : "a"} répondu`, detail: silent === 0 ? "" : silent > 1 ? `${number(silent)} sont restés silencieux` : "1 est resté silencieux" },
    { key: "kept", n: n.kept, label: n.kept > 1 ? "ont choisi leur personne" : "a choisi sa personne", detail: n.names.length > 0 && n.names.length <= 3 ? joinNames(n.names) : "" },
    { key: "confirmed", n: n.confirmed, label: `coup${s(n.confirmed)} de main confirmé${s(n.confirmed)}`, detail: "la question part après la date" },
  ];
}

export const waitingTitle = (w: WaitingNeed[]) => {
  const n = w.reduce((t, x) => t + x.proposals, 0);
  return n > 1 ? `${n} propositions attendent leur réponse` : "1 proposition attend sa réponse";
};

/** Lecture du premier écran : muette sous dix personnes ou quand la moitié passe. */
export const leavesFirstScreen = ({ opened, leftFirst }: MutualAidBoard["composer"]) => opened >= 10 && leftFirst / opened > 0.5;

const EMAIL_LABELS: Record<string, string> = {
  "mutual-aid-weekly-digest": "Résumé de la semaine",
  "mission-daily-digest": "Résumé du jour",
  "discover-entraide": "Découverte de l'entraide",
  "mission-help-needed": "Demande d'aide près de chez vous",
  "mission-invitation": "Invitation à répondre à un besoin",
  "mission-auto-closed": "Besoin arrivé à son terme",
  "mission-nudge-no-response": "Besoin sans réponse",
  "mission-nudge-close": "Besoin à clore",
  "mission-nudge-feedback": "Demande d'avis à l'auteur",
  "mission-nudge-feedback-helper": "Demande d'avis à la personne qui a aidé",
  "mission-proposal-accepted": "Proposition retenue",
  "mission-question-received": "Question reçue",
  "mission-question-answered": "Question qui a sa réponse",
  "mission-response-received": "Proposition reçue",
  "mission-response-waiting": "Proposition qui attend",
  "mission-wave-status": "Nouvelles de la diffusion",
  "mission-meetup-confirm-owner": "Le coup de main a eu lieu ? (auteur)",
  "mission-meetup-confirm-helper": "Le coup de main a eu lieu ? (personne qui a aidé)",
  "helper-to-guard": "De l'entraide à la garde",
  "entraide-ligne-relance": "Phrase d'entraide à compléter",
  "entraide-ligne-helps-with": "Ce que vous proposez",
};
export const emailLabel = (template: string) => EMAIL_LABELS[template] ?? "Autre email d'entraide";

/** Sous ce nombre d'envois, un email attend dans la liste repliée. */
const MAIN_EMAIL_MIN = 20;
export function splitEmails(emails: MutualAidEmail[]): { main: MutualAidEmail[]; others: MutualAidEmail[] } {
  const main = emails.filter((e) => e.received >= MAIN_EMAIL_MIN);
  return main.length > 0 ? { main, others: emails.filter((e) => e.received < MAIN_EMAIL_MIN) } : { main: emails, others: [] };
}
