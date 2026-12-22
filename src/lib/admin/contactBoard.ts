/**
 * Lot MC1 (22/12/2026) : Messages contact, qui attend vraiment une réponse.
 * Module pur : lit public.admin_contact_board (drizzle 0249).
 */
import { dayMonth, properName } from "./gestures";
import { whenLabel } from "./memberJourney";
import { calendarDate } from "@/lib/calendarDate";
import { contactSubjectLabel } from "./labels";
import { writtenByMember } from "../../../supabase/functions/_shared/contact-reply";

const DAY = 86_400_000;

export interface WaitingApplication { sit_id: string; city: string | null; since: string; start_date: string | null; owner_seen_at: string | null; candidates: number }
export interface ContactMember {
  id: string; first_name: string | null; role: string | null; city: string | null; avatar_url: string | null;
  last_seen_at: string | null; completion: number; identity: string | null;
  sit: { id: string; status: string; city: string | null; start_date: string | null; applications: number } | null;
  waiting: WaitingApplication[];
}
export interface ContactRow {
  id: string; name: string | null; email: string; subject: string | null; message: string; status: string; source: string | null;
  admin_notes: string | null; created_at: string; resolved_at: string | null;
  reply_email_at: string | null; reply_site_at: string | null; reply_failed: boolean; email_refused: boolean;
  member: ContactMember | null;
}

export function normalizeContactBoard(raw: unknown): ContactRow[] {
  return (Array.isArray(raw) ? raw : []).filter((r) => r && typeof r === "object" && typeof r.id === "string").map((r: any) => ({
    ...r, email: String(r.email ?? ""), message: String(r.message ?? ""), status: String(r.status ?? "new"),
    reply_email_at: r.reply_email_at ?? null, reply_site_at: r.reply_site_at ?? null,
    reply_failed: r.reply_failed === true, email_refused: r.email_refused === true,
    member: r.member ? { ...r.member, waiting: Array.isArray(r.member.waiting) ? r.member.waiting : [], sit: r.member.sit ?? null } : null,
  }));
}

/** waiting : réponse attendue ; unproven : classé répondu, sans réponse reçue. */
export type ContactState = "waiting" | "unproven" | "replied" | "settled" | "spam";
export function contactState(r: ContactRow): ContactState {
  if (r.status === "spam") return "spam";
  if (r.status === "closed") return "settled";
  if (r.status === "replied") return r.reply_email_at || r.reply_site_at ? "replied" : "unproven";
  return "waiting";
}

export type ContactTab = "repondre" | "repondus" | "demarchage" | "tous";
export const CONTACT_TABS: { key: ContactTab; label: string }[] = [
  { key: "repondre", label: "À répondre" }, { key: "repondus", label: "Répondus" }, { key: "demarchage", label: "Démarchage" }, { key: "tous", label: "Tous" },
];
export const inTab = (r: ContactRow, tab: ContactTab) => {
  const st = contactState(r);
  return tab === "tous" || (tab === "repondre" ? st === "waiting" || st === "unproven" : tab === "repondus" ? st === "replied" || st === "settled" : st === "spam");
};

const plain = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export const matchesSearch = (r: ContactRow, q: string) => {
  const words = plain(q).split(/\s+/).filter(Boolean);
  const hay = plain([r.name, r.member?.first_name, r.member?.city, r.email, r.subject, r.message].filter(Boolean).join(" "));
  return words.every((w) => hay.includes(w));
};

export const contactName = (r: ContactRow) => (r.member?.first_name ? properName(r.member.first_name) : r.name?.replace(/\s+/g, " ").trim() || r.email);
/** Prénom proposé après « Bonjour », modifiable avant l'envoi. */
export const greetingName = (r: ContactRow) =>
  (r.member?.first_name ? properName(r.member.first_name) : (r.name ?? "").trim().split(/\s+/)[0] ?? "").replace(/\s+/g, " ");

