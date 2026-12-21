import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { o as useNavigate$1 } from "./router-compat-DEGK96FF.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { a as installPlatform, l as reminderDue, n as firstInstallVisitDue, o as markInstallSuggestion, u as requestInstall } from "./pwa-install-CRaQ23e4.mjs";
import { n as usePwaInstall } from "./usePwaInstall-BKXzGDYq.mjs";
import { d as pushSupport, l as nearbySettingToDiscover, s as hasLocalPushSubscription, t as canOfferPush } from "./web-push-Bn_dKZg9.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/InstallAppCard-BcjoEZhh.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TWO_WEEKS = 12096e5;
var MAX_DISMISSALS = 3;
/** Étapes après installation : « Plus tard » fait revenir la carte au plus 3 fois, à 14 jours d'écart. */
function cardDue(key, now = Date.now()) {
	try {
		const v = JSON.parse(localStorage.getItem(key) ?? "{}");
		return (Number(v.count) || 0) < MAX_DISMISSALS && (!v.last || now - Number(v.last) >= TWO_WEEKS);
	} catch {
		return true;
	}
}
function dismiss(key, now = Date.now()) {
	try {
		const v = JSON.parse(localStorage.getItem(key) ?? "{}");
		localStorage.setItem(key, JSON.stringify({
			last: now,
			count: (Number(v.count) || 0) + 1
		}));
	} catch {}
}
/**
* Carte mobile du tableau de bord. Installer et activer les notifications
* sont deux étapes distinctes : une fois l'app installée, la carte invite à
* activer les notifications dans la rubrique dédiée, sans jamais demander la
* permission d'elle-même.
*/
function InstallAppCard() {
	const { user } = useAuth();
	const navigate = useNavigate$1();
	const { standalone, knownInstalled, canPrompt } = usePwaInstall();
	const platform = installPlatform();
	const [hidden, setHidden] = (0, import_react.useState)(false);
	const [note, setNote] = (0, import_react.useState)("");
	const shown = (0, import_react.useRef)(null);
	const installDue = (0, import_react.useRef)(!!user?.id && !firstInstallVisitDue(user.id) && reminderDue());
	const installed = standalone || knownInstalled;
	const pushReady = typeof Notification !== "undefined" && Notification.permission !== "denied" && pushSupport() === "supported";
	const subscribedHere = !!user?.id && hasLocalPushSubscription(user.id);
	const pushOfferFirst = !installed && !!user?.id && pushReady && canOfferPush(user.id);
	const mode = !user?.id || !platform.mobile || platform.embedded || pushOfferFirst ? null : !installed ? installDue.current ? "install" : null : !pushReady ? null : !subscribedHere ? "notifications" : nearbySettingToDiscover(user.id) ? "nearby" : null;
	const key = mode && mode !== "install" && user?.id ? `guardiens_${mode}_card:${user.id}` : "";
	const visible = !!mode && !hidden && (mode === "install" || cardDue(key));
	(0, import_react.useEffect)(() => {
		if (!visible || !mode || shown.current === mode) return;
		shown.current = mode;
		if (mode === "install") markInstallSuggestion();
		trackEvent(mode === "install" ? "pwa_install_cta_shown" : "push_activation_cta_shown", {
			source: "dashboard_card",
			metadata: {
				mode,
				platform: platform.ios ? "ios" : "android",
				can_prompt: canPrompt
			}
		});
	}, [
		visible,
		mode,
		canPrompt,
		platform.ios
	]);
	if (!visible || !mode) return null;
	const later = () => {
		if (key) dismiss(key);
		setHidden(true);
		trackEvent("pwa_install_cta_dismissed", {
			source: "dashboard_card",
			metadata: { mode }
		});
	};
	const primary = async () => {
		if (mode !== "install") {
			trackEvent("push_activation_cta_clicked", {
				source: "dashboard_card",
				metadata: { mode }
			});
			navigate("/settings?section=notifications");
			return;
		}
		trackEvent("pwa_install_cta_clicked", {
			source: "dashboard_card",
			metadata: { can_prompt: canPrompt }
		});
		if (canPrompt) {
			const outcome = await requestInstall();
			if (outcome === "accepted") {
				setNote("Votre navigateur termine l'installation. Une fois l'icône Guardiens sur votre écran d'accueil, vous pourrez activer les notifications.");
				return;
			}
			if (outcome === "dismissed") {
				later();
				return;
			}
		}
		navigate("/settings?section=installation");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-labelledby": "install-card-title",
		className: "md:hidden mx-4 mt-4 rounded-2xl border border-primary/20 bg-primary/5 p-4 space-y-3",
		children: [
			mode === "install" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "install-card-title",
					className: "font-heading text-base font-semibold",
					children: "Installer l'app Guardiens"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted-foreground",
					children: "Une icône sur votre écran d'accueil, pour ouvrir Guardiens en un geste."
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "list-disc pl-5 text-sm space-y-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Accès direct, sans chercher le site" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Vos messages à portée de main" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Des alertes pour vos messages et les annonces près de chez vous, si vous activez ensuite les notifications (étape séparée)" })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: canPrompt ? "Votre navigateur vous demandera de confirmer." : platform.ios ? "Sur iPhone, l'ajout se fait depuis le menu de partage : nous vous montrons les étapes." : "Nous vous montrons où trouver l'option dans le menu de votre navigateur."
				})
			] }) : mode === "nearby" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "install-card-title",
				className: "font-heading text-base font-semibold",
				children: "Nouvelles annonces près de chez vous"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted-foreground",
				children: "Vos notifications sont actives sur cet appareil. Vous pouvez aussi être prévenu des nouvelles annonces dans votre rayon de recherche, trois au plus par jour. Ce réglage reste désactivé tant que vous ne l'activez pas."
			})] }) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "install-card-title",
				className: "font-heading text-base font-semibold",
				children: "Activer les notifications"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted-foreground",
				children: "Soyez prévenu d'un message, d'une candidature ou d'une annonce près de chez vous. Vous choisissez quoi recevoir, puis vous pouvez faire un test."
			})] }) }),
			note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "text-sm",
				children: note
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					onClick: () => void primary(),
					children: mode === "install" ? canPrompt ? "Installer l'app" : "Voir comment installer" : mode === "nearby" ? "Voir le réglage" : "Choisir mes notifications"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: "ghost",
					onClick: later,
					children: "Plus tard"
				})]
			})
		]
	});
}
//#endregion
export { cardDue, InstallAppCard as default };
