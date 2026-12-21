import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { i as i18n, o as useTranslation, r as Trans } from "./react-DN1aXhBb.mjs";
import { t as getRecoveryRedirectUrl } from "./authRedirect-BIRyudYu.mjs";
import { t as ArrowLeft } from "../_libs/lucide-react5.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { n as useToast } from "./use-toast-KrvZ-dr_.mjs";
import "./inscription-tablee-1024-DQmP77UO.mjs";
import { i as mapAuthError, t as AuthIllustrationPanel } from "./AuthIllustrationPanel-vy6qI_bV.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ForgotPassword-aL58ydCh.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
i18n.addResourceBundle("fr", "common", JSON.parse("{\"forgot_password\":{\"panel_title\":\"Pas de panique\",\"panel_description\":\"Nous vous envoyons un lien pour retrouver l'accès à votre compte en quelques secondes.\",\"subtitle\":\"Réinitialiser votre mot de passe\",\"sent_title\":\"Email envoyé\",\"sent_body\":\"Si un compte existe avec l'adresse <0>{{email}}</0>, vous recevrez un email avec un lien pour réinitialiser votre mot de passe.\",\"sent_spam\":\"Pensez à vérifier vos spams.\",\"submit\":\"Envoyer le lien\",\"submitting\":\"Envoi...\"}}"), true, true);
var ForgotPassword = () => {
	const { t } = useTranslation();
	const [email, setEmail] = (0, import_react.useState)("");
	const [isLoading, setIsLoading] = (0, import_react.useState)(false);
	const [sent, setSent] = (0, import_react.useState)(false);
	const { toast } = useToast();
	const handleSubmit = async (e) => {
		e.preventDefault();
		setIsLoading(true);
		try {
			const cleanEmail = email.trim().toLowerCase();
			const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, { redirectTo: getRecoveryRedirectUrl() });
			if (error) throw error;
			setSent(true);
		} catch (error) {
			const info = mapAuthError(error);
			toast({
				variant: "destructive",
				title: info.title,
				description: info.description
			});
		} finally {
			setIsLoading(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen flex bg-background",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex, nofollow"
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthIllustrationPanel, {
				title: t("forgot_password.panel_title"),
				description: t("forgot_password.panel_description")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex-1 flex items-center justify-center px-6 py-6 md:py-12",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-md",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/",
							className: "inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6 gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
								className: "h-4 w-4",
								"aria-hidden": "true"
							}), t("auth_common.back_to_site")]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-center mb-6 md:mb-10",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/",
								className: "inline-block",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
									className: "font-heading text-2xl md:text-3xl font-bold mb-2 hover:opacity-80 transition-opacity",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-primary",
										children: "g"
									}), "uardiens"]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-muted-foreground",
								children: sent ? t("forgot_password.sent_title") : t("forgot_password.subtitle")
							})]
						}),
						sent ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-center space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-foreground",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trans, {
									i18nKey: "forgot_password.sent_body",
									values: { email },
									components: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {})]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: t("forgot_password.sent_spam")
							})]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleSubmit,
							className: "space-y-5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "email",
									children: t("auth_common.email")
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "email",
									type: "email",
									placeholder: t("auth_common.email_placeholder"),
									value: email,
									onChange: (e) => setEmail(e.target.value),
									required: true,
									autoComplete: "email",
									className: "rounded-lg h-12"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "submit",
								className: "w-full",
								size: "lg",
								disabled: isLoading,
								children: isLoading ? t("forgot_password.submitting") : t("forgot_password.submit")
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-center text-sm text-muted-foreground mt-6",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/login",
								className: "text-primary font-medium hover:underline inline-flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
									className: "h-4 w-4",
									"aria-hidden": "true"
								}), t("auth_common.back_to_login")]
							})
						})
					]
				})
			})
		]
	});
};
//#endregion
export { ForgotPassword as default };