const ROLES: Record<string, string> = { owner: "Propriétaire", sitter: "Gardien", both: "Propriétaire et gardien" };
export function whoLine(r: ContactRow, now?: number): string {
  if (!r.member) return "Aucun compte à cette adresse";
  const seen = r.member.last_seen_at ? `visite ${whenLabel(r.member.last_seen_at, now)}` : "première visite à venir";
  return [ROLES[r.member.role ?? ""] ?? "Membre", r.member.city ? properName(r.member.city) : null, seen].filter(Boolean).join(" · ");
}

const FROM: Record<string, string> = { feedback: "« Donner mon avis »", alma: "Alma", contact: "la page Contact", "lettre-fondateurs": "la lettre des fondateurs" };
export const fromLabel = (r: ContactRow) => FROM[r.source ?? "contact"] ?? "le site";
export const excerpt = (r: ContactRow, max = 190) => {
  const t = writtenByMember(r.message).replace(/\s+/g, " ");
  return t.length > max ? `${t.slice(0, max).replace(/\s+\S*$/, "")}…` : t;
};

/** Ce que l'on sait de la suite donnée au message. */
export function followUp(r: ContactRow): string {
  const st = contactState(r);
  if (st === "waiting") return "";
  if (st === "spam") return "Classé en démarchage";
  if (st === "unproven") return r.reply_failed ? "Votre réponse n'est jamais arrivée" : "Aucun email de réponse au journal";
  if (r.reply_email_at) return `Réponse envoyée par email le ${dayMonth(r.reply_email_at)}`;
  if (r.reply_site_at) return `Réponse envoyée sur le site le ${dayMonth(r.reply_site_at)}`;
  return r.resolved_at ? `Réglé le ${dayMonth(r.resolved_at)}` : "Réglé";
}

const people = (n: number) => (n > 1 ? `${n} candidatures attendent` : "Sa candidature attend");

/** Ce que la personne vit en ce moment, la phrase la plus utile en premier. */
export function situation(r: ContactRow, now: number = Date.now()): { lines: string[]; sitId: string | null } {
  const m = r.member;
  if (!m) return { lines: [], sitId: null };
  const lines: string[] = [];
  let sitId: string | null = null;
  const w = m.waiting[0];
  if (w) {
    sitId = w.sit_id;
    lines.push(`Candidature${w.city ? ` à ${properName(w.city)}` : ""}, en attente de réponse depuis le ${dayMonth(w.since)}.${w.start_date ? ` Départ le ${dayMonth(w.start_date)}.` : ""}`);
    lines.push(`${people(w.candidates)} sur cette annonce. ${w.owner_seen_at ? `Dernière visite du propriétaire ${whenLabel(w.owner_seen_at, now)}.` : ""}`.trim());
    if (m.waiting.length > 1) lines.push(`${m.waiting.length} candidatures en attente au total.`);
  }
  if (m.sit) {
    sitId = sitId ?? m.sit.id;
    const place = m.sit.city ? ` à ${properName(m.sit.city)}` : "";
    const start = m.sit.start_date ? `, départ le ${dayMonth(m.sit.start_date)}` : "";
    lines.push(m.sit.status === "draft" ? `Un brouillon d'annonce${place}${start}.` : m.sit.status === "published"
      ? `Annonce en ligne${place}${start}, ${m.sit.applications} candidature${m.sit.applications > 1 ? "s" : ""} à lire.` : `Garde confirmée${place}${start}.`);
  }
  if (m.identity === "rejected") lines.push("Pièce d'identité refusée.");
  if (m.identity === "pending" || m.identity === "needs_review") lines.push("Pièce d'identité en cours de vérification.");
  return { lines, sitId };
}

type Theme = "waiting" | "delete_account" | "delete_listing" | "password" | "photo" | "other";
export function themeOf(r: ContactRow): Theme {
  const t = plain(`${contactSubjectLabel(r.subject)} ${writtenByMember(r.message)}`);
  if (r.member?.waiting.length && /(sans|pas de|aucune|jamais de) (reponse|retour|nouvelle)|(repond|recu) (pas|jamais)/.test(t)) return "waiting";
  if (/(supprim|ferm|clotur|efface)\S* .{0,25}(compte|profil)/.test(t)) return "delete_account";
  if (/(supprim|retir|enlev|suppression)\S* .{0,25}annonce/.test(t)) return "delete_listing";
  if (/mot de passe/.test(t)) return "password";
  if (/photo/.test(t) && /(ajout|telecharg|charg|mettre|autoris)/.test(t)) return "photo";
  return "other";
}

