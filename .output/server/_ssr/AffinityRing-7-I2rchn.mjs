import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { n as PopoverContent, r as PopoverTrigger, t as Popover } from "./popover-Bj1dH3EN.mjs";
import { t as AffinityDetailsPopoverContent } from "./AffinityDetailsPopoverContent-xvZ-1U8j.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AffinityRing-7-I2rchn.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Ring d'affinité premium partagé, extrait de SitterMatchSection (vague 2).
*
* Utilisé côté gardien (rencontre) ET côté propriétaire (star candidature)
* pour ne jamais dupliquer le calcul visuel : même dégradé, même piste,
* même animation, même popover d'explication.
*
* Signature : gradient linéaire pin -> olive -> or (inchangé dans les deux thèmes),
* piste adossée au token --affinity-ring-track (crème en light, muted en dark).
* Animation strokeDashoffset au montage (360 ms), respectée si
* prefers-reduced-motion. Popover d'explication au clic si `result` fourni.
*/
var AffinityRing = ({ score, result, size = 70 }) => {
	const stroke = 7;
	const r = (size - stroke) / 2;
	const c = 2 * Math.PI * r;
	const clamped = Math.max(0, Math.min(100, Math.round(score)));
	const finalOffset = c - clamped / 100 * c;
	const prefersReducedMotion = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
	const [mounted, setMounted] = (0, import_react.useState)(prefersReducedMotion);
	(0, import_react.useEffect)(() => {
		if (prefersReducedMotion) return;
		const raf = requestAnimationFrame(() => setMounted(true));
		return () => cancelAnimationFrame(raf);
	}, [prefersReducedMotion]);
	const offset = mounted ? finalOffset : c;
	const gradId = `matchRingGrad-${size}`;
	const centerFontSize = Math.round(size * .24);
	const ringSvg = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		width: size,
		height: size,
		viewBox: `0 0 ${size} ${size}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
			id: gradId,
			x1: "0",
			y1: "0",
			x2: "1",
			y2: "1",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
					offset: "0%",
					stopColor: "#2C6D50"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
					offset: "55%",
					stopColor: "#7C8A45"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
					offset: "100%",
					stopColor: "#C8A24B"
				})
			]
		}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
			transform: `rotate(-90 ${size / 2} ${size / 2})`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: size / 2,
				cy: size / 2,
				r,
				fill: "none",
				stroke: "hsl(var(--affinity-ring-track))",
				strokeWidth: stroke
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: size / 2,
				cy: size / 2,
				r,
				fill: "none",
				stroke: `url(#${gradId})`,
				strokeWidth: stroke,
				strokeLinecap: "round",
				strokeDasharray: c,
				strokeDashoffset: offset,
				style: { transition: prefersReducedMotion ? "none" : "stroke-dashoffset 360ms cubic-bezier(0,0,.2,1)" }
			})]
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "absolute inset-0 flex flex-col items-center justify-center pointer-events-none",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "font-heading text-primary",
			style: {
				fontSize: `${centerFontSize}px`,
				lineHeight: 1,
				fontWeight: 600
			},
			children: [
				clamped,
				" ",
				"%"
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-muted-foreground uppercase",
			style: {
				fontSize: "7.5px",
				letterSpacing: "0.12em",
				marginTop: "2px"
			},
			children: "Affinité"
		})]
	})] });
	if (!result) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "img",
		"aria-label": `Affinité ${clamped} pour cent, calculée sur vos préférences communes`,
		className: "relative shrink-0",
		style: {
			width: size,
			height: size
		},
		children: ringSvg
	});
	const blockLink = (e) => {
		e.preventDefault();
		e.stopPropagation();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Popover, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		onClick: blockLink,
		className: "inline-flex shrink-0",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopoverTrigger, {
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				"aria-label": `Affinité ${clamped} pour cent, voir le détail du score.`,
				className: "relative rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 cursor-pointer",
				style: {
					width: size,
					height: size,
					minWidth: 44,
					minHeight: 44
				},
				children: ringSvg
			})
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopoverContent, {
		side: "bottom",
		align: "start",
		sideOffset: 8,
		avoidCollisions: true,
		collisionPadding: 12,
		className: "w-[300px] p-3 z-50",
		onOpenAutoFocus: (e) => e.preventDefault(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AffinityDetailsPopoverContent, {
			result,
			displayScore: clamped
		})
	})] });
};
//#endregion
export { AffinityRing as t };
