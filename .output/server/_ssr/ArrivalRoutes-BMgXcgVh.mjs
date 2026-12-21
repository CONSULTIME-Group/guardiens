import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as useLocation$1 } from "./router-compat-DEGK96FF.mjs";
import { t as lazyWithRetry } from "./lazyWithRetry-B5uZHtWX.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ArrivalRoutes-BMgXcgVh.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Lot 1 : un seul point d'entrée à la demande pour /bienvenue et /arrivee/*,
* chaque écran chargé à son tour (aucune liste de dépendances dans l'entrée). */
var S = () => import("./ArriveeVous-Y794kK7e.mjs");
var SCREENS = {
	"/bienvenue": lazyWithRetry(() => import("./Bienvenue-DUN1Kb9V.mjs")),
	"/arrivee/vous": lazyWithRetry(S),
	"/arrivee/depart": lazyWithRetry(() => import("./ArriveeDepart-YZNPQrl6.mjs")),
	"/arrivee/affinites": lazyWithRetry(() => import("./ArriveeAffinites-CMt_jdma.mjs").then((n) => n.t)),
	"/arrivee/aussi": lazyWithRetry(() => import("./ArriveeAussi-CSYT9vjr.mjs")),
	"/arrivee/garder": lazyWithRetry(() => S().then((m) => ({ default: m.G2 }))),
	"/arrivee/vous-connaitre": lazyWithRetry(() => S().then((m) => ({ default: m.G3 }))),
	"/arrivee/savoir-faire": lazyWithRetry(() => S().then((m) => ({ default: m.G4 }))),
	"/arrivee/application": lazyWithRetry(() => S().then((m) => ({ default: m.N1 }))),
	"/arrivee/premier-pas": lazyWithRetry(() => S().then((m) => ({ default: m.G5 }))),
	"/arrivee/entraide": lazyWithRetry(() => S().then((m) => ({ default: m.E1 }))),
	"*": lazyWithRetry(() => import("./NotFound-aIkpHi4m.mjs"))
};
/** `g` : garde d'authentification de App.tsx (ProtectedRoute), passée en prop pour alléger l'entrée. */
var ArrivalRoutes = ({ g: Guard }) => {
	const { pathname } = useLocation$1();
	const Screen = SCREENS[pathname.replace(/\/+$/, "")] ?? SCREENS["*"];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Guard, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
		fallback: null,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Screen, {})
	}) });
};
//#endregion
export { ArrivalRoutes as default };
