//#region node_modules/.nitro/vite/services/ssr/assets/postOnboardingIntent-DXCAwzu7.js
/**
* Lot J1 : intention de publication conservée à travers la confirmation
* d'email, l'onboarding affinité et l'onboarding profil.
*
* Une intention est une route de publication (demande d'entraide, garde,
* projet). Elle est stockée en localStorage 24 h et consommée à la fin de
* l'onboarding. Aucune autre route n'est retenue.
*/
var KEY = "guardiens_publish_intent";
var TTL_MS = 864e5;
var PUBLISH_PREFIXES = [
	"/petites-missions/creer",
	"/sits/create",
	"/projets/publier",
	"/publier"
];
function isPublishPath(path) {
	if (!path || !/^\/(?!\/)/.test(path)) return false;
	return PUBLISH_PREFIXES.some((p) => path === p || path.startsWith(p + "?") || path.startsWith(p + "/") || path.startsWith(p + "#"));
}
function rememberPublishIntent(path, now = Date.now()) {
	if (!isPublishPath(path)) return;
	try {
		localStorage.setItem(KEY, JSON.stringify({
			path,
			at: now
		}));
	} catch {}
}
function readPublishIntent(now = Date.now()) {
	try {
		const raw = localStorage.getItem(KEY);
		if (!raw) return null;
		const v = JSON.parse(raw);
		if (!v.path || !isPublishPath(v.path) || typeof v.at !== "number" || now - v.at > TTL_MS) return null;
		return v.path;
	} catch {
		return null;
	}
}
function clearPublishIntent() {
	try {
		localStorage.removeItem(KEY);
	} catch {}
}
/**
* Lot M2 : un formulaire quitté sans rien écrire n'est plus une intention.
* Sans cela, la fin de l'onboarding y ramenait le membre (14 sorties sans
* titre sur 43 en 14 jours, au 12/10/2026, juste après l'inscription).
*/
function dropPublishIntentFor(prefix) {
	const intent = readPublishIntent();
	if (intent && (intent === prefix || [
		"?",
		"#",
		"/"
	].some((c) => intent.startsWith(prefix + c)))) clearPublishIntent();
}
/**
* Destination de fin d'onboarding : `next` explicite, sinon intention de
* publication connue, sinon repli fourni par l'appelant.
*/
/** Pages génériques : elles ne portent pas d'intention, une publication en attente passe devant. */
var GENERIC_TARGETS = /* @__PURE__ */ new Set([
	"/profile",
	"/owner-profile",
	"/dashboard",
	"/sits"
]);
function resolvePostOnboardingTarget(next, fallback, now = Date.now()) {
	const intent = readPublishIntent(now);
	if (next && /^\/(?!\/)/.test(next)) {
		const bare = next.split(/[?#]/)[0];
		if (intent && GENERIC_TARGETS.has(bare)) return intent;
		return next;
	}
	return intent ?? fallback;
}
//#endregion
export { rememberPublishIntent as a, readPublishIntent as i, dropPublishIntentFor as n, resolvePostOnboardingTarget as o, isPublishPath as r, clearPublishIntent as t };
