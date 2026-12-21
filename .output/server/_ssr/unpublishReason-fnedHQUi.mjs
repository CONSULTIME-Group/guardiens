//#region node_modules/.nitro/vite/services/ssr/assets/unpublishReason-fnedHQUi.js
/**
* Libellé unique du motif de dépublication d'une annonce de garde.
*
* La colonne sits.last_unpublished_reason contient soit l'un des codes
* ci-dessous, soit du texte libre saisi par le propriétaire (choix « autre »).
* Source unique, à réutiliser partout, ne pas dupliquer.
*/
var UNPUBLISH_REASON_LABELS = {
	found_offline: "vous aviez trouvé une solution hors plateforme",
	found_onplatform: "vous aviez trouvé un gardien via Guardiens",
	plans_changed: "vos dates ou vos plans avaient changé",
	no_relevant_apps: "vous n'aviez pas reçu de candidature adaptée",
	other: "autre raison"
};
/** Libellé neutre, pour l'admin, à la troisième personne. */
var UNPUBLISH_REASON_ADMIN_LABELS = {
	found_offline: "Solution trouvée hors plateforme",
	found_onplatform: "Gardien trouvé via Guardiens",
	plans_changed: "Dates ou plans changés",
	no_relevant_apps: "Aucune candidature adaptée",
	other: "Autre raison"
};
var MAX_FREE_TEXT = 120;
var quoteFreeText = (value) => {
	const clean = value.trim();
	return `« ${clean.length > MAX_FREE_TEXT ? `${clean.slice(0, MAX_FREE_TEXT)}…` : clean} »`;
};
/**
* Phrase adressée au propriétaire, à insérer après « Dépubliée le 25 août, ».
* Retourne null si aucun motif n'est enregistré.
*/
var unpublishReasonSentence = (reason) => {
	if (!reason) return null;
	return UNPUBLISH_REASON_LABELS[reason] ?? quoteFreeText(reason);
};
/** Libellé court pour l'admin et les exports. */
var unpublishReasonAdminLabel = (reason) => {
	if (!reason) return "";
	return UNPUBLISH_REASON_ADMIN_LABELS[reason] ?? quoteFreeText(reason);
};
//#endregion
export { unpublishReasonAdminLabel as n, unpublishReasonSentence as r, UNPUBLISH_REASON_ADMIN_LABELS as t };
