/**
 * Lot PUBL2 (31/12/2026, prototype https://claude.ai/artifact/Crmz3Ec8xbsA6LfZKjn9mD validé pour coder à 14 h 14) :
 * le coup de main, une question à la fois. Le sujet se lit dans la phrase, les détails se touchent et s'écrivent
 * dans la description. Règles pures : aucune colonne de plus en base.
 */
import type { MissionCategory } from "@/lib/missionCategories";
import type { MissionSitMode } from "@/lib/missionSitMode";
import { fits, type Season, type Terrain } from "@/lib/publishIdeas";

export type NeedKind = "animal" | "jardin" | "bricolage" | "porter" | "trajet" | "papiers" | "outil" | "apprendre" | "autre";
export type NeedArt = "chat" | "chien" | "outils" | "jardin" | "verger" | "bricolage" | "trajet" | "courses" | "lettre" | "cle" | "cuisine" | "guide" | "confiture" | "tasse";

export const NEED_KINDS: Record<NeedKind, { label: string; art: NeedArt; category: MissionCategory | null; question: string }> = {
  animal: { label: "Un animal", art: "chien", category: "animals", question: "Qu'est-ce qu'on fait pour lui ?" },
  jardin: { label: "Jardin, plantes", art: "jardin", category: "garden", question: "On met quelles chaussures ?" },
  bricolage: { label: "Bricoler, monter", art: "outils", category: "house", question: "On vient avec quoi ?" },
  porter: { label: "Porter, déménager", art: "bricolage", category: "house", question: "Ça pèse combien, tout ça ?" },
  trajet: { label: "Trajet, courses", art: "trajet", category: "transport", question: "D'où à où ?" },
  papiers: { label: "Papiers, ordinateur", art: "lettre", category: "skills", question: "De quel papier parle-t-on ?" },
  outil: { label: "Emprunter un outil", art: "cle", category: "house", question: "Pour combien de temps ?" },
  apprendre: { label: "Apprendre", art: "guide", category: "skills", question: "Vous partez de loin ?" },
  autre: { label: "Autre chose", art: "confiture", category: null, question: "Pour savoir à quoi s'attendre" },
};

export interface NeedIdea { text: string; kind: NeedKind; art: NeedArt; seasons: readonly Season[]; terrains: readonly Terrain[]; details?: Record<string, string> }
type Row = [text: string, kind: NeedKind, art: NeedArt, seasons: string, terrains: string, details?: Record<string, string>];
const ROWS: Row[] = [
  ["Donner son comprimé à mon chat, plus malin que moi", "animal", "chat", "", "", { ani: "Donner un soin", soin: "Un comprimé" }],
  ["Rentrer deux stères de bois avant le froid", "porter", "bricolage", "hiver automne", "montagne campagne"],
  ["Dégager la neige devant chez moi, une fois ou deux", "autre", "tasse", "hiver", "montagne"],
  ["Tailler mes fruitiers avant que la sève remonte", "jardin", "verger", "hiver", "montagne campagne"],
  ["Venir à bout d'un dossier en ligne qui me rend chèvre", "papiers", "lettre", "", "", { sorte: "Un dossier en ligne" }],
  ["Monter un meuble en kit, sans vis en trop à la fin", "bricolage", "outils", "", ""],
  ["Aller chercher un canapé, il me manque la camionnette", "porter", "trajet", "hiver printemps automne", "ville mer", { quoi: "Un meuble", veh: "Il en faudrait un" }],
  ["Faire mes courses cette semaine, je suis dans le plâtre", "trajet", "courses", "hiver automne", "", { quoi: "Des courses" }],
  ["Rempoter deux plantes qui ont pris toute la pièce", "jardin", "jardin", "hiver printemps", "ville mer"],
  ["Retrouver mes photos dans un ordinateur qui rame", "papiers", "lettre", "", "ville mer campagne", { sorte: "Un ordinateur, un téléphone" }],
  ["Apprendre à faire une vraie pâte feuilletée", "apprendre", "cuisine", "hiver automne", ""],
  ["Faire l'ourlet de mes rideaux, je fournis le goûter", "apprendre", "guide", "", ""],
  ["Retourner un bout de potager, à deux c'est plus gai", "jardin", "jardin", "printemps", "campagne montagne"],
  ["Remettre mon vélo en route avant les beaux jours", "bricolage", "outils", "printemps", ""],
  ["Tailler une haie qui a pris de l'avance sur moi", "jardin", "jardin", "printemps automne", "campagne ville mer"],
  ["Arroser mes tomates pendant dix jours, servez-vous", "jardin", "jardin", "ete", ""],
  ["Sortir mon chien tôt le matin, quand il fait encore frais", "animal", "chien", "ete", "", { ani: "Le sortir" }],
  ["Relever le courrier et ouvrir les volets", "autre", "cle", "ete", ""],
  ["Descendre un frigo de deux étages avant la canicule", "porter", "bricolage", "ete", "ville mer", { quoi: "Un meuble", etage: "1er ou 2e étage" }],
  ["Me prêter une échelle pour un week-end", "outil", "cle", "printemps ete automne", "", { tps: "Un week-end" }],
  ["Me prêter une ponceuse, le comptoir n'attend qu'elle", "outil", "cle", "hiver", "ville mer"],
  ["Ramasser les pommes avant les guêpes, on partage", "jardin", "verger", "automne", "campagne montagne"],
  ["M'emmener à la gare avec le chat et ses protestations", "trajet", "trajet", "ete automne", "", { quoi: "Un animal" }],
];
const split = (v: string) => (v ? v.split(" ") : []);
export const NEED_IDEAS: readonly NeedIdea[] = ROWS.map(([text, kind, art, s, t, details]) => ({ text, kind, art, seasons: split(s) as Season[], terrains: split(t) as Terrain[], details }));
export const needIdeas = (season: Season, terrains: readonly Terrain[], kind: NeedKind | null): NeedIdea[] =>
  NEED_IDEAS.filter((i) => fits(i, season, terrains) && (!kind || i.kind === kind));