/** Texte proposé, à relire. Le bonjour et la signature s'ajoutent à l'envoi. */
export function replyDraft(r: ContactRow, now: number = Date.now()): string {
  switch (themeOf(r)) {
    case "waiting": {
      const w = r.member!.waiting[0];
      const soon = w.start_date && calendarDate(w.start_date).getTime() - now < 5 * DAY;
      return [
        `Votre déception est légitime : vous avez pris le temps de candidater${w.city ? ` à ${properName(w.city)}` : ""} le ${dayMonth(w.since)}, et cette candidature attend toujours sa réponse. Elle est bien arrivée chez le propriétaire.${soon ? ` Avec un départ prévu le ${dayMonth(w.start_date!)}, le plus sage est de garder vos dates libres pour une autre garde.` : ""}`,
        "Vos retours nous aident à améliorer ce point précis. Dites-moi ce qui vous aurait été utile, je vous lis.",
      ].join("\n\n");
    }
    case "delete_account": return "Merci pour votre message. Vous pouvez supprimer votre compte vous-même, en quelques secondes :\n\n1. Connectez-vous sur guardiens.fr.\n2. Ouvrez vos Réglages et descendez en bas de la page.\n3. Tapez SUPPRIMER pour confirmer.\n\nLa suppression est définitive : votre profil et vos données personnelles sont effacés. Si vous préférez que je m'en occupe, répondez simplement à cet email.\n\nBelle journée à vous,";
    case "delete_listing": return "Merci pour votre message. Le bouton « Supprimer l'annonce » vous attend sur votre annonce, tout en bas, dans la partie qui sert à la gérer. Vos échanges restent dans votre messagerie.\n\nSi vous préférez que je m'en occupe, répondez simplement à cet email.\n\nBelle journée à vous,";
    case "password": return "Merci pour votre message. Sur la page de connexion, touchez « Mot de passe oublié ? » : vous recevez un lien pour en choisir un nouveau. Votre téléphone ou votre navigateur vous propose ensuite de l'enregistrer, et il se remplit tout seul la fois suivante.\n\nSi le site vous le redemande encore, dites-moi quel appareil vous utilisez, je vous guide pas à pas.\n\nBelle journée à vous,";
    case "photo": return "Merci pour votre message. Votre téléphone doit autoriser le navigateur à ouvrir vos photos, une seule fois :\n\n1. Ouvrez les Paramètres du téléphone, puis Applications.\n2. Choisissez votre navigateur (Chrome, par exemple).\n3. Touchez Autorisations, puis Photos, et choisissez Autoriser.\n4. Revenez dans votre profil et ajoutez votre photo.\n\nSi l'ajout bloque encore, dites-moi la marque de votre téléphone, je vous guide pas à pas.\n\nBelle journée à vous,";
    default: return "";
  }
}

export const replySubject = (r: ContactRow) => {
  const s = r.subject?.trim();
  return !s || r.source === "feedback" || r.source === "alma" ? "Votre message à Guardiens" : `Re : ${s.replace(/^re\s*:\s*/i, "")}`;
};

/** La fonction d'envoi répond 200 même quand l'email est bloqué : c'est ici que ça se lit. */
export function sendOutcome(data: unknown): { sent: true } | { sent: false; refused: boolean; reason: string } {
  const d = (data ?? {}) as { success?: boolean; reason?: string };
  if (d.success === true) return { sent: true };
  const refused = d.reason === "email_suppressed" || d.reason === "invalid_recipient_email";
  return { sent: false, refused, reason: refused ? "Son adresse refuse nos emails." : d.reason === "account_suspended" ? "Son compte est suspendu, l'email est resté ici." : "L'email est resté ici. Réessayez dans un instant." };
}
