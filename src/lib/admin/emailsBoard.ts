/** Lot OUT3 : règles pures de la page /admin/emails. Les faits viennent d'admin_emails_overview. */
import { adminLabel } from "@/lib/admin/labels";

export interface TemplateRow { name: string; sent: number; people: number; clicked: number; group: boolean }
export interface CutMember { id: string; name: string | null; since: string; seen: string; full: boolean; received: number; missed: number }
export interface BigSend { subject: string; template: string | null; at: string; sent: number; clicked: number }
export interface EmailsOverview {
  health: { late: number; stuck: boolean; lost: number; tries: number; fail_rate: number; waiting_seconds: number | null };
  cut: CutMember[];
  templates: TemplateRow[];
  draft_published: number;
  paused: { id: string; subject: string; at: string }[];
  big: BigSend[];
  survey_done: number;
  journeys: number;
  blocked: { total: number; deleted: number };
}

const num = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const rows = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
export function normalizeOverview(raw: unknown): EmailsOverview {
  const r = (raw ?? {}) as Record<string, any>;
  const h = r.health ?? {};
  return {
    health: { late: num(h.late), stuck: h.stuck === true, lost: num(h.lost), tries: num(h.tries), fail_rate: num(h.fail_rate), waiting_seconds: h.waiting_seconds == null ? null : num(h.waiting_seconds) },
    cut: rows<CutMember>(r.cut), templates: rows<TemplateRow>(r.templates), draft_published: num(r.draft_published),
    paused: rows(r.paused), big: rows<BigSend>(r.big), survey_done: num(r.survey_done), journeys: num(r.journeys),
    blocked: { total: num(r.blocked?.total), deleted: num(r.blocked?.deleted) },
  };
}

export const fr = (n: number) => n.toLocaleString("fr-FR");
const s = (n: number) => (n > 1 ? "s" : "");
const PARIS = { timeZone: "Europe/Paris" } as const;
export function day(iso: string, now = new Date()): string {
  const d = new Date(iso);
  const year = (x: Date) => x.toLocaleDateString("fr-FR", { year: "numeric", ...PARIS });
  const text = d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", ...PARIS }).replace(/^1 /, "1er ");
  return year(d) === year(now) ? text : `${text} ${year(d)}`;
}

/** Les envois partent-ils ? Une seule phrase, un seul seuil par cause. */
export function healthText(h: EmailsOverview["health"]): { ok: boolean; text: string } {
  if (h.stuck) return { ok: false, text: "Les envois sont arrêtés : trop d'emails d'un coup, ils reprendront seuls." };
  if (h.waiting_seconds !== null && h.waiting_seconds > 900) return { ok: false, text: `Les envois prennent du retard : le plus ancien attend depuis ${Math.round(h.waiting_seconds / 60)} minutes.` };
  if (h.late > 0) return { ok: false, text: `${fr(h.late)} email${s(h.late)} en retard de plus de deux heures.` };
  if (h.lost > 0) return { ok: false, text: `${fr(h.lost)} email${s(h.lost)} perdu${s(h.lost)} dans la dernière heure.` };
  if (h.tries >= 5 && h.fail_rate > 0.3) return { ok: false, text: "Beaucoup d'échecs dans la dernière heure." };
  return { ok: true, text: "Les envois partent normalement." };
}
export const cutHeadline = (n: number): string =>
  n === 0 ? "Aucun membre actif n'est privé d'emails." : `${fr(n)} membre${s(n)} ${n > 1 ? "viennent" : "vient"} sur le site sans plus recevoir nos emails.`;

export function cutText(c: CutMember, now = new Date()): string {
  const missed = c.missed > 0 ? ` ${fr(c.missed)} message${s(c.missed)} ${c.missed > 1 ? "sont arrivés" : "est arrivé"} depuis.` : "";
  const what = c.full ? `Boîte pleine, emails coupés le ${day(c.since, now)}.` : c.received === 0 ? "Aucun email n'a jamais abouti." : `Adresse en échec depuis le ${day(c.since, now)}.`;
  const before = c.received > 0 ? ` ${fr(c.received)} email${s(c.received)} bien reçu${s(c.received)} avant.` : "";
  return `${what}${before}${missed} Vu sur le site le ${day(c.seen, now)}.`;
}

export type Family = "messages" | "annonces" | "accueil" | "entraide" | "rappels" | "groupes";
export const FAMILIES: Record<Family, string> = {
  messages: "Messages et gardes",
  annonces: "Annonces près de chez vous",
  accueil: "Accueil et réveil",
  entraide: "Entraide et sorties",
  rappels: "Rappels de profil et de brouillon",
  groupes: "Envois groupés",
};
/** Emails de compte ou d'équipe, réponses écrites à la main : sans bouton à cliquer, hors du tableau. */
const APART = /^(signup|recovery|magiclink|invite|email_change|reauthentication|account-|identity-|member-check|moderation-|report-|contact-reply|founder-personal|admin-|content-quality|analysis-)/;
const ANNONCES = new Set(["nearby-sit-alert", "sitter-daily-digest", "nearby-daily-digest", "alert-digest", "weekly-nearby-digest"]);
const ACCUEIL = /^(onboarding-|conseils-|relance-profil-incomplet|availability-nudge|owner-no-sit-|sitter-encourage-|helper-to-guard|discover-|reactivation-|affinity-completion|referral-)/;
const RAPPELS = /^(nudge-|relance-cp-manquant|sit-draft-|dormant-sitter-nudge|listing-unpublished-feedback|affinity-onboarding-nudge)/;

