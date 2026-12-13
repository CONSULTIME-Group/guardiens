/**
 * Lot CLE2 (08/12/2026) : les six grades du jeu « Les clés ».
 *
 * Source : cadre final claude/jardin/cadre-final-les-cles-08-decembre-2026.md,
 * section 3, et lot CLE2c (Figure du quartier gardien : 200 points sur au moins
 * 4 semaines actives, migration 0206). Les seuils vivent en base (public.keys_grade_level, migration
 * 0204) ; GRADE_THRESHOLDS en est le miroir pour afficher le prochain palier,
 * verrouillé par src/__tests__/cle2/ (le test relit la migration).
 *
 * Le grade s'affiche, il ne classe pas : aucun tri ne lit ce fichier.
 */

export type GradeLevel = 1 | 2 | 3 | 4 | 5 | 6;

export interface GradeDef {
  level: GradeLevel;
  /** Titre sans commune (niveaux 1 à 3) ou racine avant « de [commune] ». */
  name: string;
  /** Titre court des listes. */
  short: string;
  /** Nom de la clé. */
  key: string;
  /** Les niveaux 4 à 6 portent la commune du profil. */
  withCommune: boolean;
  /** Ce que le grade montre, une phrase. */
  proof: string;
  slug: string;
}

export const GRADES: readonly GradeDef[] = [
  { level: 1, name: "Nouvelle tête", short: "Nouvelle tête", key: "une première clé", withCommune: false,
    proof: "Un compte créé : le premier pas.", slug: "nouvelle-tete" },
  { level: 2, name: "Visage connu", short: "Visage connu", key: "la clé à votre nom", withCommune: false,
    proof: "Profil complet et identité vérifiée.", slug: "visage-connu" },
  { level: 3, name: "Figure du quartier", short: "Figure du quartier", key: "le double des clés", withCommune: false,
    proof: "Une présence régulière : annonces, réponses, coups de main.", slug: "figure-du-quartier" },
  { level: 4, name: "Pilier", short: "Pilier", key: "le trousseau", withCommune: true,
    proof: "Des gardes et des coups de main confirmés par les membres concernés.", slug: "pilier" },
  { level: 5, name: "Légende", short: "Légende", key: "la clé d'honneur", withCommune: true,
    proof: "Une dizaine de gestes confirmés, et des membres qui reviennent.", slug: "legende" },
  { level: 6, name: "Maire de cœur", short: "Maire de cœur", key: "la clé de la ville", withCommune: true,
    proof: "Un engagement confirmé par de nombreux membres.", slug: "maire-de-coeur" },
] as const;

/** Seuils du rôle gardien et du rôle propriétaire (miroir de keys_grade_level). */
export const GRADE_THRESHOLDS = {
  sitter: {
    2: { points: 50 },
    3: { points: 200, weeks: 4 },
    4: { points: 600, facts: 3 },
    5: { points: 1500, facts: 10 },
    6: { points: 3000, facts: 25, families: 3 },
  },
  owner: {
    2: { points: 50 },
    3: { points: 120, published: true },
    // Lot CLE11 (migration 0225) : gestes confirmés de toutes les familles, dont des gardes chez soi.
    4: { points: 250, facts: 3, ownerSits: 1 },
    5: { points: 500, facts: 6, ownerSits: 3, returning: true },
    6: { points: 1000, facts: 12, ownerSits: 6 },
  },
} as const;

export function gradeDef(level: number): GradeDef {
  const n = Math.min(6, Math.max(1, Math.round(level || 1)));
  return GRADES[n - 1];
}

/**
 * Commune du profil telle qu'elle se lit dans un titre : casse de titre,
 * arrondissement retiré (« LYON 4EME » devient « Lyon », la ville en grande ville).
 */
