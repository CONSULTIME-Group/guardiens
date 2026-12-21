import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { n as MODERATION_RULES, r as MODERATION_RULE_GROUP_LABELS } from "./moderation-rules-BAypOQOm.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ModerationRuleSelect-DTAU_dhr.js
var import_jsx_runtime = require_jsx_runtime();
var GROUPS = [
	"7",
	"10",
	"11.4"
];
var ModerationRuleSelect = ({ id, value, onChange, disabled, groups = GROUPS }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
	id,
	value,
	disabled,
	onChange: (e) => onChange(e.target.value),
	className: "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
		value: "",
		children: "Choisir la règle appliquée"
	}), groups.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("optgroup", {
		label: MODERATION_RULE_GROUP_LABELS[g],
		children: MODERATION_RULES.filter((r) => r.group === g).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
			value: r.id,
			children: r.label
		}, r.id))
	}, g))]
});
//#endregion
export { ModerationRuleSelect as t };
