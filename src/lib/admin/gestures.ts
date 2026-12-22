/**
 * Lot VE-1 (15/11/2026, maquette validée par Jérémie) : la vue d'ensemble
 * montre une ligne par personne ou par annonce, et son bouton fait le geste
 * sur place (« Écrire à Ludmila », « Prévenir les 2 gardiens »). Module pur :
 * il déplie la liste de travail (une ligne par type, lue aussi par l'email du
 * matin) en gestes, les range en deux temps (aujourd'hui, cette semaine) et
 * fusionne les signaux d'Alma d'un même membre.
 * Lot VE-6 (24/11/2026) : une annonce tient sur une seule ligne, tous types
 * de signaux confondus, et son bouton fait un geste faisable en un clic.
 */
import {
  departureLabel,
  sitIdOf,
  type DeadlineTone,
  type PilotageSignal,
  type WorkFamily,
  type WorkItem,
  type WorkListModel,
  WORK_FAMILY_ORDER,
} from "./pilotage";
import { elementLinkOf, workCopy } from "../../../supabase/functions/_shared/admin-work-list.ts";
import { daysUntilStart, SIGNAL_TYPES, SIT_ACTION_PRIORITY } from "../../../supabase/functions/_shared/admin-signal-config.ts";
import type { MemberDraftTopic } from "./memberMessageDrafts";
import { ownerAbsenceLabel, ownerAbsentDays } from "./ownerAbsence";

export type GestureKind = "write" | "broadcast" | "card" | "link" | "more" | "group";
export type GestureBucket = "today" | "week" | "later";

export interface GestureWrite {
  userId: string;
  /** Prénom quand il est connu, sinon vide. */
  firstName: string;
  sitId?: string;
  topic: MemberDraftTopic;
}

/** Lot VE-6 : message au propriétaire d'une annonce, écrit par ownerMessageDraft. */
export interface GestureOwnerWrite {
  userId: string;
  /** Prénom quand il est connu, sinon vide. */
  firstName: string;
  sitId: string;
  /** Types des signaux de la ligne : le gabarit suit le type principal. */
  types: string[];
  /** Candidatures sans réponse de l'annonce. */
  applications: number;
  city: string | null;
  startDate: string | null;
}

export interface Gesture {
  key: string;
  bucket: GestureBucket;
  family: WorkFamily;
  title: string;
  detail: string;
  /** Phrase du membre, citée telle quelle. */
  quote?: string;
  chip: string;
  tone: DeadlineTone;
  kind: GestureKind;
  /** Libellé du bouton : le verbe du geste. */
  actionLabel: string;
  /** Destination d'un geste « link ». */
  link?: string;
  links: { label: string; to: string }[];
  signals: PilotageSignal[];
  write?: GestureWrite;
  /** Second geste d'écriture, en lien (propriétaire d'une annonce sans candidature). */
  secondaryWrite?: GestureWrite & { label: string };
  children?: Gesture[];
  /** Lot VE-5 : la carte d'action du signal reste accessible sous « Autres gestes ». */
  moreActions?: boolean;
  /** Lot VE-6 : annonce de la ligne, tous types de signaux confondus. */
  sitId?: string;
  /** Lot VE-6 : type du signal principal de la ligne. */
  type?: string;
  /** Lot VE-6 : jours avant le départ d'une annonce sans candidature. */
  daysToStart?: number | null;
  /** Lot VE-6 : le bouton écrit au propriétaire, les signaux se ferment à l'envoi. */
  ownerWrite?: GestureOwnerWrite;
  /** Lot VE-6 : propriétaire absent, le bouton écrit et « Diffuser l'annonce » passe en lien. */
  ownerAbsentDays?: number;
  sort: number;
}

/** Lot VE-6 : signaux de garde auxquels on répond par un message au propriétaire. */
export const OWNER_WRITE_TYPES = new Set(["owner_sit_unconfirmed", "stalled_discussion", "pending_application"]);

/** Signaux d'Alma auxquels on répond par un message au membre. */
export const ALMA_WRITE_TYPES = new Set(["alma_frustration", "alma_bug_report", "alma_churn"]);

/** Annonce sans candidature : départ sous ce nombre de jours = aujourd'hui. */
export const NO_APPLICATION_TODAY_DAYS = 10;
/** Au-delà, les annonces lointaines se rangent dans une seule ligne. */
export const NO_APPLICATION_WEEK_DAYS = 30;

