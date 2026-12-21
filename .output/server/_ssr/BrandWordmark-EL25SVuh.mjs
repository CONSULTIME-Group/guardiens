import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { n as retireHeadNode, t as markHeadNodeOwned } from "./headDom-G1e2XmHs.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/BrandWordmark-EL25SVuh.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var PREVIEW_KEY = "guardiens_season_preview";
/** Mois (1 à 12) et jour à Paris pour une date donnée. */
function parisMonthDay(now) {
	const parts = new Intl.DateTimeFormat("fr-FR", {
		timeZone: "Europe/Paris",
		month: "numeric",
		day: "numeric"
	}).formatToParts(now);
	return {
		month: Number(parts.find((p) => p.type === "month")?.value),
		day: Number(parts.find((p) => p.type === "day")?.value)
	};
}
/** Vrai du 1er décembre au 6 janvier inclus, heure de Paris. */
function isChristmasWindow(now = /* @__PURE__ */ new Date()) {
	const { month, day } = parisMonthDay(now);
	return month === 12 || month === 1 && day <= 6;
}
/** Lit ?noel=1 ou ?noel=0, et le garde pour l'onglet. */
function readPreview() {
	if (typeof window === "undefined") return void 0;
	try {
		const param = new URLSearchParams(window.location.search).get("noel");
		if (param === "1") window.sessionStorage.setItem(PREVIEW_KEY, "noel");
		if (param === "0") window.sessionStorage.setItem(PREVIEW_KEY, "off");
		const stored = window.sessionStorage.getItem(PREVIEW_KEY);
		if (stored === "noel") return "noel";
		if (stored === "off") return "off";
	} catch {}
}
function currentSeason(now = /* @__PURE__ */ new Date()) {
	const preview = readPreview();
	if (preview === "noel") return "noel";
	if (preview === "off") return null;
	return isChristmasWindow(now) ? "noel" : null;
}
var NOEL_WORDMARK = {
	src: "/brand/noel/guardiens-noel-80.webp",
	srcSet: "/brand/noel/guardiens-noel-80.webp 1x, /brand/noel/guardiens-noel-120.webp 1.5x, /brand/noel/guardiens-noel-120.webp 2x",
	/** Rapport largeur sur hauteur de l'image (275 × 80). */
	ratio: 275 / 80
};
var NOEL_FAVICON_32 = "/brand/noel/g-noel-32.png";
var NOEL_FAVICON_64 = "/brand/noel/g-noel-64.png";
/**
* Pose le favicon de saison. Appelé une fois au démarrage ; sans effet hors
* saison. Le fichier /favicon.ico reste celui de l'année.
*/
function applySeasonalFavicon(doc = document, now = /* @__PURE__ */ new Date()) {
	if (currentSeason(now) !== "noel") return;
	doc.querySelectorAll("link[rel=\"icon\"]").forEach((link) => retireHeadNode(link));
	for (const [href, sizes] of [[NOEL_FAVICON_32, "32x32"], [NOEL_FAVICON_64, "64x64"]]) {
		const link = doc.createElement("link");
		link.rel = "icon";
		link.type = "image/png";
		link.setAttribute("sizes", sizes);
		link.href = href;
		link.dataset.season = "noel";
		markHeadNodeOwned(link);
		doc.head.appendChild(link);
	}
}
/**
* Logotype « guardiens » des en-têtes. Hors saison : le texte de toujours
* (g vert, reste à l'encre). À Noël (lot NOEL1) : l'image de saison en thème
* clair, le texte en thème sombre. Le nom accessible reste porté par le lien
* parent (« Guardiens, accueil »).
*/
function BrandWordmark({ heightClass, text }) {
	const [season] = (0, import_react.useState)(currentSeason);
	if (season !== "noel") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: text });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src: NOEL_WORDMARK.src,
		srcSet: NOEL_WORDMARK.srcSet,
		alt: "",
		"aria-hidden": "true",
		"data-season": "noel",
		decoding: "async",
		width: Math.round(80 * NOEL_WORDMARK.ratio),
		height: 80,
		className: `${heightClass} w-auto max-w-none select-none dark:hidden`,
		draggable: false
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "hidden dark:inline",
		children: text
	})] });
}
//#endregion
export { applySeasonalFavicon as n, BrandWordmark as t };
