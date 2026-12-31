/**
 * Lot CAND2 : texte d'ouverture de la fenêtre de candidature.
 *
 * Avant ce lot, le texte prérempli laissait une ligne vide au milieu, à la
 * place de la présentation du gardien. 22 candidatures sur 86 (26 %) sont
 * parties avec ce gabarit du 10/11 au 10/12/2026, dont 21 sans un mot ajouté :
 * le propriétaire recevait un trou. Le texte est désormais complet : il ne
 * reprend que des faits déclarés (prénom du propriétaire, animaux, commune
 * de l'annonce, commune du gardien, gardes réalisées, dates), jamais de
 * ligne vide, et le prénom passe par la règle d'affichage du site.
 */
import { publicFirstName } from "@/lib/displayName";
import { formatFirstName } from "@/lib/formatFirstName";
import { formatCityLabel } from "@/lib/cityLabel";
import { cityAt } from "@/lib/cityGrammar";

export interface ApplicationOpeningInput {
  ownerFirstName?: string | null;
  petNames?: string[];
  city?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  /** Commune du profil du gardien, lue à l'ouverture de la fenêtre. */
  sitterCity?: string | null;
  /** profiles.completed_sits_count du gardien. */
  completedSits?: number | null;
}

/** Ligne de présentation du gardien, faite de ses seuls faits déclarés. */
export function sitterIntroLine(sitterCity?: string | null, completedSits?: number | null): string {
  const place = formatCityLabel(sitterCity);
  const count = typeof completedSits === "number" && completedSits > 0 ? Math.floor(completedSits) : 0;
  const sits = count > 0 ? `j'ai déjà réalisé ${count} ${count > 1 ? "gardes" : "garde"} avec Guardiens` : "";
  if (place && sits) return `J'habite ${cityAt(place)} et ${sits}.`;
  if (place) return `J'habite ${cityAt(place)}.`;
  if (sits) return `${sits.charAt(0).toUpperCase()}${sits.slice(1)}.`;
  return "";
}

export function applicationOpening(input: ApplicationOpeningInput): string {
  const owner = formatFirstName(publicFirstName(input.ownerFirstName));
  const pets = (input.petNames ?? []).map((n) => n.trim()).filter(Boolean);
  const animals = pets.length > 0 ? pets.join(", ") : "vos animaux";
  const place = formatCityLabel(input.city);
  const lines = [
    owner ? `Bonjour ${owner},` : "Bonjour,",
    `Votre annonce pour ${animals}${place ? ` ${cityAt(place)}` : ""} m'intéresse beaucoup.`,
    sitterIntroLine(input.sitterCity, input.completedSits),
    input.startDate && input.endDate ? `Je serais disponible du ${input.startDate} au ${input.endDate}.` : "",
  ];
  return lines.filter(Boolean).join("\n\n");
}

/**
 * Gabarit d'avant CAND2 : une présentation laissée vide entre deux lignes
 * (trois sauts de ligne ou plus). Sert à la mesure et au verrou.
 */
export function hasBlankGap(text: string): boolean {
  return /\n[ \t]*\n[ \t]*\n/.test(text);
}

/** Brouillon d'Alma gardé pour l'annonce, le temps de la session. */
const ALMA_LETTER_KEY = (sitId: string) => `guardiens_alma_letter:${sitId}`;

export function readStoredAlmaLetter(sitId: string): string | null {
  try {
    const value = sessionStorage.getItem(ALMA_LETTER_KEY(sitId));
    return value && value.trim() ? value : null;
  } catch {
    return null;
  }
}

export function storeAlmaLetter(sitId: string, draft: string): void {
  try {
    sessionStorage.setItem(ALMA_LETTER_KEY(sitId), draft);
  } catch {
    /* stockage indisponible : la mesure reste celle de la fenêtre */
  }
}

export function clearStoredAlmaLetter(sitId: string): void {
  try {
    sessionStorage.removeItem(ALMA_LETTER_KEY(sitId));
  } catch {
    /* rien */
  }
}

/**
 * Lot POST1 : le mot écrit par le gardien, gardé pour l'annonce le temps de la session. Avant,
 * quitter l'annonce en cours d'écriture l'effaçait.
 */
const WRITTEN_KEY = (sitId: string) => `guardiens_application_draft:${sitId}`;

export function readWrittenDraft(sitId: string): string | null {
  try {
    const value = sessionStorage.getItem(WRITTEN_KEY(sitId));
    return value && value.trim() ? value : null;
  } catch {
    return null;
  }
}

export function storeWrittenDraft(sitId: string, text: string): void {
  try {
    if (text.trim()) sessionStorage.setItem(WRITTEN_KEY(sitId), text);
    else sessionStorage.removeItem(WRITTEN_KEY(sitId));
  } catch {
    /* stockage indisponible : le mot reste dans la fenêtre */
  }
}
