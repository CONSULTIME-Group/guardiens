import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, r as Navigate, t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { r as isLookOn } from "./lookPreview-BVTqDLEb.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as ChevronDown } from "../_libs/lucide-react32.mjs";
import { t as require_react_dom } from "../_libs/react-dom.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { t as Switch } from "./switch-JMM3RlDN.mjs";
import { t as useAdmin } from "./useAdmin-Ce4K94I0.mjs";
import { t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
import { t as useIsMobile } from "./use-mobile-BHjt32rF.mjs";
import { s as openGoogleReview } from "./googleReview-Bxs5RQE-.mjs";
import { t as formatFirstName } from "./formatFirstName-BSQ3QQx9.mjs";
import { a as useMyGrade, i as useKeysEnabled, o as useMyQuests, r as useKeysActions } from "./useKeysGrades-Bz7u7-47.mjs";
import { c as gradeDef, d as gradeTitle, n as GRADES_PAGE_PATH, o as emblemSrc, s as gradeConditions } from "./keysGrades-guDFvJqy.mjs";
import { l as seasonName, u as seasonPostmark } from "./keysCoin-siIOJva-.mjs";
import { C as gradeTrack, S as gradeTitleParts, T as nextGradeLine, _ as coinBonusLine, a as FIRST_GESTURE_EYEBROW, b as gradeCriteria, c as GOOGLE_LINE, d as PROFILE_PREVIEW_CAPTION, f as PROFILE_PREVIEW_NOTE, g as TROUSSEAU_SUB, h as SOON, i as COIN_ACTION, l as GOOGLE_LINE_DONE_KEY, m as REWARDS_LINKS, n as CARNET_LABEL, o as FIRST_GESTURE_MORE, p as REWARDS_INTRO, r as CARNET_PATH, s as FIRST_GESTURE_TITLE, t as ALBUM_SUB, u as GRADE_RULE, v as coinChallengeTitle, w as mergeBareme, y as firstGesturePaths } from "./keysCarnet-CUhKZgy4.mjs";
import { a as sortedQuests, c as questHref, l as questWhy, n as CarnetSection, o as useCarnet, s as hasQuests, t as BROWN } from "./Carnet-vthtaUPZ.mjs";
import { a as ownerPendantLine, c as speciesChips, d as teamLine, i as menagerieProfileLine, l as speciesImage, n as cardImage, o as recordLines, r as groupStamps, s as sinceLabel, u as stampImage } from "./keysMenagerie-BsFXwPyA.mjs";
import { c as useMySeasonStamps, i as StampWithPostmark, n as SEASON_INK_BROWN, r as SeasonCircles, s as useMyCoin } from "./useKeysCoin-BD8G4Yix.mjs";
import { C as useKeysWelcome, S as tourSteps, _ as presentSteps, a as TOUR_END_TITLE, b as startCardVisible, c as TOUR_NEXT, d as TOUR_SKIP, i as TOUR_END_TEXT, l as TOUR_PARAM, m as bubblePlacement, n as TOUR_DONE, o as TOUR_EYEBROW, r as TOUR_END_STAY, u as TOUR_RELAUNCH, v as spotlightRect, x as tourEndAction, y as startBecause } from "./keysTour-67nzxZpY.mjs";
import { a as useMyRewards, i as useMyMenagerie, u as useRewardsSettings } from "./useKeysRewards-Dww7XQMx.mjs";
import { t as FranceStampsMap } from "./FranceStampsMap-CLOwwW6M.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Recompenses--ZS2TnMq.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var import_react_dom = /* @__PURE__ */ __toESM(require_react_dom());
/**
* Lot LANC1 (13/12/2026, maquettes « Lancement du 13/12 », « Ok go » de
* Jérémie) : visite guidée du centre de récompenses, commentée par Alma.
* Chaque bloc est mis en lumière tour à tour, le reste de la page assombri.
* Au téléphone la bulle se pose en bas, à l'ordinateur à côté du bloc.
* Lancée par ?visite=1 (fenêtre d'annonce, email) ou par « Revoir la visite ».
*/
var ALMA = "/alma.png";
var MOBILE_QUERY = "(max-width: 767px)";
var TOUR_START_EVENT = "guardiens:keys-tour";
function prefersReducedMotion() {
	try {
		return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	} catch {
		return false;
	}
}
/** Relance depuis un bouton de la page. */
function startKeysTour() {
	window.dispatchEvent(new CustomEvent(TOUR_START_EVENT));
}
function KeysTour({ level, ready }) {
	const [params, setParams] = useSearchParams();
	const [active, setActive] = (0, import_react.useState)(false);
	const [index, setIndex] = (0, import_react.useState)(0);
	const [ended, setEnded] = (0, import_react.useState)(false);
	const [rect, setRect] = (0, import_react.useState)(null);
	const [viewport, setViewport] = (0, import_react.useState)({
		w: 0,
		h: 0,
		mobile: false
	});
	const bubbleRef = (0, import_react.useRef)(null);
	const nextRef = (0, import_react.useRef)(null);
	const [bubbleH, setBubbleH] = (0, import_react.useState)(260);
	const sourceRef = (0, import_react.useRef)("page");
	const steps = (0, import_react.useMemo)(() => {
		if (!active || typeof document === "undefined") return [];
		return presentSteps(tourSteps(level), (s) => !!document.querySelector(s));
	}, [active, level]);
	const start = (0, import_react.useCallback)((source) => {
		sourceRef.current = source;
		setIndex(0);
		setEnded(false);
		setActive(true);
		trackEvent("keys_tour_started", { metadata: { source } });
	}, []);
	(0, import_react.useEffect)(() => {
		if (!ready || active || params.get("visite") !== "1") return;
		const source = params.get("utm_source") === "email" ? "email" : "annonce";
		const t = window.setTimeout(() => {
			start(source);
			const next = new URLSearchParams(params);
			next.delete(TOUR_PARAM);
			setParams(next, { replace: true });
		}, 350);
		return () => window.clearTimeout(t);
	}, [
		ready,
		active,
		params,
		setParams,
		start
	]);
	(0, import_react.useEffect)(() => {
		const onStart = () => start("relance");
		window.addEventListener(TOUR_START_EVENT, onStart);
		return () => window.removeEventListener(TOUR_START_EVENT, onStart);
	}, [start]);
	const step = steps[index];
	const total = steps.length;
	const measure = (0, import_react.useCallback)(() => {
		const vw = window.innerWidth;
		const vh = window.innerHeight;
		const mobile = (() => {
			try {
				return window.matchMedia(MOBILE_QUERY).matches;
			} catch {
				return vw < 768;
			}
		})();
		setViewport({
			w: vw,
			h: vh,
			mobile
		});
		if (!step) {
			setRect(null);
			return;
		}
		const el = document.querySelector(step.target);
		if (!el) {
			setRect(null);
			return;
		}
		const r = el.getBoundingClientRect();
		setRect({
			top: r.top,
			left: r.left,
			width: r.width,
			height: r.height
		});
	}, [step]);
	(0, import_react.useLayoutEffect)(() => {
		if (!active || ended || !step) return;
		if (!document.querySelector(step.target)) return;
		const offset = (() => {
			try {
				return window.matchMedia(MOBILE_QUERY).matches;
			} catch {
				return false;
			}
		})() ? 72 : 96;
		const bring = (behavior) => {
			const target = document.querySelector(step.target);
			if (!target) return;
			const top = target.getBoundingClientRect().top;
			if (Math.abs(top - offset) > 24) window.scrollTo({
				top: Math.max(0, top + window.scrollY - offset),
				behavior
			});
		};
		bring(prefersReducedMotion() ? "auto" : "smooth");
		trackEvent("keys_tour_step", { metadata: {
			step: index + 1,
			key: step.key
		} });
		const t1 = window.setTimeout(measure, 60);
		const t2 = window.setTimeout(() => {
			bring("auto");
			measure();
		}, 650);
		const t3 = window.setTimeout(() => {
			bring("auto");
			measure();
		}, 1400);
		return () => {
			window.clearTimeout(t1);
			window.clearTimeout(t2);
			window.clearTimeout(t3);
		};
	}, [
		active,
		ended,
		step,
		index,
		measure
	]);
	(0, import_react.useEffect)(() => {
		if (!active) return;
		const on = () => measure();
		window.addEventListener("scroll", on, { passive: true });
		window.addEventListener("resize", on);
		return () => {
			window.removeEventListener("scroll", on);
			window.removeEventListener("resize", on);
		};
	}, [active, measure]);
	(0, import_react.useLayoutEffect)(() => {
		if (bubbleRef.current) setBubbleH(bubbleRef.current.offsetHeight);
	});
	(0, import_react.useEffect)(() => {
		if (active) nextRef.current?.focus({ preventScroll: true });
	}, [
		active,
		index,
		ended
	]);
	(0, import_react.useEffect)(() => {
		if (active && !ended && total === 0) setActive(false);
	}, [
		active,
		ended,
		total
	]);
	const finish = (0, import_react.useCallback)((completed) => {
		trackEvent("keys_tour_done", { metadata: {
			completed,
			step: index + 1,
			source: sourceRef.current
		} });
		if (completed) {
			setEnded(true);
			return;
		}
		setActive(false);
	}, [index]);
	const next = (0, import_react.useCallback)(() => {
		if (index + 1 >= total) finish(true);
		else setIndex((i) => i + 1);
	}, [
		index,
		total,
		finish
	]);
	const back = (0, import_react.useCallback)(() => setIndex((i) => Math.max(0, i - 1)), []);
	(0, import_react.useEffect)(() => {
		if (!active) return;
		const onKey = (e) => {
			if (e.key === "Escape") {
				e.preventDefault();
				if (ended) setActive(false);
				else finish(false);
			} else if (!ended && e.key === "ArrowRight") {
				e.preventDefault();
				next();
			} else if (!ended && e.key === "ArrowLeft") {
				e.preventDefault();
				back();
			}
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [
		active,
		ended,
		next,
		back,
		finish
	]);
	if (!active || typeof document === "undefined") return null;
	const endAction = tourEndAction(level);
	const goEnd = () => {
		setActive(false);
		const el = document.querySelector(endAction.target);
		if (el) {
			const y = el.getBoundingClientRect().top + window.scrollY - 88;
			window.scrollTo({
				top: Math.max(0, y),
				behavior: prefersReducedMotion() ? "auto" : "smooth"
			});
		}
		trackEvent("keys_tour_end_clicked", { metadata: { target: endAction.target } });
	};
	if (ended) return (0, import_react_dom.createPortal)(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-[80] flex items-center justify-center bg-[rgba(29,27,22,0.58)] px-4",
		"data-testid": "keys-tour-end",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "keys-tour-end-title",
			className: "flex w-full max-w-[400px] flex-col items-center gap-3 rounded-[22px] bg-[#FBF6EC] px-6 pb-5 pt-6 text-center shadow-[0_12px_30px_rgba(30,25,20,0.3)]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: ALMA,
					alt: "",
					width: 72,
					height: 72,
					className: "h-[72px] w-[72px] rounded-full"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "keys-tour-end-title",
					className: "font-heading text-[26px] font-semibold leading-tight text-foreground",
					children: TOUR_END_TITLE
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[15.5px] leading-relaxed text-[#3D3A33]",
					children: TOUR_END_TEXT
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					ref: nextRef,
					type: "button",
					onClick: goEnd,
					className: "mt-1 inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-primary px-5 text-[15.5px] font-semibold text-primary-foreground hover:bg-primary/90",
					"data-testid": "keys-tour-end-action",
					children: endAction.label
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setActive(false),
					className: "inline-flex min-h-11 items-center px-2 text-[14.5px] text-muted-foreground underline underline-offset-4",
					children: TOUR_END_STAY
				})
			]
		})
	}), document.body);
	if (!step) return null;
	const { w: vw, h: vh, mobile } = viewport;
	const bw = Math.min(380, vw - 32);
	let spot = rect && vw ? spotlightRect(rect, vw, vh, bubbleH, mobile) : null;
	let place = spot && !mobile ? bubblePlacement(spot, vw, vh, bw, bubbleH) : null;
	if (rect && spot && place?.side === "inside") {
		spot = spotlightRect(rect, vw, vh, bubbleH + 16, true);
		place = bubblePlacement(spot, vw, vh, bw, bubbleH);
	}
	const dots = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		"aria-hidden": "true",
		className: "inline-flex items-center gap-[5px]",
		children: steps.map((s, k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "h-1.5 rounded-full",
			style: {
				width: k === index ? 18 : 6,
				background: k <= index ? "#2C6D50" : "#DCCDB6"
			}
		}, s.key))
	});
	const bubble = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: bubbleRef,
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "keys-tour-title",
		"aria-describedby": "keys-tour-text",
		"data-testid": "keys-tour-bubble",
		"data-step": step.key,
		className: `flex flex-col gap-2.5 bg-[#FBF6EC] px-5 pb-[22px] pt-5 ${mobile ? "fixed inset-x-0 bottom-[var(--cookie-banner-h,0px)] rounded-t-[24px] shadow-[0_-8px_28px_rgba(30,25,20,0.28)]" : "fixed rounded-[20px] shadow-[0_12px_30px_rgba(30,25,20,0.3)]"}`,
		style: mobile ? { paddingBottom: "max(22px, env(safe-area-inset-bottom))" } : {
			width: bw,
			top: place?.top ?? 24,
			left: place?.left ?? 24
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: ALMA,
					alt: "",
					width: 44,
					height: 44,
					className: "h-11 w-11 shrink-0 rounded-full"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-1 flex-col gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[12px] font-bold uppercase tracking-[0.1em] text-[#8A5D3B]",
						children: TOUR_EYEBROW(index + 1, total)
					}), dots]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "keys-tour-title",
				className: "font-heading text-[23px] font-semibold leading-tight text-foreground",
				children: step.title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				id: "keys-tour-text",
				"aria-live": "polite",
				className: "text-[15.5px] leading-relaxed text-[#3D3A33]",
				children: step.text
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-1.5 flex items-center justify-between gap-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => finish(false),
					className: "inline-flex min-h-11 items-center px-1 text-[14.5px] text-muted-foreground underline underline-offset-4",
					"data-testid": "keys-tour-skip",
					children: TOUR_SKIP
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "inline-flex gap-2",
					children: [index > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: back,
						className: "inline-flex min-h-[46px] items-center rounded-full border-[1.5px] border-[#D9C7B0] px-4 font-semibold text-foreground",
						"data-testid": "keys-tour-back",
						children: "Retour"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						ref: nextRef,
						type: "button",
						onClick: next,
						className: "inline-flex min-h-[46px] items-center rounded-full bg-primary px-[22px] font-semibold text-primary-foreground shadow-[0_6px_14px_rgba(44,109,80,0.24)] hover:bg-primary/90",
						"data-testid": "keys-tour-next",
						children: index + 1 >= total ? TOUR_DONE : TOUR_NEXT
					})]
				})]
			})
		]
	});
	return (0, import_react_dom.createPortal)(/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-[80]",
		"data-testid": "keys-tour",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				"aria-hidden": "true",
				className: "absolute inset-0",
				style: spot ? void 0 : { background: "rgba(29,27,22,0.64)" }
			}),
			spot && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				"aria-hidden": "true",
				"data-testid": "keys-tour-spotlight",
				className: "pointer-events-none fixed rounded-[24px] transition-all duration-300 motion-reduce:transition-none",
				style: {
					top: spot.top,
					left: spot.left,
					width: spot.width,
					height: spot.height,
					boxShadow: "0 0 0 3000px rgba(29,27,22,0.64)",
					outline: "3px solid #E8C77A"
				}
			}),
			bubble
		]
	}), document.body);
}
/** Timbres de saison gagnés (page Récompenses), rien sans timbre. */
function SeasonStampsSection() {
	const stamps = useMySeasonStamps();
	if (stamps.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-[22px] border border-border bg-card p-[22px]",
		"aria-labelledby": "timbres-saison-titre",
		"data-testid": "season-stamps",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			id: "timbres-saison-titre",
			className: "font-heading text-xl font-semibold text-foreground",
			children: "Timbres de saison"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-4 flex flex-wrap gap-4",
			children: stamps.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "flex items-center gap-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StampWithPostmark, {
					region: s.region,
					ring: `${s.city.toUpperCase()} · À 15 KM`,
					center: seasonPostmark(s.season_start),
					size: 56,
					color: SEASON_INK_BROWN
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-sm text-foreground",
					children: [
						s.city,
						", ",
						seasonName(s.season_start)
					]
				})]
			}, s.season_start))
		})]
	});
}
/**
* Lot CLE10 (12/12/2026, maquette « Proposition v4 du 12/12 » du canevas CLE7,
* « oui ça me plaît, go » de Jérémie) : le centre de récompenses.
*
* La valeur d'abord (ce que les membres voient à côté du prénom), un seul
* objectif (le prochain grade, critère par critère), le trousseau des six clés
* avec leurs points, le barème complet, puis l'album.
*
* Tous les hooks d'un composant sont appelés avant son premier retour (erreur
* React 310 du 10/12).
*/
var fmt$1 = (n) => n.toLocaleString("fr-FR");
/** Grain léger des grands aplats (charte : il se sent sans se voir). */
var GRAIN = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.09 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>\")";
/** Filet dessiné à la main entre deux blocs. */
function HandRule() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		"aria-hidden": "true",
		width: "100%",
		height: "8",
		viewBox: "0 0 400 8",
		preserveAspectRatio: "none",
		className: "block",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M2 5 C 60 2, 120 7, 190 4 S 330 2, 398 5",
			stroke: "#CDB99C",
			strokeWidth: "1.6",
			fill: "none",
			strokeLinecap: "round"
		})
	});
}
function SectionTitle({ id, title, sub }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
		id,
		className: "font-heading text-[25px] font-semibold leading-[1.1] text-foreground lg:text-[32px]",
		children: title
	}), sub && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mt-1.5 max-w-[620px] text-[14.5px] leading-relaxed text-[#524E47] lg:text-base",
		children: sub
	})] });
}
function RewardsHeader() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
		className: "flex flex-col gap-2 lg:gap-3",
		"data-testid": "rewards-header",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-heading text-[28px] font-semibold leading-[1.1] text-foreground lg:text-[44px]",
				children: CARNET_LABEL
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "max-w-[680px] text-[15.5px] leading-relaxed text-[#3D3A33] lg:text-[17px]",
				"data-testid": "rewards-intro",
				children: REWARDS_INTRO
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
				"aria-label": "Dans cette page",
				className: "flex flex-wrap gap-x-5",
				"data-testid": "rewards-links",
				children: [REWARDS_LINKS.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: l.href,
					onClick: () => {
						const el = document.getElementById(l.href.slice(1));
						if (el instanceof HTMLDetailsElement) el.open = true;
					},
					className: "inline-flex min-h-11 items-center text-[14px] font-semibold text-primary underline-offset-4 hover:underline",
					children: l.label
				}, l.key)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => startKeysTour(),
					className: "inline-flex min-h-11 items-center gap-2 text-[14px] font-semibold text-primary underline-offset-4 hover:underline",
					"data-testid": "rewards-relaunch-tour",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: "/alma.png",
						alt: "",
						width: 22,
						height: 22,
						className: "h-[22px] w-[22px] rounded-full"
					}), TOUR_RELAUNCH]
				})]
			})
		]
	});
}
function GradeHero({ cards, menagerieLine }) {
	const { enabled, grade, user } = useCarnet();
	const { activeRole } = useAuth();
	const settings = useRewardsSettings();
	const { data: welcome } = useKeysWelcome();
	if (!enabled || !grade || !user) return null;
	const level = Math.max(1, Math.min(6, grade.level || 1));
	const { name, place } = gradeTitleParts(level, grade.commune);
	const first = formatFirstName(user.firstName);
	const criteria = gradeCriteria(grade);
	const because = welcome && startCardVisible(welcome) ? startBecause(welcome) : null;
	const visibleGrade = level >= 2 && grade.show_grade;
	const firstPaths = level < 2 ? firstGesturePaths(activeRole === "owner" || grade.published ? "owner" : "sitter", !!grade.published) : [];
	const chosen = cards.filter((c) => c.earned && c.shown).slice(0, 3);
	const line = settings.showMenagerie ? menagerieLine : null;
	const note = level < 2 ? "Votre grade s'affichera sur votre profil dès Visage connu." : !grade.show_grade ? "Votre grade est masqué sur votre profil. Vous pouvez l'afficher dans vos réglages." : PROFILE_PREVIEW_NOTE;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		id: "grade",
		"aria-labelledby": "grade-objectif",
		className: "relative scroll-mt-24 overflow-hidden rounded-[22px] text-[#FAF8F5] lg:rounded-[28px]",
		style: { background: "linear-gradient(140deg, #1E4635 0%, #2C6D50 100%)" },
		"data-testid": "grade-card",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			"aria-hidden": "true",
			className: "pointer-events-none absolute inset-0 opacity-60",
			style: { backgroundImage: GRAIN }
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative grid items-center gap-7 px-5 py-6 lg:grid-cols-[1.15fr_1fr] lg:gap-12 lg:px-11 lg:py-10",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-w-0 flex-col gap-[18px]",
				"data-tour": "grade",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: emblemSrc(level, 320),
							alt: `Votre clé : ${name}, ${gradeDef(level).key}`,
							width: 96,
							height: 96,
							className: "h-[78px] w-[78px] shrink-0 -rotate-[8deg] object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.25)] lg:h-24 lg:w-24"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex min-w-0 flex-col gap-0.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[13px] text-[#FAF8F5]/75",
									children: first ? `${first}, votre grade` : "Votre grade"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-heading text-[26px] font-semibold leading-[1.05] lg:text-[32px]",
									"data-testid": "grade-card-title",
									children: [name, place && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [" ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-normal italic text-[#FAF8F5]/85",
										children: place
									})] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[13px] text-[#FAF8F5]/75",
									"data-testid": "grade-card-rank",
									children: [fmt$1(grade.points), " points"]
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						id: "grade-objectif",
						className: "font-heading text-[21px] italic leading-snug lg:text-[26px]",
						"data-testid": "carnet-next-line",
						children: nextGradeLine(grade)
					}),
					because && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[14.5px] text-[#FAF8F5]/85",
						"data-testid": "carnet-start-line",
						children: because
					}),
					criteria.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "m-0 flex list-none flex-col gap-[18px] p-0",
						"data-testid": "grade-criteria",
						children: criteria.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex flex-col gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-baseline justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[15px] font-semibold",
										children: c.label
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-heading text-xl font-semibold",
										children: [fmt$1(c.current), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[15px] font-normal text-[#FAF8F5]/60",
											children: [" / ", fmt$1(c.target)]
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									role: "progressbar",
									"aria-label": c.label,
									"aria-valuemin": 0,
									"aria-valuemax": c.target,
									"aria-valuenow": Math.min(c.current, c.target),
									className: "h-2 overflow-hidden rounded-full bg-[#FAF8F5]/15",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block h-full rounded-full bg-[#E3C27A]",
										style: { width: `${Math.min(100, Math.max(4, Math.round(c.current / c.target * 100)))}%` }
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[13px] text-[#FAF8F5]/70",
									children: c.rest
								})
							]
						}, c.key))
					}),
					level < 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "flex items-center gap-3 rounded-[14px] bg-[#FAF8F5]/10 px-3.5 py-3 text-[13.5px] leading-snug text-[#FAF8F5]/90",
						"data-testid": "first-grade-note",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: emblemSrc(2, 48),
							alt: "",
							width: 28,
							height: 28,
							className: "h-7 w-7 shrink-0 object-contain"
						}), "Dès Visage connu, votre clé s'affiche à côté de votre prénom, sur votre profil, vos candidatures et vos annonces."]
					})
				]
			}), level < 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-w-0 flex-col rounded-[18px] bg-[#FBF6EC] px-[18px] pb-1.5 pt-[18px] text-foreground",
				"data-testid": "first-gesture",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[12px] font-bold uppercase tracking-[0.12em]",
						style: { color: BROWN },
						children: FIRST_GESTURE_EYEBROW
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "mb-3 mt-1 font-heading text-[20px] font-semibold leading-tight",
						children: FIRST_GESTURE_TITLE
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "m-0 list-none p-0",
						children: firstPaths.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-start gap-3 border-t border-[#EADFCD] py-3.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: cardImage(p.card),
								alt: "",
								width: 52,
								height: 52,
								loading: "lazy",
								className: "h-[52px] w-[52px] shrink-0 object-contain"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex min-w-0 flex-1 flex-col gap-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "text-[15px] leading-snug",
										children: p.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[13.5px] leading-snug text-[#524E47]",
										children: p.text
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: p.href,
										onClick: () => trackEvent("keys_first_gesture_clicked", {
											source: CARNET_PATH,
											metadata: { key: p.key }
										}),
										className: `mt-1.5 inline-flex min-h-11 items-center self-start rounded-full border border-primary px-4 text-[14px] font-semibold no-underline ${i === 0 ? "bg-primary text-primary-foreground hover:bg-primary/90" : "text-primary hover:bg-primary/5"}`,
										children: p.cta
									})
								]
							})]
						}, p.key))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: FIRST_GESTURE_MORE.href,
						className: "inline-flex min-h-11 items-center border-t border-[#EADFCD] text-[14px] font-semibold text-primary no-underline underline-offset-4 hover:underline",
						children: FIRST_GESTURE_MORE.label
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figure", {
				className: "m-0 flex min-w-0 flex-col gap-2.5",
				"data-testid": "profile-preview",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("figcaption", {
						className: "text-[13px] text-[#FAF8F5]/75",
						children: PROFILE_PREVIEW_CAPTION
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex -rotate-1 flex-col gap-3 rounded-2xl bg-[#FAF8F5] p-4 text-foreground shadow-[0_14px_30px_rgba(0,0,0,0.25)]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "relative h-[54px] w-[54px] shrink-0",
								children: [user.avatarUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: avatarImageUrl(user.avatarUrl, 108),
									alt: "",
									width: 54,
									height: 54,
									className: "h-[54px] w-[54px] rounded-full object-cover"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "inline-flex h-[54px] w-[54px] items-center justify-center rounded-full bg-[#C9B394] text-[21px] font-semibold text-white",
									children: (first || "V").charAt(0)
								}), visibleGrade && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: emblemSrc(level, 48),
									alt: "",
									width: 30,
									height: 30,
									className: "absolute -bottom-1.5 -right-2 h-[30px] w-[30px] object-contain"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex min-w-0 flex-1 flex-col gap-px",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "text-base font-semibold",
										children: first || "Vous"
									}),
									visibleGrade && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-heading text-[14.5px] italic",
										style: { color: "#8A5D3B" },
										"data-testid": "profile-preview-grade",
										children: gradeTitle(level, grade.commune)
									}),
									line && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[12.5px] text-muted-foreground",
										children: line
									})
								]
							})]
						}), chosen.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "m-0 flex list-none flex-wrap gap-1.5 p-0",
							"aria-label": "Cartes choisies",
							children: chosen.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "inline-flex items-center gap-1.5 rounded-full bg-[#F3EADC] py-0.5 pl-1 pr-2.5 text-[12.5px]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: cardImage(c.code),
									alt: "",
									width: 22,
									height: 22,
									className: "h-[22px] w-[22px] object-contain"
								}), c.titre]
							}, c.code))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[13px] leading-relaxed text-[#FAF8F5]/75",
						children: note
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-x-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: "#cartes",
							className: "inline-flex min-h-11 items-center text-[14px] font-semibold text-[#FAF8F5] underline decoration-[#FAF8F5]/40 underline-offset-4",
							children: "Choisir mes trois cartes"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: `/gardiens/${user.id}`,
							className: "inline-flex min-h-11 items-center text-[14px] font-semibold text-[#FAF8F5] underline decoration-[#FAF8F5]/40 underline-offset-4",
							children: "Voir mon profil public"
						})]
					})
				]
			})]
		})]
	});
}
var DROPS = [
	26,
	44,
	56,
	56,
	44,
	26
];
/** « 6 gestes confirmés », « 4 semaines actives », « 2 gardes notées », « 3 familles ». */
function conditionShort(c) {
	const n = c.target;
	if (c.key === "facts") return `${n} ${n > 1 ? "gestes confirmés" : "geste confirmé"}`;
	if (c.key === "weeks") return `${n} semaines actives`;
	if (c.key === "gardes") return `dont ${n} ${n > 1 ? "gardes notées" : "garde notée"}`;
	return `${n} familles de gestes`;
}
function Trousseau() {
	const { enabled, grade } = useCarnet();
	if (!enabled || !grade) return null;
	const level = Math.max(1, Math.min(6, grade.level || 1));
	const track = gradeTrack();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		id: "trousseau",
		"aria-labelledby": "trousseau-h",
		className: "scroll-mt-24 flex flex-col gap-3.5",
		"data-testid": "trousseau",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, {
				id: "trousseau-h",
				title: "Le trousseau",
				sub: TROUSSEAU_SUB
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				"aria-label": `Les six grades, vous êtes au grade ${level} sur 6`,
				className: "m-0 list-none p-0 lg:hidden",
				"data-testid": "grade-ladder-list",
				children: track.map((t) => {
					const reached = t.level <= level;
					const current = t.level === level;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						"aria-current": current ? "step" : void 0,
						className: `flex items-center gap-3.5 py-3 ${current ? "rounded-[14px] bg-[#F6EFE6] px-3.5" : "border-t border-[#EADFCD]"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: emblemSrc(t.level, 96),
								alt: "",
								width: 54,
								height: 54,
								loading: "lazy",
								className: `h-[54px] w-[54px] shrink-0 object-contain ${reached ? "" : "opacity-50 grayscale"}`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex min-w-0 flex-1 flex-col gap-px",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "text-[15px]",
										children: t.name
									}), current && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rounded-full bg-foreground px-2.5 py-0.5 text-[11.5px] font-bold text-background",
										children: "Vous"
									})]
								}), t.rule ? gradeConditions(grade, t.rule).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: `text-[12.5px] leading-snug ${c.done ? "text-primary" : "text-[#524E47]"}`,
									children: [
										c.done && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											"aria-hidden": "true",
											children: "✓ "
										}),
										conditionShort(c),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "sr-only",
											children: c.done ? " : fait" : ` : ${c.current} sur ${c.target}`
										})
									]
								}, c.key)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[12.5px] leading-snug text-[#524E47]",
									children: t.extra
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
								className: "whitespace-nowrap font-heading text-[18px] font-semibold",
								style: { color: BROWN },
								children: [
									fmt$1(t.points),
									" ",
									t.points > 1 ? "pts" : "pt"
								]
							})
						]
					}, t.level);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "relative hidden lg:block",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
						"aria-hidden": "true",
						viewBox: "0 0 1000 40",
						preserveAspectRatio: "none",
						className: "absolute inset-x-0 top-0 h-10 w-full",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M10 6 Q 500 52 990 6",
							stroke: "#B79B76",
							strokeWidth: "1.8",
							fill: "none"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
						"aria-label": `Les six grades, vous êtes au grade ${level} sur 6`,
						className: "relative m-0 grid list-none grid-cols-6 p-0",
						"data-testid": "grade-ladder",
						children: track.map((t, i) => {
							const reached = t.level <= level;
							const current = t.level === level;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								"aria-current": current ? "step" : void 0,
								className: "flex flex-col items-center gap-1.5 text-center",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										className: "w-[1.5px] bg-[#B79B76]",
										style: { height: DROPS[i] }
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "relative inline-flex",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: emblemSrc(t.level, 320),
											alt: "",
											width: 92,
											height: 92,
											className: `h-[72px] w-[72px] object-contain lg:h-[92px] lg:w-[92px] ${reached ? "" : "opacity-45 grayscale"} ${current ? "scale-110" : ""}`
										}), current && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "absolute -right-4 -top-1.5 rounded-full bg-foreground px-2.5 py-0.5 text-[11.5px] font-bold text-background",
											children: "Vous"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: `text-[13.5px] leading-tight lg:text-[15px] ${reached ? "text-foreground" : "text-[#524E47]"}`,
										children: t.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-heading text-[17px] font-semibold lg:text-[19px]",
										style: { color: reached ? BROWN : "#8C857A" },
										children: [
											fmt$1(t.points),
											" ",
											t.points > 1 ? "pts" : "pt"
										]
									}),
									t.rule ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "m-0 list-none space-y-0.5 p-0 text-[12px] leading-snug lg:text-[12.5px]",
										"data-testid": `trousseau-conditions-${t.level}`,
										children: gradeConditions(grade, t.rule).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
											className: c.done ? "text-primary" : "text-muted-foreground",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													"aria-hidden": "true",
													children: c.done ? "✓ " : "· "
												}),
												conditionShort(c),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "sr-only",
													children: c.done ? " : fait" : ` : ${c.current} sur ${c.target}`
												})
											]
										}, c.key))
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "min-h-[18px] px-1 text-[12px] leading-snug text-muted-foreground lg:text-[12.5px]",
										children: t.extra
									})
								]
							}, t.level);
						})
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "max-w-[820px] text-[14px] leading-relaxed text-[#524E47]",
				children: [
					GRADE_RULE,
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: GRADES_PAGE_PATH,
						className: "inline-block py-3 font-semibold text-primary underline-offset-4 hover:underline lg:py-0",
						children: "Tout savoir sur les grades"
					})
				]
			})
		]
	});
}
function BaremeList({ actions }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "gap-11 lg:columns-3",
		"data-testid": "carnet-bareme",
		children: mergeBareme(actions).map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-[22px] break-inside-avoid",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "mb-1 text-[12.5px] font-bold uppercase tracking-[0.12em] text-primary",
				children: f.title
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "m-0 list-none p-0",
				children: f.rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-baseline gap-2 py-1.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[15px] leading-snug text-foreground",
							children: [r.label, r.cap && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-[12.5px] text-muted-foreground",
								children: r.cap
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							className: "min-w-4 flex-1 -translate-y-1 border-b-[1.5px] border-dotted border-[#D6C5AC]"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
							className: "font-heading text-lg font-semibold",
							style: { color: BROWN },
							children: ["+", r.points]
						})
					]
				}, r.code))
			})]
		}, f.title))
	});
}
function QuestLine({ quest }) {
	const done = quest.status === "done";
	const href = done ? null : questHref(quest);
	const why = questWhy(quest);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: "grid grid-cols-1 gap-x-5 gap-y-2.5 border-b border-[#EADFCD] py-3.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center",
		"data-testid": `carnet-quest-${quest.code}`,
		"data-status": quest.status,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-w-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: `text-[15.5px] font-semibold leading-snug ${done ? "text-muted-foreground line-through" : "text-foreground"}`,
				children: [quest.title, done && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sr-only",
					children: " : faite"
				})]
			}), why && !done && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-0.5 text-[13.5px] leading-snug text-[#524E47]",
				children: why
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between gap-3 sm:flex-col sm:items-end sm:gap-1.5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
				className: "whitespace-nowrap font-heading text-[17px] font-semibold",
				style: { color: BROWN },
				children: [
					"+",
					quest.points,
					" points"
				]
			}), href ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: href,
				onClick: () => trackEvent("keys_quest_clicked", {
					source: CARNET_PATH,
					metadata: {
						code: quest.code,
						rank: quest.rank
					}
				}),
				className: "inline-flex min-h-11 items-center whitespace-nowrap rounded-full border border-primary px-4 text-[14px] font-semibold text-primary no-underline hover:bg-primary/5",
				children: quest.cta_label
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "inline-flex min-h-11 items-center text-[14px] font-semibold text-primary",
				children: "C'est fait"
			})]
		})]
	});
}
function WeekAndBonus({ list, coin, extra }) {
	if (list.length === 0 && !coin && !extra) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid items-start gap-5 lg:grid-cols-[1.2fr_1fr] lg:gap-8",
		children: [list.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			id: "semaine",
			"aria-labelledby": "semaine-h",
			className: "scroll-mt-24 flex flex-col gap-1",
			"data-testid": "carnet-week",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					id: "semaine-h",
					className: "font-heading text-[21px] font-semibold text-foreground",
					children: list.length > 1 ? `${list.length} gestes de la semaine` : "Un geste de la semaine"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-1 text-[14px] text-[#524E47]",
					children: "Choisis pour vous. Chacun ajoute un bonus à ses points habituels. La liste change chaque lundi."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "m-0 list-none p-0",
					children: list.map((q) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestLine, { quest: q }, q.id))
				})
			]
		}), (coin || extra) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col gap-4",
			children: [coin && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				id: "coin",
				"aria-labelledby": "coin-h",
				className: "relative scroll-mt-24 flex flex-col gap-2.5 overflow-hidden rounded-[18px] bg-[#F1E6D4] p-[22px]",
				"data-testid": "carnet-coin",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: cardImage("trois_clochers"),
						alt: "",
						width: 120,
						height: 120,
						loading: "lazy",
						className: "pointer-events-none absolute -bottom-2.5 -right-3.5 w-[120px] opacity-50"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						id: "coin-h",
						className: "relative font-heading text-[21px] font-semibold text-foreground",
						children: coinChallengeTitle(coin)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "relative max-w-[320px] text-[14.5px] leading-relaxed text-[#3D3A33]",
						children: coinBonusLine(coin)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative flex flex-wrap items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeasonCircles, {
							target: coin.season_target,
							done: coin.season_done,
							size: 24
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[13.5px] font-semibold text-foreground",
							children: [
								coin.season_done,
								" ",
								coin.season_done > 1 ? "gestes faits" : "geste fait",
								" sur ",
								coin.season_target
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: COIN_ACTION.href,
						className: "relative inline-flex min-h-11 items-center self-start text-[14px] font-semibold text-primary underline-offset-4 hover:underline",
						children: COIN_ACTION.label
					})
				]
			}), extra]
		})]
	});
}
/**
* Lot CLE12 : l'avis Google, un geste libre hors du jeu (aucun point, décision
* du 08/12/2026). La ligne se range après le clic, et le pop-up d'invitation
* est noté comme fait pour ce membre.
*/
function GoogleReviewLine({ onDone }) {
	const { user } = useAuth();
	const click = () => {
		trackEvent("keys_google_review_clicked", { source: CARNET_PATH });
		try {
			window.localStorage.setItem(GOOGLE_LINE_DONE_KEY, "1");
		} catch {}
		if (user?.id) {
			const now = (/* @__PURE__ */ new Date()).toISOString();
			supabase.from("google_review_prompts").upsert({
				user_id: user.id,
				action: "review",
				acted_at: now
			}, { onConflict: "user_id" }).then(() => void 0, () => void 0);
		}
		openGoogleReview("rewards");
		onDone();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-labelledby": "google-line-h",
		className: "flex flex-col gap-2 rounded-[18px] border border-[#EADFCD] bg-[#FFFDF9] px-5 py-[18px]",
		"data-testid": "google-line",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "flex items-center justify-between gap-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
					id: "google-line-h",
					className: "font-heading text-[19px] font-semibold text-foreground",
					children: GOOGLE_LINE.title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "shrink-0 rounded-full bg-[#F1E6D4] px-2.5 py-0.5 text-[12px] font-semibold",
					style: { color: BROWN },
					children: GOOGLE_LINE.tag
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[14.5px] leading-relaxed text-[#3D3A33]",
				children: GOOGLE_LINE.text
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: click,
				className: "inline-flex min-h-11 items-center self-start rounded-full border border-primary px-[18px] text-[14px] font-semibold text-primary hover:bg-primary/5",
				"data-testid": "google-line-cta",
				children: GOOGLE_LINE.cta
			})
		]
	});
}
/** Cette semaine : les gestes proposés, le défi collectif, l'avis Google. Rien à montrer : pas de titre seul. */
function WeekSection() {
	const { quests, loading } = useMyQuests();
	const coin = useMyCoin();
	const team = useAdmin().isAdmin === true;
	const [googleDone, setGoogleDone] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		try {
			if (window.localStorage.getItem("guardiens_keys_google_line_done") === "1") setGoogleDone(true);
		} catch {}
	}, []);
	const list = quests && hasQuests(quests) ? sortedQuests(quests.quests) : [];
	if (loading && !quests) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		id: "gagner",
		"aria-labelledby": "gagner-h",
		"aria-busy": "true",
		className: "scroll-mt-24 flex min-h-[300px] flex-col gap-[18px]",
		"data-testid": "rewards-week-loading",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, {
			id: "gagner-h",
			title: "Cette semaine"
		})
	});
	if (list.length === 0 && !coin && googleDone) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		id: "gagner",
		"aria-labelledby": "gagner-h",
		className: "scroll-mt-24 flex flex-col gap-[18px]",
		"data-testid": "rewards-week",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, {
				id: "gagner-h",
				title: "Cette semaine"
			}),
			team && list.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "-mt-2 text-[13px] text-muted-foreground",
				"data-testid": "team-preview-note",
				children: "Compte d'équipe : les points s'affichent en aperçu, le registre les compte pour les membres."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WeekAndBonus, {
				list,
				coin,
				extra: googleDone ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoogleReviewLine, { onDone: () => setGoogleDone(true) })
			})
		]
	});
}
/** Lot CLE12 : le bloc « Récompenses en préparation » du cadrage du 08/12. */
function RewardsSoon() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-labelledby": "soon-h",
		className: "flex flex-col gap-1.5 rounded-[18px] bg-[#1E4635] px-[22px] py-5 text-[#FAF8F5]",
		"data-testid": "rewards-soon",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[12px] font-bold uppercase tracking-[0.12em] text-[#E3C27A]",
				children: SOON.eyebrow
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "soon-h",
				className: "font-heading text-[20px] font-semibold",
				children: SOON.title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[14.5px] leading-relaxed text-[#FAF8F5]/85",
				children: SOON.text
			})
		]
	});
}
/** Le guide des points : le barème complet, replié (retour du 12/12 : « un espace de manuel »). */
function PointsGuide() {
	const [opened, setOpened] = (0, import_react.useState)(false);
	const actions = useKeysActions(opened);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
		id: "guide-points",
		onToggle: (e) => {
			if (e.currentTarget.open) setOpened(true);
		},
		className: "group scroll-mt-24 rounded-[18px] border border-[#EADFCD] bg-[#FFFDF9]",
		"data-testid": "rewards-points",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
			className: "flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-3 px-5 py-3 lg:px-7",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "flex flex-col",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-heading text-[20px] font-semibold text-foreground",
					children: "Le guide des points"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[13.5px] text-[#524E47]",
					children: "Ce que rapporte chaque geste, et ses limites."
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
				width: "20",
				height: "20",
				viewBox: "0 0 24 24",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "2",
				strokeLinecap: "round",
				"aria-hidden": "true",
				className: "shrink-0 text-primary transition-transform group-open:rotate-180",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M6 9l6 6 6-6" })
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "px-5 pb-4 pt-2 lg:px-7",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BaremeList, { actions })
		})]
	});
}
/**
* Lot CLE9 (10/12/2026, maquette v2 « Mes récompenses, en trois temps ») :
* la page dit à quoi elle sert, puis se lit en trois temps (mon grade, gagner
* des points, ma collection), sur deux colonnes à l'ordinateur.
*
* Lots CLE4b et CLE4c (09/12/2026, maquette « Récompenses » du canevas CLE4 et
* CLE5, section ménagerie ajoutée le 09/12, « ok go » de Jérémie) : la page
* Récompenses du membre connecté.
*
* Grade et quêtes (blocs du tableau de bord), ménagerie (animaux gardés,
* espèces, races, jours, records, côté propriétaire gardiens et jours par
* animal), cartes (trois au choix sur le profil), timbres par commune, barème.
* Drapeau keys_enabled fermé : la page renvoie au tableau de bord, sauf pour un
* compte admin (recette).
*/
var PROFILE_CARDS_MAX = 3;
var fmt = (n) => n.toLocaleString("fr-FR");
function Tile({ value, label }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-[14px] bg-[#F6EFE6] px-[12px] py-[10px]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-heading text-[24px] font-semibold leading-none text-foreground",
			children: fmt(value)
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-[12.5px] text-muted-foreground",
			children: label
		})]
	});
}
function MenagerieSection({ m }) {
	const settings = useRewardsSettings();
	const s = m.sitter;
	const owner = (m.owner?.pets ?? []).map((p) => ({
		p,
		line: ownerPendantLine(p)
	})).filter((x) => x.line);
	if (!s && owner.length === 0) return null;
	const since = s ? sinceLabel(s.since) : null;
	const records = s ? recordLines(s) : [];
	const team = s ? teamLine(s.by_species) : null;
	const profileLine = s ? menagerieProfileLine(s.animals, s.breeds) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CarnetSection, {
		id: "menagerie",
		title: "Ma ménagerie",
		sub: since,
		testId: "menagerie-section",
		children: [
			s && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "flex items-end gap-3.5 text-foreground",
					"data-testid": "menagerie-total",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-heading text-[64px] font-semibold leading-[0.9] text-primary",
						children: fmt(s.animals)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mb-1 text-[15px] leading-snug text-[#3D3A33]",
						children: s.animals > 1 ? "animaux gardés" : "animal gardé"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "grid grid-cols-3 gap-x-2 gap-y-4 sm:grid-cols-5",
					"aria-label": "Par espèce",
					"data-testid": "menagerie-species",
					children: speciesChips(s.by_species).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex flex-col items-center gap-1 text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: speciesImage(c.species),
								alt: "",
								width: 400,
								height: 400,
								loading: "lazy",
								className: "h-[68px] w-[68px] object-contain"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "font-heading text-[21px] font-semibold leading-none text-foreground",
								children: fmt(c.count)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[12.5px] text-[#524E47]",
								children: c.label === "NAC" ? c.label : c.label.toLowerCase()
							})
						]
					}, c.species))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 gap-2 sm:grid-cols-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
							value: s.breeds,
							label: s.breeds > 1 ? "races différentes" : "race"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
							value: s.days,
							label: "jours sur place"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
							value: s.gardes,
							label: s.gardes > 1 ? "gardes réalisées" : "garde réalisée"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
							value: s.communes,
							label: s.communes > 1 ? "communes" : "commune"
						})
					]
				}),
				records.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-[16px]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[12px] font-bold uppercase tracking-[0.08em] text-[#8A5D3B]",
						children: "Vos records"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-1.5 space-y-1.5",
						"data-testid": "menagerie-records",
						children: records.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "text-[14.5px] leading-snug text-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
									className: "font-semibold",
									children: [r.label, " :"]
								}),
								" ",
								r.text
							]
						}, r.key))
					})]
				}),
				team && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-heading text-[16.5px] italic text-[#8A5D3B]",
					"data-testid": "menagerie-team",
					children: team
				})
			] }),
			owner.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: s ? "mt-[16px] border-t border-border pt-[14px]" : "mt-[12px]",
				"data-testid": "menagerie-owner",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[12px] font-bold uppercase tracking-[0.08em] text-[#8A5D3B]",
					children: "Vos animaux, côté gardiens"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-1.5 space-y-1.5",
					children: owner.map(({ p, line }, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "text-[14.5px] leading-snug text-foreground",
						children: line
					}, `${p.name}-${i}`))
				})]
			}),
			profileLine && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-[16px] flex items-center justify-between gap-4 rounded-[14px] border border-border px-[14px] py-[10px]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
					htmlFor: "pref-show-menagerie",
					className: "text-[14px] leading-snug",
					children: [
						"Afficher sur mon profil : « ",
						profileLine,
						" »"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
					id: "pref-show-menagerie",
					checked: settings.showMenagerie,
					disabled: settings.saving || settings.loading,
					onCheckedChange: (v) => {
						settings.setSetting("show_menagerie", v);
					},
					"data-testid": "menagerie-profile-switch"
				})]
			})
		]
	});
}
function CardTile({ c, selected, onToggle, disabled, extra = false }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	const hide = extra ? "lg:flex max-lg:hidden" : "";
	if (!c.earned) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
		className: extra ? "max-lg:hidden" : void 0,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => setOpen((o) => !o),
			"aria-expanded": open,
			className: "flex min-h-[96px] w-full flex-col justify-between rounded-[16px] border border-dashed border-[#CDBFAE] bg-background px-[12px] py-[10px] text-left text-muted-foreground",
			"data-testid": `reward-card-locked-${c.code}`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: cardImage(c.code),
					alt: "",
					loading: "lazy",
					width: 400,
					height: 400,
					className: "mx-auto h-[84px] w-[84px] object-contain opacity-40 grayscale"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[14px] font-semibold",
					children: c.titre
				}),
				open ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "mt-1 text-[12.5px] leading-snug text-foreground",
					children: [
						c.condition,
						" +",
						c.points,
						" points avec la carte."
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mt-1 text-[12px]",
					children: "À gagner"
				})
			]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: `flex min-h-[96px] flex-col justify-between rounded-[16px] border border-[#E4D3BF] bg-[#F6EFE6] px-[12px] py-[10px] ${hide}`,
		"data-testid": `reward-card-${c.code}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: cardImage(c.code),
				alt: c.titre,
				loading: "lazy",
				width: 400,
				height: 400,
				className: "mx-auto h-[84px] w-[84px] object-contain"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[14px] font-semibold text-foreground",
					children: c.titre
				}), c.new && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground",
					children: "Nouvelle"
				})]
			}),
			c.condition && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-[12.5px] leading-snug text-[#524E47]",
				"data-testid": `reward-card-how-${c.code}`,
				children: c.condition
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mt-2 inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-[12.5px] text-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "checkbox",
					checked: selected,
					disabled: disabled && !selected,
					onChange: onToggle,
					className: "h-4 w-4 accent-[hsl(var(--primary))]",
					"data-testid": `reward-card-profile-${c.code}`
				}), "Sur mon profil"]
			})
		]
	});
}
function CardsSection({ cards, onSave, saving }) {
	const earned = cards.filter((c) => c.earned);
	const shownInit = (0, import_react.useMemo)(() => earned.filter((c) => c.shown).map((c) => c.code), [cards]);
	const [shown, setShown] = (0, import_react.useState)(shownInit);
	const [all, setAll] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => setShown(shownInit), [shownInit]);
	const sorted = [...earned, ...cards.filter((c) => !c.earned)];
	const visible = all ? sorted : sorted.slice(0, 12);
	const toggle = async (code) => {
		const next = shown.includes(code) ? shown.filter((x) => x !== code) : [...shown, code];
		if (next.length > 3) return;
		const prev = shown;
		setShown(next);
		try {
			await onSave(next);
			trackEvent("keys_profile_cards_set", { metadata: { count: next.length } });
		} catch {
			setShown(prev);
			toast.error("L'enregistrement a échoué. Réessayez dans un instant.");
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CarnetSection, {
		id: "cartes",
		title: "Mes cartes",
		sub: `${earned.length} sur ${cards.length}`,
		testId: "cards-section",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "-mt-2 text-[14px] text-muted-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					"data-testid": "cards-count",
					className: "sr-only",
					children: [
						earned.length,
						" sur ",
						cards.length,
						". "
					]
				}), "Une carte pour chaque première fois, trois au choix sur votre profil."]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6 lg:gap-3.5",
				children: visible.map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTile, {
					extra: !all && i >= 8,
					c,
					selected: shown.includes(c.code),
					disabled: saving || shown.length >= 3,
					onToggle: () => {
						toggle(c.code);
					}
				}, c.code))
			}),
			sorted.length > 8 && (sorted.length > 12 || !all) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => setAll((a) => !a),
				className: `mt-[6px] inline-flex min-h-[44px] items-center self-center text-[14px] font-semibold text-primary hover:underline underline-offset-4 ${sorted.length <= 12 ? "lg:hidden" : ""}`,
				"data-testid": "cards-toggle-all",
				children: all ? "Replier" : `Voir les ${sorted.length} cartes`
			})
		]
	});
}
function StampsSection({ stamps }) {
	const settings = useRewardsSettings();
	const groups = groupStamps(stamps);
	const regions = groups.filter((g) => stampImage(g.region));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CarnetSection, {
		id: "carte",
		title: "Ma carte de France",
		sub: stamps.length > 0 ? `${stamps.length} ${stamps.length > 1 ? "communes" : "commune"}` : null,
		testId: "stamps-section",
		children: [
			stamps.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FranceStampsMap, {
				stamps,
				size: 340
			}),
			stamps.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[14px] leading-snug text-foreground",
				children: "Votre premier timbre arrive avec votre première garde, votre premier coup de main ou votre première sortie."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [regions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 border-t border-dashed border-[#DCCDB6] pt-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "m-0 flex list-none items-center p-0",
					"aria-label": "Timbres de région",
					children: regions.slice(0, 4).map((g, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: i > 0 ? "-ml-3" : void 0,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: stampImage(g.region),
							alt: `Timbre ${g.label}`,
							loading: "lazy",
							width: 400,
							height: 400,
							className: `h-12 w-12 object-contain ${i % 2 ? "rotate-[5deg]" : "-rotate-[5deg]"}`
						})
					}, g.region))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-[13.5px] text-[#3D3A33]",
					"data-testid": "stamps-regions-count",
					children: [
						regions.length,
						" ",
						regions.length > 1 ? "timbres de région" : "timbre de région"
					]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
				className: "group",
				"data-testid": "stamps-communes",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
					className: "inline-flex min-h-11 cursor-pointer list-none items-center text-[14px] font-semibold text-primary underline-offset-4 hover:underline",
					children: "Voir les communes"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-2 space-y-3",
					children: groups.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[12px] font-bold uppercase tracking-[0.08em] text-[#8A5D3B]",
						children: g.label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-1 flex flex-wrap gap-1.5",
						children: g.communes.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "rounded-[10px] border border-[#E4D3BF] bg-[#FBF7F1] px-2.5 py-1 text-[13px] text-foreground",
							children: c
						}, c))
					})] }, g.region))
				})]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-auto flex items-center justify-between gap-4 border-t border-border pt-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "pref-show-stamps",
					className: "text-[14px]",
					children: "Afficher mes timbres sur mon profil"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
					id: "pref-show-stamps",
					checked: settings.showStamps,
					disabled: settings.saving || settings.loading,
					onCheckedChange: (v) => {
						settings.setSetting("show_stamps", v);
					},
					"data-testid": "stamps-profile-switch"
				})]
			})
		]
	});
}
/**
* Lot LIS7 (14/12/2026, maquette « Récompenses · après » du canevas v5, « Ok go tout » de Jérémie) :
* au téléphone avec l'allure, le grade et les gestes de la semaine d'abord, le reste replié
* sur une ligne qui dit ce qu'il contient. Replié = non monté (la visite d'Alma saute l'étape).
*/
var REWARDS_FOLD_TITLES = {
	collection: "Votre collection",
	grades: "Les six grades"
};
function RewardsFold({ id, title, sub, open, onToggle, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "flex flex-col",
		"data-testid": `rewards-fold-${id}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			"aria-expanded": open,
			onClick: onToggle,
			className: "flex min-h-[68px] w-full items-center gap-3 border-b border-border text-left",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "flex min-w-0 flex-1 flex-col gap-0.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[18px] font-semibold text-foreground",
					children: title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[16px] text-muted-foreground",
					children: sub
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
				className: `h-[22px] w-[22px] shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`,
				"aria-hidden": "true"
			})]
		}), open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex flex-col gap-[18px] pt-4",
			children
		})]
	});
}
function Recompenses() {
	const { enabled, loading } = useKeysEnabled();
	const { rewards, markSeen, setProfileCards, savingCards } = useMyRewards();
	const { menagerie } = useMyMenagerie();
	const { grade } = useMyGrade();
	const seenOnce = (0, import_react.useRef)(false);
	const [params] = useSearchParams();
	const lookPhone = useIsMobile() && isLookOn() && params.get("visite") !== "1";
	const [folds, setFolds] = (0, import_react.useState)({
		collection: false,
		grades: false
	});
	const toggleFold = (k) => setFolds((f) => ({
		...f,
		[k]: !f[k]
	}));
	(0, import_react.useEffect)(() => {
		if (!rewards || seenOnce.current) return;
		seenOnce.current = true;
		trackEvent("keys_rewards_viewed", { metadata: {
			cards: rewards.cards.filter((c) => c.earned).length,
			stamps: rewards.stamps.length
		} });
		if (rewards.cards.some((c) => c.new) || rewards.stamps.some((s) => s.new)) markSeen().catch(() => void 0);
	}, [rewards, markSeen]);
	if (!loading && !enabled) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
		to: "/dashboard",
		replace: true
	});
	const profileLine = menagerie?.sitter ? menagerieProfileLine(menagerie.sitter.animals, menagerie.sitter.breeds) : null;
	const hasMenagerie = !!menagerie && (!!menagerie.sitter || (menagerie.owner?.pets?.length ?? 0) > 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative",
		"data-testid": "rewards-page",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex max-w-[1060px] flex-col gap-9 px-4 pb-14 pt-6 sm:px-6 lg:gap-[46px] lg:px-8 lg:pt-10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
					title: CARNET_LABEL,
					description: "Votre centre de récompenses Guardiens : votre grade, votre ménagerie, votre carte de France, vos cartes et ce qui rapporte des points.",
					noindex: true,
					nofollow: true
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RewardsHeader, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GradeHero, {
					cards: rewards?.cards ?? [],
					menagerieLine: profileLine
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WeekSection, {}),
				lookPhone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col",
					"data-testid": "rewards-look-folds",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(RewardsFold, {
							id: "collection",
							title: REWARDS_FOLD_TITLES.collection,
							sub: profileLine || "Vos animaux gardés, vos communes, et une carte pour chaque première fois.",
							open: folds.collection,
							onToggle: () => toggleFold("collection"),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									"data-tour": "collection",
									className: "grid gap-4",
									children: [hasMenagerie && menagerie && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MenagerieSection, { m: menagerie }), rewards && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StampsSection, { stamps: rewards.stamps })]
								}),
								rewards && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardsSection, {
									cards: rewards.cards,
									onSave: setProfileCards,
									saving: savingCards
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeasonStampsSection, {})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RewardsFold, {
							id: "grades",
							title: REWARDS_FOLD_TITLES.grades,
							sub: "Ce que demande chaque clé",
							open: folds.grades,
							onToggle: () => toggleFold("grades"),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trousseau, {})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "pt-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PointsGuide, {})
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						id: "album",
						"aria-labelledby": "album-h",
						className: "scroll-mt-24 flex flex-col gap-[18px]",
						"data-testid": "rewards-album",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, {
								id: "album-h",
								title: "Votre collection",
								sub: ALBUM_SUB
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								"data-tour": "collection",
								className: `grid gap-4 lg:gap-6 ${hasMenagerie && rewards ? "lg:grid-cols-2" : ""}`,
								children: [hasMenagerie && menagerie && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MenagerieSection, { m: menagerie }), rewards && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StampsSection, { stamps: rewards.stamps })]
							}),
							rewards && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardsSection, {
								cards: rewards.cards,
								onSave: setProfileCards,
								saving: savingCards
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeasonStampsSection, {})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HandRule, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trousseau, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RewardsSoon, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PointsGuide, {})
				] })
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeysTour, {
			level: grade?.level ?? 1,
			ready: !loading && !!grade && !!rewards
		})]
	});
}
//#endregion
export { CardsSection, MenagerieSection, PROFILE_CARDS_MAX, REWARDS_FOLD_TITLES, RewardsFold, StampsSection, Recompenses as default, groupStamps };
