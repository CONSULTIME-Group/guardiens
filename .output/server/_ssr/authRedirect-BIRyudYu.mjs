import { i as normalizePathname, t as SITE_URL } from "./seo-CbbSMBCV.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/authRedirect-BIRyudYu.js
var AUTH_CONFIRM_PATH = "/auth/confirm";
var buildAuthConfirmUrl = (nextPath) => {
	const safe = typeof nextPath === "string" && nextPath.startsWith("/") && !nextPath.startsWith("//") && !nextPath.startsWith("/\\") ? nextPath : "/dashboard";
	const query = safe.includes("?") ? safe.slice(safe.indexOf("?")) : "";
	const safeQuery = /^\?[A-Za-z0-9=_&%.-]*$/.test(query) ? query : "";
	const next = encodeURIComponent(normalizePathname(safe) + safeQuery);
	return `${SITE_URL}${AUTH_CONFIRM_PATH}?next=${next}`;
};
/**
* URL de confirmation email post-inscription.
* @param nextPath cible interne (chemin commençant par « / ») vers laquelle
*   naviguer après validation. Défaut : /dashboard.
*/
var getSignupRedirectUrl = (nextPath = "/dashboard") => buildAuthConfirmUrl(nextPath);
var getRecoveryRedirectUrl = () => buildAuthConfirmUrl("/reset-password");
//#endregion
export { getSignupRedirectUrl as n, getRecoveryRedirectUrl as t };