const GUESS: ReadonlyArray<[NeedKind, RegExp]> = [
  ["outil", /\b(pret\w*|emprunt\w*|besoin d.une? (ponceuse|perceuse|echelle|visseuse|remorque|diable|tondeuse|scie|raclette))\b/],
  ["papiers", /\b(papiers?|dossiers?|formulaires?|impots|administrati\w*|ordinateur|informatique|telephone|smartphone|tablette|imprimante|courrier administratif)\b/],
  ["trajet", /\b(trajets?|gare|aeroport|emmener|accompagner|conduire|covoiturage|courses|pharmacie|colis)\b/],
  ["animal", /\b(chiens?|chienne|chats?|chatte|chatons?|poules?|lapins?|animal|animaux|cheval|chevaux|perruches?|anes?|chevres?)\b/],
  ["porter", /\b(porter|demenag\w*|cartons?|frigo|canape|descendre|steres?|bois de chauffage|camionnette)\b/],
  ["jardin", /\b(jardin\w*|potager|haies?|tailler|plantes?|rempot\w*|arros\w*|pelouse|tond\w*|tomates?|fruitiers?|pommes?)\b/],
  ["bricolage", /\b(monter|meubles?|bricol\w*|repar\w*|etageres?|peindre|peinture|velo|fixer|percer|poncer)\b/],
  ["apprendre", /\b(apprendre|montrer|cours|couture|tricot\w*|ourlet|pate|recette)\b/],
];
export function guessNeedKind(title: string): NeedKind {
  const exact = NEED_IDEAS.find((i) => i.text === title.trim());
  if (exact) return exact.kind;
  const p = title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  return GUESS.find(([, rx]) => rx.test(p))?.[0] ?? "autre";
}

