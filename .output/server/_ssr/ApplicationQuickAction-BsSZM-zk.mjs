import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { i as i18n, o as useTranslation } from "./react-DN1aXhBb.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-uiWJze1z.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { n as RadioGroupItem, t as RadioGroup } from "./radio-group-DqJbfafE.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ApplicationQuickAction-BsSZM-zk.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
i18n.addResourceBundle("fr", "common", JSON.parse("{\"application_quick_action\":{\"page_title\":\"Répondre à une candidature\",\"page_description\":\"Confirmez votre réponse à une candidature reçue sur Guardiens.\",\"confirm_title_decline\":\"Décliner poliment cette candidature\",\"confirm_body_decline\":\"{{sitter}} sera prévenu que vous avez fait un autre choix pour « {{listing}} ». Le message envoyé reste bienveillant et ne met jamais son profil en cause.\",\"confirm_cta_decline\":\"Confirmer le refus\",\"confirm_title_thinking\":\"Indiquer que vous réfléchissez\",\"confirm_body_thinking\":\"{{sitter}} sera informé que vous avez bien vu sa candidature pour « {{listing}} » et que vous prenez le temps de décider. Le statut de la candidature ne change pas.\",\"confirm_cta_thinking\":\"Confirmer l'envoi\",\"done_title_decline\":\"Réponse envoyée\",\"done_body_decline\":\"La candidature est déclinée et le gardien vient d'être prévenu.\",\"done_title_thinking\":\"Message envoyé\",\"done_body_thinking\":\"Le gardien sait que vous avez vu sa candidature. Vous pourrez décider quand vous le souhaitez.\",\"error_title\":\"Action impossible\",\"reason_invalid\":\"Ce lien n'est pas valide. Connectez-vous pour répondre à la candidature.\",\"reason_expired\":\"Ce lien a expiré. Connectez-vous pour répondre à la candidature.\",\"reason_already_used\":\"Ce lien a déjà été utilisé.\",\"reason_already_answered\":\"Cette candidature a déjà reçu une réponse.\",\"reason_error\":\"Une erreur est survenue. Connectez-vous pour répondre à la candidature.\",\"go_dashboard\":\"Aller à mon espace\",\"open_application\":\"Ouvrir la candidature\",\"accept_notice\":\"Accepter une candidature demande de vous connecter.\",\"the_sitter\":\"le gardien\",\"your_listing\":\"votre annonce\",\"decline_reason_title\":\"Motif du refus\",\"decline_reason_hint\":\"Le motif le plus neutre est déjà sélectionné, vous pouvez valider sans rien changer.\",\"decline_reason_other_chosen\":\"J'ai retenu quelqu'un d'autre\",\"decline_reason_dates_changed\":\"Mes dates ont changé\",\"decline_reason_not_right_time\":\"Ce n'est pas le bon moment pour moi\",\"decline_reason_different_profile\":\"Je préfère un profil différent\"}}"), true, true);
var DECLINE_REASONS = [
	"other_chosen",
	"dates_changed",
	"not_right_time",
	"different_profile"
];
/**
* Page de confirmation des reponses en un clic depuis un email.
* Rien n'est execute au chargement : la lecture du jeton est une simple
* description, l'action n'a lieu qu'apres validation explicite.
*/
function ApplicationQuickAction() {
	const { t } = useTranslation();
	const [params] = useSearchParams();
	const token = params.get("t") || "";
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [peek, setPeek] = (0, import_react.useState)(null);
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const [declineReason, setDeclineReason] = (0, import_react.useState)("other_chosen");
	const [done, setDone] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		const run = async () => {
			if (!token) {
				setPeek({
					valid: false,
					reason: "invalid"
				});
				setLoading(false);
				return;
			}
			const { data, error } = await supabase.functions.invoke("application-quick-action", { body: {
				token,
				mode: "peek"
			} });
			if (cancelled) return;
			setPeek(error ? {
				valid: false,
				reason: "invalid"
			} : data);
			setLoading(false);
		};
		run();
		return () => {
			cancelled = true;
		};
	}, [token]);
	const confirm = async () => {
		if (!peek?.valid || !peek.action) return;
		setSubmitting(true);
		const { data, error } = await supabase.functions.invoke("application-quick-action", { body: {
			token,
			mode: "confirm",
			...peek.action === "decline" ? { reason: declineReason } : {}
		} });
		setSubmitting(false);
		const result = error ? {
			ok: false,
			reason: "error"
		} : data;
		setDone({
			ok: !!result?.ok,
			reason: result?.reason,
			action: peek.action
		});
		trackEvent(peek.action === "decline" ? "application_quick_decline" : "application_quick_thinking", {
			source: "email",
			metadata: {
				source_template: params.get("src") || "email",
				result: result?.ok ? "success" : result?.reason || "error",
				...peek.action === "decline" ? { decline_reason: declineReason } : {}
			}
		});
	};
	const title = t("application_quick_action.page_title");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background flex items-center justify-center px-4 py-16",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
			title,
			description: t("application_quick_action.page_description"),
			noindex: true
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
			className: "w-full max-w-md",
			children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "py-12 flex justify-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
					className: "h-6 w-6 animate-spin text-muted-foreground",
					"aria-hidden": true
				})
			}) : done ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: done.ok ? t(`application_quick_action.done_title_${done.action}`) : t("application_quick_action.error_title") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: done.ok ? t(`application_quick_action.done_body_${done.action}`) : t(`application_quick_action.reason_${done.reason || "error"}`, { defaultValue: t("application_quick_action.reason_error") }) })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				className: "w-full",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/dashboard",
					children: t("application_quick_action.go_dashboard")
				})
			}) })] }) : peek?.valid ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: t(`application_quick_action.confirm_title_${peek.action}`) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: t(`application_quick_action.confirm_body_${peek.action}`, {
				sitter: peek.sitter_first_name || t("application_quick_action.the_sitter"),
				listing: peek.sit_title || t("application_quick_action.your_listing")
			}) })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-3",
				children: [
					peek.action === "decline" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2 rounded-lg border border-border p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-medium",
								children: t("application_quick_action.decline_reason_title")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: t("application_quick_action.decline_reason_hint")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroup, {
								value: declineReason,
								onValueChange: (v) => setDeclineReason(v),
								className: "gap-2 pt-1",
								children: DECLINE_REASONS.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroupItem, {
										value: r,
										id: `decline-reason-${r}`
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: `decline-reason-${r}`,
										className: "text-sm font-normal",
										children: t(`application_quick_action.decline_reason_${r}`)
									})]
								}, r))
							})
						]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "w-full",
						onClick: confirm,
						disabled: submitting,
						children: submitting ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
							className: "h-4 w-4 animate-spin",
							"aria-hidden": true
						}) : t(`application_quick_action.confirm_cta_${peek.action}`)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						className: "w-full",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/dashboard",
							children: t("application_quick_action.open_application")
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: t("application_quick_action.accept_notice")
					})
				]
			})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: t("application_quick_action.error_title") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: t(`application_quick_action.reason_${peek?.reason || "invalid"}`, { defaultValue: t("application_quick_action.reason_invalid") }) })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				className: "w-full",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/dashboard",
					children: t("application_quick_action.go_dashboard")
				})
			}) })] })
		})]
	});
}
//#endregion
export { ApplicationQuickAction as default };
