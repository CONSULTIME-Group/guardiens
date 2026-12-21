import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as PROPRIO_BADGE_IDS, n as GARDIEN_BADGE_IDS, t as BADGE_DEFINITIONS } from "./badge-definitions-qqf3Jq7o.mjs";
import { t as BadgeSceau } from "./BadgeSceau-Clg7Droz.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/BadgeSelector-GTXSba3E.js
var import_jsx_runtime = require_jsx_runtime();
function BadgeSelector({ target, selected, onChange, max = 3 }) {
	const ids = target === "gardien" ? GARDIEN_BADGE_IDS : PROPRIO_BADGE_IDS;
	const toggle = (id) => {
		if (selected.includes(id)) onChange(selected.filter((x) => x !== id));
		else {
			if (selected.length >= max) return;
			onChange([...selected, id]);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-baseline justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm font-medium",
					children: [
						"Attribuer des écussons",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-muted-foreground font-normal",
							children: [
								"(optionnel, jusqu'à ",
								max,
								")"
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-xs text-muted-foreground",
					children: [
						selected.length,
						"/",
						max
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: "Mettez en valeur ce qui a particulièrement marqué cette garde."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-3 sm:grid-cols-4 gap-3",
				children: ids.map((id) => {
					const def = BADGE_DEFINITIONS[id];
					if (!def) return null;
					const isSelected = selected.includes(id);
					const disabled = !isSelected && selected.length >= max;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => toggle(id),
						disabled,
						"aria-pressed": isSelected,
						className: `relative flex flex-col items-center gap-1.5 p-2 rounded-xl border-2 transition-all text-center ${isSelected ? "border-primary bg-primary/5 shadow-sm" : disabled ? "border-border opacity-40 cursor-not-allowed" : "border-border hover:border-primary/40 hover:bg-accent/30"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "pointer-events-none",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BadgeSceau, {
									id,
									count: 1,
									active: true,
									size: "compact",
									showCount: false
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] leading-tight font-medium line-clamp-2",
								children: def.label
							}),
							isSelected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "absolute top-1 right-1 w-4 h-4 rounded-full bg-primary flex items-center justify-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
									className: "h-2.5 w-2.5 text-primary-foreground",
									fill: "none",
									viewBox: "0 0 24 24",
									stroke: "currentColor",
									strokeWidth: 3,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										strokeLinecap: "round",
										strokeLinejoin: "round",
										d: "M5 13l4 4L19 7"
									})
								})
							})
						]
					}, id);
				})
			})
		]
	});
}
//#endregion
export { BadgeSelector as t };
