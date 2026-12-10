/**
 * Lot CLE8 (10/12/2026) puis lot CLE9 (10/12/2026, maquette « Proposition v2
 * du 10/12 : Mes récompenses, en trois temps », « ok go » de Jérémie) : textes
 * et calculs de la page /recompenses.
 *
 * La page s'appelle « Mes récompenses ». Elle dit d'abord à quoi elle sert,
 * puis se lit en trois temps : mon grade (un repère de confiance visible des
 * membres), gagner des points (barème, idées de la semaine, coin), ma
 * collection (ménagerie, carte de France, cartes).
 */
import { gradeDef, gradeTitle, nextGrade, type MyGrade } from "@/lib/keysGrades";
import { seasonName } from "@/lib/keysCoin";

export const CARNET_PATH = "/recompenses";
/** Libellé de l'entrée : menu latéral, menu du compte, pastille, titre de page. */
export const CARNET_LABEL = "Mes récompenses";

/** Les trois temps de la page, dans l'ordre de lecture. */
export const REWARDS_STEPS = [
  { id: "grade", label: "Mon grade", sub: "Un repère de confiance, visible de tous les membres" },
  { id: "gagner", label: "Gagner des points", sub: "Ce qui rapporte, et des idées pour cette semaine" },
  { id: "collection", label: "Ma collection", sub: "Les souvenirs de vos gardes, ils se remplissent tout seuls" },
] as const;
export type RewardsStepId = (typeof REWARDS_STEPS)[number]["id"];

/** À quoi sert la page, en deux phrases (en-tête). */
export const REWARDS_INTRO =
  "Chaque garde, coup de main, sortie ou avis vous rapporte des points. Avec les gestes confirmés par les membres, ils font monter votre grade : il s'affiche sur votre profil et vos candidatures, un repère de confiance pour celles et ceux qui vous confient leur maison.";
export const REWARDS_INTRO_FUN =
  "Vos cartes, vos timbres et votre ménagerie gardent la trace de tout ce que vous avez vécu, pour le plaisir.";

/** Sous l'échelle des grades. */
export const GRADE_RULE = "Chaque grade demande des points et des gestes confirmés par les membres concernés.";

/** Sous l'aperçu du profil. */
export const PROFILE_PREVIEW_NOTE =
  "Votre grade s'affiche sur votre profil et vos candidatures, vos trois cartes choisies sur votre profil. Vos points restent visibles de vous seul.";

/** Rang du grade : « Le plus haut des six grades », « Grade 2 sur 6 ». */
export function gradeRankLine(level: number): string {
  const n = Math.max(1, Math.min(6, Math.round(level || 1)));
  return n === 6 ? "Le plus haut des six grades" : `Grade ${n} sur 6`;
}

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
export const CARNET_BAREME: ReadonlyArray<{ key: "garde" | "annonce" | "aide" | "balade" | "avis"; label: string; points: number }> = [
  { key: "garde", label: "Une garde réalisée", points: 30 },
  { key: "annonce", label: "Votre première annonce", points: 40 },
  { key: "aide", label: "Un coup de main réalisé", points: 15 },
  { key: "balade", label: "Une balade publiée", points: 10 },
  { key: "avis", label: "Un avis laissé", points: 10 },
];

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
