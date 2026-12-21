import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { t as Check } from "../_libs/lucide-react31.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ChipSelect-CxcT3Aqa.js
var import_jsx_runtime = require_jsx_runtime();
var ChipSelect = ({ options, selected, onChange, className, ariaLabelledBy, ariaLabel, disabled = false, labels }) => {
	const toggle = (option) => {
		onChange(selected.includes(option) ? selected.filter((s) => s !== option) : [...selected, option]);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "group",
		"aria-labelledby": ariaLabelledBy,
		"aria-label": ariaLabelledBy ? void 0 : ariaLabel,
		className: cn("flex flex-wrap gap-2", className),
		children: options.map((option) => {
			const isSelected = selected.includes(option);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => toggle(option),
				disabled,
				"aria-pressed": isSelected,
				className: cn("inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-full text-sm font-medium transition-all border", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", disabled && "opacity-50 cursor-not-allowed", isSelected ? "bg-pastel-sage text-pastel-sage-ink border-primary gap-1.5" : "bg-background text-foreground border-border hover:border-primary/50"),
				children: [isSelected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
					className: "h-4 w-4 shrink-0",
					"aria-hidden": true
				}), labels?.[option] ?? option]
			}, option);
		})
	});
};
//#endregion
export { ChipSelect as t };
