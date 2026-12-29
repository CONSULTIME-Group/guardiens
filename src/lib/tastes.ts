/**
 * Lot ACC1 (29/12/2026, maquettes https://claude.ai/artifact/JaTJD73wvQ1fkhzKRBZgtH, « ok go tout ») :
 * les goûts des membres, rangés en huit familles. Un choix large suffit ; un choix précis compte
 * aussi dans son choix large, jamais l'inverse. Règles pures, sans lecture réseau.
 * Les valeurs déjà enregistrées gardent leur nom : seul l'affichage change (TASTE_LABELS).
 */
import { TASTE_PARENT } from "../../supabase/functions/_shared/affinity/vocab.ts";
import type { OutingActivity, OutingCategory } from "@/lib/outings";

export type TasteFamilyKey = "nature" | "sport" | "cuisine" | "jeux" | "jardin" | "culture" | "animaux" | "souffler";
export interface TasteFamily { key: TasteFamilyKey; label: string; groups: ReadonlyArray<{ label: string; tastes: readonly string[] }> }

export const TASTE_FAMILIES: readonly TasteFamily[] = [
  { key: "nature", label: "Marche et nature", groups: [
    { label: "Marcher", tastes: ["Randonnée", "Balade tranquille", "Balade avec des chiens", "Balade avec des enfants"] },
    { label: "Dehors", tastes: ["Nature et oiseaux", "Cueillette", "Pêche", "Observer les étoiles"] },
  ] },
  { key: "sport", label: "Sport, eau et glisse", groups: [
    { label: "Sur l'eau", tastes: ["Sports nautiques", "Voile", "Kayak, paddle", "Surf", "Plongée", "Natation"] },
    { label: "Glisse", tastes: ["Sports de glisse", "Ski", "Raquettes à neige", "Roller"] },
    { label: "Gym et danse", tastes: ["Gym, fitness", "Danse", "Escalade"] },
    { label: "Et aussi", tastes: ["Vélo", "Course à pied", "Équitation", "Sports de balle", "Tennis", "Football", "Rugby", "Basket", "Pétanque"] },
  ] },
  { key: "cuisine", label: "Cuisine et tablées", groups: [
    { label: "À table", tastes: ["Cuisine", "Repas partagés", "Cuisines du monde", "Pâtisserie"] },
  ] },
  { key: "jeux", label: "Jeux", groups: [
    { label: "Autour d'une table", tastes: ["Jeux de société", "Jeux de cartes", "Échecs", "Quiz", "Jeux de rôle"] },
  ] },
  { key: "jardin", label: "Jardin et fait main", groups: [
    { label: "Au jardin", tastes: ["Jardinage", "Potager"] },
    { label: "Fait main", tastes: ["Bricolage", "Couture et tricot", "Poterie", "Rénover des meubles"] },
  ] },
  { key: "culture", label: "Culture et découvertes", groups: [
    { label: "Les classiques", tastes: ["Lecture", "Cinéma", "Musique", "Photo", "Art", "Voyage"] },
    { label: "Plus précis", tastes: ["Musées et patrimoine", "Théâtre et concerts", "Dessin et peinture", "Langues"] },
  ] },
  { key: "animaux", label: "Animaux et engagement", groups: [
    { label: "Les animaux", tastes: ["Animaux", "Chevaux", "Basse-cour"] },
    { label: "S'engager", tastes: ["Bénévolat", "Aide aux refuges", "Chantiers à plusieurs"] },
  ] },
  { key: "souffler", label: "Souffler", groups: [
    { label: "Prendre le temps", tastes: ["Yoga", "Méditation", "Relaxation", "Bains et thermes"] },
  ] },
];

/** Huit goûts montrés d'emblée, parmi les plus partagés (base du 29/12/2026), et les jeux de cartes. */
export const TOP_TASTES: readonly string[] = ["Randonnée", "Cuisine", "Lecture", "Musique", "Jardinage", "Cinéma", "Vélo", "Jeux de cartes"];

export const ALL_TASTES: readonly string[] = TASTE_FAMILIES.flatMap((f) => f.groups.flatMap((g) => [...g.tastes]));

const TASTE_LABELS: Readonly<Record<string, string>> = { Ski: "Ski, snowboard" };
export const tasteLabel = (taste: string): string => TASTE_LABELS[taste] ?? taste;

export { TASTE_PARENT } from "../../supabase/functions/_shared/affinity/vocab.ts";

