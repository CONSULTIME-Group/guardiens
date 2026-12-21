//#region node_modules/.nitro/vite/services/ssr/assets/alertRadius-BHzrjwnf.js
/**
* Single source of truth for valid alert radii (km).
* Must match the validation in the SQL RPC `create_alert_from_search`
* (see migrations) which raises INVALID_RADIUS for any other value.
*/
var ALLOWED_ALERT_RADII = [
	5,
	15,
	30,
	50,
	100
];
/**
* Snap an arbitrary radius (km) to the nearest allowed value.
* In case of a tie, the smaller allowed value is returned (predictable).
*/
function snapToAllowedRadius(r) {
	if (!Number.isFinite(r)) return 15;
	return ALLOWED_ALERT_RADII.reduce((prev, curr) => Math.abs(curr - r) < Math.abs(prev - r) ? curr : prev);
}
function alertRadiusOptions(alertTypes) {
	return alertTypes.includes("missions") && !alertTypes.includes("gardes") ? ALLOWED_ALERT_RADII.filter((r) => r <= 30) : ALLOWED_ALERT_RADII;
}
/** Rayon gardé dans les options proposées (une alerte « Entraide » seule redescend à 30 km). */
function clampAlertRadius(radiusKm, alertTypes) {
	const options = alertRadiusOptions(alertTypes);
	return options.includes(radiusKm) ? radiusKm : Math.min(radiusKm, options[options.length - 1]);
}
/** La phrase entraide s'affiche quand l'alerte couvre l'entraide au-delà de 30 km. */
function showMutualAidRadiusLine(alertTypes, zoneType, radiusKm) {
	if (!alertTypes.includes("missions")) return false;
	return !(zoneType === "rayon" && typeof radiusKm === "number" && radiusKm <= 30);
}
function proposedAlertRadius(declaredKm) {
	if (typeof declaredKm !== "number" || !Number.isFinite(declaredKm) || declaredKm <= 0) return 100;
	if (declaredKm <= 30) return 30;
	if (declaredKm <= 50) return 50;
	return 100;
}
function searchAlertRadius(searchRadiusKm) {
	if (typeof searchRadiusKm !== "number" || !Number.isFinite(searchRadiusKm)) return 100;
	const snapped = snapToAllowedRadius(Math.max(30, searchRadiusKm));
	return snapped < 30 ? 30 : snapped;
}
//#endregion
export { searchAlertRadius as a, proposedAlertRadius as i, alertRadiusOptions as n, showMutualAidRadiusLine as o, clampAlertRadius as r, snapToAllowedRadius as s, ALLOWED_ALERT_RADII as t };
