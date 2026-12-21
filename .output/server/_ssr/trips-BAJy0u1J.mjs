//#region node_modules/.nitro/vite/services/ssr/assets/trips-BAJy0u1J.js
var TRIPS_OPTIONS = [
	{
		value: "own_vehicle",
		label: "J'ai mon véhicule"
	},
	{
		value: "license_only",
		label: "J'ai le permis, sans véhicule"
	},
	{
		value: "other_means",
		label: "Je me déplace autrement"
	}
];
var COLUMNS = {
	own_vehicle: {
		has_license: true,
		has_vehicle: true
	},
	license_only: {
		has_license: true,
		has_vehicle: false
	},
	other_means: {
		has_license: false,
		has_vehicle: false
	}
};
/** Colonnes écrites pour une réponse ; null efface la réponse. */
function tripsColumns(answer) {
	return answer ? COLUMNS[answer] : {
		has_license: null,
		has_vehicle: null
	};
}
/**
* Réponse lue depuis les colonnes existantes. Les combinaisons anciennes se
* rattachent à la réponse la plus proche :
*  - véhicule oui, permis inconnu (accueil /arrivee) : « J'ai mon véhicule » ;
*  - véhicule non, permis inconnu (ancien « Non » de /arrivee) : « Je me
*    déplace autrement », comme la phrase lue par le propriétaire ;
*  - permis oui, véhicule inconnu : aucune présélection.
*/
function tripsAnswerOf(c) {
	const license = c.has_license ?? null;
	const vehicle = c.has_vehicle ?? null;
	if (vehicle === true) return "own_vehicle";
	if (vehicle === false && license === true) return "license_only";
	if (vehicle === false) return "other_means";
	return null;
}
/** Une réponse sur le véhicule existe (oui ou non). */
function hasTripsAnswer(c) {
	return c.has_vehicle === true || c.has_vehicle === false;
}
//#endregion
export { tripsColumns as i, hasTripsAnswer as n, tripsAnswerOf as r, TRIPS_OPTIONS as t };
