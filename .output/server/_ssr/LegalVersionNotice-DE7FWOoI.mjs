import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { a as upcomingVersion, n as frenchDate, o as versionInForce, r as parisToday, t as LEGAL_VERSIONS } from "./legalVersions-Cy4tGIvB.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/LegalVersionNotice-DE7FWOoI.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot J2b : choix de la version affichée sur /cgu et /cgs.
*
* Sans paramètre, la page montre la version en vigueur à la date de Paris
* (versionInForce). `?version=N` montre une version publiée du document,
* quelle que soit la date. Une version annoncée mais pas encore publiée
* (publishedOn dans le futur) reste hors ligne : la page montre alors la
* version en vigueur.
*/
function findLegalVersion(document, version) {
	return LEGAL_VERSIONS.find((v) => v.document === document && v.version === version);
}
/** Version qui précède `version` (entrée en vigueur la plus récente avant la sienne). */
function previousLegalVersion(document, version) {
	const current = findLegalVersion(document, version);
	if (!current) return null;
	return LEGAL_VERSIONS.filter((v) => v.document === document && v.effectiveOn < current.effectiveOn).sort((a, b) => b.effectiveOn.localeCompare(a.effectiveOn))[0] ?? null;
}
function selectLegalPageVersion(document, requested, today = parisToday()) {
	const inForce = versionInForce(document, today);
	const upcoming = upcomingVersion(document, today);
	const asked = requested ? findLegalVersion(document, requested.trim()) : void 0;
	const shown = asked && asked.publishedOn <= today ? asked : inForce;
	return {
		shown,
		inForce,
		upcoming,
		previous: previousLegalVersion(document, shown.version)
	};
}
/**
* En-tête de version : « Version 9, publiée le 16 octobre 2026, en vigueur le
* 16 novembre 2026. La version 8 reste applicable jusqu'à cette date. »
*/
function legalVersionHeading(document, version, today = parisToday()) {
	const v = findLegalVersion(document, version);
	if (!v) return `Version ${version}`;
	const head = `Version ${v.version}, publiée le ${frenchDate(v.publishedOn)}, en vigueur le ${frenchDate(v.effectiveOn)}.`;
	const prev = previousLegalVersion(document, version);
	if (!prev || v.effectiveOn <= v.publishedOn) return head;
	if (prev.effectiveOn > today) return `${head} La version ${versionInForce(document, today).version} s'applique jusqu'au ${frenchDate(prev.effectiveOn)}, puis la version ${prev.version} jusqu'à cette date.`;
	return `${head} La version ${prev.version} reste applicable jusqu'à cette date.`;
}
/** Adresse d'une version précise de la page. */
function legalVersionHref(path, version) {
	return `${path}?version=${encodeURIComponent(version)}`;
}
var BOX = "not-prose rounded-lg border border-border bg-muted/40 px-4 py-3 mb-6 text-sm text-foreground";
var LINK = "text-primary hover:underline font-medium";
/**
* Lot J2b : situe la version affichée par rapport au calendrier de
* src/config/legalVersions.ts (nouvelle version publiée, version en vigueur,
* version remplacée).
*/
var LegalVersionNotice = ({ label, path, selection }) => {
	const { shown, inForce, upcoming, previous } = selection;
	if (shown === inForce && upcoming) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "note",
		className: BOX,
		"data-testid": "legal-version-notice",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
			"Une nouvelle version des ",
			label,
			" entre en vigueur le ",
			frenchDate(upcoming.effectiveOn),
			"."
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: legalVersionHref(path, upcoming.version),
				className: LINK,
				children: ["Lire la version ", upcoming.version]
			})
		})]
	});
	if (shown.effectiveOn > inForce.effectiveOn) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-muted-foreground mb-6",
		"data-testid": "legal-version-notice",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: legalVersionHref(path, inForce.version),
			className: LINK,
			children: [
				"Lire la version ",
				inForce.version,
				", en vigueur aujourd'hui"
			]
		})
	});
	if (shown.effectiveOn < inForce.effectiveOn) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "note",
		className: BOX,
		"data-testid": "legal-version-notice",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
			"Cette version a été remplacée par la version ",
			inForce.version,
			", en vigueur depuis le ",
			frenchDate(inForce.effectiveOn),
			"."
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: path,
				className: LINK,
				children: "Lire la version en vigueur"
			})
		})]
	});
	if (previous) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-muted-foreground mb-6",
		"data-testid": "legal-version-notice",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: legalVersionHref(path, previous.version),
			className: "hover:underline",
			children: [
				"Version précédente (version ",
				previous.version,
				")"
			]
		})
	});
	return null;
};
//#endregion
export { legalVersionHeading as n, selectLegalPageVersion as r, LegalVersionNotice as t };
