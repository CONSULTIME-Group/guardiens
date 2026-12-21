import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as AffinityMissingCTA } from "./AffinityMissingCTA-DN3ZJjp5.mjs";
import { n as useViewerOwnerForAffinity } from "./useViewerOwnerForAffinity-DQiTOAk4.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/OwnerAffinityBanner-e7LR1zQs.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Bandeau d'incitation côté propriétaire : si le profil owner du visiteur
* est incomplet, propose de le compléter pour activer le score d'affinité
* sur la liste de gardiens. Affiché 1×/session (dédup interne du CTA).
*/
var OwnerAffinityBanner = ({ context = "search_owner_listing", editHref = "/owner-profile?section=rules", className }) => {
	const { owner, loading } = useViewerOwnerForAffinity();
	if (loading || !owner) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AffinityMissingCTA, {
			side: "owner",
			profile: owner,
			context,
			scope: "list",
			editHref
		})
	});
};
//#endregion
export { OwnerAffinityBanner as t };
