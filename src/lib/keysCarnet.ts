/**
 * Lot CLE8 (10/12/2026, maquette « Proposition du 10/12 : annonce et carnet »
 * du canevas CLE7, « ok go tout » de Jérémie) : textes et calculs du carnet.
 *
 * Le carnet, c'est la page /recompenses (« Mes clés ») : une entrée en haut de
 * l'écran (pastille), un bandeau unique sur le tableau de bord, une page
 * organisée en sections (ménagerie, carte de France, cartes, semaine).
 */
import { gradeDef, gradeTitle, nextGrade, type MyGrade } from "@/lib/keysGrades";
import { seasonName } from "@/lib/keysCoin";

export const CARNET_PATH = "/recompenses";
/** Libellé de l'entrée : pastille de l'en-tête, menu du compte, titre de page. */
export const CARNET_LABEL = "Mes clés";

export const CARNET_SECTIONS = [
  { id: "menagerie", label: "Ménagerie" },
  { id: "carte", label: "Carte de France" },
  { id: "cartes", label: "Cartes" },
  { id: "semaine", label: "Semaine" },
] as const;
export type CarnetSectionId = (typeof CARNET_SECTIONS)[number]["id"];

/** Part du chemin vers le grade suivant, de 0 à 100 (100 au dernier grade). */
export function gradeProgress(g: MyGrade): number {
  const next = nextGrade(g);
  if (!next) return 100;
  const pct = Math.round(((g.points - next.from) / Math.max(1, next.to - next.from)) * 100);
  return Math.max(0, Math.min(100, pct));
}

/** Titre du grade coupé pour l'en-tête du carnet : « Visage connu », « de Lyon ». */
export function gradeTitleParts(level: number, city?: string | null): { name: string; place: string | null } {
  const name = gradeDef(level).name;
  const full = gradeTitle(level, city);
  const place = full.length > name.length ? full.slice(name.length).trim() : null;
  return { name, place };
}

const fmt = (n: number) => n.toLocaleString("fr-FR");

/**
 * Ce qui reste pour le grade suivant, en une ligne :
 * « 73 points avant Figure du quartier », « Encore 73 points et 1 semaine
 * active de plus pour devenir Figure du quartier. »
 */
export function nextGradeShort(g: MyGrade): string | null {
  const next = nextGrade(g);
  if (!next) return null;
  const name = gradeDef(next.level).name;
  if (next.pointsLeft > 0) return `${fmt(next.pointsLeft)} point${next.pointsLeft > 1 ? "s" : ""} avant ${name}`;
  return next.extra ? `${capitalize(next.extra)} avant ${name}` : `${name} vous attend`;
}

export function nextGradeLine(g: MyGrade): string | null {
  const next = nextGrade(g);
  if (!next) return "Vous avez la clé de la ville : le plus haut grade de Guardiens.";
  const title = gradeTitle(next.level, g.commune);
  if ((g.level || 1) <= 1) return "Profil complet et identité vérifiée : vous devenez Visage connu, et votre grade s'affiche sur votre profil.";
  const pts = next.pointsLeft > 0 ? `Encore ${fmt(next.pointsLeft)} point${next.pointsLeft > 1 ? "s" : ""}` : "Vos points sont là";
  return `${pts}${next.extra ? ` et ${next.extra}` : ""} pour devenir ${title}.`;
}

/** À quoi sert le grade, en une phrase (en-tête du carnet). */
export const GRADE_PURPOSE =
  "Votre grade s'affiche sur votre profil : celles et ceux qui vous confient leur maison voient que vous êtes connu ici. Le reste du carnet, c'est pour le plaisir.";

/** Libellé accessible de la pastille de l'en-tête. */
export function chipAriaLabel(g: MyGrade): string {
  const short = nextGradeShort(g);
  return `${CARNET_LABEL} : ${gradeTitle(g.level || 1, g.commune)}${short ? `, ${short}` : ""}`;
}

const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

/** Dernier mois de la saison : « février » pour l'hiver qui commence le 1er décembre. */
export function seasonEndMonth(seasonStart: string): string | null {
  const m = /^(\d{4})-(\d{2})/.exec(seasonStart ?? "");
  if (!m) return null;
  const month = Number(m[2]);
  return MONTHS[(month - 1 + 2) % 12];
}

/**
 * Le coin expliqué en une phrase : « 6 gestes à faire ensemble à moins de
 * 15 km d'ici fin février. Quand le coin y arrive, chacun reçoit le timbre de
 * l'hiver. » Objectif atteint : la phrase le dit.
 */
export function coinExplain(c: { season_start: string; season_target: number; season_done: number; season_reached?: boolean }): string {
  const season = seasonName(c.season_start).split(" ")[0] || "hiver";
  const ofSeason = /^[aeiouéèh]/i.test(season) ? `de l'${season}` : `du ${season}`;
  if (c.season_reached || c.season_done >= c.season_target) {
    return `Objectif atteint : chaque membre qui a fait un geste reçoit le timbre ${ofSeason}.`;
  }
  const end = seasonEndMonth(c.season_start);
  const left = c.season_target - c.season_done;
  const head = c.season_done > 0
    ? `${c.season_done} geste${c.season_done > 1 ? "s" : ""} sur ${c.season_target}, encore ${left} à faire ensemble à moins de 15 km`
    : `${c.season_target} gestes à faire ensemble à moins de 15 km`;
  return `${head}${end ? ` d'ici fin ${end}` : ""}. Quand le coin y arrive, chacun reçoit le timbre ${ofSeason}.`;
}

/** Barème court de la page : les gestes qui rapportent le plus (lus dans keys_actions). */
export const CARNET_BAREME: ReadonlyArray<{ label: string; points: number }> = [
  { label: "Une garde réalisée", points: 30 },
  { label: "Votre première annonce", points: 40 },
  { label: "Un coup de main réalisé", points: 15 },
  { label: "Une balade publiée", points: 10 },
  { label: "Un avis laissé", points: 10 },
];

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
