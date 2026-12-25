/**
 * Lot ALM11 (25/12/2026, maquette https://claude.ai/artifact/LjwUAPGtyccUYqg8swAW1h,
 * « Oui ok » de Jérémie) : Alma accueille les visiteurs. Trois envies se
 * préparent (la maison, un coup de main, une sortie) avec des choix à toucher,
 * sans appel à l'IA. Règles pures : le texte montré au visiteur est celui que
 * le formulaire ouvre après l'inscription. Tout voyage dans l'adresse de
 * destination, donc aussi dans l'email de confirmation ouvert ailleurs.
 *
 * Lot ALM12 (25/12/2026, « ok go » de Jérémie) : Alma écrit le titre de la future
 * annonce, mot après mot. On nomme la chose à faire, jamais la personne cherchée.
 * Le moment (« ce week-end ») se lit dans la conversation et dans le texte, jamais
 * dans le titre publié : une annonce reste en ligne après le week-end.
 */
import { atCity, tidyCity } from "../../supabase/functions/_shared/bro1-copy.ts";
import { PERIOD_END } from "@/lib/arrival";
import type { OutingActivity, OutingCategory } from "@/lib/outings";
import { EXPRESS_REASON, joinFr, type ExpressTexts } from "@/lib/sitExpress";

/** Plafond commun aux trois formulaires (celui des sorties, le plus court). */
const TITLE_MAX = 80;

export const VISITOR_PREP_PATH = "/commencer";
export const VISITOR_PREP_FLAG = "alma_visiteurs";

export type PrepKind = "maison" | "aide" | "sortie";
export interface PrepOption { key: string; label: string }
export interface PrepAnswers { what: string[]; when: string | null; city: string; /** « Autre chose », écrit par la personne. */ free?: string }
export interface PrepStart { kind: PrepKind; answers: PrepAnswers }

export const isPrepKind = (v: unknown): v is PrepKind => v === "maison" || v === "aide" || v === "sortie";

/** Mots reconnus dans l'adresse, y compris ceux des liens déjà envoyés par email. */
const WHAT: Record<PrepKind, readonly string[]> = {
  maison: ["maison", "jardin", "chien", "chat", "poules"],
  aide: ["neige", "potager", "meuble", "courses", "trajet", "jardin", "bricolage", "autre"],
  sortie: ["cartes", "jeux", "balade", "chiens", "randonnee", "marche", "sport"],
};

/** Ce qui se touche. Une clé peut réunir plusieurs mots (« chien.chat »). */
const CHOICES: Record<PrepKind, readonly string[]> = {
  maison: ["maison.chat", "maison.chien", "maison.chien.chat", "maison.jardin", "maison"],
  aide: ["meuble", "courses", "trajet", "jardin", "bricolage"],
  sortie: ["cartes", "jeux", "balade", "chiens", "randonnee", "marche"],
};
/** L'hiver, l'allée à déneiger ; sinon le potager à arroser, comme les scènes de l'accueil. */
export const seasonHelp = (winter: boolean): string => (winter ? "neige" : "potager");
export function prepChoices(kind: PrepKind, winter: boolean): PrepOption[] {
  const keys = kind === "aide" ? [seasonHelp(winter), ...CHOICES.aide] : CHOICES[kind];
  return keys.map((key) => ({ key, label: prepSubject(kind, { what: key.split("."), when: null, city: "" }) }));
}

const SEASONS = [
  { key: "hiver", label: "Cet hiver" }, { key: "printemps", label: "Au printemps" }, { key: "ete", label: "Cet été" },
] as const;
type Season = (typeof SEASONS)[number]["key"];
const UNKNOWN: PrepOption = { key: "plus_tard", label: "Dates à préciser" };
const WHEN: Record<Exclude<PrepKind, "maison">, readonly PrepOption[]> = {
  aide: [{ key: "semaine", label: "Cette semaine" }, { key: "mois", label: "Ce mois-ci" }, { key: "libre", label: "Date à convenir" }],
  sortie: [{ key: "weekend", label: "Ce week-end" }, { key: "semaine", label: "En semaine" }, { key: "libre", label: "Date à convenir" }],
};
/** Une saison déjà passée ne se propose plus. */
export const prepWhen = (kind: PrepKind, today: string): readonly PrepOption[] =>
  kind === "maison" ? [...SEASONS.filter((s) => PERIOD_END[s.key] >= today), UNKNOWN] : WHEN[kind];

