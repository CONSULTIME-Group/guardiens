import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { n as reviewDateParts } from "./reviewDates-PbEaHzIk.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ReviewDatesText-VOp72J4E.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot J2d (CGU 9.7) : période de la garde et date de l'avis, côte à côte.
* « Garde du 3 au 10 août 2026 · Avis du 12 août 2026 ». Un avis sans garde
* (entraide) garde sa seule date.
*/
var ReviewDatesText = ({ review, className }) => {
	const { period, deposit } = reviewDateParts(review);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className,
		children: [period && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			"data-review-period": "",
			children: [period, " · "]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			"data-review-deposit": "",
			children: deposit
		})]
	});
};
//#endregion
export { ReviewDatesText as t };
