import { capitalizeFirstName, publicFirstName } from "@/lib/displayName";

interface PublicSitterProfilePresentationInput {
  firstName: string | null | undefined;
  city: string | null | undefined;
  trustSignals?: string[];
  /** Lot FP1 : un propriétaire seul se présente comme tel, dans l'onglet du navigateur et les partages. */
  role?: string | null;
}

const MAX_TITLE = 60;

/** Texte de partage d'un propriétaire : son foyer, jamais « garde vos animaux ». */
export function ownerProfileDescription(firstName: string, cityLabel: string | null | undefined): string {
  const place = cityLabel ? ` à ${cityLabel}` : "";
  return `${firstName} fait garder sa maison${place}. Découvrez son foyer, ses animaux et ses annonces sur Guardiens.`.slice(0, 160);
}

/**
 * Animaux d'un gardien dans une phrase : « chiens et chats ». La valeur
 * enregistrée « Tous » se dit « animaux » (« garde vos animaux »).
 */
export function animalsInSentence(labels: string[]): string {
  const clean = labels.map((l) => (l.trim() === "NAC" ? "NAC" : l.trim().toLowerCase())).filter(Boolean);
  if (clean.length === 0 || clean.some((l) => l === "tous")) return "animaux";
  if (clean.length === 1) return clean[0];
  return `${clean.slice(0, -1).join(", ")} et ${clean[clean.length - 1]}`;
}

/** Au-delà, le prénom ferait déborder le bouton peint sur un téléphone. */
const MAX_NAME_IN_BUTTON = 12;

export function ownerContactLabels(firstName: string): { visitor: string; member: string } {
  const short = firstName.length <= MAX_NAME_IN_BUTTON;
  return {
    visitor: short ? `S'inscrire pour écrire à ${firstName}` : "S'inscrire pour lui écrire",
    member: short ? `Proposer mes services à ${firstName}` : "Lui proposer mes services",
  };
}

export function buildPublicSitterProfilePresentation({
  firstName,
  city,
  trustSignals = [],
  role = null,
}: PublicSitterProfilePresentationInput) {
  const displayFirstName = capitalizeFirstName(publicFirstName(firstName));
  const isOwner = role === "owner";
  const baseTitle = isOwner
    ? `${displayFirstName} fait garder sa maison${city ? ` à ${city}` : ""}`
    : city
      ? `${displayFirstName}, gardien à ${city}`
      : `${displayFirstName}, gardien d'animaux`;
  const trustPart = trustSignals.length ? `, ${trustSignals.join(" · ")}` : "";
  const candidateTitle = `${baseTitle}${trustPart}`;

  return {
    firstName: displayFirstName,
    h1: isOwner ? baseTitle : city ? `${displayFirstName}, gardien à ${city}` : displayFirstName,
    pageTitle: candidateTitle.length <= MAX_TITLE ? candidateTitle : baseTitle,
  };
}
