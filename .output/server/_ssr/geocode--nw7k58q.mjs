import { r as __exportAll } from "../_runtime.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { i as __exportAll$1 } from "./heroBank-Cw4tEII8.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/geocode--nw7k58q.js
var geocode__nw7k58q_exports = /* @__PURE__ */ __exportAll({
	n: () => geocode_exports,
	r: () => haversineDistance,
	t: () => geocodeCity
});
var geocode_exports = /* @__PURE__ */ __exportAll$1({
	geocodeCity: () => geocodeCity,
	haversineDistance: () => haversineDistance
});
/**
* Session-level in-memory cache for geocoding lookups.
* Avoids re-hitting the edge function on every re-render / re-filter pass
* (SearchOwner peut géocoder 100+ villes uniques par recherche).
* Le edge `geocode` a déjà son propre cache DB ; ce cache évite le round-trip.
*/
var memoryCache = /* @__PURE__ */ new Map();
var inflight = /* @__PURE__ */ new Map();
function cacheKey(city, country) {
	return `${city.trim().toLowerCase()}::${(country || "").trim().toLowerCase()}`;
}
/**
* Simple concurrency limiter shared across all geocode calls.
* Empêche de saturer l'edge function quand on Promise.all sur 200 villes.
*/
var MAX_CONCURRENT = 8;
var active = 0;
var queue = [];
function acquire() {
	if (active < MAX_CONCURRENT) {
		active++;
		return Promise.resolve();
	}
	return new Promise((resolve) => {
		queue.push(() => {
			active++;
			resolve();
		});
	});
}
function release() {
	active--;
	const next = queue.shift();
	if (next) next();
}
/**
* Lot H3 (14/10/2026) : cache persistant (localStorage, 30 jours) des communes
* situées, pour qu'une visite suivante n'attende plus aucun géocodage. Une
* commune introuvable n'y entre jamais. Lecture et écriture protégées.
*/
var PERSIST_KEY = "guardiens_geocode_v1";
var PERSIST_TTL_MS = 2592e6;
var PERSIST_MAX = 600;
var persisted = null;
function readPersisted() {
	if (persisted) return persisted;
	persisted = {};
	try {
		const raw = typeof localStorage !== "undefined" ? localStorage.getItem(PERSIST_KEY) : null;
		const parsed = raw ? JSON.parse(raw) : null;
		if (parsed && typeof parsed === "object") {
			const now = Date.now();
			for (const [k, v] of Object.entries(parsed)) if (v && typeof v.lat === "number" && typeof v.lng === "number" && now - (v.t || 0) < PERSIST_TTL_MS) persisted[k] = v;
		}
	} catch {}
	return persisted;
}
var persistTimer = null;
function persist(key, r) {
	const store = readPersisted();
	store[key] = {
		lat: r.lat,
		lng: r.lng,
		city: r.city,
		t: Date.now()
	};
	if (persistTimer) return;
	persistTimer = setTimeout(() => {
		persistTimer = null;
		try {
			const entries = Object.entries(store).sort((a, b) => b[1].t - a[1].t).slice(0, PERSIST_MAX);
			localStorage.setItem(PERSIST_KEY, JSON.stringify(Object.fromEntries(entries)));
		} catch {}
	}, 500);
}
function fromPersisted(key) {
	const hit = readPersisted()[key];
	return hit ? {
		lat: hit.lat,
		lng: hit.lng,
		city: hit.city
	} : null;
}
/**
* Lot H3 : les appels d'un même instant sont regroupés en une requête
* (`places`, 40 au plus) ; le serveur lit son cache en une fois. Une réponse
* absente ou incomplète (ancienne version de la fonction) repasse par l'appel
* unitaire, commune par commune.
*/
var BATCH_MAX = 40;
var batchQueue = [];
var batchTimer = null;
function scheduleBatch() {
	if (batchTimer) return;
	batchTimer = setTimeout(() => {
		batchTimer = null;
		const items = batchQueue;
		batchQueue = [];
		for (let i = 0; i < items.length; i += BATCH_MAX) flushBatch(items.slice(i, i + BATCH_MAX));
	}, 15);
}
async function flushBatch(items) {
	if (items.length === 1) {
		const it = items[0];
		it.resolve(await geocodeOne(it.key, it.city, it.country));
		return;
	}
	let results = null;
	try {
		const { data, error } = await supabase.functions.invoke("geocode", { body: { places: items.map((it) => ({
			city: it.city.trim(),
			country: it.country?.trim() || void 0
		})) } });
		if (!error && Array.isArray(data?.results) && data.results.length === items.length) results = data.results;
	} catch {
		results = null;
	}
	await Promise.all(items.map(async (it, i) => {
		const r = results?.[i];
		if (r && typeof r.lat === "number" && typeof r.lng === "number") {
			const res = {
				lat: r.lat,
				lng: r.lng,
				city: r.city ?? it.city
			};
			memoryCache.set(it.key, res);
			persist(it.key, res);
			it.resolve(res);
			return;
		}
		if (r && !r.fallback && r.error === "City not found") {
			memoryCache.set(it.key, null);
			it.resolve(null);
			return;
		}
		it.resolve(await geocodeOne(it.key, it.city, it.country));
	}));
}
async function geocodeOne(key, city, country) {
	await acquire();
	try {
		const { data, error } = await supabase.functions.invoke("geocode", { body: {
			city: city.trim(),
			country: country?.trim() || void 0
		} });
		if (error || !data?.lat || !data?.lng) {
			if (!error && data && !data.fallback && data.error === "City not found") memoryCache.set(key, null);
			return null;
		}
		const result = {
			lat: data.lat,
			lng: data.lng,
			city: data.city
		};
		memoryCache.set(key, result);
		persist(key, result);
		return result;
	} catch {
		return null;
	} finally {
		release();
	}
}
/**
* Geocode a city name to lat/lng coordinates.
* Uses a backend function with Nominatim + cache, plus an in-memory layer,
* a persistent layer and request batching (lot H3).
*/
async function geocodeCity(city, country) {
	if (!city || city.trim().length < 2) return null;
	const key = cacheKey(city, country);
	if (memoryCache.has(key)) return memoryCache.get(key);
	const stored = fromPersisted(key);
	if (stored) {
		memoryCache.set(key, stored);
		return stored;
	}
	const pending = inflight.get(key);
	if (pending) return pending;
	const promise = new Promise((resolve) => {
		batchQueue.push({
			key,
			city,
			country,
			resolve
		});
		scheduleBatch();
	}).finally(() => inflight.delete(key));
	inflight.set(key, promise);
	return promise;
}
/**
* Calculate the distance in km between two points using the Haversine formula.
*/
function haversineDistance(lat1, lng1, lat2, lng2) {
	const R = 6371;
	const dLat = toRad(lat2 - lat1);
	const dLng = toRad(lng2 - lng1);
	const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
	return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}
function toRad(deg) {
	return deg * Math.PI / 180;
}
//#endregion
export { geocode__nw7k58q_exports as n, haversineDistance as r, geocodeCity as t };