const DAY = 86_400_000;
const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : "");
const clean = (s: string) => s.replace(/[\u2014\u2013]/g, ",").replace(/\s+/g, " ").trim();
const profileOf = (s: PilotageSignal) => str(s.metadata?.profile_id) || (s.entity_type === "profile" ? str(s.entity_id) : "");
const isToday = (i: WorkItem) => i.tone !== "normal" || i.deadline.startsWith("Aujourd") || i.deadline.startsWith("Avant");
/** Lot ADM24 : une candidature restée sans réponse 14 jours remonte dans « Aujourd'hui », même loin du départ. */
export const UNANSWERED_APPLICATION_DAYS = 2 * 7;
/** Lot ADM31 : « Aujourd'hui » porte les départs dans les 3 jours (72 h). */
export const TODAY_DEPARTURE_DAYS = 3;

/** Jours sans réponse de la plus ancienne candidature d'une ligne : âge relevé à la détection plus le temps écoulé depuis. */
export function unansweredDays(signals: PilotageSignal[], now: number): number {
  let max = 0;
  for (const s of signals) {
    if (s.signal_type !== "pending_application") continue;
    const hours = Number(s.metadata?.hours_since_created);
    const seen = new Date(s.detected_at).getTime();
    if (!Number.isFinite(hours) || Number.isNaN(seen)) continue;
    max = Math.max(max, Math.floor((hours * 3_600_000 + Math.max(0, now - seen)) / DAY));
  }
  return max;
}

const toneRank = (t: DeadlineTone) => (t === "urgent" ? 0 : t === "late" ? 1 : 2);
const ROLE: Record<string, string> = { owner: "propriétaire", sitter: "gardien", both: "membre" };
const PAGE: Record<string, string> = {
  "/owner-profile": "son profil propriétaire",
  "/sitter-profile": "son profil gardien",
  "/sits": "ses annonces",
  "/dashboard": "son tableau de bord",
  "/messages": "sa messagerie",
};

const longDay = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Paris" });
};
/**
 * Lot ADM37 : dans un titre d'annonce saisi par un propriétaire, un mot de 4 lettres ou plus écrit tout
 * en capitales (« à BIDART ») prend ses majuscules (« à Bidart »). Les sigles courts (SPA, TGV) restent.
 */
export function softenShouting(text: string): string {
  return text.replace(/[\p{Lu}][\p{Lu}'-]{3,}/gu, (w) => (/[\p{Ll}]/u.test(w) ? w : properName(w)));
}

/** Lot ADM37 : titre et précision d'une ligne, et de ses lignes dépliables. */
function softenGesture(g: Gesture): Gesture {
  return { ...g, title: softenShouting(g.title), detail: softenShouting(g.detail), children: g.children?.map(softenGesture) };
}

/** Lot ADM26 : « 1 janvier » s'écrit « 1er janvier ». */
export const dayMonth = (iso: string) => {
  const d = new Date(`${iso.slice(0, 10)}T12:00:00Z`);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "Europe/Paris" }).replace(/^1 /, "1er ");
};

/**
 * Lot ADM26 : un prénom ou une ville saisi en capitales (« PAULINE ») ou tout en
 * minuscules (« claudia cano », « barjols ») s'affiche avec ses majuscules ;
 * une saisie déjà mêlée (« Jean-Pierre », « Saint-Cyr ») reste telle quelle.
 */
export function properName(raw: string): string {
  const v = raw.trim();
  if (!v || (v !== v.toUpperCase() && v !== v.toLowerCase())) return v;
  const small = new Set(["de", "du", "des", "la", "le", "les", "sur", "sous", "en", "au", "aux", "et", "d", "l"]);
  return v.toLowerCase().replace(/[\p{L}]+/gu, (w, i: number) => (i > 0 && small.has(w) ? w : w[0].toUpperCase() + w.slice(1)));
}
const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

/** « Aujourd'hui », « Depuis hier », « Depuis 4 jours ». */
export function sinceLabel(iso: string, now: number): string {
  const days = Math.max(0, Math.floor((now - new Date(iso).getTime()) / DAY));
  if (days === 0) return "Aujourd'hui";
  if (days === 1) return "Depuis hier";
  return `Depuis ${days} jours`;
}

