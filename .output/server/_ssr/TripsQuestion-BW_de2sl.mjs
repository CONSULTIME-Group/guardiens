import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Car } from "../_libs/lucide-react27.mjs";
import { t as Footprints } from "../_libs/lucide-react68.mjs";
import { t as IdCard } from "../_libs/lucide-react85.mjs";
import { i as tripsColumns, r as tripsAnswerOf, t as TRIPS_OPTIONS } from "./trips-BAJy0u1J.mjs";
import { t as OptionCards } from "./OptionCards-CiA8vwpw.mjs";
import { t as FieldRole } from "./FieldRole-DZ12ug8H.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/TripsQuestion-BW_de2sl.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TRIPS_ICONS = {
	own_vehicle: Car,
	license_only: IdCard,
	other_means: Footprints
};
var TRIPS_DESCRIPTIONS = { other_means: "À pied, à vélo, en transports" };
/** Les trois réponses en cartes, libellés de src/lib/trips.ts (design pastel du 10/11/2026). */
var TRIPS_CARDS = TRIPS_OPTIONS.map((o) => ({
	...o,
	icon: TRIPS_ICONS[o.value],
	description: TRIPS_DESCRIPTIONS[o.value]
}));
/**
* Question unique des trajets sur place, trois réponses (lot SC1).
* Même composant partout où la question se pose.
*/
var TripsQuestion = ({ value, onChange, label = "Pour vos trajets sur place", roleLine, roles, className }) => {
	const id = (0, import_react.useId)();
	const answer = tripsAnswerOf(value) ?? "";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: className ?? "space-y-2.5",
		"data-field": "trips",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				id: `${id}-trips`,
				className: "text-base font-medium leading-snug text-foreground",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OptionCards, {
				ariaLabelledBy: `${id}-trips`,
				options: TRIPS_CARDS,
				value: answer,
				onChange: (v) => onChange(tripsColumns(v || null))
			}),
			roleLine && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: roleLine
			}),
			roles && roles.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldRole, { roles })
		]
	});
};
//#endregion
export { TripsQuestion as t };
