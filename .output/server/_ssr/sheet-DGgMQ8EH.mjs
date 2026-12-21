import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { t as cva } from "../_libs/class-variance-authority.mjs";
import { t as X } from "../_libs/lucide-react167.mjs";
import { n as SHEET_ATTR, r as useKeyboardViewport } from "./keyboardViewport-l_bbEcX_.mjs";
import { a as DialogOverlay, c as DialogTrigger, i as DialogDescription, n as DialogClose, o as DialogPortal, r as DialogContent, s as DialogTitle, t as Dialog } from "../_libs/radix-ui__react-dialog.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/sheet-DGgMQ8EH.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot L1 (08/11/2026, arène tableau de bord v2) : le geste « Retour » du
* téléphone referme la feuille ouverte au lieu de quitter la page.
*
* À l'ouverture, une entrée est ajoutée à l'historique, à la même adresse,
* marquée par un identifiant propre à la feuille. « Retour » la retire : la
* feuille se referme. Une feuille refermée par l'écran (croix, voile, bouton)
* retire elle-même son entrée, tant qu'elle est encore au sommet de
* l'historique. Après une navigation vers une autre page, l'entrée reste en
* place et rien n'est retiré.
*/
var SHEET_HISTORY_KEY = "guardiensSheet";
function topMark() {
	const s = window.history.state;
	return s && typeof s === "object" ? s[SHEET_HISTORY_KEY] : void 0;
}
function useCloseOnBack(enabled, close) {
	const closeRef = (0, import_react.useRef)(close);
	closeRef.current = close;
	(0, import_react.useEffect)(() => {
		if (!enabled || typeof window === "undefined") return;
		const id = Math.random().toString(36).slice(2);
		const base = window.history.state && typeof window.history.state === "object" ? window.history.state : {};
		try {
			window.history.pushState({
				...base,
				[SHEET_HISTORY_KEY]: id
			}, "");
		} catch {
			return;
		}
		let popped = false;
		const onPop = () => {
			if (popped || topMark() === id) return;
			popped = true;
			closeRef.current();
		};
		window.addEventListener("popstate", onPop);
		return () => {
			window.removeEventListener("popstate", onPop);
			if (!popped && topMark() === id) try {
				window.history.back();
			} catch {}
		};
	}, [enabled]);
}
var Sheet = Dialog;
var SheetTrigger = DialogTrigger;
var SheetClose = DialogClose;
var SheetPortal = DialogPortal;
var SheetOverlay = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, {
	className: cn("fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0", className),
	...props,
	ref
}));
SheetOverlay.displayName = DialogOverlay.displayName;
var sheetVariants = cva("fixed z-50 gap-4 bg-background p-6 shadow-lg transition ease-in-out data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:duration-300 data-[state=open]:duration-500", {
	variants: { side: {
		top: "inset-x-0 top-0 border-b data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top",
		bottom: "inset-x-0 bottom-0 border-t data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom",
		left: "inset-y-0 left-0 h-full w-3/4 border-r data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left sm:max-w-sm",
		right: "inset-y-0 right-0 h-full w-3/4  border-l data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right sm:max-w-sm",
		alma: "inset-0 h-full w-full border-t data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom md:inset-y-0 md:left-auto md:right-0 md:w-[420px] md:border-l md:border-t-0 md:data-[state=closed]:slide-out-to-right md:data-[state=open]:slide-in-from-right"
	} },
	defaultVariants: { side: "right" }
});
/**
* Monté seulement feuille ouverte (lot L1) : clavier mobile (même règle que
* les fenêtres, lot CLAVIER1) et geste « Retour » qui referme la feuille.
*/
var SheetOpenEffects = ({ closeOnBack, closeRef }) => {
	useKeyboardViewport();
	useCloseOnBack(closeOnBack, () => closeRef.current?.click());
	return null;
};
var SheetContent = import_react.forwardRef(({ side = "right", className, children, hideOverlay = false, closeOnBack = true, ...props }, ref) => {
	const closeRef = import_react.useRef(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetPortal, { children: [!hideOverlay && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetOverlay, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
		ref,
		className: cn(sheetVariants({ side }), className),
		[SHEET_ATTR]: side ?? "right",
		...props,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetOpenEffects, {
				closeOnBack,
				closeRef
			}),
			children,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogClose, {
				ref: closeRef,
				className: "absolute right-1.5 top-1.5 flex h-11 w-11 items-center justify-center rounded-full opacity-70 ring-offset-background transition-opacity data-[state=open]:bg-secondary hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sr-only",
					children: "Fermer"
				})]
			})
		]
	})] });
});
SheetContent.displayName = DialogContent.displayName;
var SheetHeader = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col space-y-2 text-center sm:text-left", className),
	...props
});
SheetHeader.displayName = "SheetHeader";
var SheetFooter = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2", className),
	...props
});
SheetFooter.displayName = "SheetFooter";
var SheetTitle = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
	ref,
	className: cn("text-lg font-semibold text-foreground", className),
	...props
}));
SheetTitle.displayName = DialogTitle.displayName;
var SheetDescription = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
	ref,
	className: cn("text-sm text-muted-foreground", className),
	...props
}));
SheetDescription.displayName = DialogDescription.displayName;
//#endregion
export { SheetHeader as a, SheetDescription as i, SheetClose as n, SheetTitle as o, SheetContent as r, SheetTrigger as s, Sheet as t };
