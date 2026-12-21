import { i as supabase } from "./client-Bv9QVBNY.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/weatherCache-Cau8pem8.js
/**
* Météo d'Alma, une fois par jour et par personne au plus (lot P1).
* Persistance locale datée (jour UTC) et appel différé après l'affichage.
*/
var KEY = "alma_weather_day";
var inflight = /* @__PURE__ */ new Map();
var today = (now = /* @__PURE__ */ new Date()) => now.toISOString().slice(0, 10);
function readCachedWeather(userId, now = /* @__PURE__ */ new Date()) {
	try {
		const raw = localStorage.getItem(KEY);
		if (!raw) return {
			hit: false,
			value: null
		};
		const v = JSON.parse(raw);
		if (v.day === today(now) && v.user === userId) return {
			hit: true,
			value: v.condition ?? null
		};
	} catch {}
	return {
		hit: false,
		value: null
	};
}
function writeCachedWeather(userId, condition) {
	try {
		localStorage.setItem(KEY, JSON.stringify({
			day: today(),
			user: userId,
			condition
		}));
	} catch {}
}
function afterIdle(delayMs = 2e3) {
	return new Promise((resolve) => {
		const w = typeof window !== "undefined" ? window : null;
		if (w?.requestIdleCallback) w.requestIdleCallback(() => resolve(), { timeout: delayMs });
		else setTimeout(resolve, delayMs);
	});
}
async function getDailyWeather(userId, opts = {}) {
	const cached = readCachedWeather(userId);
	if (cached.hit) return cached.value;
	const existing = inflight.get(userId);
	if (existing) return existing;
	const p = (async () => {
		if (opts.defer !== false) await afterIdle();
		let condition = null;
		try {
			const { data } = await supabase.functions.invoke("alma-weather", { body: {} });
			const c = data?.condition;
			condition = typeof c === "string" ? c : null;
			writeCachedWeather(userId, condition);
		} catch {
			condition = null;
		}
		return condition;
	})();
	inflight.set(userId, p);
	try {
		return await p;
	} finally {
		inflight.delete(userId);
	}
}
//#endregion
export { getDailyWeather as n, afterIdle as t };
