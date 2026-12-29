/**
 * Lot CLE8 (10/12/2026) puis lot CLE9 (10/12/2026, maquette « Proposition v2
 * du 10/12 : Mes récompenses, en trois temps », « ok go » de Jérémie) : textes
 * et calculs de la page /recompenses.
 *
 * La page s'appelle « Mes récompenses ». Elle dit d'abord à quoi elle sert,
 * puis se lit en trois temps : mon grade (un repère d'expérience visible des
 * membres), gagner des points (barème, idées de la semaine, coin), ma
 * collection (ménagerie, carte de France, cartes).
 */
import { GRADES, GRADE_LADDER, gradeConditions, gradeDef, gradeRuleLine, gradeTitle, nextGrade, type GradeRule, type MyGrade } from "@/lib/keysGrades";
import { seasonName } from "@/lib/keysCoin";

export const CARNET_PATH = "/recompenses";
/** Libellé de l'entrée : menu latéral, menu du compte, pastille, titre de page. */
export const CARNET_LABEL = "Centre de récompenses";

/**
 * Lot CLE10 (12/12/2026, maquette « Proposition v4 du 12/12 », « oui ça me
 * plaît, go » de Jérémie) : la page se lit en quatre blocs, la valeur d'abord.
 */
export const REWARDS_INTRO =
  "Vos gestes rapportent des points. Points et gestes confirmés font monter votre grade, affiché à côté de votre prénom.";

/**
 * Lot CLE12 (13/12/2026, audit claude/lots/audit-centre-recompenses-13-decembre-2026.md,
 * maquettes « Proposition CLE12 », « ok go » de Jérémie) : trois liens courts
 * sous l'intro à la place des trois blocs de texte, le grade au premier écran.
 */
export const REWARDS_LINKS: ReadonlyArray<{ key: string; href: string; label: string }> = [
  { key: "cles", href: "#trousseau", label: "Les six clés" },
  { key: "points", href: "#guide-points", label: "Le guide des points" },
  { key: "collection", href: "#album", label: "Ma collection" },
];

/** Sous le trousseau. */
export const GRADE_RULE =
  "Un geste confirmé : une garde notée par l'autre membre, un coup de main réalisé, une sortie tenue, ou une balade publiée après relecture.";
export const TROUSSEAU_SUB =
  "Six clés, les mêmes pour les gardiens et les propriétaires. Chaque clé demande ses points et ses gestes confirmés.";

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
  // Lot CLE12 : la phrase suit la règle réelle à tous les niveaux (points et gestes confirmés).
  if (next.pointsLeft > 0) {
    return `Encore ${fmt(next.pointsLeft)} point${next.pointsLeft > 1 ? "s" : ""}${next.extra ? ` et ${next.extra}` : ""} pour devenir ${title}.`;
  }
  if (!next.extra) return `${title} vous attend.`;
  const extra = next.extra === "1 geste confirmé de plus" ? "Un geste confirmé, et" : `${capitalize(next.extra)} et`;
  return `Vos points sont là. ${extra} vous devenez ${title}.`;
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
  key: "points" | "weeks" | "facts" | "families" | "gardes" | "published" | "owner_sits" | "returning";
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
  // Lot CLE12 : les points s'affichent à leur vraie valeur (60 / 50), les autres critères plafonnent à la cible.
  return { key, label, current: key === "points" ? Math.max(0, current) : cur, target, rest: left <= 0 ? "C'est fait" : `${fmt(left)} de plus${hint ? `, ${hint}` : ""}` };
};

/**
 * Les critères du prochain grade, un par ligne, valeur actuelle et cible :
 * les points, puis chaque condition obligatoire (lot CLE11, échelle unique).
 */
export function gradeCriteria(g: MyGrade): GradeCriterion[] {
  const next = nextGrade(g);
  if (!next) return [];
  const rule = GRADE_LADDER[next.level as 2 | 3 | 4 | 5 | 6];
  const list: GradeCriterion[] = [crit("points", "Points", g.points, rule.points)];
  for (const c of gradeConditions(g, rule)) {
    list.push(crit(c.key, c.label, c.current, c.target, c.key === "weeks" ? "un geste par semaine suffit" : undefined));
  }
  return list;
}

/** Lot CLE11 : une seule échelle ; le paramètre reste pour les appels existants. */
export type GradePath = "sitter" | "owner";

