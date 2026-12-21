import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as useLocation$1, o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as isLookOn } from "./lookPreview-BVTqDLEb.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as lazyWithRetry } from "./lazyWithRetry-B5uZHtWX.mjs";
import { a as MemberTopBarSeason } from "./HeroSnow-C6A4b8sn.mjs";
import { t as BrandWordmark } from "./BrandWordmark-EL25SVuh.mjs";
import { t as ArrowLeft } from "../_libs/lucide-react5.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AppTopBar-Bn0yVFum.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Vrai lorsque le contenu est rendu à l'intérieur de la coquille authentifiée
* (AppLayout : sidebar desktop, top bar mobile, BottomNav).
* Permet à PublicHeader de ne jamais empiler un second en tête.
*/
var AppShellContext = (0, import_react.createContext)(false);
var AppShellProvider = AppShellContext.Provider;
var useInAppShell = () => (0, import_react.useContext)(AppShellContext);
/**
* Lot PUB3 (recette du 08/11/2026) : « Retour » sur une page ouverte
* directement (lien d'un email de relance, notification, favori) n'a aucune
* page précédente dans le site. navigate(-1) sortait alors de Guardiens :
* onglet vide, ou retour à la messagerie. React Router numérote les entrées
* qu'il crée (history.state.idx) : 0 veut dire première page de l'onglet.
*/
var BACK_FALLBACK_PATH = "/dashboard";
function hasInAppHistory(state = typeof window !== "undefined" ? window.history.state : null) {
	const idx = state?.idx;
	return typeof idx === "number" && idx > 0;
}
var BackButton = ({ inline = false }) => {
	const navigate = useNavigate$1();
	const location = useLocation$1();
	if ([
		"/",
		"/dashboard",
		"/messages",
		"/sits",
		"/search",
		"/recherche-gardiens",
		"/petites-missions"
	].includes(location.pathname)) return null;
	const btn = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
		variant: "ghost",
		size: "sm",
		onClick: () => hasInAppHistory() ? navigate(-1) : navigate(BACK_FALLBACK_PATH, { replace: true }),
		className: inline ? "-ml-1 h-11 w-11 shrink-0 justify-center p-0 text-foreground hover:text-foreground" : "gap-1.5 text-muted-foreground hover:text-foreground -ml-2 h-8 px-2 min-w-0 shrink",
		"aria-label": "Revenir à la page précédente",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: inline ? "h-5 w-5 shrink-0" : "h-4 w-4 shrink-0" }), !inline && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-sm hidden min-[380px]:inline",
			children: "Retour"
		})]
	});
	if (inline) return btn;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "sticky top-12 md:top-0 z-10 bg-background/80 backdrop-blur-sm border-b border-border px-4 py-2 md:px-6",
		children: btn
	});
};
/**
* Lot perf 6 : le menu du compte (Radix DropdownMenu et ses dépendances) ne
* part plus avec l'entrée du site ; il n'est chargé que pour un membre
* connecté. La réservation garde la place exacte du bouton (aucun décalage).
*/
var UserMenu = lazyWithRetry(() => import("./UserMenu-B0sVgmVL.mjs").then((n) => n.n).then((n) => n.n), "UserMenu");
function UserMenuPlaceholder({ compact = false }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		"aria-hidden": "true",
		className: "shrink-0 inline-flex items-center justify-center rounded-full min-h-11 min-w-11",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `rounded-full border border-border bg-muted ${compact ? "h-8 w-8" : "h-9 w-9"}` })
	});
}
function LazyUserMenu(props) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
		fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserMenuPlaceholder, { compact: props.compact }),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserMenu, { ...props })
	});
}
var NotificationBell = lazyWithRetry(() => import("./NotificationBell-BS5gKrNy.mjs"));
var MessageBell = lazyWithRetry(() => import("./MessageBell-Cik71g82.mjs"));
var KeysIdentityBits = lazyWithRetry(() => import("./Carnet-vthtaUPZ.mjs").then((n) => n.r).then((m) => ({ default: m.KeysIdentityBits })));
/**
* Top bar applicative mobile, en tête unique d'un utilisateur connecté.
*
* Extraite d'AppLayout pour pouvoir être montée aussi sur les routes servies
* par la coquille publique (annonces, tarifs, contact, landing), afin qu'un
* connecté sous 768 px ne rencontre jamais deux grammaires de navigation.
*
* `standalone` : le composant est monté hors AppLayout, il expose alors aussi
* la hauteur sous `--public-header-h`, variable à laquelle les barres
* collantes des pages publiques s'accrochent.
*/
var AppTopBar = ({ standalone = false }) => {
	const [mobileHeader, setMobileHeader] = (0, import_react.useState)(() => typeof window !== "undefined" && typeof window.matchMedia === "function" ? window.matchMedia("(max-width: 767.98px)").matches : false);
	const topBarRef = (0, import_react.useRef)(null);
	(0, import_react.useLayoutEffect)(() => {
		if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
		const query = window.matchMedia("(max-width: 767.98px)");
		const update = () => setMobileHeader(query.matches);
		update();
		query.addEventListener("change", update);
		return () => query.removeEventListener("change", update);
	}, []);
	(0, import_react.useLayoutEffect)(() => {
		const el = topBarRef.current;
		if (!el || typeof window === "undefined") return;
		const apply = () => {
			const h = Math.round(el.getBoundingClientRect().height);
			document.documentElement.style.setProperty("--app-topbar-h", `${h}px`);
			if (standalone) document.documentElement.style.setProperty("--public-header-h", `${h}px`);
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
			document.documentElement.style.removeProperty("--app-topbar-h");
			if (standalone) document.documentElement.style.removeProperty("--public-header-h");
		};
	}, [standalone]);
	const lookPhone = mobileHeader && isLookOn();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: topBarRef,
		className: "md:hidden sticky top-0 z-40 flex items-center justify-between gap-2 px-3 py-2 bg-background/95 backdrop-blur border-b border-border",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MemberTopBarSeason, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative flex items-center gap-1 min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackButton, { inline: true }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/",
					"aria-label": "Guardiens, accueil",
					className: "font-heading text-lg font-bold tracking-tight shrink-0 whitespace-nowrap",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandWordmark, {
						heightClass: "h-8",
						text: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-primary",
							children: "g"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-foreground",
							children: "uardiens"
						})] })
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative flex items-center gap-2 shrink-0",
				children: [mobileHeader && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [!lookPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
					fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-11 h-11",
						"aria-hidden": true
					}),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageBell, {})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
					fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-11 h-11",
						"aria-hidden": true
					}),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotificationBell, {})
				})] }), !lookPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "relative shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LazyUserMenu, { compact: true }), mobileHeader && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
						fallback: null,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeysIdentityBits, { part: "badge" })
					})]
				})]
			})
		]
	});
};
//#endregion
export { useInAppShell as i, AppTopBar as n, LazyUserMenu as r, AppShellProvider as t };
