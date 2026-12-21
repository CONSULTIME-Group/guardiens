import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { r as getDeptCode } from "./departments-DVbRxmXx.mjs";
import { i as getRegionCode } from "./regions-BuYAf9np.mjs";
import { r as haversineDistance } from "./geocode--nw7k58q.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/sitterSearch-C_fFQSGt.js
/**
* Recherche de gardiens (/recherche-gardiens), logique pure et lecture du vivier.
*
* Lot 1 international (10/10/2026) : le vivier est lu en entier par la RPC
* search_sitter_pool, pays filtré côté serveur AVANT toute pagination, pages
* de 1 000 lignes (plafond serveur), plus de tranche de 500 profils triés par
* identifiant. La population est celle des vues publiques (compte actif,
* prénom renseigné, sans seuil de complétion depuis le 10/10/2026) : la même
* que les compteurs par pays.
* Coordonnées toujours approximées (2 décimales), jamais précises.
*/
var SITTER_POOL_PAGE = 1e3;
var MAX_PAGES = 20;
/** Vivier complet (pays donné, ou tous pays si null), paginé sans perte. */
async function fetchSitterSearchPool(country) {
	const readPage = (page) => {
		const from = page * SITTER_POOL_PAGE;
		return supabase.rpc("search_sitter_pool", { p_country: country }).order("user_id", { ascending: true }).range(from, from + SITTER_POOL_PAGE - 1);
	};
	const rows = [];
	for (let page = 0; page < MAX_PAGES; page += 2) {
		const pages = await Promise.all([readPage(page), readPage(page + 1)]);
		for (const { error } of pages) if (error) throw error;
		let short = false;
		for (const { data } of pages) {
			const batch = data ?? [];
			rows.push(...batch);
			if (batch.length < 1e3) short = true;
		}
		if (short) return rows;
	}
	console.warn(`[sitter-search] ${MAX_PAGES} pages lues, vivier tronqué.`);
	return rows;
}
/**
* « Peuvent venir ici » : résidents du pays de destination OU gardiens dont
* une zone déclarée couvre la destination (jetons destinationTokens).
*/
async function fetchSitterMobilePool(tokens, country) {
	const rows = [];
	for (let page = 0; page < MAX_PAGES; page++) {
		const from = page * SITTER_POOL_PAGE;
		const { data, error } = await supabase.rpc("search_sitter_pool_mobile", {
			p_country: country,
			p_tokens: tokens
		}).order("user_id", { ascending: true }).range(from, from + SITTER_POOL_PAGE - 1);
		if (error) throw error;
		const batch = data ?? [];
		rows.push(...batch);
		if (batch.length < 1e3) return rows;
	}
	return rows;
}
async function fetchSitterCountryCounts() {
	const { data, error } = await supabase.rpc("search_sitter_country_counts");
	if (error) throw error;
	return (data ?? []).filter((r) => r.country).map((r) => ({
		code: r.country,
		count: r.sitters
	}));
}
/** Transforme une ligne du vivier dans la forme attendue par les cartes. */
function poolRowToSitter(r) {
	return {
		id: r.user_id,
		user_id: r.user_id,
		country: r.country,
		animal_types: r.animal_types,
		has_vehicle: r.has_vehicle,
		is_available: r.is_available,
		reply_median_minutes: r.reply_median_minutes,
		sitter_type: r.sitter_type,
		travels_with_children: r.travels_with_children,
		travels_with_own_animals: r.travels_with_own_animals,
		travel_zones: r.travel_zones ?? null,
		geographic_radius: r.geographic_radius ?? null,
		_card: {
			competences: r.competences,
			special_animal_skills: r.special_animal_skills,
			interests: r.interests,
			experience_years: r.experience_years
		},
		profile: {
			id: r.user_id,
			first_name: r.first_name,
			avatar_url: r.avatar_url,
			city: r.city,
			postal_code: r.postal_code,
			profile_completion: r.profile_completion,
			identity_verified: r.identity_verified,
			completed_sits_count: r.completed_sits_count,
			bio: r.bio,
			last_seen_at: r.last_seen_at,
			latitude_approx: r.latitude_approx,
			longitude_approx: r.longitude_approx
		}
	};
}
/** Distance arrondie au km depuis le centre, coordonnées approximées. */
function distanceFrom(center, lat, lng) {
	if (!center || typeof lat !== "number" || typeof lng !== "number") return null;
	return Math.round(haversineDistance(center.lat, center.lng, lat, lng));
}
var isFr = (s) => (s.country ?? null) === "FR";
/**
* Appartenance aux zones. Département et région ne valent que pour un gardien
* établi en France : un code postal étranger (13000 à Rio) ne doit jamais
* tomber dans les Bouches-du-Rhône. Le repli département du rayon (gardien
* sans coordonnées) suit la même règle.
*/
function inRadius(s, ctx) {
	if (s._dist != null) return s._dist <= ctx.radiusKm;
	if (!ctx.refDept || !isFr(s)) return false;
	const cp = s.profile?.postal_code;
	return cp ? getDeptCode(cp) === ctx.refDept : false;
}
function inDept(s, refDept) {
	if (!refDept || !isFr(s)) return false;
	const cp = s.profile?.postal_code;
	return cp ? getDeptCode(cp) === refDept : false;
}
function inRegion(s, refRegion) {
	if (!refRegion || !isFr(s)) return false;
	const cp = s.profile?.postal_code;
	return cp ? getRegionCode(getDeptCode(cp)) === refRegion : false;
}
/** Le vivier est déjà restreint au pays par le serveur : « pays » = tout. */
function applyZone(items, ctx) {
	const refRegion = getRegionCode(ctx.refDept);
	if (ctx.zoneMode === "radius") return ctx.center ? items.filter((s) => inRadius(s, ctx)) : items;
	if (ctx.zoneMode === "dept") return items.filter((s) => inDept(s, ctx.refDept));
	if (ctx.zoneMode === "region") return items.filter((s) => inRegion(s, refRegion));
	return items;
}
function zoneCounts(items, ctx) {
	const refRegion = getRegionCode(ctx.refDept);
	return {
		radius: ctx.center ? items.filter((s) => inRadius(s, ctx)).length : 0,
		dept: items.filter((s) => inDept(s, ctx.refDept)).length,
		region: items.filter((s) => inRegion(s, refRegion)).length,
		country: items.length
	};
}
function fromGeoApiGouv(rows) {
	return (rows ?? []).map((r) => ({
		name: r.nom,
		detail: r.codesPostaux?.[0] ?? null,
		country: "FR",
		postalCode: r.codesPostaux?.[0] ?? null,
		lat: r.centre?.coordinates?.[1] ?? null,
		lng: r.centre?.coordinates?.[0] ?? null
	}));
}
var PHOTON_PLACE_VALUES = /* @__PURE__ */ new Set([
	"city",
	"town",
	"village",
	"municipality",
	"hamlet",
	"suburb",
	"borough",
	"locality"
]);
/** Résultats Photon (OpenStreetMap), filtrés sur le pays demandé si fourni. */
function fromPhoton(json, country) {
	const out = [];
	const seen = /* @__PURE__ */ new Set();
	for (const f of json?.features ?? []) {
		const p = f?.properties ?? {};
		const cc = String(p.countrycode ?? "").toUpperCase();
		if (!cc || !p.name) continue;
		if (country && cc !== country) continue;
		if (p.osm_key && p.osm_key !== "place" && p.osm_key !== "boundary") continue;
		if (p.osm_value && p.osm_key === "place" && !PHOTON_PLACE_VALUES.has(p.osm_value)) continue;
		const key = `${p.name}|${p.state ?? ""}|${cc}`;
		if (seen.has(key)) continue;
		seen.add(key);
		const [lng, lat] = f?.geometry?.coordinates ?? [];
		out.push({
			name: p.name,
			detail: [p.state, p.country].filter(Boolean).join(", ") || null,
			country: cc,
			postalCode: null,
			lat: typeof lat === "number" ? lat : null,
			lng: typeof lng === "number" ? lng : null
		});
	}
	return out;
}
/**
* Sources de suggestions selon le pays : France = geo.api.gouv.fr seul,
* autre pays = Photon restreint à ce pays, tous pays = les deux, chaque
* entrée portant son pays.
*/
function suggestionSources(country) {
	if (country === "FR") return {
		gouv: true,
		photon: false
	};
	if (country) return {
		gouv: false,
		photon: true
	};
	return {
		gouv: true,
		photon: true
	};
}
/**
* Changement de pays : une ville d'un autre pays est retirée (fin de
* « Lyon + Canada »), département et région n'existent qu'en France.
* « Tous les pays » (null) lève réellement la restriction de pays.
*/
function changeCountry(state, next) {
	const keepCity = !!state.city && (next === null || state.cityCountry === next);
	const city = keepCity ? state.city : "";
	let zoneMode = state.zoneMode;
	if ((zoneMode === "dept" || zoneMode === "region") && next !== "FR") zoneMode = city ? "radius" : "country";
	if (zoneMode === "radius" && !city) zoneMode = "country";
	if (!keepCity && zoneMode !== "country") zoneMode = "country";
	return {
		country: next,
		zoneMode,
		city,
		cityCountry: keepCity ? state.cityCountry : null,
		cityPostalCode: keepCity ? state.cityPostalCode : null
	};
}
/** Sélection d'une ville : le pays de recherche suit celui de la ville, sauf en « tous pays ». */
function selectPlace(state, s) {
	return {
		country: state.country === null ? null : s.country,
		zoneMode: state.zoneMode === "country" || s.country !== "FR" && state.zoneMode !== "radius" ? "radius" : state.zoneMode,
		city: s.name,
		cityCountry: s.country,
		cityPostalCode: s.postalCode
	};
}
var FR_METRO = {
	minLat: 41,
	maxLat: 51.5,
	minLng: -5.5,
	maxLng: 10
};
var inMetro = (lat, lng) => lat >= FR_METRO.minLat && lat <= FR_METRO.maxLat && lng >= FR_METRO.minLng && lng <= FR_METRO.maxLng;
/**
* Cadrage de la carte. Plan IGN seulement si tout est en France métropolitaine
* (pays France, centre et points dans l'Hexagone), fond mondial sinon : un
* point outre-mer ou étranger est montré tel quel, jamais jugé faux.
*/
function computeMapViewport(opts) {
	const { country, center, points } = opts;
	const tiles = country === "FR" && (!center || inMetro(center.lat, center.lng)) && points.every((p) => inMetro(p.lat, p.lng)) ? "ign" : "world";
	const pts = points.map((p) => [p.lat, p.lng]);
	if (center) return {
		tiles,
		bounds: pts.length > 0 ? [...pts, [center.lat, center.lng]] : null,
		center: [center.lat, center.lng],
		zoom: 10
	};
	if (pts.length >= 2) return {
		tiles,
		bounds: pts,
		center: pts[0],
		zoom: 6
	};
	if (pts.length === 1) return {
		tiles,
		bounds: null,
		center: pts[0],
		zoom: 9
	};
	if (country === "FR") return {
		tiles,
		bounds: null,
		center: [46.6, 2.5],
		zoom: 5
	};
	if (country && opts.countryCenter) return {
		tiles,
		bounds: null,
		center: [opts.countryCenter.lat, opts.countryCenter.lng],
		zoom: 4
	};
	return {
		tiles: "world",
		bounds: null,
		center: [20, 0],
		zoom: 2
	};
}
//#endregion
export { fetchSitterCountryCounts as a, fromGeoApiGouv as c, selectPlace as d, suggestionSources as f, distanceFrom as i, fromPhoton as l, changeCountry as n, fetchSitterMobilePool as o, zoneCounts as p, computeMapViewport as r, fetchSitterSearchPool as s, applyZone as t, poolRowToSitter as u };
