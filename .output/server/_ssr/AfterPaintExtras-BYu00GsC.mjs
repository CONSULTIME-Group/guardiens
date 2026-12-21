import { i as __toESM } from "../_runtime.mjs";
import { t as performance_default } from "../_libs/unenv.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as useLocation$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as shouldShowBanner, i as isBotUserAgent, l as trackGoogleAnalyticsPageView, n as getStoredConsent, s as setStoredConsent, t as getStoredAdsConsent } from "./cookieConsent-B_6Kwywx.mjs";
import { a as isPerfLabSession, c as trackEvent, i as isAutomatedBrowser, l as trackEventBeacon, u as trackEventWithUserId } from "./analytics-B-PSPMub.mjs";
import { n as inAppHost } from "./inAppBrowser-Cw2NEM2K.mjs";
import { i as maskClickIds, t as captureSignupSource } from "./signupSource-BOTczUEI.mjs";
import { t as Check } from "../_libs/lucide-react31.mjs";
import { t as Meh } from "../_libs/lucide-react110.mjs";
import { t as MessageSquare } from "../_libs/lucide-react113.mjs";
import { t as ThumbsUp } from "../_libs/lucide-react151.mjs";
import { t as X } from "../_libs/lucide-react167.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as Card } from "./card-uiWJze1z.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { t as Switch } from "./switch-JMM3RlDN.mjs";
import { r as reportError } from "./errorLogger-Da5MGSie.mjs";
import { t as networkFingerprintKey } from "./networkFingerprint-BvPuWYWV.mjs";
import { t as PerformanceObserver } from "../_libs/unenv2.mjs";
import { i as recordPath, t as captureUtmFromUrl } from "./navHistory-DpFrJEqb.mjs";
import { c as subscribePerfMarks, i as perfViewAt, r as markNavigation, t as currentPerfView } from "./perfMarks-BphGZgYC.mjs";
import { n as COOKIE_BANNER_HEIGHT_VAR, t as COOKIE_BANNER_HEIGHT_EVENT } from "./cookieBannerHeight-Kbhu9zh3.mjs";
import { t as BUILD_ID } from "./buildInfo-BianJy9y.mjs";
import { a as x, i as w, n as P, r as V, t as H } from "../_libs/web-vitals.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AfterPaintExtras-BYu00GsC.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Track une vue de page à chaque changement de route.
* Doit être monté à l'intérieur de <BrowserRouter>.
*
* Dédup stricte :
* - on n'émet pas deux page_view consécutifs pour le même pathname
* - on n'émet pas deux page_view pour le même pathname à moins de 1500 ms d'intervalle
*   (évite les double-fires StrictMode + remounts + changements de querystring purement UI)
*/
var PageViewTracker = () => {
	const location = useLocation$1();
	const lastPath = (0, import_react.useRef)(null);
	const lastEmitAt = (0, import_react.useRef)(0);
	(0, import_react.useEffect)(() => {
		const path = location.pathname;
		if (path.startsWith("/assets/") || /\.(js|css|map|png|jpg|jpeg|gif|svg|webp|avif|ico|woff2?|ttf|eot|json|xml|txt)$/i.test(path)) return;
		recordPath(path);
		markNavigation(path);
		captureSignupSource({
			search: location.search,
			pathname: location.pathname,
			referrer: typeof document !== "undefined" ? document.referrer : null
		});
		const now = Date.now();
		if (lastPath.current === path && now - lastEmitAt.current < 1500) return;
		const sameAsPrevious = lastPath.current === path;
		lastPath.current = path;
		lastEmitAt.current = now;
		trackEvent("page_view", {
			source: location.pathname,
			metadata: {
				path: location.pathname,
				...sameAsPrevious ? { kind: "filter" } : {},
				search: maskClickIds(location.search),
				referrer: typeof document !== "undefined" ? document.referrer || void 0 : void 0,
				ap: inAppHost()
			}
		});
		trackGoogleAnalyticsPageView(`${location.pathname}${location.search}`);
		captureUtmFromUrl(location.search, location.pathname);
	}, [location.pathname, location.search]);
	return null;
};
var STORAGE_KEY$1 = "fb_ref_session";
var FLAG_KEY$1 = "fb_ref_active";
/**
* Détecte les visiteurs arrivant depuis Facebook :
*   - referrer contenant "facebook." ou "fb.me" / "l.facebook.com"
*   - OU paramètre utm_source=facebook (recommandé pour les commentaires)
*
* Fire un seul event par session navigateur, et stocke un flag pour que
* le bandeau de feedback s'affiche après quelques secondes.
*/
var FacebookReferralTracker = () => {
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined") return;
		try {
			if (sessionStorage.getItem(STORAGE_KEY$1)) return;
			const params = new URLSearchParams(window.location.search);
			const utmSource = (params.get("utm_source") || "").toLowerCase();
			const utmMedium = (params.get("utm_medium") || "").toLowerCase();
			const utmCampaign = params.get("utm_campaign") || void 0;
			const referrer = document.referrer || "";
			if (!/(?:^|\.)facebook\.com|fb\.me|l\.facebook\.com|m\.facebook\.com/i.test(referrer) && !(utmSource === "facebook" || utmSource === "fb")) return;
			sessionStorage.setItem(STORAGE_KEY$1, "1");
			sessionStorage.setItem(FLAG_KEY$1, "1");
			trackEvent("fb_referral_landing", {
				source: window.location.pathname,
				metadata: {
					referrer: referrer || null,
					utm_source: utmSource || null,
					utm_medium: utmMedium || null,
					utm_campaign: utmCampaign || null,
					landing_path: window.location.pathname,
					landing_search: window.location.search || null
				}
			});
		} catch {}
	}, []);
	return null;
};
var STORAGE_KEY = "ai_ref_session";
var ENGINE_KEY = "ai_ref_engine";
var ATTRIB_KEY = "ai_ref_attributed";
/**
* Miroir strict de FacebookReferralTracker, pour les IA génératives.
* Détecte les visiteurs arrivant depuis un assistant IA :
*   - document.referrer (chatgpt.com, perplexity.ai, claude.ai, copilot...)
*   - OU utm_source / ref / utm_medium (ChatGPT envoie souvent
*     utm_source=chatgpt.com & utm_medium=ai-assistant)
*
* Un seul event par session navigateur (sessionStorage, aucun cookie
* persistant, aucun tracking cross-site).
*/
var ENGINES = [
	{
		key: "chatgpt",
		re: /chatgpt|openai/i
	},
	{
		key: "perplexity",
		re: /perplexity/i
	},
	{
		key: "gemini",
		re: /gemini/i
	},
	{
		key: "copilot",
		re: /copilot|edgeservices/i
	},
	{
		key: "claude",
		re: /claude|anthropic/i
	},
	{
		key: "mistral",
		re: /mistral/i
	},
	{
		key: "iask",
		re: /iask/i
	},
	{
		key: "phind",
		re: /phind/i
	},
	{
		key: "poe",
		re: /(^|[^a-z])poe(\.com|[^a-z]|$)/i
	},
	{
		key: "huggingface",
		re: /huggingface/i
	},
	{
		key: "writesonic",
		re: /writesonic/i
	}
];
var AI_HINT = /chatgpt|openai|perplexity|gemini|copilot|claude|anthropic|mistral|edgeservices|iask|phind|poe\.com|huggingface|writesonic|ai-assistant/i;
function detectAiEngine(...candidates) {
	const haystack = candidates.filter(Boolean).join(" ");
	if (!haystack || !AI_HINT.test(haystack)) return null;
	for (const { key, re } of ENGINES) if (re.test(haystack)) return key;
	return "other";
}
var AiReferralTracker = () => {
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined") return;
		let unsub;
		try {
			const params = new URLSearchParams(window.location.search);
			const utmSource = (params.get("utm_source") || "").toLowerCase();
			const utmMedium = (params.get("utm_medium") || "").toLowerCase();
			const ref = (params.get("ref") || "").toLowerCase();
			const referrer = document.referrer || "";
			const alreadyTracked = sessionStorage.getItem(STORAGE_KEY);
			const engine = alreadyTracked ? sessionStorage.getItem(ENGINE_KEY) : detectAiEngine(referrer, utmSource, utmMedium, ref);
			if (!engine) return;
			if (!alreadyTracked) {
				sessionStorage.setItem(STORAGE_KEY, "1");
				sessionStorage.setItem(ENGINE_KEY, engine);
				trackEvent("ai_referral_landing", {
					source: window.location.pathname,
					metadata: {
						engine,
						referrer: referrer || null,
						landing_path: window.location.pathname,
						utm_source: utmSource || null,
						utm_medium: utmMedium || null,
						ref: ref || null
					}
				});
			}
			if (sessionStorage.getItem(ATTRIB_KEY)) return;
			const attribute = (userId) => {
				if (!userId || sessionStorage.getItem(ATTRIB_KEY)) return;
				sessionStorage.setItem(ATTRIB_KEY, "1");
				trackEventWithUserId(userId, "ai_referral_landing", {
					source: window.location.pathname,
					metadata: {
						engine,
						referrer: referrer || null,
						landing_path: window.location.pathname,
						utm_source: utmSource || null,
						utm_medium: utmMedium || null,
						ref: ref || null,
						attribution: "identified"
					}
				});
			};
			supabase.auth.getSession().then(({ data }) => attribute(data.session?.user?.id ?? null));
			unsub = supabase.auth.onAuthStateChange((_e, session) => {
				attribute(session?.user?.id ?? null);
			}).data.subscription;
		} catch {}
		return () => unsub?.unsubscribe();
	}, []);
	return null;
};
/**
* Lot BAS3 (16/11/2026) : place occupée en bas d'écran par la carte « Vous
* venez de Facebook ? » tant qu'elle est affichée (sa hauteur plus son écart
* de 1rem au-dessus du bandeau cookies), publiée sur <html>. Vaut 0px dès que
* la carte est fermée. Le bouton « Carte » de la recherche l'ajoute à sa
* position basse pour se poser juste au-dessus d'elle.
*/
var FB_CARD_HEIGHT_VAR = "--fb-card-h";
var FLAG_KEY = "fb_ref_active";
var SEEN_KEY = "fb_ref_feedback_seen";
var SEEN_TTL_MS = 2592e6;
var SHOW_DELAY_MS = 25e3;
var DISMISS_REASONS = [
	{
		key: "just_browsing",
		label: "Je découvre, je regarde"
	},
	{
		key: "no_time",
		label: "Pas le temps là"
	},
	{
		key: "too_early",
		label: "Trop tôt pour donner un avis"
	},
	{
		key: "not_interested",
		label: "Pas intéressé(e)"
	},
	{
		key: "other",
		label: "Autre raison"
	}
];
/**
* Mini-prompt de feedback pour les visiteurs venant de Facebook.
* Objectif : mesurer la qualité du trafic généré par les commentaires
* postés sur les annonces de garde Facebook.
*
* Flow :
* 1. Prompt initial, 3 réactions rapides (Utile / Bof / Commenter).
* 2. Si l'utilisateur clique X sans réagir → étape « pourquoi »
*    (5 raisons rapides + champ libre optionnel).
* 3. Sortie sans choisir de raison = dismiss "silent".
*/
var FacebookReferralFeedback = () => {
	const [visible, setVisible] = (0, import_react.useState)(false);
	const [reaction, setReaction] = (0, import_react.useState)(null);
	const [comment, setComment] = (0, import_react.useState)("");
	const [thanks, setThanks] = (0, import_react.useState)(false);
	const [askingDismiss, setAskingDismiss] = (0, import_react.useState)(false);
	const [dismissReason, setDismissReason] = (0, import_react.useState)(null);
	const [dismissComment, setDismissComment] = (0, import_react.useState)("");
	const cardRef = (0, import_react.useRef)(null);
	(0, import_react.useLayoutEffect)(() => {
		if (typeof document === "undefined") return;
		const root = document.documentElement;
		const el = cardRef.current;
		const set = (value) => {
			if (root.style.getPropertyValue("--fb-card-h") !== value) root.style.setProperty(FB_CARD_HEIGHT_VAR, value);
		};
		if (!visible || !el) {
			set("0px");
			return;
		}
		const apply = () => {
			set(`${Math.round(el.getBoundingClientRect().height) + 16}px`);
		};
		apply();
		const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(apply) : null;
		ro?.observe(el);
		window.addEventListener("resize", apply);
		return () => {
			ro?.disconnect();
			window.removeEventListener("resize", apply);
			set("0px");
		};
	}, [visible]);
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined") return void 0;
		try {
			if (sessionStorage.getItem(FLAG_KEY) !== "1") return void 0;
			const seenRaw = localStorage.getItem(SEEN_KEY);
			if (seenRaw) {
				const seenAt = parseInt(seenRaw, 10);
				if (!Number.isNaN(seenAt) && Date.now() - seenAt < SEEN_TTL_MS) return void 0;
			}
			const t = setTimeout(() => setVisible(true), SHOW_DELAY_MS);
			return () => clearTimeout(t);
		} catch {}
	}, []);
	const markSeen = () => {
		try {
			localStorage.setItem(SEEN_KEY, String(Date.now()));
		} catch {}
	};
	const handleClose = () => {
		if (!reaction && !askingDismiss) {
			setAskingDismiss(true);
			return;
		}
		closeNow({ silent: true });
	};
	const closeNow = ({ silent }) => {
		setVisible(false);
		markSeen();
		if (!reaction && silent) trackEvent("fb_referral_dismissed", {
			source: window.location.pathname,
			metadata: {
				had_reaction: false,
				reason: null,
				stage: askingDismiss ? "dismiss_step" : "initial"
			}
		});
	};
	const submitDismissReason = (r) => {
		setDismissReason(r);
		if (r === "other") return;
		trackEvent("fb_referral_dismissed", {
			source: window.location.pathname,
			metadata: {
				had_reaction: false,
				reason: r,
				stage: "dismiss_step"
			}
		});
		setThanks(true);
		markSeen();
		setTimeout(() => setVisible(false), 1500);
	};
	const submitDismissOther = () => {
		trackEvent("fb_referral_dismissed", {
			source: window.location.pathname,
			metadata: {
				had_reaction: false,
				reason: "other",
				comment: dismissComment.trim().slice(0, 500) || null,
				stage: "dismiss_step"
			}
		});
		setThanks(true);
		markSeen();
		setTimeout(() => setVisible(false), 1500);
	};
	const submitReaction = (r) => {
		setReaction(r);
		if (r !== "comment") {
			trackEvent("fb_referral_feedback", {
				source: window.location.pathname,
				metadata: { reaction: r }
			});
			setThanks(true);
			markSeen();
			setTimeout(() => setVisible(false), 1800);
		}
	};
	const submitComment = () => {
		trackEvent("fb_referral_feedback", {
			source: window.location.pathname,
			metadata: {
				reaction: "comment",
				comment: comment.trim().slice(0, 500) || null
			}
		});
		setThanks(true);
		markSeen();
		setTimeout(() => setVisible(false), 1800);
	};
	if (!visible) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		ref: cardRef,
		"data-testid": "fb-referral-card",
		className: cn("fixed z-[60] bottom-[calc(1rem+var(--cookie-banner-h,0px))] right-4 left-4 sm:left-auto sm:max-w-sm", "animate-in slide-in-from-bottom-4 fade-in duration-300"),
		role: "dialog",
		"aria-label": "Votre avis sur Guardiens",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "p-4 shadow-lg border-primary/20 bg-card",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start justify-between gap-2 mb-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-semibold text-foreground",
					children: askingDismiss ? "Avant de partir…" : "Bienvenue"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground mt-0.5",
					children: askingDismiss ? "Qu'est-ce qui vous fait fermer ce message ? (1 clic)" : "Vous arrivez de Facebook, votre avis m'aide énormément."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: handleClose,
					"aria-label": "Fermer",
					className: "text-muted-foreground hover:text-foreground transition-colors",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
				})]
			}), thanks ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 py-2 text-sm text-primary",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" }), "Merci, c'est noté."]
			}) : askingDismiss ? dismissReason === "other" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					autoFocus: true,
					value: dismissComment,
					onChange: (e) => setDismissComment(e.target.value),
					placeholder: "Dites-nous en deux mots…",
					rows: 3,
					maxLength: 500,
					className: "text-sm"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex justify-end gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						size: "sm",
						onClick: () => closeNow({ silent: true }),
						children: "Passer"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						onClick: submitDismissOther,
						children: "Envoyer"
					})]
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-1.5 mt-1",
				children: [DISMISS_REASONS.map(({ key, label }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					size: "sm",
					className: "justify-start text-xs h-8",
					onClick: () => submitDismissReason(key),
					children: label
				}, key)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => closeNow({ silent: true }),
					className: "text-[11px] text-muted-foreground hover:text-foreground underline underline-offset-2 mt-1 self-end",
					children: "Préfère ne pas répondre"
				})]
			}) : reaction === "comment" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					autoFocus: true,
					value: comment,
					onChange: (e) => setComment(e.target.value),
					placeholder: "Ce qui vous a plu, manqué, surpris…",
					rows: 3,
					maxLength: 500,
					className: "text-sm"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex justify-end gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						size: "sm",
						onClick: handleClose,
						children: "Plus tard"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						onClick: submitComment,
						children: "Envoyer"
					})]
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-3 gap-2 mt-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						size: "sm",
						className: "flex-col h-auto py-2 gap-1",
						onClick: () => submitReaction("useful"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThumbsUp, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[11px]",
							children: "Utile"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						size: "sm",
						className: "flex-col h-auto py-2 gap-1",
						onClick: () => submitReaction("meh"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Meh, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[11px]",
							children: "Bof"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						size: "sm",
						className: "flex-col h-auto py-2 gap-1",
						onClick: () => submitReaction("comment"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[11px]",
							children: "Commenter"
						})]
					})
				]
			})]
		})
	});
};
/**
* Lot REC2 : un refus de la base affiché à un membre laisse une trace.
*
* Avant ce lot, tout refus levé par RAISE EXCEPTION (P0001) ou par une règle
* d'accès (42501) restait invisible : ni journal, ni événement. Le 21/11/2026,
* aucune garde confirmée ne pouvait être annulée et rien ne le disait.
*/
/** Refus levé volontairement par la base, lu dans la réponse PostgREST. */
function isDatabaseRefusal(url, status, pgCode) {
	if (!/\/rest\/v1\//.test(url)) return false;
	return status === 400 && pgCode === "P0001" || status === 403 && pgCode === "42501";
}
/** « rpc:create_avis_annulation » ou « table:profiles », sans paramètre ni identifiant. */
function refusalTarget(url) {
	const rpc = url.match(/\/rest\/v1\/rpc\/([a-z0-9_]+)/i);
	if (rpc) return `rpc:${rpc[1]}`;
	const table = url.match(/\/rest\/v1\/([a-z0-9_]+)/i);
	return table ? `table:${table[1]}` : "inconnu";
}
/**
* Messages des garde-fous internes : un membre qui les lit est bloqué par une
* protection, et non par une règle qu'on lui explique. Chaque occurrence part
* au journal des erreurs.
*/
var GUARD_MESSAGE = /champs? sensibles?|modification interdite|immutable|only the .+ can|not authorized|is locked|réservé à l['’]équipe|forbidden_transition|must_use_/i;
function isGuardRefusal(message) {
	return Boolean(message && GUARD_MESSAGE.test(message));
}
/** Message nettoyé pour le journal : 160 signes, sans identifiant ni email. */
function cleanRefusalMessage(message) {
	return String(message ?? "").replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, "[id]").replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[email]").slice(0, 160);
}
/**
* Routes critiques où une réponse réseau non-2xx doit déclencher
* une alerte visible utilisateur + un log admin.
*
* Les autres routes laissent les composants gérer leurs erreurs localement.
*/
var CRITICAL_ROUTE_PATTERNS = [
	/^\/dashboard/,
	/^\/profile/,
	/^\/owner-profile/,
	/^\/sits(\/|$)/,
	/^\/messages/,
	/^\/search/,
	/^\/recherche/,
	/^\/mon-abonnement/,
	/^\/petites-missions(\/|$)/,
	/^\/notifications/,
	/^\/admin(\/|$)/
];
/**
* Domaines / chemins à ignorer (analytics, third-party, endpoints qui
* peuvent légitimement renvoyer 4xx, ex: vérification d'unicité).
*/
var IGNORED_URL_PATTERNS = [
	/google-analytics\.com/,
	/analytics\.google\.com/,
	/googletagmanager\.com/,
	/doubleclick\.net/,
	/facebook\.com\/tr/,
	/connect\.facebook\.net/,
	/sentry\.io/,
	/\/auth\/v1\/token/,
	/\/auth\/v1\/recover/,
	/\/auth\/v1\/otp/,
	/\/auth\/v1\/user/,
	/\/rest\/v1\/.*\?.*head=true/,
	/\/storage\/v1\/object\/sign/,
	/\/functions\/v1\/geocode(\?|$|\/)/,
	/\/functions\/v1\/geocode-guide-places(\?|$|\/)/,
	/\/functions\/v1\/og-/,
	/\/functions\/v1\/fetch-seo-data/,
	/\/__l5e\//
];
/**
* Statuts ignorés (gérés explicitement par le code applicatif).
*  - 401/403 : auth flows (login, refresh)
*  - 402 : crédits IA épuisés (Lovable AI Gateway), géré par toast métier côté appelant
*  - 404 : ressource introuvable (souvent géré par UI)
*  - 406 : PostgREST `.single()`/`.maybeSingle()` quand 0 ligne (comportement normal)
*  - 409 : conflits métier (ex: doublons)
*  - 416 : range non satisfaisable (pagination)
*  - 422 : validation côté serveur
*  - 429 : rate limit (IA ou API), géré par toast métier côté appelant
*/
var IGNORED_STATUSES = /* @__PURE__ */ new Set([
	401,
	403,
	402,
	404,
	406,
	409,
	416,
	422,
	429
]);
/**
* Extensions d'assets statiques. Les échecs sur ces ressources n'ont pas
* besoin d'alerter l'utilisateur (fallbacks UI, lazyWithRetry, polices système…).
*/
var ASSET_EXTENSION_RE = /\.(png|jpe?g|gif|webp|avif|svg|ico|bmp|tiff?|js|mjs|css|map|woff2?|ttf|otf|eot|mp3|mp4|webm|ogg|wav|m4a|pdf|zip|wasm)(\?.*)?(#.*)?$/i;
/**
* Destinations Request indiquant un asset (Fetch spec `request.destination`).
*/
var ASSET_DESTINATIONS = /* @__PURE__ */ new Set([
	"image",
	"script",
	"style",
	"font",
	"audio",
	"video",
	"track",
	"object",
	"embed",
	"manifest",
	"worker",
	"sharedworker",
	"serviceworker"
]);
var isAssetRequest = (url, input) => {
	if (input instanceof Request && input.destination && ASSET_DESTINATIONS.has(input.destination)) return true;
	try {
		const u = new URL(url, typeof window !== "undefined" ? window.location.href : "http://x");
		if (ASSET_EXTENSION_RE.test(u.pathname)) return true;
	} catch {
		if (ASSET_EXTENSION_RE.test(url)) return true;
	}
	return false;
};
var isCriticalRoute = (pathname) => CRITICAL_ROUTE_PATTERNS.some((re) => re.test(pathname));
var shouldIgnoreUrl = (url) => IGNORED_URL_PATTERNS.some((re) => re.test(url));
/** Longueur max du corps de réponse journalisé. */
var MAX_BODY_CHARS = 500;
var EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
/**
* Lit le corps d'une réponse d'erreur pour le diagnostic (PostgREST renvoie
* message / details / hint / code). Lecture sur un CLONE uniquement : le flux
* d'origine reste intact pour l'application. Jamais de corps de requête,
* jamais d'en-tête, jamais de jeton. Les emails sont masqués.
*/
var readErrorBody = async (response) => {
	try {
		const raw = await response.clone().text();
		if (!raw) return null;
		return raw.slice(0, MAX_BODY_CHARS).replace(EMAIL_RE, "[email masqué]");
	} catch {
		return null;
	}
};
/**
* Extrait les champs d'erreur PostgREST (code / message / details / hint) quand
* le corps est du JSON. Silencieux si le corps n'est pas exploitable.
*/
var extractPgFields = (body) => {
	if (!body) return {};
	try {
		const parsed = JSON.parse(body);
		if (!parsed || typeof parsed !== "object") return {};
		const out = {};
		const mask = (v) => String(v).slice(0, MAX_BODY_CHARS).replace(EMAIL_RE, "[email masqué]");
		if (parsed.code) out.pg_code = mask(parsed.code);
		if (parsed.message) out.pg_message = mask(parsed.message);
		if (parsed.details) out.pg_details = mask(parsed.details);
		if (parsed.hint) out.pg_hint = mask(parsed.hint);
		return out;
	} catch {
		return {};
	}
};
/**
* Erreurs métier levées volontairement par la base via RAISE EXCEPTION
* (code P0001), que ce soit une fonction RPC ou un trigger sur une écriture
* directe de table (ex: doublon de titre sur small_missions). PostgREST les
* renvoie en 400, mais ce sont des refus fonctionnels attendus (doublon
* d'alerte, quota de zones atteint, ville ou rayon invalide, annonce déjà
* en ligne), déjà traités par un message clair côté appelant.
* Aucun toast technique, aucun log admin.
*/
var isBusinessRpcRefusal = (url, status, pg) => status === 400 && /\/rest\/v1\//.test(url) && pg.pg_code === "P0001";
var NetworkErrorMonitor = () => {
	const location = useLocation$1();
	const pathnameRef = (0, import_react.useRef)(location.pathname);
	const lastAlertRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		pathnameRef.current = location.pathname;
	}, [location.pathname]);
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined" || !window.fetch) return;
		if (window.__networkMonitorInstalled) return;
		window.__networkMonitorInstalled = true;
		const originalFetch = window.fetch.bind(window);
		window.fetch = async (...args) => {
			const [input, init] = args;
			const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
			const method = (init?.method ?? (input instanceof Request ? input.method : "GET")).toUpperCase();
			let response;
			try {
				response = await originalFetch(...args);
			} catch (err) {
				throw err;
			}
			try {
				const path = pathnameRef.current;
				const status = response.status;
				if ((status === 400 || status === 403) && /\/rest\/v1\//.test(url) && !shouldIgnoreUrl(url)) (async () => {
					try {
						const pg = extractPgFields(await readErrorBody(response));
						if (!isDatabaseRefusal(url, status, pg.pg_code)) return;
						const target = refusalTarget(url);
						const message = cleanRefusalMessage(pg.pg_message);
						trackEvent("member_action_refused", { metadata: {
							target,
							method,
							route: path,
							message,
							...pg.pg_hint ? { hint: pg.pg_hint.slice(0, 60) } : {}
						} });
						if (isGuardRefusal(pg.pg_message)) reportError(/* @__PURE__ */ new Error(`Action refusée par un garde-fou : ${target} · ${message}`), {
							source: "MemberActionRefused",
							route: path,
							method,
							target,
							status,
							...pg
						}, { fingerprintKey: `refusal:${target}:${message}` });
					} catch {}
				})();
				if (isCriticalRoute(path) && !shouldIgnoreUrl(url) && !isAssetRequest(url, input) && !IGNORED_STATUSES.has(status) && status >= 400 && status < 600) {
					const dedupeKey = `${method}:${url}:${status}`;
					const now = Date.now();
					const last = lastAlertRef.current;
					if (!last || last.key !== dedupeKey || now - last.ts > 5e3) (async () => {
						const responseBody = await readErrorBody(response);
						const pgFields = extractPgFields(responseBody);
						if (isBusinessRpcRefusal(url, status, pgFields)) return;
						lastAlertRef.current = {
							key: dedupeKey,
							ts: now
						};
						const handleRetry = async () => {
							if (method === "GET") try {
								if ((await originalFetch(...args)).ok) {
									toast.success("Connexion rétablie", { duration: 3e3 });
									return;
								}
							} catch {}
							window.location.reload();
						};
						if (typeof document === "undefined" || document.visibilityState !== "hidden") toast.error("Problème de connexion au service", {
							description: `Une requête a échoué (statut ${status}). Veuillez réessayer.`,
							duration: 8e3,
							action: {
								label: "Réessayer",
								onClick: () => {
									handleRetry();
								}
							}
						});
						reportError(/* @__PURE__ */ new Error(`Network non-2xx: ${status} ${method} ${url}`), {
							source: "NetworkErrorMonitor",
							route: path,
							method,
							url,
							status,
							...responseBody ? { response_body: responseBody } : {},
							...pgFields
						}, { fingerprintKey: networkFingerprintKey(method, url, status) });
					})();
				}
			} catch {}
			return response;
		};
		return () => {
			window.fetch = originalFetch;
			window.__networkMonitorInstalled = false;
		};
	}, []);
	return null;
};
/** Textes du bandeau (lot C1, volet publicitaire ajouté le 31/10/2026). */
var COOKIE_BANNER_TEXT = {
	title: "Un mot sur les cookies",
	body: "Nous mesurons l'audience du site pour l'améliorer, et l'efficacité de nos publicités, seulement avec votre accord. Les cookies nécessaires au fonctionnement, comme votre connexion, restent actifs.",
	accept: "Tout accepter",
	refuse: "Tout refuser",
	customize: "Personnaliser",
	save: "Enregistrer mon choix",
	analyticsLabel: "Mesure d'audience",
	analyticsText: "Google Analytics compte les visites et les pages vues, pour savoir ce qui vous sert et améliorer le site.",
	adsLabel: "Mesure des publicités",
	adsText: "Google Ads indique quelles publicités ont amené une inscription. Vos données ne servent pas à personnaliser les publicités.",
	necessaryLabel: "Fonctionnement du site",
	necessaryText: "Connexion, sécurité et mémorisation de ce choix. Toujours actifs.",
	more: "Tout savoir sur les cookies",
	compactBody: "Nous mesurons l'audience et nos publicités, seulement avec votre accord.",
	compactMore: "En savoir plus",
	regionLabel: "Cookies",
	folded: "Cookies : votre choix"
};
function setBannerHeight(root, value) {
	if (root.style.getPropertyValue("--cookie-banner-h") === value) return;
	root.style.setProperty(COOKIE_BANNER_HEIGHT_VAR, value);
	window.dispatchEvent(new Event(COOKIE_BANNER_HEIGHT_EVENT));
}
/**
* Lot INS4 (05/12/2026, conseil du 03/12, décision 1) : sur ces pages, au
* téléphone, le bandeau s'ouvre replié en une pastille en haut à droite, pour
* laisser « Créer mon compte » visible. Rien n'est chargé tant qu'aucun choix
* n'est fait ; un toucher sur la pastille ouvre le bandeau complet.
*/
var FOLDED_BANNER_PATHS = ["/inscription"];
var NARROW_QUERY = "(max-width: 767px)";
function shouldFoldBanner(pathname, narrow) {
	return narrow && FOLDED_BANNER_PATHS.includes(pathname);
}
function useNarrowViewport() {
	const [narrow, setNarrow] = (0, import_react.useState)(() => typeof window !== "undefined" && typeof window.matchMedia === "function" ? window.matchMedia(NARROW_QUERY).matches : false);
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
		const mq = window.matchMedia(NARROW_QUERY);
		const onChange = () => setNarrow(mq.matches);
		onChange();
		mq.addEventListener?.("change", onChange);
		return () => mq.removeEventListener?.("change", onChange);
	}, []);
	return narrow;
}
/** Trois boutons de même poids : 44 px, même contour, texte sur une ligne à 360 px. */
var COMPACT_BUTTON = "h-11 w-full whitespace-nowrap rounded-full px-1 text-[13px] font-medium";
/**
* Bandeau de consentement : en bas d'écran, sans voile ni blocage.
* Trois boutons identiques, aucune case pré-cochée, aucune fermeture valant accord.
* Deux volets distincts : mesure d'audience et mesure des publicités.
*/
function CookieConsentBanner() {
	const [open, setOpen] = (0, import_react.useState)(false);
	const [customizing, setCustomizing] = (0, import_react.useState)(false);
	const [analytics, setAnalytics] = (0, import_react.useState)(false);
	const [ads, setAds] = (0, import_react.useState)(false);
	const titleRef = (0, import_react.useRef)(null);
	const bannerRef = (0, import_react.useRef)(null);
	const { pathname } = useLocation$1();
	const narrow = useNarrowViewport();
	const [unfolded, setUnfolded] = (0, import_react.useState)(false);
	const folded = !customizing && !unfolded && shouldFoldBanner(pathname, narrow);
	(0, import_react.useLayoutEffect)(() => {
		if (typeof document === "undefined") return;
		const root = document.documentElement;
		const el = bannerRef.current;
		if (!open || !el) {
			setBannerHeight(root, "0px");
			return;
		}
		const apply = () => {
			setBannerHeight(root, `${Math.round(el.getBoundingClientRect().height)}px`);
		};
		apply();
		const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(apply) : null;
		ro?.observe(el);
		window.addEventListener("resize", apply);
		return () => {
			ro?.disconnect();
			window.removeEventListener("resize", apply);
			setBannerHeight(root, "0px");
		};
	}, [
		open,
		customizing,
		folded
	]);
	(0, import_react.useEffect)(() => {
		setOpen(shouldShowBanner());
		const reopen = () => {
			if (isBotUserAgent()) return;
			setAnalytics(getStoredConsent() === "granted");
			setAds(getStoredAdsConsent() === "granted");
			setCustomizing(true);
			setOpen(true);
			setTimeout(() => titleRef.current?.focus(), 0);
		};
		window.addEventListener("open-cookie-preferences", reopen);
		return () => window.removeEventListener("open-cookie-preferences", reopen);
	}, []);
	if (!open) return null;
	const decide = (grantedAnalytics, grantedAds) => {
		setStoredConsent(grantedAnalytics ? "granted" : "denied", grantedAds ? "granted" : "denied");
		setOpen(false);
		setCustomizing(false);
	};
	const t = COOKIE_BANNER_TEXT;
	if (folded) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		role: "region",
		"aria-label": t.regionLabel,
		"data-testid": "cookie-banner-folded",
		className: "fixed right-3 top-[calc(env(safe-area-inset-top)+1rem)] z-[1300] animate-fade-in",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			variant: "outline",
			className: "h-11 rounded-full bg-card px-4 text-[13px] font-medium shadow-md",
			"aria-expanded": false,
			onClick: () => setUnfolded(true),
			"data-testid": "cookie-banner-unfold",
			children: t.folded
		})
	});
	if (!customizing) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		ref: bannerRef,
		role: "region",
		"aria-label": t.regionLabel,
		"data-testid": "cookie-banner",
		"data-compact": "true",
		className: "fixed inset-x-0 bottom-0 z-[1300] px-3 pb-[calc(env(safe-area-inset-bottom)+0.5rem)] animate-fade-in",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex max-w-3xl flex-col gap-1.5 rounded-2xl border border-border bg-card p-2.5 text-card-foreground shadow-lg",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-[13px] leading-[18px] text-muted-foreground font-body",
				children: [
					t.compactBody,
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/cookies",
						className: "underline underline-offset-2 text-foreground hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm",
						children: t.compactMore
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-3 gap-2",
				"data-testid": "cookie-actions",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						className: COMPACT_BUTTON,
						onClick: () => decide(true, true),
						children: t.accept
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						className: COMPACT_BUTTON,
						onClick: () => decide(false, false),
						children: t.refuse
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						className: COMPACT_BUTTON,
						onClick: () => {
							setCustomizing(true);
							setTimeout(() => titleRef.current?.focus(), 0);
						},
						children: t.customize
					})
				]
			})]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		ref: bannerRef,
		role: "region",
		"aria-labelledby": "cookie-banner-title",
		"data-testid": "cookie-banner",
		className: "fixed inset-x-0 bottom-0 z-[1300] max-h-[100dvh] overflow-y-auto p-3 sm:p-4 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] animate-fade-in",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-3xl rounded-2xl border border-border bg-card text-card-foreground shadow-lg p-4 sm:p-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "cookie-banner-title",
					ref: titleRef,
					tabIndex: -1,
					className: "font-heading text-lg sm:text-xl font-semibold text-foreground outline-none",
					children: t.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1.5 text-sm text-muted-foreground font-body",
					children: [
						t.body,
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/cookies",
							className: "underline underline-offset-2 text-foreground hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm",
							children: t.more
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 space-y-3",
					"data-testid": "cookie-customize",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between gap-4 rounded-xl bg-muted/50 p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-medium text-foreground",
								id: "cookie-necessary-label",
								children: t.necessaryLabel
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: t.necessaryText
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
								checked: true,
								disabled: true,
								"aria-labelledby": "cookie-necessary-label"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between gap-4 rounded-xl bg-muted/50 p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "cookie-analytics",
								className: "text-sm font-medium text-foreground",
								children: t.analyticsLabel
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: t.analyticsText
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
								id: "cookie-analytics",
								checked: analytics,
								onCheckedChange: setAnalytics
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between gap-4 rounded-xl bg-muted/50 p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "cookie-ads",
								className: "text-sm font-medium text-foreground",
								children: t.adsLabel
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: t.adsText
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
								id: "cookie-ads",
								checked: ads,
								onCheckedChange: setAds
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2",
					"data-testid": "cookie-actions",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							className: "w-full",
							onClick: () => decide(true, true),
							children: t.accept
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							className: "w-full",
							onClick: () => decide(false, false),
							children: t.refuse
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							className: "w-full",
							onClick: () => decide(analytics, ads),
							children: t.save
						})
					]
				})
			]
		})
	});
}
/**
* Mesure réelle de la vitesse chez les visiteurs (lot P2b).
*
* LCP, INP, CLS, FCP, TTFB et la plus longue tâche des 10 premières secondes
* sont envoyés dans analytics_events (événement web_vital) par le même
* circuit que les autres événements (trackEventBeacon), sans identifiant de
* membre : chemin normalisé, type d'appareil, connecté ou visiteur, type de
* connexion, identifiant du build. Aucune donnée personnelle.
*
* Règles :
*  - échantillonnage par page vue : 100 % mobile et tablette, 25 % ordinateur ;
*  - chaque métrique n'est envoyée qu'une fois par page vue, quand elle est
*    finale (page masquée ou quittée). Les métriques prêtes au même moment
*    partent dans une seule ligne, pour ménager le plafond d'insertions
*    anonymes (120 par minute) partagé avec page_view et l'inscription ;
*  - consentement : mêmes règles que page_view (mesure d'audience interne,
*    sans cookie ni traceur tiers, exemptée). GA4 n'est jamais appelé ici ;
*  - robots exclus.
*
* Lot P2c : envoi seulement depuis guardiens.fr (jamais la version d'essai,
* lovable.app, lovableproject.com, localhost ni les tests), jamais pour une
* page masquée au chargement ou de largeur illisible, jamais pour un robot
* ou Prerender. La propriété host permet à la carte admin d'ignorer les
* mesures anciennes ou parasites.
*
* Lot perf 1 (14/10/2026) : chemin regroupé par gabarit (/annonces/:id pour
* une fiche lue par slug), chemin exact dans path_full, vue « hard » ou
* « soft » (navigation interne) et identifiant de vue pv ; attribution du LCP
* (élément, phases) et du CLS (plus grand décalage) ; jalons métier
* FIRST_CARD, FIRST_CARD_PHOTO et SIT_HERO (perfMarks.ts), mesurés aussi en
* navigation interne, avec « abandoned » quand la vue se termine avant le
* jalon ; robots, navigateurs pilotés et ?perf_lab=1 exclus (labTraffic.ts).
*
* Lot perf 18 (04/11/2026) : attribution du CLS enrichie (valeur, moment,
* état de chargement, déplacement vertical, élément juste au-dessus de la
* cible, trois plus grands décalages), sous le plafond de 2 048 octets de
* l'insertion anonyme (fitVitalPayload).
*
* Lot perf 19 (09/11/2026) : sur une liste, FIRST_RESULT (fin de la première
* recherche, attr outcome) vaut réponse ; une vue sans première recherche
* aboutie reste comptée abandonnée sous FIRST_CARD (série continue).
* GESTURE_CARD mesure la carte après un geste ; la ligne porte triggers
* (motifs des recherches, « 1:init,2:radius », 6 au plus), same_key
* (relances évitées) et gesture. fitVitalPayload retire triggers en premier.
*
* Lot perf 20 (16/11/2026) : l'INP est la pire interaction de tout le
* document, navigations internes comprises, mais la ligne porte le chemin
* d'arrivée. L'attribution ajoute page (gabarit de la vue affichée au moment
* du geste, perfViewAt) et page_nav (hard ou soft) ; la carte admin range
* l'INP sous cette page (summarizeVitals).
*/
/** Part des pages vues mesurées, par type d'appareil. */
var WEB_VITAL_SAMPLE_RATE = {
	mobile: 1,
	tablet: 1,
	desktop: .25
};
/** Fenêtre d'observation de la plus longue tâche. */
var LONG_TASK_WINDOW_MS = 1e4;
function deviceKind(width) {
	if (width < 768) return "mobile";
	if (width < 1024) return "tablet";
	return "desktop";
}
var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/**
* Gabarits dont le dernier segment est un identifiant ou un slug (lot perf 1) :
* une fiche lue par slug compte avec les autres fiches. Les pages de liste
* (/annonces/international, /petites-missions/creer) gardent leur nom.
*/
var TEMPLATE_PREFIXES = [
	"annonces",
	"sits",
	"gardiens",
	"house-sitting",
	"guides",
	"actualites",
	"petites-missions",
	"projets"
];
var TEMPLATE_KEEP = /* @__PURE__ */ new Set([
	"international",
	"demo",
	"creer",
	"nouvelle",
	"carte",
	"create",
	"new",
	"publier"
]);
/** Pages dont le second segment est un jeton personnel, jamais recopié. */
var TOKEN_PREFIXES = /* @__PURE__ */ new Set([
	"annonce-noel",
	"ma-ligne",
	"ma-periode",
	"unsubscribe",
	"desinscription",
	"reset-password",
	"invitation"
]);
/** Chemin exact sans requête ni jeton, borné (champ path_full). */
function exactVitalPath(pathname) {
	const segs = ((pathname || "/").split(/[?#]/)[0] || "/").split("/");
	return segs.map((seg, i) => {
		if (!seg) return seg;
		if (i === 2 && TOKEN_PREFIXES.has(segs[1])) return ":token";
		if (UUID.test(seg) || /^[0-9a-f]{16,}$/i.test(seg) || /^[A-Za-z0-9_-]{32,}$/.test(seg)) return ":id";
		return seg;
	}).join("/").slice(0, 160);
}
/** Chemin sans requête, identifiants (uuid, nombres, jetons, slugs de fiche) remplacés par :id. */
function normalizeVitalPath(pathname) {
	const clean = (pathname || "/").split(/[?#]/)[0];
	const segs = clean.split("/");
	if (segs.length === 3 && TEMPLATE_PREFIXES.includes(segs[1]) && segs[2] && !TEMPLATE_KEEP.has(segs[2])) return `/${segs[1]}/:id`;
	const out = clean.split("/").map((seg) => {
		if (!seg) return seg;
		if (UUID.test(seg)) return ":id";
		if (/^\d+$/.test(seg)) return ":id";
		if (/^[0-9a-f]{16,}$/i.test(seg)) return ":id";
		return seg;
	}).join("/").slice(0, 120);
	return out.length > 1 && out.endsWith("/") ? out.slice(0, -1) : out || "/";
}
function roundVital(name, value) {
	return name === "CLS" ? Math.round(value * 1e3) / 1e3 : Math.round(value);
}
/** Seuils officiels pour la plus longue tâche (non fournie par web-vitals). */
function longTaskRating(ms) {
	if (ms <= 200) return "good";
	if (ms <= 500) return "needs-improvement";
	return "poor";
}
/**
* Collecteur pur d'une page vue : échantillonnage décidé une fois,
* `record` garde la dernière valeur, `flush` envoie ce qui ne l'a pas été.
*/
function createVitalsCollector(env) {
	const device = deviceKind(env.width);
	const sampled = isPublicVitalHost(env.host) && env.width > 0 && (env.random ?? Math.random)() < WEB_VITAL_SAMPLE_RATE[device];
	const pending = /* @__PURE__ */ new Map();
	const sent = /* @__PURE__ */ new Set();
	const send = env.send ?? ((metadata) => {
		trackEventBeacon("web_vital", {
			source: "web_vitals",
			metadata: fitVitalPayload(metadata),
			anonymous: true
		});
	});
	const base = {
		host: WEB_VITAL_HOST,
		path: normalizeVitalPath(env.pathname),
		path_full: exactVitalPath(env.pathname),
		nav: "hard",
		pv: env.pv ?? null,
		device,
		auth: env.connected ? "member" : "visitor",
		connection: env.connection ?? null,
		build: BUILD_ID
	};
	return {
		sampled,
		base,
		record(name, value, rating, attr) {
			if (!sampled || sent.has(name) || !Number.isFinite(value)) return;
			pending.set(name, attr ? {
				value: roundVital(name, value),
				rating,
				attr
			} : {
				value: roundVital(name, value),
				rating
			});
		},
		flush() {
			if (!sampled || pending.size === 0) return;
			const metrics = {};
			for (const [k, v] of pending) {
				metrics[k] = v;
				sent.add(k);
			}
			pending.clear();
			send({
				...base,
				metrics
			});
		}
	};
}
/** Gabarit suivi par les jalons : liste d'annonces ou fiche d'annonce. */
function milestoneTemplate(pathname) {
	const path = exactVitalPath(pathname).replace(/\/$/, "") || "/";
	if (path === "/annonces") return "list";
	const segs = path.split("/");
	if (segs.length === 3 && segs[1] === "sits" && segs[2] && !TEMPLATE_KEEP.has(segs[2])) return "fiche";
	if (segs.length === 3 && segs[1] === "annonces" && segs[2] && !TEMPLATE_KEEP.has(segs[2])) return "fiche";
	return null;
}
/** Seuils des jalons, alignés sur ceux du LCP (2,5 s et 4 s). */
function milestoneRating(ms) {
	if (ms <= 2500) return "good";
	if (ms <= 4e3) return "needs-improvement";
	return "poor";
}
/**
* Jalon principal : nom sous lequel une vue sans réponse est marquée
* « abandoned » (FIRST_CARD gardé sur une liste pour que la série des
* abandons reste comparable aux semaines d'avant). Lot perf 19 : une liste a
* répondu dès FIRST_RESULT (première recherche aboutie, vide comprise) ou
* FIRST_CARD (ANSWERED). EXPECTED : jalons qui envoient la ligne sans attendre
* la fin de la vue (une liste vide attend la fin, un geste peut suivre).
*/
var PRIMARY = {
	list: "FIRST_CARD",
	fiche: "SIT_HERO"
};
var ANSWERED = {
	list: ["FIRST_RESULT", "FIRST_CARD"],
	fiche: ["SIT_HERO"]
};
var EXPECTED = {
	list: ["FIRST_CARD", "FIRST_CARD_PHOTO"],
	fiche: ["SIT_HERO"]
};
/**
* Une ligne par vue d'un gabarit suivi : jalons atteints, ou jalon principal
* marqué « abandoned » avec le temps écoulé quand la vue se termine avant.
* Pure, testée (src/__tests__/perf1/).
*/
function createMilestoneReporter(env) {
	const views = /* @__PURE__ */ new Map();
	const done = /* @__PURE__ */ new Set();
	let current = null;
	const newPv = env.newPv ?? randomPv;
	const stateOf = (view) => {
		let st = views.get(view.seq);
		if (!st) {
			st = {
				view,
				pv: view.seq === 0 ? env.hardPv : newPv(),
				metrics: {},
				extra: {},
				sent: done.has(view.seq)
			};
			views.set(view.seq, st);
		}
		if (view.path !== st.view.path) st.view = view;
		if (!current || view.seq >= current.seq) current = view;
		return st;
	};
	const answered = (st, template) => ANSWERED[template].some((k) => st.metrics[k]);
	const close = (st) => {
		st.sent = true;
		done.add(st.view.seq);
		views.delete(st.view.seq);
	};
	const flushState = (st, endedAt) => {
		if (st.sent || !env.sampled) return;
		const template = milestoneTemplate(st.view.path);
		if (!template && Object.keys(st.metrics).length === 0) {
			if (endedAt !== null) close(st);
			return;
		}
		if (st.skip && Object.keys(st.metrics).length === 0) {
			if (endedAt !== null) close(st);
			return;
		}
		let abandoned = false;
		if (template && endedAt !== null && !st.skip && !answered(st, template)) {
			st.metrics[PRIMARY[template]] = {
				value: Math.max(0, Math.round(endedAt - st.view.start)),
				rating: "abandoned"
			};
			abandoned = true;
		}
		if (Object.keys(st.metrics).length === 0) return;
		close(st);
		env.send({
			...env.base,
			...st.extra,
			path: normalizeVitalPath(st.view.path),
			path_full: exactVitalPath(st.view.path),
			nav: st.view.nav,
			pv: st.pv,
			...abandoned ? { abandoned: true } : {},
			metrics: st.metrics
		});
	};
	return {
		onMilestone(m) {
			const st = stateOf(m.view);
			if (st.sent) return;
			const value = Math.round(m.value);
			st.metrics[m.name] = m.attr ? {
				value,
				rating: milestoneRating(value),
				attr: m.attr
			} : {
				value,
				rating: milestoneRating(value)
			};
			if (m.extra) Object.assign(st.extra, m.extra);
			const template = milestoneTemplate(m.view.path);
			if (template && EXPECTED[template].every((k) => st.metrics[k])) flushState(st, null);
		},
		onViewEnd(view, endedAt) {
			flushState(stateOf(view), endedAt);
		},
		onSkip(view, reason) {
			const st = stateOf(view);
			if (!st.sent) st.skip = reason;
		},
		/** Lot perf 19 : champs de la ligne (triggers, same_key, gesture) tenus à jour jusqu'à l'envoi. */
		onExtra(view, extra) {
			const st = stateOf(view);
			if (!st.sent) Object.assign(st.extra, extra);
		},
		/**
		* Page masquée (final faux) : la vue part seulement si son jalon principal
		* est là, sinon elle attend (le visiteur peut revenir). Page quittée
		* (final vrai) : la vue part, abandonnée si besoin.
		*/
		flushCurrent(endedAt, view, final = true) {
			const v = view ?? current;
			if (!v) return;
			const st = stateOf(v);
			const template = milestoneTemplate(st.view.path);
			if (!final && template && !answered(st, template)) return;
			flushState(st, final ? endedAt : null);
		}
	};
}
function randomPv() {
	try {
		const b = /* @__PURE__ */ new Uint8Array(8);
		crypto.getRandomValues(b);
		return Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
	} catch {
		return Math.random().toString(16).slice(2, 18);
	}
}
var shortSelector = (s) => typeof s === "string" ? s.slice(0, 120) : void 0;
function fitVitalPayload(metadata) {
	const size = (x) => {
		try {
			return JSON.stringify(x).length;
		} catch {
			return 0;
		}
	};
	if (size(metadata) <= 1400) return metadata;
	let base = metadata;
	if ("triggers" in metadata) {
		const { triggers: _t, ...rest } = metadata;
		base = rest;
		if (size(base) <= 1400) return base;
	}
	const metrics = base.metrics;
	const cls = metrics?.CLS?.attr;
	if (!metrics || !cls) return base;
	const copy = {
		...base,
		metrics: {
			...metrics,
			CLS: {
				...metrics.CLS,
				attr: { ...cls }
			}
		}
	};
	const attr = copy.metrics.CLS.attr;
	for (const k of [
		"shifts",
		"above",
		"top",
		"n",
		"load_state"
	]) {
		delete attr[k];
		if (size(copy) <= 1400) break;
	}
	return copy;
}
/** Sélecteur court d'un nœud : balise, id, trois classes au plus, et son parent. Sans texte ni attribut de contenu. */
function compactSelector(node) {
	const el = node && node.nodeType === 1 ? node : node?.parentElement ?? null;
	if (!el) return void 0;
	const one = (e) => {
		const id = e.id ? `#${e.id}` : "";
		const cls = typeof e.className === "string" ? e.className.trim().split(/\s+/).filter(Boolean).slice(0, 3).map((c) => `.${c}`).join("") : "";
		return `${e.tagName.toLowerCase()}${id}${cls}`;
	};
	const parent = el.parentElement;
	return (parent && parent !== document.body ? `${one(parent)}>${one(el)}` : one(el)).slice(0, 120);
}
/** Élément juste au-dessus de la cible (frère précédent, sinon celui d'un ancêtre) : candidat pousseur. */
function pusherCandidate(node) {
	let el = node && node.nodeType === 1 ? node : node?.parentElement ?? null;
	for (let depth = 0; el && depth < 6; depth++) {
		const prev = el.previousElementSibling;
		if (prev && prev.tagName !== "SCRIPT" && prev.tagName !== "STYLE") return compactSelector(prev);
		el = el.parentElement;
		if (!el || el === document.body) return void 0;
	}
}
/** Attribution réduite : élément et phases du LCP, cible du plus grand décalage. Sans URL ni jeton. */
function vitalAttribution(m, viewAt = perfViewAt) {
	const a = m.attribution;
	if (!a) return void 0;
	if (m.name === "LCP") {
		const out = {};
		const target = shortSelector(a.target);
		if (target) out.target = target;
		for (const [k, key] of [
			["timeToFirstByte", "ttfb"],
			["resourceLoadDelay", "load_delay"],
			["resourceLoadDuration", "load_time"],
			["elementRenderDelay", "render_delay"]
		]) {
			const v = a[k];
			if (typeof v === "number" && Number.isFinite(v)) out[key] = Math.round(v);
		}
		return out;
	}
	if (m.name === "CLS") {
		const out = {};
		const target = shortSelector(a.largestShiftTarget);
		if (target) out.target = target;
		if (typeof a.largestShiftValue === "number") out.value = Math.round(a.largestShiftValue * 1e3) / 1e3;
		if (typeof a.largestShiftTime === "number") out.t = Math.round(a.largestShiftTime);
		if (typeof a.loadState === "string") out.load_state = a.loadState;
		const src = a.largestShiftSource;
		if (src?.previousRect && src?.currentRect) {
			out.dy = Math.round(src.currentRect.y - src.previousRect.y);
			out.top = Math.round(src.previousRect.y);
		}
		const above = pusherCandidate(src?.node ?? null);
		if (above) out.above = above;
		const entries = m.entries ?? [];
		if (entries.length) {
			out.n = entries.length;
			out.shifts = [...entries].sort((x, y) => y.value - x.value).slice(0, 3).map((e) => `${Math.round(e.startTime)}:${Math.round(e.value * 1e3) / 1e3}:${(compactSelector(e.sources?.find((x) => x.node)?.node ?? null) ?? "?").slice(-70)}`).join("|").slice(0, 240);
		}
		return Object.keys(out).length ? out : void 0;
	}
	if (m.name === "INP") {
		const out = {};
		const target = shortSelector(a.interactionTarget);
		if (target) out.target = target;
		for (const [k, key] of [
			["inputDelay", "input_delay"],
			["processingDuration", "processing"],
			["presentationDelay", "presentation"]
		]) {
			const v = a[k];
			if (typeof v === "number" && Number.isFinite(v)) out[key] = Math.round(v);
		}
		if (typeof a.loadState === "string") out.load_state = a.loadState;
		if (typeof a.interactionTime === "number" && Number.isFinite(a.interactionTime)) try {
			const v = viewAt(a.interactionTime);
			if (v?.path) {
				out.page = normalizeVitalPath(v.path);
				out.page_nav = v.nav;
			}
		} catch {}
		return Object.keys(out).length ? out : void 0;
	}
}
function connectionType() {
	return navigator.connection?.effectiveType ?? null;
}
function hasSessionToken() {
	try {
		for (let i = 0; i < localStorage.length; i++) {
			const k = localStorage.key(i) ?? "";
			if (k.startsWith("sb-") && k.endsWith("-auth-token")) return true;
		}
	} catch {}
	return false;
}
/** Seuls domaines autorisés à envoyer une mesure (lot P2c). */
var WEB_VITAL_HOSTS = ["guardiens.fr", "www.guardiens.fr"];
/** Valeur de host écrite dans les mesures, lue par la carte admin. */
var WEB_VITAL_HOST = "guardiens.fr";
function isPublicVitalHost(hostname) {
	return WEB_VITAL_HOSTS.includes((hostname ?? "").toLowerCase());
}
var VITAL_BOT_UA = /prerender|bot|crawler|spider|headlesschrome/i;
/** Décide si cette page vue peut envoyer des mesures. Pure, testée. */
function shouldReportVitals(g) {
	if (g.mode === "test") return false;
	if (g.lab) return false;
	if (!isPublicVitalHost(g.hostname)) return false;
	if (VITAL_BOT_UA.test(g.userAgent || "")) return false;
	if (!Number.isFinite(g.width) || g.width <= 0) return false;
	if (g.visibility !== "visible") return false;
	if (!g.painted) return false;
	return true;
}
/** Vrai si la page a déjà peint (une page restée masquée ne peint pas). */
function hasPainted() {
	try {
		return performance_default.getEntriesByType("paint").length > 0;
	} catch {
		return false;
	}
}
/** Le CLS reste ouvert tant que la page d'arrivée est à l'écran ; une fois clos, il le reste. Pure, testée. */
function clsStillOpen(startPath, currentPath, alreadyClosed) {
	if (alreadyClosed) return false;
	return exactVitalPath(startPath) === exactVitalPath(currentPath);
}
var started = false;
/** Démarre la mesure une fois par document. `onPerfEntry` : rappel de test ou de débogage. */
var reportWebVitals = (onPerfEntry) => {
	if (typeof window === "undefined" || started) return;
	started = true;
	if (isBotUserAgent()) return;
	if (!shouldReportVitals({
		hostname: window.location.hostname,
		userAgent: navigator.userAgent,
		width: window.innerWidth,
		visibility: document.visibilityState,
		painted: hasPainted(),
		mode: "production",
		lab: isAutomatedBrowser() || isPerfLabSession()
	})) return;
	const hardPv = randomPv();
	const collector = createVitalsCollector({
		width: window.innerWidth,
		pathname: window.location.pathname,
		host: window.location.hostname,
		connected: hasSessionToken(),
		connection: connectionType(),
		pv: hardPv
	});
	if (!collector.sampled && !onPerfEntry) return;
	const { path: _p, path_full: _pf, nav: _n, pv: _pv, ...milestoneBase } = collector.base;
	const milestones = createMilestoneReporter({
		sampled: collector.sampled,
		base: milestoneBase,
		hardPv,
		send: (metadata) => {
			trackEventBeacon("web_vital", {
				source: "web_vitals",
				metadata: fitVitalPayload(metadata),
				anonymous: true
			});
		}
	});
	subscribePerfMarks({
		onMilestone: (m) => milestones.onMilestone(m),
		onViewEnd: (v, at) => milestones.onViewEnd(v, at),
		onSkip: (v, reason) => milestones.onSkip(v, reason),
		onExtra: (v, extra) => milestones.onExtra(v, extra)
	});
	try {
		let longest = 0;
		const po = new PerformanceObserver((list) => {
			for (const e of list.getEntries()) if (e.startTime <= 1e4 && e.duration > longest) longest = e.duration;
			if (longest > 0) collector.record("LONG_TASK", longest, longTaskRating(longest));
		});
		po.observe({
			type: "longtask",
			buffered: true
		});
		window.setTimeout(() => po.disconnect(), LONG_TASK_WINDOW_MS);
	} catch {}
	const flush = (final) => {
		collector.flush();
		milestones.flushCurrent(performance_default.now(), currentPerfView(), final);
	};
	document.addEventListener("visibilitychange", () => {
		if (document.visibilityState === "hidden") flush(false);
	});
	window.addEventListener("pagehide", () => flush(true));
	const startPath = window.location.pathname;
	let clsClosed = false;
	const handler = (m) => {
		if (m.name === "CLS") {
			clsClosed = clsStillOpen(startPath, window.location.pathname, clsClosed) ? false : true;
			if (clsClosed) return;
		}
		collector.record(m.name, m.value, m.rating, vitalAttribution(m));
		onPerfEntry?.(m);
	};
	try {
		P(handler, { reportAllChanges: true });
		x(handler);
		w(handler);
		H(handler);
		V(handler);
	} catch {}
};
/**
* Tout ce qui se monte après le premier affichage, en un seul fichier
* (lot P2b) : traceurs de pages et de provenance, surveillance réseau,
* bandeau de consentement (lot C1) et mesure réelle de la vitesse.
* Monté par App.tsx sous AfterFirstPaint : rien de tout cela ne retarde le
* premier écran, et un visiteur ne télécharge qu'un fichier au lieu de sept.
*/
function AfterPaintExtras() {
	(0, import_react.useEffect)(() => {
		reportWebVitals();
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageViewTracker, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FacebookReferralTracker, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AiReferralTracker, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NetworkErrorMonitor, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FacebookReferralFeedback, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CookieConsentBanner, {})
	] });
}
//#endregion
export { AfterPaintExtras as default };
