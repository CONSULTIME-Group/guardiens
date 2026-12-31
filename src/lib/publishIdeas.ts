/**
 * Lot PUBL1 (31/12/2026, prototype https://claude.ai/artifact/Crmz3Ec8xbsA6LfZKjn9mD, « ok c'est top je valide tout »
 * de Jérémie) : les idées montrées au moment de publier. Elles suivent la saison, l'endroit et les goûts du membre.
 * Règles pures, sans lecture réseau ni image.
 */
import { inferMissionCategory } from "@/lib/missionCategories";
import type { NamedActivity } from "@/lib/perrons";
import type { OutingCategory } from "@/lib/outings";
import { TASTE_PARENT } from "@/lib/tastes";

export type Season = "hiver" | "printemps" | "ete" | "automne";
export type Terrain = "montagne" | "mer" | "ville" | "campagne";

/** La saison des deux semaines qui viennent. Outre-mer, il fait chaud toute l'année. */
export function seasonOf(day: string, postalCode?: string | null): Season {
  if (/^9[78]/.test(postalCode ?? "")) return "ete";
  const [y, m, d] = day.split("-").map(Number);
  const month = new Date(Date.UTC(y, m - 1, d + 14)).getUTCMonth() + 1;
  if (month === 12 || month <= 2) return "hiver";
  return month <= 5 ? "printemps" : month <= 8 ? "ete" : "automne";
}

const MOUNTAIN = ["04", "05", "06", "09", "15", "25", "38", "39", "43", "48", "63", "64", "65", "66", "73", "74", "88"];
const COAST = ["06", "11", "13", "14", "17", "20", "22", "29", "30", "33", "34", "35", "40", "44", "50", "56", "59", "62", "64", "66", "76", "80", "83", "85"];
const CITIES = ["paris", "marseille", "lyon", "toulouse", "nice", "nantes", "montpellier", "strasbourg", "bordeaux", "lille", "rennes", "reims", "toulon", "grenoble", "dijon", "angers", "nimes", "villeurbanne", "clermont-ferrand", "le mans", "tours", "amiens", "limoges", "metz", "besancon", "perpignan", "orleans", "rouen", "mulhouse", "caen", "nancy", "poitiers", "pau", "annecy", "brest", "le havre", "saint-etienne", "aix-en-provence"];
const SEA_CITIES = ["marseille", "nice", "toulon", "brest", "le havre"];
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

/** D'après le département et la commune : une estimation, qui trie des idées et ne s'affiche jamais. */
export function terrainsOf(postalCode: string | null | undefined, city: string | null | undefined): Terrain[] {
  const cp = (postalCode ?? "").trim();
  const dep = cp.slice(0, 2);
  const name = plain(city ?? "");
  const big = CITIES.some((c) => name === c || name.startsWith(`${c} `));
  const out: Terrain[] = [];
  if (MOUNTAIN.includes(dep)) out.push("montagne");
  if (/^9[78]/.test(cp) || (COAST.includes(dep) && (!big || SEA_CITIES.some((c) => name.startsWith(c))))) out.push("mer");
  out.push(big || /^(75|92|93|94)/.test(cp) ? "ville" : "campagne");
  return out;
}

interface Placed { seasons: readonly Season[]; terrains: readonly Terrain[] }
/** Vide : toute l'année, partout. */
export const fits = (i: Placed, season: Season, terrains: readonly Terrain[]): boolean =>
  (i.seasons.length === 0 || i.seasons.includes(season)) && (i.terrains.length === 0 || i.terrains.some((t) => terrains.includes(t)));

export type IdeaArt =
  | "marcheurs" | "cuisine" | "guide" | "tasse" | "nappe" | "carnet" | "tablee" | "chaussures" | "chiens" | "cartes" | "confiture" | "ensemble" | "ballon" | "panier" | "bienetre" | "jardin";

export type Mood = "Marcher" | "Cuisiner" | "Lire" | "Écouter" | "Jardiner" | "Voir" | "Observer" | "Photographier" | "Bouger" | "Jouer" | "Dessiner" | "Fabriquer" | "Souffler";

export interface OutingIdea extends Placed {
  key: string; title: string; promise: string; art: IdeaArt; mood: Mood; category: OutingCategory;
  /** L'activité de la liste, ou « autre » avec son nom en quelques mots. */
  activity: NamedActivity | "autre"; note?: string;
  tastes: readonly string[]; time: string; home: boolean; spot: string; bring: string; outdoor: boolean;
}

