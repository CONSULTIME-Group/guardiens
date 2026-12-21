import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as ShieldCheck } from "../_libs/lucide-react139.mjs";
import { i as TooltipTrigger, n as TooltipContent, r as TooltipProvider, t as Tooltip } from "./tooltip-qyu3b7-h.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/VerifiedBadge-BqKK3-W1.js
var import_jsx_runtime = require_jsx_runtime();
var VerifiedBadge = ({ size = "sm" }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TooltipProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tooltip, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TooltipTrigger, {
		asChild: true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "inline-flex items-center gap-0.5 text-primary",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4" })
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TooltipContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-xs",
		children: "Identité vérifiée"
	}) })] }) });
};
//#endregion
export { VerifiedBadge as t };
