import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/keyboardViewport-l_bbEcX_.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var DIALOG_ATTR = "data-guardiens-dialog";
/** Lot L1 : feuilles du bas et panneaux latéraux, même règle que les fenêtres. */
var SHEET_ATTR = "data-guardiens-sheet";
var users = 0;
var detach = null;
function isKeyboardOpen(innerHeight, viewportHeight, scale = 1) {
	if (Math.abs(scale - 1) > .01) return false;
	return innerHeight - viewportHeight > 120;
}
function sync() {
	const vv = window.visualViewport;
	const root = document.documentElement;
	if (!vv) return;
	const open = isKeyboardOpen(window.innerHeight, vv.height, vv.scale ?? 1);
	root.style.setProperty("--vv-height", `${Math.round(vv.height)}px`);
	root.style.setProperty("--vv-top", `${Math.round(vv.offsetTop)}px`);
	if (open) {
		root.setAttribute("data-keyboard-open", "");
		const active = document.activeElement;
		if (active && active.closest?.(`[data-guardiens-dialog], [data-guardiens-sheet]`) && typeof active.scrollIntoView === "function") active.scrollIntoView({ block: "nearest" });
	} else root.removeAttribute("data-keyboard-open");
}
function attach() {
	const vv = window.visualViewport;
	if (!vv) return () => {};
	vv.addEventListener("resize", sync);
	vv.addEventListener("scroll", sync);
	sync();
	return () => {
		vv.removeEventListener("resize", sync);
		vv.removeEventListener("scroll", sync);
		const root = document.documentElement;
		root.removeAttribute("data-keyboard-open");
		root.style.removeProperty("--vv-height");
		root.style.removeProperty("--vv-top");
	};
}
/** Écoute partagée : un seul jeu d'écouteurs, quel que soit le nombre de fenêtres ouvertes. */
function useKeyboardViewport() {
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined") return;
		users += 1;
		if (users === 1) detach = attach();
		return () => {
			users -= 1;
			if (users === 0 && detach) {
				detach();
				detach = null;
			}
		};
	}, []);
}
//#endregion
export { SHEET_ATTR as n, useKeyboardViewport as r, DIALOG_ATTR as t };
