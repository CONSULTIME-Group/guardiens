/**
 * Lot ALM11 (25/12/2026, maquette https://claude.ai/artifact/LjwUAPGtyccUYqg8swAW1h,
 * « Oui ok » de Jérémie) : Alma accueille les visiteurs. Trois envies se
 * préparent (la maison, un coup de main, une sortie) avec des choix à toucher,
 * sans appel à l'IA. Règles pures : le texte montré au visiteur est celui que
 * le formulaire ouvre après l'inscription. Tout voyage dans l'adresse de
 * destination, donc aussi dans l'email de confirmation ouvert ailleurs.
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
export interface PrepAnswers { what: string[]; when: string | null; city: string }

export const isPrepKind = (v: unknown): v is PrepKind => v === "maison" || v === "aide" || v === "sortie";

const WHAT: Record<PrepKind, readonly PrepOption[]> = {
  maison: [
    { key: "maison", label: "La maison" }, { key: "jardin", label: "Un jardin" }, { key: "chien", label: "Un chien" },
    { key: "chat", label: "Un chat" }, { key: "poules", label: "Des poules" },
  ],
  aide: [
    { key: "courses", label: "Des courses" }, { key: "jardin", label: "Le jardin" }, { key: "trajet", label: "Un trajet" },
    { key: "bricolage", label: "Du bricolage" }, { key: "autre", label: "Autre chose" },
  ],
  sortie: [
    { key: "cartes", label: "Une partie de cartes" }, { key: "balade", label: "Une balade" }, { key: "randonnee", label: "Une randonnée" },
    { key: "marche", label: "Un marché" }, { key: "sport", label: "Du sport" },
  ],
};
export const prepWhat = (kind: PrepKind) => WHAT[kind];

const SEASONS = [
  { key: "hiver", label: "Cet hiver" }, { key: "printemps", label: "Au printemps" }, { key: "ete", label: "Cet été" },
] as const;
type Season = (typeof SEASONS)[number]["key"];
const UNKNOWN: PrepOption = { key: "plus_tard", label: "Je ne sais pas encore" };
const WHEN: Record<Exclude<PrepKind, "maison">, readonly PrepOption[]> = {
  aide: [{ key: "semaine", label: "Cette semaine" }, { key: "mois", label: "Ce mois-ci" }, { key: "libre", label: "Quand vous pouvez" }],
  sortie: [{ key: "weekend", label: "Ce week-end" }, { key: "semaine", label: "En semaine" }, { key: "libre", label: "Plus tard" }],
};
/** Une saison déjà passée ne se propose plus. */
export const prepWhen = (kind: PrepKind, today: string): readonly PrepOption[] =>
  kind === "maison" ? [...SEASONS.filter((s) => PERIOD_END[s.key] >= today), UNKNOWN] : WHEN[kind];

/** Une seule réponse, sauf pour la maison (un jardin et un chien). */
export function togglePrepWhat(kind: PrepKind, current: string[], key: string): string[] {
  if (kind !== "maison") return [key];
  const next = current.includes(key) ? current.filter((k) => k !== key) : [...current, key];
  return WHAT.maison.map((o) => o.key).filter((k) => next.includes(k));
}

