/**
 * Lot OUT2 (23/12/2026) : règles pures de la page « Contrôles des membres » et de l'écran d'un signalement.
 * L'aperçu des emails se construit avec les textes mêmes des emails envoyés.
 */
import { buildModerationDecisionCopy, type ModerationAction, type ModerationTarget } from "../../../supabase/functions/_shared/moderation-decision-copy.ts";
import { reportOutcome, reportReasonLabel } from "../../../supabase/functions/_shared/report-resolved-copy.ts";
import { WAITING_TEXT, type WaitingKey } from "@/lib/admin/toolsCatalog";

export { reportReasonLabel };

const num = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const text = (v: unknown) => (typeof v === "string" && v ? v : null);
const list = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
const fr = (n: number) => n.toLocaleString("fr-FR");
const s = (n: number) => (n > 1 ? "s" : "");
const day = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "Europe/Paris" }) : "");
export const names = (x: string[]) => (x.length < 2 ? x.join("") : `${x.slice(0, -1).join(", ")} et ${x[x.length - 1]}`);
/** « de Paul », « d'Alice », « d'un membre ». */
export const de = (who: string) => (/^[aeiouyhàâéèêëîïôûù]/i.test(who) ? `d'${who}` : `de ${who}`);

// ── Page « Contrôles des membres » ──────────────────────────────────────────

const COUNTS = ["library_unused", "verified", "reports_done", "reviews", "reviews_low", "disputes_done", "experiences", "experience_members", "deletions", "deletions_self", "deletions_30", "deletions_prev"] as const;
export interface ProposedSkill { label: string; members: string[]; count: number }
export interface MemberChecks extends Record<(typeof COUNTS)[number], number> {
  waiting: Partial<Record<WaitingKey, number>>;
  skills: ProposedSkill[];
  library: string[];
  refused: string[];
  verified_last: string | null;
  reports_last: string | null;
}

export function normalizeMemberChecks(raw: unknown): MemberChecks {
  const r = (raw ?? {}) as Record<string, any>;
  const out = Object.fromEntries(COUNTS.map((k) => [k, num(r[k])])) as unknown as MemberChecks;
  out.waiting = Object.fromEntries(Object.entries(r.waiting ?? {}).map(([k, v]) => [k, num(v)]));
  out.skills = (Array.isArray(r.skills) ? r.skills : []).map((x: any) => ({ label: String(x.label ?? ""), members: list(x.members), count: num(x.count) })).filter((x) => x.label);
  out.library = list(r.library);
  out.refused = list(r.refused);
  out.verified_last = text(r.verified_last);
  out.reports_last = text(r.reports_last);
  return out;
}

export const CHECK_QUEUES: { key: WaitingKey; to: string; action: string }[] = [
  { key: "reports", to: "/admin/reports", action: "Lire" },
  { key: "verifications", to: "/admin/verifications", action: "Relire" },
  { key: "reviewDisputes", to: "/admin/review-disputes", action: "Trancher" },
  { key: "reviewsModeration", to: "/admin/reviews", action: "Relire" },
  { key: "experiences", to: "/admin/experiences", action: "Vérifier" },
  { key: "deletionRequests", to: "/admin/demandes-suppression", action: "Traiter" },
];

/** Files à ouvrir (les compétences se traitent sur la page même). */
export const openQueues = (x: MemberChecks) => CHECK_QUEUES.filter((q) => (x.waiting[q.key] ?? 0) > 0).map((q) => ({ ...q, text: WAITING_TEXT[q.key](x.waiting[q.key]!) }));

/** Compétences libres de l'ancienne bibliothèque, encore à lire dans la page Compétences. */
export const oldSkillsWaiting = (x: MemberChecks) => Math.max(0, (x.waiting.skills ?? 0) - x.skills.length);

export function checksHeadline(x: MemberChecks): { lead: string; detail: string } {
  const skills = Math.max(x.waiting.skills ?? 0, x.skills.length);
  const parts = [...openQueues(x).map((q) => q.text), ...(skills > 0 ? [`${skills} compétence${s(skills)} à relire`] : [])];
  if (parts.length === 0) return { lead: "Tout est à jour.", detail: "Un nouveau cas arrive ici et dans la Vue d'ensemble." };
  return { lead: `${names(parts)}.`, detail: "Le reste est à jour." };
}

