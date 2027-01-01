/**
 * Lot UTI1 (22/12/2026) : où en est un membre, et le geste qui l'aide.
 * Module pur : lit les faits de public.admin_member_facts (drizzle 0247), les
 * mêmes pour « À aider », la liste et la fiche.
 */
import { dayMonth, properName } from "./gestures";
import type { ChipTone } from "./listingBoard";

export type HelpGroup = "confirm" | "publish" | "finish";
export type MemberGestureKind = "message_sent" | "email_sent" | "resend_signup_confirmation" | "member_set_aside" | "member_back_in_list";

export interface MemberFacts {
  id: string;
  first_name: string | null;
  last_name: string | null;
  role: string | null;
  city: string | null;
  postal_code: string | null;
  avatar_url: string | null;
  email: string | null;
  account_status: string;
  created_at: string;
  last_seen_at: string | null;
  completion: number;
  email_confirmed: boolean;
  email_confirmed_at: string | null;
  sits: Record<string, number>;
  current_sit: { id: string; status: string; start_date: string | null; end_date: string | null; applications: number } | null;
  applications: number;
  done_sits: number;
  missions: number;
  mission_responses: number;
  pets: Record<string, number>;
  publish_visits: number;
  publish_last_at: string | null;
  last_auto: { template: string; at: string; opened: boolean } | null;
  signup_sent_at: string | null;
  email_refused: boolean;
  gesture: { kind: MemberGestureKind; at: string } | null;
  replied_conversation: string | null;
  twin: { id: string; email: string } | null;
  group?: HelpGroup | null;
}

export interface MemberJourney extends MemberFacts {
  emails: { template: string; at: string; opened: boolean; clicked: boolean }[];
}

export interface MemberBoard { rows: MemberFacts[]; members: number; new_7d: number; active_30d: number }

const isObj = (v: unknown): v is Record<string, any> => !!v && typeof v === "object" && !Array.isArray(v);
const num = (v: unknown) => Number(v) || 0;

/** Une réponse illisible vaut « inconnu », jamais une ligne inventée. */
export function normalizeFacts(raw: unknown): MemberFacts | null {
  if (!isObj(raw) || typeof raw.id !== "string") return null;
  return {
    ...(raw as MemberFacts),
    account_status: raw.account_status || "active",
    completion: num(raw.completion),
    email_confirmed: raw.email_confirmed !== false,
    sits: isObj(raw.sits) ? raw.sits : {},
    pets: isObj(raw.pets) ? raw.pets : {},
    applications: num(raw.applications),
    done_sits: num(raw.done_sits),
    missions: num(raw.missions),
    mission_responses: num(raw.mission_responses),
    publish_visits: num(raw.publish_visits),
    email_refused: raw.email_refused === true,
    current_sit: raw.current_sit ?? null,
    last_auto: raw.last_auto ?? null,
    gesture: raw.gesture ?? null,
    twin: raw.twin ?? null,
    replied_conversation: raw.replied_conversation ?? null,
  };
}

export function normalizeBoard(raw: unknown): MemberBoard {
  const r = isObj(raw) ? raw : {};
  return {
    rows: (Array.isArray(r.rows) ? r.rows : []).map(normalizeFacts).filter((x): x is MemberFacts => !!x),
    members: num(r.members), new_7d: num(r.new_7d), active_30d: num(r.active_30d),
  };
}

const DAY = 86_400_000;
const s = (k: number, one: string, many = `${one}s`) => `${k} ${k > 1 ? many : one}`;

/** « aujourd'hui », « hier », « il y a 3 jours », « le 2 octobre ». */
export function whenLabel(iso: string, now: number = Date.now()): string {
  const paris = (t: number) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(new Date(t));
  const days = Math.round((Date.parse(paris(now)) - Date.parse(paris(new Date(iso).getTime()))) / DAY);
  if (days <= 0) return "aujourd'hui";
  if (days === 1) return "hier";
  if (days <= 30) return `il y a ${days} jours`;
  const year = new Date(iso).getFullYear();
  return `le ${dayMonth(iso)}${year === new Date(now).getFullYear() ? "" : ` ${year}`}`;
}

const cap = (t: string) => (t ? t[0].toUpperCase() + t.slice(1) : t);
export const seenLabel = (iso: string | null, now?: number) => (iso ? cap(whenLabel(iso, now)) : "Première visite à venir");

export const memberName = (f: Pick<MemberFacts, "first_name" | "last_name" | "created_at">) =>
  f.first_name ? properName(f.first_name) : `Membre inscrit le ${dayMonth(f.created_at)}`;

