/**
 * Lot PER3 (30/12/2026, maquettes https://claude.ai/artifact/RTWq8PfcRAumzvxupD4jHp, versions 16 et 17) :
 * règles et textes de l'écran du groupe. Sans lecture réseau (voir src/lib/perronRoomData.ts).
 */
import { capital, count, isNamedActivity, monthName } from "@/lib/perrons";
import { ofCity } from "@/lib/cityWords";
import { capitalizeFirstName } from "@/lib/displayName";
import type { OutingActivity } from "@/lib/outings";

export interface RoomPerson { id: string; first_name: string | null; avatar_url: string | null; verified: boolean; seats: number; with_dog: boolean; me: boolean }
export interface RoomOuting { id: string; slug: string; title: string; starts_at: string; place: string; status: string; past: boolean; lat: number | null; lng: number | null; exact: boolean; going: boolean; left: number }
export interface Room {
  ok: true; inside: true; id: string; slug: string; title: string; activity: OutingActivity; month: string; scope: "near" | "destination"; place_label: string;
  capacity: number; taken: number; status: "waiting" | "open" | "dated" | "closed"; closes_on: string; today: string;
  people: RoomPerson[]; captain: string | null; can_postpone: boolean; captain_offered_to_me: boolean;
  captain_vote: "open_to_all" | "done" | "asking" | "voting"; my_captain_vote: { choice: string | null } | null;
  days: Array<{ day: string; ok: string[] }>; best_days: string[]; vote_ends_at: string | null; answered: string[];
  /** Une fois la sortie définie : qui y va. Les autres restent dans la conversation. */
  going: string[] | null; outing: RoomOuting | null; blocked: string[];
}
export interface RoomMessage { id: string; user_id: string; first_name: string | null; avatar_url: string | null; kind: "text" | "joined" | "left" | "captain" | "dated"; body: string; hidden: boolean; at: string }

export type Stage = "closed" | "waiting" | "answer" | "wait" | "offer" | "fix" | "captain_works" | "asking" | "brassard" | "dated" | "past";

export const nameOf = (p: { first_name: string | null } | null | undefined): string => capitalizeFirstName(p?.first_name ?? null) || "Un membre";
export const meIn = (r: Room): RoomPerson | undefined => r.people.find((p) => p.me);
export const personOf = (r: Room, id: string | null): RoomPerson | undefined => r.people.find((p) => p.id === id);

/** Qui a donné ses jours a répondu : une arrivée ne redemande rien à personne. À trois et plus, on vote dans le même envoi. */
export const needsVote = (r: Room): boolean => r.people.length > 2 && r.captain_vote === "voting";
export function hasAnswered(r: Room): boolean {
  const me = meIn(r);
  return !!me && r.answered.includes(me.id);
}

/** Une étape à la fois, en tête de l'écran. */
export function stageOf(r: Room): Stage {
  const me = meIn(r);
  if (r.status === "closed") return "closed";
  if (r.status === "waiting") return "waiting";
  if (r.status === "dated") return r.outing?.past ? "past" : r.captain === null && r.captain_vote === "open_to_all" && r.outing?.going ? "brassard" : "dated";
  if (r.captain && r.captain === me?.id) return "fix";
  if (r.captain_offered_to_me) return "offer";
  if (!hasAnswered(r)) return "answer";
  if (r.captain_vote === "open_to_all") return "brassard";
  if (r.captain) return "captain_works";
  if (r.captain_vote === "asking") return "asking";
  return "wait";
}

const WEEK = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const utc = (day: string) => new Date(`${day}T00:00:00Z`);
/** « Samedi 13 février ». */
export const dayLabel = (day: string): string => `${capital(WEEK[utc(day).getUTCDay()])} ${Number(day.slice(8)) === 1 ? "1er" : Number(day.slice(8))} ${monthName(day)}`;
export const weekday = (day: string): string => capital(WEEK[utc(day).getUTCDay()]);

export interface CalendarDay { day: string; n: number; past: boolean; others: number }
/** Le mois, semaine par semaine à partir du lundi : `lead` cases vides avant le 1er. */
export function monthDays(r: Pick<Room, "month" | "today" | "days">, meId: string | undefined): { lead: number; days: CalendarDay[] } {
  const [y, m] = r.month.split("-").map(Number);
  const total = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const by = new Map(r.days.map((d) => [d.day, d.ok.filter((id) => id !== meId).length]));
  return {
    lead: (utc(r.month).getUTCDay() + 6) % 7,
    days: Array.from({ length: total }, (_, i) => {
      const day = `${r.month.slice(0, 8)}${String(i + 1).padStart(2, "0")}`;
      return { day, n: i + 1, past: day <= r.today, others: by.get(day) ?? 0 };
    }),
  };
}
export const myDays = (r: Room): string[] => { const me = meIn(r); return me ? r.days.filter((d) => d.ok.includes(me.id)).map((d) => d.day) : []; };