function almaGesture(profileId: string, signals: PilotageSignal[], family: WorkFamily, today: boolean, now: number): Gesture {
  const types = new Set(signals.map((s) => s.signal_type));
  const meta = signals.map((s) => s.metadata ?? {});
  const pick = (k: string) => meta.map((m) => str(m[k])).find(Boolean) ?? "";
  const first = properName(pick("first_name"));
  const role = ROLE[pick("role")] ?? "";
  const city = pick("city");
  const messages = meta.flatMap((m) => (Array.isArray(m.messages) ? (m.messages as { text?: string; bug_item?: string; page_path?: string }[]) : []));
  const quote = clean(messages.map((x) => str(x?.text)).find(Boolean) ?? pick("excerpt"));
  const hint = messages.map((x) => str(x?.bug_item)).find(Boolean) ?? "";
  const page = pick("page_path") || (messages.map((x) => str(x?.page_path)).find(Boolean) ?? "");
  const oldest = signals.reduce((m, s) => (s.detected_at < m ? s.detected_at : m), signals[0].detected_at);
  const phrase = types.has("alma_churn")
    ? "pense à quitter Guardiens"
    : types.has("alma_frustration")
      ? "cherche de l'aide après un échange avec Alma"
      : "signale un problème à Alma";
  const who = [first || "Un membre", [role, city ? `à ${city}` : ""].filter(Boolean).join(" ")].filter(Boolean).join(", ");
  const where = page ? `, depuis ${PAGE[page] ?? `la page ${page}`}` : "";
  return {
    key: `alma:${profileId}`,
    bucket: today ? "today" : "week",
    family,
    title: `${who}${role || city ? "," : ""} ${phrase}`,
    detail: `${cap(longDay(oldest))}${where}.${hint ? ` Sujet : ${clean(hint)}.` : ""}`,
    quote: quote || undefined,
    chip: sinceLabel(oldest, now),
    tone: today ? "urgent" : "normal",
    kind: "write",
    actionLabel: first ? `Écrire à ${first}` : "Écrire au membre",
    links: [
      { label: "Sa fiche", to: `/admin/users?user=${encodeURIComponent(profileId)}` },
      { label: "Les échanges avec Alma", to: "/admin/alma" },
    ],
    signals,
    write: { userId: profileId, firstName: first, topic: types.has("alma_churn") ? "alma_churn" : "alma_help" },
    sort: new Date(oldest).getTime(),
  };
}

function noApplicationGesture(sitId: string, signals: PilotageSignal[], model: WorkListModel, family: WorkFamily, now: number): Gesture {
  const m = signals[0].metadata ?? {};
  const sit = model.sits.get(sitId);
  const title = clean(str(sit?.title) || str(m.sit_title) || "Annonce sans titre");
  const city = properName(str(sit?.city) || str(m.sit_city) || str(m.city));
  const start = str(sit?.start_date) || str(m.start_date);
  const days = start ? daysUntilStart(start, now) : null;
  const eligible = Number(m.eligible_sitters_count ?? 0) || 0;
  const published = Number(m.days_since_published ?? 0) || 0;
  const today = days !== null && days <= NO_APPLICATION_TODAY_DAYS;
  const named = city && !title.toLowerCase().includes(city.toLowerCase()) ? `${title}, ${city}` : title;
  const ownerId = str(m.owner_id);
  return {
    key: `sit:${sitId}`,
    bucket: today ? "today" : "week",
    family,
    title: `${named} : aucune candidature`,
    detail: [
      start && days !== null ? `Départ le ${dayMonth(start)}, ${departureLabel(days)}.` : "",
      published > 0 ? `Publiée il y a ${published} ${published > 1 ? "jours" : "jour"}.` : "",
      // Lot VE-6 : le compte inclut les gardiens déjà prévenus (lot ANN-3), la ligne le dit.
      eligible > 0 ? `${eligible} ${eligible > 1 ? "gardiens" : "gardien"} à proximité, déjà prévenus compris.` : "Rayon de diffusion à élargir.",
    ].filter(Boolean).join(" "),
    chip: days !== null ? `Départ ${departureLabel(days)}` : "Cette semaine",
    tone: today ? "urgent" : "normal",
    kind: "broadcast",
    // Lot ANN-3 : le nombre de gardiens du coin inclut ceux déjà prévenus,
    // le bouton dit donc le geste, la fenêtre de diffusion dit qui le recevra.
    actionLabel: "Diffuser l'annonce",
    links: [{ label: "L'annonce", to: `/admin/listings?sit=${encodeURIComponent(sitId)}` }],
    signals,
    secondaryWrite: ownerId
      ? { userId: ownerId, firstName: "", sitId, topic: "no_applications", label: "Écrire au propriétaire" }
      : undefined,
    sitId, type: "no_applications", daysToStart: days,
    sort: days ?? 9999,
  };
}

/**
 * Lot VE-7 : « titre, ville » d'une annonce dans le détail d'une ligne. Le
 * titre saisi par le membre perd sa ponctuation finale, la ville n'est dite
 * qu'une fois (« Garde de maison et d'animaux, à Puycelsi »).
 */
export function sitLabel(title: string, city: string): string {
  const t = clean(title).replace(/[\s.,;:!?…]+$/, "") || "Annonce sans titre";
  const c = clean(city).replace(/[\s.,;:]+$/, "");
  return c && !t.toLowerCase().includes(c.toLowerCase()) ? `${t}, ${c}` : t;
}

/** Lot VE-7 : titre d'une ligne qui porte une seule annonce, quand le titre par type compte (« de 1 propriétaire »). */
const LINE_TITLES: Record<string, string> = {
  owner_missing_coordinates: "Corriger le lieu du propriétaire à situer sur la carte",
};

