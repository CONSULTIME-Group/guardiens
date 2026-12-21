import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { r as storageImageUrl } from "./storageImage-nyidlxFN.mjs";
import { n as AvatarFallback$1, r as AvatarImage$1, t as Avatar$1 } from "../_libs/radix-ui__react-avatar.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/avatar-CNkpB1gL.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var Avatar = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar$1, {
	ref,
	className: cn("relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full", className),
	...props
}));
Avatar.displayName = Avatar$1.displayName;
/**
* Image d'avatar. Toute URL publique du bucket storage est servie via
* l'endpoint de transformation (cadrage carré cover) : les fichiers sources
* peuvent peser plusieurs Mo pour un rendu de quelques dizaines de pixels
* (cas mesuré en production : 8,8 Mo pour 34 px).
*
* `displaySize` = taille réelle du cadre en px CSS. Défaut 96 : le plus
* grand cadre AvatarImage du projet est h-16 (64 px), couvert à 1,5x sans
* devoir reprendre chaque appelant. Les URLs non storage (blob de
* prévisualisation, assets locaux) passent telles quelles.
*/
var AvatarImage = import_react.forwardRef(({ className, src, displaySize = 96, ...props }, ref) => {
	const optimized = typeof src === "string" && src ? storageImageUrl(src, {
		width: displaySize,
		height: displaySize
	}) : src;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage$1, {
		ref,
		src: optimized,
		className: cn("aspect-square h-full w-full", className),
		...props
	});
});
AvatarImage.displayName = AvatarImage$1.displayName;
var AvatarFallback = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback$1, {
	ref,
	className: cn("flex h-full w-full items-center justify-center rounded-full bg-muted", className),
	...props
}));
AvatarFallback.displayName = AvatarFallback$1.displayName;
//#endregion
export { AvatarFallback as n, AvatarImage as r, Avatar as t };
