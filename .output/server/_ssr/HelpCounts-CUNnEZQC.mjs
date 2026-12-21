import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/HelpCounts-CUNnEZQC.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Phrase de compteur, affichée seulement à partir du premier coup de main. */
var helpCountsLabel = (given, received) => {
	const parts = [];
	if (given > 0) parts.push(`${given} coup${given > 1 ? "s" : ""} de main donné${given > 1 ? "s" : ""}`);
	if (received > 0) parts.push(`${received} reçu${received > 1 ? "s" : ""}`);
	return parts.length > 0 ? parts.join(", ") : null;
};
/**
* Compteur public de coups de main, sur la carte de personne et la fiche
* membre. Quand `counts` est fourni, aucune requête n'est émise : la page
* appelante a déjà chargé les compteurs en une seule fois.
*/
var HelpCounts = ({ userId, className = "", counts }) => {
	const provided = counts !== void 0;
	const [label, setLabel] = (0, import_react.useState)(provided ? helpCountsLabel(counts?.given_count || 0, counts?.received_count || 0) : null);
	(0, import_react.useEffect)(() => {
		if (provided) {
			setLabel(helpCountsLabel(counts?.given_count || 0, counts?.received_count || 0));
			return;
		}
		let cancelled = false;
		const load = async () => {
			const { data } = await supabase.from("public_help_counts").select("given_count, received_count").eq("user_id", userId).maybeSingle();
			if (cancelled || !data) return;
			setLabel(helpCountsLabel(data.given_count || 0, data.received_count || 0));
		};
		load();
		return () => {
			cancelled = true;
		};
	}, [
		userId,
		provided,
		counts?.given_count,
		counts?.received_count
	]);
	if (!label) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: `text-xs font-semibold text-primary ${className}`,
		children: label
	});
};
//#endregion
export { HelpCounts as t };
