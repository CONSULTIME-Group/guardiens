import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as useLocation$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { o as pinceauProps } from "./lookPreview-BVTqDLEb.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { o as useTranslation } from "./react-DN1aXhBb.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as lazyWithRetry } from "./lazyWithRetry-B5uZHtWX.mjs";
import { a as MemberTopBarSeason } from "./HeroSnow-C6A4b8sn.mjs";
import { t as BrandWordmark } from "./BrandWordmark-EL25SVuh.mjs";
import { t as Menu } from "../_libs/lucide-react111.mjs";
import { i as useInAppShell, n as AppTopBar, r as LazyUserMenu } from "./AppTopBar-Bn0yVFum.mjs";
import { r as runAfterFirstPaint } from "./bootSchedule-CmmYdXCF.mjs";
import { t as useShellMode } from "./useShellMode-DnfrtgeK.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/PublicHeader-LdIbaFps.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Vrai sous le point de rupture md de Tailwind (768 px). */
var useIsMobileShell = () => {
	const query = "(max-width: 767.98px)";
	const [mobile, setMobile] = (0, import_react.useState)(() => typeof window !== "undefined" && typeof window.matchMedia === "function" ? window.matchMedia(query).matches : false);
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
		const mql = window.matchMedia(query);
		const onChange = () => setMobile(mql.matches);
		onChange();
		mql.addEventListener("change", onChange);
		return () => mql.removeEventListener("change", onChange);
	}, []);
	return mobile;
};
var NotificationBell = lazyWithRetry(() => import("./NotificationBell-BS5gKrNy.mjs"));
var loadMobileMenu = () => import("./PublicMobileMenu-DmwemmuT.mjs");
var PublicMobileMenu = lazyWithRetry(loadMobileMenu, "PublicMobileMenu");
var preloadMobileMenu = () => {
	loadMobileMenu().catch(() => {});
};
var MessageBell = lazyWithRetry(() => import("./MessageBell-Cik71g82.mjs"));
/** Vrai sous le point de rupture du header (960 px), la ou le burger est actif. */
var useIsCompactViewport = () => {
	const query = "(max-width: 959.98px)";
	const [compact, setCompact] = (0, import_react.useState)(() => typeof window !== "undefined" && typeof window.matchMedia === "function" ? window.matchMedia(query).matches : false);
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
		const mql = window.matchMedia(query);
		const onChange = () => setCompact(mql.matches);
		onChange();
		mql.addEventListener("change", onChange);
		return () => mql.removeEventListener("change", onChange);
	}, []);
	return compact;
};
var NAV_DEFS = [
	{
		key: "listings",
		shortKey: "listings_short",
		to: "/annonces"
	},
	{
		key: "small_missions",
		to: "/petites-missions"
	},
	{
		key: "associations",
		to: "/associations"
	},
	{
		key: "guides",
		shortKey: "guides_short",
		to: "/guides"
	},
	{
		key: "pricing",
		to: "/tarifs"
	},
	{
		key: "news",
		to: "/actualites"
	}
];
/** Classes partagées des liens Connexion et Inscription sur ordinateur. */
var AUTH_BTN = "min-h-11 whitespace-nowrap px-2 text-xs xl:px-3 xl:text-sm";
var MOBILE_AUTH_BTN = "min-h-12 w-full";
function PublicHeader({ authedVariant = false }) {
	const location = useLocation$1();
	const { t } = useTranslation();
	const loginLabel = t("nav.login");
	const registerLabel = t("nav.register");
	const mySpaceLabel = t("nav.my_space");
	const { hasSession, authChecked } = useAuth();
	const inAppShell = useInAppShell();
	const isCompact = useIsCompactViewport();
	const shellMode = useShellMode();
	const isMobileShell = useIsMobileShell();
	const useAppTopBar = shellMode === "app" && isMobileShell;
	const [open, setOpen] = (0, import_react.useState)(false);
	const [menuMounted, setMenuMounted] = (0, import_react.useState)(false);
	const [msgUnread, setMsgUnread] = (0, import_react.useState)(0);
	const [notifUnread, setNotifUnread] = (0, import_react.useState)(0);
	const fixedBarRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (!isCompact) return;
		runAfterFirstPaint(preloadMobileMenu, 4e3);
	}, [isCompact]);
	const onMsgUnread = (0, import_react.useCallback)((n) => setMsgUnread(n), []);
	const onNotifUnread = (0, import_react.useCallback)((n) => setNotifUnread(n), []);
	const hidden = hasSession && inAppShell && !authedVariant || useAppTopBar;
	const hasUnread = msgUnread + notifUnread > 0;
	const showBells = authChecked && hasSession;
	(0, import_react.useLayoutEffect)(() => {
		if (hidden) return;
		const el = fixedBarRef.current;
		if (!el || typeof window === "undefined") return;
		const apply = () => {
			document.documentElement.style.setProperty("--public-header-h", `${Math.round(el.getBoundingClientRect().height)}px`);
		};
		apply();
		let ro = null;
		if (typeof ResizeObserver !== "undefined") {
			ro = new ResizeObserver(apply);
			ro.observe(el);
		}
		window.addEventListener("resize", apply);
		return () => {
			ro?.disconnect();
			window.removeEventListener("resize", apply);
			document.documentElement.style.removeProperty("--public-header-h");
		};
	}, [hidden]);
	if (hasSession && inAppShell && !authedVariant) return null;
	if (useAppTopBar) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppTopBar, { standalone: true });
	if (hidden) return null;
	const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + "/");
	const bells = showBells ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
		fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "w-11 h-11",
			"aria-hidden": true
		}),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageBell, { onUnreadChange: onMsgUnread })
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
		fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "w-11 h-11",
			"aria-hidden": true
		}),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotificationBell, { onUnreadChange: onNotifUnread })
	})] }) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
		className: "sticky top-0 z-50 max-w-[100vw] overflow-x-clip bg-background/80 backdrop-blur-md border-b border-border/50",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MemberTopBarSeason, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: fixedBarRef,
			className: "relative flex items-center justify-between gap-2 px-4 py-4 sm:px-6 min-[960px]:grid min-[960px]:grid-cols-[auto_minmax(0,1fr)_auto] min-[960px]:gap-x-6 min-[960px]:px-4 xl:gap-x-8 xl:px-8 2xl:px-[5%]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/",
					"aria-label": "Guardiens, accueil",
					className: "inline-flex min-h-[44px] items-center min-w-0 shrink-0 font-heading text-xl md:text-2xl font-bold",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandWordmark, {
						heightClass: "h-9 md:h-10",
						text: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							"aria-hidden": "true",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-primary",
								children: "g"
							}), "uardiens"]
						})
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					"aria-label": "Navigation principale",
					className: "hidden min-[960px]:flex min-w-0 items-center justify-self-center gap-0 xl:gap-1",
					children: NAV_DEFS.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "ghost",
						size: "sm",
						className: `min-h-11 whitespace-nowrap px-1.5 text-sm xl:px-2 2xl:px-3 ${isActive(l.to) ? "text-primary font-semibold" : ""}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: l.to,
							"aria-current": isActive(l.to) ? "page" : void 0,
							children: t(`nav.${l.shortKey ?? l.key}`)
						})
					}, l.to))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "hidden min-[960px]:flex shrink-0 items-center justify-self-end gap-0 xl:gap-1",
					children: !authChecked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-8 w-36 rounded-md bg-muted/40 animate-pulse",
						"aria-hidden": "true"
					}) : hasSession ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							size: "sm",
							className: "min-h-11 whitespace-nowrap px-2 xl:px-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/dashboard",
								children: mySpaceLabel
							})
						}),
						!isCompact && bells,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LazyUserMenu, {})
					] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "ghost",
						size: "sm",
						className: AUTH_BTN,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/login",
							children: loginLabel
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						size: "sm",
						className: AUTH_BTN,
						...pinceauProps(registerLabel),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/inscription",
							children: registerLabel
						})
					})] })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex min-[960px]:hidden shrink-0 items-center gap-1",
					children: [
						!authChecked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-9 w-9 rounded-md bg-muted/40 animate-pulse",
							"aria-hidden": "true"
						}) : hasSession ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LazyUserMenu, { compact: true }) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "icon",
							variant: "ghost",
							"aria-label": hasSession && hasUnread ? `${t("nav.menu")}, ${t("nav.unread_items")}` : `${t("nav.menu")}, ouvrir la navigation`,
							"aria-expanded": open,
							"aria-haspopup": "dialog",
							className: "relative h-11 w-11 min-h-11 min-w-11",
							onPointerEnter: preloadMobileMenu,
							onFocus: preloadMobileMenu,
							onClick: () => {
								setMenuMounted(true);
								setOpen(true);
							},
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { className: "h-5 w-5" }), hasSession && hasUnread && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								className: "absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-primary"
							})]
						}),
						menuMounted && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
							fallback: null,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicMobileMenu, {
								open,
								onOpenChange: setOpen,
								isActive,
								authChecked,
								hasSession,
								mySpaceLabel,
								loginLabel,
								registerLabel,
								bells: isCompact && showBells ? bells : null
							})
						})
					]
				})
			]
		})]
	}) });
}
//#endregion
export { NAV_DEFS as n, PublicHeader as r, MOBILE_AUTH_BTN as t };
