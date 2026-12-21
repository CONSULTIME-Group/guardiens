import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { i as OUTING_ALERT_COPY } from "./outings-qYWPA0yY.mjs";
import { f as setOutingAlertsByToken } from "./outingsData-BDuefYUl.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SortiesAlertes-iMp76Qry.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot SORT4 : arrivée du lien « Arrêter les alertes sorties » d'un email.
* L'arrêt se fait d'un geste sur cette page, sans connexion, et se défait de même.
* Ouvrir la page laisse le réglage tel quel : les messageries ouvrent les liens
* d'un email pour les contrôler.
* Seules les alertes sorties changent.
*/
var SortiesAlertes = () => {
	const [searchParams] = useSearchParams();
	const token = searchParams.get("token") ?? "";
	const [state, setState] = (0, import_react.useState)(token.length < 32 ? "invalid" : "ask");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const stop = async () => {
		if (busy) return;
		setBusy(true);
		const ok = await setOutingAlertsByToken(token, false);
		setBusy(false);
		setState(ok ? "stopped" : "invalid");
		if (ok) trackEvent("outing_alert_stopped", {
			source: "email_link",
			anonymous: true
		});
	};
	const resume = async () => {
		if (busy) return;
		setBusy(true);
		const ok = await setOutingAlertsByToken(token, true);
		setBusy(false);
		if (ok) {
			setState("resumed");
			trackEvent("outing_alert_resumed", {
				source: "email_link",
				anonymous: true
			});
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto flex w-full max-w-md flex-col gap-5 px-5 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
				title: "Alertes sorties",
				description: "Réglage des alertes sorties de Guardiens.",
				path: "/sorties/alertes",
				noindex: true
			}),
			state === "ask" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-heading text-2xl font-bold leading-tight",
					children: OUTING_ALERT_COPY.askTitle
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[15px] leading-relaxed",
					children: OUTING_ALERT_COPY.stopKept
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					disabled: busy,
					onClick: stop,
					className: "h-[52px] rounded-2xl text-base",
					"data-testid": "outing-alerts-stop",
					children: OUTING_ALERT_COPY.askButton
				})
			] }),
			(state === "stopped" || state === "resumed") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "status",
					className: "flex flex-col gap-2 rounded-2xl bg-primary/10 px-4 py-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-heading text-2xl font-bold leading-tight",
						children: state === "stopped" ? OUTING_ALERT_COPY.stopTitle : OUTING_ALERT_COPY.resumedTitle
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-base text-primary",
						children: state === "stopped" ? OUTING_ALERT_COPY.stopBody : OUTING_ALERT_COPY.resumedBody
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[15px] leading-relaxed",
					children: OUTING_ALERT_COPY.stopKept
				}),
				state === "stopped" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "outline",
					disabled: busy,
					onClick: resume,
					className: "h-[52px] rounded-2xl text-base",
					children: OUTING_ALERT_COPY.resume
				})
			] }),
			state === "invalid" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				role: "alert",
				className: "rounded-2xl border border-border bg-card px-4 py-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-heading text-xl font-bold",
					children: OUTING_ALERT_COPY.invalid
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/settings?section=alerts",
				className: "flex min-h-11 items-center justify-center text-[15px] font-semibold",
				children: OUTING_ALERT_COPY.settingsLink
			})
		]
	});
};
//#endregion
export { SortiesAlertes as default };