/** Goûts à compter ensemble : le goût lui-même, et tous les précis s'il est large. */
export function tasteReach(taste: string): string[] {
  return [taste, ...Object.keys(TASTE_PARENT).filter((k) => TASTE_PARENT[k] === taste)];
}

/** Nombre de goûts pour la complétion : un large et ses précis comptent une fois. */
export const distinctTasteCount = (tastes: readonly string[] | null | undefined): number =>
  new Set((tastes ?? []).map((t) => TASTE_PARENT[t] ?? t)).size;

export const toggleTaste = (current: readonly string[], taste: string): string[] =>
  current.includes(taste) ? current.filter((t) => t !== taste) : [...current, taste];

export const familyCount = (family: TasteFamily, chosen: readonly string[]): number =>
  family.groups.reduce((n, g) => n + g.tastes.filter((t) => chosen.includes(t)).length, 0);

// ── Affiner, un goût à la fois ───────────────────────────────────────────
export interface TasteQuestion { key: string; label: string; options: ReadonlyArray<{ value: string; label: string }>; multiple?: boolean }
export interface TasteDetail { taste: string; title: string; questions: readonly TasteQuestion[] }

const MOMENT: TasteQuestion = { key: "moment", label: "Le bon moment", options: [{ value: "semaine", label: "En semaine" }, { value: "week-end", label: "Le week-end" }], multiple: true };

/** Jérémie, 29/12/2026, 19 h 38 : avec des enfants, avec des chiens. Chacun vient avec les siens (la garde d'enfants reste exclue). */
const WITH: TasteQuestion = { key: "avec", label: "Avec qui ?", multiple: true, options: [{ value: "chiens", label: "Avec des chiens" }, { value: "enfants", label: "Avec des enfants" }, { value: "adultes", label: "Entre adultes" }] };

export const TASTE_DETAILS: readonly TasteDetail[] = [
  { taste: "Randonnée", title: "La randonnée, vous l'aimez comment ?", questions: [
    { key: "rythme", label: "Le rythme", options: [{ value: "tranquille", label: "Tranquille" }, { value: "soutenu", label: "Soutenu" }, { value: "les-deux", label: "Les deux" }] },
    { key: "duree", label: "La durée", options: [{ value: "courte", label: "Une heure ou deux" }, { value: "demi-journee", label: "Une demi-journée" }, { value: "journee", label: "La journée" }] },
    MOMENT,
    WITH,
  ] },
  { taste: "Balade tranquille", title: "Les balades, vous les aimez comment ?", questions: [
    WITH,
    { key: "duree", label: "La durée", options: [{ value: "courte", label: "Une heure ou deux" }, { value: "demi-journee", label: "Une demi-journée" }] },
    MOMENT,
  ] },
  { taste: "Cuisine", title: "La cuisine, vous l'aimez comment ?", questions: [
    { key: "table", label: "Ce qui vous ferait plaisir", multiple: true, options: [{ value: "asiatique", label: "Une soirée asiatique" }, { value: "mediterraneenne", label: "Une soirée méditerranéenne" }, { value: "nordique", label: "Une soirée nordique" }, { value: "patisserie", label: "De la pâtisserie" }] },
    { key: "role", label: "Plutôt", options: [{ value: "cuisiner", label: "Cuisiner ensemble" }, { value: "partager", label: "Chacun apporte un plat" }] },
    MOMENT,
  ] },
  { taste: "Lecture", title: "La lecture, vous l'aimez comment ?", questions: [
    { key: "format", label: "Ce qui vous ferait plaisir", multiple: true, options: [{ value: "club", label: "Un club de lecture" }, { value: "echange", label: "Échanger des livres" }] },
    { key: "rendez-vous", label: "Se retrouver", options: [{ value: "semaine", label: "Chaque semaine" }, { value: "quinzaine", label: "Toutes les deux semaines" }, { value: "mois", label: "Une fois par mois" }] },
    MOMENT,
  ] },
  { taste: "Jardinage", title: "Le jardin, vous l'aimez comment ?", questions: [
    { key: "terrain", label: "Chez vous", options: [{ value: "jardin", label: "J'ai un jardin" }, { value: "a-partager", label: "J'ai du terrain à partager" }, { value: "cherche", label: "Je cherche où jardiner" }] },
    { key: "envie", label: "Ce qui vous ferait plaisir", multiple: true, options: [{ value: "aider", label: "Aider au potager" }, { value: "aide", label: "Recevoir de l'aide" }, { value: "boutures", label: "Échanger graines et boutures" }] },
    MOMENT,
  ] },
  { taste: "Cinéma", title: "Le cinéma, vous l'aimez comment ?", questions: [
    { key: "apres", label: "Plutôt", options: [{ value: "seance", label: "Une séance" }, { value: "seance-verre", label: "Une séance, puis un verre" }] },
    MOMENT,
  ] },
  { taste: "Vélo", title: "Le vélo, vous l'aimez comment ?", questions: [
    { key: "rythme", label: "Le rythme", options: [{ value: "tranquille", label: "Tranquille" }, { value: "soutenu", label: "Soutenu" }, { value: "les-deux", label: "Les deux" }] },
    { key: "duree", label: "La durée", options: [{ value: "courte", label: "Une heure ou deux" }, { value: "demi-journee", label: "Une demi-journée" }, { value: "journee", label: "La journée" }] },
    MOMENT,
  ] },
  { taste: "Jeux de cartes", title: "Les cartes, vous les aimez comment ?", questions: [
    { key: "jeu", label: "Vos jeux", multiple: true, options: [{ value: "belote", label: "Belote" }, { value: "tarot", label: "Tarot" }, { value: "rami", label: "Rami" }, { value: "apprendre", label: "J'aimerais apprendre" }] },
    MOMENT,
  ] },
];

