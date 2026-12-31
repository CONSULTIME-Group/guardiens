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
import { joinFr } from "@/lib/sitExpress";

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
    text: "Un gardien veille sur la maison et les animaux en votre absence.",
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

/*
 * Lot PUB-R2 (20/12/2026, audit du rond central, « ok go » de Jérémie) : le rond
 * du gardien mène ici. Base du 20/12 (30 jours) : depuis l'espace gardien, 6 clics
 * sur /publier, tous sur la garde ; les 3 venus de gardiens seuls ont abandonné le
 * formulaire sans publier. Pour un gardien seul (rôle sitter), la garde passe en
 * dernier et dit « Vous partez aussi ? » ; propriétaires et double rôle gardent
 * l'ordre de DEP-E2.
 */
export const SITTER_ONLY_GARDE_EYEBROW = "Vous partez aussi ?";

/** La garde en tête ; en dernier pour un gardien seul. La sortie suit l'ouverture de la rubrique. */
export function publishChoices(_space: "owner" | "sitter", outingsOpen: boolean, sitterOnly = false): PublishChoice[] {
  const order: PublishKind[] = sitterOnly
    ? ["coup_de_main", "sortie", "chantier", "garde"]
    : ["garde", "coup_de_main", "sortie", "chantier"];
  return order
    .filter((k) => k !== "sortie" || outingsOpen)
    .map((k) => (sitterOnly && k === "garde" ? { ...CHOICES.garde, eyebrow: SITTER_ONLY_GARDE_EYEBROW } : CHOICES[k]));
}

/** Lot TDB2 : cinq façons de publier, la balade rejoint les autres. Même ordre que publishChoices. */
export type PublishChoiceV2 = Omit<PublishChoice, "kind"> & { kind: PublishKind | "balade" };
const BALADE: PublishChoiceV2 = {
  kind: "balade",
  to: "/balades/partager",
  eyebrow: "Vous connaissez le chemin",
  title: "Une balade",
  text: "Votre chemin préféré rejoint le guide de votre ville.",
};
export function publishChoicesV2(outingsOpen: boolean, sitterOnly = false): PublishChoiceV2[] {
  return publishChoices("owner", outingsOpen, sitterOnly).flatMap((c): PublishChoiceV2[] => (c.kind === "chantier" ? [BALADE, c] : [c]));
}

/** Lot PUBL1 : chaque porte parle déjà de sa voix ; la garde appelle les animaux par leur nom quand le profil le connaît. */
export function publishVoice(kind: PublishChoiceV2["kind"], o: { pets: string[]; sitterOnly: boolean }): string {
  switch (kind) {
    case "garde":
      if (o.sitterOnly) return "Vous partez aussi ? Quelqu'un garde la maison pendant que vous gardez ailleurs.";
      if (o.pets.length === 0) return "Vous partez. La maison reste, et quelqu'un veille sur elle.";
      return `Vous partez. ${joinFr(o.pets.slice(0, 3))} ${o.pets.length > 1 ? "préfèrent" : "préfère"} rester.`;
    case "coup_de_main": return "À deux, un meuble se monte. Seul, il se négocie.";
    case "sortie": return "Vous avez l'idée. Il manque du monde autour.";
    case "balade": return "Votre chemin préféré, celui que l'on donne à ses amis.";
    case "chantier": return "Une journée, dix bras de plus, une grande tablée.";
  }
}
export const PUBLISH_EXAMPLES = ["Faire garder mon chien chez quelqu'un", "J'ai besoin d'une ponceuse", "Jouer à la belote"] as const;

/** Lot PUB-R2 : l'interrupteur de disponibilité en tête de /publier, côté gardien. */
export const AVAILABILITY_COPY = {
  eyebrow: "Votre profil de gardien",
  title: "Je suis disponible",
  on: "Les propriétaires du coin peuvent vous inviter sur leurs gardes.",
  off: "Activez-le : les propriétaires du coin pourront vous inviter sur leurs gardes.",
  others: "Ou faire appel aux gens du coin",
  error: "Impossible de mettre à jour votre disponibilité.",
} as const;
