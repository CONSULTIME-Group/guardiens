import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { n as CollapsibleContent$1, r as CollapsibleTrigger$1, t as Collapsible$1 } from "../_libs/radix-ui__react-collapsible.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/collapsible-CFDy3ouQ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var Collapsible = Collapsible$1;
var CollapsibleTrigger = CollapsibleTrigger$1;
var CollapsibleContent = import_react.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CollapsibleContent$1, {
	ref,
	className: cn("overflow-hidden data-[state=open]:animate-collapsible-down data-[state=closed]:animate-collapsible-up", className),
	...props,
	children
}));
CollapsibleContent.displayName = "CollapsibleContent";
//#endregion
export { CollapsibleContent as n, CollapsibleTrigger as r, Collapsible as t };
