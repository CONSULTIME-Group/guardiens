/**
 * Lot SORT9 (13/11/2026) : « Que souhaitez-vous publier ? ».
 * Demande de Jérémie du 13/11 : le bouton « Publier » propose les trois types
 * (annonce de garde, coup de main, sortie) dans l'espace propriétaire comme dans
 * l'espace gardien. L'ordre suit l'espace : la garde en tête côté propriétaire,
 * le coup de main en tête côté gardien. Règles pures, sans image ni lecture.
 */
/*
 * Lot DEP-E2 (16/12/2026, audit claude/lots/audit-depot-entraide-sorties-chantiers-16-decembre-2026.md,
 * maquette « Publier : quatre choix » du canevas v12, « Ok go » de Jérémie) : le chantier rejoint les
 * choix, et la garde passe en tête dans les deux espaces (priorité produit : les gardes d'abord).
 * Le coup de main dit « Demander » seulement : une offre d'aide vit sur la carte d'entraide (DEP-E3).
 */
export type PublishKind = "garde" | "coup_de_main" | "sortie" | "chantier";

export interface PublishChoice {
  kind: PublishKind;
  to: string;
  eyebrow: string;
  title: string;
  text: string;
}

export const PUBLISH_PATH = "/publier";

export const PUBLISH_COPY = {
  title: "Que souhaitez-vous publier ?",
  intro: "Quatre façons de faire appel aux gens du coin. Guardiens est gratuit.",
  introThree: "Trois façons de faire appel aux gens du coin. Guardiens est gratuit.",
  footer: "La rencontre reste toujours facultative, avant comme après.",
} as const;

const CHOICES: Record<PublishKind, PublishChoice> = {
  garde: {
    kind: "garde",
    to: "/sits/create",
    eyebrow: "Vous partez",
    title: "Une annonce de garde",
    text: "Quelqu'un s'installe chez vous et veille sur la maison et les animaux.",
  },
  coup_de_main: {
    kind: "coup_de_main",
    to: "/petites-missions/creer",
    eyebrow: "Un service ponctuel",
    title: "Un coup de main",
    text: "Potager, courses, trajet, bricolage : une phrase suffit.",
  },
  sortie: {
    kind: "sortie",
    to: "/sorties/proposer",
    eyebrow: "À plusieurs",
    title: "Une sortie",
    text: "Belote, balade, sport, atelier : vous fixez le jour et le nombre de places.",
  },
  chantier: {
    kind: "chantier",
    to: "/projets/publier",
    eyebrow: "Vous accueillez",
    title: "Un chantier",
    text: "Une haie, un abri, un verger : des volontaires viennent le mener avec vous.",
  },
};

/** La garde en tête dans les deux espaces ; la sortie suit l'ouverture de la rubrique. */
export function publishChoices(_space: "owner" | "sitter", outingsOpen: boolean): PublishChoice[] {
  const order: PublishKind[] = ["garde", "coup_de_main", "sortie", "chantier"];
  return order.filter((k) => k !== "sortie" || outingsOpen).map((k) => CHOICES[k]);
}
