import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { r as Navigate } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { t as SITE_ORIGIN } from "./projetSeo-DtjZ3kr2.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/LegacyProjetRedirect-C9dC0kyx.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Ancienne adresse d'une annonce devenue projet (lot SEO-2).
* Robots : 301 déclaré à Prerender (prerender-status-code + prerender-header),
* même mécanisme que NavigateGuideSlug, CityPage et DepartmentPage.
* Navigateur : remplacement côté client, ce n'est pas un 301 HTTP.
* Les paramètres de suivi ne passent pas dans la cible permanente.
*/
var LegacyProjetRedirect = ({ target, title = "Projet participatif", description = "Ce projet participatif a changé d'adresse.", browserTarget }) => {
	const isPrerender = typeof navigator !== "undefined" && /Prerender/i.test(navigator.userAgent);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
		title,
		description,
		path: target,
		canonical: `${SITE_ORIGIN}${target}`,
		statusCode: 301,
		prerenderHeader: `Location: ${SITE_ORIGIN}${target}`
	}), !isPrerender && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
		to: browserTarget ?? target,
		replace: true
	})] });
};
//#endregion
export { LegacyProjetRedirect as t };
