import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { n as getCountryName } from "./countries-C8eZLPvL.mjs";
import { l as fromPhoton } from "./sitterSearch-C_fFQSGt.mjs";
import { i as applyOpenPublicSitFilter, n as PUBLIC_OPEN_SITS, t as PERIOD_AS_DATES } from "./publicOpenSits-BpSNlKH4.mjs";
import { d as isWithinRadius, i as fetchInChunks, m as resolveSitPlace, r as fetchAllPages } from "./sitSearchRules-BzOMCrBJ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/intlSitSearch-OBXWC3p_.js
/**
* Lot L2 : annonces hors France, moteur unique partagé par la page
* /annonces/international, le carrousel « Au-delà des frontières » et les
* compteurs « hors France ».
*
* Mêmes règles que L1 : annonces ouvertes (applyOpenSitFilter), lieu =
* profil public du propriétaire puis repli entier sur l'annonce
* (resolveSitPlace), jamais de FR déduit. « Hors France » = pays retenu
* connu et différent de FR (un pays inconnu n'est ni France ni étranger).
*/
var SIT_COLS = `id, slug, title, city, country, departement_code, ${PERIOD_AS_DATES}, created_at, cover_photo_url, user_id, property_id, property`;
/** Lecture tronquée (plafond de pages atteint) : jamais de compteur présenté comme complet. */
var IntlPoolTruncatedError = class extends Error {
	constructor(what) {
		super(`Lecture incomplète (${what}) : plafond de pages atteint, comptage non fiable.`);
		this.name = "IntlPoolTruncatedError";
	}
};
/**
* Lecture complète des annonces ouvertes, puis lieu propriétaire et espèces.
* Par défaut hors France ; includeFrance = tous les pays, France incluse.
* Tout jeu tronqué lève IntlPoolTruncatedError.
*/
async function fetchIntlOpenSits(opts = {}) {
	const res = await fetchAllPages((from, to) => applyOpenPublicSitFilter(supabase.from(PUBLIC_OPEN_SITS).select(SIT_COLS)).order("created_at", { ascending: false }).order("id", { ascending: true }).range(from, to));
	if (res.error) throw res.error;
	if (res.truncated) throw new IntlPoolTruncatedError("annonces");
	const rows = res.rows ?? [];
	const ownerIds = [...new Set(rows.map((r) => r.user_id).filter(Boolean))];
	const owners = await fetchInChunks(ownerIds, (chunk, from, to) => supabase.from("public_profiles").select("id, city, postal_code, departement_code, country").in("id", chunk).order("id", { ascending: true }).range(from, to));
	if (owners.error) throw owners.error;
	if (owners.truncated) throw new IntlPoolTruncatedError("propriétaires");
	const ownerById = new Map((owners.data ?? []).map((o) => [o.id, o]));
	const placed = rows.map((r) => ({
		r,
		place: resolveSitPlace({
			...r,
			owner: ownerById.get(r.user_id) ?? null
		})
	})).filter(({ place }) => !!place.country && (opts.includeFrance || place.country !== "FR"));
	const speciesByProperty = /* @__PURE__ */ new Map();
	if (opts.withSpecies && placed.length) {
		const propIds = [...new Set(placed.map(({ r }) => r.property_id).filter(Boolean))];
		const pets = await fetchInChunks(propIds, (chunk, from, to) => supabase.from("public_pets").select("id, species, property_id").in("property_id", chunk).order("id", { ascending: true }).range(from, to));
		if (pets.error) throw pets.error;
		if (pets.truncated) throw new IntlPoolTruncatedError("animaux");
		for (const p of pets.data ?? []) {
			if (!speciesByProperty.has(p.property_id)) speciesByProperty.set(p.property_id, /* @__PURE__ */ new Set());
			if (p.species) speciesByProperty.get(p.property_id).add(p.species);
		}
	}
	return placed.map(({ r, place }) => ({
		id: r.id,
		slug: r.slug ?? null,
		title: r.title ?? null,
		start_date: r.start_date ?? null,
		end_date: r.end_date ?? null,
		created_at: r.created_at ?? null,
		cover_photo_url: r.cover_photo_url || r.property?.cover_photo_url || null,
		photos: r.property?.photos ?? [],
		species: [...speciesByProperty.get(r.property_id) ?? []],
		place
	}));
}
/** Nombre d'annonces par pays retenu, trié par nombre puis nom. */
function intlCountryCounts(items) {
	const m = /* @__PURE__ */ new Map();
	for (const s of items) if (s.place.country) m.set(s.place.country, (m.get(s.place.country) ?? 0) + 1);
	return [...m.entries()].map(([code, count]) => ({
		code,
		name: getCountryName(code),
		count
	})).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "fr"));
}
/** Filtres communs (pays, dates chevauchantes, espèces : au moins une). */
function filterIntl(items, f) {
	return items.filter((s) => {
		if (f.country && s.place.country !== f.country) return false;
		if (f.start && s.end_date && s.end_date < f.start) return false;
		if (f.end && s.start_date && s.start_date > f.end) return false;
		if (f.species.length && !s.species.some((sp) => f.species.includes(sp))) return false;
		return true;
	});
}
/**
* Rayon autour d'une ville : seuls les points connus et à distance <= rayon.
* Sans point, l'annonce n'est ni incluse ni dotée d'une distance.
*/
function applyIntlRadius(items, center, radiusKm, pointOf) {
	if (!center) return {
		items: items.map((s) => ({
			...s,
			distance: null
		})),
		unlocated: 0
	};
	let unlocated = 0;
	const out = [];
	for (const s of items) {
		const p = pointOf(s);
		if (!p) {
			unlocated++;
			continue;
		}
		const d = haversineKm(center, p);
		if (isWithinRadius(d, radiusKm)) out.push({
			...s,
			distance: d
		});
	}
	return {
		items: out,
		unlocated
	};
}
function haversineKm(a, b) {
	const R = 6371;
	const dLat = (b.lat - a.lat) * Math.PI / 180;
	const dLng = (b.lng - a.lng) * Math.PI / 180;
	const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
	return 2 * R * Math.asin(Math.sqrt(x));
}
/**
* Clé de lieu RÉSOLU : ville + pays, plus département en France. Deux
* homonymes français de départements différents ont deux clés, donc chacun
* sa validation de point ; le géocodage reste dédupliqué par ville + pays
* (cache de geocodeIntlPlace), sans mélanger les validations.
*/
var placeKey = (s) => s.place.city && s.place.country ? `${s.place.city.toLowerCase()}|${s.place.country}${s.place.country === "FR" ? `|${s.place.dept ?? ""}` : ""}` : null;
/** Lieux résolus distincts, chacun avec son propre lieu (département inclus). */
function uniquePlaceKeys(items) {
	const m = /* @__PURE__ */ new Map();
	for (const s of items) {
		const key = placeKey(s);
		if (!key) continue;
		if (!m.has(key)) m.set(key, {
			key,
			city: s.place.city,
			country: s.place.country,
			place: s.place
		});
	}
	return [...m.values()];
}
/** Libellé lisible du lieu : « Saint-Ludger, Canada », jamais un code pays brut. */
function intlPlaceLabel(place) {
	const country = getCountryName(place.country);
	return [place.city, country].filter(Boolean).join(", ") || "Lieu à préciser";
}
/** Titre contextuel : pays choisi ou étranger en général. */
function intlTitle(country, city, world = false) {
	if (city && country) return `Gardes à ${city}, ${getCountryName(country)}`;
	if (city) return `Gardes autour de ${city}`;
	if (country) return `Gardes à l'étranger : ${getCountryName(country)}`;
	return world ? "Gardes dans tous les pays, France incluse" : "Gardes à l'étranger, tous les pays hors France";
}
/** Le tri « plus proches » n'a de sens qu'avec une ville située. */
var closestSortAvailable = (center) => !!center;
var normName = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
/** Limiteur du repli Photon : 2 requêtes simultanées au plus. */
var PHOTON_MAX = 2;
var photonActive = 0;
var photonQueue = [];
async function photonSlot(fn) {
	if (photonActive >= PHOTON_MAX) await new Promise((r) => photonQueue.push(r));
	photonActive++;
	try {
		return await fn();
	} finally {
		photonActive--;
		photonQueue.shift()?.();
	}
}
/** Cache de session, échecs compris : un lieu n'est jamais redemandé. */
var intlPointCache = /* @__PURE__ */ new Map();
/**
* Choix d'une commune parmi des résultats de même nom et même pays.
* Une région fournie (« Saint-Ludger, Québec ») départage ; sans région,
* plusieurs communes distantes de plus de 10 km = ambiguïté, aucun point.
*/
function pickUniquePlace(matches, region) {
	let pool = matches.filter((m) => m.lat != null && m.lng != null);
	if (region) {
		const r = normName(region);
		pool = pool.filter((m) => normName(m.detail ?? "").includes(r));
	}
	if (!pool.length) return null;
	const a = pool[0];
	if (pool.some((m) => haversineKm({
		lat: a.lat,
		lng: a.lng
	}, {
		lat: m.lat,
		lng: m.lng
	}) > 10)) return null;
	return {
		lat: Math.round(a.lat * 1e3) / 1e3,
		lng: Math.round(a.lng * 1e3) / 1e3
	};
}
/**
* Point approximatif (centre de commune) d'un lieu : géocodeur du site, puis
* repli Photon borné, limité au pays et au nom exact (accents, tirets et casse
* ignorés), sans choix silencieux entre homonymes. Rien d'inventé.
*/
function geocodeIntlPlace(city, country, primary, fetcher = fetch) {
	const key = `${normName(city)}|${country}`;
	const hit = intlPointCache.get(key);
	if (hit) return hit;
	const parts = city.split(",").map((x) => x.trim()).filter(Boolean);
	const name = parts[0] ?? city;
	const countryName = normName(getCountryName(country));
	const region = parts.slice(1).find((p) => normName(p) !== countryName && normName(p) !== country.toLowerCase()) ?? null;
	const p = (async () => {
		try {
			const pr = await primary(city, country);
			if (pr) return {
				lat: pr.lat,
				lng: pr.lng
			};
		} catch {}
		try {
			return await photonSlot(async () => {
				const r = await fetcher(`https://photon.komoot.io/api/?q=${encodeURIComponent(name)}&limit=10&lang=fr&layer=city&layer=locality&layer=district`);
				if (!r.ok) return null;
				const target = normName(name);
				return pickUniquePlace(fromPhoton(await r.json(), country).filter((s) => normName(s.name) === target), region);
			});
		} catch {
			return null;
		}
	})();
	intlPointCache.set(key, p);
	return p;
}
/** Coordonnées lues dans l'adresse : nombres finis dans les bornes terrestres. */
function parseUrlPoint(lat, lng) {
	if (lat === null || lng === null || lat.trim() === "" || lng.trim() === "") return null;
	const a = Number(lat), b = Number(lng);
	if (!Number.isFinite(a) || !Number.isFinite(b) || Math.abs(a) > 90 || Math.abs(b) > 180) return null;
	return {
		lat: a,
		lng: b
	};
}
/** Animaux : libellés partagés par /annonces et /annonces/international dans l'adresse. */
var SPECIES_LABELS = [
	{
		key: "dog",
		label: "Chiens",
		france: true
	},
	{
		key: "cat",
		label: "Chats",
		france: true
	},
	{
		key: "horse",
		label: "Chevaux",
		france: true
	},
	{
		key: "bird",
		label: "Oiseaux",
		france: true
	},
	{
		key: "rodent",
		label: "Rongeurs",
		france: false
	},
	{
		key: "fish",
		label: "Poissons",
		france: false
	},
	{
		key: "reptile",
		label: "Reptiles",
		france: false
	},
	{
		key: "farm_animal",
		label: "Animaux de ferme",
		france: true
	},
	{
		key: "nac",
		label: "NAC",
		france: true
	}
];
/**
* Paramètres conservés d'une recherche à l'autre au changement de pays :
* dates et animaux compatibles ; ville, coordonnées, zone et rayon effacés.
*/
function carryOverParams(from, target) {
	const out = new URLSearchParams();
	for (const k of ["debut", "fin"]) {
		const v = from.get(k);
		if (v) out.set(k, v);
	}
	const animals = (from.get("animaux") || "").split(",").map((x) => x.trim()).filter(Boolean).filter((l) => SPECIES_LABELS.some((s) => s.label === l && (target === "intl" || s.france)));
	if (animals.length) out.set("animaux", animals.join(","));
	return out;
}
/** Valeurs du choix de destination. */
var DEST_WORLD = "monde";
var DEST_ABROAD = "etranger";
//#endregion
export { applyIntlRadius as a, fetchIntlOpenSits as c, intlCountryCounts as d, intlPlaceLabel as f, uniquePlaceKeys as g, placeKey as h, SPECIES_LABELS as i, filterIntl as l, parseUrlPoint as m, DEST_WORLD as n, carryOverParams as o, intlTitle as p, IntlPoolTruncatedError as r, closestSortAvailable as s, DEST_ABROAD as t, geocodeIntlPlace as u };