const bucketRank = (b: GestureBucket) => (b === "today" ? 0 : b === "week" ? 1 : 2);
const byUrgency = (a: Gesture, b: Gesture) => bucketRank(a.bucket) - bucketRank(b.bucket) || toneRank(a.tone) - toneRank(b.tone) || a.sort - b.sort;
const sentence = (s: string) => (/[.!?…]$/.test(s.trim()) ? s.trim() : `${s.trim()}.`);

/** Lot VE-6 : un signal dit en mots courts dans « Aussi : … ». */
const ALSO_WORDS: Record<string, (k: number) => string> = {
  stalled_discussion: (k) => `${k} ${k > 1 ? "discussions" : "discussion"} à l'arrêt`,
  pending_application: (k) => `${k} ${k > 1 ? "candidatures" : "candidature"} sans réponse`,
  owner_sit_unconfirmed: () => "garde à confirmer",
  owner_missing_coordinates: () => "lieu à situer",
  sit_published_zero_reach: () => "zéro gardien touché",
  no_applications: () => "annonce sans candidature",
  stale_draft: () => "brouillon en attente",
  repeated_republish: () => "annonce republiée à répétition",
};

/** « 3 discussions à l'arrêt, garde à confirmer » : les autres signaux de l'annonce. */
export function alsoWords(signals: PilotageSignal[]): string {
  const counts = new Map<string, number>();
  for (const s of signals) counts.set(s.signal_type, (counts.get(s.signal_type) ?? 0) + 1);
  return [...counts]
    .map(([type, k]) => (ALSO_WORDS[type] ? ALSO_WORDS[type](k) : clean((SIGNAL_TYPES[type]?.label ?? "autre signal").toLowerCase())))
    .join(", ");
}

/** Signal principal d'une annonce : la diffusion, puis la cause, puis le verbe prioritaire, puis l'urgence. */
function mainOf(group: Gesture[]): Gesture {
  return group.find((g) => g.kind === "broadcast")
    ?? group.find((g) => g.type === "owner_missing_coordinates")
    ?? SIT_ACTION_PRIORITY.map((t) => group.find((g) => g.type === t)).find(Boolean)
    ?? [...group].sort(byUrgency)[0];
}

/**
 * Lot VE-6 : une ligne par annonce, tous types de signaux confondus. La ligne
 * « aucune candidature » absorbe les autres et garde son comportement ; sinon
 * le signal principal donne le titre et le bouton, le signal le plus pressé
 * donne l'échéance (une annonce garde sa place dans « Aujourd'hui »).
 */
function mergeSitGestures(list: Gesture[]): Gesture[] {
  const bySit = new Map<string, Gesture[]>();
  for (const g of list) if (g.sitId) bySit.set(g.sitId, [...(bySit.get(g.sitId) ?? []), g]);
  const out: Gesture[] = [];
  for (const g of list) {
    const group = g.sitId ? bySit.get(g.sitId) ?? [g] : [g];
    if (group.length === 1) { out.push(g); continue; }
    if (group[0] !== g) continue;
    const main = mainOf(group);
    const others = group.filter((x) => x !== main);
    const timing = main.kind === "broadcast" ? main : [...group].sort(byUrgency)[0];
    const links = [...main.links, ...others.flatMap((x) => x.links)]
      .filter((l, i, arr) => arr.findIndex((o) => o.to === l.to) === i);
    out.push({
      ...main,
      bucket: timing.bucket, tone: timing.tone, chip: timing.chip, sort: timing.sort,
      detail: `${sentence(main.detail)} Aussi : ${alsoWords(others.flatMap((x) => x.signals))}.`,
      links,
      signals: [...main.signals, ...others.flatMap((x) => x.signals)],
      secondaryWrite: main.secondaryWrite ?? others.map((x) => x.secondaryWrite).find(Boolean),
    });
  }
  return out;
}

/**
 * Lot VE-6 : une ligne de garde (garde à confirmer, discussion à l'arrêt,
 * candidatures sans réponse) écrit au propriétaire en un clic quand les
 * métadonnées donnent owner_id. La carte reste sous « Autres gestes ».
 */
