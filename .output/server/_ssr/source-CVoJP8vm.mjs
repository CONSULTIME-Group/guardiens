//#region node_modules/.nitro/vite/services/ssr/assets/source-CVoJP8vm.js
/**
* Règles par catégorie :
* - `min` : en dessous, on élargit le rayon ;
* - `max` : nombre de lieux retenus ;
* - `maxRadius` : au-delà, la catégorie n'a plus de sens pour une garde.
*/
var CATEGORY_RULES = {
	general_park: {
		min: 3,
		max: 4,
		maxRadius: 3e4
	},
	walk_trail: {
		min: 2,
		max: 4,
		maxRadius: 3e4
	},
	dog_park: {
		min: 1,
		max: 3,
		maxRadius: 15e3
	},
	vet: {
		min: 2,
		max: 4,
		maxRadius: 8e4
	},
	pet_shop: {
		min: 1,
		max: 3,
		maxRadius: 5e4
	},
	dog_friendly_cafe: {
		min: 1,
		max: 3,
		maxRadius: 15e3
	},
	dog_friendly_restaurant: {
		min: 1,
		max: 3,
		maxRadius: 15e3
	}
};
Object.keys(CATEGORY_RULES);
function haversineM(lat1, lon1, lat2, lon2) {
	const R = 6371e3;
	const dLat = (lat2 - lat1) * Math.PI / 180;
	const dLon = (lon2 - lon1) * Math.PI / 180;
	const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
	return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
var normName = (s) => (s ?? "").toString().trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
/** « 800 m », « 3,2 km », « 18 km ». */
function formatDistance(distanceM) {
	if (distanceM < 950) return `${Math.max(100, Math.round(distanceM / 100) * 100)} m`;
	const km = distanceM / 1e3;
	if (km < 10) return `${km.toFixed(1).replace(".", ",")} km`;
	return `${Math.round(km)} km`;
}
/** Nom du pays en français (« Canada », « Maroc »). */
function countryLabel(country) {
	try {
		return new Intl.DisplayNames(["fr"], { type: "region" }).of(country.toUpperCase()) ?? country.toUpperCase();
	} catch {
		return country.toUpperCase();
	}
}
/** Lien Google Maps vers le lieu, en mode itinéraire. Aucune clé, aucun coût. */
function directionsUrl(p) {
	if (p.latitude == null || p.longitude == null) return null;
	const base = "https://www.google.com/maps/dir/?api=1";
	if (p.google_place_id) return `${base}&destination=${encodeURIComponent([p.name, p.address].filter(Boolean).join(", "))}&destination_place_id=${encodeURIComponent(p.google_place_id)}`;
	return `${base}&destination=${p.latitude},${p.longitude}`;
}
/** Lien vers la fiche Google du lieu (avis et note), seulement si le rapprochement est fait. */
function googlePlaceUrl(p) {
	if (!p.google_place_id) return null;
	return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([p.name, p.address].filter(Boolean).join(", "))}&query_place_id=${encodeURIComponent(p.google_place_id)}`;
}
//#endregion
export { googlePlaceUrl as a, formatDistance as i, countryLabel as n, haversineM as o, directionsUrl as r, normName as s, CATEGORY_RULES as t };
