import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useMatchMedia-Dhhqi9pi.js
var import_react = /* @__PURE__ */ __toESM(require_react());
/** Vrai quand la requête média correspond ; faux hors navigateur (tests jsdom). */
function useMatchMedia(query) {
	const get = () => typeof window !== "undefined" && typeof window.matchMedia === "function" ? window.matchMedia(query).matches : false;
	const [match, setMatch] = (0, import_react.useState)(get);
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
		const m = window.matchMedia(query);
		const update = () => setMatch(m.matches);
		update();
		m.addEventListener?.("change", update);
		return () => m.removeEventListener?.("change", update);
	}, [query]);
	return match;
}
//#endregion
export { useMatchMedia as t };
