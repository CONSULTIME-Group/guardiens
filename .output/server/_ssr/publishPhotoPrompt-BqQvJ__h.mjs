//#region node_modules/.nitro/vite/services/ssr/assets/publishPhotoPrompt-BqQvJ__h.js
/**
* Recommandation de photos au moment de publier une annonce.
*
* Recommandation forte, jamais un blocage : le propriétaire peut toujours
* publier en l'état. Mesure du 13/09/2026 : sur 125 logements, 66 n'ont aucune
* photo, une obligation dure dépublierait la moitié des annonces en ligne.
*
* Les textes sont fixés au mot près, formulation affirmative, vouvoiement,
* aucune promesse de résultat (aucune mesure ne permet de l'écrire).
*/
/** En dessous de trois photos, la confirmation s'affiche. */
var PUBLISH_PHOTO_PROMPT_THRESHOLD = 3;
/**
* Lot PHOTO1 (08/11/2026), texte de Jérémie : les gardiens se projettent dans
* le logement, et le propriétaire reçoit des gardiens faits pour lui.
*/
var PUBLISH_PHOTO_PROMPT_BODY = "Les gardiens ont besoin de voir où ils vivront pendant la garde : c'est ce qui leur permet de se projeter et de savoir si l'endroit leur convient. C'est aussi important pour vous que pour eux : vous recevez des gardiens faits pour votre environnement.";
var PUBLISH_PHOTO_PROMPT_TIPS = "Trois photos suffisent : la maison vue de l'extérieur, la pièce de vie, la chambre du gardien. Prises en journée, nettes, pièces rangées.";
var PUBLISH_PHOTO_PROMPT_ADD_LABEL = "Ajouter des photos";
var PUBLISH_PHOTO_PROMPT_ANYWAY_LABEL = "Publier ainsi";
/** Chemin de l'étape photos du logement. */
var PUBLISH_PHOTO_PROMPT_HREF = "/owner-profile?section=housing";
/** Adresses des photos du logement (properties.photos), chaînes non vides. */
function propertyPhotoUrls(photos) {
	if (!Array.isArray(photos)) return [];
	return photos.filter((p) => typeof p === "string" && p.trim() !== "");
}
function countPropertyPhotos(photos) {
	return propertyPhotoUrls(photos).length;
}
/**
* Lot PHOTO3 (05/12/2026, conseil du 03/12, décision 2) : une annonce express
* qui porte déjà une photo se publie sans la fenêtre de recommandation.
* Relevé du 03/12 : fenêtre montrée à 4 membres qui publiaient au téléphone,
* 2 n'ont pas publié, dont un qui venait d'ajouter sa photo dans l'express.
*/
function expressHasPhoto(express, photoUrl) {
	return express && typeof photoUrl === "string" && photoUrl.trim() !== "";
}
function shouldPromptPublishPhotos(photoCount) {
	return photoCount < PUBLISH_PHOTO_PROMPT_THRESHOLD;
}
/** Titre de la confirmation : le nombre de photos, ou le logement à montrer. */
function publishPhotoPromptTitle(photoCount, gap) {
	if (gap === "no_home" && photoCount >= PUBLISH_PHOTO_PROMPT_THRESHOLD) return "Montrez où votre gardien va vivre";
	if (photoCount <= 0) return "Votre annonce part sans photo";
	if (photoCount === 1) return "Votre annonce part avec une seule photo";
	return "Votre annonce part avec deux photos";
}
/**
* Photos du logement après un ajout depuis le formulaire : l'adresse rejoint
* la fin de la liste, une seule fois (lot PUB2).
*/
function withUploadedPhoto(photos, url) {
	return [...(Array.isArray(photos) ? photos.filter((p) => typeof p === "string" && p.trim() !== "") : []).filter((p) => p !== url), url];
}
//#endregion
export { PUBLISH_PHOTO_PROMPT_TIPS as a, propertyPhotoUrls as c, withUploadedPhoto as d, PUBLISH_PHOTO_PROMPT_HREF as i, publishPhotoPromptTitle as l, PUBLISH_PHOTO_PROMPT_ANYWAY_LABEL as n, countPropertyPhotos as o, PUBLISH_PHOTO_PROMPT_BODY as r, expressHasPhoto as s, PUBLISH_PHOTO_PROMPT_ADD_LABEL as t, shouldPromptPublishPhotos as u };
