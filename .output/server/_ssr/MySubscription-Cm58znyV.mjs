import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as PageBreadcrumb } from "./PageBreadcrumb-C5YFlIe1.mjs";
import { t as getPricingBaseline } from "./pricing-gUtb5pUh.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/MySubscription-Cm58znyV.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Pivot pricing "gratuit sans deadline" : tant que PRICING_IS_ACTIVE = false,
* cette page devient un simple rappel du modèle. Aucun abonnement à gérer.
*/
function MySubscription() {
	(0, import_react.useEffect)(() => {
		trackEvent("pricing_baseline_seen", { metadata: { surface: "my_subscription" } });
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
		title: "Mon accès | Guardiens",
		description: "Guardiens est gratuit : vous avez accès à toutes les fonctionnalités.",
		path: "/mon-abonnement",
		noindex: true,
		nofollow: true
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageBreadcrumb, { items: [{ label: "Mon accès" }] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "max-w-2xl mx-auto px-4 py-10 min-w-0",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-heading text-3xl md:text-4xl font-bold mb-3",
					children: "Vous avez accès complet à Guardiens"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-body text-foreground/70 mb-6",
					children: "Guardiens est gratuit."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
					className: "border-2 border-primary/40",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "p-6 md:p-8",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-body text-base leading-relaxed text-foreground/80 mb-4",
								children: getPricingBaseline()
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "font-body text-sm space-y-1.5 text-foreground/75 mb-6",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "· Accès à toutes les fonctionnalités" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "· Toutes les annonces et toutes les conversations" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "· Une adresse email suffit pour commencer" })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col sm:flex-row gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									variant: "outline",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/tarifs",
										children: "Voir nos engagements"
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									variant: "ghost",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/contact",
										children: "Nous contacter"
									})
								})]
							})
						]
					})
				})
			]
		})]
	})] });
}
//#endregion
export { MySubscription as default };
