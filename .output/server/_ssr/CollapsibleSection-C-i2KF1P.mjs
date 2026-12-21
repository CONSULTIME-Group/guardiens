import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as AccordionTrigger, n as AccordionContent, r as AccordionItem, t as Accordion } from "./accordion-CgKXgs2i.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/CollapsibleSection-C-i2KF1P.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Section repliable du tableau de bord admin, fermée par défaut.
* Conserve l'esthétique Card (bordure, fond, ombre) sans header séparé.
*/
var CollapsibleSection = ({ title, children, onOpenChange, defaultOpen, testId }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Accordion, {
	type: "single",
	collapsible: true,
	defaultValue: defaultOpen ? "section" : void 0,
	onValueChange: (v) => onOpenChange?.(v === "section"),
	"data-testid": testId,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AccordionItem, {
		value: "section",
		className: "rounded-xl border border-border bg-card text-card-foreground shadow-sm",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionTrigger, {
			className: "px-6 py-4 text-base font-heading font-semibold hover:no-underline",
			children: title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionContent, {
			className: "px-6 pb-6",
			children
		})]
	})
});
//#endregion
export { CollapsibleSection as t };
