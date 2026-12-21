//#region node_modules/.nitro/vite/services/ssr/assets/seo-CbbSMBCV.js
var SITE_URL = "https://guardiens.fr";
var normalizePathname = (pathname) => {
	const normalized = `/${(pathname || "/").split(/[?#]/)[0] || "/"}`.replace(/\/+/g, "/");
	if (normalized === "/") return "/";
	return normalized.replace(/\/+$/g, "");
};
var buildAbsoluteUrl = (pathname) => {
	return `${SITE_URL}${normalizePathname(pathname)}`;
};
/**
* Normalize a canonical URL value coming from any source (DB, prop, hardcoded).
* - Trims whitespace
* - Returns null if empty/invalid
* - Resolves relative paths against SITE_URL
* - Collapses duplicate slashes (incl. right after the domain)
* - Lowercases the path
* - Strips trailing slash (except root)
* - Drops query string and hash
* - Forces the canonical origin (SITE_URL) when host matches ignoring
*   protocol (http→https) and an optional `www.` prefix. Cross-origin
*   URLs are preserved as-is.
* - Idempotent
*/
var SITE_HOST = new URL(SITE_URL).hostname.replace(/^www\./i, "");
var normalizeCanonical = (raw) => {
	if (!raw) return null;
	const trimmed = raw.trim();
	if (!trimmed) return null;
	try {
		const isAbsolute = /^https?:\/\//i.test(trimmed);
		const url = new URL(isAbsolute ? trimmed : trimmed, SITE_URL);
		if (url.protocol !== "http:" && url.protocol !== "https:") return null;
		return `${url.hostname.replace(/^www\./i, "").toLowerCase() === SITE_HOST ? SITE_URL : url.origin}${normalizePathname(url.pathname.toLowerCase())}`;
	} catch {
		return null;
	}
};
//#endregion
export { normalizePathname as i, buildAbsoluteUrl as n, normalizeCanonical as r, SITE_URL as t };