export interface DoneLine { label: string; to: string; text: string; more?: string }
export function doneLines(x: MemberChecks): DoneLine[] {
  const last = (iso: string | null, word: string) => (iso ? `, ${word} le ${day(iso)}` : "");
  return [
    { label: "Pièces d'identité", to: "/admin/verifications", text: `${fr(x.verified)} validée${s(x.verified)}${last(x.verified_last, "la dernière")}`,
      more: x.refused.length ? `Nouvelle photo attendue : ${names(x.refused)}` : undefined },
    { label: "Signalements", to: "/admin/reports", text: `${fr(x.reports_done)} clos${last(x.reports_last, "le dernier")}` },
    { label: "Avis", to: "/admin/reviews", text: `${fr(x.reviews)} avis publiés${x.reviews > 0 ? `, ${x.reviews_low === 0 ? "tous à 5 étoiles" : `${fr(x.reviews_low)} sous 5 étoiles`}` : ""}` },
    { label: "Contestations d'avis", to: "/admin/review-disputes", text: x.disputes_done > 0 ? `${fr(x.disputes_done)} tranchée${s(x.disputes_done)}` : "aucune reçue à ce jour" },
    { label: "Expériences", to: "/admin/experiences", text: `${fr(x.experiences)} validée${s(x.experiences)} pour ${fr(x.experience_members)} membre${s(x.experience_members)}` },
    { label: "Compétences", to: "/admin/skills", text: `${fr(x.library.length)} dans la liste commune, dont ${fr(x.library_unused)} que personne n'utilise` },
    { label: "Comptes supprimés", to: "/admin/demandes-suppression", text: `${fr(x.deletions_30)} en 30 jours, contre ${fr(x.deletions_prev)} les 30 jours d'avant`,
      more: x.deletions > 0 ? `${fr(x.deletions_self)} des ${fr(x.deletions)} suppressions faites par les membres eux-mêmes` : undefined },
  ];
}

const plain = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const GENERIC = new Set(["animaux", "animal", "chien", "chiens", "chats", "assurer", "faire", "aider", "petit", "petits", "autre"]);
const stems = (t: string) => plain(t).split(/[^a-z0-9]+/).filter((w) => w.length >= 5 && !GENERIC.has(w)).map((w) => w.slice(0, 5));
/** Compétences de la liste qui partagent un mot plein avec la proposition. */
export function nearSkills(label: string, library: string[]): string[] {
  const own = new Set(stems(label));
  return library.filter((l) => stems(l).some((w) => own.has(w))).slice(0, 3);
}
export const matchSkills = (query: string, library: string[]) => library.filter((l) => plain(l).includes(plain(query.trim())));

// ── Signalement ouvert ──────────────────────────────────────────────────────

export type ReportKind = "outing" | "sit" | "small_mission" | "mission_question" | "review" | "message" | "perron_message" | "profile";
export type ReportChoice = "none" | "warn" | "hide" | "suspend";
export interface OpenReport {
  id: string; type: ReportKind; target_id: string; reason: string; details: string | null; status: string; note: string | null; created_at: string;
  reporter_id: string; reporter: string | null; exists: boolean; title: string | null; content: string | null; city: string | null; day: string | null; people: number | null;
  hidden: boolean; conversation_id: string | null; owner_id: string | null; owner: string | null; owner_status: string | null;
}

const THING: Record<ReportKind, { the: string; e: string; stays: string; gone: string }> = {
  outing: { the: "la sortie", e: "e", stays: "La sortie reste en ligne.", gone: "Elle quitte le site." },
  sit: { the: "l'annonce", e: "e", stays: "L'annonce reste en ligne.", gone: "Elle quitte le site." },
  small_mission: { the: "la demande", e: "e", stays: "La demande reste en ligne.", gone: "Elle quitte le site." },
  mission_question: { the: "la question", e: "e", stays: "La question reste en ligne.", gone: "Elle quitte le site." },
  review: { the: "l'avis", e: "", stays: "L'avis reste en ligne.", gone: "Il quitte le site." },
  message: { the: "le message", e: "", stays: "Le message reste lisible.", gone: "Son texte est remplacé dans la conversation." },
  perron_message: { the: "le message", e: "", stays: "Le message reste lisible dans le groupe.", gone: "Il disparaît de la conversation du groupe." },
  profile: { the: "le profil", e: "", stays: "Le profil reste en ligne.", gone: "" },
};
const thing = (k: ReportKind) => THING[k] ?? { the: "le contenu", e: "", stays: "Le contenu reste en ligne.", gone: "Il quitte le site." };

