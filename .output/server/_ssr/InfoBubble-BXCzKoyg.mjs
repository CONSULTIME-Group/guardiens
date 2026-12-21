import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { n as PopoverContent, r as PopoverTrigger, t as Popover } from "./popover-Bj1dH3EN.mjs";
import { t as useMatchMedia } from "./useMatchMedia-Dhhqi9pi.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/InfoBubble-BXCzKoyg.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot INF1 (20/12/2026, fiche claude/lots/inf1-infobulles-profil-public-20-decembre-2026.md) :
* bulle d'explication commune du profil public. Même allure que la bulle du
* « i » du grade (GradeInfoButton) : fond foncé, 300 px, coins arrondis.
*
* - Ouverture : clic, toucher, Entrée ou Espace ; survol sur un écran à pointeur
*   fin (150 ms à l'ouverture, 200 ms à la fermeture, la bulle reste ouverte
*   tant que la souris est dessus).
* - Fermeture : Échap, toucher ailleurs, sortie du survol.
* - Une seule bulle ouverte à la fois sur la page (événement INFO_BUBBLE_EVENT).
*/
var INFO_BUBBLE_EVENT = "guardiens:info-bubble-open";
var FINE_POINTER = "(hover: hover) and (pointer: fine)";
var BUBBLE_CLASS = "w-[300px] max-w-[calc(100vw-24px)] rounded-2xl border-0 bg-foreground p-[18px] text-background shadow-lg";
/** En-tête de bulle, petites capitales. */
function BubbleTitle({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-[12px] font-bold uppercase tracking-[0.08em] opacity-80",
		children
	});
}
/** Texte de bulle. */
function BubbleText({ children, first = false }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: `${first ? "" : "mt-2 "}text-[14px] leading-relaxed`,
		children
	});
}
function InfoBubble({ trigger, children, testId, align = "start", side, compact = false }) {
	const id = (0, import_react.useId)();
	const [open, setOpen] = (0, import_react.useState)(false);
	const fine = useMatchMedia(FINE_POINTER);
	const openTimer = (0, import_react.useRef)(null);
	const hovering = (0, import_react.useRef)(false);
	const byHover = (0, import_react.useRef)(false);
	const escaping = (0, import_react.useRef)(false);
	const closeTimer = (0, import_react.useRef)(null);
	const clearTimers = () => {
		if (openTimer.current !== null) window.clearTimeout(openTimer.current);
		if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
		openTimer.current = null;
		closeTimer.current = null;
	};
	const change = (0, import_react.useCallback)((next) => {
		if (!next) byHover.current = false;
		setOpen(next);
		if (next && typeof window !== "undefined") window.dispatchEvent(new CustomEvent(INFO_BUBBLE_EVENT, { detail: id }));
	}, [id]);
	(0, import_react.useEffect)(() => {
		const onOther = (e) => {
			if (e.detail !== id) setOpen(false);
		};
		window.addEventListener(INFO_BUBBLE_EVENT, onOther);
		return () => window.removeEventListener(INFO_BUBBLE_EVENT, onOther);
	}, [id]);
	(0, import_react.useEffect)(() => () => clearTimers(), []);
	const hoverIn = () => {
		if (!fine) return;
		clearTimers();
		hovering.current = true;
		if (!open) openTimer.current = window.setTimeout(() => {
			byHover.current = true;
			change(true);
		}, 150);
	};
	const hoverOut = () => {
		if (!fine) return;
		hovering.current = false;
		clearTimers();
		closeTimer.current = window.setTimeout(() => setOpen(false), 200);
	};
	const onKeyDown = (e) => {
		if ((e.key === "Enter" || e.key === " ") && !(e.currentTarget instanceof HTMLButtonElement)) {
			e.preventDefault();
			change(!open);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Popover, {
		open,
		onOpenChange: (next) => {
			clearTimers();
			if (!next && fine && hovering.current && byHover.current && !escaping.current) {
				byHover.current = false;
				return;
			}
			escaping.current = false;
			change(next);
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopoverTrigger, {
			asChild: true,
			onMouseEnter: hoverIn,
			onMouseLeave: hoverOut,
			onKeyDown,
			children: trigger
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopoverContent, {
			align,
			side,
			className: compact ? `${BUBBLE_CLASS} w-auto min-w-[140px] px-4 py-3` : BUBBLE_CLASS,
			onMouseEnter: () => {
				if (fine) {
					hovering.current = true;
					clearTimers();
				}
			},
			onOpenAutoFocus: (e) => {
				if (byHover.current) e.preventDefault();
			},
			onEscapeKeyDown: () => {
				escaping.current = true;
			},
			onMouseLeave: hoverOut,
			"data-testid": testId,
			children
		})]
	});
}
//#endregion
export { BubbleTitle as n, InfoBubble as r, BubbleText as t };
