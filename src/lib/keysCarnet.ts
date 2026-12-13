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
import { GRADES, GRADE_THRESHOLDS, gradeDef, gradeTitle, nextGrade, type MyGrade } from "@/lib/keysGrades";
import { seasonName } from "@/lib/keysCoin";

export const CARNET_PATH = "/recompenses";
/** Libellé de l'entrée : menu latéral, menu du compte, pastille, titre de page. */
export const CARNET_LABEL = "Centre de récompenses";

/**
 * Lot CLE10 (12/12/2026, maquette « Proposition v4 du 12/12 », « oui ça me
 * plaît, go » de Jérémie) : la page se lit en quatre blocs, la valeur d'abord.
 */
export const REWARDS_INTRO =
  "Chaque garde, coup de main ou avis vous rapporte des points. Les points font monter votre grade, celui que les membres voient à côté de votre prénom.";

/** Lot CLE10b (retour du 13/12 : « on ne sait plus comment obtenir des points, ni à quoi ils servent ») : trois repères sous le titre. */
export const HOW_IT_WORKS: ReadonlyArray<{ key: string; title: string; text: string; href: string; link: string }> = [
  {
    key: "gagner",
    title: "Gagner des points",
    text: "Une garde réalisée rapporte 30 points, un avis 10, un coup de main 15, une première annonce 40. Trois gestes proposés chaque semaine ajoutent un bonus.",
    href: "#guide-points",
    link: "Tout le barème",
  },
  {
    key: "grade",
    title: "Monter en grade",
    text: "Les points, plus quelques gestes confirmés par d'autres membres, font passer d'une clé à la suivante, de Nouvelle tête à Maire de cœur.",
    href: "#trousseau",
    link: "Voir les six clés",
  },
  {
    key: "servir",
    title: "À quoi ça sert",
    text: "Votre grade s'affiche à côté de votre prénom, sur votre profil, vos candidatures et vos annonces : un repère de confiance pour les autres membres. Cartes, timbres et ménagerie se montrent sur votre profil, pour le plaisir.",
    href: "#album",
    link: "Voir ma collection",
  },
];

/** Sous le trousseau. */
export const GRADE_RULE =
  "Un geste confirmé, c'est une garde notée par l'autre membre, un coup de main réalisé, une sortie tenue ou une balade publiée.";
export const TROUSSEAU_SUB =
  "Six clés, de Nouvelle tête à Maire de cœur. Votre grade est le plus haut de vos deux parcours, gardien et propriétaire.";

/** Sous l'aperçu du profil. */
export const PROFILE_PREVIEW_NOTE = "Vos points restent visibles de vous seul.";
export const PROFILE_PREVIEW_CAPTION = "Ce que voient les membres, à côté de votre prénom";

export const ALBUM_SUB = "Vos animaux gardés, vos communes, et une carte pour chaque première fois.";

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


/* ------------------------------------------------------------------ */
/* Lot CLE10 : critères du prochain grade, trousseau, barème complet   */
/* ------------------------------------------------------------------ */

export interface GradeCriterion {
  key: "points" | "weeks" | "facts" | "families" | "published" | "owner_sits" | "returning";
  label: string;
  current: number;
  target: number;
  /** Ce qui reste, en clair ; « C'est fait » une fois le critère rempli. */
  rest: string;
}

const plural = (n: number, one: string, many: string) => `${fmt(n)} ${n > 1 ? many : one}`;
const crit = (key: GradeCriterion["key"], label: string, current: number, target: number, hint = ""): GradeCriterion => {
  const cur = Math.max(0, Math.min(current, target));
  const left = target - cur;
  return { key, label, current: cur, target, rest: left <= 0 ? "C'est fait" : `${fmt(left)} de plus${hint ? `, ${hint}` : ""}` };
};

/**
 * Les critères du prochain grade, un par ligne, valeur actuelle et cible.
 * Même choix de parcours que nextGrade : le parcours propriétaire quand le
 * membre a une annonce publiée et que ce parcours demande moins de points.
 */
export function gradeCriteria(g: MyGrade): GradeCriterion[] {
  const next = nextGrade(g);
  if (!next) return [];
  const s = GRADE_THRESHOLDS.sitter[next.level] as { points: number; facts?: number; families?: number; weeks?: number };
  const o = GRADE_THRESHOLDS.owner[next.level] as { points: number; published?: boolean; facts?: number; ownerSits?: number; returning?: boolean };
  const useOwner = g.published && o.points < s.points;
  const list: GradeCriterion[] = [crit("points", "Points", g.points, next.to)];
  if (useOwner) {
    if (o.published) list.push(crit("published", "Annonce publiée", g.published ? 1 : 0, 1));
    if (o.facts) list.push(crit("facts", "Gestes confirmés (gardes, coups de main, sorties, balades)", g.facts, o.facts));
    if (o.ownerSits) list.push(crit("owner_sits", "Dont gardes avec avis chez vous", g.owner_sits, o.ownerSits));
    if (o.returning) list.push(crit("returning", "Un gardien qui revient", g.returning_sitter ? 1 : 0, 1));
  } else {
    if (s.weeks) list.push(crit("weeks", "Semaines actives", g.active_weeks ?? 0, s.weeks, "un geste par semaine suffit"));
    if (s.facts) list.push(crit("facts", "Gestes confirmés", g.facts, s.facts));
    if (s.families) list.push(crit("families", "Familles de gestes (garde, entraide, sorties)", g.families, s.families));
  }
  return list;
}

export type GradePath = "sitter" | "owner";

