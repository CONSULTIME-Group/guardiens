import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { i as i18n, o as useTranslation } from "./react-DN1aXhBb.mjs";
import { u as trackEventWithUserId } from "./analytics-B-PSPMub.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as MailCheck } from "../_libs/lucide-react103.mjs";
import { t as RefreshCw } from "../_libs/lucide-react126.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { n as useToast } from "./use-toast-KrvZ-dr_.mjs";
import { a as rememberPublishIntent } from "./postOnboardingIntent-DXCAwzu7.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AuthConfirm-DmcqU41z.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
i18n.addResourceBundle("fr", "common", JSON.parse("{\"auth_confirm\":{\"meta_title\":\"Confirmation de votre compte\",\"validating_title\":\"Validation en cours\",\"validating_body\":\"Nous finalisons votre confirmation de compte et votre connexion sécurisée.\",\"back_to_login\":\"Retour à la connexion\",\"invalid_title\":\"Lien invalide ou expiré\",\"used_title\":\"Votre lien a peut-être déjà servi\",\"used_body\":\"Si vous avez déjà cliqué dessus, votre compte est actif : connectez-vous pour continuer. Sinon, recevez un nouveau lien.\",\"used_login\":\"Me connecter\",\"expired_body\":\"Ce lien de confirmation a expiré. Demandez-en un nouveau ci-dessous.\",\"resend_cta\":\"Renvoyer un email de confirmation\",\"resend_success_inline\":\"✓ Email renvoyé, vérifiez votre boîte.\",\"prompt_email\":\"Entrez votre adresse email pour recevoir un nouveau lien :\",\"resend_toast_title\":\"Email renvoyé\",\"resend_toast_body\":\"Vérifiez votre boîte de réception.\",\"error_toast_title\":\"Erreur\",\"recovery_validated_title\":\"Lien validé\",\"recovery_validated_body\":\"Vous pouvez maintenant choisir un nouveau mot de passe.\",\"confirmed_title\":\"Email confirmé\",\"confirmed_body\":\"Votre compte est activé !\",\"expired_fallback\":\"Le lien a expiré. Demandez un nouvel email de confirmation.\"}}"), true, true);
/**
* Lot PUB3 : une session déjà ouverte au montage suffit pour aboutir, sauf
* quand le lien porte un jeton à vérifier (token_hash) : sa vérification
* décide, pour ne jamais confirmer avec la session d'un autre compte.
*/
var shouldFinishWithExistingSession = (o) => !o.tokenHash && !/(^|&)error/.test(o.hash);
/** Compte créé il y a moins de 24 h (premier SIGNED_IN d'une inscription). */
var isFreshAccount = (createdAt, now = Date.now()) => !!createdAt && now - new Date(createdAt).getTime() < 864e5;
var AuthConfirm = () => {
	const { t } = useTranslation();
	const navigate = useNavigate$1();
	const { toast } = useToast();
	const handled = (0, import_react.useRef)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [resending, setResending] = (0, import_react.useState)(false);
	const [resent, setResent] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (handled.current) return;
		handled.current = true;
		const url = new URL(window.location.href);
		const rawNext = url.searchParams.get("next") || "/dashboard";
		const next = /^\/(?!\/)/.test(rawNext) ? rawNext : "/dashboard";
		rememberPublishIntent(next);
		const rawHash = window.location.hash.replace("#", "");
		const hashParams = new URLSearchParams(rawHash);
		const hashError = hashParams.get("error_description") || hashParams.get("error");
		if (hashError) {
			setError(hashError);
			return;
		}
		let finished = false;
		const finish = async (event, session) => {
			if (finished) return;
			finished = true;
			subscription.unsubscribe();
			if (event === "PASSWORD_RECOVERY") {
				toast({
					title: t("auth_confirm.recovery_validated_title"),
					description: t("auth_confirm.recovery_validated_body")
				});
				navigate("/reset-password", { replace: true });
			} else {
				try {
					const userId = session?.user?.id ?? null;
					if (userId) {
						const flagKey = `email_confirmed_tracked_${userId}`;
						if (!localStorage.getItem(flagKey)) {
							localStorage.setItem(flagKey, "1");
							let role = null;
							let createdAt = null;
							try {
								const { data: prof } = await supabase.from("profiles").select("role, created_at").eq("id", userId).maybeSingle();
								role = prof?.role ?? null;
								createdAt = prof?.created_at ?? session?.user?.created_at ?? null;
							} catch {}
							if (isFreshAccount(createdAt)) trackEventWithUserId(userId, "signup_email_confirmed", {
								source: "/auth/confirm",
								metadata: {
									user_id: userId,
									role,
									via: "email_link"
								}
							});
							const completedKey = `signup_completed_tracked_${userId}`;
							if (!localStorage.getItem(completedKey)) {
								localStorage.setItem(completedKey, "1");
								trackEventWithUserId(userId, "signup_completed", {
									source: "/auth/confirm",
									metadata: {
										user_id: userId,
										role,
										auto_confirmed: false,
										via: "email_link"
									}
								});
							}
						}
					}
				} catch {}
				toast({
					title: t("auth_confirm.confirmed_title"),
					description: t("auth_confirm.confirmed_body")
				});
				navigate(next, { replace: true });
			}
		};
		const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
			if (event === "SIGNED_IN" || event === "PASSWORD_RECOVERY" || event === "TOKEN_REFRESHED") finish(event, session);
		});
		const tokenHash = url.searchParams.get("token_hash");
		const type = url.searchParams.get("type");
		/**
		* Lot PUB3 (recette du 08/11/2026) : le client Supabase lit les jetons du
		* lien de confirmation dès son chargement et émet SIGNED_IN avant que cet
		* écran ne s'abonne. L'événement perdu laissait « Validation en cours »
		* jusqu'au repli de 15 secondes. Une session déjà ouverte au montage
		* aboutit tout de suite ; un lien à jeton (token_hash) attend sa
		* vérification ci-dessous.
		*/
		if (shouldFinishWithExistingSession({
			tokenHash,
			hash: rawHash
		})) supabase.auth.getSession().then(({ data }) => {
			if (data.session) {
				const recovery = rawHash.includes("type=recovery") || next === "/reset-password";
				finish(recovery ? "PASSWORD_RECOVERY" : "SIGNED_IN", data.session);
			}
		});
		if (tokenHash && (type === "signup" || type === "email" || type === "recovery")) supabase.auth.verifyOtp({
			token_hash: tokenHash,
			type
		}).then(async ({ error }) => {
			if (error) {
				console.error("OTP verification failed:", error.message);
				const { data } = await supabase.auth.getSession();
				if (data.session && type !== "recovery") {
					finished = true;
					subscription.unsubscribe();
					navigate(next, { replace: true });
					return;
				}
				setError(error.message);
			}
		});
		const timeout = setTimeout(async () => {
			if (finished) return;
			const { data } = await supabase.auth.getSession();
			if (finished) return;
			if (data.session) {
				finished = true;
				subscription.unsubscribe();
				navigate(next, { replace: true });
				return;
			}
			subscription.unsubscribe();
			setError(t("auth_confirm.expired_fallback"));
		}, 15e3);
		return () => {
			clearTimeout(timeout);
			subscription.unsubscribe();
		};
	}, [
		navigate,
		toast,
		t
	]);
	const handleResend = async () => {
		setResending(true);
		const email = window.prompt(t("auth_confirm.prompt_email"));
		if (!email) {
			setResending(false);
			return;
		}
		const { error: resendError } = await supabase.auth.resend({
			type: "signup",
			email
		});
		setResending(false);
		if (resendError) toast({
			variant: "destructive",
			title: t("auth_confirm.error_toast_title"),
			description: resendError.message
		});
		else {
			setResent(true);
			toast({
				title: t("auth_confirm.resend_toast_title"),
				description: t("auth_confirm.resend_toast_body")
			});
		}
	};
	if (error) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen flex items-center justify-center bg-background px-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
			name: "robots",
			content: "noindex, nofollow"
		}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md rounded-3xl border border-border bg-card p-8 text-center shadow-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MailCheck, { className: "mx-auto mb-4 h-10 w-10 text-primary" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-heading text-2xl font-semibold text-foreground",
					children: t("auth_confirm.used_title")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm leading-relaxed text-muted-foreground",
					children: t("auth_confirm.used_body")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-col gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/login",
								children: t("auth_confirm.used_login")
							})
						}),
						!resent && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "outline",
							onClick: handleResend,
							disabled: resending,
							className: "gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `h-4 w-4 ${resending ? "animate-spin" : ""}` }), t("auth_confirm.resend_cta")]
						}),
						resent && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-primary font-medium",
							children: t("auth_confirm.resend_success_inline")
						})
					]
				})
			]
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen flex items-center justify-center bg-background px-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
			name: "robots",
			content: "noindex, nofollow"
		}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md rounded-3xl border border-border bg-card p-8 text-center shadow-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MailCheck, { className: "mx-auto mb-4 h-10 w-10 text-primary" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-heading text-2xl font-semibold text-foreground",
					children: t("auth_confirm.validating_title")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm leading-relaxed text-muted-foreground",
					children: t("auth_confirm.validating_body")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mx-auto mt-6 h-6 w-6 animate-spin text-primary" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/login",
					className: "mt-6 inline-block text-sm text-muted-foreground hover:text-foreground",
					children: t("auth_confirm.back_to_login")
				})
			]
		})]
	});
};
//#endregion
export { AuthConfirm as default, isFreshAccount, shouldFinishWithExistingSession };
