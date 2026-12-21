//#region node_modules/.nitro/vite/services/ssr/assets/articleCategories-Dmp3yqUz.js
/**
* Lot A11 : liste unique des catégories d'articles (13 en base le 29/09),
* partagée par la liste et l'éditeur.
*/
var ARTICLE_CATEGORIES = {
	guide_local: "Guide local",
	thematique: "Thématique",
	guide_race: "Guide race",
	conseil_proprio: "Conseil propriétaire",
	guide_pratique: "Guide pratique",
	vie_locale: "Vie locale",
	conseil_gardien: "Conseil gardien",
	guide_ville: "Guide de ville",
	ville: "Ville",
	saisonnier: "Saisonnier",
	guide_central: "Guide central",
	temoignage: "Témoignage",
	actualite: "Actualité"
};
/**
* Statut de publication après une action de l'éditeur.
* « Sauvegarder » garde le statut courant : un article publié reste publié.
* Seul « Dépublier » repasse l'article en brouillon.
*/
function nextPublishedState(action, currentlyPublished) {
	if (action === "publish") return true;
	if (action === "unpublish") return false;
	return currentlyPublished;
}
//#endregion
export { nextPublishedState as n, ARTICLE_CATEGORIES as t };
