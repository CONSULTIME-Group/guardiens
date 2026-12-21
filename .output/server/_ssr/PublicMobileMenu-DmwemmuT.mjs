import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { o as useTranslation } from "./react-DN1aXhBb.mjs";
import { t as X } from "../_libs/lucide-react167.mjs";
import { n as NAV_DEFS, t as MOBILE_AUTH_BTN } from "./PublicHeader-LdIbaFps.mjs";
import { n as SheetClose, o as SheetTitle, r as SheetContent, t as Sheet } from "./sheet-DGgMQ8EH.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/PublicMobileMenu-DmwemmuT.js
var import_jsx_runtime = require_jsx_runtime();
function PublicMobileMenu({ open, onOpenChange, isActive, authChecked, hasSession, mySpaceLabel, loginLabel, registerLabel, bells }) {
	const { t } = useTranslation();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetContent, {
			side: "right",
			className: "w-[min(88vw,24rem)] border-primary/20 bg-background p-0 [&>button]:hidden",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-h-full flex-col px-6 pb-8 pt-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex min-h-11 items-center justify-between border-b border-border pb-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, {
						className: "font-heading text-2xl font-bold",
						children: "Navigation"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetClose, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							size: "icon",
							className: "h-11 w-11",
							"aria-label": "Fermer la navigation",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-5 w-5" })
						})
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
					"aria-label": "Navigation mobile",
					className: "flex flex-1 flex-col py-5 font-body",
					children: [NAV_DEFS.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetClose, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: l.to,
							"aria-current": isActive(l.to) ? "page" : void 0,
							className: `flex min-h-12 items-center rounded-md px-3 text-base font-medium transition-colors ${isActive(l.to) ? "bg-primary/10 text-primary font-semibold" : "text-foreground hover:bg-accent"}`,
							children: t(`nav.${l.shortKey ?? l.key}`)
						})
					}, l.to)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-auto border-t border-border pt-5",
						children: [!authChecked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-12 w-full rounded-md bg-muted/40 animate-pulse",
							"aria-hidden": "true"
						}) : hasSession ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetClose, {
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								className: MOBILE_AUTH_BTN,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/dashboard",
									children: mySpaceLabel
								})
							})
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetClose, {
								asChild: true,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									variant: "outline",
									className: MOBILE_AUTH_BTN,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/login",
										children: loginLabel
									})
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetClose, {
								asChild: true,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									className: MOBILE_AUTH_BTN,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/inscription",
										children: registerLabel
									})
								})
							})]
						}), bells && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4 flex items-center justify-center gap-2",
							children: bells
						})]
					})]
				})]
			})
		})
	});
}
//#endregion
export { PublicMobileMenu as default };
