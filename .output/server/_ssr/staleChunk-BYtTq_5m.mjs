//#region node_modules/.nitro/vite/services/ssr/assets/staleChunk-BYtTq_5m.js
/**
* Fichiers de version obsolètes après publication (lot F1).
* Un onglet resté ouvert demande un chunk dont le hash n'existe plus :
* on recharge la page une seule fois, jamais deux fois en 60 secondes.
*/
var KEY = "stale-chunk-reload-at";
var WINDOW_MS = 6e4;
var STALE_RE = /dynamically imported module|Importing a module script failed|Loading chunk|ChunkLoadError|Unable to preload CSS|_result\.default|reading 'default'\)/i;
var isStaleChunkError = (error) => {
	const message = error instanceof Error ? error.message : String(error ?? "");
	return STALE_RE.test(message);
};
/** Recharge la page si aucun rechargement n'a eu lieu dans les 60 s. Renvoie true si rechargée. */
var reloadOnceForStaleChunk = () => {
	try {
		const last = Number(sessionStorage.getItem(KEY));
		if (last && Date.now() - last < WINDOW_MS) return false;
		sessionStorage.setItem(KEY, String(Date.now()));
	} catch {
		return false;
	}
	window.location.reload();
	return true;
};
//#endregion
export { reloadOnceForStaleChunk as n, isStaleChunkError as t };
