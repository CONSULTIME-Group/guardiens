import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as useLocation$1 } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { s as openGoogleReview } from "./googleReview-Bxs5RQE-.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/GoogleReviewPopup-CmsnjHzv.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var GOOGLE_REVIEW_POPUP_TITLE = "Guardiens est gratuit";
var GOOGLE_REVIEW_POPUP_BODY = "Mais il a besoin de vous pour se faire connaître et faire grandir le réseau. Un simple avis Google nous aide beaucoup.";
var GOOGLE_REVIEW_POPUP_CTA = "Laisser un avis Google";
var GOOGLE_REVIEW_POPUP_LATER = "Plus tard";
var GOOGLE_REVIEW_POPUP_THANKS = "Merci à vous";
var GOOGLE_REVIEW_POPUP_SIGNATURE = "Jérémie et Elisa, fondateurs de Guardiens";
/** Délai après l'affichage de la page avant d'ouvrir le pop-up (ms). */
var GOOGLE_REVIEW_POPUP_DELAY_MS = 4e3;
/** Pages où le pop-up ne s'ouvre jamais (tunnels, arrivée, messagerie, avis). */
var QUIET_ROUTE = /^\/(messages|settings|onboarding|arrivee|bienvenue|review|login|register|auth)(\/|$)|\/(create|edit)(\/|$)/;
function isQuietRouteForGoogleReview(pathname) {
	return QUIET_ROUTE.test(pathname);
}
/**
* Le membre revient : il s'est reconnecté après son inscription, ou son
* compte a plus d'un jour (session restée ouverte). La visite de
* l'inscription n'est jamais concernée.
*/
function isReturningMember(account, now = /* @__PURE__ */ new Date()) {
	const created = account?.createdAt ? Date.parse(account.createdAt) : NaN;
	if (Number.isNaN(created)) return false;
	if (now.getTime() - created >= 864e5) return true;
	const lastSignIn = account?.lastSignInAt ? Date.parse(account.lastSignInAt) : NaN;
	return !Number.isNaN(lastSignIn) && lastSignIn - created >= 18e5;
}
/**
* Rappel dû : le membre a répondu « Plus tard » il y a au moins 15 jours, et
* le pop-up ne lui a pas été remontré depuis (dernier affichage antérieur à
* sa réponse). Au rappel, seul shown_at avance ; un second « Plus tard »
* laisse acted_at inchangé, donc shown_at reste postérieur et il n'y a pas
* de troisième affichage.
*/
function isLaterReminderDue(row, now = /* @__PURE__ */ new Date()) {
	if (!row || row.action !== "later" || !row.acted_at || !row.shown_at) return false;
	const acted = Date.parse(row.acted_at);
	const shown = Date.parse(row.shown_at);
	if (Number.isNaN(acted) || Number.isNaN(shown)) return false;
	return shown < acted && now.getTime() - acted >= 1296e6;
}
/**
* Lots GR1, GR1b et GR1c (29/11/2026) : pop-up « Guardiens est gratuit », invitation
* à laisser un avis Google, affiché une seule fois par compte, à partir de la
* première reconnexion. Après « Plus tard », il revient une seule fois,
* 15 jours plus tard (lot GR1c).
*
* « Une seule fois » est garanti par la base : la ligne google_review_prompts
* (clé = membre) est posée AVANT l'affichage ; si l'insertion échoue (ligne
* déjà là, autre appareil, erreur), le pop-up ne s'ouvre pas.
* Aucun tri par satisfaction : tous les comptes éligibles reçoivent la même
* invitation (règle Google).
*/
var illustration = new URL("../../assets/aquarelles/merci-bouquet-260.webp", import.meta.url).href;
function Star() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		"aria-hidden": "true",
		width: "22",
		height: "22",
		viewBox: "0 0 24 24",
		fill: "#C99A4B",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" })
	});
}
function GoogleReviewPopup({ paused }) {
	const { user } = useAuth();
	const { pathname } = useLocation$1();
	const userId = user?.id ?? null;
	const [open, setOpen] = (0, import_react.useState)(false);
	const checkedRef = (0, import_react.useRef)(null);
	const actedRef = (0, import_react.useRef)(false);
	const reminderRef = (0, import_react.useRef)(false);
	const eligibleNow = !!userId && !paused && !isQuietRouteForGoogleReview(pathname);
	(0, import_react.useEffect)(() => {
		if (!eligibleNow || !userId || checkedRef.current === userId) return;
		let cancelled = false;
		const timer = window.setTimeout(() => {
			(async () => {
				if (cancelled || document.visibilityState !== "visible") return;
				const { data: sessionData } = await supabase.auth.getSession();
				const authUser = sessionData?.session?.user;
				if (cancelled) return;
				if (!authUser || authUser.id !== userId || !isReturningMember({
					createdAt: authUser.created_at,
					lastSignInAt: authUser.last_sign_in_at
				})) {
					checkedRef.current = userId;
					return;
				}
				const { data: seen, error: seenError } = await supabase.from("google_review_prompts").select("user_id, action, shown_at, acted_at").eq("user_id", userId).maybeSingle();
				if (cancelled || seenError) return;
				let reminder = false;
				if (seen) {
					if (!isLaterReminderDue(seen)) {
						checkedRef.current = userId;
						return;
					}
					const { data: claimed, error: claimError } = await supabase.from("google_review_prompts").update({ shown_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("user_id", userId).eq("action", "later").eq("shown_at", seen.shown_at).select("user_id");
					if (cancelled || claimError || !claimed || claimed.length !== 1) {
						checkedRef.current = userId;
						return;
					}
					reminder = true;
				} else {
					const { error: insertError } = await supabase.from("google_review_prompts").insert({ user_id: userId });
					if (cancelled || insertError) return;
				}
				reminderRef.current = reminder;
				checkedRef.current = userId;
				actedRef.current = false;
				setOpen(true);
				trackEvent("google_review_popup_shown", { metadata: { reminder } });
			})();
		}, GOOGLE_REVIEW_POPUP_DELAY_MS);
		return () => {
			cancelled = true;
			window.clearTimeout(timer);
		};
	}, [eligibleNow, userId]);
	const record = (action) => {
		if (!userId) return;
		const patch = action === "later" && reminderRef.current ? { action } : {
			action,
			acted_at: (/* @__PURE__ */ new Date()).toISOString()
		};
		supabase.from("google_review_prompts").update(patch).eq("user_id", userId).then(() => void 0, () => void 0);
	};
	const onReview = () => {
		actedRef.current = true;
		record("review");
		openGoogleReview("popup");
		setOpen(false);
	};
	const onLater = () => {
		if (!actedRef.current) {
			actedRef.current = true;
			record("later");
			trackEvent("google_review_popup_dismissed", { metadata: { reminder: reminderRef.current } });
		}
		setOpen(false);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange: (next) => {
			if (!next) onLater();
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			"data-testid": "google-review-popup",
			className: "max-w-[440px] gap-4 border-0 px-6 pb-7 pt-7 shadow-2xl sm:rounded-3xl sm:px-8 sm:pb-6 sm:pt-8 max-sm:bottom-0 max-sm:top-auto max-sm:translate-y-0 max-sm:rounded-t-3xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: illustration,
					alt: "",
					width: 120,
					height: 184,
					className: "mx-auto h-[160px] w-auto sm:h-[184px]"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2.5 text-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
						className: "font-heading text-[26px] leading-tight sm:text-[28px]",
						children: GOOGLE_REVIEW_POPUP_TITLE
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
						className: "text-base leading-relaxed text-foreground/80",
						children: GOOGLE_REVIEW_POPUP_BODY
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex justify-center gap-1.5",
					"aria-hidden": "true",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, {})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: onReview,
						className: "h-12 text-base shadow-lg shadow-primary/25",
						children: GOOGLE_REVIEW_POPUP_CTA
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						onClick: onLater,
						className: "h-11 text-muted-foreground",
						children: GOOGLE_REVIEW_POPUP_LATER
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "border-t border-border pt-3.5 text-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-heading text-[17px] italic",
						children: GOOGLE_REVIEW_POPUP_THANKS
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-0.5 text-[13px] text-muted-foreground",
						children: GOOGLE_REVIEW_POPUP_SIGNATURE
					})]
				})
			]
		})
	});
}
//#endregion
export { GoogleReviewPopup, GoogleReviewPopup as default };
