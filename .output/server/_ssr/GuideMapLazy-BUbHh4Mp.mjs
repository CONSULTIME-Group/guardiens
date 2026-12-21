import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as lazyWithRetry } from "./lazyWithRetry-B5uZHtWX.mjs";
import { t as MapPin } from "../_libs/lucide-react106.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/GuideMapLazy-BUbHh4Mp.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Wrapper qui ne charge la carte (Leaflet + tuiles OSM) que quand
* l'utilisateur s'en approche dans le viewport. Avant ça, on affiche
* un placeholder léger : pas de JS Leaflet, pas de requêtes tuiles.
*
* Bénéfices :
*  - LCP plus rapide (pas de ~140 kB de JS Leaflet au chargement initial).
*  - Pas de pénalité SEO (le contenu indexable, liste des lieux ,  *    est déjà dans le HTML rendu en dessous).
*  - Économie réseau pour les visiteurs qui ne descendent pas jusqu'à la carte.
*/
var GuideMap = lazyWithRetry(() => import("./GuideMap-CxA4A2DK.mjs"), "GuideMap");
var GuideMapLazy = ({ places, categories, bare = false }) => {
	const [shouldLoad, setShouldLoad] = (0, import_react.useState)(false);
	const ref = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (shouldLoad) return;
		const el = ref.current;
		if (!el) return;
		if (typeof IntersectionObserver === "undefined") {
			setShouldLoad(true);
			return;
		}
		const io = new IntersectionObserver((entries) => {
			for (const entry of entries) if (entry.isIntersecting) {
				setShouldLoad(true);
				io.disconnect();
				break;
			}
		}, { rootMargin: "300px 0px" });
		io.observe(el);
		return () => io.disconnect();
	}, [shouldLoad]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		ref,
		className: bare ? "" : "max-w-5xl mx-auto px-4 mb-8",
		children: shouldLoad ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
			fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-[300px] sm:h-[400px] bg-muted animate-pulse rounded-xl border border-border" }),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuideMap, {
				places,
				categories
			})
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => setShouldLoad(true),
			"aria-label": `Afficher la carte des ${places.length} lieux`,
			className: "group h-[300px] sm:h-[400px] w-full rounded-xl border border-border bg-muted/40 flex flex-col items-center justify-center gap-3 hover:bg-muted/60 transition-colors",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center group-hover:scale-105 transition-transform",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-6 w-6" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm font-medium text-foreground",
					children: [
						"Afficher la carte (",
						places.length,
						" lieux)"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "Cliquez ou faites défiler pour charger la carte interactive"
				})
			]
		})
	});
};
//#endregion
export { GuideMapLazy as default };
