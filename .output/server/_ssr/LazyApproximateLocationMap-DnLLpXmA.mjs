import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as lazyWithRetry } from "./lazyWithRetry-B5uZHtWX.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/LazyApproximateLocationMap-DnLLpXmA.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot perf 6 : la carte de localisation (Leaflet, environ 45 Ko compressés)
* n'est plus chargée avec la fiche ; elle part quand son emplacement approche
* de l'écran (300 px avant), avec le même fond d'attente que la carte
* elle-même, à la même taille.
*/
var ApproximateLocationMap = lazyWithRetry(() => import("./ApproximateLocationMap-B3r4PLbh.mjs"), "ApproximateLocationMap");
function MapWaiting({ className = "", city, postalCode }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `relative bg-muted overflow-hidden ${className}`,
		"aria-label": "Carte en cours de chargement",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-0 opacity-30",
				style: { backgroundImage: "radial-gradient(circle at 30% 40%, hsl(var(--primary) / 0.15) 0, transparent 40%), radial-gradient(circle at 70% 60%, hsl(var(--primary) / 0.1) 0, transparent 35%)" },
				"aria-hidden": true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-0 flex items-center justify-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-32 h-32 bg-primary/10 border border-primary/20 rounded-full animate-pulse" })
			}),
			city && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "absolute bottom-3 left-3 bg-card/95 backdrop-blur px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm border border-border",
				children: [city, postalCode ? ` · ${postalCode.slice(0, 2)}` : ""]
			})
		]
	});
}
function LazyApproximateLocationMap(props) {
	const ref = (0, import_react.useRef)(null);
	const [near, setNear] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (near) return;
		const el = ref.current;
		if (!el || typeof IntersectionObserver === "undefined") {
			setNear(true);
			return;
		}
		const io = new IntersectionObserver((entries) => {
			if (entries.some((e) => e.isIntersecting)) {
				setNear(true);
				io.disconnect();
			}
		}, { rootMargin: "300px 0px" });
		io.observe(el);
		return () => io.disconnect();
	}, [near]);
	const waiting = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapWaiting, {
		className: props.className,
		city: props.city,
		postalCode: props.postalCode
	});
	if (!near) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		ref,
		children: waiting
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
		fallback: waiting,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ApproximateLocationMap, { ...props })
	});
}
//#endregion
export { LazyApproximateLocationMap as t };
