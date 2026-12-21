import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { i as i18n, o as useTranslation } from "./react-DN1aXhBb.mjs";
import { t as CircleCheckBig } from "../_libs/lucide-react37.mjs";
import { t as CircleX } from "../_libs/lucide-react43.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-uiWJze1z.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { t as Switch } from "./switch-JMM3RlDN.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Unsubscribe-BSH7ia2k.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
i18n.addResourceBundle("fr", "common", JSON.parse("{\"unsubscribe\":{\"meta_title\":\"Désinscription email, Guardiens\",\"title\":\"Vos préférences email\",\"loading\":\"Vérification en cours…\",\"intro\":\"Choisissez les emails que vous gardez. Les messages des membres, vos candidatures et les emails de vos gardes (confirmations, identité, sécurité) arrivent toujours.\",\"product_title\":\"Conseils & accompagnement\",\"product_desc\":\"Conseils pour publier votre annonce, complétion de profil, rappels d'avis.\",\"alert_title\":\"Alertes nouvelles annonces\",\"alert_desc\":\"Les nouvelles gardes et les demandes de coup de main près de chez vous, dès leur parution.\",\"digest_title\":\"Récapitulatifs\",\"digest_desc\":\"Les récapitulatifs du jour et de la semaine près de chez vous.\",\"save\":\"Enregistrer mes choix\",\"disable_all\":\"Tout désactiver\",\"success_partial\":\"Préférences enregistrées\",\"success_partial_desc\":\"Vous recevez les familles d'emails restées allumées, et toujours les messages des membres.\",\"success_all\":\"C'est noté\",\"success_all_desc\":\"Conseils, récapitulatifs et alertes sont coupés. Les messages des membres et les emails de vos gardes continuent d'arriver.\",\"already\":\"Vous êtes déjà désinscrit(e).\",\"invalid\":\"Lien invalide ou expiré.\",\"invalid_link\":\"Gérer mes préférences depuis mon compte\",\"error\":\"Une erreur est survenue. Veuillez réessayer.\"}}"), true, true);
var FN_URL = `https://erhccyqevdyevpyctsjj.supabase.co/functions/v1/handle-email-unsubscribe`;
var APIKEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVyaGNjeXFldmR5ZXZweWN0c2pqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ0MjMzMzQsImV4cCI6MjA4OTk5OTMzNH0.ltBQtcouoqd5tuv_wQXb92x5Q5YYa9mkEQvZUx0wLTY";
var post = (body) => fetch(FN_URL, {
	method: "POST",
	headers: {
		"Content-Type": "application/json",
		apikey: APIKEY,
		Authorization: `Bearer ${APIKEY}`
	},
	body: JSON.stringify(body)
}).then((r) => r.json().then((d) => ({
	ok: r.ok,
	data: d
})));
var Unsubscribe = () => {
	const { t } = useTranslation();
	const [params] = useSearchParams();
	const token = params.get("token");
	const [status, setStatus] = (0, import_react.useState)("loading");
	const [submitting, setSubmitting] = (0, import_react.useState)(null);
	const [email, setEmail] = (0, import_react.useState)(null);
	const [requestEmail, setRequestEmail] = (0, import_react.useState)("");
	const [requesting, setRequesting] = (0, import_react.useState)(false);
	const [prefs, setPrefs] = (0, import_react.useState)({
		product_emails: true,
		digest_emails: true,
		alert_emails: true
	});
	(0, import_react.useEffect)(() => {
		if (!token) {
			setStatus("request");
			return;
		}
		(async () => {
			try {
				const res = await fetch(`${FN_URL}?token=${token}`, { headers: { apikey: APIKEY } });
				const data = await res.json();
				if (!res.ok) {
					setStatus("invalid");
					return;
				}
				setEmail(data.email ?? null);
				if (data.preferences) setPrefs({
					product_emails: data.preferences.product_emails ?? true,
					digest_emails: data.preferences.digest_emails ?? true,
					alert_emails: data.preferences.alert_emails ?? true
				});
				if (data.already_unsubscribed) setStatus("already");
				else if (data.valid) setStatus("valid");
				else setStatus("invalid");
			} catch {
				setStatus("error");
			}
		})();
	}, [token]);
	const handleRequestLink = async (e) => {
		e.preventDefault();
		if (!requestEmail.trim()) return;
		setRequesting(true);
		await post({ request_email: requestEmail.trim() });
		setRequesting(false);
		setStatus("request_sent");
	};
	const handleUnsubscribeAll = async () => {
		if (!token) return;
		setSubmitting("all");
		const { ok, data } = await post({
			token,
			all: true
		});
		setSubmitting(null);
		if (ok && data.success) setStatus("success_all");
		else if (data?.reason === "already_unsubscribed") setStatus("already");
		else setStatus("error");
	};
	const handleSavePartial = async () => {
		if (!token) return;
		setSubmitting("partial");
		const { ok, data } = await post({
			token,
			categories: {
				product: prefs.product_emails,
				digest: prefs.digest_emails,
				alert: prefs.alert_emails
			}
		});
		setSubmitting(null);
		if (ok && data.success) setStatus("success_partial");
		else setStatus("error");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen flex items-center justify-center bg-background p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Head, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("title", { children: t("unsubscribe.meta_title") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
			name: "robots",
			content: "noindex, nofollow"
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "w-full max-w-lg",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "text-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "font-heading text-xl",
					children: t("unsubscribe.title")
				}), email && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, {
					className: "break-all",
					children: email
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-4",
				children: [
					status === "loading" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col items-center gap-2 text-muted-foreground py-8",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-8 w-8 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: t("unsubscribe.loading") })]
					}),
					status === "request" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleRequestLink,
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "Indiquez l'adresse email qui reçoit nos messages. Nous vous enverrons un lien de confirmation pour gérer ou arrêter vos envois."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "email",
								required: true,
								autoComplete: "email",
								placeholder: "vous@exemple.com",
								value: requestEmail,
								onChange: (e) => setRequestEmail(e.target.value),
								className: "h-11"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "submit",
								disabled: requesting,
								className: "w-full h-11",
								children: [requesting && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin mr-2" }), "Recevoir mon lien de désinscription"]
							})
						]
					}),
					status === "request_sent" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col items-center gap-2 text-primary py-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheckBig, { className: "h-10 w-10" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium text-center",
								children: "Demande enregistrée"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground text-center",
								children: "Si cette adresse est connue de nous, vous allez recevoir un lien de confirmation dans quelques minutes. Pensez à vérifier vos indésirables."
							})
						]
					}),
					status === "valid" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: t("unsubscribe.intro")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PrefRow, {
									title: t("unsubscribe.product_title"),
									desc: t("unsubscribe.product_desc"),
									checked: prefs.product_emails,
									onChange: (v) => setPrefs((p) => ({
										...p,
										product_emails: v
									}))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PrefRow, {
									title: t("unsubscribe.alert_title"),
									desc: t("unsubscribe.alert_desc"),
									checked: prefs.alert_emails,
									onChange: (v) => setPrefs((p) => ({
										...p,
										alert_emails: v
									}))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PrefRow, {
									title: t("unsubscribe.digest_title"),
									desc: t("unsubscribe.digest_desc"),
									checked: prefs.digest_emails,
									onChange: (v) => setPrefs((p) => ({
										...p,
										digest_emails: v
									}))
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col sm:flex-row gap-2 pt-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								onClick: handleSavePartial,
								disabled: submitting !== null,
								className: "flex-1 h-11",
								children: [submitting === "partial" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin mr-2" }), t("unsubscribe.save")]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "outline",
								onClick: handleUnsubscribeAll,
								disabled: submitting !== null,
								className: "flex-1 h-11",
								children: [submitting === "all" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin mr-2" }), t("unsubscribe.disable_all")]
							})]
						})
					] }),
					status === "success_partial" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col items-center gap-2 text-primary py-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheckBig, { className: "h-10 w-10" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium",
								children: t("unsubscribe.success_partial")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground text-center",
								children: t("unsubscribe.success_partial_desc")
							})
						]
					}),
					status === "success_all" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col items-center gap-2 text-primary py-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheckBig, { className: "h-10 w-10" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium",
								children: t("unsubscribe.success_all")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground text-center",
								children: t("unsubscribe.success_all_desc")
							})
						]
					}),
					status === "already" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col items-center gap-2 text-muted-foreground py-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheckBig, { className: "h-10 w-10" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: t("unsubscribe.already") })]
					}),
					status === "invalid" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col items-center gap-2 text-destructive py-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-10 w-10" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: t("unsubscribe.invalid") }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/email-preferences",
								className: "text-sm underline text-muted-foreground",
								children: t("unsubscribe.invalid_link")
							})
						]
					}),
					status === "error" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col items-center gap-2 text-destructive py-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-10 w-10" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: t("unsubscribe.error") })]
					})
				]
			})]
		})]
	});
};
var PrefRow = ({ title, desc, checked, onChange }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "flex items-start justify-between gap-4 p-3 rounded-md border bg-card",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-w-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "font-medium text-sm",
			children: title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "text-xs text-muted-foreground mt-0.5",
			children: desc
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
		checked,
		onCheckedChange: onChange
	})]
});
//#endregion
export { Unsubscribe as default };
