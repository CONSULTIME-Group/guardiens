/**
 * Lots DEP-E1, DEP-E2 et DEP-E3 (16/12/2026, audit
 * claude/lots/audit-depot-entraide-sorties-chantiers-16-decembre-2026.md, maquettes « v12 » du
 * canevas https://claude.ai/artifact/LGSuGz8vnMmcFQ4nk7guZo, « Ok go » de Jérémie).
 *
 * Relevé de 90 jours : 149 membres ont ouvert le formulaire de coup de main, 33 ont publié.
 * Les blocages vus à l'écran : la ville du profil n'est pas reprise, la durée est exigée sans le
 * dire, la description demande 60 caractères alors que l'étape 1 dit « Une phrase suffit », et
 * au téléphone une pastille de sujet ne remplit pas le champ.
 */
import { formatCityLabel } from "@/lib/cityLabel";

/** Description d'un besoin : deux lignes suffisent (60 caractères avant DEP-E1). */
export const NEED_DESC_MIN = 30;

/** Lieu repris du profil : une commune de France avec son code postal, sinon rien. */
export function placeFromProfile(
  profile: { city?: string | null; postal_code?: string | null; country?: string | null } | null | undefined,
): { city: string; postalCode: string } | null {
  if (!profile) return null;
  const country = (profile.country || "FR").toUpperCase();
  if (country !== "FR") return null;
  const postalCode = String(profile.postal_code || "").trim();
  const city = formatCityLabel(profile.city || "").trim();
  if (!city || !/^\d{5}$/.test(postalCode)) return null;
  return { city, postalCode };
}

/** Titre du bloc de portée de l'étape 3 : les personnes que la vague peut prévenir. */
export function needAudienceTitle(count: number): string {
  if (count <= 0) return "Votre besoin reste visible";
  return count === 1 ? "1 personne prête à aider" : `${count} personnes prêtes à aider`;
}

/* ── DEP-E2 : chantiers ── */

/** Le nom de la rubrique, partout : menu, page, formulaire. */
export const CHANTIERS_LABEL = "Chantiers";

/** Les quatre engagements cochés d'un seul geste ; l'assurance devient une information. */
export const PROJET_ENGAGEMENT_KEYS = ["destinataire", "non_commercial", "presence", "sans_argent"] as const;
export const PROJET_ENGAGEMENT_LINES = [
  "Le chantier a lieu chez vous ou sur un lieu dont vous êtes responsable, pour votre usage.",
  "Le lieu sert à vivre, à cultiver ou à partager, hors location et hors activité commerciale.",
  "Vous êtes présent pendant tout le chantier.",
  "Tout se fait sans argent, dans un sens comme dans l'autre.",
] as const;
export const PROJET_ENGAGEMENT_CHECK = "Je m'engage sur ces quatre points";
export const PROJET_INSURANCE_NOTE =
  "Votre assurance habitation couvre-t-elle les personnes qui viennent aider ? Un appel à votre assureur suffit à le savoir avant le jour J.";

/* ── DEP-E3 : proposer son aide ── */

/** « Proposer mon aide » ouvre la carte d'entraide ; l'en-tête dit d'où l'on vient. */
export const AIDE_SOURCE = "aide";
export const AIDE_CARD_EYEBROW = "Proposer mon aide";
export const AIDE_CARD_TITLE = "Ce que vous faites volontiers pour les autres";
export const AIDE_CARD_LEAD =
  "Votre carte s'affiche sur la page Entraide, et les besoins publiés près de chez vous vous arrivent par email. Vous choisissez ceux qui vous parlent.";
export const AIDE_HREF = `/ma-ligne?source=${AIDE_SOURCE}`;

export type ProjetDraftState = {
  title: string;
  description: string;
  nature: string;
  city: string;
  postalCode: string;
  months: string[];
  duration: string;
  places: string;
  transmis: string[];
  hebergement: string;
  engaged: boolean;
};

/**
 * Premier manque d'une étape du chantier : le bouton reste actif et y mène (règle de DEP2 et de
 * FIN2b, un bouton pâle se lisait comme cassé). Rien ne manque : null.
 */
export function projetFirstMissing(
  step: number,
  d: ProjetDraftState,
  mins: { title: number; description: number },
): { id: string; label: string; step: number } | null {
  const checks: Array<[number, boolean, string, string]> = [
    [1, d.title.trim().length < mins.title, "projet-title", "le nom du chantier"],
    [1, d.description.trim().length < mins.description, "projet-description", "le matin et le soir, ou quelques mots"],
    [1, !d.nature, "projet-field-nature", "le genre de chantier"],
    [1, !d.duration, "projet-field-duration", "la durée"],
    [2, !d.city.trim() || !d.postalCode.trim(), "projet-field-place", "la commune"],
    [2, d.months.length === 0, "projet-field-months", "le mois d'accueil"],
    [2, !(Number(d.places) >= 1), "projet-places", "le nombre de personnes"],
    [3, d.transmis.length === 0, "projet-field-transmis", "ce que vous transmettez"],
    [3, !d.hebergement, "projet-field-hebergement", "le couchage"],
    [4, !d.engaged, "projet-field-engagement", "votre engagement"],
  ];
  const hit = checks.find(([s, missing]) => s <= step && missing);
  return hit ? { id: hit[2], label: hit[3], step: hit[0] } : null;
}
