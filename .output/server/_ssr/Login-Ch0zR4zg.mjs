import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { i as i18n, o as useTranslation } from "./react-DN1aXhBb.mjs";
import { n as getSignupRedirectUrl } from "./authRedirect-BIRyudYu.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { t as getAuthFieldAttrs } from "./inAppBrowser-Cw2NEM2K.mjs";
import { o as withSignupSrcParam } from "./signupSource-BOTczUEI.mjs";
import { d as rememberLegalAcceptance, l as logOAuthStage, m as useAuth, n as endOAuthFlow, p as startOAuthFlow } from "./AuthContext-DiC29hUm.mjs";
import { t as ArrowLeft } from "../_libs/lucide-react5.mjs";
import { t as EyeOff } from "../_libs/lucide-react62.mjs";
import { t as Eye } from "../_libs/lucide-react63.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { n as PopoverContent, r as PopoverTrigger, t as Popover } from "./popover-Bj1dH3EN.mjs";
import { n as useToast } from "./use-toast-KrvZ-dr_.mjs";
import { n as sanitizeRedirect, t as buildRedirectQuery } from "./safeRedirect-CR_d6YQ8.mjs";
import "./inscription-tablee-1024-DQmP77UO.mjs";
import { i as mapAuthError, t as AuthIllustrationPanel } from "./AuthIllustrationPanel-vy6qI_bV.mjs";
import { n as ToastAction } from "./toast-B4BeOXcl.mjs";
import { n as lovable, t as InAppBrowserBanner } from "./InAppBrowserBanner-DkPXrjb6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Login-Ch0zR4zg.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
i18n.addResourceBundle("fr", "common", JSON.parse("{\"login_page\":{\"meta_title\":\"Connexion, guardiens\",\"panel_title\":\"L'entraide, retrouvée\",\"panel_tagline\":\"Un coup de main, un lien de confiance.\",\"panel_description\":\"Un gardien près de chez vous veille sur votre maison et vos animaux. Et entre gens du coin, on ose à nouveau demander, et proposer un coup de main.\",\"welcome_back\":\"Content de vous revoir\",\"google_continue\":\"Continuer avec Google\",\"google_loading\":\"Connexion…\",\"gdpr_prefix\":\"En continuant avec Google, vous acceptez nos\",\"gdpr_terms\":\"conditions d'utilisation\",\"gdpr_cgs\":\"conditions de service\",\"gdpr_and\":\"et notre\",\"gdpr_privacy\":\"politique de confidentialité\",\"gdpr_details\":\"Détails RGPD\",\"gdpr_popover\":\"Google nous transmet uniquement votre nom, votre email et votre photo de profil. Vos données sont hébergées en Europe par Guardiens (responsable de traitement). Vous gardez à tout moment un droit d'accès, de rectification et de suppression (RGPD, art. 15 à 17).\",\"or_email\":\"ou avec votre email\",\"password_placeholder\":\"Votre mot de passe\",\"forgot\":\"Mot de passe oublié ?\",\"submit\":\"Se connecter\",\"submitting\":\"Connexion...\",\"no_account_prompt\":\"Pas encore de compte ? Inscrivez-vous\",\"no_account\":\"Pas encore de compte ?\",\"create_account\":\"Créer un compte\",\"email_resent_title\":\"Email renvoyé\",\"email_resent_body\":\"Un nouvel email de confirmation vient d'être envoyé.\",\"resend_email\":\"Renvoyer l'email\"}}"), true, true);
var Login = () => {
	const { t } = useTranslation();
	const [capsLockOn, setCapsLockOn] = (0, import_react.useState)(false);
	const [searchParams] = useSearchParams();
	const [email, setEmail] = (0, import_react.useState)(searchParams.get("email") ?? "");
	const [password, setPassword] = (0, import_react.useState)("");
	const [showPassword, setShowPassword] = (0, import_react.useState)(false);
	const [isLoading, setIsLoading] = (0, import_react.useState)(false);
	const [isGoogleLoading, setIsGoogleLoading] = (0, import_react.useState)(false);
	const [passwordError, setPasswordError] = (0, import_react.useState)(null);
	const [failedAttempts, setFailedAttempts] = (0, import_react.useState)(0);
	const { login } = useAuth();
	const navigate = useNavigate$1();
	const { toast } = useToast();
	const redirectTarget = sanitizeRedirect(searchParams.get("redirect"));
	const postAuthTarget = redirectTarget ?? "/dashboard";
	const handleGoogleSignIn = async () => {
		setIsGoogleLoading(true);
		startOAuthFlow("/login");
		rememberLegalAcceptance("login_google");
		try {
			trackEvent("login_completed", {
				source: "/login",
				metadata: {
					method: "google",
					stage: "started"
				}
			});
		} catch {}
		const googleRedirectUrl = `${window.location.origin}${withSignupSrcParam(postAuthTarget)}`;
		logOAuthStage("sdk_called", "/login", { redirect_uri: googleRedirectUrl });
		const result = await lovable.auth.signInWithOAuth("google", {
			redirect_uri: googleRedirectUrl,
			extraParams: {
				prompt: "select_account",
				...email.trim() ? { login_hint: email.trim().toLowerCase() } : {}
			}
		});
		if (result.error) {
			const info = mapAuthError(result.error);
			logOAuthStage("error", "/login", {
				code: info.code,
				title: info.title
			});
			endOAuthFlow("error");
			toast({
				variant: "destructive",
				title: info.title,
				description: info.description
			});
			setIsGoogleLoading(false);
			return;
		}
		if (result.redirected) {
			logOAuthStage("redirecting", "/login");
			return;
		}
		logOAuthStage("tokens_received", "/login");
		navigate(postAuthTarget, { replace: true });
	};
	const handleSubmit = async (e) => {
		e.preventDefault();
		setIsLoading(true);
		setPasswordError(null);
		try {
			trackEvent("login_completed", {
				source: "/login",
				metadata: {
					method: "email",
					stage: "started"
				}
			});
		} catch {}
		try {
			await login(email.trim().toLowerCase(), password);
			try {
				trackEvent("login_completed", {
					source: "/login",
					metadata: {
						method: "email",
						stage: "success"
					}
				});
			} catch {}
			navigate(postAuthTarget, { replace: true });
		} catch (error) {
			const info = mapAuthError(error);
			try {
				trackEvent("login_completed", {
					source: "/login",
					metadata: {
						method: "email",
						stage: "failed",
						error_code: info.code
					}
				});
			} catch {}
			if (info.code === "invalid_credentials") {
				setPasswordError(`${info.title}. ${info.description ?? ""}`.trim());
				setFailedAttempts((n) => n + 1);
			} else if (info.code === "email_not_confirmed") {
				const handleResend = async () => {
					const { error: resendError } = await supabase.auth.resend({
						type: "signup",
						email,
						options: { emailRedirectTo: getSignupRedirectUrl() }
					});
					if (resendError) {
						const resendInfo = mapAuthError(resendError);
						toast({
							variant: "destructive",
							title: resendInfo.title,
							description: resendInfo.description
						});
					} else toast({
						title: t("login_page.email_resent_title"),
						description: t("login_page.email_resent_body")
					});
				};
				toast({
					variant: "destructive",
					title: info.title,
					description: info.description,
					action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToastAction, {
						altText: t("login_page.resend_email"),
						onClick: handleResend,
						children: t("login_page.resend_email")
					})
				});
			} else if (info.code === "rate_limited") setPasswordError(`${info.title}. ${info.description ?? ""}`.trim());
			else toast({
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Head, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("title", { children: t("login_page.meta_title") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex, nofollow"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthIllustrationPanel, {
				title: t("login_page.panel_title"),
				tagline: t("login_page.panel_tagline"),
				description: t("login_page.panel_description")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex-1 flex items-center justify-center px-6 py-6 md:py-12",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-md",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/",
							className: "inline-flex items-center gap-2 rounded-full bg-card border border-border px-4 py-2.5 min-h-[44px] text-sm font-medium text-foreground hover:bg-accent hover:text-accent-foreground transition-colors shadow-sm mb-6",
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
								children: t("login_page.welcome_back")
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InAppBrowserBanner, { className: "mb-6" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "button",
							variant: "outline",
							size: "lg",
							className: "w-full mb-3",
							onClick: handleGoogleSignIn,
							disabled: isGoogleLoading || isLoading,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
								className: "h-5 w-5 mr-2",
								viewBox: "0 0 24 24",
								"aria-hidden": "true",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										fill: "#4285F4",
										d: "M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										fill: "#34A853",
										d: "M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										fill: "#FBBC05",
										d: "M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										fill: "#EA4335",
										d: "M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
									})
								]
							}), isGoogleLoading ? t("login_page.google_loading") : t("login_page.google_continue")]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-center text-[11px] text-muted-foreground mb-4 leading-relaxed px-2 sm:px-4",
							children: [
								t("login_page.gdpr_prefix"),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/cgu",
									target: "_blank",
									rel: "noopener noreferrer",
									className: "underline hover:text-foreground",
									children: t("login_page.gdpr_terms")
								}),
								",",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/cgs",
									target: "_blank",
									rel: "noopener noreferrer",
									className: "underline hover:text-foreground",
									children: t("login_page.gdpr_cgs")
								}),
								" ",
								t("login_page.gdpr_and"),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/confidentialite",
									target: "_blank",
									rel: "noopener noreferrer",
									className: "underline hover:text-foreground",
									children: t("login_page.gdpr_privacy")
								}),
								".",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Popover, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopoverTrigger, {
									asChild: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "underline hover:text-foreground",
										children: t("login_page.gdpr_details")
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopoverContent, {
									className: "text-[11px] leading-relaxed w-72",
									children: t("login_page.gdpr_popover")
								})] })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative my-6",
							role: "separator",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "absolute inset-0 flex items-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-full border-t border-border" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "relative flex justify-center text-xs uppercase",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "bg-background px-2 text-muted-foreground",
									children: t("login_page.or_email")
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleSubmit,
							className: "space-y-5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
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
										autoFocus: !email,
										className: "rounded-lg h-12",
										...getAuthFieldAttrs("email")
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "password",
											children: t("auth_common.password")
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "relative",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												id: "password",
												type: showPassword ? "text" : "password",
												placeholder: t("login_page.password_placeholder"),
												value: password,
												autoFocus: !!email,
												onChange: (e) => {
													setPassword(e.target.value);
													setPasswordError(null);
												},
												onKeyDown: (e) => setCapsLockOn(e.getModifierState && e.getModifierState("CapsLock")),
												onKeyUp: (e) => setCapsLockOn(e.getModifierState && e.getModifierState("CapsLock")),
												onBlur: () => setCapsLockOn(false),
												required: true,
												className: "rounded-lg h-12 pr-12",
												"aria-describedby": capsLockOn ? "capslock-hint" : void 0,
												...getAuthFieldAttrs("password")
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setShowPassword(!showPassword),
												"aria-label": showPassword ? t("auth_common.hide_password") : t("auth_common.show_password"),
												"aria-pressed": showPassword,
												className: "absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors",
												children: showPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, {
													className: "h-5 w-5",
													"aria-hidden": "true"
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
													className: "h-5 w-5",
													"aria-hidden": "true"
												})
											})]
										}),
										capsLockOn && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											id: "capslock-hint",
											className: "text-xs text-warning-foreground",
											children: t("auth_common.capslock_on")
										}),
										passwordError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm text-destructive",
												children: passwordError
											}), failedAttempts >= 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
												to: `/inscription${(() => {
													const params = new URLSearchParams();
													if (email) params.set("email", email);
													if (redirectTarget) params.set("redirect", redirectTarget);
													const qs = params.toString();
													return qs ? `?${qs}` : "";
												})()}`,
												className: "text-sm text-primary hover:underline",
												children: t("login_page.no_account_prompt")
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex justify-end",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/forgot-password",
										className: "text-sm text-muted-foreground hover:text-primary transition-colors",
										children: t("login_page.forgot")
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "submit",
									className: "w-full",
									size: "lg",
									disabled: isLoading || isGoogleLoading,
									children: isLoading ? t("login_page.submitting") : t("login_page.submit")
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-center mt-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-muted-foreground",
								children: [
									t("login_page.no_account"),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: `/inscription${buildRedirectQuery(redirectTarget)}`,
										className: "text-primary font-medium hover:underline",
										children: t("login_page.create_account")
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/",
								className: "mt-4 inline-flex items-center gap-1.5 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
									className: "h-4 w-4",
									"aria-hidden": "true"
								}), t("auth_common.back_to_home")]
							})]
						})
					]
				})
			})
		]
	});
};
//#endregion
export { Login as default };