function withOwnerWrite(g: Gesture, model: WorkListModel): Gesture {
  if (!g.sitId || g.kind !== "card" || !g.type || !OWNER_WRITE_TYPES.has(g.type)) return g;
  const withOwner = g.signals.find((s) => str(s.metadata?.owner_id));
  if (!withOwner) return g;
  const first = properName(g.signals.map((s) => str(s.metadata?.owner_first_name)).find(Boolean) ?? "");
  const sit = model.sits.get(g.sitId);
  const meta = (k: string) => g.signals.map((s) => str(s.metadata?.[k])).find(Boolean) ?? "";
  return {
    ...g,
    kind: "write",
    actionLabel: first ? `Écrire à ${first}` : "Écrire au propriétaire",
    moreActions: true,
    ownerWrite: {
      userId: str(withOwner.metadata?.owner_id),
      firstName: first,
      sitId: g.sitId,
      types: g.signals.map((s) => s.signal_type),
      applications: g.signals.filter((s) => s.signal_type === "pending_application").length,
      city: str(sit?.city) || meta("sit_city") || meta("city") || null,
      startDate: str(sit?.start_date) || meta("start_date") || null,
    },
  };
}

/**
 * Lot VE-6 : « Diffuser » seulement quand le propriétaire est là. Absent
 * depuis plus de 14 jours (ownerAbsentDays), le bouton de la ligne « aucune
 * candidature » écrit au propriétaire et la diffusion passe en lien. Présent,
 * date inconnue ou lecture en échec (aucune entrée) : la ligne reste telle quelle.
 */
export function applyOwnerAbsence(gestures: Gesture[], lastSeenBySit: Map<string, string | null> | null | undefined, now: number = Date.now()): Gesture[] {
  if (!lastSeenBySit || lastSeenBySit.size === 0) return gestures;
  return gestures.map((g): Gesture => {
    if (g.children) return { ...g, children: applyOwnerAbsence(g.children, lastSeenBySit, now) };
    if (g.kind !== "broadcast" || !g.sitId || !g.secondaryWrite) return g;
    const days = ownerAbsentDays(lastSeenBySit.get(g.sitId), now);
    if (days === null) return g;
    return { ...g, ownerAbsentDays: days, actionLabel: g.secondaryWrite.label, detail: `${sentence(g.detail)} ${ownerAbsenceLabel(days)}.` };
  });
}

/** Annonces des lignes « aucune candidature », lignes repliées comprises. */
export function broadcastSitIds(gestures: Gesture[]): string[] {
  const ids = gestures.flatMap((g) => (g.children ? broadcastSitIds(g.children) : g.kind === "broadcast" && g.sitId ? [g.sitId] : []));
  return [...new Set(ids)].sort();
}

