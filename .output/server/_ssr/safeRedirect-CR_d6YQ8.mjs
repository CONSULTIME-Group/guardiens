//#region node_modules/.nitro/vite/services/ssr/assets/safeRedirect-CR_d6YQ8.js
/**
* Sanitize a `redirect` query param so it can be safely used as an in-app
* navigation target after login/signup. Prevents open-redirect attacks by
* rejecting absolute URLs, protocol-relative URLs (`//evil.com`) and any
* value that doesn't start with a single `/`.
*
* Returns the path (with optional query/hash) or `null` if invalid.
*/
function sanitizeRedirect(raw) {
	if (!raw) return null;
	let value;
	try {
		value = decodeURIComponent(raw);
	} catch {
		return null;
	}
	if (typeof value !== "string") return null;
	if (!value.startsWith("/")) return null;
	if (value.startsWith("//") || value.startsWith("/\\")) return null;
	const lower = value.toLowerCase();
	if (lower.startsWith("/login") || lower.startsWith("/inscription") || lower.startsWith("/register") || lower.startsWith("/forgot-password") || lower.startsWith("/reset-password") || lower.startsWith("/auth/")) return null;
	return value;
}
/** Build a `?redirect=<encoded>` suffix (or empty string). */
function buildRedirectQuery(target) {
	const safe = sanitizeRedirect(target ?? null);
	return safe ? `?redirect=${encodeURIComponent(safe)}` : "";
}
//#endregion
export { sanitizeRedirect as n, buildRedirectQuery as t };
