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

import { identityCtaHref } from "@/lib/identityCta";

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
    proof: "Un premier geste confirmé par un autre membre.", slug: "visage-connu" },
  { level: 3, name: "Figure du quartier", short: "Figure du quartier", key: "le double des clés", withCommune: false,
    proof: "Une présence régulière et trois gestes confirmés.", slug: "figure-du-quartier" },
  { level: 4, name: "Pilier", short: "Pilier", key: "le trousseau", withCommune: true,
    proof: "Six gestes confirmés, dont deux gardes notées.", slug: "pilier" },
  { level: 5, name: "Légende", short: "Légende", key: "la clé d'honneur", withCommune: true,
    proof: "Une dizaine de gestes confirmés, et des membres qui reviennent.", slug: "legende" },
  { level: 6, name: "Maire de cœur", short: "Maire de cœur", key: "la clé de la ville", withCommune: true,
    proof: "Un engagement confirmé par de nombreux membres.", slug: "maire-de-coeur" },
] as const;

/**
 * Lot CLE11 (migration 0225) : une seule échelle, gardien comme propriétaire,
 * miroir de keys_grade_level. Chaque clé demande des points ET des gestes
 * confirmés par d'autres membres (garde notée, coup de main réalisé, sortie
 * tenue, balade publiée) ; gardes et familles s'ajoutent aux grades hauts.
 * gardes = gardes confirmées, chez soi ou ailleurs (keys_grade_stats.owner_sits).
 */
export interface GradeRule { points: number; facts: number; weeks?: number; gardes?: number; families?: number }
export const GRADE_LADDER: Record<2 | 3 | 4 | 5 | 6, GradeRule> = {
  2: { points: 50, facts: 1 },
  3: { points: 150, facts: 3, weeks: 4 },
  4: { points: 400, facts: 6, gardes: 2 },
  5: { points: 1000, facts: 12, gardes: 5, families: 2 },
  6: { points: 2000, facts: 25, gardes: 10, families: 3 },
};
/** Ancien nom, gardé pour les lecteurs existants : les deux rôles suivent la même échelle. */
export const GRADE_THRESHOLDS = { sitter: GRADE_LADDER, owner: GRADE_LADDER } as const;

export interface GradeCondition { key: "facts" | "weeks" | "gardes" | "families"; label: string; current: number; target: number; done: boolean }

/** Conditions d'une clé en plus des points, avec la valeur actuelle du membre. */
export function gradeConditions(g: Pick<MyGrade, "facts" | "families" | "owner_sits" | "active_weeks">, rule: GradeRule): GradeCondition[] {
  const out: GradeCondition[] = [];
  const add = (key: GradeCondition["key"], label: string, current: number, target?: number) => {
    if (target) out.push({ key, label, current, target, done: current >= target });
  };
  add("facts", "Gestes confirmés", g.facts ?? 0, rule.facts);
  add("weeks", "Semaines actives", g.active_weeks ?? 0, rule.weeks);
  add("gardes", "Dont gardes notées", g.owner_sits ?? 0, rule.gardes);
  add("families", "Familles de gestes (garde, entraide, sorties)", g.families ?? 0, rule.families);
  return out;
}

/** « + 6 gestes confirmés, dont 2 gardes » : les conditions d'une clé en une ligne. */
export function gradeRuleLine(rule: GradeRule): string {
  const facts = `${rule.facts} ${rule.facts > 1 ? "gestes confirmés" : "geste confirmé"}`;
  const parts = [facts];
  if (rule.weeks) parts.push(`sur ${rule.weeks} semaines actives`);
  if (rule.gardes) parts.push(`dont ${rule.gardes} ${rule.gardes > 1 ? "gardes" : "garde"}`);
  if (rule.families) parts.push(rule.families >= 3 ? "dans les 3 familles" : `dans ${rule.families} familles`);
  return `+ ${parts.join(", ")}`;
}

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

const ladderFloor = (level: number): number =>
  level <= 1 ? 0 : GRADE_LADDER[level as 2 | 3 | 4 | 5 | 6].points;

function conditionLeft(c: GradeCondition): string {
  const n = c.target - c.current;
  if (c.key === "facts") return `${n} geste${n > 1 ? "s" : ""} confirmé${n > 1 ? "s" : ""} de plus`;
  if (c.key === "weeks") return `${n} semaine${n > 1 ? "s" : ""} active${n > 1 ? "s" : ""} de plus`;
  if (c.key === "gardes") return `${n} garde${n > 1 ? "s" : ""} notée${n > 1 ? "s" : ""} de plus`;
  return c.target >= 3 ? "des gestes dans les trois familles : garde, entraide, sorties" : "des gestes dans une deuxième famille";
}

/**
 * Palier suivant sur l'échelle unique : points qui restent et première
 * condition qui manque. Rien au niveau 6.
 */
export function nextGrade(g: MyGrade): NextGrade | null {
  const level = Math.max(1, Math.min(6, g.level || 1));
  if (level >= 6) return null;
  const target = (level + 1) as 2 | 3 | 4 | 5 | 6;
  const rule = GRADE_LADDER[target];
  const missing = gradeConditions(g, rule).find((c) => !c.done);
  return {
    level: target,
    pointsLeft: Math.max(0, rule.points - g.points),
    from: Math.min(ladderFloor(level), rule.points),
    to: rule.points,
    extra: missing ? conditionLeft(missing) : null,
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
    return { text: "Faites vérifier votre identité", points: 30, href: identityCtaHref("rewards_center") };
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