/** Jours que le capitaine peut fixer : les plus partagés ; à défaut, ceux qui conviennent à une autre personne au moins. */
export function captainDays(r: Room): string[] {
  if (r.best_days.length > 0) return r.best_days;
  const me = meIn(r);
  return r.days.filter((d) => d.day > r.today && d.ok.some((id) => id !== me?.id)).map((d) => d.day);
}
/** La sortie définie d'abord : qui y va, puis qui suit la conversation. */
export function whoGoes(r: Room): { going: RoomPerson[]; others: RoomPerson[] } {
  if (!r.going) return { going: r.people, others: [] };
  const ids = new Set(r.going);
  return { going: r.people.filter((p) => ids.has(p.id)), others: r.people.filter((p) => !ids.has(p.id)) };
}
export const freeOn = (r: Room, day: string): RoomPerson[] => { const ok = r.days.find((d) => d.day === day)?.ok ?? []; return r.people.filter((p) => ok.includes(p.id)); };

const list = (names: string[]): string => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} et ${names[names.length - 1]}`);
/** « Capitaine : Nadia. Trois places à prendre. » Les prénoms sont déjà sous les portraits. */
export function peopleLine(r: Room): string {
  const cap = personOf(r, r.captain);
  const left = r.outing ? r.outing.left : Math.max(0, r.capacity - r.taken);
  const size = r.outing && !r.outing.past ? `${count(r.taken, "personne y va", "personnes y vont")}.` : "";
  const over = r.status === "closed" || r.outing?.past;
  return [
    cap ? (cap.me ? "Vous portez le brassard." : `Capitaine : ${nameOf(cap)}.`) : "",
    size,
    over ? "" : left === 0 ? "C'est complet." : `${count(left, "place à prendre", "places à prendre")}.`,
  ].filter(Boolean).join(" ");
}

/** Qui répond encore, sans pointer une seule personne quand le groupe est grand. */
export function waitingFor(r: Room): string {
  const names = r.people.filter((p) => !p.me && !r.answered.includes(p.id)).map(nameOf);
  // Tout le monde a répondu : le délai ne concerne plus personne, il manque un jour commun.
  if (names.length === 0) return "Vos jours ne se croisent pas encore. Regardez ceux des autres, ou parlez-en ci-dessous.";
  const end = r.vote_ends_at ? new Date(r.vote_ends_at).toLocaleString("fr-FR", { weekday: "long", hour: "numeric", timeZone: "Europe/Paris" }).replace(" à ", ", ") : null;
  const who = names.length <= 3 ? `${list(names)} ${names.length > 1 ? "répondent" : "répond"} encore` : `${names.length} personnes répondent encore`;
  return `${who}${end ? `, jusqu'à ${end}` : ""}. Dès que tout le monde a répondu, on avance.`;
}

export function eventLine(m: RoomMessage, meId: string | undefined): string {
  const me = m.user_id === meId;
  const n = nameOf(m);
  switch (m.kind) {
    case "joined": return me ? "Vous voilà dans le groupe." : `${n} rejoint le groupe.`;
    case "left": return me ? "Vous avez quitté le groupe." : `${n} a quitté le groupe.`;
    case "captain": return me ? "Vous portez le brassard." : `${n} porte le brassard.`;
    default: return me ? "Vous avez fixé la sortie." : `Capitaine ${n} a fixé la sortie.`;
  }
}

/** Un texte découpé en mots simples et en liens. Seuls http et https deviennent cliquables. */
export function linkParts(text: string): Array<{ text: string; href?: string }> {
  const out: Array<{ text: string; href?: string }> = [];
  let last = 0;
  for (const m of text.matchAll(/https?:\/\/[^\s<>"']+/gi)) {
    const raw = m[0].replace(/[.,;:!?)\]]+$/, "");
    const at = m.index ?? 0;
    if (at > last) out.push({ text: text.slice(last, at) });
    try { out.push({ text: raw, href: new URL(raw).href }); } catch { out.push({ text: raw }); }
    last = at + raw.length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out;
}
export const isOutside = (href: string): boolean => { try { return !/(^|\.)guardiens\.fr$/.test(new URL(href).hostname); } catch { return true; } };

const icsText = (s: string): string => s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");
export function outingIcs(o: RoomOuting, url: string, now = new Date()): string {
  const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const start = new Date(o.starts_at);
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Guardiens//Sortie//FR", "BEGIN:VEVENT", `UID:${o.id}@guardiens.fr`, `DTSTAMP:${stamp(now)}`, `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(new Date(start.getTime() + 3 * 3_600_000))}`, `SUMMARY:${icsText(o.title)}`, `LOCATION:${icsText(o.place)}`, `URL:${url}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
}
export const mapsUrl = (o: RoomOuting, city: string): string =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.exact && o.lat !== null && o.lng !== null ? `${o.lat},${o.lng}` : `${o.place}, ${city}`)}`;

const REFUSALS: Readonly<Record<string, string>> = {
  best_day: "Les réponses viennent de changer : choisissez parmi les jours qui réunissent le plus de monde.",
  two_needed: "Ce jour attend une deuxième personne. Choisissez-en un autre.",
  place: "Donnez une heure, et un lieu de 2 à 120 caractères.",
  day: "Ce jour est passé. Choisissez-en un autre.",
  taken: "Quelqu'un vient de prendre le brassard.",
  not_captain: "Le brassard a changé de bras. La page se met à jour.",
  done: "Le vote est terminé.",
  closed: "Ce groupe est fermé.",
  length: "Gardez 1 000 caractères au plus.",
  too_many: "Beaucoup de messages d'un coup. Reprenez dans un moment.",
  twice: "Ce groupe a déjà été reporté deux fois.",
  full: "Toutes les places sont prises.",
  self: "Votre voix va à quelqu'un d'autre que vous.",
  choice: "Cette personne a quitté le groupe. Choisissez quelqu'un d'autre.",
  past: "Cette sortie a déjà eu lieu.",
  not_found: "Ce groupe a changé. La page se met à jour.",
};
export const roomRefusal = (reason: string | undefined): string => REFUSALS[reason ?? ""] ?? "Le geste n'a pas abouti. Réessayez dans un instant.";
/** Une photo arrive tard, un pas en arrière ne coûte rien : 12 secondes entre deux lectures. */
export const ROOM_REFRESH_MS = 12_000;

export interface AskIdea { state: "ask" | "outing"; activity: OutingActivity; category: string; month: string; city: string; others: number; perron: string | null; people: number }
export type Idea =
  /** Lot PER5 : `why` dit ce qui manque pour poser une question ; absent, il n'y a rien à montrer. */
  | { state: "none"; why?: "tastes" | "place" | "done" }
  | (AskIdea & { state: "ask" })
  /** Lot PER4 : une sortie déjà définie, avec ses places. */
  | (AskIdea & { state: "outing";
      outing: { id: string; slug: string; title: string; starts_at: string; meeting: string; people: number; left: number } })
  | { state: "waiting" | "room"; /** Lot PER5 : la question suivante, tant que l'envie attend. */ next?: AskIdea & { state: "ask" };
      /** Lot PER5 : ce que le groupe attend du membre. */ turn?: "days" | "meeting" | null; perron: string; slug: string; title: string; activity: OutingActivity; activity_note: string | null; month: string; status: "waiting" | "open" | "dated"; needs_me: boolean;
      place_label: string; starts_at: string | null; meeting: string | null; people: Array<{ id: string; first_name: string | null; avatar_url: string | null }> };

/** Le bloc des sorties a-t-il quelque chose à montrer sur le tableau de bord ? */
export function ideaShows(idea: Idea | null): boolean {
  if (!idea) return false;
  if (idea.state === "none") return idea.why === "tastes" || idea.why === "place";
  return idea.state === "waiting" || idea.state === "room" || isNamedActivity(idea.activity);
}

/** Qui d'autre serait tenté. Un nombre à partir de cinq personnes. */
export function askLine(i: AskIdea): string {
  if (i.perron) return i.people === 1 ? "Une personne en parle déjà, à 30\u00a0km de chez vous au plus." : `${count(i.people, "personne", "personnes")} en parlent déjà, à 30\u00a0km de chez vous au plus.`;
  if (i.others === 0) return `Dites oui, et la prochaine personne tentée autour ${ofCity(i.city)} vous rejoint.`;
  return `${i.others >= 5 ? count(i.others, "membre", "membres") : "D'autres membres"} autour ${ofCity(i.city)} aiment ça aussi.`;
}

/** Où en est mon groupe, et le geste qui l'ouvre. */
export function roomLine(i: Extract<Idea, { state: "waiting" | "room" }>): { text: string; open: string } {
  if (i.status === "dated" && i.starts_at) return { text: `Rendez-vous : ${i.meeting}.`, open: "Voir le rendez-vous" };
  if (i.turn === "meeting") return { text: "À vous de fixer le rendez-vous.", open: "Fixer le rendez-vous" };
  if (i.turn === "days") return { text: i.people.length === 1 ? `Dites à ${nameOf(i.people[0])} quels jours vous vont.` : "Dites aux autres quels jours vous vont.", open: "Choisir mes jours" };
  return i.needs_me ? { text: "Le groupe attend votre réponse.", open: "Entrer et répondre" } : { text: "Vos jours sont donnés, le groupe choisit.", open: "Voir le groupe" };
}

/** Tous les goûts, sur la page du membre. */
export const TASTES_PATH = "/profile?vue=gouts";
