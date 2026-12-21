import { t as capitalizeFirstName } from "./displayName-Cn8PBXP8.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/missionOfferConversation-DzXiQAqR.js
/**
* Lot ENT-MSG1 (30/11/2026) : un « Je peux » ouvre la conversation entre la
* personne qui répond et l'auteur du besoin, avec son message en premier
* (déclencheur trg_zz_open_mission_offer_conversation, migration 0195). Le
* choix y ajoute une ligne neutre, jamais un message au nom de l'auteur.
*
* Textes partagés par la fiche du besoin, la page de choix par email et le
* bandeau « Choisir » de la messagerie.
*/
var nameOr = (firstName, fallback) => capitalizeFirstName(firstName) || fallback;
/** Fiche du besoin, réponse en attente, vue de la personne qui a répondu. */
function pendingResponseText(authorFirstName) {
	return `${nameOr(authorFirstName, "La personne qui demande")} l'a reçu dans sa messagerie. Votre conversation est ouverte : vous pouvez lui écrire, et sa réponse y arrive.`;
}
/** Bouton de la fiche vers le fil de la réponse. */
function openConversationLabel(authorFirstName) {
	const author = capitalizeFirstName(authorFirstName);
	return author ? `Voir la conversation avec ${author}` : "Voir la conversation";
}
/** Bandeau « Choisir » dans le fil, vu par l'auteur du besoin. */
function chooseBannerText(helperFirstName, missionTitle) {
	const helper = nameOr(helperFirstName, "Cette personne");
	return `${helper} propose son aide pour « ${missionTitle} ». C'est ${helper} qui vous aide ?`;
}
/** Page du lien « Choisir » de l'email, une fois le choix enregistré. */
function chosenText(helperFirstName) {
	return `Votre besoin passe en cours. Votre conversation avec ${nameOr(helperFirstName, "cette personne")} vous attend dans la messagerie, avec sa proposition. Les autres personnes reçoivent un merci.`;
}
//#endregion
export { pendingResponseText as i, chosenText as n, openConversationLabel as r, chooseBannerText as t };