/** Texte libre d'« Autre chose » : lettres, chiffres et ponctuation simple, 60 caractères. */
export function cleanPrepFree(raw: string | null | undefined): string {
  const t = String(raw ?? "").replace(/[^\p{L}\p{M}\p{N} '’.,()-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 60).trim().replace(/[.,]+$/, "");
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** Commune saisie librement : lettres, espaces, apostrophes, points et tirets, 50 caractères. */
export function cleanPrepCity(raw: string | null | undefined): string {
  return tidyCity(String(raw ?? "").replace(/[^\p{L}\p{M} '’.-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 50).trim());
}

/** Réponses relues depuis l'adresse, liste fermée. */
export function readPrepAnswers(kind: PrepKind, p: URLSearchParams): PrepAnswers {
  const asked = (p.get("quoi") ?? "").split(".");
  const known = WHAT[kind].filter((k) => asked.includes(k));
  const free = cleanPrepFree(p.get("libre"));
  const when = p.get("quand");
  const allWhen = kind === "maison" ? [...SEASONS, UNKNOWN] : WHEN[kind];
  return { what: kind === "maison" ? known : known.slice(0, 1), when: allWhen.some((o) => o.key === when) ? when : null, city: cleanPrepCity(p.get("ville")), ...(free ? { free } : {}) };
}

export function writePrepAnswers(p: URLSearchParams, a: PrepAnswers): URLSearchParams {
  const set = (k: string, v: string) => (v ? p.set(k, v) : p.delete(k));
  set("quoi", a.what.join("."));
  set("quand", a.when ?? "");
  set("ville", a.city);
  set("libre", a.free ?? "");
  return p;
}

const withCity = (title: string, city: string) => {
  const full = city ? `${title} ${atCity(city)}` : title;
  return full.length <= TITLE_MAX ? full : title;
};
const isSeason = (v: string | null): v is Season => SEASONS.some((s) => s.key === v);

const HELP: Record<string, { title: string; need: string }> = {
  neige: { title: "Allée à déneiger", need: "pour déneiger mon allée" },
  potager: { title: "Potager à arroser", need: "pour arroser le potager" },
  meuble: { title: "Meuble à porter", need: "pour porter un meuble" },
  courses: { title: "Courses à faire", need: "pour des courses" },
  jardin: { title: "Coup de main au jardin", need: "au jardin" },
  trajet: { title: "Trajet à partager", need: "pour un trajet" },
  bricolage: { title: "Bricolage à deux", need: "pour bricoler" },
  autre: { title: "Coup de main", need: "" },
};
const HELP_WHEN: Record<string, string> = { semaine: ", cette semaine si possible", mois: ", dans le mois si possible", libre: ", quand cela vous arrange" };

const OUTING: Record<string, { title: string; text: string; category: OutingCategory; activity?: OutingActivity }> = {
  cartes: { title: "Partie de cartes", text: "une partie de cartes", category: "jeux", activity: "jeux_societe" },
  jeux: { title: "Jeux de société", text: "un moment autour des jeux de société", category: "jeux", activity: "jeux_societe" },
  balade: { title: "Balade", text: "une balade", category: "balades", activity: "marche" },
  chiens: { title: "Balade avec les chiens", text: "une balade avec les chiens", category: "chiens", activity: "balade_chiens" },
  randonnee: { title: "Randonnée", text: "une randonnée", category: "balades", activity: "randonnee" },
  marche: { title: "Tour au marché", text: "un tour au marché", category: "autre" },
  sport: { title: "Moment de sport", text: "un moment de sport", category: "velo" },
};
const OUTING_WHEN: Record<string, string> = { weekend: "Plutôt ce week-end.", semaine: "Plutôt en semaine.", libre: "Le jour se choisit ensemble." };

/** Le début du titre : « Maison et chat à garder », « Allée à déneiger », « Partie de cartes ». */
export function prepSubject(kind: PrepKind, a: PrepAnswers): string {
  if (a.free) return a.free;
  if (kind === "aide") return (HELP[a.what[0]] ?? HELP.autre).title;
  if (kind === "sortie") return (OUTING[a.what[0]] ?? OUTING.balade).title;
  const all = joinFr(["maison", ...WHAT.maison.filter((k) => k !== "maison" && a.what.includes(k))]);
  return `${all.charAt(0).toUpperCase()}${all.slice(1)} à garder`;
}

const HOUSE_WORD: Record<string, string> = { jardin: "un jardin", chien: "un chien", chat: "un chat", poules: "des poules" };
/** Les trois textes de l'annonce de garde. Un animal cité ici se décrit ensuite dans sa fiche. */
export function sitPrepTexts(a: PrepAnswers): ExpressTexts {
  const extra = WHAT.maison.filter((k) => k !== "maison" && a.what.includes(k)).map((k) => HOUSE_WORD[k]);
  return {
    title: withCity(prepSubject("maison", a), a.city),
    absenceReason: EXPRESS_REASON[isSeason(a.when) ? a.when : "plus_tard"],
    sitterExpectations: `Nous cherchons une personne de confiance pour habiter la maison${extra.length ? `, avec ${joinFr(extra)}` : ""}.`,
  };
}

/** Titre et texte montrés au visiteur, puis ouverts dans le formulaire. Sans « ? », « & » ni « % » : l'adresse est décodée une fois de plus à l'inscription. */
export function prepText(kind: PrepKind, a: PrepAnswers): { title: string; text: string } {
  if (kind === "maison") {
    const t = sitPrepTexts(a);
    return { title: t.title, text: `${t.absenceReason} ${t.sitterExpectations}` };
  }
  if (kind === "aide") {
    const h = HELP[a.what[0]] ?? HELP.autre;
    return {
      title: withCity(prepSubject(kind, a), a.city),
      text: `Bonjour, j'aurais besoin d'un coup de main${h.need && !a.free ? ` ${h.need}` : ""}${HELP_WHEN[a.when ?? ""] ?? ""}. Écrivez-moi et on s'organise.`,
    };
  }
  const o = OUTING[a.what[0]] ?? OUTING.balade;
  return {
    title: withCity(prepSubject(kind, a), a.city),
    text: `Je propose ${a.free ? "une sortie" : o.text}. ${a.when ? `${OUTING_WHEN[a.when]} ` : ""}Débutants bienvenus. On fait connaissance et on passe un bon moment.`,
  };
}

/** Le formulaire, ouvert sur ce qui vient d'être préparé. */
export function prepDestination(kind: PrepKind, a: PrepAnswers): string {
  if (kind === "maison") {
    const p = writePrepAnswers(new URLSearchParams({ express: "1", source: "signup", via: "accueil", prep: "maison" }), a);
    if (isSeason(a.when)) p.set("periode", a.when);
    return `/sits/create?${p.toString()}`;
  }
  const t = prepText(kind, a);
  const p = new URLSearchParams({ titre: t.title, description: t.text, via: "accueil", prep: kind });
  if (kind === "aide") {
    p.set("commencee", "1");
    return `/petites-missions/creer?${p.toString()}`;
  }
  const o = OUTING[a.what[0]] ?? OUTING.balade;
  p.set("categorie", a.free ? "autre" : o.category);
  if (o.activity && !a.free) p.set("activite", o.activity);
  return `/sorties/proposer?${p.toString()}`;
}

const PREP_PATHS: Record<PrepKind, string> = { maison: "/sits/create", aide: "/petites-missions/creer", sortie: "/sorties/proposer" };

/** Ce qui a été préparé, relu depuis une destination (inscription, bienvenue, arrivée). */
export function readPreparedTarget(target: string | null | undefined): { kind: PrepKind; title: string } | null {
  if (!target) return null;
  const [path, search = ""] = target.split("#")[0].split("?");
  const p = new URLSearchParams(search);
  const kind = p.get("prep");
  if (!isPrepKind(kind) || PREP_PATHS[kind] !== path) return null;
  if (kind === "maison") return { kind, title: sitPrepTexts(readPrepAnswers("maison", p)).title };
  const title = (p.get("titre") ?? "").replace(/[<>]/g, "").trim().slice(0, TITLE_MAX);
  return title ? { kind, title } : null;
}

/** /sits/create : les textes préparés avant l'inscription, ou null. */
export const readSitPrep = (p: URLSearchParams): ExpressTexts | null =>
  p.get("prep") === "maison" ? sitPrepTexts(readPrepAnswers("maison", p)) : null;

/** Destinations de l'entraide et des sorties : la personne n'a pas de logement à décrire. */
export const isEntraideNext = (next: string): boolean => /^\/(petites-missions\/creer|sorties\/proposer)(\?|#|$)/.test(next);