/** Les six clés : points demandés et conditions obligatoires. */
export function gradeTrack(_path?: GradePath): Array<{ level: number; name: string; points: number; extra: string; rule: GradeRule | null }> {
  return GRADES.map((d) => {
    if (d.level === 1) return { level: 1, name: d.name, points: 0, extra: "à l'inscription", rule: null };
    const rule = GRADE_LADDER[d.level as 2 | 3 | 4 | 5 | 6];
    return { level: d.level, name: d.name, points: rule.points, extra: gradeRuleLine(rule), rule };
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
    { code: "reponse_72h", label: "Réponse à un candidat sous 72 h", points: 5, cap: "5 par annonce" },
    { code: "reponse_tardive", label: "Réponse à un candidat après 72 h", points: 2, cap: "5 par annonce" },
  ] },
  { title: "Candidatures", rows: [
    { code: "candidature_reponse", label: "Candidature suivie d'une réponse", points: 5, cap: "3 par semaine" },
    { code: "candidature", label: "Candidature envoyée", points: 2, cap: "3 par semaine" },
  ] },
  { title: "Entraide", rows: [
    { code: "coup_de_main_realise", label: "Coup de main réalisé", points: 15 },
    { code: "chantier_publie", label: "Chantier publié", points: 10, cap: "2 par mois" },
    { code: "entraide_publiee", label: "Besoin ou offre publié", points: 5, cap: "2 par mois" },
    { code: "je_peux", label: "« Je peux » envoyé", points: 3, cap: "3 par semaine" },
  ] },
  { title: "Sorties et balades", rows: [
    { code: "sortie_tenue", label: "Sortie tenue, 3 inscrits ou plus", points: 15 },
    { code: "sortie_publiee", label: "Sortie publiée", points: 10, cap: "4 par mois" },
    { code: "balade_publiee", label: "Balade publiée", points: 10, cap: "4 par mois" },
    { code: "balade_du_chien", label: "Balade préférée du chien", points: 10 },
    { code: "sortie_rejointe", label: "Sortie rejointe", points: 5, cap: "8 par mois" },
    { code: "merci_recu", label: "Merci reçu pour une balade", points: 1, cap: "20 par balade" },
  ] },
  { title: "Premiers pas et bonus", rows: [
    { code: "identite_verifiee", label: "Identité vérifiée", points: 30, cap: "une fois" },
    { code: "parrainage_profil", label: "Membre parrainé au profil rempli", points: 10, cap: "5 par an" },
    { code: "parrainage", label: "Membre parrainé qui publie ou garde", points: 25, cap: "5 par an" },
    { code: "profil_60", label: "Profil complété à 60 %", points: 20, cap: "une fois" },
    { code: "objectif_coin", label: "Défi du coin réussi", points: 20 },
    { code: "carte_debloquee", label: "Carte gagnée", points: 10, cap: "de 10 à 30 selon la carte" },
  ] },
];

export const WEEK_SUB =
  "Choisis pour vous. Chacun ajoute un bonus à ses points habituels. La liste change chaque lundi.";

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
  return `Un défi à plusieurs. Si les membres des environs font ${c.season_target} gestes en tout${end ? ` d'ici fin ${end}` : ""} (une annonce, un coup de main, une sortie, une balade ou une question, à moins de 15 km), chaque participant gagne 20 points et le timbre ${ofSeason}.`;
}


/* ------------------------------------------------------------------ */
/* Lot CLE12 : premier geste confirmé, avis Google, récompenses à venir */
/* ------------------------------------------------------------------ */

export interface FirstGesturePath { key: string; card: string; title: string; text: string; cta: string; href: string }

export const FIRST_GESTURE_EYEBROW = "Votre premier geste confirmé";
export const FIRST_GESTURE_TITLE = "Deux chemins courts, au choix";
export const FIRST_GESTURE_MORE = { label: "Aussi : un coup de main réalisé, une sortie tenue", href: "/petites-missions" };
/** Sous les critères d'un compte au grade 1 : ce que le prochain grade change. */
export const FIRST_GRADE_NOTE = "Dès Visage connu, votre clé s'affiche à côté de votre prénom, sur votre profil, vos candidatures et vos annonces.";

