import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as useLocation$1, r as Navigate } from "./router-compat-DEGK96FF.mjs";
import { t as captureSignupSource } from "./signupSource-BOTczUEI.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ShortLinkRedirect-B_7mdA2c.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var SHORT_LINKS = {
	ig: {
		utm_source: "instagram",
		utm_medium: "social",
		utm_campaign: "bio"
	},
	tiktok: {
		utm_source: "tiktok",
		utm_medium: "social",
		utm_campaign: "bio"
	},
	yt: {
		utm_source: "youtube",
		utm_medium: "video",
		utm_campaign: "bio"
	},
	fb: {
		utm_source: "facebook",
		utm_medium: "social",
		utm_campaign: "bio"
	}
};
/** Destination d'un lien court : accueil, UTM du canal, paramètres reçus prioritaires. */
function buildShortLinkTarget(slug, search, hash = "") {
	const link = SHORT_LINKS[slug.toLowerCase()];
	if (!link) return null;
	const params = new URLSearchParams(search);
	for (const [key, value] of Object.entries(link)) if (!params.get(key)) params.set(key, value);
	return `/?${params.toString()}${hash}`;
}
/**
* Lot SRC3 : lien court d'un réseau social (/ig, /tiktok, /yt, /fb).
* La source est enregistrée avant la redirection : le suivi des pages vues
* retient la première arrivée de la visite, et celle-ci doit porter les UTM
* du canal, pas l'adresse courte sans paramètres.
*/
function ShortLinkRedirect({ slug }) {
	const location = useLocation$1();
	const target = buildShortLinkTarget(slug, location.search, location.hash) ?? "/";
	(0, import_react.useLayoutEffect)(() => {
		const [, query = ""] = target.split("#")[0].split("?");
		captureSignupSource({
			search: `?${query}`,
			pathname: "/",
			referrer: typeof document !== "undefined" ? document.referrer : null
		});
	}, [target]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
		name: "robots",
		content: "noindex, follow"
	}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
		to: target,
		replace: true
	})] });
}
//#endregion
export { ShortLinkRedirect as t };
