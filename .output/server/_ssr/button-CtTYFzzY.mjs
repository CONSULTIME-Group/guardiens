import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { a as nodeText, s as pinceauShape } from "./lookPreview-BVTqDLEb.mjs";
import { t as Slot } from "../_libs/@radix-ui/react-accordion~router-PbP2BJgw~stats-DcThtsxU~verifications-A6EVgO-F~users~n4dthjs3+[...].mjs";
import { t as cva } from "../_libs/class-variance-authority.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/button-CtTYFzzY.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var buttonVariants = cva("inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 font-body", {
	variants: {
		variant: {
			default: "bg-primary text-primary-foreground hover:bg-primary/90 rounded-pill",
			destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded-pill",
			outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground rounded-pill",
			secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/90 rounded-pill",
			ghost: "hover:bg-accent hover:text-accent-foreground rounded-lg",
			link: "text-primary underline-offset-4 hover:underline",
			hero: "bg-primary text-primary-foreground hover:bg-primary/90 rounded-pill shadow-lg hover:shadow-xl hover:-translate-y-0.5 text-base",
			heroOutline: "border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground rounded-pill text-base"
		},
		size: {
			default: "h-10 px-6 py-2",
			sm: "h-9 px-4",
			lg: "h-12 px-8",
			xl: "h-14 px-10 text-base",
			icon: "h-10 w-10"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
});
/**
* Lot LIS1 : le bouton porte son rôle pour l'allure « pinceau » (inerte tant que
* html n'a pas data-look="pinceau") : action principale (variante pleine, taille
* normale ou grande) en coup de pinceau, trait court ou long selon le libellé ;
* secondaire grand (contour ou secondaire, lg et xl) en lavis de sauge. Les petits
* boutons et les icônes gardent leur forme. Un data-look-btn passé à la main l'emporte.
*/
function lookRole(variant, size) {
	const small = size === "sm" || size === "icon";
	if (!variant || variant === "default" || variant === "hero") return small ? void 0 : "pinceau";
	if ((variant === "outline" || variant === "secondary") && (size === "lg" || size === "xl")) return "lavis";
}
var Button = import_react.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
	const Comp = asChild ? Slot : "button";
	const role = lookRole(variant, size);
	const look = role && !props["data-look-btn"] ? role === "pinceau" ? {
		"data-look-btn": "pinceau",
		"data-pinceau": pinceauShape(nodeText(props.children))
	} : { "data-look-btn": "lavis" } : {};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Comp, {
		className: cn(buttonVariants({
			variant,
			size,
			className
		})),
		ref,
		...look,
		...props
	});
});
Button.displayName = "Button";
//#endregion
export { buttonVariants as n, Button as t };
