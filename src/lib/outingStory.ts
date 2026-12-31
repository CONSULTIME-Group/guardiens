/**
 * Lot PUBL1 : ce qui rassure avant de venir (durée, pluie, qui peut venir, quoi apporter, à quoi on se reconnaît).
 * Ces réponses s'écrivent à la suite du texte de la sortie : aucune colonne de plus en base.
 */
import { OUTING_CATEGORIES, OUTING_DESCRIPTION_MAX, type OutingCategory, type OutingDraft } from "@/lib/outings";
import type { OutingIdea } from "@/lib/publishIdeas";

export interface OutingExtras { duration: string; rain: string; follow: string[]; bring: string; sign: string }
export const EMPTY_EXTRAS: OutingExtras = { duration: "", rain: "", follow: [], bring: "", sign: "" };

export const DURATIONS = ["Deux heures", "Une demi-journée", "La journée"] as const;
export const RAIN = ["On reporte", "On y va quand même", "On décide la veille"] as const;
/** Jérémie, 31/12/2026, 14 h 14 : un enfant vient avec un parent, qui reste et veille sur lui (CGU, article 7 bis). La garde d'enfants reste exclue. */
export const KIDS_WELCOME = "Enfants bienvenus, avec un parent";
export const DOGS_WELCOME = "Chiens bienvenus, en laisse";
export const followChoices = (outdoor: boolean): string[] => ["On peut venir seul", "Débutants bienvenus", ...(outdoor ? [DOGS_WELCOME] : []), KIDS_WELCOME];
export const SIGNS = ["Un bonnet jaune", "Un thermos à la main", "Un livre sous le bras", "Le plus grand sourire"] as const;

const low = (s: string) => s.trim().replace(/[.\s]+$/, "").replace(/^\p{Lu}(?!\p{Lu})/u, (c) => c.toLowerCase());
const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

export function extraLines(x: OutingExtras, outdoor: boolean): string[] {
  const out: string[] = [];
  if (x.duration) out.push(`Comptez ${low(x.duration)}.`);
  if (outdoor && x.rain) out.push(`S'il pleut, ${low(x.rain)}.`);
  if (x.follow.length) out.push(`${x.follow.join(". ")}.`);
  if (x.bring.trim()) out.push(`À apporter : ${low(x.bring)}.`);
  if (x.sign.trim()) out.push(`Vous me reconnaîtrez : ${low(x.sign)}.`);
  return out;
}

export function composeOutingText(text: string, x: OutingExtras, outdoor: boolean): string {
  return [cap(text.trim()), ...extraLines(x, outdoor)].filter(Boolean).join("\n").slice(0, OUTING_DESCRIPTION_MAX);
}

/** L'idée choisie remplit la sortie. Le jour et le lieu exact restent à choisir. */
export function draftFromIdea(i: OutingIdea): Partial<OutingDraft> {
  return {
    title: i.title, description: i.promise, category: i.category, activity: i.activity, activityNote: i.note ?? "", time: i.time,
    placeKind: i.home ? "home" : "public", placeNote: /^(Devant|Au parking)/.test(i.spot) ? i.spot : "", setting: i.outdoor ? "outdoor" : "indoor",
  };
}

const GUESS: ReadonlyArray<[OutingCategory, RegExp]> = [
  ["chiens", /\b(chiens?|canin\w*)\b/], ["jeux", /\b(jeux?|jouer|belote|tarot|cartes|echecs|petanque|scrabble|rami|quiz)\b/],
  ["balades", /\b(balade\w*|rando\w*|marche\w*|promenade|sentier|foret|oiseaux|etoiles|champignons|raquettes?)\b/],
  ["velo", /\b(velo|courir|course|foot\w*|tennis|badminton|yoga|natation|nager|surf|ski|gym|danse\w*|escalade|kayak|paddle|basket|rugby)\b/],
  ["repas", /\b(repas|diner|dejeuner|cuisin\w*|pique-?nique|apero|gouter|brunch|soupe|crepes?|galettes?|pain)\b/],
  ["culture", /\b(cinema|film|musee|expo\w*|concert|theatre|livres?|lecture|musique|photos?|visite\w*|patrimoine)\b/],
  ["jardin", /\b(jardin\w*|potager|graines|boutures)\b/], ["ateliers", /\b(atelier|tricot\w*|couture|poterie|dessin\w*|peinture|bricol\w*|croquis)\b/],
];
/** Rubrique probable d'une idée écrite à la main ; la personne la change d'un geste. */
export function guessCategory(title: string): OutingCategory | "" {
  const p = title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  return GUESS.find(([, rx]) => rx.test(p))?.[0] ?? "";
}
export const isCategory = (v: string | null): v is OutingCategory => OUTING_CATEGORIES.some((c) => c.value === v);

export const hourLabel = (time: string): string => {
  const [h, m] = time.split(":");
  return `${Number(h)}\u00a0h${m === "00" ? "" : `\u00a0${m}`}`;
};

/** Les samedis et dimanches des deux prochains week-ends, à partir de demain. */
export function weekendDays(now: Date = new Date(), weekends = 2): Array<{ value: string; label: string }> {
  const out: Array<{ value: string; label: string }> = [];
  const label = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  while (out.length < weekends * 2) {
    if (d.getDay() === 6 || d.getDay() === 0) out.push({ value: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`, label: cap(label.format(d)).replace(/ 1 /, " 1er ") });
    d.setDate(d.getDate() + 1);
  }
  return out;
}