export type TasteAnswers = Record<string, Record<string, string[]>>;

/** Les goûts à affiner, trois au plus, dans l'ordre où la personne les a cochés. */
export const detailsFor = (tastes: readonly string[]): TasteDetail[] =>
  tastes.map((t) => TASTE_DETAILS.find((d) => d.taste === t)).filter((d): d is TasteDetail => !!d).slice(0, 3);

/** Ne garde que des goûts, des questions et des réponses de la liste. */
export function cleanTasteAnswers(raw: unknown): TasteAnswers {
  const out: TasteAnswers = {};
  if (!raw || typeof raw !== "object") return out;
  for (const d of TASTE_DETAILS) {
    const got = (raw as Record<string, unknown>)[d.taste];
    if (!got || typeof got !== "object") continue;
    for (const q of d.questions) {
      const v = (got as Record<string, unknown>)[q.key];
      const kept = q.options.map((o) => o.value).filter((o) => Array.isArray(v) && v.includes(o));
      if (kept.length) (out[d.taste] ??= {})[q.key] = q.multiple ? kept : kept.slice(0, 1);
    }
  }
  return out;
}

export function answerTaste(a: TasteAnswers, d: TasteDetail, q: TasteQuestion, value: string): TasteAnswers {
  const cur = a[d.taste]?.[q.key] ?? [];
  const next = q.multiple ? (cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value]) : cur.includes(value) ? [] : [value];
  return { ...a, [d.taste]: { ...a[d.taste], [q.key]: next } };
}

/** Phrase de droite sur ordinateur : « Randonnée : tranquille, une demi-journée, le week-end ». */
export function tasteSentence(d: TasteDetail, a: TasteAnswers): string {
  const bits = d.questions.flatMap((q) => {
    const got = a[d.taste]?.[q.key] ?? [];
    const labels = q.options.filter((o) => got.includes(o.value)).map((o) => o.label);
    return labels.map((l) => l.charAt(0).toLowerCase() + l.slice(1));
  });
  return bits.length ? `${tasteLabel(d.taste)} : ${bits.join(", ")}.` : "";
}

// ── Du goût à la sortie ──────────────────────────────────────────────────
export interface TasteOuting { title: string; description: string; category: OutingCategory; activity?: OutingActivity; time: string; cta: string; noun: string }

