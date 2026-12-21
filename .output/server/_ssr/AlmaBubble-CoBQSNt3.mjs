import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { t as X } from "../_libs/lucide-react167.mjs";
import { t as AlmaAvatar } from "./AlmaAvatar-DqH4FO5F.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AlmaBubble-CoBQSNt3.js
var import_jsx_runtime = require_jsx_runtime();
var VARIANT_STYLES = {
	default: "p-4 md:p-5",
	dashboard: "p-5 md:p-6",
	inline: "p-3 md:p-4",
	"sticky-footer": "p-3 md:p-4 shadow-lg"
};
var AVATAR_SIZE = {
	default: 32,
	dashboard: 40,
	inline: 24,
	"sticky-footer": 32
};
function AlmaBubble({ audience, variant = "default", title, loading = false, success = false, children, actions, onDismiss, className, stage }) {
	const loadingLabel = "Alma prépare…";
	const mood = loading ? "thinking" : success ? "happy" : "idle";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-audience": audience,
		"data-variant": variant,
		className: cn("relative rounded-2xl border border-primary/20 bg-card text-card-foreground", VARIANT_STYLES[variant], className),
		role: "group",
		"aria-label": "Message d'Alma",
		children: [onDismiss && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			onClick: onDismiss,
			className: "absolute right-0 top-0 flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground transition",
			"aria-label": "Masquer Alma",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-3.5 w-3.5" })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: cn("flex items-start gap-3 max-[340px]:flex-col", onDismiss && "pr-10"),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col items-center gap-1 shrink-0 text-primary max-[340px]:flex-row max-[340px]:items-center max-[340px]:gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaAvatar, {
						size: AVATAR_SIZE[variant],
						mood,
						breathe: true,
						stage
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[10px] font-semibold uppercase tracking-wider text-primary/80",
						children: "Alma"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[9px] leading-tight text-muted-foreground text-center max-w-[72px]",
						children: "Compagne IA de Guardiens"
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 min-w-0 space-y-2",
				children: [
					title && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-semibold text-foreground leading-snug",
						children: title
					}),
					loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-sm text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-1",
							"aria-hidden": true,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "h-1.5 w-1.5 rounded-full bg-primary motion-safe:animate-alma-thinking-dot",
									style: { animationDelay: "0ms" }
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "h-1.5 w-1.5 rounded-full bg-primary motion-safe:animate-alma-thinking-dot",
									style: { animationDelay: "150ms" }
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "h-1.5 w-1.5 rounded-full bg-primary motion-safe:animate-alma-thinking-dot",
									style: { animationDelay: "300ms" }
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: loadingLabel })]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-sm text-foreground/90 leading-relaxed",
						children
					}),
					actions && !loading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap items-center gap-2 pt-1",
						children: actions
					})
				]
			})]
		})]
	});
}
//#endregion
export { AlmaBubble as t };