export const ROLE_WORDS: Record<string, string> = { owner: "Propriétaire", sitter: "Gardien", both: "Propriétaire et gardien" };

const SPECIES: Record<string, [string, string]> = {
  dog: ["chien", "chiens"], cat: ["chat", "chats"], horse: ["cheval", "chevaux"], bird: ["oiseau", "oiseaux"],
  rodent: ["rongeur", "rongeurs"], fish: ["poisson", "poissons"], reptile: ["reptile", "reptiles"],
  farm_animal: ["animal de la ferme", "animaux de la ferme"], nac: ["petit compagnon", "petits compagnons"],
};
export const petsLabel = (pets: Record<string, number>) => {
  const parts = Object.entries(pets).map(([k, n]) => s(n, ...(SPECIES[k] ?? ["animal", "animaux"])));
  return parts.length < 2 ? parts.join("") : `${parts.slice(0, -1).join(", ")} et ${parts[parts.length - 1]}`;
};

export interface MemberStage { chip: string; tone: ChipTone | "good"; detail: string }

/** L'étape vraie d'un membre : elle remplace « Actif » dans la liste. */
export function memberStage(f: MemberFacts): MemberStage {
  if (f.account_status === "deleted") return { chip: "Compte supprimé", tone: "calm", detail: "" };
  if (f.account_status === "suspended") return { chip: "Suspendu", tone: "urgent", detail: "" };
  if (f.account_status === "deletion_pending") return { chip: "Suppression en cours", tone: "calm", detail: "" };
  const since = `Inscription du ${dayMonth(f.created_at)}`;
  if (!f.email_confirmed) return { chip: "Email à confirmer", tone: "soon", detail: since };
  if (!f.first_name || !f.city) return { chip: "Inscription à finir", tone: "soon", detail: f.first_name ? "Commune à renseigner" : "Prénom à renseigner" };
  const c = f.current_sit;
  const dates = c?.start_date && c.end_date ? `Du ${dayMonth(c.start_date)} au ${dayMonth(c.end_date)}` : "Dates à préciser";
  if (c?.status === "published") return { chip: "Annonce en ligne", tone: "good", detail: `${dates}, ${c.applications ? s(c.applications, "candidat") : "premier candidat attendu"}` };
  if (c?.status === "confirmed") return { chip: "Garde confirmée", tone: "good", detail: dates };
  if (c?.status === "in_progress") return { chip: "Garde en cours", tone: "good", detail: dates };
  if (c?.status === "draft") return { chip: "Brouillon à finir", tone: "soon", detail: dates };
  if (f.done_sits > 0) return { chip: "Déjà gardien", tone: "good", detail: `${s(f.done_sits, "garde faite", "gardes faites")}, ${s(f.applications, "candidature")}` };
  const sits = Object.values(f.sits).reduce((a, b) => a + num(b), 0);
  if (sits > 0) return { chip: "Annonce passée", tone: "calm", detail: s(sits, "annonce") };
  if (f.applications > 0) return { chip: "Candidatures envoyées", tone: "good", detail: s(f.applications, "candidature") };
  if (f.missions + f.mission_responses > 0) return { chip: "Participe à l'entraide", tone: "good", detail: [f.missions && s(f.missions, "besoin publié", "besoins publiés"), f.mission_responses && s(f.mission_responses, "réponse")].filter(Boolean).join(", ") };
  return f.role === "owner"
    ? { chip: "Première annonce à venir", tone: "calm", detail: `Profil à ${f.completion} %` }
    : { chip: "Premier pas à venir", tone: "calm", detail: `Profil à ${f.completion} %` };
}

export type MemberActionKind = "resend" | "open_twin" | "write_publish" | "write_finish" | "read_reply" | "open_listing";
export interface MemberAction { kind: MemberActionKind; label: string }

/** Un geste se laisse le temps de porter : la personne revient seule dans la liste ensuite. */
// member_back_in_list : une journée avant, pour revenir aussitôt même si l'horloge du poste retarde sur le serveur.
export const GESTURE_REST_DAYS: Record<MemberGestureKind, number> = { message_sent: 10, email_sent: 10, resend_signup_confirmation: 3, member_set_aside: 60, member_back_in_list: -1 };
const GESTURE_DONE: Record<MemberGestureKind, string> = {
  message_sent: "Message envoyé", email_sent: "Email envoyé", resend_signup_confirmation: "Confirmation renvoyée", member_set_aside: "Mis de côté", member_back_in_list: "Remis dans la liste",
};
export const gestureLabel = (g: MemberFacts["gesture"]) => (g ? `${GESTURE_DONE[g.kind] ?? "Geste fait"} le ${dayMonth(g.at)}` : "");