/** Une ligne par personne ou par annonce, triée : aujourd'hui, puis cette semaine. */
export function buildGestures(model: WorkListModel | null | undefined, now: number = Date.now()): Gesture[] {
  if (!model) return [];
  const built: Gesture[] = [];
  const alma = new Map<string, { signals: PilotageSignal[]; family: WorkFamily; today: boolean }>();

  for (const item of model.items) {
    // Lot ADM29 : annonce hors de France, le bouton ouvre l'annonce, « Marquer comme traité » ferme ses signaux.
    if (item.type === "listing_abroad") {
      built.push({
        key: item.key, bucket: "week", family: item.family,
        title: item.title, detail: item.detail, chip: item.deadline, tone: item.tone,
        kind: "link", actionLabel: "Ouvrir l'annonce", link: item.link,
        links: [], signals: item.signals, sort: item.waitingSince ? new Date(item.waitingSince).getTime() : now,
      });
      continue;
    }
    if (item.signals.length === 0) {
      built.push({
        key: item.key, bucket: isToday(item) ? "today" : "week", family: item.family,
        title: item.title, detail: item.detail, chip: item.deadline, tone: item.tone,
        kind: "link", actionLabel: item.title.split(" ")[0] || "Ouvrir", link: item.link,
        links: [], signals: [], sort: item.waitingSince ? new Date(item.waitingSince).getTime() : now,
      });
      continue;
    }
    // Lot UTI1 : plus personne n'entre par email. En tête de la liste, avec le nombre de personnes, vers « À aider ».
    if (item.type === "signup_email_down") {
      built.push({
        key: item.key, bucket: "today", family: item.family, type: item.type,
        title: item.title, detail: item.detail, chip: "En panne", tone: "urgent",
        kind: "link", actionLabel: item.action, link: item.link, links: [], signals: item.signals, sort: 0,
      });
      continue;
    }
    const groups = new Map<string, PilotageSignal[]>();
    for (const s of item.signals) {
      const profile = profileOf(s);
      if (ALMA_WRITE_TYPES.has(s.signal_type) && profile) {
        const cur = alma.get(profile) ?? { signals: [], family: item.family, today: false };
        cur.signals.push(s);
        cur.today = cur.today || isToday(item);
        alma.set(profile, cur);
        continue;
      }
      const key = sitIdOf(s) ?? (profile || s.id);
      groups.set(key, [...(groups.get(key) ?? []), s]);
    }
    for (const [key, signals] of groups) {
      const sitId = sitIdOf(signals[0]);
      if (item.type === "no_applications" && sitId) {
        built.push(noApplicationGesture(sitId, signals, model, item.family, now));
        continue;
      }
      const m = signals[0].metadata ?? {};
      const sit = sitId ? model.sits.get(sitId) : undefined;
      const label = sitId
        ? sitLabel(str(sit?.title) || str(m.sit_title), properName(str(sit?.city) || str(m.city)))
        : clean(properName(str(m.first_name)) || str(m.title) || str(m.excerpt));
      const single = groups.size === 1;
      const own = elementLinkOf(signals[0]);
      const profile = profileOf(signals[0]);
      const first = properName(str(m.first_name));
      // Lot VE-5 : meilleur gardien endormi, le bouton écrit ; le boost reste sous « Autres gestes ».
      if (item.type === "dormant_top_sitter" && profile) {
        const quiet = Number(m.days_since_last_application ?? 0) || 0;
        const reviews = Number(m.reviews_count ?? 0) || 0;
        built.push({
          key: `${item.key}:${key}`, bucket: isToday(item) ? "today" : "week", family: item.family,
          title: `${first || "Un gardien très apprécié"} a cessé de candidater`,
          detail: [reviews > 0 ? `${reviews} avis` : "", Number(m.avg_rating) ? `note de ${String(m.avg_rating).replace(".", ",")} sur 5` : "", quiet > 0 ? `dernière candidature il y a ${quiet} jours` : ""].filter(Boolean).join(", ").replace(/^./, (c) => c.toUpperCase()) + ".",
          chip: item.deadline, tone: item.tone, kind: "write", actionLabel: first ? `Écrire à ${first}` : "Écrire au gardien",
          links: own ? [{ label: "Sa fiche", to: own }] : [],
          signals, write: { userId: profile, firstName: first, topic: "dormant_sitter" }, moreActions: true,
          sort: new Date(signals[0].detected_at).getTime(),
        });
        continue;
      }
      const stale = item.type === "pending_application" ? unansweredDays(signals, now) : 0;
      const overdue = stale >= UNANSWERED_APPLICATION_DAYS;
      // Lot ADM27 : un brouillon dit son âge et sa date de départ (la liste ne porte que les départs sous 7 jours,
      // la garde commencée est déjà écartée en amont par la règle ADM1).
      let draftDetail = "";
      if (item.type === "stale_draft") {
        const start = str(sit?.start_date) || str(m.start_date);
        const toStart = start ? daysUntilStart(start, now) : null;
        const age = Number(m.days_since_created ?? 0) || 0;
        draftDetail = [
          age > 0 ? `Brouillon créé il y a ${age} ${age > 1 ? "jours" : "jour"}.` : "",
          start && toStart !== null ? `Départ le ${dayMonth(start)}, ${departureLabel(toStart)}.` : "",
        ].filter(Boolean).join(" ");
      }
      built.push({
        key: `${item.key}:${key}`, bucket: isToday(item) || overdue ? "today" : "week", family: item.family,
        sitId: sitId ?? undefined, type: item.type,
        title: LINE_TITLES[item.type] ?? (single ? item.title : workCopy(item.type).title(1)),
        detail: [label, draftDetail || (single ? item.detail : "")].filter(Boolean).map(sentence).join(" "),
        chip: overdue ? `Sans réponse depuis ${stale} jours` : item.deadline, tone: overdue && item.tone === "normal" ? "late" : item.tone, kind: "card", actionLabel: item.action || "Traiter",
        links: own ? [{ label: sitId ? "L'annonce" : "Sa fiche", to: own }] : [],
        signals, sort: new Date(signals[0].detected_at).getTime(),
        // Lot VE-5 : compte à examiner, un mot de bienvenue en second geste.
        secondaryWrite: item.type === "suspicious_account" && profile
          ? { userId: profile, firstName: first, topic: "account_welcome", label: first ? `Écrire à ${first}` : "Écrire au membre" }
          : undefined,
      });
    }
  }

  for (const [profileId, v] of alma) built.push(almaGesture(profileId, v.signals, v.family, v.today, now));

  // Lot VE-6 : une ligne par annonce, puis le geste d'écriture, puis les annonces lointaines.
  const merged = mergeSitGestures(built).map((g) => withOwnerWrite(g, model));
  const isFar = (g: Gesture) => g.kind === "broadcast" && g.daysToStart != null && g.daysToStart > NO_APPLICATION_WEEK_DAYS;
  const far = merged.filter(isFar);
  const out = merged.filter((g) => !isFar(g));

  if (far.length === 1) out.push(far[0]);
  else if (far.length > 1) {
    far.sort((a, b) => a.sort - b.sort);
    const cities = far.map((g) => g.title.replace(/ : aucune candidature$/, "")).slice(0, 6);
    out.push({
      key: "sit:far", bucket: "later", family: far[0].family,
      title: `${far.length} autres annonces sans candidature`,
      detail: `Départs ${far[0].chip.replace(/^Départ /, "")} et au-delà : ${cities.join(" · ")}${far.length > cities.length ? "…" : ""}.`,
      chip: `${far[0].chip} et plus`, tone: "normal", kind: "more", actionLabel: `Afficher les ${far.length}`,
      links: [], signals: far.flatMap((g) => g.signals), children: far, sort: far[0].sort + 10_000,
    });
  }

  // Lot ADM31 (décision de Jérémie, maquette du lot B) : « Aujourd'hui » ne garde que les départs sous 72 h,
  // pour les lignes d'annonce ; les alertes du site, les membres qui attendent et les candidatures sans réponse
  // depuis 14 jours y restent. Une annonce qui part plus tard passe sous « Cette semaine ».
  const startOfGesture = (g: Gesture): string => {
    const fromSit = g.sitId ? str(model.sits.get(g.sitId)?.start_date) : "";
    return fromSit || g.signals.map((x) => str(x.metadata?.start_date)).find(Boolean) || "";
  };
  const narrowed = out.map((g) => {
    // Une ligne sans annonce (membre qui attend, Alma) garde sa place : décision VE-1.
    if (g.bucket !== "today" || !g.sitId || g.family === "site" || g.chip.startsWith("Sans réponse depuis")) return g;
    const d = daysUntilStart(startOfGesture(g), now);
    if (d !== null && d <= TODAY_DEPARTURE_DAYS) return g;
    // L'échéance dit le départ, la couleur d'urgence reste à « Aujourd'hui ».
    return { ...g, bucket: "week" as const, daysToStart: g.daysToStart ?? d, tone: "normal" as const, chip: d !== null ? `Départ ${departureLabel(d)}` : g.chip };
  });
  // Lot ADM27 : « Cette semaine » ne garde que ce qui part sous 7 jours ou n'a pas de date ; le reste passe sous « Plus tard ».
  const dated = narrowed.map((g) => (g.bucket === "week" && g.daysToStart != null && g.daysToStart > 7 ? { ...g, bucket: "later" as const } : g));
  return foldForPilotage(dated.map(softenGesture)).sort(byUrgency);
}

