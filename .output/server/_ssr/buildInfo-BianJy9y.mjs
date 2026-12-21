//#region node_modules/.nitro/vite/services/ssr/assets/buildInfo-BianJy9y.js
var BUILD_ID = "2026-12-21T08-41-41-714Z";
var BUILD_TIME = "2026-12-21T08:41:41.714Z";
var BUILD_MODE = "production";
/**
* Extract the hash from the currently loaded main JS bundle.
* Reads <script src="/assets/index-XXXXX.js"> from the document.
* Returns null in dev (no hashed bundle).
*/
function getCurrentBundleHash() {
	if (typeof document === "undefined") return null;
	const scripts = Array.from(document.querySelectorAll("script[src]"));
	for (const s of scripts) {
		const m = s.src.match(/\/assets\/index-([A-Za-z0-9_-]+)\.js/);
		if (m) return m[1];
	}
	return null;
}
//#endregion
export { getCurrentBundleHash as i, BUILD_MODE as n, BUILD_TIME as r, BUILD_ID as t };
