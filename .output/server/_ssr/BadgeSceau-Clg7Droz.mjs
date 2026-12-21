import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { i as TooltipTrigger, n as TooltipContent, r as TooltipProvider, t as Tooltip } from "./tooltip-qyu3b7-h.mjs";
import { o as getTier, s as isBadgeActive, t as BADGE_DEFINITIONS } from "./badge-definitions-qqf3Jq7o.mjs";
import { t as BadgeSceauLarge } from "./BadgeSceauLarge-DJ56bm2w.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/BadgeSceau-Clg7Droz.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TIER_COLORS = {
	bronze: {
		stroke: "#CD7F32",
		width: 1.5
	},
	silver: {
		stroke: "#C0C0C0",
		width: 2
	},
	gold: {
		stroke: "#D4AF37",
		width: 2.5,
		glow: "#FFE27A"
	},
	steel: {
		stroke: "#8A8A8A",
		width: 2
	}
};
function TierRing({ tier, r }) {
	const t = TIER_COLORS[tier];
	if (tier === "gold") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
		cx: "26",
		cy: "26",
		r,
		fill: "none",
		stroke: t.stroke,
		strokeWidth: t.width
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
		cx: "26",
		cy: "26",
		r: r + 2,
		fill: "none",
		stroke: t.glow,
		strokeWidth: "0.5",
		opacity: "0.5"
	})] });
	if (tier === "steel") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
		cx: "26",
		cy: "26",
		r,
		fill: "none",
		stroke: t.stroke,
		strokeWidth: t.width,
		strokeDasharray: "3 2"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
		cx: "26",
		cy: "26",
		r,
		fill: "none",
		stroke: t.stroke,
		strokeWidth: t.width
	});
}
function BadgeSceau({ id, count = 1, active, size = "normal", showCount = true, showLabel = false, className = "", obtainedAt, showObtainedMonth = false, wrapLabel = false }) {
	const [dialogOpen, setDialogOpen] = (0, import_react.useState)(false);
	const def = BADGE_DEFINITIONS[id];
	const sz = size === "normal" ? 52 : 40;
	if (!def) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className,
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
			width: sz,
			height: sz,
			viewBox: "0 0 52 52",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "26",
				cy: "26",
				r: "22",
				fill: "hsl(var(--muted))"
			})
		})
	});
	const isActive = active !== void 0 ? active : obtainedAt ? isBadgeActive(id, obtainedAt) : true;
	const tier = getTier(id, count);
	const showPastille = showCount && count > 1 && size === "normal";
	const pastilleLabel = count > 99 ? "99+" : `×${count}`;
	const dateLabel = obtainedAt ? format(new Date(obtainedAt), "d MMMM yyyy", { locale: fr }) : null;
	const monthLabel = obtainedAt ? format(new Date(obtainedAt), "MMMM yyyy", { locale: fr }) : null;
	const accessibleLabel = `${def.label}${count > 1 ? `, obtenu ${count} fois` : ""}${isActive ? "" : " (expiré)"}`;
	const svgElement = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		"aria-label": accessibleLabel,
		"aria-haspopup": "dialog",
		className: `relative inline-flex flex-col items-center cursor-pointer group bg-transparent border-0 p-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${className}`,
		style: { width: showLabel ? void 0 : sz },
		onClick: () => setDialogOpen(true),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative",
			style: {
				width: sz,
				height: sz
			},
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				width: sz,
				height: sz,
				viewBox: "0 0 52 52",
				"aria-hidden": "true",
				focusable: "false",
				className: "transition-all duration-300 group-hover:scale-110",
				style: {
					filter: isActive ? "none" : "grayscale(80%) brightness(1.1)",
					opacity: isActive ? 1 : .4
				},
				children: [
					isActive && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "27",
						cy: "27",
						r: "22",
						fill: "rgba(0,0,0,0.08)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "26",
						cy: "26",
						r: "22",
						fill: def.bg
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "26",
						cy: "26",
						r: "18",
						fill: "none",
						stroke: def.iconColor,
						strokeWidth: "0.5",
						opacity: "0.15"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
						transform: "translate(6, 6)",
						dangerouslySetInnerHTML: { __html: def.svgIcon }
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TierRing, {
						tier,
						r: 24
					})
				]
			}), showPastille && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				"aria-hidden": "true",
				className: "absolute -top-1 -right-1 flex items-center justify-center rounded-full text-[10px] font-bold leading-none shadow-sm",
				style: {
					width: 18,
					height: 18,
					backgroundColor: def.bg,
					color: def.iconColor,
					border: `1.5px solid ${def.iconColor}`
				},
				children: pastilleLabel
			})]
		}), (showLabel || showObtainedMonth) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: `mt-1 flex flex-col items-center text-center leading-tight ${wrapLabel ? "max-w-[92px]" : "max-w-[56px]"}`,
			children: [showLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				"aria-hidden": "true",
				title: wrapLabel ? void 0 : def.label,
				className: `text-[10px] font-medium ${wrapLabel ? "" : "w-full truncate"}`,
				style: { color: isActive ? "hsl(var(--foreground))" : "hsl(var(--muted-foreground))" },
				children: def.label
			}), showObtainedMonth && monthLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mt-0.5 text-[10px] text-muted-foreground capitalize",
				children: monthLabel
			})]
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TooltipProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tooltip, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TooltipTrigger, {
		asChild: true,
		children: svgElement
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TooltipContent, {
		side: "top",
		className: "max-w-[220px] text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-semibold text-sm",
			children: def.label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground mt-1",
			children: def.tooltip
		})]
	})] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: dialogOpen,
		onOpenChange: setDialogOpen,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-sm p-6 sm:p-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
					className: "sr-only",
					children: def.label
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
					className: "sr-only",
					children: def.tooltip
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col items-center text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex justify-center pt-4 pb-5 shrink-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BadgeSceauLarge, {
								id,
								size: 96
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-heading font-bold text-lg leading-snug px-2 mb-3 hyphens-auto w-full max-w-full",
							style: {
								overflowWrap: "anywhere",
								wordBreak: "break-word"
							},
							children: def.label
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground leading-relaxed mb-3 max-w-full",
							style: {
								overflowWrap: "anywhere",
								wordBreak: "break-word"
							},
							children: def.tooltip
						}),
						count > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm font-semibold mb-1",
							style: { color: def.iconColor },
							children: [
								"Obtenu ",
								count,
								" fois"
							]
						}),
						dateLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground/70 italic mb-2",
							children: ["Dernière obtention : ", dateLabel]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-medium",
							style: { color: isActive ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))" },
							children: isActive ? "Actif" : "Expiré"
						})
					]
				})
			]
		})
	})] });
}
//#endregion
export { BadgeSceau as t };