const TONE_ORDER: DeadlineTone[] = ["urgent", "late", "normal"];

/**
 * Lot ADM35 (21/12/2026, « encore trop d'actions » de Jérémie, maquette du lot B) : une ligne par geste.
 * 1. Les annonces sans candidature (lignes lointaines comprises) forment un seul geste groupé,
 *    « Diffuser les N annonces », qui ouvre la diffusion groupée ; chaque annonce reste dépliable.
 * 2. Les deux lignes d'erreurs du site (nouvelles, ouvertes depuis plus de 24 h) n'en font qu'une.
 * 3. Les annonces hors de France tiennent en une ligne dépliable.
 * La pastille du menu compte ces lignes (workListBadgeText lit buildGestures).
 */
export function foldForPilotage(list: Gesture[]): Gesture[] {
  let out = list;

  // 1. Diffusion groupée.
  const isBroadcast = (g: Gesture) => g.kind === "broadcast";
  const lines = out.flatMap((g) => (g.key === "sit:far" ? (g.children ?? []) : isBroadcast(g) ? [g] : []));
  if (lines.length >= 2) {
    lines.sort((a, b) => (a.daysToStart ?? 99) - (b.daysToStart ?? 99) || a.sort - b.sort);
    // Le palier suit le départ le plus proche, comme une ligne d'annonce (lots ADM27 et ADM31).
    const first = lines[0].daysToStart;
    const bucket: GestureBucket = first == null ? lines[0].bucket : first <= TODAY_DEPARTURE_DAYS ? "today" : first <= 7 ? "week" : "later";
    const tone = bucket === "today" ? (TONE_ORDER.find((t) => lines.some((l) => l.tone === t)) ?? "normal") : "normal";
    const places = lines.map((l) => properName(l.title.replace(/ : aucune candidature$/, "").replace(/^.*, à /, ""))).slice(0, 5);
    out = out.filter((g) => g.key !== "sit:far" && !isBroadcast(g));
    out.push({
      key: "broadcast:group", bucket, family: lines[0].family,
      title: `Diffuser les ${lines.length} annonces sans candidature`,
      detail: `${places.join(" · ")}${lines.length > places.length ? "…" : "."}`,
      chip: lines[0].chip, tone, kind: "group", actionLabel: "Choisir et diffuser",
      links: [], signals: [], children: lines, sort: Math.min(...lines.map((l) => l.sort)),
    });
  }

  // 2. Erreurs du site.
  const fresh = out.find((g) => g.key === "site:errors");
  const old = out.find((g) => g.key === "site:errorsOld");
  if (fresh && old) {
    out = out.filter((g) => g !== fresh && g !== old);
    out.push({
      ...fresh, key: "site:errors-all", title: "Traiter les erreurs du site",
      detail: `${fresh.detail}, ${old.title.replace(/^Corriger /, "")}. ${old.detail}`.replace(/\.\./g, "."),
      actionLabel: "Traiter", link: fresh.link ?? old.link, sort: Math.min(fresh.sort, old.sort),
    });
  }

  // 3. Annonces hors de France.
  const abroad = out.filter((g) => g.key.startsWith("abroad:"));
  if (abroad.length >= 2) {
    abroad.sort((a, b) => a.sort - b.sort);
    const names = abroad.map((g) => g.title.replace(/^Vérifier l'annonce hors de France : /, ""));
    out = out.filter((g) => !g.key.startsWith("abroad:"));
    out.push({
      key: "abroad:all", bucket: "week", family: abroad[0].family,
      title: `Vérifier ${abroad.length} annonces hors de France`,
      detail: `${names.join(" · ")}. À retirer ou à voir avec les propriétaires.`,
      chip: "Cette semaine", tone: "normal", kind: "more", actionLabel: `Afficher les ${abroad.length}`,
      links: [], signals: abroad.flatMap((g) => g.signals), children: abroad, sort: abroad[0].sort,
    });
  }
  return out;
}

/** Lot ADM25 : nom court d'une famille, pour les pastilles du filtre. */
export const FAMILY_SHORT: Record<WorkFamily, string> = {
  site: "Site",
  depart: "Départs",
  membres: "Membres",
  vous: "À trancher",
  relances: "Relances",
};

/** Lot ADM25 : filtre de la liste par famille de geste ; null garde tout. */
export function filterGestures(gestures: Gesture[], family: WorkFamily | null): Gesture[] {
  return family ? gestures.filter((g) => g.family === family) : gestures;
}

/** Lot ADM25 : familles présentes dans la liste, dans l'ordre d'affichage, avec leur nombre de lignes. */
export function familyCounts(gestures: Gesture[]): { family: WorkFamily; count: number }[] {
  return WORK_FAMILY_ORDER
    .map((family) => ({ family, count: gestures.filter((g) => g.family === family).length }))
    .filter((f) => f.count > 0);
}

/** « 3 gestes aujourd'hui, 2 cette semaine. » */
export function gesturesSentence(gestures: Gesture[]): string {
  if (gestures.length === 0) return "Tout est à jour aujourd'hui.";
  const today = gestures.filter((g) => g.bucket === "today").length;
  const later = gestures.filter((g) => g.bucket === "later").length;
  const week = gestures.length - today - later;
  const parts = [
    today > 0 ? `${today} ${today > 1 ? "gestes" : "geste"} aujourd'hui` : "",
    week > 0 ? (today > 0 ? `${week} cette semaine` : `${week} ${week > 1 ? "gestes" : "geste"} cette semaine`) : "",
    later > 0 ? (today + week > 0 ? `${later} plus tard` : `${later} ${later > 1 ? "gestes" : "geste"} plus tard`) : "",
  ].filter(Boolean);
  return `${parts.join(", ")}.`;
}

/** Lot ADM32 : une annonce à diffuser dans le geste groupé. */
export interface GroupBroadcastTarget {
  key: string;
  sitId: string;
  signalId: string;
  label: string;
  chip: string;
  radiusKm: number;
}

/**
 * Lot ADM32 (maquette du lot B, « Gestes en groupe ») : les annonces sans candidature
 * diffusables d'un geste, au rayon proposé par le signal. Restent hors du groupe : un
 * propriétaire absent (on lui écrit d'abord) et un rayon de plus de 200 km (confirmation
 * explicite, annonce par annonce).
 */
export function groupBroadcastTargets(gestures: Gesture[], clampRadius: (v: unknown) => number, needsConfirmation: (km: number) => boolean): GroupBroadcastTarget[] {
  const flat = gestures.flatMap((g) => (g.kind === "more" || g.kind === "group" ? g.children ?? [] : [g]));
  const out: GroupBroadcastTarget[] = [];
  for (const g of flat) {
    if (g.kind !== "broadcast" || !g.sitId || g.ownerAbsentDays != null) continue;
    const signal = g.signals.find((x) => x.signal_type === "no_applications") ?? g.signals[0];
    if (!signal) continue;
    const radiusKm = clampRadius(signal.metadata?.eligible_radius_km ?? 150);
    if (needsConfirmation(radiusKm)) continue;
    out.push({ key: g.key, sitId: g.sitId, signalId: signal.id, label: g.title.replace(/ : aucune candidature$/, ""), chip: g.chip, radiusKm });
  }
  return out;
}