const s = (v: string) => (v ? v.split(" ") : []) as Season[];
const t = (v: string) => (v ? v.split(" ") : []) as Terrain[];
type Row = [key: string, title: string, promise: string, art: IdeaArt, mood: Mood, category: OutingCategory, activity: NamedActivity | "autre", note: string, tastes: string[], seasons: string, terrains: string, time: string, spot: string, bring: string, outdoor: 0 | 1];

const OUTINGS: Row[] = [
  ["raquettes", "Raquettes et chocolat chaud", "On monte doucement, on redescend pour le goûter.", "marcheurs", "Marcher", "balades", "autre", "Raquettes à neige", ["Raquettes à neige", "Randonnée"], "hiver", "montagne", "09:30", "Au parking du départ", "un thermos", 1],
  ["raviolis", "Raviolis à la chaîne", "On farcit, on plie, on mange. Dans cet ordre, en principe.", "cuisine", "Cuisiner", "repas", "cuisine", "", ["Cuisine", "Cuisines du monde"], "hiver automne", "", "18:30", "Chez moi", "un tablier", 0],
  ["livres", "Le cercle des livres prêtés", "Chacun prête un livre qu'il aime, et repart avec un autre.", "guide", "Lire", "culture", "lecture", "", ["Lecture"], "", "", "18:30", "Dans un café", "un livre à prêter", 0],
  ["vinyle", "Chacun son vinyle", "Un morceau par personne, et l'histoire qui va avec.", "tasse", "Écouter", "culture", "autre", "Écouter de la musique", ["Musique"], "hiver automne printemps", "", "18:30", "Chez moi", "un disque ou une liste de morceaux", 0],
  ["graines", "Troc de graines et de conseils", "On échange ce qui pousse, et ce qui n'a jamais poussé.", "jardin", "Jardiner", "jardin", "jardinage", "", ["Jardinage", "Potager"], "hiver printemps", "", "14:00", "Dans un café", "trois sachets de graines", 0],
  ["film", "Un film, puis on n'est pas d'accord", "Une séance, et un verre pour en débattre.", "nappe", "Voir", "culture", "cinema", "", ["Cinéma"], "", "", "18:30", "Devant le cinéma", "un avis", 0],
  ["oiseaux", "Compter les oiseaux du jardin", "Une heure, un carnet, et le premier qui voit une mésange gagne.", "carnet", "Observer", "balades", "autre", "Observer les oiseaux", ["Nature et oiseaux"], "hiver", "", "09:30", "Au parc", "des jumelles", 1],
  ["heure-bleue", "La ville à l'heure bleue", "On marche, on photographie, on compare au chaud.", "carnet", "Photographier", "culture", "autre", "Photo", ["Photo"], "hiver automne", "ville", "17:30", "Devant la mairie", "un appareil, ou un téléphone", 1],
  ["bain", "Bain d'hiver, thermos obligatoire", "Trois minutes dans l'eau, une heure à en parler.", "tasse", "Bouger", "velo", "autre", "Bain de mer", ["Natation", "Sports nautiques"], "hiver", "mer", "14:00", "Sur la plage", "une grande serviette", 1],
  ["soupe", "Une soupe, dix recettes", "Une grande marmite, et chacun raconte la sienne.", "tablee", "Cuisiner", "repas", "cuisine", "", ["Cuisine", "Repas partagés"], "hiver", "", "18:30", "Chez moi", "un légume", 0],
  ["parcs", "Traverser la ville par ses parcs", "Du vert presque tout du long, une boulangerie à mi-chemin.", "chaussures", "Marcher", "balades", "marche", "", ["Balade tranquille", "Randonnée"], "hiver printemps automne", "ville", "09:30", "Devant la gare", "de bonnes chaussures", 1],
  ["chiens", "La marche des chiens bien élevés", "Les autres sont bienvenus aussi.", "chiens", "Marcher", "chiens", "balade_chiens", "", ["Balade avec des chiens", "Animaux"], "", "", "09:30", "Au parking du départ", "une laisse", 1],
  ["belote", "Belote, mauvaise foi acceptée", "Il manque toujours un quatrième. Peut-être vous.", "cartes", "Jouer", "jeux", "belote", "", ["Jeux de cartes", "Jeux de société"], "", "", "14:00", "Dans un café", "un paquet de cartes", 0],
  ["croquis", "Croquis au café", "Une table, des crayons, personne ne juge.", "tasse", "Dessiner", "ateliers", "autre", "Dessin", ["Dessin et peinture", "Art"], "hiver automne printemps", "", "14:00", "Dans un café", "un carnet", 0],
  ["tricot", "Tricot, thé et confidences", "On apprend une maille, on en perd deux.", "confiture", "Fabriquer", "ateliers", "couture", "", ["Couture et tricot"], "hiver automne", "", "14:00", "Chez moi", "des aiguilles", 0],
  ["potager", "Un carré de potager pour ceux qui n'en ont pas", "J'ai la terre, il me manque les bras et la bonne humeur.", "ensemble", "Jardiner", "jardin", "jardinage", "", ["Potager", "Jardinage"], "printemps", "campagne montagne mer", "09:30", "Chez moi", "des gants", 1],
  ["velo", "Première sortie vélo, on s'attend en haut", "Et on se retrouve en bas, à la terrasse.", "ballon", "Bouger", "velo", "velo", "", ["Vélo"], "printemps", "", "09:30", "Devant la gare", "un casque", 1],
  ["yoga", "Yoga dans l'herbe", "Une heure, souplesse non exigée.", "bienetre", "Souffler", "velo", "yoga", "", ["Yoga", "Relaxation"], "printemps ete", "", "09:30", "Au parc", "un tapis", 1],
  ["pique-nique", "Le pique-nique où personne ne se connaît", "Au dessert, c'est réglé.", "nappe", "Cuisiner", "repas", "repas_partage", "", ["Repas partagés", "Cuisine"], "printemps ete", "", "12:30", "Au parc", "un plat à partager", 1],
  ["surf", "Surf pour débutants, chutes comprises", "On loue, on tombe, on rit, on recommence.", "ballon", "Bouger", "velo", "autre", "Surf", ["Surf", "Sports nautiques"], "ete printemps", "mer", "09:30", "Sur la plage", "une serviette", 1],
  ["sommet", "Lever de soleil au sommet", "On part tôt, on déjeune là-haut, sieste recommandée.", "marcheurs", "Marcher", "balades", "randonnee", "", ["Randonnée"], "ete", "montagne", "06:00", "Au parking du départ", "une lampe et un croissant", 1],
  ["etoiles", "Étoiles filantes et couvertures", "On s'allonge, on se tait, on fait un vœu.", "tasse", "Observer", "balades", "autre", "Observer les étoiles", ["Observer les étoiles"], "ete", "campagne montagne", "22:00", "Au parking du départ", "une couverture", 1],
  ["diner", "Dîner du Sud, fenêtres ouvertes", "Un plat de Méditerranée par personne.", "tablee", "Cuisiner", "repas", "repas_partage", "", ["Repas partagés", "Cuisines du monde", "Cuisine"], "ete", "", "19:00", "Chez moi", "un plat à partager", 0],
  ["confitures", "Confitures : beaucoup de fruits, plusieurs bras", "Chacun repart avec son pot.", "confiture", "Cuisiner", "repas", "cuisine", "", ["Cuisine", "Pâtisserie"], "ete automne", "campagne montagne", "14:00", "Chez moi", "des bocaux vides", 0],
  ["champignons", "Champignons, avec quelqu'un qui s'y connaît", "On ramasse, on fait vérifier, on cuisine.", "panier", "Marcher", "balades", "autre", "Cueillette", ["Cueillette", "Nature et oiseaux"], "automne", "campagne montagne", "09:30", "Au parking du départ", "un panier", 1],
  ["plage", "La plage quand elle est à nous", "Une longue marche, du vent, une gaufre.", "chaussures", "Marcher", "balades", "marche", "", ["Balade tranquille", "Randonnée"], "automne printemps", "mer", "14:00", "Sur la plage", "un coupe-vent", 1],
];