export function familyOf(t: Pick<TemplateRow, "name" | "group">): Family | null {
  if (t.group) return "groupes";
  if (APART.test(t.name)) return null;
  if (/^(mission|mutual|outing|entraide)/.test(t.name)) return "entraide";
  if (ANNONCES.has(t.name)) return "annonces";
  if (ACCUEIL.test(t.name)) return "accueil";
  if (RAPPELS.test(t.name)) return "rappels";
  return "messages";
}

export interface FamilyLine { key: Family; label: string; sent: number; clicked: number; share: number }
export function familyLines(templates: TemplateRow[]): FamilyLine[] {
  const by = new Map<Family, FamilyLine>();
  for (const t of templates) {
    const key = familyOf(t);
    if (!key) continue;
    const l = by.get(key) ?? { key, label: FAMILIES[key], sent: 0, clicked: 0, share: 0 };
    l.sent += t.sent;
    l.clicked += t.clicked;
    by.set(key, l);
  }
  return [...by.values()].map((l) => ({ ...l, share: l.sent > 0 ? l.clicked / l.sent : 0 })).sort((a, b) => b.share - a.share || b.sent - a.sent);
}
export const shareText = (l: FamilyLine): string => `${Math.round(l.share * 100)} %`;

/** La phrase suit les nombres : elle ne s'écrit que si l'écart est net. */
export function familySentence(lines: FamilyLine[]): string {
  const solid = lines.filter((l) => l.sent >= 50);
  if (solid.length < 2) return "";
  const get = (k: Family) => solid.find((l) => l.key === k);
  const msg = get("messages"); const grp = get("groupes");
  if (msg && grp && msg === solid[0] && msg.share >= 3 * grp.share) return "Les membres cliquent quand une personne leur écrit, et peu quand c'est nous.";
  return `${solid[0].label} : c'est là que les membres cliquent le plus.`;
}

const NAMES: Record<string, string> = { "sit-draft-reminder": "Rappel de brouillon", "nudge-missing-photo": "Photo de profil manquante", "nudge-sitter-gallery-photo": "Photos du gardien" };
/** Ces deux emails attendent une réponse écrite : zéro clic y est normal. */
const AWAITS_REPLY = new Set(["owner-no-sit-j21", "reactivation-d60"]);
export const REVIEW_MIN = 15;
export interface ReviewLine { name: string; label: string; text: string }
/** À revoir : email automatique reçu par 15 personnes au moins en 30 jours, sans un seul clic. */
export function toReview(o: Pick<EmailsOverview, "templates" | "draft_published">): ReviewLine[] {
  return o.templates
    .filter((t) => t.people >= REVIEW_MIN && t.clicked === 0 && familyOf(t) !== null && !t.group && !AWAITS_REPLY.has(t.name))
    .sort((a, b) => b.people - a.people)
    .map((t) => {
      const done = t.name !== "sit-draft-reminder" ? "" : o.draft_published === 0 ? ", aucune annonce publiée dans la semaine" : `, ${o.draft_published} annonce${s(o.draft_published)} publiée${s(o.draft_published)} dans la semaine`;
      return { name: t.name, label: NAMES[t.name] ?? adminLabel(t.name), text: `${fr(t.people)} membres l'ont reçu en 30 jours : aucun clic${done}.` };
    });
}

/** « 6 diffusions arrêtées en juillet », ou sur plusieurs mois. */
export function pausedText(p: EmailsOverview["paused"], now = new Date()): { title: string; detail: string } | null {
  if (p.length === 0) return null;
  const month = (iso: string) => day(iso, now).replace(/^\S+ /, "");
  const months = [...new Set(p.map((x) => month(x.at)))];
  const when = months.length === 1 ? ` en ${months[0]}` : ` depuis ${months[0]}`;
  return { title: `${p.length} diffusion${s(p.length)} arrêtée${s(p.length)}${when}`, detail: p.length > 1 ? "Classées, elles ne partiront plus. Ce qui est déjà parti reste compté." : "Classée, elle ne partira plus. Ce qui est déjà parti reste compté." };
}

const BIG: Record<string, string> = { "enquete-premiers-membres": "Enquête des premiers membres", "lancement-les-cles": "Centre de récompenses", "lettre-membres-novembre": "Lettre des fondateurs", "voeux-2027": "Vœux 2027", "voeux-2027-actifs": "Vœux 2027, membres actifs", "voeux-2027-avis": "Vœux 2027 et avis Trustpilot" };
export function bigLine(b: BigSend, surveyDone: number, now = new Date()): { title: string; detail: string } {
  const more = b.template === "enquete-premiers-membres" && surveyDone > 0 ? ` ${fr(surveyDone)} enquête${s(surveyDone)} terminée${s(surveyDone)} à ce jour.` : "";
  return { title: `${(b.template && BIG[b.template]) || b.subject}, ${day(b.at, now)}`, detail: `${fr(b.sent)} envoyé${s(b.sent)}, ${fr(b.clicked)} cliqué${s(b.clicked)}.${more}` };
}
