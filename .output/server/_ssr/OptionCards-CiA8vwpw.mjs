import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/OptionCards-CiA8vwpw.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Choix unique en cartes pleine largeur (lot SC1, design pastel du 10/11/2026).
* Pour les questions courtes à fort enjeu (trajets, voiture nécessaire) :
* une carte par réponse, icône, cible de 56 px, sémantique radiogroup.
* Même comportement clavier que RadioChipGroup.
*/
var OptionCards = ({ options, value, onChange, ariaLabelledBy, ariaLabel, disabled = false, className }) => {
	const baseId = (0, import_react.useId)();
	const selectedIndex = Math.max(0, options.findIndex((o) => o.value === value));
	const handleKeyDown = (e, index) => {
		if (disabled) return;
		let next = -1;
		if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (index + 1) % options.length;
		if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (index - 1 + options.length) % options.length;
		if (next === -1) return;
		e.preventDefault();
		onChange(options[next].value);
		e.currentTarget.closest("[role=\"radiogroup\"]")?.querySelectorAll("[role=\"radio\"]")[next]?.focus();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "radiogroup",
		"aria-labelledby": ariaLabelledBy,
		"aria-label": ariaLabelledBy ? void 0 : ariaLabel,
		className: cn("flex flex-col gap-2", className),
		children: options.map((o, index) => {
			const selected = o.value === value;
			const Icon = o.icon;
			const labelId = `${baseId}-l${index}`;
			const descId = `${baseId}-d${index}`;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				role: "radio",
				"aria-checked": selected,
				"aria-labelledby": labelId,
				"aria-describedby": o.description ? descId : void 0,
				tabIndex: index === selectedIndex ? 0 : -1,
				onClick: () => onChange(selected ? "" : o.value),
				onKeyDown: (e) => handleKeyDown(e, index),
				disabled,
				className: cn("flex w-full min-h-14 items-center gap-3 rounded-2xl border-[1.5px] px-3.5 py-2.5 text-left transition-colors", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", disabled && "opacity-50 cursor-not-allowed", selected ? "border-primary bg-pastel-sage" : "border-border bg-card hover:border-primary/40"),
				children: [
					Icon && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": true,
						className: cn("inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full", selected ? "bg-card text-pastel-sage-ink" : "bg-pastel-sage text-pastel-sage-ink"),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-[18px] w-[18px]" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex min-w-0 flex-1 flex-col",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							id: labelId,
							className: cn("text-base leading-snug text-foreground", selected && "font-semibold"),
							children: o.label
						}), o.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							id: descId,
							className: "text-sm text-muted-foreground",
							children: o.description
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": true,
						className: cn("inline-flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border-2", selected ? "border-primary" : "border-muted-foreground/40"),
						children: selected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-2.5 w-2.5 rounded-full bg-primary" })
					})
				]
			}, o.value);
		})
	});
};
//#endregion
export { OptionCards as t };