export interface DetailField { key: string; label: string; hint?: string; options?: readonly string[]; placeholder?: string; when?: (d: Record<string, string>) => boolean }
const TOOLS = ["J'ai ce qu'il faut", "Il faudrait apporter", "Je ne sais pas"] as const;
/** Les questions de chaque sujet. Toutes facultatives : une réponse touchée une seconde fois s'efface. */
export const NEED_DETAILS: Record<NeedKind, readonly DetailField[]> = {
  animal: [
    { key: "ani", label: "Que faut-il faire ?", options: ["Le sortir", "Passer le nourrir", "Donner un soin", "L'accueillir chez vous", "Rester à la maison avec lui"] },
    { key: "soin", label: "Le soin", options: ["Un comprimé", "Une piqûre", "Le tenir pendant le soin"], when: (d) => d.ani === "Donner un soin" },
    { key: "car", label: "Avec les inconnus", options: ["Il est à l'aise", "Il lui faut un moment", "Il est craintif"] },
    { key: "taille", label: "Sa taille", options: ["Petit", "Moyen", "Grand"], when: (d) => d.ani !== "Donner un soin" },
  ],
  papiers: [
    { key: "sorte", label: "C'est plutôt", options: ["Un dossier en ligne", "Un courrier", "Un ordinateur, un téléphone"] },
    { key: "ou", label: "On se retrouve", options: ["Chez moi", "Dans un café", "À la bibliothèque"] },
  ],
  trajet: [
    { key: "de", label: "Départ", placeholder: "Un quartier, une place" }, { key: "vers", label: "Arrivée", placeholder: "La gare" },
    { key: "ar", label: "C'est", options: ["Aller simple", "Aller et retour"] },
    { key: "quoi", label: "Qui ou quoi ?", options: ["Une personne", "Deux personnes", "Des courses", "Un objet", "Un animal"] },
  ],
  porter: [
    { key: "quoi", label: "Quoi ?", options: ["Un meuble", "Quelques cartons", "Du bois", "Un déménagement"] },
    { key: "etage", label: "L'étage", hint: "sans ascenseur", options: ["Rez-de-chaussée", "1er ou 2e étage", "3e étage ou plus"] },
    { key: "bras", label: "Il faut être", options: ["Deux avec moi", "Trois avec moi", "Quatre ou plus"] },
    { key: "veh", label: "Un véhicule", options: ["Pas besoin", "J'en ai un", "Il en faudrait un"] },
  ],
  bricolage: [
    { key: "out", label: "Les outils", options: TOOLS }, { key: "lesquels", label: "Lesquels ?", placeholder: "Une visseuse", when: (d) => d.out === "Il faudrait apporter" },
    { key: "part", label: "Vous voulez", options: ["Le faire à deux", "Qu'on me montre", "Le confier"] },
  ],
  jardin: [{ key: "out", label: "Les outils", options: TOOLS }, { key: "eff", label: "L'effort", options: ["Léger", "Il faut se pencher", "Physique"] }],
  outil: [
    { key: "tps", label: "Combien de temps ?", options: ["Une journée", "Un week-end", "Une semaine"] },
    { key: "va", label: "Je viens le chercher", options: ["À pied", "En voiture", "On se retrouve"] },
  ],
  apprendre: [
    { key: "niv", label: "Vous en êtes", options: ["Au tout début", "Aux bases", "Déjà à l'aise"] },
    { key: "mat", label: "Le matériel", options: ["Je l'ai", "Il m'en faudrait", "Je ne sais pas"] },
  ],
  autre: [{ key: "bras", label: "Il faut être", options: ["Une personne", "Deux personnes", "Plus"] }, { key: "eff", label: "L'effort", options: ["Léger", "Un peu physique", "Physique"] }],
};
export const visibleDetails = (kind: NeedKind, d: Record<string, string>) => NEED_DETAILS[kind].filter((f) => !f.when || f.when(d));

