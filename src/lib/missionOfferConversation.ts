/**
 * Lot ENT-MSG1 (30/11/2026) : un « Je peux » ouvre la conversation entre la
 * personne qui répond et l'auteur du besoin, avec son message en premier
 * (déclencheur trg_zz_open_mission_offer_conversation, migration 0195). Le
 * choix y ajoute une ligne neutre, jamais un message au nom de l'auteur.
 *
 * Textes partagés par la fiche du besoin, la page de choix par email et le
 * bandeau « Choisir » de la messagerie.
 */
import { capitalizeFirstName } from "@/lib/displayName";

const nameOr = (firstName: string | null | undefined, fallback: string) =>
  capitalizeFirstName(firstName) || fallback;

/** Fiche du besoin, réponse en attente, vue de la personne qui a répondu. */
export function pendingResponseText(authorFirstName: string | null | undefined): string {
  const author = nameOr(authorFirstName, "La personne qui demande");
  return `${author} l'a reçu dans sa messagerie. Votre conversation est ouverte : vous pouvez lui écrire, et sa réponse y arrive.`;
}

/** Bouton de la fiche vers le fil de la réponse. */
export function openConversationLabel(authorFirstName: string | null | undefined): string {
  const author = capitalizeFirstName(authorFirstName);
  return author ? `Voir la conversation avec ${author}` : "Voir la conversation";
}

/** Bandeau « Choisir » dans le fil, vu par l'auteur du besoin. */
export function chooseBannerText(helperFirstName: string | null | undefined, missionTitle: string): string {
  const helper = nameOr(helperFirstName, "Cette personne");
  return `${helper} propose son aide pour « ${missionTitle} ». C'est ${helper} qui vous aide ?`;
}

/** Page du lien « Choisir » de l'email, une fois le choix enregistré. */
export function chosenText(helperFirstName: string | null | undefined): string {
  const helper = nameOr(helperFirstName, "cette personne");
  return `Votre besoin passe en cours. Votre conversation avec ${helper} vous attend dans la messagerie, avec sa proposition. Les autres personnes reçoivent un merci.`;
}
