import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ChromeVisibility-CwQs55Sr.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ChromeVisibilityContext = (0, import_react.createContext)({
	bottomNavHidden: false,
	requestHideBottomNav: () => () => {},
	topBarHidden: false,
	requestHideTopBar: () => () => {}
});
var ChromeVisibilityProvider = ({ children }) => {
	const [count, setCount] = (0, import_react.useState)(0);
	const [topCount, setTopCount] = (0, import_react.useState)(0);
	const requestHideBottomNav = (0, import_react.useCallback)(() => {
		setCount((c) => c + 1);
		let released = false;
		return () => {
			if (released) return;
			released = true;
			setCount((c) => Math.max(0, c - 1));
		};
	}, []);
	const requestHideTopBar = (0, import_react.useCallback)(() => {
		setTopCount((c) => c + 1);
		let released = false;
		return () => {
			if (released) return;
			released = true;
			setTopCount((c) => Math.max(0, c - 1));
		};
	}, []);
	const value = (0, import_react.useMemo)(() => ({
		bottomNavHidden: count > 0,
		requestHideBottomNav,
		topBarHidden: topCount > 0,
		requestHideTopBar
	}), [
		count,
		requestHideBottomNav,
		topCount,
		requestHideTopBar
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChromeVisibilityContext.Provider, {
		value,
		children
	});
};
var useChromeVisibility = () => (0, import_react.useContext)(ChromeVisibilityContext);
/** Masque la barre basse tant que `active` est vrai. */
var useHideBottomNav = (active) => {
	const { requestHideBottomNav } = useChromeVisibility();
	(0, import_react.useEffect)(() => {
		if (!active) return;
		return requestHideBottomNav();
	}, [active, requestHideBottomNav]);
};
/**
* Masque la barre supérieure applicative tant que `active` est vrai.
* Sert aux écrans qui portent déjà leur propre en tête avec un retour, afin
* de ne jamais afficher deux flèches retour sur le même écran.
*/
var useHideTopBar = (active) => {
	const { requestHideTopBar } = useChromeVisibility();
	(0, import_react.useEffect)(() => {
		if (!active) return;
		return requestHideTopBar();
	}, [active, requestHideTopBar]);
};
//#endregion
export { useHideTopBar as i, useChromeVisibility as n, useHideBottomNav as r, ChromeVisibilityProvider as t };
