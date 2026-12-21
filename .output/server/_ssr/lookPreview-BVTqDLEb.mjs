import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/lookPreview-BVTqDLEb.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var LOOK_PREVIEW_KEY = "guardiens_look_preview";
function readLookPreview() {
	if (typeof window === "undefined") return void 0;
	try {
		const param = new URLSearchParams(window.location.search).get("pinceau");
		if (param !== null) {
			const value = param === "off" || param === "0" ? "off" : "on";
			window.sessionStorage.setItem(LOOK_PREVIEW_KEY, value);
		}
		const stored = window.sessionStorage.getItem(LOOK_PREVIEW_KEY);
		if (stored === "on" || stored === "off") return stored;
	} catch {}
}
function lookActive(live = true, preview = readLookPreview()) {
	if (preview === "on") return true;
	if (preview === "off") return false;
	return live;
}
var TEXTE_PREVIEW_KEY = "guardiens_texte_preview";
function readTextePreview() {
	if (typeof window === "undefined") return void 0;
	try {
		const param = new URLSearchParams(window.location.search).get("texte");
		if (param !== null) {
			const value = param === "grand" || param === "1" ? "on" : "off";
			window.sessionStorage.setItem(TEXTE_PREVIEW_KEY, value);
		}
		const stored = window.sessionStorage.getItem(TEXTE_PREVIEW_KEY);
		if (stored === "on" || stored === "off") return stored;
	} catch {}
}
function texteActive(live = false, preview = readTextePreview()) {
	if (preview === "on") return true;
	if (preview === "off") return false;
	return live;
}
/** Pose ou retire data-look="pinceau" et data-texte="grand" sur html, avant le premier rendu. */
function applyLook(doc = document, active = lookActive(), grand = texteActive()) {
	if (active) doc.documentElement.setAttribute("data-look", "pinceau");
	else doc.documentElement.removeAttribute("data-look");
	if (grand) doc.documentElement.setAttribute("data-texte", "grand");
	else doc.documentElement.removeAttribute("data-texte");
	return active;
}
/** Lecture côté composants : l'attribut posé par applyLook fait foi. */
function isLookOn() {
	if (typeof document === "undefined") return true;
	return document.documentElement.getAttribute("data-look") === "pinceau";
}
function nodeText(node) {
	if (node == null || typeof node === "boolean") return "";
	if (typeof node === "string" || typeof node === "number") return String(node);
	if (Array.isArray(node)) return node.map(nodeText).join("");
	if ((0, import_react.isValidElement)(node)) return nodeText(node.props.children);
	return "";
}
function pinceauShape(label) {
	return label.replace(/\s+/g, " ").trim().length <= 14 ? "court" : "long";
}
/** Attributs d'un lien qui porte l'action principale d'un écran. */
function pinceauProps(label) {
	return {
		"data-look-btn": "pinceau",
		"data-pinceau": pinceauShape(nodeText(label))
	};
}
/** Attributs d'un bouton secondaire en lavis de sauge. */
function lavisProps() {
	return { "data-look-btn": "lavis" };
}
var LOOK_ART = {
	neigeSol: "/look/neige-sol.webp",
	givrePanneau: "/look/givre-panneau.webp",
	sapin: {
		src: "/look/deco-sapin.webp",
		width: 240,
		height: 116
	},
	flocons: {
		src: "/look/deco-flocons.webp",
		width: 208,
		height: 188
	},
	branche: {
		src: "/look/deco-branche.webp",
		width: 240,
		height: 148
	}
};
//#endregion
export { nodeText as a, lavisProps as i, applyLook as n, pinceauProps as o, isLookOn as r, pinceauShape as s, LOOK_ART as t };