/**
 * Les deux gestes confirmés les plus proches d'un compte au grade 1, selon
 * son rôle. Un propriétaire qui publie gagne des points ; sa clé demande en
 * plus une garde notée, une balade publiée, une sortie tenue ou un coup de main.
 */
export function firstGesturePaths(role: "owner" | "sitter", published: boolean): FirstGesturePath[] {
  const walk: FirstGesturePath = {
    key: "balade",
    card: "laisse_et_chemin",
    title: role === "owner" ? "Partagez la balade préférée de votre animal" : "Partagez une balade que vous aimez",
    text: "Relue par l'équipe, puis publiée dans le guide de votre commune. +10 points.",
    cta: "Partager une balade",
    href: "/balades/partager",
  };
  if (role === "owner") {
    const garde: FirstGesturePath = published
      ? { key: "garde", card: "retour_maison", title: "Votre annonce est en ligne", text: "Une fois la garde terminée et notée par votre gardien, elle compte. +30 points.", cta: "Voir mes annonces", href: "/sits" }
      : { key: "garde", card: "retour_maison", title: "Publiez vos dates", text: "Une garde terminée et notée par votre gardien compte. +30 points.", cta: "Publier une annonce", href: "/sits/create" };
    return [walk, garde];
  }
  return [
    { key: "garde", card: "cle_confiee", title: "Postulez à une garde", text: "Une garde terminée et notée par le propriétaire compte. +30 points.", cta: "Voir les gardes", href: "/search" },
    walk,
  ];
}

/** L'avis Google reste hors du jeu (décision du 08/12/2026) : un geste libre. */
export const GOOGLE_LINE = {
  title: "Un coup de pouce pour Guardiens",
  tag: "Geste libre",
  text: "Guardiens est gratuit. Votre avis Google aide la communauté à grandir.",
  cta: "Laisser un avis Google",
};
export const GOOGLE_LINE_DONE_KEY = "guardiens_keys_google_line_done";

export const SOON = {
  eyebrow: "En préparation",
  title: "De vraies récompenses arrivent",
  text: "Nous préparons de vraies récompenses pour les membres engagés. Vos points comptent dès aujourd'hui.",
};

export const COIN_ACTION = { label: "Faire un geste pour le défi", href: "/publier" };


/* ------------------------------------------------------------------ */
/* Lot CLE12d : le barème affiché suit keys_actions                     */
/* ------------------------------------------------------------------ */

export interface KeysActionRow { code: string; points: number; cap_count: number | null; cap_period: string | null; active: boolean }
export type BaremeRow = { code: string; label: string; points: number; cap?: string };

/** « 3 par semaine », « une fois » ; null quand la base ne dit rien de lisible (plafond par annonce, par balade). */
export function capLabel(count: number | null | undefined, period: string | null | undefined): string | null {
  if (!count || !period) return null;
  if (period === "ever") return count === 1 ? "une fois" : `${count} fois`;
  if (period === "week") return `${count} par semaine`;
  if (period === "month") return `${count} par mois`;
  if (period === "year") return `${count} par an`;
  return null;
}

/**
 * Le barème de la page, aligné sur la base : points et plafonds lus dans
 * keys_actions, geste désactivé retiré. Les libellés, l'ordre et les plafonds
 * que la base ne sait pas dire (par annonce, par balade) restent ceux du site.
 * Sans lecture, le barème du site s'affiche tel quel.
 */
export function mergeBareme(actions: ReadonlyArray<KeysActionRow> | null | undefined): Array<{ title: string; rows: BaremeRow[] }> {
  const byCode = new Map((actions ?? []).map((a) => [a.code, a]));
  return BAREME_FAMILIES.map((f) => ({
    title: f.title,
    rows: f.rows.flatMap((r): BaremeRow[] => {
      const a = byCode.get(r.code);
      if (!a) return [{ ...r }];
      if (!a.active) return [];
      const cap = capLabel(a.cap_count, a.cap_period) ?? r.cap;
      const points = r.code === "carte_debloquee" ? r.points : a.points;
      return [{ code: r.code, label: r.label, points, ...(cap ? { cap } : {}) }];
    }),
  })).filter((f) => f.rows.length > 0);
}

/** Compte d'équipe : les points s'affichent en aperçu (comptes exclus du registre). */
export const TEAM_PREVIEW_NOTE = "Compte d'équipe : les points s'affichent en aperçu, le registre les compte pour les membres.";