export function communeLabel(city: string | null | undefined): string | null {
  if (!city) return null;
  const trimmed = city.trim().replace(/\s+(\d{1,2})\s*(er|ere|e|eme|ème|è)?$/i, "").trim();
  if (!trimmed) return null;
  const small = new Set(["de", "du", "des", "la", "le", "les", "en", "sur", "sous", "lès", "lez", "et", "aux", "au"]);
  return trimmed
    .toLowerCase()
    .split(/(\s+|-)/)
    .map((part, i) => {
      if (/^(\s+|-)$/.test(part) || !part) return part;
      if (i > 0 && small.has(part)) return part;
      if (/^[ld]'/.test(part)) return part.slice(0, 2) + part.charAt(2).toUpperCase() + part.slice(3);
      return part.charAt(0).toUpperCase() + part.slice(1);
    })
    .join("");
}

/** « de Caluire », « d'Écully » : préposition devant le nom de commune. */
function ofCommune(commune: string): string {
  return /^[aeiouyàâäéèêëîïôöùûüh]/i.test(commune) ? `d'${commune}` : `de ${commune}`;
}

/** Titre complet du profil : « Pilier de Caluire » ; sans commune, « Pilier ». */
export function gradeTitle(level: number, city?: string | null): string {
  const def = gradeDef(level);
  if (!def.withCommune) return def.name;
  const commune = communeLabel(city);
  return commune ? `${def.name} ${ofCommune(commune)}` : def.name;
}

/** Titre court des listes : « Pilier », « Figure du quartier ». */
export function gradeShortTitle(level: number): string {
  return gradeDef(level).short;
}

export type EmblemSize = 48 | 96 | 320;

export function emblemSrc(level: number, size: EmblemSize = 96): string {
  const def = gradeDef(level);
  return `/cles/cle-${def.level}-${def.slug}-${size}.webp`;
}

/** Texte alternatif de l'emblème : « Grade : Visage connu, la clé à votre nom ». */
export function emblemAlt(level: number, city?: string | null): string {
  const def = gradeDef(level);
  return `Grade : ${gradeTitle(level, city)}, ${def.key}`;
}

/** Le grade est public à partir du niveau 2. */
export function isPublicLevel(level: number | null | undefined): level is GradeLevel {
  return typeof level === "number" && level >= 2 && level <= 6;
}

/** Détail du membre connecté, tel que le rend public.keys_my_grade(). */
export interface MyGrade {
  level: number;
  sitter_level: number;
  owner_level: number;
  points: number;
  facts: number;
  families: number;
  published: boolean;
  owner_sits: number;
  returning_sitter: boolean;
  /** Semaines de Paris avec au moins une ligne au registre (lot CLE2c). */
  active_weeks?: number;
  commune: string | null;
  show_grade: boolean;
}

export interface NextGrade {
  level: GradeLevel;
  /** Points qui restent à gagner pour le palier le plus proche. */
  pointsLeft: number;
  /** Plancher et plafond de la barre (seuil du grade actuel, seuil suivant). */
  from: number;
  to: number;
  /** Condition qui reste en plus des points, en une phrase, ou null. */
  extra: string | null;
}

const sitterFloor = (level: number): number =>
  level <= 1 ? 0 : GRADE_THRESHOLDS.sitter[level as 2 | 3 | 4 | 5 | 6].points;

/**
 * Palier suivant : le chemin du rôle qui demande le moins de points, parmi les
 * deux rôles, au-dessus du niveau affiché. Rien au niveau 6.
 */
export function nextGrade(g: MyGrade): NextGrade | null {
  const level = Math.max(1, Math.min(6, g.level || 1));
  if (level >= 6) return null;
  const target = (level + 1) as 2 | 3 | 4 | 5 | 6;
  const s = GRADE_THRESHOLDS.sitter[target] as { points: number; facts?: number; families?: number; weeks?: number };
  const o = GRADE_THRESHOLDS.owner[target] as { points: number; published?: boolean; facts?: number; ownerSits?: number; returning?: boolean };
  const weeks = g.active_weeks ?? 0;
  const sitterExtra = s.weeks && weeks < s.weeks
    ? `${s.weeks - weeks} semaine${s.weeks - weeks > 1 ? "s" : ""} active${s.weeks - weeks > 1 ? "s" : ""} de plus`
    : s.facts && g.facts < s.facts
    ? `${s.facts - g.facts} fait${s.facts - g.facts > 1 ? "s" : ""} confirmé${s.facts - g.facts > 1 ? "s" : ""} de plus`
    : s.families && g.families < s.families ? "des faits dans les trois familles : garde, entraide, sorties" : null;
  const ownerExtra = o.published && !g.published
    ? "une annonce publiée"
    : o.facts && g.facts < o.facts
    ? `${o.facts - g.facts} geste${o.facts - g.facts > 1 ? "s" : ""} confirmé${o.facts - g.facts > 1 ? "s" : ""} de plus`
    : o.ownerSits && g.owner_sits < o.ownerSits
      ? `${o.ownerSits - g.owner_sits} garde${o.ownerSits - g.owner_sits > 1 ? "s" : ""} avec avis de plus`
      : o.returning && !g.returning_sitter ? "un gardien qui revient garder chez vous" : null;
  const useOwner = g.published && o.points < s.points;
  const to = useOwner ? o.points : s.points;
  return {
    level: target,
    pointsLeft: Math.max(0, to - g.points),
    from: Math.min(sitterFloor(level), to),
    to,
    extra: useOwner ? ownerExtra : sitterExtra,
  };
}

/** Prochain geste proposé dans « Vos clés ». */
export interface NextGesture {
  text: string;
  points: number;
  href: string;
}

export function nextGesture(input: {
  grade: MyGrade;
  role: "owner" | "sitter";
  identityVerified: boolean;
  profileCompletion: number;
}): NextGesture {
  const { grade, role } = input;
  if (input.profileCompletion < 60) {
    return { text: "Complétez votre profil", points: 20, href: "/profile" };
  }
  if (!input.identityVerified) {
    return { text: "Faites vérifier votre identité", points: 30, href: "/profile?section=identite" };
  }
  if (role === "owner" && !grade.published) {
    return { text: "Publiez votre première annonce", points: 40, href: "/sits/create" };
  }
  if (role === "owner") {
    return { text: "Après une garde, laissez un avis à votre gardien", points: 10, href: "/mes-avis" };
  }
  return { text: "Répondez à un besoin d'entraide près de chez vous", points: 3, href: "/petites-missions" };
}

export const GRADES_PAGE_PATH = "/grades";