export const OUTING_IDEAS: readonly OutingIdea[] = OUTINGS.map(([key, title, promise, art, mood, category, activity, note, tastes, seasons, terrains, time, spot, bring, outdoor]) => ({
  key, title, promise, art, mood, category, activity, ...(note ? { note } : {}), tastes, seasons: s(seasons), terrains: t(terrains), time, home: spot === "Chez moi", spot, bring, outdoor: outdoor === 1,
}));

/** Les idées de la saison et de l'endroit ; celles qui suivent un goût du membre d'abord, une par envie pour varier. */
export function outingIdeas(o: { season: Season; terrains: readonly Terrain[]; tastes: readonly string[]; mood?: Mood | null }): { ideas: OutingIdea[]; matched: number } {
  const here = OUTING_IDEAS.filter((i) => fits(i, o.season, o.terrains));
  if (o.mood) return { ideas: here.filter((i) => i.mood === o.mood), matched: 0 };
  const mine = new Set(o.tastes.flatMap((x) => [x, TASTE_PARENT[x] ?? x]));
  const liked = here.filter((i) => i.tastes.some((x) => mine.has(x)));
  const seen = new Set<Mood>();
  const first = liked.filter((i) => !seen.has(i.mood) && !!seen.add(i.mood));
  const rest = here.filter((i) => !liked.includes(i));
  const local = rest.filter((i) => i.terrains.length > 0);
  return { ideas: [...first, ...liked.filter((i) => !first.includes(i)), ...local, ...rest.filter((i) => !local.includes(i))], matched: liked.length };
}
export const moodsOf = (season: Season, terrains: readonly Terrain[]): Mood[] => [...new Set(OUTING_IDEAS.filter((i) => fits(i, season, terrains)).map((i) => i.mood))];

