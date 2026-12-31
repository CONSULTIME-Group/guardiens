/**
 * Lot FP2 (30/12/2026) : la page d'une personne, règles pures.
 *
 * Une section vide est absente. Une valeur écrite d'office par la base (rayon 30 ou 100 km,
 * délai « dès que possible », durée et rythme « flexibles », logement « maison, campagne »)
 * n'est jamais montrée comme une réponse du membre.
 */
import { parisDate } from "@/lib/calendarDate";
import { isHomePhoto, photoName } from "@/lib/homePhotoNames";
import { stampRegionLabel } from "@/lib/keysMenagerie";

export const FICHE_FLAG = "fiche_v2";

const clean = (v: unknown): string => (typeof v === "string" ? v.trim() : "");

/** « Kily, Zebulon et Rio ». */
export function sentenceList(items: ReadonlyArray<string | null | undefined>): string {
  const l = items.map(clean).filter(Boolean);
  return l.length < 2 ? l[0] ?? "" : `${l.slice(0, -1).join(", ")} et ${l[l.length - 1]}`;
}

/** « resa » : un prénom d'animal prend sa majuscule, le reste est laissé comme écrit. */
export const petNameLabel = (v: string | null | undefined): string => {
  const s = clean(v);
  return s ? s.charAt(0).toLocaleUpperCase("fr-FR") + s.slice(1) : "";
};

