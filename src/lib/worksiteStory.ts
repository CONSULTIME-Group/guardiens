/** Lot PUBL3 : le chantier, une affiche de village. Règles pures, aucune colonne de plus en base. */
export interface WorksiteKind { label: string; art: string; example: { title: string; before: string; after: string }; skills: readonly string[] }
const card = (n: string) => `/cles/cartes/${n}.webp`;
const ALL = ["permaculture", "taille_greffe", "haie", "potager", "compost", "pierre_seche", "maconnerie", "bois", "toiture", "enduits", "reemploi", "reparation", "solaire", "electricite", "abri_cloture", "poulailler", "soins_animaux", "cuisine", "organisation", "accueil"] as const;
/** Mêmes clés que PROJET_NATURE_LABELS. Les exemples se reprennent d'un geste, jamais d'office : personne n'affiche un mur qui n'existe pas. */
export const WORKSITE_KINDS: Record<string, WorksiteKind> = {
  jardin: { label: "Jardin et potager", art: card("panier_partage"), example: { title: "Planter une haie au jardin", before: "un bout de terrain nu", after: "une haie, et des oiseaux qui se renseignent" }, skills: ["haie", "potager", "taille_greffe", "permaculture", "compost"] },
  construction: { label: "Construction", art: card("boite_a_outils"), example: { title: "Monter un mur en pierre sèche", before: "un tas de pierres", after: "un mur, à peu près droit" }, skills: ["pierre_seche", "maconnerie", "bois", "toiture", "enduits"] },
  lowtech: { label: "Récupération, low tech", art: card("quatre_saisons"), example: { title: "Fabriquer un séchoir solaire", before: "des planches de récupération", after: "un séchoir qui marche au soleil" }, skills: ["reemploi", "solaire", "reparation", "electricite", "bois"] },
  renovation: { label: "Rénovation écologique", art: card("maison_retrouvee"), example: { title: "Poser un enduit à la terre", before: "un mur fatigué", after: "un mur qui respire" }, skills: ["enduits", "maconnerie", "bois", "toiture"] },
  animaux: { label: "Abri pour animaux", art: card("poules_gardees"), example: { title: "Construire un poulailler", before: "quatre poules sans domicile", after: "quatre poules propriétaires" }, skills: ["poulailler", "abri_cloture", "bois", "soins_animaux"] },
  evenement: { label: "Préparer une fête", art: card("grande_tablee"), example: { title: "Préparer la fête du hameau", before: "un pré, des tréteaux empilés", after: "des guirlandes et une longue table" }, skills: ["cuisine", "organisation", "accueil", "bois"] },
  autre: { label: "Autre chose", art: card("affiche"), example: { title: "Remettre un four à pain en route", before: "une grande idée", after: "la même, en vrai" }, skills: ALL },
};
export const WORKSITE_ALL_SKILLS: readonly string[] = ALL;
export const WORKSITE_DEFAULT_ART = card("affiche");

export const WORKSITE_DURATIONS: ReadonlyArray<{ value: string; label: string; more?: boolean }> = [
  { value: "1-2h", label: "Une heure ou deux" }, { value: "day", label: "Une journée" }, { value: "weekend", label: "Un week-end" }, { value: "week", label: "Une semaine" },
  { value: "few_days", label: "3 à 5 jours", more: true }, { value: "two_weeks", label: "Deux semaines", more: true }, { value: "month_plus", label: "Un mois et plus", more: true },
];
/** Une ou deux personnes suffiraient : le coup de main est plus rapide à publier. */
export const isShortWorksite = (d: string) => d === "1-2h";
/** Le couchage se demande à partir de deux jours. */
export const needsBed = (d: string) => !!d && d !== "1-2h" && d !== "day";
export const BEDS: ReadonlyArray<{ value: string; label: string }> = [
  { value: "chambre", label: "Une chambre sur place" }, { value: "dortoir", label: "Un couchage en dortoir" }, { value: "camping", label: "Un coin de camping" }, { value: "aucun", label: "Chacun organise son couchage" },
];

const bare = (s: string) => s.trim().replace(/[.\s]+$/, "");
export const dayPlan = (meal: boolean) => `9 h, café. 10 h, on s'y met. 13 h, ${meal ? "grande tablée" : "pique-nique"}. 17 h, on admire.`;
export interface WorksiteText { before: string; after: string; words: string; day: string; plan: boolean; meal: boolean }
/** Tout ce qui se lit sur l'affiche part dans la description. */
export function composeWorksite(t: WorksiteText): string {
  return [
    [bare(t.before) && `Le matin : ${bare(t.before)}.`, bare(t.after) && `Le soir : ${bare(t.after)}.`].filter(Boolean).join(" "),
    t.words.trim(),
    t.day && `Le jour : ${t.day}.`,
    t.plan && dayPlan(t.meal),
  ].filter(Boolean).join("\n");
}
