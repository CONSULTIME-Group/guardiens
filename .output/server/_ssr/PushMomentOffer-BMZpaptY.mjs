import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as Bell } from "../_libs/lucide-react13.mjs";
import { t as Checkbox } from "./checkbox-DLkrQXTn.mjs";
import { a as getPushConfig, d as pushSupport, i as enablePush, n as clearPushOptOut, o as getPushState, s as hasLocalPushSubscription, t as canOfferPush, u as postponePushOffer } from "./web-push-Bn_dKZg9.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/PushMomentOffer-BMZpaptY.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot NOTIF1 (01/11/2026) : les notifications sur téléphone proposées au
* moment où elles servent, et plus seulement après l'installation de l'app.
*
* - Android et ordinateur : la notification fonctionne depuis le site, sans
*   installation. Le bouton demande l'autorisation dans le geste du membre.
* - iPhone hors application installée : une ligne vers le guide d'installation
*   (exigence d'Apple), aux mêmes moments.
* - Rien quand le membre a déjà décidé sur cet appareil (abonné, refus,
*   désactivation, report de moins de 30 jours) : règles de canOfferPush.
*
* Les gardiens activent aussi « Nouvelles annonces près de chez moi »
* (trois au plus par jour), annoncé dans le texte, décochable sur place.
*/
var COPY = {
	sit_published: {
		title: "Soyez prévenu sur ce téléphone dès qu'un gardien candidate",
		text: "Une notification pour chaque candidature et chaque message. Vous répondez vite, le gardien aussi.",
		cta: "Recevoir mes candidatures"
	},
	application_sent: {
		title: "Soyez prévenu sur ce téléphone dès que le propriétaire vous répond",
		text: "Une notification pour chaque message reçu.",
		cta: "Activer les notifications"
	},
	help_offered: {
		title: "Soyez prévenu sur ce téléphone dès qu'on vous répond",
		text: "Une notification pour chaque message reçu.",
		cta: "Activer les notifications"
	}
};
var IOS_LINE = "Sur iPhone, les notifications arrivent une fois Guardiens ajouté à votre écran d'accueil.";
/** Vrai quand la proposition a du sens sur cet appareil (fonction pure des états du navigateur). */
function pushMomentMode(userId) {
	if (!userId) return null;
	if (pushSupport() === "ios-install") return hasLocalPushSubscription(userId) ? null : "ios";
	return canOfferPush(userId) ? "offer" : null;
}
function PushMomentOffer({ moment, className = "" }) {
	const { user } = useAuth();
	const userId = user?.id ?? null;
	const sitterSide = moment !== "sit_published";
	const [mode] = (0, import_react.useState)(() => pushMomentMode(userId));
	const [config, setConfig] = (0, import_react.useState)(null);
	const [nearby, setNearby] = (0, import_react.useState)(moment === "application_sent");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [state, setState] = (0, import_react.useState)("idle");
	const shown = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (!userId || !mode || shown.current) return;
		shown.current = true;
		trackEvent("push_offer_shown", {
			source: `moment_${moment}`,
			metadata: { mode }
		});
		if (mode === "offer") getPushConfig(userId).then(setConfig).catch(() => setConfig({ enabled: false }));
	}, [
		userId,
		mode,
		moment
	]);
	if (!userId || !mode || state === "hidden") return null;
	if (mode === "offer" && config && !config.enabled) return null;
	const box = `rounded-2xl border border-border bg-card p-4 text-sm ${className}`;
	if (mode === "ios") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: box,
		"data-testid": "push-moment-ios",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "flex items-start gap-2 text-foreground/80",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, {
				className: "mt-0.5 h-4 w-4 shrink-0 text-primary",
				"aria-hidden": "true"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
				IOS_LINE,
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/settings?section=installation",
					className: "text-primary underline underline-offset-4",
					onClick: () => void trackEvent("push_offer_clicked", {
						source: `moment_${moment}`,
						metadata: { mode: "ios" }
					}),
					children: "Voir comment faire"
				})
			] })]
		})
	});
	if (state === "done") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		role: "status",
		className: `${box} text-foreground`,
		"data-testid": "push-moment-done",
		children: "Notifications activées sur cet appareil."
	});
	const copy = COPY[moment];
	const activate = async () => {
		if (busy || !config) return;
		setBusy(true);
		trackEvent("push_offer_clicked", {
			source: `moment_${moment}`,
			metadata: {
				mode: "offer",
				nearby
			}
		});
		try {
			await enablePush(userId, config, {
				messages: true,
				applications: true,
				nearbySits: sitterSide && nearby
			});
			if (!(await getPushState(userId)).subscribed) throw new Error("push_not_confirmed");
			clearPushOptOut(userId);
			trackEvent("push_enabled", {
				source: `moment_${moment}`,
				metadata: { nearby_sits: sitterSide && nearby }
			});
			setState("done");
		} catch (error) {
			setState(error instanceof Error && error.message === "push_permission_denied" ? "hidden" : "error");
		} finally {
			setBusy(false);
		}
	};
	const later = () => {
		postponePushOffer(userId);
		trackEvent("push_offer_postponed", { source: `moment_${moment}` });
		setState("hidden");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: box,
		"data-testid": "push-moment-offer",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "flex items-start gap-2 font-semibold text-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, {
					className: "mt-0.5 h-4 w-4 shrink-0 text-primary",
					"aria-hidden": "true"
				}), copy.title]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 pl-6 text-muted-foreground",
				children: copy.text
			}),
			moment === "application_sent" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mt-3 flex cursor-pointer items-start gap-2 pl-6 text-foreground/90",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
					checked: nearby,
					onCheckedChange: (v) => setNearby(v === true),
					className: "mt-0.5",
					"aria-label": "Nouvelles annonces près de chez moi"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Et les nouvelles annonces près de chez moi, trois au plus par jour" })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-wrap items-center gap-2 pl-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					className: "rounded-full",
					onClick: activate,
					disabled: busy || !config,
					children: copy.cta
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: "ghost",
					onClick: later,
					disabled: busy,
					children: "Plus tard"
				})]
			}),
			state === "error" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 pl-6 text-xs text-muted-foreground",
				children: "L'activation n'a pas abouti. Vous pouvez la reprendre depuis vos réglages de notifications."
			})
		]
	});
}
//#endregion
export { PushMomentOffer as t };
