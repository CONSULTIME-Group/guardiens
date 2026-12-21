import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/FieldRole-DZ12ug8H.js
var import_jsx_runtime = require_jsx_runtime();
/** Libellé court de l'étiquette. */
var FIELD_ROLE_LABEL = {
	public: "Sur votre fiche",
	match: "Pour vos affinités",
	match_double: "Compte double"
};
/** Phrase complète, lue par les lecteurs d'écran. */
var FIELD_ROLE_TEXT = {
	public: "Visible sur votre fiche.",
	match: "Sert à vos affinités avec les annonces.",
	match_double: "Compte double dans vos affinités."
};
var TONE = {
	public: "bg-pastel-peach text-pastel-peach-ink",
	match: "bg-pastel-sage text-pastel-sage-ink",
	match_double: "bg-pastel-sage text-pastel-sage-ink"
};
var FieldRole = ({ roles }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
	className: "flex flex-wrap gap-1.5",
	"data-testid": "field-role",
	children: roles.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: cn("inline-flex items-center rounded-full px-2.5 py-1 text-[13px] font-medium leading-none", TONE[r]),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			"aria-hidden": true,
			children: FIELD_ROLE_LABEL[r]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "sr-only",
			children: FIELD_ROLE_TEXT[r]
		})]
	}, r))
});
//#endregion
export { FieldRole as t };
