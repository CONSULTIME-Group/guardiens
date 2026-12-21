import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as useLocation$1 } from "./router-compat-DEGK96FF.mjs";
import { t as useShellMode } from "./useShellMode-DnfrtgeK.mjs";
import { n as useChromeVisibility } from "./ChromeVisibility-CwQs55Sr.mjs";
import { t as BottomNav } from "./Navigation-DzbujD5T.mjs";
import { t as useMatchMedia } from "./useMatchMedia-Dhhqi9pi.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/GlobalBottomNav-BwFGqRJ-.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Montage unique et global de la barre de navigation basse.
*
* La barre vivait dans AppLayout, donc toutes les routes qui n'utilisent pas
* la coquille applicative (Landing, pages publiques, pages légales, fiches
* d'annonce) laissaient un utilisateur connecté sans navigation mobile. Elle
* est désormais montée une seule fois, ici, sous le routeur.
*
* Aucun écouteur de défilement, aucun observateur, aucune boucle d'animation :
* la navigation principale ne dépend que de la route et du mode de coquille.
*/
/** Parcours où la barre basse ne doit jamais apparaître. */
var EXCLUDED_EXACT = /* @__PURE__ */ new Set([
	"/login",
	"/inscription",
	"/register",
	"/forgot-password",
	"/reset-password",
	"/auth/confirm",
	"/onboarding/affinity"
]);
/** L'espace d'administration fournit sa propre navigation mobile. */
var EXCLUDED_PREFIXES = ["/admin"];
var isBottomNavExcluded = (pathname) => {
	const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
	if (EXCLUDED_EXACT.has(path)) return true;
	return EXCLUDED_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
};
var GlobalBottomNav = () => {
	const { pathname } = useLocation$1();
	const shell = useShellMode();
	const { bottomNavHidden } = useChromeVisibility();
	const mounted = shell === "app" && !isBottomNavExcluded(pathname);
	(0, import_react.useEffect)(() => {
		if (typeof document === "undefined") return;
		const body = document.body;
		const reserve = mounted && !bottomNavHidden;
		body.classList.toggle("has-global-bottom-nav", reserve);
		return () => body.classList.remove("has-global-bottom-nav");
	}, [mounted, bottomNavHidden]);
	const isDesktop = useMatchMedia("(min-width: 768px)");
	if (!mounted || isDesktop) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BottomNav, {});
};
//#endregion
export { GlobalBottomNav as default, isBottomNavExcluded };
