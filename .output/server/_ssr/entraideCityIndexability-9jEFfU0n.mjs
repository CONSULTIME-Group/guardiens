//#region node_modules/.nitro/vite/services/ssr/assets/entraideCityIndexability-9jEFfU0n.js
var ENTRAIDE_ACTIVITY_VIEW = "public_entraide_need_activity";
/** Centres des 14 pages villes d'entraide, ordre de src/data/missionsCityContent.ts. */
var ENTRAIDE_CITY_CENTERS = [
	{
		slug: "lyon",
		name: "Lyon",
		lat: 45.764,
		lng: 4.8357
	},
	{
		slug: "marseille",
		name: "Marseille",
		lat: 43.2965,
		lng: 5.3698
	},
	{
		slug: "strasbourg",
		name: "Strasbourg",
		lat: 48.5734,
		lng: 7.7521
	},
	{
		slug: "paris",
		name: "Paris",
		lat: 48.8566,
		lng: 2.3522
	},
	{
		slug: "toulouse",
		name: "Toulouse",
		lat: 43.6047,
		lng: 1.4442
	},
	{
		slug: "lille",
		name: "Lille",
		lat: 50.6292,
		lng: 3.0573
	},
	{
		slug: "annecy",
		name: "Annecy",
		lat: 45.8992,
		lng: 6.1294
	},
	{
		slug: "nice",
		name: "Nice",
		lat: 43.7102,
		lng: 7.262
	},
	{
		slug: "nantes",
		name: "Nantes",
		lat: 47.2184,
		lng: -1.5536
	},
	{
		slug: "saint-etienne",
		name: "Saint-Étienne",
		lat: 45.4397,
		lng: 4.3872
	},
	{
		slug: "rennes",
		name: "Rennes",
		lat: 48.1173,
		lng: -1.6778
	},
	{
		slug: "montpellier",
		name: "Montpellier",
		lat: 43.6108,
		lng: 3.8767
	},
	{
		slug: "grenoble",
		name: "Grenoble",
		lat: 45.1885,
		lng: 5.7245
	},
	{
		slug: "bordeaux",
		name: "Bordeaux",
		lat: 44.8378,
		lng: -.5792
	}
];
var CITY_BY_SLUG = new Map(ENTRAIDE_CITY_CENTERS.map((c) => [c.slug, c]));
function entraideCityBySlug(slug) {
	return CITY_BY_SLUG.get(slug) || null;
}
function haversineKm(lat1, lng1, lat2, lng2) {
	const toRad = (d) => d * Math.PI / 180;
	const dLat = toRad(lat2 - lat1);
	const dLng = toRad(lng2 - lng1);
	const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
	return 12742 * Math.asin(Math.sqrt(a));
}
var finite = (v) => v === null || v === void 0 || v === "" ? null : Number.isFinite(Number(v)) ? Number(v) : null;
/** Ville d'entraide la plus proche dont le rayon contient le point, sinon null. */
function entraideCityForPoint(latitude, longitude) {
	const lat = finite(latitude);
	const lng = finite(longitude);
	if (lat === null || lng === null) return null;
	let best = null;
	let bestKm = Infinity;
	for (const c of ENTRAIDE_CITY_CENTERS) {
		const km = haversineKm(c.lat, c.lng, lat, lng);
		if (km <= 30 && km < bestKm) {
			best = c;
			bestKm = km;
		}
	}
	return best;
}
/**
* Une ligne d'activité compte si elle date de moins de 90 jours.
* Date lue dans created_on (vue publique) ou created_at.
*/
function isRecentNeedRow(row, now = /* @__PURE__ */ new Date()) {
	const raw = row ? row.created_on ?? row.created_at : null;
	if (!raw) return false;
	const created = new Date(raw);
	if (Number.isNaN(created.getTime())) return false;
	const limit = /* @__PURE__ */ new Date(now.getTime() - 7776e6);
	limit.setUTCHours(0, 0, 0, 0);
	return created.getTime() >= limit.getTime();
}
/**
* Ensemble des slugs de villes dont le rayon contient au moins un besoin
* déposé au cours des 90 derniers jours.
* @param {Array<{ latitude?: number | string | null, longitude?: number | string | null, created_on?: string | null, created_at?: string | null }>} rows
* @returns {Set<string>}
*/
function entraideCitiesWithRecentNeed(rows, now = /* @__PURE__ */ new Date()) {
	const out = /* @__PURE__ */ new Set();
	for (const row of rows || []) {
		if (!isRecentNeedRow(row, now)) continue;
		const lat = finite(row.latitude);
		const lng = finite(row.longitude);
		if (lat === null || lng === null) continue;
		for (const c of ENTRAIDE_CITY_CENTERS) if (haversineKm(c.lat, c.lng, lat, lng) <= 30) out.add(c.slug);
	}
	return out;
}
/** Une page ville est indexable si au moins un besoin récent tombe dans son rayon. */
function isEntraideCityIndexable(slug, rows, now = /* @__PURE__ */ new Date()) {
	if (!CITY_BY_SLUG.has(slug)) return false;
	return entraideCitiesWithRecentNeed(rows, now).has(slug);
}
/** Slug de page ville /house-sitting/<slug> dérivé d'un nom de ville. */
function houseSittingSlugFromCity(city) {
	if (typeof city !== "string") return null;
	const slug = city.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe").replace(/æ/g, "ae").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
	return slug.length > 0 ? slug : null;
}
//#endregion
export { isEntraideCityIndexable as a, houseSittingSlugFromCity as i, entraideCityBySlug as n, entraideCityForPoint as r, ENTRAIDE_ACTIVITY_VIEW as t };
