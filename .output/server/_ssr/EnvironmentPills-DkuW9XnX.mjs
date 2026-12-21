import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { n as useToast } from "./use-toast-KrvZ-dr_.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/EnvironmentPills-DkuW9XnX.js
var import_jsx_runtime = require_jsx_runtime();
var ENV_OPTIONS = [
	{
		key: "ville",
		label: "Ville"
	},
	{
		key: "campagne",
		label: "Campagne"
	},
	{
		key: "montagne",
		label: "Montagne"
	},
	{
		key: "lac",
		label: "Lac"
	},
	{
		key: "mer",
		label: "Bord de mer"
	},
	{
		key: "vignes",
		label: "Vignes"
	},
	{
		key: "foret",
		label: "Forêt"
	}
];
/** Référentiel unique des environnements propriétaire (source de vérité). */
var ENV_KEYS = ENV_OPTIONS.map((o) => o.key);
var ENV_LABEL_MAP = {
	ville: "Ville",
	campagne: "Campagne",
	montagne: "Montagne",
	lac: "Lac",
	mer: "Bord de mer",
	vignes: "Vignes",
	foret: "Forêt"
};
var EnvironmentPills = ({ selected, onChange, readOnly = false, maxVisible }) => {
	const { toast } = useToast();
	const atMax = selected.length >= 3;
	if (readOnly) {
		const visible = maxVisible ? selected.slice(0, maxVisible) : selected;
		const extra = maxVisible && selected.length > maxVisible ? selected.length - maxVisible : 0;
		if (selected.length === 0) return null;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex gap-2 flex-wrap",
			children: [visible.map((env) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "bg-muted text-muted-foreground rounded-full px-3 py-1 text-xs",
				children: ENV_LABEL_MAP[env] || env
			}, env)), extra > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "text-muted-foreground text-xs self-center",
				children: ["+", extra]
			})]
		});
	}
	const toggle = (key) => {
		if (selected.includes(key)) onChange(selected.filter((k) => k !== key));
		else if (atMax) toast({
			title: "Maximum 3 environnements",
			variant: "destructive"
		});
		else onChange([...selected, key]);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex flex-wrap gap-2",
		children: ENV_OPTIONS.map(({ key, label }) => {
			const isSelected = selected.includes(key);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => toggle(key),
				className: `rounded-full px-4 py-2 text-sm transition-colors ${isSelected ? "bg-primary text-primary-foreground font-medium cursor-pointer" : atMax && !isSelected ? "border border-border bg-card text-muted-foreground opacity-40 cursor-not-allowed" : "border border-border bg-card text-muted-foreground cursor-pointer hover:border-primary"}`,
				children: label
			}, key);
		})
	});
};
//#endregion
export { EnvironmentPills as n, ENV_KEYS as t };