/** Commune saisie librement : lettres, espaces, apostrophes, points et tirets, 50 caractères. */
export function cleanPrepCity(raw: string | null | undefined): string {
  return tidyCity(String(raw ?? "").replace(/[^\p{L}\p{M} '’.-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 50).trim());
}

/** Réponses relues depuis l'adresse, liste fermée. */
export function readPrepAnswers(kind: PrepKind, p: URLSearchParams): PrepAnswers {
  const asked = (p.get("quoi") ?? "").split(".");
  const known = WHAT[kind].map((o) => o.key).filter((k) => asked.includes(k));
  const when = p.get("quand");
  const allWhen = kind === "maison" ? [...SEASONS, UNKNOWN] : WHEN[kind];
  return { what: kind === "maison" ? known : known.slice(0, 1), when: allWhen.some((o) => o.key === when) ? when : null, city: cleanPrepCity(p.get("ville")) };
}

export function writePrepAnswers(p: URLSearchParams, a: PrepAnswers): URLSearchParams {
  const set = (k: string, v: string) => (v ? p.set(k, v) : p.delete(k));
  set("quoi", a.what.join("."));
  set("quand", a.when ?? "");
  set("ville", a.city);
  return p;
}

const withCity = (title: string, city: string) => {
  const full = city ? `${title} ${atCity(city)}` : title;
  return full.length <= TITLE_MAX ? full : title;
};
const isSeason = (v: string | null): v is Season => SEASONS.some((s) => s.key === v);

/** Les trois textes de l'annonce de garde. Un animal cité ici se décrit ensuite dans sa fiche. */
export function sitPrepTexts(a: PrepAnswers): ExpressTexts {
  const extra = WHAT.maison.filter((o) => o.key !== "maison" && a.what.includes(o.key)).map((o) => o.label.toLowerCase());
  return {
    title: withCity("Une maison à garder", a.city),
    absenceReason: EXPRESS_REASON[isSeason(a.when) ? a.when : "plus_tard"],
    sitterExpectations: `Nous cherchons une personne de confiance pour habiter la maison${extra.length ? `, avec ${joinFr(extra)}` : ""}.`,
  };
}

const HELP: Record<string, { title: string; need: string }> = {
  courses: { title: "Un coup de main pour des courses", need: "pour des courses" },
  jardin: { title: "Un coup de main au jardin", need: "au jardin" },
  trajet: { title: "Un trajet à partager", need: "pour un trajet" },
  bricolage: { title: "Un coup de main pour bricoler", need: "pour bricoler" },
  autre: { title: "Un coup de main", need: "" },
};
const HELP_WHEN: Record<string, string> = { semaine: ", cette semaine si possible", mois: ", dans le mois si possible", libre: ", quand cela vous arrange" };

const OUTING: Record<string, { title: string; category: OutingCategory; activity?: OutingActivity }> = {
  cartes: { title: "Une partie de cartes", category: "jeux", activity: "jeux_societe" },
  balade: { title: "Une balade", category: "balades", activity: "marche" },
  randonnee: { title: "Une randonnée", category: "balades", activity: "randonnee" },
  marche: { title: "Un tour au marché", category: "autre" },
  sport: { title: "Un moment de sport", category: "velo" },
};
const OUTING_WHEN: Record<string, string> = { weekend: "Plutôt ce week-end.", semaine: "Plutôt en semaine.", libre: "Le jour se choisit ensemble." };

/** Titre et texte montrés au visiteur, puis ouverts dans le formulaire. Sans « ? », « & » ni « % » : l'adresse est décodée une fois de plus à l'inscription. */
export function prepText(kind: PrepKind, a: PrepAnswers): { title: string; text: string } {
  if (kind === "maison") {
    const t = sitPrepTexts(a);
    return { title: t.title, text: `${t.absenceReason} ${t.sitterExpectations}` };
  }
  if (kind === "aide") {
    const h = HELP[a.what[0]] ?? HELP.autre;
    return {
      title: withCity(h.title, a.city),
      text: `Bonjour, j'aurais besoin d'un coup de main${h.need ? ` ${h.need}` : ""}${HELP_WHEN[a.when ?? ""] ?? ""}. Écrivez-moi et on s'organise.`,
    };
  }
  const o = OUTING[a.what[0]] ?? OUTING.balade;
  return {
    title: withCity(o.title, a.city),
    text: `Je cherche de la compagnie pour ${o.title.charAt(0).toLowerCase()}${o.title.slice(1)}. ${a.when ? `${OUTING_WHEN[a.when]} ` : ""}Débutants bienvenus. On fait connaissance et on passe un bon moment.`,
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
  p.set("categorie", o.category);
  if (o.activity) p.set("activite", o.activity);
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
