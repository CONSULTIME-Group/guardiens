import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { a as getPushConfig, f as repairPushDevice, i as enablePush, n as clearPushOptOut, o as getPushState, t as canOfferPush, u as postponePushOffer } from "./web-push-Bn_dKZg9.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/PushResubscribeCard-CMQ8QpvW.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var RESUBSCRIBE_SESSION_KEY = "guardiens_push_resubscribe_shown";
var OFFER_SESSION_KEY = "guardiens_push_offer_shown";
/**
* Une seule carte notifications sur le tableau de bord, jamais deux :
* - resubscribe (lot 0) : abonnement arrêté, autorisation retirée ;
* - offer : membre sur appareil compatible (lot NOTIF1 : gardiens compris), autorisation jamais
*   demandée, aucun abonnement, aucune désactivation ni report en cours.
* La configuration est lue d'avance : au clic, la demande d'autorisation
* est le premier appel, dans le geste du membre.
*/
function PushResubscribeCard({ role }) {
	const { user } = useAuth();
	const [mode, setMode] = (0, import_react.useState)(null);
	const [prefs, setPrefs] = (0, import_react.useState)(null);
	const [config, setConfig] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [message, setMessage] = (0, import_react.useState)("");
	const [done, setDone] = (0, import_react.useState)(false);
	const owner = (0, import_react.useRef)(null);
	owner.current = user?.id ?? null;
	(0, import_react.useEffect)(() => {
		setMode(null);
		setPrefs(null);
		setConfig(null);
		setDone(false);
		setMessage("");
		setBusy(false);
		if (!user?.id) return;
		const userId = user.id;
		let current = true;
		const alive = () => current && owner.current === userId;
		const flag = (key) => {
			try {
				if (sessionStorage.getItem(key)) return false;
				sessionStorage.setItem(key, "1");
			} catch {}
			return true;
		};
		const preload = () => getPushConfig(userId).then((c) => {
			if (alive()) setConfig(c);
		}).catch(() => {
			if (alive()) setConfig({ enabled: false });
		});
		const check = (fromWorker = false) => {
			return (fromWorker || flag("guardiens_push_repair") ? repairPushDevice(userId) : Promise.resolve({ kind: "none" })).catch(() => ({ kind: "failed" })).then((s) => {
				if (!alive()) return;
				if (s.kind === "repaired" || s.kind === "failed") {
					trackEvent("push_renewed_silently", {
						source: fromWorker ? "worker" : "dashboard",
						metadata: { ok: s.kind === "repaired" }
					});
					return;
				}
				if (s.kind === "ok") return;
				if (s.kind === "needs_gesture") {
					try {
						if (sessionStorage.getItem("guardiens_push_resubscribe_shown")) return;
					} catch {}
					flag(RESUBSCRIBE_SESSION_KEY);
					setPrefs(s.prefs);
					setMode("resubscribe");
					preload();
					trackEvent("push_resubscribe_shown", { source: "dashboard" });
					return;
				}
				if (canOfferPush(userId)) {
					try {
						if (sessionStorage.getItem("guardiens_push_offer_shown")) return;
					} catch {}
					flag(OFFER_SESSION_KEY);
					setPrefs({
						messages: true,
						applications: true,
						nearbySits: role !== "owner"
					});
					setMode("offer");
					preload();
					trackEvent("push_offer_shown", { source: "dashboard" });
				}
			});
		};
		check();
		const onMessage = (event) => {
			if (event.data?.type === "GUARDIENS_PUSH_RENEW") check(true);
		};
		const sw = typeof navigator !== "undefined" ? navigator.serviceWorker : void 0;
		sw?.addEventListener?.("message", onMessage);
		return () => {
			current = false;
			sw?.removeEventListener?.("message", onMessage);
		};
	}, [user?.id, role]);
	if (!user || !mode || !prefs) return null;
	if (mode === "offer" && config && !config.enabled) return null;
	const activate = async () => {
		if (busy || !config || !user) return;
		const userId = user.id;
		const sameMember = () => owner.current === userId;
		setBusy(true);
		setMessage("");
		trackEvent(mode === "offer" ? "push_offer_clicked" : "push_resubscribe_clicked", { source: "dashboard" });
		try {
			await enablePush(userId, config, prefs);
			if (!sameMember()) return;
			const state = await getPushState(userId);
			if (!sameMember()) return;
			if (!state.subscribed) throw new Error("push_not_confirmed");
			clearPushOptOut(userId);
			if (mode === "offer") {
				trackEvent("push_enabled", {
					source: "dashboard",
					metadata: {
						messages: prefs.messages,
						applications: prefs.applications,
						nearby_sits: prefs.nearbySits === true
					}
				});
				setDone(true);
			} else setMode(null);
		} catch (error) {
			if (!sameMember()) return;
			if (error instanceof Error && error.message === "push_permission_denied" && mode === "offer") {
				setMode(null);
				return;
			}
			setMessage("L'activation n'a pas abouti. Vous pouvez réessayer depuis vos réglages de notifications.");
		} finally {
			if (sameMember()) setBusy(false);
		}
	};
	const later = () => {
		postponePushOffer(user.id);
		trackEvent("push_offer_postponed", { source: "dashboard" });
		setMode(null);
	};
	if (done) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "status",
		className: "mx-4 mt-4 rounded-lg border border-border bg-card p-4 text-sm text-card-foreground",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Notifications activées sur cet appareil." })
	});
	const offer = mode === "offer";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "status",
		className: "mx-4 mt-4 rounded-lg border border-border bg-card p-4 text-sm text-card-foreground flex flex-col sm:flex-row sm:items-center gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "flex-1",
				children: !offer ? "Vos notifications se sont arrêtées sur cet appareil." : role === "owner" ? "Soyez prévenu dès qu'un gardien postule ou vous écrit, directement sur cet appareil." : "Soyez prévenu sur cet appareil quand on vous écrit, et des nouvelles annonces près de chez vous (trois au plus par jour)."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				size: "sm",
				variant: offer ? "default" : "outline",
				onClick: activate,
				disabled: busy || !config,
				children: !offer ? "Les réactiver" : role === "owner" ? "Recevoir mes candidatures sur mon téléphone" : "Activer les notifications"
			}),
			offer && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				size: "sm",
				variant: "ghost",
				onClick: later,
				disabled: busy,
				children: "Plus tard"
			}),
			message && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground sm:basis-full",
				children: message
			})
		]
	});
}
//#endregion
export { OFFER_SESSION_KEY, RESUBSCRIBE_SESSION_KEY, PushResubscribeCard as default };
