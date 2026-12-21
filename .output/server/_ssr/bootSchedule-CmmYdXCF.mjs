//#region node_modules/.nitro/vite/services/ssr/assets/bootSchedule-CmmYdXCF.js
/**
* Ordonnancement du démarrage (lot P2).
*
* - runAfterFirstPaint : exécute un travail non essentiel quand le
*   navigateur a du temps libre après le premier affichage.
* - prefetchRouteChunk : demande le fichier du tableau de bord dès le
*   démarrage, en parallèle de la vérification de session, si un jeton
*   de session est présent. Le module est le même que celui de la route
*   paresseuse, il n'est donc chargé qu'une fois.
*/
function runAfterFirstPaint(task, timeout = 2e3) {
	if (typeof window === "undefined") return;
	const w = window;
	const run = () => {
		try {
			task();
		} catch {}
	};
	if (typeof w.requestIdleCallback === "function") w.requestIdleCallback(run, { timeout });
	else window.setTimeout(run, 200);
}
function hasStoredSession() {
	try {
		for (let i = 0; i < window.localStorage.length; i++) {
			const k = window.localStorage.key(i) ?? "";
			if (k.startsWith("sb-") && k.endsWith("-auth-token")) return true;
		}
	} catch {}
	return false;
}
var PRELOAD_APPLAYOUT = "__P2B_PRELOAD_APPLAYOUT__";
var PRELOAD_DASHBOARD = "__P2B_PRELOAD_DASHBOARD__";
/** Fichiers à précharger, [] si le repère n'a pas été remplacé (développement, tests). */
function preloadList(raw) {
	if (raw.startsWith("__P2B_")) return [];
	try {
		const v = JSON.parse(raw);
		return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
	} catch {
		return [];
	}
}
function addModulePreload(files) {
	for (const f of files) {
		const href = `/${f}`;
		if (document.head.querySelector(`link[rel="modulepreload"][href="${href}"]`)) continue;
		const l = document.createElement("link");
		l.rel = "modulepreload";
		l.href = href;
		l.crossOrigin = "";
		document.head.appendChild(l);
	}
}
/**
* Lot P2b : quand un jeton de session existe, la coquille membre (et, sur
* /dashboard, le tableau de bord) est téléchargée et compilée dès le
* démarrage, en parallèle de la vérification de session, sans être
* exécutée. P2 l'importait (téléchargement + exécution), ce qui ajoutait
* une tâche longue au démarrage.
*/
function prefetchRouteChunk(pathname) {
	if (typeof window === "undefined" || typeof document === "undefined") return;
	if (!hasStoredSession()) return;
	const files = [...preloadList(PRELOAD_APPLAYOUT)];
	if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) files.push(...preloadList(PRELOAD_DASHBOARD));
	addModulePreload([...new Set(files)]);
}
var PRELOAD_SEARCH_SITTER = "__P2B_PRELOAD_SEARCH_SITTER__";
var PRELOAD_SEARCH_OWNER = "__P2B_PRELOAD_SEARCH_OWNER__";
/** Délai après le temps libre du navigateur, pour laisser passer la page en cours. */
var SEARCH_PRELOAD_DELAY_MS = 3e3;
var searchPreloadScheduled = false;
/** La recherche est-elle déjà la page affichée ? (rien à précharger alors) */
function isSearchPath(pathname) {
	return pathname === "/search" || pathname === "/recherche";
}
/**
* Lot perf 10 (26/10/2026) : un membre arrive presque toujours sur /search
* par une navigation interne (barre basse, tableau de bord). Le code de la
* recherche (environ 75 fichiers) se téléchargeait alors seulement au clic,
* et chaque mise en ligne change leurs noms : 3,9 s de code avant la
* première lecture d'annonces sur la sonde mobile du 26/10/2026, première
* carte à 9,7 s en médiane chez les membres Android.
* Une fois la page en cours affichée (temps libre du navigateur, puis
* SEARCH_PRELOAD_DELAY_MS), les fichiers de la vue qui servira (gardien ou
* propriétaire) sont préchargés sans exécution, une seule fois par session
* d'onglet. Rien sur /search elle-même, rien sans connexion de données
* économe (saveData) ni sur une connexion 2G.
*/
function searchPreloadAllowed(pathname, conn) {
	if (isSearchPath(pathname)) return false;
	if (conn?.saveData || conn?.effectiveType === "2g" || conn?.effectiveType === "slow-2g") return false;
	return true;
}
function prefetchMemberSearch(pathname, role) {
	if (typeof window === "undefined" || typeof document === "undefined") return false;
	if (searchPreloadScheduled) return false;
	const conn = navigator.connection;
	if (!searchPreloadAllowed(pathname, conn)) return false;
	const files = preloadList(role === "owner" ? PRELOAD_SEARCH_OWNER : PRELOAD_SEARCH_SITTER);
	if (files.length === 0) return false;
	searchPreloadScheduled = true;
	runAfterFirstPaint(() => {
		window.setTimeout(() => addModulePreload(files), SEARCH_PRELOAD_DELAY_MS);
	}, 4e3);
	return true;
}
//#endregion
export { prefetchRouteChunk as n, runAfterFirstPaint as r, prefetchMemberSearch as t };
