import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { o as getTier, t as BADGE_DEFINITIONS } from "./badge-definitions-qqf3Jq7o.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/BadgeSceauLarge-DJ56bm2w.js
var import_jsx_runtime = require_jsx_runtime();
function TierRingLarge({ tier }) {
	if (tier === "bronze") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
		cx: "50",
		cy: "50",
		r: "43.5",
		fill: "none",
		stroke: "#8B7355",
		strokeWidth: "2",
		opacity: "0.65"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
		cx: "50",
		cy: "50",
		r: "41",
		fill: "none",
		stroke: "#8B7355",
		strokeWidth: "0.5",
		opacity: "0.25"
	})] });
	if (tier === "silver") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
		cx: "50",
		cy: "50",
		r: "43.5",
		fill: "none",
		stroke: "#C0C0C0",
		strokeWidth: "2.5",
		opacity: "0.9"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
		cx: "50",
		cy: "50",
		r: "41",
		fill: "none",
		stroke: "#E0E0E0",
		strokeWidth: "0.5",
		opacity: "0.3"
	})] });
	if (tier === "gold") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "50",
			cy: "50",
			r: "44.5",
			fill: "none",
			stroke: "#D4AF37",
			strokeWidth: "1.5",
			opacity: "0.5"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "50",
			cy: "50",
			r: "43",
			fill: "none",
			stroke: "#D4AF37",
			strokeWidth: "3",
			opacity: "0.95"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "50",
			cy: "50",
			r: "41",
			fill: "none",
			stroke: "#FFE27A",
			strokeWidth: "0.5",
			opacity: "0.35"
		})
	] });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
		cx: "50",
		cy: "50",
		r: "43.5",
		fill: "none",
		stroke: "#9E9E9E",
		strokeWidth: "2.5",
		opacity: "0.9"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
		cx: "50",
		cy: "50",
		r: "41",
		fill: "none",
		stroke: "#B0B0B0",
		strokeWidth: "0.5",
		opacity: "0.3"
	})] });
}
function BadgeSceauLarge({ id, active = true, size = 96, className = "" }) {
	const def = BADGE_DEFINITIONS[id];
	if (!def) return null;
	const tier = getTier(id, 1);
	const arcId = `arc-${id}-${size}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 100 100",
		width: size,
		height: size,
		xmlns: "http://www.w3.org/2000/svg",
		className,
		"aria-label": def.label,
		style: {
			display: "block",
			filter: !active ? "grayscale(100%)" : void 0,
			opacity: !active ? .3 : 1
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("defs", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				id: arcId,
				d: "M 12 50 A 38 38 0 0 1 88 50",
				fill: "none"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("radialGradient", {
				id: `glow-${id}-${size}`,
				cx: "50%",
				cy: "45%",
				r: "50%",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
					offset: "0%",
					stopColor: def.iconColor,
					stopOpacity: "0.12"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
					offset: "100%",
					stopColor: def.iconColor,
					stopOpacity: "0"
				})]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "51",
				cy: "52",
				rx: "43",
				ry: "43",
				fill: "rgba(0,0,0,0.12)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "50",
				cy: "50",
				r: "44",
				fill: def.bg
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "50",
				cy: "50",
				r: "38",
				fill: `url(#glow-${id}-${size})`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "50",
				cy: "50",
				r: "42",
				fill: "none",
				stroke: def.iconColor,
				strokeWidth: "2",
				strokeDasharray: "3.5 2.5",
				opacity: "0.5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "50",
				cy: "50",
				r: "38.5",
				fill: "none",
				stroke: def.iconColor,
				strokeWidth: "0.8",
				opacity: "0.2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
				fill: def.iconColor,
				fontSize: "7",
				fontFamily: "system-ui, sans-serif",
				fontWeight: "700",
				letterSpacing: "1.8",
				opacity: "0.85",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textPath", {
					href: `#${arcId}`,
					startOffset: "50%",
					textAnchor: "middle",
					children: def.labelArc
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
				transform: "translate(30, 36) scale(0.9)",
				dangerouslySetInnerHTML: { __html: def.svgIcon }
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TierRingLarge, { tier })
		]
	});
}
//#endregion
export { BadgeSceauLarge as t };
