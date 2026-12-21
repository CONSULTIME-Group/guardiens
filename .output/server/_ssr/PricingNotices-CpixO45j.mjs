import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/PricingNotices-CpixO45j.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Bandeau adressé à l'auteur du texte, avant envoi. Informatif, jamais bloquant.
*/
var PricingAuthorWarning = ({ className = "" }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	role: "status",
	className: `rounded-lg border border-warning/40 bg-warning/10 px-3 py-2.5 ${className}`,
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-xs text-foreground leading-relaxed",
		children: "Vous mentionnez un tarif. Sur Guardiens, une garde se fait sans échange d'argent. Si vous exercez à titre professionnel, déclarez votre activité, elle sera visible sur votre profil."
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/settings?section=security&focus=pro",
		className: "mt-1 inline-block text-xs font-medium text-primary hover:underline",
		children: "Déclarer mon activité professionnelle"
	})]
});
/**
* Encart discret affiché au destinataire, sous un message ou une candidature marquée.
*/
var PricingRecipientNotice = ({ className = "" }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
	className: `text-[11.5px] text-muted-foreground leading-snug rounded-lg border border-border bg-muted/40 px-2.5 py-1.5 ${className}`,
	children: "Ce membre mentionne un tarif et n'est pas déclaré comme professionnel. Une garde sur Guardiens se fait sans échange d'argent."
});
//#endregion
export { PricingRecipientNotice as n, PricingAuthorWarning as t };
