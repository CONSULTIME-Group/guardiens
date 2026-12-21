import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { n as AlmaAvatarAnimated } from "./AlmaAvatarAnimated-IRP2TIZI.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AlmaAvatar-DqH4FO5F.js
var import_jsx_runtime = require_jsx_runtime();
/**
* <AlmaAvatar />, façade historique.
*
* Alma n'a plus qu'un seul visage dans l'app : le SVG stage-aware de
* <AlmaAvatarAnimated />. Ce fichier reste un wrapper de compatibilité
* pour les nombreux points d'appel existants, il ne rend plus jamais le
* PNG. Le stade peut être passé explicitement (les surfaces qui affichent
* un halo ou un liseré de stade le fournissent depuis useAlmaEvolution).
*/
function toAnimatedMood(mood) {
	if (mood === "attention") return "attentive";
	return mood;
}
function AlmaAvatar({ size = 32, className, mood = "idle", stage, showHalo, ...rest }) {
	const ariaHidden = rest["aria-hidden"];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaAvatarAnimated, {
		size,
		mood: toAnimatedMood(mood),
		stage,
		showHalo,
		"aria-hidden": ariaHidden,
		className: cn(className)
	});
}
//#endregion
export { AlmaAvatar as t };