export interface HelpLine {
  group: HelpGroup;
  waiting: boolean;
  /** Ce qui bloque. */
  title: string;
  /** Ce que l'on a déjà fait, ou ce que l'on sait. */
  detail: string;
  /** « Retour le 1er janvier » pour une ligne en attente. */
  returnLabel: string | null;
  action: MemberAction;
}

const autoLine = (f: MemberFacts) =>
  f.last_auto ? `Relance automatique du ${dayMonth(f.last_auto.at)}${f.last_auto.opened ? ", ouverte" : ""}` : "Aucun message de notre part à ce jour";

export function helpLine(f: MemberFacts, now: number = Date.now()): HelpLine | null {
  const group = f.group;
  if (!group) return null;
  const name = f.first_name ? properName(f.first_name) : null;
  const rest = f.gesture ? new Date(f.gesture.at).getTime() + (GESTURE_REST_DAYS[f.gesture.kind] ?? 10) * DAY : 0;
  const waiting = !f.replied_conversation && rest > now;
  const base = { group, waiting, returnLabel: waiting ? `Retour le ${dayMonth(new Date(rest).toISOString())}` : null };
  if (f.replied_conversation) {
    return { ...base, title: "Vous a répondu", detail: gestureLabel(f.gesture), action: { kind: "read_reply", label: "Lire sa réponse" } };
  }
  const done = f.gesture ? gestureLabel(f.gesture) : null;
  if (group === "confirm") {
    if (f.twin) return { ...base, title: "Une adresse très proche a son compte actif", detail: `Sans doute la même personne : ${f.twin.email}`, action: { kind: "open_twin", label: "Ouvrir l'autre compte" } };
    if (f.email_refused) return { ...base, title: "Son adresse refuse nos emails", detail: "Sûrement une faute de frappe dans l'adresse", action: { kind: "resend", label: "Renvoyer l'email" } };
    return f.signup_sent_at
      ? { ...base, title: "L'email de confirmation attend son clic", detail: done ?? `Envoyé le ${dayMonth(f.signup_sent_at)}`, action: { kind: "resend", label: "Renvoyer l'email" } }
      : { ...base, title: "L'envoi de la confirmation manque au journal", detail: done ?? "À renvoyer pour lui ouvrir la porte", action: { kind: "resend", label: "Renvoyer l'email" } };
  }
  if (group === "finish") {
    return { ...base, title: f.first_name ? "Commune à renseigner, pour voir les annonces proches" : "Prénom et commune à renseigner", detail: done ?? autoLine(f), action: { kind: "write_finish", label: name ? `Écrire à ${name}` : "Écrire" } };
  }
  const pets = petsLabel(f.pets);
  const tried = f.publish_visits > 0 && f.publish_last_at ? `a ouvert « Publier » ${f.publish_visits > 1 ? `${f.publish_visits} fois` : "une fois"}, ${whenLabel(f.publish_last_at, now)}` : "";
  return {
    ...base,
    title: cap([`profil à ${f.completion} %`, pets, tried].filter(Boolean).join(", ")),
    detail: done ?? autoLine(f),
    action: { kind: "write_publish", label: name ? `Écrire à ${name}` : "Écrire" },
  };
}

export const HELP_GROUPS: { key: HelpGroup; title: string; hint: string }[] = [
  { key: "confirm", title: "Email de confirmation à renvoyer", hint: "Inscriptions des 14 derniers jours. Ce message leur ouvre l'entrée du site." },
  { key: "publish", title: "Une annonce à publier", hint: "Propriétaires venus depuis 14 jours, avec une première annonce à écrire. Les plus récents en premier." },
  { key: "finish", title: "Inscription à finir", hint: "Email confirmé, prénom ou commune à compléter, revenus au moins une fois." },
];

export interface NextStep { title: string; detail: string; action: MemberAction | null }

