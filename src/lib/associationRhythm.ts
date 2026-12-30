/**
 * Lot ASSO-5a (30/12/2026) : ranger les associations selon le temps que l'on a.
 *
 * Le rythme, la phrase courte, les missions et le secteur se renseignent sur chaque besoin
 * (`needs_details[]`, colonne jsonb déjà servie par public_animal_associations). Rien n'est
 * deviné : une association dont le rythme est inconnu rejoint « À voir avec elles ».
 */
import { normalizeJsonArray, type AssociationNeedDetail, type PublicAssociation } from "@/components/associations/types";

/** Rythmes à cocher dans l'administration. Les trois premiers reprennent les mots du profil. */
export const ASSOCIATION_RHYTHMS = [
  { key: "ponctuel", label: "De temps en temps" },
  { key: "mensuel", label: "Une fois par mois" },
  { key: "hebdomadaire", label: "Chaque semaine" },
  { key: "sejour", label: "Plusieurs jours de suite" },
] as const;

const GROUPS = [
  ...ASSOCIATION_RHYTHMS,
  { key: "sorties", label: "Le temps d'une sortie" },
  { key: "chez_vous", label: "Chez vous, avec un animal" },
  { key: "a_voir", label: "À voir avec elles" },
  { key: "dons", label: "Par un don" },
] as const;

export type AssociationGroupKey = (typeof GROUPS)[number]["key"];

type Input = Pick<PublicAssociation, "needs" | "needs_details" | "departement_code">;

/** Un don ou du matériel ne demande pas de temps. */
const GIVES_TIME = (need: string | null | undefined) => need === "benevoles" || need === "participants" || need === "familles_accueil";

export const associationNeeds = (a: Pick<PublicAssociation, "needs_details">): AssociationNeedDetail[] =>
  normalizeJsonArray<AssociationNeedDetail>(a.needs_details);

/** Vrai quand l'association accueille du temps, faux quand elle vit de dons. */
export const welcomesTime = (a: Pick<PublicAssociation, "needs">): boolean => (a.needs ?? []).some(GIVES_TIME);

/** Le besoin mis en avant : le premier qui demande du temps, sinon le premier renseigné. */
export const mainNeed = (a: Pick<PublicAssociation, "needs_details">): AssociationNeedDetail | null => {
  const needs = associationNeeds(a).filter((n) => n.need);
  return needs.find((n) => GIVES_TIME(n.need)) ?? needs[0] ?? null;
};

export const associationGroup = (a: Pick<PublicAssociation, "needs" | "needs_details">): AssociationGroupKey => {
  if (!welcomesTime(a)) return "dons";
  const rhythm = associationNeeds(a).find((n) => ASSOCIATION_RHYTHMS.some((r) => r.key === n.rhythm))?.rhythm;
  if (rhythm) return rhythm as AssociationGroupKey;
  if (a.needs.includes("familles_accueil")) return "chez_vous";
  if (!a.needs.includes("benevoles")) return "sorties";
  return "a_voir";
};

/** Groupes non vides, dans l'ordre du temps demandé. L'ordre reçu est gardé dans chaque groupe. */
export function groupByRhythm<T extends Pick<PublicAssociation, "needs" | "needs_details">>(list: readonly T[]) {
  return GROUPS.map((g) => ({ key: g.key, label: g.label, items: list.filter((a) => associationGroup(a) === g.key) }))
    .filter((g) => g.items.length > 0);
}

/** Vrai pour une association du département, ou qui y accueille aussi (antenne, secteur annoncé). */
export const coversDepartment = (a: Input, code: string): boolean =>
  a.departement_code === code || associationNeeds(a).some((n) => Array.isArray(n.areas) && n.areas.includes(code));

export const isNationwide = (a: Pick<PublicAssociation, "needs_details">): boolean =>
  associationNeeds(a).some((n) => n.nationwide === true);

/** La phrase de la liste : ce que l'on y fait, sinon la présentation courte. */
export const associationLine = (a: Pick<PublicAssociation, "needs_details" | "tagline" | "description">): string =>
  mainNeed(a)?.summary?.trim() || a.tagline?.trim() || a.description;
