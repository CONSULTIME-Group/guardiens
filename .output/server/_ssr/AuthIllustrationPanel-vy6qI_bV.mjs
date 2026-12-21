import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as inscription_tablee_1024_default } from "./inscription-tablee-1024-DQmP77UO.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AuthIllustrationPanel-vy6qI_bV.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot INS-1 (15/11/2026) : texte affiché quand le contrôle des fuites refuse
* un mot de passe (27 des 46 échecs d'inscription relevés sur 30 jours).
*/
var REFUSED_PASSWORD_MESSAGE = "Ce mot de passe figure dans une liste de mots de passe divulgués sur internet. Choisissez-en un autre, ou prenez celui que nous vous proposons : vous pourrez le changer ensuite.";
/**
* Lot INS-1 : « For security purposes, you can only request this after N
* seconds ». À l'inscription, ce délai suit un premier envoi réussi : le
* compte existe et l'email de confirmation est parti.
*/
function isSignupCooldown(message) {
	return /only request this after \d+ seconds?/i.test(message || "");
}
var norm = (s) => typeof s === "string" ? s.toLowerCase() : "";
/**
* Mappe une erreur Supabase Auth (signup, login, resend...) à un message
* français explicite et actionnable.
*/
function mapAuthError(err) {
	const code = norm(err?.code || err?.error_code);
	const msg = norm(err?.message);
	const status = err?.status ?? 0;
	if (code === "invalid_credentials" || msg.includes("invalid login credentials") || msg.includes("invalid_grant")) return {
		code: "invalid_credentials",
		title: "Email ou mot de passe incorrect",
		description: "Vérifiez votre saisie. Si vous avez oublié votre mot de passe, utilisez le lien de réinitialisation."
	};
	if (code === "email_not_confirmed" || msg.includes("email not confirmed") || msg.includes("email_not_confirmed")) return {
		code: "email_not_confirmed",
		title: "Email non confirmé",
		description: "Vérifiez votre boîte mail (et vos spams) puis cliquez sur le lien de confirmation."
	};
	if (code === "user_already_exists" || code === "email_exists" || msg.includes("already registered") || msg.includes("already been registered") || msg.includes("user already registered")) return {
		code: "user_already_exists",
		title: "Un compte existe déjà avec cet email",
		description: "Connectez-vous, ou réinitialisez votre mot de passe si vous l'avez oublié."
	};
	if (code === "weak_password" || msg.includes("weak_password") || msg.includes("password is known to be weak") || msg.includes("password should be at least") || msg.includes("pwned")) return {
		code: "weak_password",
		title: "Mot de passe trop faible ou compromis",
		description: "Ce mot de passe est trop courant ou a été divulgué dans une fuite de données. Choisissez une phrase de passe unique avec majuscules, chiffres et symboles."
	};
	if (code === "validation_failed" || code === "email_address_invalid" || msg.includes("invalid email") || msg.includes("unable to validate email address")) return {
		code: "invalid_email",
		title: "Adresse email invalide",
		description: "Vérifiez le format de votre email (par exemple : prenom@exemple.com)."
	};
	if (code === "over_request_rate_limit" || code === "over_email_send_rate_limit" || code === "over_sms_send_rate_limit" || status === 429 || msg.includes("rate limit") || msg.includes("too many requests") || msg.includes("for security purposes")) return {
		code: "rate_limited",
		title: "Trop de tentatives",
		description: "Patientez quelques minutes avant de réessayer. Cette limite protège votre compte."
	};
	if (code === "user_banned" || msg.includes("user is banned")) return {
		code: "user_banned",
		title: "Compte suspendu",
		description: "Votre compte est temporairement suspendu. Contactez-nous pour en savoir plus."
	};
	if (code === "signup_disabled" || msg.includes("signups not allowed")) return {
		code: "signup_disabled",
		title: "Inscriptions temporairement fermées",
		description: "Les inscriptions sont actuellement désactivées. Réessayez plus tard."
	};
	if (code === "provider_email_needs_verification" || msg.includes("provider email needs verification")) return {
		code: "provider_email_needs_verification",
		title: "Vérification du fournisseur requise",
		description: "Confirmez votre email auprès de votre fournisseur d'identité, puis réessayez."
	};
	if (code === "otp_expired" || code === "otp_disabled" || msg.includes("token has expired") || msg.includes("invalid token") || msg.includes("expired or invalid")) return {
		code: "otp_expired",
		title: "Lien expiré ou invalide",
		description: "Ce lien n'est plus valide. Demandez un nouveau lien et réessayez."
	};
	if (code === "access_denied" || code === "user_cancelled" || code === "oauth_cancelled" || msg.includes("access_denied") || msg.includes("user denied") || msg.includes("user cancelled") || msg.includes("user canceled") || msg.includes("flow_state_expired") || msg.includes("oauth flow was cancelled")) return {
		code: "oauth_cancelled",
		title: "Connexion Google annulée",
		description: "Vous avez fermé la fenêtre Google avant la fin. Réessayez et terminez la connexion en sélectionnant votre compte."
	};
	if (code === "oauth_provider_not_supported" || msg.includes("scope") && msg.includes("denied") || msg.includes("insufficient_scope") || msg.includes("consent_required") || msg.includes("permissions")) return {
		code: "oauth_permissions_denied",
		title: "Autorisations Google refusées",
		description: "Pour vous connecter, Google doit nous transmettre votre adresse email et votre nom. Réessayez et acceptez le partage de ces informations."
	};
	if (code === "popup_blocked" || code === "popup_closed_by_user" || msg.includes("popup") && (msg.includes("block") || msg.includes("closed")) || msg.includes("window.open") || msg.includes("blocked by browser")) return {
		code: "oauth_popup_blocked",
		title: "Fenêtre Google bloquée par votre navigateur",
		description: "Autorisez les fenêtres pop-up pour ce site dans les réglages de votre navigateur, puis réessayez. Sur mobile, désactivez le mode lecteur ou navigation privée stricte."
	};
	if (code === "bad_oauth_state" || code === "bad_oauth_callback" || code === "invalid_request" || msg.includes("oauth state") || msg.includes("invalid state") || msg.includes("state mismatch") || msg.includes("redirect_uri") || msg.includes("oauth callback")) return {
		code: "oauth_redirect_interrupted",
		title: "Connexion Google interrompue",
		description: "La redirection depuis Google n'a pas abouti (onglet fermé, retour arrière ou cookies bloqués). Réessayez sans changer d'onglet, et autorisez les cookies tiers si besoin."
	};
	if (code === "identity_already_exists" || code === "email_address_not_authorized" || msg.includes("identity already exists") || msg.includes("user with this email already exists") || msg.includes("account exists with different credential")) return {
		code: "oauth_identity_conflict",
		title: "Cet email est déjà associé à un autre mode de connexion",
		description: "Connectez-vous d'abord avec votre email et mot de passe, puis liez votre compte Google depuis votre profil."
	};
	if (code === "oauth_provider_not_supported" || code === "provider_disabled" || msg.includes("provider is not enabled") || msg.includes("unsupported_provider")) return {
		code: "oauth_provider_unavailable",
		title: "Connexion Google momentanément indisponible",
		description: "Ce mode de connexion est temporairement désactivé. Utilisez votre email et mot de passe, ou réessayez plus tard."
	};
	if (msg === "timeout" || msg.includes("network") || msg.includes("failed to fetch") || msg.includes("load failed") || status >= 500) return {
		code: "network_error",
		title: "Connexion lente ou serveur indisponible",
		description: "Vérifiez votre connexion internet et réessayez dans quelques instants."
	};
	return {
		code: "unknown",
		title: "Une erreur est survenue",
		description: err?.message ? `Détail technique : ${err.message}` : "Réessayez dans quelques instants. Si le problème persiste, contactez-nous."
	};
}
/**
* Panneau d'illustration partagé entre /login, /inscription et /mot-de-passe-oublie.
*
* 01/11/2026 : aquarelle légère « tablée » (src/assets/aquarelles), fond papier
* détouré, peinte sur la page. Le cinemagraph MP4 (1,9 Mo) et son manifeste de
* synchronisation sont retirés : une image fixe de 80 Ko suffit, sans vidéo à
* décoder ni à précharger.
*
* Exposé via forwardRef pour compatibilité Helmet/HOC.
*/
var AuthIllustrationPanel = (0, import_react.forwardRef)(({ title, tagline, description, footerSlot }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	ref,
	className: "hidden lg:block lg:w-1/2 relative bg-background",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "absolute inset-0 z-0 overflow-hidden pointer-events-none",
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: inscription_tablee_1024_default,
			alt: "",
			className: "absolute inset-0 w-full h-full object-contain object-bottom select-none",
			style: {
				objectPosition: "50% 100%",
				WebkitMaskImage: "linear-gradient(to right, hsl(0 0% 0%) 0%, hsl(0 0% 0%) 88%, transparent 100%)",
				maskImage: "linear-gradient(to right, hsl(0 0% 0%) 0%, hsl(0 0% 0%) 88%, transparent 100%)"
			},
			draggable: false,
			loading: "eager",
			decoding: "async",
			width: 1024,
			height: 1344
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative z-10 h-full flex flex-col justify-start p-12",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md rounded-2xl bg-background/80 backdrop-blur-sm border border-border/50 shadow-sm px-6 py-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-heading text-3xl font-semibold text-foreground mb-2 leading-tight",
					children: title
				}),
				tagline && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-heading italic text-primary/90 text-sm tracking-wide mb-3",
					children: tagline
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-foreground leading-relaxed",
					children: description
				})
			]
		}), footerSlot && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-4 max-w-md",
			children: footerSlot
		})]
	})]
}));
AuthIllustrationPanel.displayName = "AuthIllustrationPanel";
//#endregion
export { mapAuthError as i, REFUSED_PASSWORD_MESSAGE as n, isSignupCooldown as r, AuthIllustrationPanel as t };
