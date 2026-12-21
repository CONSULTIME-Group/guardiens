//#region node_modules/.nitro/vite/services/ssr/assets/elision-przZUBRj.js
var KEY = "guardiens_from_digest";
var TTL_MS = 864e5;
function captureDigestAttribution(sitId) {
	if (typeof window === "undefined") return null;
	try {
		const params = new URLSearchParams(window.location.search);
		if (params.get("utm_campaign") !== "sitter_daily_digest") return null;
		const attr = {
			sit_id: sitId,
			timestamp: Date.now(),
			email_id: params.get("email_id"),
			source: params.get("utm_source") || "email",
			medium: params.get("utm_medium") || "daily"
		};
		window.sessionStorage.setItem(KEY, JSON.stringify(attr));
		return attr;
	} catch {
		return null;
	}
}
function readDigestAttribution(sitId) {
	if (typeof window === "undefined") return null;
	try {
		const raw = window.sessionStorage.getItem(KEY);
		if (!raw) return null;
		const attr = JSON.parse(raw);
		if (!attr?.sit_id || attr.sit_id !== sitId) return null;
		if (Date.now() - (attr.timestamp || 0) > TTL_MS) {
			window.sessionStorage.removeItem(KEY);
			return null;
		}
		return attr;
	} catch {
		return null;
	}
}
function clearDigestAttribution() {
	if (typeof window === "undefined") return;
	try {
		window.sessionStorage.removeItem(KEY);
	} catch {}
}
/** « que Pascal », « qu'Aurélie » : élision devant une voyelle (prénoms, textes du site). */
var VOWEL_START = /^[aeiouyàâäéèêëîïôöùûüœæ]/i;
function queElide(word) {
	const w = (word ?? "").trim();
	return VOWEL_START.test(w) ? `qu'${w}` : `que ${w}`;
}
//#endregion
export { readDigestAttribution as i, clearDigestAttribution as n, queElide as r, captureDigestAttribution as t };