/** Tête de la fiche : le prochain pas, le même que dans « À aider ». */
export function nextStep(f: MemberFacts, now: number = Date.now()): NextStep | null {
  if (f.account_status !== "active") return null;
  const name = f.first_name ? properName(f.first_name) : null;
  const write = name ? `Écrire à ${name}` : "Écrire";
  if (f.replied_conversation) return { title: "Lire sa réponse", detail: gestureLabel(f.gesture), action: { kind: "read_reply", label: "Lire sa réponse" } };
  const group: HelpGroup | null = !f.email_confirmed ? "confirm" : !f.first_name || !f.city ? "finish"
    : f.role !== "sitter" && Object.keys(f.sits).length === 0 && (f.role === "owner" || f.publish_visits > 0 || Object.keys(f.pets).length > 0) ? "publish" : null;
  if (group) {
    const l = helpLine({ ...f, group }, now)!;
    const title = group === "confirm" ? "Confirmer son email" : group === "finish" ? "Finir son inscription" : "Sa première annonce";
    return { title, detail: `${l.title}. ${l.detail}.`, action: { ...l.action, label: l.action.kind.startsWith("write") ? write : l.action.label } };
  }
  const c = f.current_sit;
  if (c?.status === "published") return { title: c.applications > 0 ? "Choisir son gardien" : "Recevoir son premier candidat", detail: `${memberStage(f).detail}.`, action: { kind: "open_listing", label: "Ouvrir son annonce" } };
  if (c?.status === "draft") return { title: "Terminer son brouillon", detail: `${memberStage(f).detail}.`, action: { kind: "open_listing", label: "Ouvrir son brouillon" } };
  if (c) return { title: memberStage(f).chip, detail: `${memberStage(f).detail}.`, action: { kind: "open_listing", label: "Ouvrir son annonce" } };
  return null;
}

export interface JourneyStep { label: string; detail: string; done: boolean }
export function journeySteps(f: MemberFacts): JourneyStep[] {
  const stage = memberStage(f);
  const acted = stage.tone === "good" || Object.keys(f.sits).length > 0;
  return [
    { label: f.email_confirmed ? "Email confirmé" : "Email à confirmer", detail: f.email_confirmed_at ? `Le ${dayMonth(f.email_confirmed_at)}` : f.signup_sent_at ? `Envoyé le ${dayMonth(f.signup_sent_at)}` : "Envoi absent du journal", done: f.email_confirmed },
    { label: `Profil à ${f.completion} %`, detail: [f.first_name ? "Prénom" : "Prénom à renseigner", f.city ? "commune" : "commune à renseigner", petsLabel(f.pets)].filter(Boolean).join(", "), done: f.completion >= 60 },
    { label: acted ? stage.chip : f.role === "owner" ? "Première annonce" : "Premier pas", detail: acted ? stage.detail : "À venir", done: acted },
  ];
}

const TEMPLATE_WORDS: Record<string, string> = {
  signup: "Email de confirmation", recovery: "Mot de passe oublié", "admin-personal-message": "Votre email personnel", "onboarding-j1": "Bienvenue",
  "owner-envies-j3": "Lettre « Qu'est-ce qui vous ferait envie ? »", "owner-no-sit-j3": "Relance « première annonce »", "owner-no-sit-j10": "Relance « première annonce »", "owner-no-sit-j21": "Relance « première annonce »",
  "relance-profil-incomplet": "Relance du profil", "relance-cp-manquant": "Relance de la commune", "nudge-missing-photo": "Relance de la photo",
  "nudge-sitter-gallery-photo": "Relance de la galerie", "sitter-encourage-candidature": "Encouragement à candidater", "dormant-sitter-nudge": "Relance gardien",
  "reactivation-d30": "Relance après un mois", "reactivation-d60": "Relance après deux mois", "availability-nudge": "Rappel des disponibilités",
  "sitter-daily-digest": "Annonces du jour", "nearby-sit-alert": "Alerte annonce proche", "nearby-daily-digest": "Annonces proches", "alert-digest": "Récapitulatif d'alertes",
  "mutual-aid-weekly-digest": "Entraide de la semaine", "mission-help-needed": "Besoin d'un coup de main", "new-message": "Nouveau message", "unread-messages-reminder": "Messages à lire",
  "new-application": "Nouvelle candidature", "first-application-received": "Première candidature", "identity-verified": "Identité vérifiée", "sit-draft-reminder": "Relance du brouillon",
  "lancement-les-cles": "Lancement des clés", "lettre-membres-novembre": "Lettre aux membres", "enquete-premiers-membres": "Enquête des premiers membres", "voeux-2027": "Vœux 2027", "voeux-2027-actifs": "Vœux 2027, membres actifs", "voeux-2027-avis": "Vœux 2027 et avis Trustpilot", "discover-entraide": "Découverte de l'entraide",
};
export const templateWords = (t: string) => TEMPLATE_WORDS[t] ?? "Email du site";