export function reportChoices(r: OpenReport): { key: ReportChoice; label: string; effect: string }[] {
  const t = thing(r.type);
  if (!r.exists) return [{ key: "none", label: "Clore le signalement", effect: "Le contenu a déjà quitté le site." }];
  // Deux signalements masquent une sortie d'office : la garder la remet en ligne.
  const stays = !r.hidden ? t.stays : r.type === "outing" ? "La sortie, masquée après deux signalements, revient en ligne."
    : r.type === "perron_message" ? "Le message, masqué après deux signalements, redevient lisible." : t.stays;
  return [
    { key: "none", label: "Rien à reprocher", effect: stays },
    { key: "warn", label: "Avertir", effect: `${stays} ${r.owner ?? "La personne"} reçoit un rappel des règles.` },
    ...(r.type === "profile" ? [] : [{ key: "hide" as const, label: `Masquer ${t.the}`, effect: `${t.gone}${r.type === "outing" && r.people ? ` ${r.people > 1 ? `Les ${r.people} inscrits sont prévenus` : "La personne inscrite est prévenue"}.` : ""}` }]),
    { key: "suspend", label: "Suspendre le compte", effect: `Plus aucune publication ni message, et le profil quitte le site, jusqu'à votre décision.${r.type === "outing" ? " La sortie est masquée." : ""}` },
  ];
}

export const confirmLabel = (c: ReportChoice | ""): string =>
  ({ none: "Clore et répondre", warn: "Avertir et prévenir", hide: "Masquer et prévenir", suspend: "Suspendre et prévenir", "": "Choisir une décision" })[c];

export function reportTitle(r: OpenReport): string {
  const who = r.owner ?? "un membre";
  if (!r.exists) return "Contenu déjà retiré";
  if (r.type === "profile") return `Profil ${de(who)}`;
  if (r.type === "message" || r.type === "perron_message") return `Message ${de(who)}`;
  if (r.type === "review") return `Avis ${de(who)}`;
  if (r.type === "mission_question") return `Question ${de(who)}`;
  return r.title || "Annonce sans titre";
}
export function reportContext(r: OpenReport): string {
  if (!r.exists) return "";
  const when = r.day ? day(r.day) : "";
  const kind: Partial<Record<ReportKind, string>> = { outing: "Sortie", sit: "Annonce de garde", small_mission: "Besoin d'entraide", perron_message: "Conversation de groupe, message" };
  const head = kind[r.type];
  const parts = [head ? `${head} ${de(r.owner ?? "un membre")}` : "", when ? `le ${when}` : "", r.city ?? ""].filter(Boolean).join(", ");
  const people = r.type === "outing" && r.people !== null ? `${r.people} inscrit${s(r.people)}.` : "";
  return [parts ? `${parts.charAt(0).toUpperCase()}${parts.slice(1)}.` : "", people].filter(Boolean).join(" ");
}

const EMAIL_TARGET: Record<string, ModerationTarget> = { sit: "listing", perron_message: "message" };
/** Les deux emails, avec les textes réellement envoyés. */
export function reportEmails(r: OpenReport, choice: ReportChoice | "", rule: string | null, facts: string, message: string): { to: string; lines: string[] }[] {
  if (!choice) return [];
  const target = EMAIL_TARGET[r.type] ?? (r.type as ModerationTarget);
  const out: { to: string; lines: string[] }[] = [];
  if (choice !== "none" && r.exists) {
    const copy = buildModerationDecisionCopy({
      action: choice as ModerationAction, targetType: target, facts, ruleStatement: rule ?? undefined, memberMessage: message,
      ...(choice === "suspend" ? { durationDays: null } : {}),
    });
    out.push({ to: r.owner ?? "la personne concernée", lines: [
      ...copy.sections.filter((x) => ["measure", "facts", "rule"].includes(x.key)).flatMap((x) => x.lines),
      ...(copy.memberMessage ? [copy.memberMessage] : []), "L'email donne aussi les voies de recours.",
    ] });
  }
  out.push({ to: r.reporter ?? "la personne qui a signalé", lines: [
    "Nous avons bien examiné votre signalement.", reportOutcome(r.exists ? choice : "delete", target), "Votre signalement reste entre vous et nous.",
  ] });
  return out;
}