/** Ce que chaque réponse donne une fois écrite : le lecteur est la personne qui vient aider. */
const SAID: Record<string, string> = {
  "Le sortir": "Il s'agit de le sortir", "Passer le nourrir": "Il s'agit de passer le nourrir", "Donner un soin": "Il s'agit de lui donner un soin", "L'accueillir chez vous": "Il viendrait chez vous", "Rester à la maison avec lui": "Il s'agit de rester à la maison avec lui",
  "Il est à l'aise": "Il est à l'aise avec les inconnus", "Il lui faut un moment": "Il lui faut un moment avec les inconnus", "Il est craintif": "Il est craintif avec les inconnus",
  "J'ai ce qu'il faut": "Les outils sont sur place", "Je ne sais pas": "Le matériel est à voir ensemble", "Le faire à deux": "On le fait à deux", "Qu'on me montre": "J'aimerais qu'on me montre", "Le confier": "Je préfère le confier",
  "Pas besoin": "Aucun véhicule à prévoir", "J'en ai un": "J'ai un véhicule", "Il en faudrait un": "Un véhicule serait utile", "Je l'ai": "J'ai le matériel", "Il m'en faudrait": "Il faudrait du matériel",
};
const low = (s: string) => (s ? s[0].toLowerCase() + s.slice(1) : s);
const PREFIX: Record<string, string> = { soin: "Le soin : ", taille: "Sa taille : ", ou: "Rendez-vous : ", quoi: "À transporter : ", etage: "Sans ascenseur : ", bras: "Il faut être : ", eff: "Effort : ", tps: "Durée du prêt : ", niv: "J'en suis : ", sorte: "Il s'agit de : " };
export function detailLines(kind: NeedKind, d: Record<string, string>): string[] {
  const out: string[] = [];
  const v = (k: string) => (d[k] ?? "").trim();
  if (kind === "trajet" && (v("de") || v("vers"))) out.push([v("de") && `Départ : ${v("de")}`, v("vers") && `Arrivée : ${v("vers")}`].filter(Boolean).join(". "));
  for (const f of visibleDetails(kind, d)) {
    const a = v(f.key);
    if (!a || f.key === "de" || f.key === "vers") continue;
    if (f.key === "out" && a === "Il faudrait apporter") { if (!v("lesquels")) out.push("Il faudrait apporter les outils"); continue; }
    if (f.key === "lesquels") out.push(`À apporter : ${low(a)}`);
    else if (f.key === "va") out.push(a === "On se retrouve" ? "On se retrouve pour l'échange" : `Je viens le chercher ${low(a)}`);
    else out.push(SAID[a] ?? `${PREFIX[f.key] ?? ""}${PREFIX[f.key] ? low(a) : a}`);
  }
  return out;
}

export type NeedWhen = "" | "jour" | "quinze" | "libre";
export const NEED_WHEN: ReadonlyArray<{ value: Exclude<NeedWhen, "">; label: string }> = [{ value: "jour", label: "Un jour précis" }, { value: "quinze", label: "Dans les deux semaines" }, { value: "libre", label: "Quand on peut" }];
export const NEED_MOMENTS = ["Le matin", "L'après-midi", "Le soir"] as const;
export function whenLines(when: NeedWhen, moment: string): string[] {
  if (when === "libre") return ["Le jour qui vous arrange"];
  return [when === "quinze" ? `Dans les deux semaines${moment ? `, plutôt ${low(moment)}` : ""}` : moment ? `Plutôt ${low(moment)}` : ""].filter(Boolean);
}
export const composeNeedText = (words: string, lines: readonly string[]): string =>
  [words.trim(), lines.length ? `${lines.join(". ")}.` : ""].filter(Boolean).join("\n");

/** « Rester à la maison » est une garde ; « chez vous », un accueil ; le reste, des passages. */
export const sitModeOfDetail = (kind: NeedKind, ani: string | undefined): MissionSitMode | null =>
  kind !== "animal" || !ani ? null : ani === "Rester à la maison avec lui" ? "at_home" : ani === "L'accueillir chez vous" ? "at_helper" : "visits";

/** Une phrase d'Alma, quand la réponse la mérite. Jamais sur un soin. */
export function needRemark(kind: NeedKind, d: Record<string, string>): string {
  if (kind === "porter" && d.etage === "3e étage ou plus") return "Troisième sans ascenseur : prévoyez le café avant, et après.";
  if (kind === "bricolage" && d.part === "Qu'on me montre") return "La prochaine fois, c'est vous qui montrerez.";
  if (kind === "bricolage" && d.out === "Je ne sais pas") return "La boîte ouverte, on y verra plus clair.";
  if (kind === "trajet" && d.quoi === "Un animal") return "Pensez à la caisse, et à la chanson pour couvrir les protestations.";
  if (kind === "jardin" && d.eff === "Physique") return "Dites-le franchement : certains viennent pour ça.";
  return "";
}