/** « Voyage » et « Voyages » ne comptent qu'une fois : même mot au pluriel, à la casse ou aux accents près. */
export function distinctTastes(items: ReadonlyArray<string>): string[] {
  const seen = new Set<string>();
  return items.filter((v) => {
    const key = clean(v).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[sx]\b/g, "");
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Un mot de plus de neuf lettres : le titre passe en plus petit, pour ne jamais couper un prénom. */
export const isLongName = (v: string): boolean => v.split(/[\s-]/).some((w) => w.length > 9);

/** Le prénom manque à 460 inscriptions sur 2 188 (30/12/2026) : les phrases disent « ce membre ». */
export const NO_NAME = "ce membre";

/** Une dénomination de race ou d'espèce ne s'écrit pas en capitales dans une phrase. */
export const lowerFirst = (v: string): string => (v ? v.charAt(0).toLowerCase() + v.slice(1) : v);

/* ── 1. Qui est-ce ─────────────────────────────────────────────────── */

/** « Vit à Longvic, Côte-d'Or, avec Vaïana, Blossom et Georges ». Au-delà de trois, un compte. */
export function livesLine(place: string | null, department: string | null, petNames: string[]): string {
  const where = [clean(place), clean(department)].filter((v, i, a) => v && a.indexOf(v) === i).join(", ");
  const names = petNames.map(clean).filter(Boolean);
  const company = names.length === 0 ? "" : names.length <= 3 ? sentenceList(names) : `${names.slice(0, 2).join(", ")} et ${names.length - 2} autres animaux`;
  if (!where) return company ? `Vit avec\u00a0${company}` : "";
  return `Vit à ${where}${company ? `, avec\u00a0${company}` : ""}`;
}

export function memberSinceLabel(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = parisDate(iso);
  return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
}

/** Venu depuis 60 jours. Sans date lisible (réglage du membre), on ne conclut pas à une absence. */
export const RECENT_DAYS = 60;
export function isAroundLately(lastSeenAt: string | null | undefined, now: Date = new Date()): boolean {
  if (!lastSeenAt) return true;
  const t = new Date(lastSeenAt).getTime();
  return Number.isNaN(t) || now.getTime() - t <= RECENT_DAYS * 86_400_000;
}

/* ── 2. Écrire ─────────────────────────────────────────────────────── */

export type ContactPlan =
  | { kind: "own" }
  | { kind: "signup" }
  /** Lot ECH1 : une annonce est en ligne, l'échange passe par la candidature. La page mène à l'annonce, elle n'ouvre aucun message. */
  | { kind: "sit"; sitId: string }
  | { kind: "sitter" }
  | { kind: "help" }
  /** Le lecteur ouvre d'abord son espace manquant (dialogue existant). */
  | { kind: "become_owner" }
  | { kind: "become_sitter" }
  /** Propriétaire sans annonce : la base refuse si son réglage refuse les propositions. */
  | { kind: "pitch" };

export function contactPlan(o: {
  own: boolean;
  signedIn: boolean;
  viewerRole: "owner" | "sitter" | null;
  sits: boolean;
  owns: boolean;
  helps: boolean;
  openSitId: string | null;
}): ContactPlan {
  if (o.own) return { kind: "own" };
  if (!o.signedIn) return o.openSitId && !o.sits ? { kind: "sit", sitId: o.openSitId } : { kind: "signup" };
  if (o.viewerRole === "owner") {
    if (o.sits) return { kind: "sitter" };
    // Même porte depuis l'espace propriétaire : l'annonce en ligne d'abord.
    if (o.openSitId) return { kind: "sit", sitId: o.openSitId };
    if (o.helps) return { kind: "help" };
    return { kind: "become_sitter" };
  }
  if (o.openSitId) return { kind: "sit", sitId: o.openSitId };
  if (o.helps) return { kind: "help" };
  if (o.sits) return { kind: "become_owner" };
  return { kind: "pitch" };
}

/** L'annonce en ligne, seule porte pour écrire à qui en a une. */
export const sitHref = (sit: { slug?: string | null; id: string }): string => `/annonces/${sit.slug || sit.id}`;

/** Une question ne s'affiche que si elle peut partir. */
export const canAsk = (plan: ContactPlan): boolean => plan.kind === "signup" || plan.kind === "sitter" || plan.kind === "help";

/* ── 3. Première question ──────────────────────────────────────────── */

export type Question = { key: string; label: string };

/** Questions tirées de ce que la personne a écrit, trois au plus, puis une question libre. */
export function firstQuestions(o: {
  firstName: string;
  petNames: string[];
  sits: boolean;
  owns: boolean;
  reviewPet?: string | null;
  walks: boolean;
  experienced: boolean;
  /** Le lecteur connecté est gardien : il ne propose pas sa maison. */
  readerIsSitter: boolean;
}): Question[] {
  const out: Question[] = [];
  const names = o.petNames.map(clean).filter(Boolean);
  if (o.owns && names.length > 0) {
    out.push({ key: "habitudes", label: names.length > 3 ? "Quelles sont les habitudes de vos animaux ?" : `Quelles sont les habitudes de ${sentenceList(names)} ?` });
  }
  if (o.owns && names.length > 0) out.push({ key: "journee", label: "À quoi ressemble une journée chez vous ?" });
  if (o.sits) {
    if (o.walks) out.push({ key: "balades", label: "Quelles balades aimez-vous faire avec un chien ?" });
    out.push(o.experienced
      ? { key: "garde", label: "Comment s'est passée votre dernière garde ?" }
      : { key: "animaux", label: "Quels animaux avez-vous connus ?" });
    if (!o.readerIsSitter) out.push({ key: "libre", label: "Seriez-vous libre pour ma maison ?" });
    out.push({ key: "plait", label: "Qu'est-ce qui vous plaît dans une garde ?" });
  }
  if (out.length === 0) out.push({ key: "journee", label: "À quoi ressemble une journée chez vous ?" });
  return [...out.slice(0, 3), { key: "autre", label: "J'ai une autre question" }];
}

/** Le brouillon posé dans la messagerie. Rien ne part sans que le membre l'envoie. */
export const questionDraft = (firstName: string, q: Question): string =>
  `Bonjour${firstName && firstName !== NO_NAME ? ` ${firstName}` : ""},\n\n${q.key === "autre" ? "" : `${q.label}\n\n`}`;

/* ── 4. En ce moment ───────────────────────────────────────────────── */

export type NowKind = "application" | "sit" | "outing" | null;

/** Une seule place : la candidature reçue par le lecteur, puis l'annonce en ligne, puis une sortie à venir. */
export function pickNow(o: { application: boolean; sit: boolean; outing: boolean }): NowKind {
  return o.application ? "application" : o.sit ? "sit" : o.outing ? "outing" : null;
}

/** « du 3 au 10 avril 2027 », dates exactes réservées aux membres. */
export function exactDates(start: string | null | undefined, end: string | null | undefined): string | null {
  if (!start) return null;
  const s = parisDate(start);
  if (Number.isNaN(s.getTime())) return null;
  const full = (d: Date) => d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  const e = end ? parisDate(end) : null;
  if (!e || Number.isNaN(e.getTime()) || e.getTime() === s.getTime()) return `le ${full(s)}`;
  const sameMonth = s.getMonth() === e.getMonth() && s.getFullYear() === e.getFullYear();
  const from = sameMonth
    ? String(s.getDate())
    : s.toLocaleDateString("fr-FR", { day: "numeric", month: "long", ...(s.getFullYear() === e.getFullYear() ? {} : { year: "numeric" }) });
  return `du ${from} au ${full(e)}`;
}

/* ── 5. Chez elle, chez lui ────────────────────────────────────────── */

export type HomePet = { id: string; name: string | null; species: string | null; breed: string | null; age: number | null; photo_url: string | null; character: string | null };

/** Un trait de caractère court ; un paragraphe reste sur l'annonce. */
export function petLine(p: HomePet, speciesLabel: string | null, ageLabel: string | null): string {
  const trait = clean(p.character).replace(/[.\s]+$/, "");
  const short = trait && trait.length <= 60 && !trait.includes("\n") ? lowerFirst(trait) : "";
  return [clean(p.name) ? speciesLabel : null, ageLabel, short].filter(Boolean).join(", ");
}

/* ── 6. Avec cette personne, vous pouvez ───────────────────────────── */

export type TogetherKey = "maison" | "confier" | "aide" | "moment";
export type TogetherRow = { key: TogetherKey; title: string; text: string };

/** Un futur service s'ajoute ici : une ligne, jamais un onglet. */
export function togetherRows(o: {
  openSit: boolean;
  petNames: string[];
  sits: boolean;
  animals: string;
  help: string[];
  helpOffered: boolean;
  tastes: string[];
}): TogetherRow[] {
  const rows: TogetherRow[] = [];
  const names = o.petNames.map(clean).filter(Boolean);
  if (o.openSit) {
    rows.push({ key: "maison", title: "Garder sa maison", text: names.length > 0 && names.length <= 3 ? `${sentenceList(names)} ${names.length > 1 ? "vous attendent" : "vous attend"}` : "Son annonce est en ligne" });
  }
  if (o.sits) rows.push({ key: "confier", title: "Confier votre maison", text: o.animals || "Avec ou sans animaux" });
  if (o.helpOffered) rows.push({ key: "aide", title: "Recevoir un coup de main", text: o.help.length > 0 ? sentenceUpper(o.help.join(", ").toLowerCase()) : "Un service, près de chez vous" });
  if (o.tastes.length > 0) rows.push({ key: "moment", title: "Partager un moment", text: sentenceUpper(o.tastes.slice(0, 4).join(", ").toLowerCase()) });
  return rows;
}

export const sentenceUpper = (v: string): string => (v ? v.charAt(0).toUpperCase() + v.slice(1) : v);

/* ── 7. Sa façon de garder ─────────────────────────────────────────── */

/** Réponses que la base écrit seule à la création du profil : elles ne prouvent rien. */
const WRITTEN_BY_THE_BASE: Record<"min_notice" | "min_stay_duration" | "preferred_frequency", string> = {
  min_notice: "asap",
  min_stay_duration: "flexible",
  preferred_frequency: "flexible",
};
export const declaredMobility = (field: keyof typeof WRITTEN_BY_THE_BASE, v: string | null | undefined): string => {
  const s = clean(v);
  return s === WRITTEN_BY_THE_BASE[field] ? "" : s;
};

/* ── 8. Ses rencontres ─────────────────────────────────────────────── */

const plain = (v: string): string => v.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

/** Timbre d'un avis : seulement s'il n'y a qu'une lecture possible. */
export function stampForReview<T extends { commune: string; region: string | null }>(stamps: T[], reviewCity: string | null, sitReviewCount: number): T | null {
  if (reviewCity) return stamps.find((s) => plain(s.commune) === plain(reviewCity)) ?? null;
  return stamps.length === 1 && sitReviewCount === 1 ? stamps[0] : null;
}
export const stampAlt = (region: string | null | undefined): string => `Timbre de la région ${stampRegionLabel(region)}`;

/** La carte de France commence à dire quelque chose à trois communes. */
export const MAP_FROM_STAMPS = 3;

/* ── Ancres des anciens onglets ────────────────────────────────────── */

export const TAB_ANCHORS: Record<string, string> = { gardien: "sa-facon-de-garder", proprio: "chez", entraide: "avec" };

/** Adresse d'inscription qui ramène ici, avec la question choisie. */
export function signupHref(id: string, question?: string | null): string {
  const back = `/gardiens/${id}${question ? `?question=${question}` : ""}`;
  return `/inscription?redirect=${encodeURIComponent(back)}`;
}

/* ── Lot FP3 (31/12/2026) : l'album et la composition ──────────────── */

/** Taille du prénom à l'ordinateur, posé à côté du tirage : le plus long mot tient toujours sur une ligne. */
export function nameSize(name: string): string {
  const n = Math.max(...name.split(/[\s-]/).map((w) => w.length));
  if (name.length > 13) return "lg:text-[42px]";
  return n <= 6 ? "lg:text-[84px]" : n <= 7 ? "lg:text-[74px]" : n <= 9 ? "lg:text-[58px]" : "lg:text-[42px]";
}

/**
 * La phrase d'un avis mise en grand : celle où la personne recommande, courte et sans réserve.
 * Sans elle, rien : l'avis s'affiche alors depuis son début. Le texte n'est jamais modifié.
 */
export function reviewHeadline(comment: string | null | undefined, rating: number | null | undefined): string | null {
  if ((Number(rating) || 0) < 4) return null;
  const sentences = (clean(comment).replace(/([.!?])\s+/g, "$1\n").split(/\n+/)).map(clean);
  return sentences.find((s) => /recommand/i.test(s) && s.length >= 12 && s.length <= 90 && !/(^|\s)(ne|pas|mais|sauf|hormis)\b|\bn['’]/i.test(s)) ?? null;
}

export type Highlight = { key: "animaux" | "presence" | "savoir"; art: "chien" | "chat" | "fauteuil" | "sac"; title: string; text: string };

const PRESENCE_TITLE: Record<string, [string, string]> = {
  full_remote: ["Là toute la journée", "En télétravail"],
  partial_remote: ["Là une partie de la journée", "En télétravail"],
  on_site: ["Là toute la journée", ""],
  out_daytime: ["Là le soir et la nuit", "En activité la journée"],
  flexible: ["S'adapte à votre rythme", ""],
};

const animalWord = (a: string): string => (/^nac$/i.test(a.trim()) ? "NAC" : lowerFirst(a.trim()));

/** « les chiens, les chats et les NAC », ou « tous les animaux ». */
export function animalsSentence(animals: string[]): string {
  const l = animals.map(clean).filter(Boolean);
  if (l.length === 0) return "";
  return l.some((a) => /^tous/i.test(a)) ? "tous les animaux" : sentenceList(l.map((a) => `les ${animalWord(a)}`));
}

/** Trois réponses du gardien dites en images. Une réponse absente ne laisse aucun vide. */
export function guardHighlights(o: { animals: string[]; experience: string; presence: string | null | undefined; lifestyle: string; skills: string[] }): Highlight[] {
  const out: Highlight[] = [];
  const animals = o.animals.map(clean).filter(Boolean);
  const all = animals.some((a) => /^tous/i.test(a));
  if (animals.length > 0) {
    out.push({ key: "animaux", art: all || animals.some((a) => /chien/i.test(a)) ? "chien" : "chat", title: all ? "Tous les animaux" : sentenceUpper(sentenceList(animals.map(animalWord))), text: o.experience });
  }
  const [title, detail] = PRESENCE_TITLE[clean(o.presence)] ?? ["", ""];
  const life = clean(o.lifestyle);
  if (title) out.push({ key: "presence", art: "fauteuil", title, text: [detail, life && detail ? lowerFirst(life) : life].filter(Boolean).join(", ") });
  else if (life) out.push({ key: "presence", art: "fauteuil", title: "Au quotidien", text: life });
  const skills = o.skills.map(clean).filter(Boolean).slice(0, 6);
  if (skills.length > 0) out.push({ key: "savoir", art: "sac", title: "À l'aise avec", text: sentenceUpper(skills.map((s, i) => (i === 0 ? s : lowerFirst(s))).join(", ")) });
  return out;
}

/* Un compte tenu à deux (« Christophe et Laurence ») se conjugue au pluriel. */
const PAIR = /\s(et|&)\s/i;
export const isCouple = (firstName: string): boolean => PAIR.test(firstName);
export const keepVerb = (firstName: string): string => (isCouple(firstName) ? "gardent" : "garde");
const THEIRS: Record<string, string> = { Sa: "Leur", sa: "leur", Ses: "Leurs", ses: "leurs", Lui: "Leur" };
export const agree = (firstName: string, text: string): string => (isCouple(firstName) ? text.replace(/(^|\s)(Sa|sa|Ses|ses|Lui) /g, (_m, gap: string, w: string) => `${gap}${THEIRS[w]} `) : text);
export const pairName = (firstName: string): string => firstName.replace(PAIR, (m) => m.toLowerCase());

/* L'album : la personne, ses animaux, sa maison, ses photos de garde. */
export type AlbumGroup = "personne" | "animaux" | "maison" | "photos";
export type AlbumSlide = { id: string; group: AlbumGroup; url: string | null; title: string; text: string };
type AlbumPhoto = { id: string; photo_url: string; caption: string | null; shows?: string | null };

export const homeFirst = <T extends AlbumPhoto>(photos: T[]): T[] => [...photos.filter(isHomePhoto), ...photos.filter((f) => !isHomePhoto(f))];

export function albumSlides(o: {
  firstName: string; avatarUrl: string | null;
  pets: Array<HomePet & { line: string; label: string }>;
  homePhotos: AlbumPhoto[]; sitterPhotos: AlbumPhoto[]; lockedPhotos: number;
}): AlbumSlide[] {
  const name = sentenceUpper(o.firstName);
  const seen = new Set<string>();
  const once = (url: string | null) => (!url || seen.has(url) ? false : !!seen.add(url));
  const out: AlbumSlide[] = [];
  if (once(o.avatarUrl)) out.push({ id: "portrait", group: "personne", url: o.avatarUrl, title: name, text: "" });
  for (const a of o.pets) if (once(a.photo_url)) out.push({ id: `animal-${a.id}`, group: "animaux", url: a.photo_url, title: a.label, text: a.line });
  // Lot PHOTO10 : la maison d'abord ; un portrait ou un paysage rejoint « Ses photos ».
  for (const f of homeFirst(o.homePhotos)) if (once(f.photo_url)) out.push({ id: `maison-${f.id}`, group: isHomePhoto(f) ? "maison" : "photos", url: f.photo_url, title: f.shows === "personne" ? name : photoName(f), text: "" });
  for (const f of o.sitterPhotos) if (once(f.photo_url)) out.push({ id: `photo-${f.id}`, group: "photos", url: f.photo_url, title: clean(f.caption), text: "" });
  if (o.lockedPhotos > 0) {
    const n = o.lockedPhotos;
    out.push({ id: "reserve", group: "photos", url: null, title: n > 1 ? `${n} autres photos de ${o.firstName}` : `Une autre photo de ${o.firstName}`, text: `${name} ${n > 1 ? "les" : "la"} ${isCouple(o.firstName) ? "partagent" : "partage"} avec les membres de Guardiens.` });
  }
  return out;
}

export const ALBUM_TABS: Record<Exclude<AlbumGroup, "personne">, string> = { animaux: "Ses animaux", maison: "Sa maison", photos: "Ses photos" };

/** Trois animaux sans photo ou plus se lisent en liste : la même aquarelle répétée ne dit rien. */
export const MAX_DRAWN_PETS = 2;

/* Ce que l'on propose à la personne : chaque ligne ouvre un message prêt à relire. */
export const PROPOSALS: Record<Exclude<TogetherKey, "maison">, Question & { title: string }> = {
  confier: { key: "libre", label: "Seriez-vous libre pour ma maison ?", title: "Lui confier ma maison" },
  aide: { key: "aide", label: "Pourriez-vous me donner un coup de main ?", title: "Demander un coup de main" },
  moment: { key: "moment", label: "Est-ce que partager un moment vous dirait ?", title: "Partager un moment" },
};

/** La question choisie avant l'inscription passe en tête, même si elle vient d'une proposition. */
export function withChosen(questions: Question[], key: string | null): Question[] {
  if (!key || questions.length === 0) return questions;
  const q = questions.find((x) => x.key === key) ?? Object.values(PROPOSALS).find((x) => x.key === key);
  return q ? [q, ...questions.filter((x) => x.key !== q.key)] : questions;
}