/** Les six clés d'un parcours : points demandés et condition en plus. */
export function gradeTrack(path: GradePath): Array<{ level: number; name: string; points: number; extra: string }> {
  return GRADES.map((d) => {
    if (d.level === 1) return { level: 1, name: d.name, points: 0, extra: "à l'inscription" };
    const lv = d.level as 2 | 3 | 4 | 5 | 6;
    if (path === "sitter") {
      const t = GRADE_THRESHOLDS.sitter[lv] as { points: number; facts?: number; families?: number; weeks?: number };
      const extra = t.weeks ? `+ ${plural(t.weeks, "semaine active", "semaines actives")}`
        : t.facts ? `+ ${plural(t.facts, "geste confirmé", "gestes confirmés")}${t.families ? ", dans les 3 familles" : ""}` : "";
      return { level: lv, name: d.name, points: t.points, extra };
    }
    const t = GRADE_THRESHOLDS.owner[lv] as { points: number; published?: boolean; facts?: number; ownerSits?: number; returning?: boolean };
    const extra = t.published ? "+ une annonce publiée"
      : t.ownerSits ? `+ ${plural(t.facts ?? 0, "geste confirmé", "gestes confirmés")}, dont ${plural(t.ownerSits, "garde chez vous", "gardes chez vous")}${t.returning ? ", un gardien qui revient" : ""}` : "";
    return { level: lv, name: d.name, points: t.points, extra };
  });
}

/**
 * Barème complet, par famille (miroir de keys_actions, relevé du 12/12/2026).
 * cap : la limite du geste, telle qu'on la lit.
 */
export const BAREME_FAMILIES: ReadonlyArray<{ title: string; rows: ReadonlyArray<{ code: string; label: string; points: number; cap?: string }> }> = [
  { title: "Gardes", rows: [
    { code: "garde_realisee", label: "Garde réalisée", points: 30 },
    { code: "avis_depose", label: "Avis déposé", points: 10 },
    { code: "avis_recu", label: "Avis reçu", points: 10 },
  ] },
  { title: "Annonces", rows: [
    { code: "premiere_annonce", label: "Première annonce", points: 40, cap: "une fois" },
    { code: "annonce_publiee", label: "Annonce publiée", points: 15, cap: "2 par mois" },
    { code: "guide_maison", label: "Guide de la maison", points: 15 },
    { code: "invitations_3", label: "3 gardiens proches invités", points: 10 },
    { code: "reponse_72h", label: "Réponse à un candidat sous 72 h", points: 5 },
  ] },
  { title: "Candidatures", rows: [
    { code: "candidature_reponse", label: "Candidature suivie d'une réponse", points: 5, cap: "3 par semaine" },
    { code: "candidature", label: "Candidature envoyée", points: 2, cap: "3 par semaine" },
  ] },
  { title: "Entraide", rows: [
    { code: "coup_de_main_realise", label: "Coup de main réalisé", points: 15 },
    { code: "entraide_publiee", label: "Besoin ou offre publié", points: 5, cap: "2 par mois" },
    { code: "je_peux", label: "« Je peux » envoyé", points: 3, cap: "3 par semaine" },
  ] },
  { title: "Sorties et balades", rows: [
    { code: "sortie_tenue", label: "Sortie tenue, 3 inscrits ou plus", points: 15 },
    { code: "sortie_publiee", label: "Sortie publiée", points: 10, cap: "4 par mois" },
    { code: "balade_publiee", label: "Balade publiée", points: 10, cap: "4 par mois" },
    { code: "balade_du_chien", label: "Balade préférée du chien", points: 10 },
    { code: "sortie_rejointe", label: "Sortie rejointe", points: 5, cap: "8 par mois" },
  ] },
  { title: "Premiers pas et bonus", rows: [
    { code: "identite_verifiee", label: "Identité vérifiée", points: 30, cap: "une fois" },
    { code: "parrainage", label: "Membre parrainé qui publie ou garde", points: 25, cap: "5 par an" },
    { code: "profil_60", label: "Profil complété à 60 %", points: 20, cap: "une fois" },
    { code: "objectif_coin", label: "Défi du coin réussi", points: 20 },
    { code: "carte_debloquee", label: "Carte gagnée", points: 10 },
  ] },
];

export const WEEK_SUB =
  "Des gestes choisis pour vous. Chacun rapporte un bonus, en plus de ses points habituels. La liste change chaque lundi.";

const seasonOf = (start: string) => {
  const season = seasonName(start).split(" ")[0] || "hiver";
  return { season, ofSeason: /^[aeiouéèh]/i.test(season) ? `de l'${season}` : `du ${season}` };
};

/** « Le défi de l'hiver, autour de Lyon ». */
export function coinChallengeTitle(c: { season_start: string; city: string }): string {
  return `Le défi ${seasonOf(c.season_start).ofSeason}, autour de ${c.city}`;
}

/** Le défi collectif, en clair : qui, quoi, combien, ce qu'on y gagne. */
export function coinBonusLine(c: { season_start: string; season_target: number; season_done: number; season_reached?: boolean; city?: string }): string {
  const { ofSeason } = seasonOf(c.season_start);
  if (c.season_reached || c.season_done >= c.season_target) {
    return `Défi réussi : chaque membre qui a participé gagne 20 points et le timbre ${ofSeason}.`;
  }
  const end = seasonEndMonth(c.season_start);
  return `Un défi à plusieurs. Si les membres des environs font ${c.season_target} gestes en tout${end ? ` d'ici fin ${end}` : ""} (une annonce, un coup de main, une sortie ou une balade, à moins de 15 km), chaque participant gagne 20 points et le timbre ${ofSeason}.`;
}