/* ---------------------------- « Dites-le comme ça vient » ---------------------------- */

export interface PublishHint { kind: "garde" | "coup_de_main" | "sortie" | "balade" | "chantier"; title: string; text: string; cta: string; to: string }

const LEAVING = /\b(je pars|on part|nous partons|partons|vacances|absence|absent\w*|m'absent\w*|garder (la|ma|notre) maison|week-?end prolonge)\b/;
const AT_HELPER = /\b(chez quelqu'un|chez vous|en pension|accueill\w*|prendre chez)\b/;
const OUTING = /\b(jouer|belote|tarot|echecs|petanque|randonnee|rando|balade a plusieurs|se balader|marcher|cinema|film|pique-?nique|sortir|sortie|courir|velo|yoga|lecture|club|cuisiner ensemble|concert|musee|raquettes?|surf)\b/;
const NEED = /\b(besoin|aider?|aide|preter?|emprunter|reparer|monter|demenag\w*|porter|coup de main|ponceuse|echelle|perceuse)\b/;
const WALK = /\b(mon chemin|mon sentier|partager une balade|ma balade|faire connaitre)\b/;
const SITE = /\b(chantier|volontaires|enduit|pierre seche|poulailler|plusieurs bras|mur en)\b/;

/** Lit une phrase libre et propose le bon parcours. Le code décide, aucune intelligence artificielle. */
export function readNeed(raw: string): PublishHint | null {
  const phrase = raw.replace(/\s+/g, " ").trim().slice(0, 100);
  const p = plain(phrase).replace(/’/g, "'");
  if (p.length < 4) return null;
  const q = (path: string, extra: Record<string, string> = {}) => `${path}?${new URLSearchParams({ titre: phrase, ...extra }).toString()}`;
  const animal = inferMissionCategory(phrase) === "animals";
  if (WALK.test(p)) return { kind: "balade", title: "C'est une balade à partager.", text: "Votre chemin rejoint le guide de votre ville.", cta: "Raconter ma balade", to: "/balades/partager" };
  if (SITE.test(p)) return { kind: "chantier", title: "C'est un chantier.", text: "Des volontaires viennent le mener avec vous.", cta: "Préparer mon chantier", to: q("/projets/publier") };
  if (AT_HELPER.test(p) && animal) return { kind: "coup_de_main", title: "C'est un coup de main.", text: "Votre animal part chez quelqu'un, avec son panier et ses habitudes.", cta: "Demander un accueil", to: q("/petites-missions/creer", { via: "publier" }) };
  if (LEAVING.test(p)) return { kind: "garde", title: "C'est une garde.", text: "Quelqu'un reste à la maison pendant votre absence.", cta: "Préparer ma garde", to: "/sits/create" };
  if (OUTING.test(p) && !NEED.test(p)) return { kind: "sortie", title: "C'est une sortie.", text: "Vous choisissez un jour et un nombre de places.", cta: "Préparer ma sortie", to: q("/sorties/proposer", { via: "publier" }) };
  return { kind: "coup_de_main", title: "C'est un coup de main.", text: "Une phrase suffit, les membres proches la reçoivent.", cta: "Demander de l'aide", to: q("/petites-missions/creer", { via: "publier" }) };
}