export const TASTE_OUTINGS: Readonly<Record<string, TasteOuting>> = {
  "Randonnée": { title: "Une rando", noun: "la randonnée", cta: "Proposer cette rando", category: "balades", activity: "randonnee", time: "10:00", description: "Une rando ensemble. On monte à son rythme, on s'arrête pour la vue, et chacun apporte de quoi grignoter." },
  "Balade tranquille": { title: "Une balade", noun: "les balades", cta: "Proposer cette balade", category: "balades", activity: "marche", time: "10:00", description: "Une balade facile, à un rythme tranquille, pour prendre l'air et faire connaissance." },
  "Balade avec des chiens": { title: "Une balade avec les chiens", noun: "les balades avec des chiens", cta: "Proposer cette balade", category: "chiens", activity: "balade_chiens", time: "10:00", description: "Une balade avec nos chiens, à un rythme tranquille. Chacun garde le sien en laisse le temps de faire connaissance." },
  "Balade avec des enfants": { title: "Une balade en famille", noun: "les balades avec des enfants", cta: "Proposer cette balade", category: "balades", activity: "marche", time: "10:00", description: "Une balade courte, au rythme des enfants, avec une pause goûter. Chacun vient avec les siens et veille sur eux." },
  "Vélo": { title: "Une sortie à vélo", noun: "le vélo", cta: "Proposer cette sortie", category: "velo", activity: "velo", time: "10:00", description: "Une sortie à vélo à un rythme agréable, avec une pause en chemin." },
  Cuisine: { title: "Un repas à plusieurs", noun: "la cuisine", cta: "Proposer ce repas", category: "repas", activity: "repas_partage", time: "19:00", description: "Un repas à plusieurs : chacun apporte un plat ou met la main à la pâte, et on se retrouve autour de la table." },
  Lecture: { title: "Un échange de livres", noun: "la lecture", cta: "Proposer cette rencontre", category: "culture", activity: "lecture", time: "15:00", description: "Chacun apporte un livre aimé, en dit quelques mots, et repart avec celui d'un autre." },
  "Cinéma": { title: "Une séance de cinéma", noun: "le cinéma", cta: "Proposer cette séance", category: "culture", activity: "cinema", time: "18:00", description: "Une séance ensemble, puis un verre pour en parler." },
  Jardinage: { title: "Une matinée au jardin", noun: "le jardinage", cta: "Proposer ce moment", category: "jardin", activity: "jardinage", time: "10:00", description: "Une matinée au jardin à plusieurs, avec des graines et des boutures à échanger." },
  "Jeux de société": { title: "Un après-midi jeux", noun: "les jeux de société", cta: "Proposer cette partie", category: "jeux", activity: "jeux_societe", time: "15:00", description: "Un après-midi jeux de société. Les débutants sont bienvenus, on explique les règles." },
  "Jeux de cartes": { title: "Une partie de cartes", noun: "les cartes", cta: "Proposer cette partie", category: "jeux", activity: "belote", time: "15:00", description: "Une partie de cartes, belote ou autre. Les débutants sont bienvenus, on explique les règles." },
  "Pétanque": { title: "Une partie de pétanque", noun: "la pétanque", cta: "Proposer cette partie", category: "jeux", activity: "petanque", time: "15:00", description: "Une partie de pétanque, avec ou sans boules, on se les prête." },
  "Course à pied": { title: "Une sortie course à pied", noun: "la course à pied", cta: "Proposer cette sortie", category: "velo", activity: "course", time: "10:00", description: "Une sortie course à pied à une allure où l'on peut discuter." },
  Yoga: { title: "Un moment de yoga", noun: "le yoga", cta: "Proposer ce moment", category: "velo", activity: "yoga", time: "10:00", description: "Un moment de yoga ensemble, chacun avec son tapis." },
};

/** Le premier goût coché qui mène à une sortie ; un goût précis passe par son goût large. */
export function firstOutingTaste(tastes: readonly string[]): string | null {
  for (const t of tastes) {
    if (TASTE_OUTINGS[t]) return t;
    const parent = TASTE_PARENT[t];
    if (parent && TASTE_OUTINGS[parent]) return parent;
  }
  return null;
}

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/** Le deuxième dimanche qui vient : au moins une semaine pour que les gens s'inscrivent. */
export function nextOutingSunday(today: string): string {
  const d = new Date(`${today}T12:00:00`);
  d.setDate(d.getDate() + ((7 - d.getDay()) % 7 || 7));
  if ((d.getTime() - new Date(`${today}T12:00:00`).getTime()) / 86_400_000 < 7) d.setDate(d.getDate() + 7);
  return iso(d);
}

/** Le formulaire de sortie, déjà rempli. */
export function tasteOutingUrl(taste: string, day: string): string {
  const o = TASTE_OUTINGS[taste];
  if (!o) return "/sorties/proposer";
  const q = new URLSearchParams({ titre: o.title, description: o.description, categorie: o.category, jour: day, heure: o.time });
  if (o.activity) q.set("activite", o.activity);
  return `/sorties/proposer?${q.toString()}`;
}
