import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { i as i18n, o as useTranslation } from "./react-DN1aXhBb.mjs";
import { t as getAuthFieldAttrs } from "./inAppBrowser-Cw2NEM2K.mjs";
import { t as EyeOff } from "../_libs/lucide-react62.mjs";
import { t as Eye } from "../_libs/lucide-react63.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { n as useToast } from "./use-toast-KrvZ-dr_.mjs";
import { t as inscription_tablee_1024_default } from "./inscription-tablee-1024-DQmP77UO.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ResetPassword-DViYj8Pw.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
i18n.addResourceBundle("fr", "common", JSON.parse("{\"reset_password\":{\"panel_title\":\"Nouveau départ\",\"panel_description\":\"Choisissez un mot de passe sécurisé pour protéger votre compte et vos informations.\",\"illustration_alt\":\"Chien et chat heureux\",\"subtitle\":\"Choisissez un nouveau mot de passe\",\"new_password\":\"Nouveau mot de passe\",\"new_placeholder\":\"Minimum 8 caractères\",\"confirm_password\":\"Confirmer le mot de passe\",\"confirm_placeholder\":\"Retapez votre mot de passe\",\"mismatch\":\"Les mots de passe ne correspondent pas.\",\"too_short\":\"Le mot de passe doit contenir au moins 8 caractères.\",\"updated_title\":\"Mot de passe mis à jour !\",\"updated_body\":\"Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.\",\"update_failed\":\"Impossible de mettre à jour le mot de passe. Le lien a peut-être expiré.\",\"submit\":\"Mettre à jour le mot de passe\",\"submitting\":\"Mise à jour...\"}}"), true, true);
var ResetPassword = () => {
	const { t } = useTranslation();
	const [password, setPassword] = (0, import_react.useState)("");
	const [confirmPassword, setConfirmPassword] = (0, import_react.useState)("");
	const [showPassword, setShowPassword] = (0, import_react.useState)(false);
	const [isLoading, setIsLoading] = (0, import_react.useState)(false);
	const [isRecovery, setIsRecovery] = (0, import_react.useState)(false);
	const [accountEmail, setAccountEmail] = (0, import_react.useState)("");
	const navigate = useNavigate$1();
	const { toast } = useToast();
	(0, import_react.useEffect)(() => {
		supabase.auth.getSession().then(({ data: { session } }) => {
			if (session) setIsRecovery(true);
			if (session?.user?.email) setAccountEmail(session.user.email);
		});
		const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
			if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN" && session) {
				setIsRecovery(true);
				if (session?.user?.email) setAccountEmail(session.user.email);
			}
		});
		return () => subscription.unsubscribe();
	}, []);
	const handleSubmit = async (e) => {
		e.preventDefault();
		if (password !== confirmPassword) {
			toast({
				variant: "destructive",
				title: t("auth_common.error_title"),
				description: t("reset_password.mismatch")
			});
			return;
		}
		if (password.length < 8) {
			toast({
				variant: "destructive",
				title: t("auth_common.error_title"),
				description: t("reset_password.too_short")
			});
			return;
		}
		setIsLoading(true);
		try {
			const { error } = await supabase.auth.updateUser({ password });
			if (error) throw error;
			toast({
				title: t("reset_password.updated_title"),
				description: t("reset_password.updated_body")
			});
			navigate("/login");
		} catch (error) {
			toast({
				variant: "destructive",
				title: t("auth_common.error_title"),
				description: t("reset_password.update_failed")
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "hidden lg:flex lg:w-1/2 bg-accent items-center justify-center p-12 relative overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/10" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative z-10 flex flex-col items-center text-center max-w-lg",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: inscription_tablee_1024_default,
							alt: t("reset_password.illustration_alt"),
							width: 400,
							height: 400,
							className: "mb-8 drop-shadow-lg"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-heading text-2xl font-semibold text-foreground mb-3",
							children: t("reset_password.panel_title")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted-foreground leading-relaxed",
							children: t("reset_password.panel_description")
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex-1 flex items-center justify-center px-6 py-6 md:py-12",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-md",
					children: [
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
								children: t("reset_password.subtitle")
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "hidden",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: inscription_tablee_1024_default,
								alt: t("reset_password.illustration_alt"),
								width: 200,
								height: 200,
								className: "drop-shadow-md"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleSubmit,
							className: "space-y-5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "email",
									name: "username",
									autoComplete: "username",
									value: accountEmail,
									readOnly: true,
									tabIndex: -1,
									"aria-hidden": "true",
									className: "sr-only",
									"data-testid": "reset-username"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "password",
										children: t("reset_password.new_password")
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											id: "password",
											type: showPassword ? "text" : "password",
											placeholder: t("reset_password.new_placeholder"),
											value: password,
											onChange: (e) => setPassword(e.target.value),
											required: true,
											minLength: 8,
											name: "new-password",
											className: "rounded-lg h-12 pr-12",
											...getAuthFieldAttrs("new-password")
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setShowPassword(!showPassword),
											className: "absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors",
											"aria-label": showPassword ? t("auth_common.hide_password") : t("auth_common.show_password"),
											children: showPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "h-5 w-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-5 w-5" })
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "confirm-password",
										children: t("reset_password.confirm_password")
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "confirm-password",
										type: showPassword ? "text" : "password",
										placeholder: t("reset_password.confirm_placeholder"),
										value: confirmPassword,
										onChange: (e) => setConfirmPassword(e.target.value),
										required: true,
										minLength: 8,
										name: "confirm-password",
										className: "rounded-lg h-12",
										...getAuthFieldAttrs("new-password")
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "submit",
									className: "w-full",
									size: "lg",
									disabled: isLoading,
									children: isLoading ? t("reset_password.submitting") : t("reset_password.submit")
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-center text-sm text-muted-foreground mt-6",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/login",
								className: "text-primary font-medium hover:underline",
								children: t("auth_common.back_to_login")
							})
						})
					]
				})
			})
		]
	});
};
//#endregion
export { ResetPassword as default };
