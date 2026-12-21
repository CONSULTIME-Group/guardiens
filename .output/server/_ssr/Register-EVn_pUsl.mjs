import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { i as i18n, o as useTranslation, r as Trans } from "./react-DN1aXhBb.mjs";
import { n as getSignupRedirectUrl } from "./authRedirect-BIRyudYu.mjs";
import { c as trackEvent, o as mapSignupError, u as trackEventWithUserId } from "./analytics-B-PSPMub.mjs";
import { n as deriveSignupChannel, o as withSignupSrcParam, r as getSignupSource } from "./signupSource-BOTczUEI.mjs";
import { d as rememberLegalAcceptance, f as rememberSignupRole, g as withSignupRoleParam, l as logOAuthStage, m as useAuth, n as endOAuthFlow, p as startOAuthFlow } from "./AuthContext-DiC29hUm.mjs";
import { t as lazyWithRetry } from "./lazyWithRetry-B5uZHtWX.mjs";
import { t as ArrowLeft } from "../_libs/lucide-react5.mjs";
import { t as ArrowUp } from "../_libs/lucide-react8.mjs";
import { t as EyeOff } from "../_libs/lucide-react62.mjs";
import { t as Eye } from "../_libs/lucide-react63.mjs";
import { t as MailCheck } from "../_libs/lucide-react103.mjs";
import { r as useFeatureFlag } from "./useFeatureFlag-DL25ql65.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { t as Checkbox } from "./checkbox-DLkrQXTn.mjs";
import { n as logger } from "./logger-Yp1Jdho3.mjs";
import { n as useToast } from "./use-toast-KrvZ-dr_.mjs";
import { n as arrivalAppliesToNewSignup, t as ARRIVAL_FLAG } from "./arrivalFlag-BLIb7mBX.mjs";
import { t as arrival_default } from "./arrival-BOGcuDM-.mjs";
import { n as sanitizeRedirect, t as buildRedirectQuery } from "./safeRedirect-CR_d6YQ8.mjs";
import "./inscription-tablee-1024-DQmP77UO.mjs";
import { i as mapAuthError, n as REFUSED_PASSWORD_MESSAGE, r as isSignupCooldown, t as AuthIllustrationPanel } from "./AuthIllustrationPanel-vy6qI_bV.mjs";
import { n as lovable, t as InAppBrowserBanner } from "./InAppBrowserBanner-DkPXrjb6.mjs";
import { t as getPasswordStrength$1 } from "./passwordStrength-Z_YLsiU5.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Register-EVn_pUsl.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
i18n.addResourceBundle("fr", "common", JSON.parse("{\"register_page\":{\"welcome\":\"Bienvenue\",\"almost_done\":\"Plus qu'une étape\",\"step_1_sub\":\"On commence par votre profil.\",\"step_2_sub\":\"Vos identifiants et c'est terminé. Promis.\",\"step_label\":\"Étape {{step}}/2\",\"step_aria\":\"Inscription, étape {{step}} sur 2\",\"members_count\":\"membres déjà inscrits sur Guardiens\",\"roles\":{\"owner_label\":\"Propriétaire\",\"owner_desc\":\"J'ai des animaux ou une maison à faire garder. Je publie des annonces et je choisis un gardien.\",\"sitter_label\":\"Gardien\",\"sitter_desc\":\"Je veux garder des maisons et m'occuper d'animaux. Je consulte les annonces et je propose mes services.\",\"both_label\":\"Les deux\",\"both_desc\":\"Je veux à la fois faire garder et garder. Vous aurez accès aux deux espaces.\",\"pro_label\":\"Pro animalier\",\"pro_desc\":\"Vétérinaire, éducateur, toiletteur, comportementaliste, pension… Je publie ma fiche dans l'annuaire pro.\"},\"most_popular\":\"Le plus choisi\",\"role_change_hint\":\"Vous changerez d'avis ? Le rôle reste modifiable à tout moment depuis vos paramètres.\",\"trust_no_spam\":\"Pas de spam, désinscription en 1 clic\",\"trust_no_commitment\":\"Résiliable à tout moment\",\"trust_france\":\"Données hébergées en France\",\"change_role\":\"Changer de rôle\",\"after_owner\":\"Vous pourrez <1>publier vos premières annonces</1> juste après.\",\"after_sitter\":\"Vous pourrez <1>compléter votre profil et candidater</1> juste après.\",\"after_both\":\"Vous pourrez <1>publier vos annonces ET candidater</1> juste après.\",\"after_pro\":\"Vous pourrez <1>créer votre fiche pro</1> juste après. Chaque fiche est relue avant publication.\",\"pro_step1_sub\":\"Compte pro animalier : votre fiche dans l'annuaire.\",\"pro_pill\":\"Compte pro animalier\",\"google_cta\":\"Continuer avec Google\",\"google_loading\":\"Connexion…\",\"or_email\":\"ou avec votre email\",\"eta_remaining\":\"Plus que quelques secondes\",\"eta_done\":\"C'est presque fini !\",\"email_label\":\"Email\",\"email_placeholder\":\"vous@exemple.com\",\"email_hint\":\"Nous vous enverrons un lien à valider en 1 clic. Pensez à vérifier vos spams (notamment Hotmail / Outlook).\",\"password_label\":\"Mot de passe\",\"password_placeholder\":\"Au moins 8 caractères\",\"suggest_password\":\"Suggérer un mot de passe fort\",\"password_hint\":\"8 caractères min. · majuscules, chiffres ou symboles · évitez les mots de passe courants\",\"password_weak_live\":\"Ce mot de passe est trop courant. Utilisez « Suggérer un mot de passe fort » ou ajoutez chiffres / symboles.\",\"show_password\":\"Afficher le mot de passe\",\"hide_password\":\"Masquer le mot de passe\",\"strength_label\":\"Force\",\"strength\":{\"weak\":\"Faible\",\"medium\":\"Moyen\",\"good\":\"Bon\",\"strong\":\"Fort\"},\"error_min_length\":\"Votre mot de passe doit contenir au moins 8 caractères.\",\"error_too_common\":\"Ce mot de passe est trop courant. Mélangez plusieurs mots, chiffres ou symboles (par exemple une phrase de passe).\",\"error_too_weak\":\"Mot de passe trop faible. Ajoutez des majuscules, des chiffres ou un caractère spécial.\",\"error_terms\":\"Veuillez accepter les CGU, les CGS et la politique de confidentialité pour continuer.\",\"error_terms_google\":\"Veuillez accepter les CGU, les CGS et la politique de confidentialité avant de continuer avec Google.\",\"error_timeout\":\"L'inscription prend plus de temps que prévu. Si vous n'avez pas reçu d'email de confirmation dans 2 minutes, réessayez.\",\"accept_label\":\"J'accepte les <1>CGU</1>, les <2>CGS</2> et la <3>politique de confidentialité</3>.\",\"submit\":\"Créer mon compte\",\"submitting\":\"Création...\",\"continue\":\"Continuer\",\"terms_required_hint\":\"Cochez cette case pour créer votre compte.\",\"accept_short\":\"J'accepte les conditions de Guardiens\",\"accept_read\":\"Lire : <1>CGU</1>, <2>CGS</2>, <3>confidentialité</3>\",\"terms_reminder\":\"Il reste à cocher la case des conditions\",\"terms_accepted_confirm\":\"Vous avez accepté les CGU, les CGS et la politique de confidentialité.\",\"terms_accepted_edit\":\"Modifier\",\"intent_banner\":{\"owner\":\"Encore un pas, et vous pourrez contacter ce gardien.\",\"owner_publish\":\"Encore un pas, et vous pourrez publier votre annonce de garde.\",\"sitter\":\"Encore un pas, et vous pourrez proposer vos services.\",\"entraide\":\"Encore un pas, et vous pourrez demander ou proposer un coup de main près de chez vous.\",\"entraide_projet\":\"Encore un pas, et vous pourrez publier votre projet participatif.\",\"projets\":\"Encore un pas, et vous recevrez les projets publiés près de chez vous.\"},\"footer_trust\":\"Pas de spam · Désinscription en 1 clic\",\"have_account\":\"Déjà un compte ?\",\"sign_in\":\"Se connecter\",\"quit_signup\":\"Quitter l'inscription et revenir à la connexion\",\"confirmation\":{\"title\":\"Un seul email vous attend\",\"body\":\"Nous venons d'envoyer un message à <1>{{email}}</1>. Il combine la <2>confirmation de votre adresse</2> et notre <3>message de bienvenue</3>, cliquez sur le bouton à l'intérieur pour activer votre compte.\",\"spam_title\":\"Vous ne voyez rien dans votre boîte de réception ?\",\"spam_check\":\"Vérifiez vos <1>spams / courriers indésirables</1> et l'onglet <2>Promotions</2>.\",\"spam_hotmail\":\"<1>Hotmail, Outlook ou Live ?</1> Nos emails y atterrissent souvent dans les indésirables, pensez à les marquer « non spam » pour recevoir les suivants directement en boîte de réception.\",\"spam_sender\":\"L'expéditeur est <1>noreply@notify.guardiens.fr</1>.\",\"spam_delay\":\"L'arrivée peut prendre 1 à 2 minutes.\",\"resend_sending\":\"Envoi en cours…\",\"resend_cooldown\":\"Renvoyer dans {{s}}s\",\"resend_again\":\"Renvoyer l'email à nouveau\",\"resend_first\":\"Je n'ai rien reçu, renvoyer l'email\",\"mobile_tip\":\"Sur mobile, ouvrez le lien <1>dans Chrome ou Safari</1>, pas dans l'application Facebook ou Instagram, sinon votre session sera perdue.\",\"wrong_email\":\"Email incorrect ? Recommencer\",\"back_login\":\"Retour à la connexion\",\"contact\":\"Toujours bloqué ? Contactez-nous\",\"resend_toast_title\":\"Email renvoyé\",\"resend_toast_body\":\"Nouveau lien envoyé à {{email}}. Pensez à vérifier vos spams.\"},\"existing\":{\"title\":\"Ce compte existe déjà\",\"body\":\"Un compte Guardiens existe déjà avec cette adresse. Connectez-vous ou réinitialisez votre mot de passe.\",\"sign_in\":\"Se connecter\",\"forgot\":\"Mot de passe oublié ?\"},\"retour_site\":\"Retour au site\",\"panel_title\":\"Rejoignez une communauté de confiance\",\"panel_desc\":\"Faites garder votre maison, prêtez main forte, échangez un service : ici, on retisse les liens de proximité, du cœur du village jusqu'aux hameaux de campagne.\",\"members_badge_suffix\":\"membres déjà inscrits\"}}"), true, true);
/** Cible du tunnel de création pour un propriétaire fraîchement inscrit. */
var OWNER_SIGNUP_TUNNEL_TARGET = "/sits/create?source=signup";
function resolvePostAuthTarget(role, redirectTarget, arrivalV2 = false) {
	const target = baseTarget(role, redirectTarget);
	return arrivalV2 ? `/bienvenue?next=${encodeURIComponent(target)}` : target;
}
/**
* Lot INS1 (08/11/2026) : une redirection propre au propriétaire (création
* d'annonce) n'a pas de sens pour un compte inscrit « Je veux garder ».
* Base du 08/11 : une inscription gardien arrivée par « Publier mon annonce »
* est repartie vers /sits/create.
*/
function isOwnerOnlyTarget(target) {
	return target === "/sits/create" || target.startsWith("/sits/create?") || target.startsWith("/sits/create#");
}
function baseTarget(role, redirectTarget) {
	if (redirectTarget && !(role === "sitter" && isOwnerOnlyTarget(redirectTarget))) return redirectTarget;
	if (role === "owner" || role === "both") return OWNER_SIGNUP_TUNNEL_TARGET;
	return "/dashboard";
}
var LABELS = {
	0: {
		text: "Trop court, il vous faut au moins 8 caractères.",
		color: "text-destructive",
		bar: "bg-strength-weak"
	},
	1: {
		text: "Ajoutez un chiffre ou une majuscule.",
		color: "text-warning-foreground",
		bar: "bg-strength-weak"
	},
	2: {
		text: "Correct, vous pouvez continuer.",
		color: "text-warning-foreground",
		bar: "bg-strength-medium"
	},
	3: {
		text: "Bon mot de passe.",
		color: "text-success",
		bar: "bg-strength-good"
	},
	4: {
		text: "Excellent.",
		color: "text-success",
		bar: "bg-strength-strong"
	}
};
/**
* Live password strength meter with 4 segments and dynamic micro-copy.
* Never blocks submission itself; parent decides. Fires `signup_password_meter_seen` once.
*/
var PasswordStrengthMeter = ({ password, isCommon }) => {
	const { score } = getPasswordStrength$1(password);
	(0, import_react.useEffect)(() => {
		if (!password) return;
		try {
			trackEvent("signup_password_meter_seen", {
				source: "/inscription",
				metadata: { score }
			});
		} catch {}
	}, [password.length > 0]);
	if (!password) return null;
	const meta = LABELS[score] ?? LABELS[0];
	const barColor = isCommon && score >= 2 ? "bg-strength-medium" : meta.bar;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-1.5 animate-in fade-in-0 duration-200",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex gap-1 h-1.5 rounded-full overflow-hidden bg-muted",
				children: [
					1,
					2,
					3,
					4
				].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: cn("flex-1 rounded-full transition-all duration-300", i <= score ? barColor : "bg-transparent") }, i))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: cn("text-xs leading-snug", meta.color),
				children: meta.text
			}),
			isCommon && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-warning-foreground",
				children: "Ce mot de passe apparaît dans les listes des plus utilisés. Ajoutez au moins un caractère pour le rendre unique."
			})
		]
	});
};
/**
* Déduit l'intention à partir du chemin de redirection.
* Retourne null si un rôle explicite est fourni ou si rien ne correspond.
*/
function detectSignupIntent(redirectTarget, presetRole) {
	if (presetRole) return null;
	if (!redirectTarget) return null;
	if (redirectTarget.startsWith("/gardiens/")) return "owner";
	if (redirectTarget === "/sits/create" || redirectTarget.startsWith("/sits/create?") || redirectTarget.startsWith("/sits/create#")) return "owner";
	if (redirectTarget.startsWith("/annonces/")) return "sitter";
	if (redirectTarget.startsWith("/projets")) return "entraide";
	if (redirectTarget.startsWith("/petites-missions")) return "entraide";
	return null;
}
/** Rôle présélectionné pour une intention donnée. */
function roleForSignupIntent(intent) {
	if (intent === "owner") return "owner";
	if (intent === "sitter") return "sitter";
	if (intent === "entraide") return "both";
	return null;
}
/**
* Lot E17 : intention écrite sur le compte à l'inscription
* (profiles.arrival_intent, par handle_new_user). `entraideChosen` vaut
* l'intention entraide en cours sur la page d'inscription (détectée depuis le
* redirect, ou choisie sur l'écran C1, et retirée quand la personne choisit
* un autre rôle). Sinon, l'intention détectée owner ou sitter ; sinon rien.
*/
function arrivalIntentForSignup(entraideChosen, detected, chosenRole) {
	if (entraideChosen) return "entraide";
	if (chosenRole === "owner" || chosenRole === "sitter") return chosenRole;
	return detected === "owner" || detected === "sitter" ? detected : null;
}
function resolveGuardChoice(owner, sitter) {
	if (owner && sitter) return {
		choice: "both",
		role: "both",
		entraide: false,
		recapKey: "arrival.c2.both_recap"
	};
	if (owner) return {
		choice: "owner",
		role: "owner",
		entraide: false,
		recapKey: "arrival.c1.owner_title"
	};
	if (sitter) return {
		choice: "sitter",
		role: "sitter",
		entraide: false,
		recapKey: "arrival.c1.sitter_title"
	};
	return {
		choice: "none",
		role: roleForSignupIntent("entraide") ?? "both",
		entraide: true,
		recapKey: "arrival.c2.entraide_recap"
	};
}
/** Cases à l'état voulu quand on revient à l'étape 1 avec un rôle déjà posé. */
function guardBoxesFor(role, entraide) {
	if (entraide || !role) return {
		owner: false,
		sitter: false
	};
	return {
		owner: role === "owner" || role === "both",
		sitter: role === "sitter" || role === "both"
	};
}
/**
* Intention écrite sur le compte pour une inscription du parcours v2 : les
* deux cases cochées valent « propriétaire d'abord ». Les autres cas suivent
* arrivalIntentForSignup.
*/
function arrivalIntentForGuardChoice(entraideChosen, detected, chosenRole, bothChecked) {
	if (!entraideChosen && bothChecked && chosenRole === "both") return "owner";
	return arrivalIntentForSignup(entraideChosen, detected, chosenRole);
}
/**
* Clé i18n du bandeau de contexte, sous register_page.intent_banner.
* L'intention entraide se décline selon la destination exacte.
*/
function signupIntentBannerKey(intent, redirectTarget) {
	if (!intent) return null;
	if (intent === "owner" && redirectTarget?.startsWith("/sits/create")) return "owner_publish";
	if (intent !== "entraide") return intent;
	if (redirectTarget?.startsWith("/projets/publier")) return "entraide_projet";
	if (redirectTarget?.startsWith("/petites-missions")) return "entraide";
	return "projets";
}
/**
* Lot INS1 : le bandeau de contexte (« publier votre annonce », « contacter ce
* gardien »…) ne s'affiche que si le rôle choisi correspond encore à
* l'intention déduite du lien. Un polyvalent couvre les deux rôles.
*/
function signupIntentMatchesRole(intent, chosenRole, entraideChosen) {
	if (!intent) return false;
	if (intent === "entraide") return entraideChosen;
	if (!chosenRole) return true;
	return chosenRole === "both" || chosenRole === intent;
}
var ArrivalC1 = lazyWithRetry(() => import("./RegisterArrivalParts-BswwhX0F.mjs").then((m) => ({ default: m.ArrivalC1 })));
var ArrivalC2Header = lazyWithRetry(() => import("./RegisterArrivalParts-BswwhX0F.mjs").then((m) => ({ default: m.ArrivalC2Header })));
var ArrivalC3 = lazyWithRetry(() => import("./RegisterArrivalParts-BswwhX0F.mjs").then((m) => ({ default: m.ArrivalC3 })));
var trackArrival = (kind, step) => void trackEvent(kind === "viewed" ? "arrival_step_viewed" : "arrival_step_completed", {
	source: "arrival",
	metadata: { step }
});
i18n.addResourceBundle("fr", "common", { arrival: arrival_default }, true, true);
var STRENGTH_KEYS = [
	"",
	"weak",
	"medium",
	"good",
	"strong"
];
var getPasswordStrength = (pw) => {
	if (!pw) return {
		score: 0,
		key: "",
		color: ""
	};
	let score = 0;
	if (pw.length >= 8) score++;
	if (pw.length >= 12) score++;
	if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
	if (/\d/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score++;
	return {
		score,
		key: STRENGTH_KEYS[score],
		color: {
			0: "",
			1: "bg-strength-weak",
			2: "bg-strength-medium",
			3: "bg-strength-good",
			4: "bg-strength-strong"
		}[score]
	};
};
var COMMON_WEAK_PASSWORDS = /* @__PURE__ */ new Set([
	"12345678",
	"123456789",
	"1234567890",
	"azertyui",
	"azerty123",
	"password",
	"password1",
	"password123",
	"motdepasse",
	"motdepasse1",
	"qwertyui",
	"qwerty123",
	"iloveyou",
	"iloveyou1",
	"guardiens",
	"guardiens1",
	"guardiens123",
	"bonjour1",
	"bonjour12",
	"soleil123",
	"abcdefgh",
	"abc12345",
	"111111111",
	"00000000"
]);
var isObviouslyWeak = (pw) => {
	const lower = pw.toLowerCase();
	if (COMMON_WEAK_PASSWORDS.has(lower)) return true;
	if (/^(.)\1+$/.test(pw)) return true;
	if (/^(?:0123456789|1234567890|9876543210|0987654321)$/.test(pw)) return true;
	return false;
};
var PW_ADJ = [
	"Joyeux",
	"Calme",
	"Sauvage",
	"Doux",
	"Brave",
	"Curieux",
	"Vif",
	"Tendre"
];
var PW_NOUN = [
	"Chat",
	"Chien",
	"Lapin",
	"Renard",
	"Loup",
	"Cheval",
	"Hibou",
	"Ours"
];
var PW_VERB = [
	"adore",
	"croque",
	"grimpe",
	"danse",
	"veille",
	"murmure",
	"explore"
];
var PW_SYM = [
	"!",
	"?",
	"#",
	"$",
	"*"
];
/**
* Génère un mot de passe suggéré cryptographiquement sûr, style mémorisable
* Adjectif+Nom+Symbole+Verbe+4 chiffres. Utilise crypto.getRandomValues pour
* l'entropie (jamais Math.random). Résultat garanti >= 12 caractères et
* conçu pour passer le contrôle de force (mix majuscules/minuscules/chiffres/symbole).
*/
var generateSuggestedPassword = () => {
	const rand = (max) => {
		const buf = /* @__PURE__ */ new Uint32Array(1);
		const limit = Math.floor(4294967295 / max) * max;
		let x = 0;
		do {
			crypto.getRandomValues(buf);
			x = buf[0];
		} while (x >= limit);
		return x % max;
	};
	const pick = (arr) => arr[rand(arr.length)];
	const num = String(1e3 + rand(9e3));
	return `${pick(PW_ADJ)}${pick(PW_NOUN)}${pick(PW_SYM)}${pick(PW_VERB)}${num}`;
};
var Register = () => {
	const { t } = useTranslation();
	const [searchParams] = useSearchParams();
	const rawRole = searchParams.get("role");
	const presetRoleRaw = rawRole === "owner" || rawRole === "sitter" || rawRole === "both" ? rawRole : null;
	const presetRole = presetRoleRaw;
	const presetEmail = (searchParams.get("email") || "").trim().toLowerCase();
	const redirectTarget = sanitizeRedirect(searchParams.get("redirect"));
	const detectedIntent = detectSignupIntent(redirectTarget, presetRoleRaw);
	const intentBannerKey = signupIntentBannerKey(detectedIntent, redirectTarget);
	const initialRole = presetRole ?? roleForSignupIntent(detectedIntent);
	const [step, setStep] = (0, import_react.useState)(initialRole ? 2 : 1);
	const [selectedRole, setSelectedRole] = (0, import_react.useState)(initialRole);
	const [email, setEmail] = (0, import_react.useState)(() => {
		if (presetEmail) return presetEmail;
		try {
			return sessionStorage.getItem("guardiens_signup_email") || "";
		} catch {
			return "";
		}
	});
	const [password, setPassword] = (0, import_react.useState)("");
	const submitBusy = (0, import_react.useRef)(false);
	const [showPassword, setShowPassword] = (0, import_react.useState)(false);
	const [isLoading, setIsLoading] = (0, import_react.useState)(false);
	const [isResending, setIsResending] = (0, import_react.useState)(false);
	const [resendCooldown, setResendCooldown] = (0, import_react.useState)(0);
	const [resendCount, setResendCount] = (0, import_react.useState)(0);
	const [formError, setFormError] = (0, import_react.useState)(null);
	const [refusedPassword, setRefusedPassword] = (0, import_react.useState)(null);
	const [existingAccountOpen, setExistingAccountOpen] = (0, import_react.useState)(false);
	const [acceptedTerms, setAcceptedTerms] = (0, import_react.useState)(false);
	const [termsHighlighted, setTermsHighlighted] = (0, import_react.useState)(false);
	const [totalInscrits, setTotalInscrits] = (0, import_react.useState)(null);
	const [isGoogleLoading, setIsGoogleLoading] = (0, import_react.useState)(false);
	const { register } = useAuth();
	const navigate = useNavigate$1();
	const { toast } = useToast();
	const arrivalFlag = useFeatureFlag(ARRIVAL_FLAG);
	const v2 = arrivalFlag.enabled;
	const [entraideIntent, setEntraideIntent] = (0, import_react.useState)(detectedIntent === "entraide");
	const [guardBoxes, setGuardBoxes] = (0, import_react.useState)(() => guardBoxesFor(initialRole, detectedIntent === "entraide"));
	const [guardChosen, setGuardChosen] = (0, import_react.useState)(false);
	const postAuthTarget = resolvePostAuthTarget(selectedRole, redirectTarget, arrivalAppliesToNewSignup(arrivalFlag));
	(0, import_react.useMemo)(() => getPasswordStrength(password), [password]);
	const roles = (0, import_react.useMemo)(() => [
		{
			value: "owner",
			label: t("register_page.roles.owner_label"),
			description: t("register_page.roles.owner_desc")
		},
		{
			value: "sitter",
			label: t("register_page.roles.sitter_label"),
			description: t("register_page.roles.sitter_desc")
		},
		{
			value: "both",
			label: t("register_page.roles.both_label"),
			description: t("register_page.roles.both_desc")
		}
	], [t]);
	const emailBlurredRef = (0, import_react.useRef)(false);
	const passwordBlurredRef = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		const ref = searchParams.get("ref");
		if (ref) sessionStorage.setItem("guardiens_ref", ref);
		trackEvent("signup_page_loaded", {
			source: "/inscription",
			metadata: {
				has_ref: !!ref,
				preset_role: presetRole || null
			}
		});
		trackEvent("signup_started", {
			source: "/inscription",
			metadata: {
				has_ref: !!ref,
				preset_role: presetRole || null
			}
		});
		if (presetRole) trackEvent("signup_role_selected", {
			source: "/inscription",
			metadata: {
				role: presetRole,
				preset: true
			}
		});
		if (detectedIntent) try {
			trackEvent("signup_intent_detected", {
				source: "/inscription",
				metadata: {
					intent: detectedIntent,
					has_redirect: !!redirectTarget,
					redirect: redirectTarget
				}
			});
		} catch {}
	}, []);
	(0, import_react.useEffect)(() => {
		if (resendCooldown <= 0) return;
		const tm = setInterval(() => setResendCooldown((s) => Math.max(0, s - 1)), 1e3);
		return () => clearInterval(tm);
	}, [resendCooldown]);
	(0, import_react.useEffect)(() => {
		try {
			if (email) sessionStorage.setItem("guardiens_signup_email", email);
			else sessionStorage.removeItem("guardiens_signup_email");
		} catch {}
	}, [email]);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		(async () => {
			const { data: rows } = await supabase.rpc("get_public_stats");
			const data = Array.isArray(rows) ? rows[0] : rows;
			if (!cancelled && data?.total_inscrits && typeof data.total_inscrits === "number") setTotalInscrits(data.total_inscrits);
		})();
		return () => {
			cancelled = true;
		};
	}, []);
	const handleSubmit = async (e) => {
		e.preventDefault();
		if (submitBusy.current) return;
		try {
			trackEvent("signup_submit_clicked", {
				source: "/inscription",
				metadata: {
					role: selectedRole,
					has_email: !!email,
					has_password: !!password
				}
			});
		} catch {}
		if (!selectedRole) return;
		setFormError(null);
		if (password.length < 8) {
			setFormError(t("register_page.error_min_length"));
			try {
				trackEvent("signup_form_blocked", {
					source: "/inscription",
					metadata: {
						reason: "min_length",
						role: selectedRole
					}
				});
			} catch {}
			return;
		}
		if (!acceptedTerms) {
			focusTerms();
			try {
				trackEvent("signup_form_blocked", {
					source: "/inscription",
					metadata: {
						reason: "terms_not_accepted",
						role: selectedRole
					}
				});
			} catch {}
			return;
		}
		submitBusy.current = true;
		setIsLoading(true);
		try {
			trackEvent("signup_form_submitted", {
				source: "/inscription",
				metadata: { role: selectedRole }
			});
		} catch {}
		setIsLoading(true);
		const cleanEmail = email.trim().toLowerCase();
		const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(/* @__PURE__ */ new Error("timeout")), 15e3));
		try {
			const result = await Promise.race([register(cleanEmail, password, selectedRole, postAuthTarget, arrivalIntentForGuardChoice(entraideIntent, detectedIntent, selectedRole, v2 && guardChosen && guardBoxes.owner && guardBoxes.sitter)), timeoutPromise]);
			const newUserId = result?.user?.id ?? null;
			try {
				if (typeof window !== "undefined") {
					localStorage.setItem("first_dashboard_seen", "pending");
					if (newUserId) localStorage.setItem("first_dashboard_role", selectedRole);
				}
			} catch {}
			const storedRef = sessionStorage.getItem("guardiens_ref");
			if (storedRef && result?.user?.id) try {
				const { data, error } = await supabase.rpc("link_referral", { p_code: storedRef });
				if (error || !data?.ok) logger.error("Referral linking refused", {
					error: error?.message,
					reason: data?.raison
				});
			} catch (refErr) {
				logger.error("Referral linking error", { err: String(refErr) });
			} finally {
				sessionStorage.removeItem("guardiens_ref");
			}
			if (result?.session) {
				try {
					trackEventWithUserId(newUserId, "signup_completed", {
						source: "/inscription",
						metadata: {
							role: selectedRole,
							user_id: newUserId,
							auto_confirmed: true,
							channel: deriveSignupChannel(getSignupSource())
						}
					});
				} catch {}
				navigate(postAuthTarget);
				return;
			}
			try {
				if (newUserId) {
					localStorage.setItem(`signup_completed_tracked_${newUserId}`, "1");
					trackEventWithUserId(newUserId, "signup_completed", {
						source: "/inscription",
						metadata: {
							role: selectedRole,
							user_id: newUserId,
							auto_confirmed: false,
							via: "signup",
							channel: deriveSignupChannel(getSignupSource())
						}
					});
				}
			} catch {}
			if (v2) trackArrival("completed", "C2");
			setStep("confirmation");
		} catch (error) {
			const rawMessage = error?.message || "unknown";
			if (isSignupCooldown(rawMessage)) {
				try {
					trackEvent("signup_resubmitted_in_cooldown", {
						source: "/inscription",
						metadata: { role: selectedRole }
					});
				} catch {}
				setFormError(null);
				setStep("confirmation");
				return;
			}
			console.error("signup_failed_raw", {
				message: rawMessage,
				code: error?.code,
				status: error?.status,
				name: error?.name
			});
			try {
				logger.error("signup_failed_raw", {
					message: rawMessage,
					code: error?.code,
					status: error?.status
				});
			} catch {}
			try {
				trackEvent("signup_failed", {
					source: "/inscription",
					metadata: {
						stage: "auth",
						error_code: mapSignupError(rawMessage),
						error_message: rawMessage.slice(0, 200),
						role: selectedRole
					}
				});
			} catch {}
			if (error.message === "timeout") setFormError(t("register_page.error_timeout"));
			else {
				const info = mapAuthError(error);
				if (info.code === "user_already_exists") setExistingAccountOpen(true);
				else if (info.code === "weak_password") {
					setRefusedPassword(password);
					setShowPassword(true);
					setFormError(REFUSED_PASSWORD_MESSAGE);
					setTimeout(() => document.getElementById("password")?.focus(), 50);
				} else setFormError(`${info.title}. ${info.description ?? ""}`.trim());
			}
		} finally {
			submitBusy.current = false;
			setIsLoading(false);
		}
	};
	const handleResendEmail = async () => {
		if (resendCooldown > 0 || isResending) return;
		setIsResending(true);
		const { error } = await supabase.auth.resend({
			type: "signup",
			email,
			options: { emailRedirectTo: getSignupRedirectUrl(postAuthTarget) }
		});
		if (error) {
			const info = mapAuthError(error);
			toast({
				variant: "destructive",
				title: info.title,
				description: info.description
			});
		} else {
			setResendCount((n) => n + 1);
			setResendCooldown(45);
			toast({
				title: t("register_page.confirmation.resend_toast_title"),
				description: t("register_page.confirmation.resend_toast_body", { email })
			});
		}
		setIsResending(false);
	};
	const goToLoginWithEmail = () => {
		const params = new URLSearchParams();
		if (email) params.set("email", email);
		if (redirectTarget) params.set("redirect", redirectTarget);
		const qs = params.toString();
		navigate(`/login${qs ? `?${qs}` : ""}`);
	};
	const focusTerms = () => {
		setFormError(null);
		setTermsHighlighted(true);
		setTimeout(() => {
			const box = document.getElementById("accept-terms");
			box?.scrollIntoView({
				behavior: "smooth",
				block: "center"
			});
			box?.focus({ preventScroll: true });
		}, 50);
	};
	const handleGoogleSignUp = async () => {
		if (!acceptedTerms) {
			logOAuthStage("blocked_terms", "/inscription");
			focusTerms();
			return;
		}
		setIsGoogleLoading(true);
		startOAuthFlow("/inscription");
		try {
			trackEvent("signup_form_submitted", {
				source: "/inscription",
				metadata: {
					role: selectedRole,
					method: "google"
				}
			});
		} catch {}
		if (selectedRole) rememberSignupRole(selectedRole);
		rememberLegalAcceptance("signup_google");
		const googleRedirectUrl = `${window.location.origin}${withSignupSrcParam(selectedRole ? withSignupRoleParam(postAuthTarget, selectedRole) : postAuthTarget)}`;
		logOAuthStage("sdk_called", "/inscription", {
			role: selectedRole,
			redirect_uri: googleRedirectUrl
		});
		const result = await lovable.auth.signInWithOAuth("google", {
			redirect_uri: googleRedirectUrl,
			extraParams: {
				prompt: "select_account",
				...email.trim() ? { login_hint: email.trim().toLowerCase() } : {}
			}
		});
		if (result.error) {
			const info = mapAuthError(result.error);
			logOAuthStage("error", "/inscription", {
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
			logOAuthStage("redirecting", "/inscription");
			return;
		}
		logOAuthStage("tokens_received", "/inscription");
		try {
			const storedRef = sessionStorage.getItem("guardiens_ref");
			if (storedRef) {
				const { data, error } = await supabase.rpc("link_referral", { p_code: storedRef });
				if (error || !data?.ok) logger.error("Referral linking refused (Google)", {
					error: error?.message,
					reason: data?.raison
				});
			}
		} catch (refErr) {
			logger.error("Referral linking error (Google)", { err: String(refErr) });
		} finally {
			sessionStorage.removeItem("guardiens_ref");
		}
		navigate(postAuthTarget, { replace: true });
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-registration": true,
		className: cn("min-h-screen flex bg-background", v2 && "arrival-root"),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex, follow"
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthIllustrationPanel, {
				title: t("register_page.panel_title"),
				description: t("register_page.panel_desc"),
				footerSlot: totalInscrits !== null && totalInscrits > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8 inline-flex items-center gap-3 rounded-full bg-card/85 backdrop-blur-md pl-3 pr-5 py-2 border border-border/60 shadow-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "inline-flex items-center justify-center min-w-[2.5rem] h-9 px-2 rounded-full bg-primary/10 text-primary font-heading text-lg font-bold tabular-nums",
						children: totalInscrits
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-sm text-foreground/80",
						children: t("register_page.members_badge_suffix")
					})]
				}) : null
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/",
				className: "absolute top-4 left-4 lg:top-6 lg:left-6 z-20 inline-flex items-center gap-2 rounded-full bg-card border border-border px-4 py-2.5 min-h-[44px] text-sm font-medium text-foreground hover:bg-accent hover:text-accent-foreground transition-colors shadow-md",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
					className: "h-4 w-4",
					"aria-hidden": "true"
				}), t("register_page.retour_site")]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				"data-registration-content": true,
				className: "min-w-0 flex-1 flex items-center justify-center px-6 pt-16 pb-24 md:pt-12 md:pb-12",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: cn("w-full max-w-md", arrivalFlag.loading && "invisible"),
					"aria-busy": arrivalFlag.loading,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-center mb-2 md:mb-4 lg:mb-8",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/",
								className: "inline-block",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
									className: "font-heading text-2xl lg:text-4xl font-bold mb-1 lg:mb-3 hover:opacity-80 transition-opacity",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-primary",
										children: "g"
									}), "uardiens"]
								})
							}), step !== "confirmation" && !v2 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-2 lg:mt-3 mb-1 lg:mb-2 flex flex-col items-center gap-1 lg:gap-1.5",
									"aria-label": t("register_page.step_aria", { step }),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "inline-flex items-center gap-1.5 rounded-full bg-primary/10 text-primary text-xs font-semibold px-2.5 py-0.5 lg:py-1",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "tabular-nums",
											children: t("register_page.step_label", { step })
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-32 h-1 rounded-full bg-muted overflow-hidden",
										role: "progressbar",
										"aria-valuenow": step === 1 ? 50 : 100,
										"aria-valuemin": 0,
										"aria-valuemax": 100,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-full bg-primary transition-all duration-500 ease-out",
											style: { width: step === 1 ? "50%" : "100%" }
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-heading text-foreground text-xl lg:text-2xl mt-2 lg:mt-3",
									children: step === 1 ? t("register_page.welcome") : t("register_page.almost_done")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs lg:text-sm text-muted-foreground mt-0.5 lg:mt-1",
									children: step === 1 ? t("register_page.step_1_sub") : t("register_page.step_2_sub")
								})
							] })]
						}),
						step === 2 && totalInscrits !== null && totalInscrits > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "hidden md:flex lg:hidden items-center justify-center gap-2 mb-6 text-sm text-muted-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-semibold",
								children: totalInscrits
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("register_page.members_count") })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InAppBrowserBanner, { className: "mb-4 lg:mb-6" }),
						step === "confirmation" && v2 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
							fallback: null,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrivalC3, {
								email,
								onResend: handleResendEmail,
								resendDisabled: isResending || resendCooldown > 0,
								cooldown: resendCooldown,
								onFixEmail: () => {
									setStep(2);
									setResendCount(0);
									setResendCooldown(0);
								}
							})
						}),
						step === "confirmation" && !v2 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col items-center text-center space-y-5 py-4 animate-in fade-in-0 slide-in-from-bottom-4 duration-300",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "rounded-full bg-primary/10 p-4",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MailCheck, { className: "h-10 w-10 text-primary" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "font-heading text-xl font-semibold text-foreground",
										children: t("register_page.confirmation.title")
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-muted-foreground text-sm leading-relaxed max-w-sm",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trans, {
											i18nKey: "register_page.confirmation.body",
											values: { email },
											components: {
												1: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "font-medium text-foreground break-all" }),
												2: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { className: "text-foreground" }),
												3: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { className: "text-foreground" })
											}
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "w-full max-w-sm rounded-lg bg-warning-soft border border-warning-border px-4 py-3 text-left space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-semibold text-warning-foreground",
										children: t("register_page.confirmation.spam_title")
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
										className: "text-xs text-warning-foreground/85 leading-relaxed space-y-1 list-disc pl-4",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trans, {
												i18nKey: "register_page.confirmation.spam_check",
												components: {
													1: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {}),
													2: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {})
												}
											}) }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trans, {
												i18nKey: "register_page.confirmation.spam_hotmail",
												components: { 1: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {}) }
											}) }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trans, {
												i18nKey: "register_page.confirmation.spam_sender",
												components: { 1: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "font-mono text-[11px]" }) }
											}) }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: t("register_page.confirmation.spam_delay") })
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									variant: "outline",
									size: "lg",
									onClick: handleResendEmail,
									disabled: isResending || resendCooldown > 0,
									className: "w-full max-w-sm",
									children: isResending ? t("register_page.confirmation.resend_sending") : resendCooldown > 0 ? t("register_page.confirmation.resend_cooldown", { s: resendCooldown }) : resendCount > 0 ? t("register_page.confirmation.resend_again") : t("register_page.confirmation.resend_first")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground/80 leading-relaxed max-w-sm",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trans, {
										i18nKey: "register_page.confirmation.mobile_tip",
										components: { 1: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {}) }
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col items-center gap-2 pt-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												setStep(presetRole ? 2 : 1);
												setResendCount(0);
												setResendCooldown(0);
											},
											className: "text-sm text-muted-foreground hover:text-foreground underline-offset-4 hover:underline",
											children: t("register_page.confirmation.wrong_email")
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: goToLoginWithEmail,
											className: "inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
												className: "h-4 w-4",
												"aria-hidden": "true"
											}), t("register_page.confirmation.back_login")]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/contact",
											className: "text-xs text-muted-foreground/70 hover:text-foreground mt-2",
											children: t("register_page.confirmation.contact")
										})
									]
								})
							]
						}),
						step === 1 && v2 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
							fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "min-h-[620px]",
								"aria-hidden": "true"
							}),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrivalC1, {
								owner: guardBoxes.owner,
								sitter: guardBoxes.sitter,
								loginHref: `/login${buildRedirectQuery(redirectTarget)}`,
								onToggle: (r) => {
									setGuardBoxes((prev) => ({
										...prev,
										[r]: !prev[r]
									}));
									setFormError(null);
								},
								onContinue: () => {
									const outcome = resolveGuardChoice(guardBoxes.owner, guardBoxes.sitter);
									setSelectedRole(outcome.role);
									setEntraideIntent(outcome.entraide);
									setGuardChosen(true);
									try {
										if (outcome.entraide) localStorage.setItem("guardiens_signup_intent", "entraide");
										else localStorage.removeItem("guardiens_signup_intent");
									} catch {}
									trackEvent("signup_role_selected", {
										source: "/inscription",
										metadata: {
											role: outcome.role,
											choice: outcome.choice,
											...outcome.entraide ? { intent: "entraide" } : {}
										}
									});
									trackArrival("completed", "C1");
									setStep(2);
								}
							})
						}),
						step === 1 && !v2 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-3 animate-in fade-in-0 slide-in-from-bottom-4 duration-300",
								children: roles.map((role) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										setSelectedRole(role.value);
										setFormError(null);
										trackEvent("signup_role_selected", {
											source: "/inscription",
											metadata: { role: role.value }
										});
									},
									className: cn("group relative w-full text-left p-3.5 lg:p-4 rounded-lg border-2 transition-all duration-200", "hover:border-primary hover:bg-primary/5", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2", selectedRole === role.value ? "border-primary bg-primary/5" : "border-border"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-semibold text-sm lg:text-base mb-0.5",
										children: role.label
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs lg:text-sm text-muted-foreground leading-snug",
										children: role.description
									})]
								}, role.value))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								size: "lg",
								className: "w-full mt-4",
								disabled: !selectedRole,
								onClick: () => {
									if (!selectedRole) return;
									setStep(2);
								},
								children: t("register_page.continue")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-4 text-center text-[11px] lg:text-xs text-muted-foreground/80",
								children: t("register_page.role_change_hint")
							})
						] }),
						step === 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleSubmit,
							className: "space-y-4 md:space-y-5 animate-in fade-in-0 slide-in-from-bottom-4 duration-300",
							children: [
								v2 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
									fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "min-h-[148px]",
										"aria-hidden": "true"
									}),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrivalC2Header, {
										recap: entraideIntent ? "arrival.c2.entraide_recap" : selectedRole === "owner" ? "arrival.c1.owner_title" : selectedRole === "sitter" ? "arrival.c1.sitter_title" : selectedRole === "both" ? "arrival.c2.both_recap" : roles.find((r) => r.value === selectedRole)?.label ?? "",
										onModify: () => setStep(1)
									})
								}),
								intentBannerKey && signupIntentMatchesRole(detectedIntent, selectedRole, entraideIntent) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "rounded-lg border border-terra-border/60 bg-terra-soft/60 px-4 py-3 text-sm text-foreground",
									children: t(`register_page.intent_banner.${intentBannerKey}`)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: cn("text-center mb-4", v2 && "hidden"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "inline-block px-4 py-1.5 rounded-pill bg-primary/10 text-primary text-sm font-medium",
										children: roles.find((r) => r.value === selectedRole)?.label
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setStep(1),
										className: "block mx-auto mt-2 text-xs text-muted-foreground hover:text-foreground",
										children: t("register_page.change_role")
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										"data-testid": "terms-block",
										className: cn("overflow-hidden rounded-2xl transition-colors", termsHighlighted && !acceptedTerms ? "border-2 border-destructive bg-destructive/5" : "border border-field bg-card"),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											htmlFor: "accept-terms",
											className: "flex min-h-[56px] cursor-pointer items-center gap-3 px-3.5 text-[15px] font-medium leading-5 text-foreground",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
												id: "accept-terms",
												"aria-label": "J'accepte les conditions générales d'utilisation, les conditions générales de service et la politique de confidentialité",
												"aria-describedby": termsHighlighted && !acceptedTerms ? "terms-error" : void 0,
												"aria-invalid": termsHighlighted && !acceptedTerms ? true : void 0,
												checked: acceptedTerms,
												onCheckedChange: (v) => {
													const checked = v === true;
													setAcceptedTerms(checked);
													if (checked) {
														setTermsHighlighted(false);
														setFormError(null);
														try {
															trackEvent("signup_terms_checked", {
																source: "/inscription",
																metadata: { step: 2 }
															});
														} catch {}
													}
												},
												className: "m-2.5 h-6 w-6 rounded-md [&_svg]:h-5 [&_svg]:w-5"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("register_page.accept_short") })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "pb-2.5 pl-[70px] pr-3.5 text-[13px] leading-[18px] text-muted-foreground",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trans, {
												i18nKey: "register_page.accept_read",
												components: {
													1: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
														to: "/cgu",
														target: "_blank",
														rel: "noopener noreferrer",
														className: "text-primary underline underline-offset-2"
													}),
													2: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
														to: "/cgs",
														target: "_blank",
														rel: "noopener noreferrer",
														className: "text-primary underline underline-offset-2"
													}),
													3: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
														to: "/confidentialite",
														target: "_blank",
														rel: "noopener noreferrer",
														className: "text-primary underline underline-offset-2"
													})
												}
											})
										})]
									}), termsHighlighted && !acceptedTerms && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										id: "terms-error",
										role: "alert",
										className: "text-sm font-medium leading-5 text-destructive",
										children: t("register_page.terms_required_hint")
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									type: "button",
									variant: "outline",
									size: "lg",
									className: "w-full",
									onClick: handleGoogleSignUp,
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
									}), isGoogleLoading ? t("register_page.google_loading") : t("register_page.google_cta")]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									role: "separator",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "absolute inset-0 flex items-center",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-full border-t border-border" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "relative flex justify-center text-xs uppercase",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "bg-background px-2 text-muted-foreground",
											children: t("register_page.or_email")
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "email",
										children: t("register_page.email_label")
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "email",
										type: "email",
										placeholder: t("register_page.email_placeholder"),
										value: email,
										onChange: (e) => {
											setEmail(e.target.value);
											setFormError(null);
										},
										onFocus: () => {
											try {
												trackEvent("signup_form_field_focused", {
													source: "/inscription",
													metadata: { field: "email" }
												});
											} catch {}
										},
										onBlur: (e) => {
											if (emailBlurredRef.current) return;
											if (!e.target.value.trim()) return;
											emailBlurredRef.current = true;
											try {
												trackEvent("signup_email_entered", { source: "/inscription" });
											} catch {}
										},
										required: true,
										autoComplete: "email",
										className: "rounded-lg h-12"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "password",
												children: t("register_page.password_label")
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => {
													const pw = generateSuggestedPassword();
													setPassword(pw);
													setShowPassword(true);
													setFormError(null);
													try {
														trackEvent("signup_password_generated", { source: "/inscription" });
														trackEvent("signup_password_generated_used", { source: "/inscription" });
													} catch {}
												},
												className: "text-xs text-primary hover:underline",
												children: t("register_page.suggest_password")
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "relative",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												id: "password",
												type: showPassword ? "text" : "password",
												placeholder: t("register_page.password_placeholder"),
												value: password,
												onChange: (e) => {
													setPassword(e.target.value);
													setFormError(null);
												},
												onFocus: () => {
													try {
														trackEvent("signup_form_field_focused", {
															source: "/inscription",
															metadata: { field: "password" }
														});
													} catch {}
												},
												onBlur: (e) => {
													if (passwordBlurredRef.current) return;
													if (!e.target.value) return;
													passwordBlurredRef.current = true;
													try {
														trackEvent("signup_password_entered", { source: "/inscription" });
													} catch {}
												},
												required: true,
												minLength: 8,
												autoComplete: "new-password",
												"aria-describedby": "password-rule",
												className: "rounded-lg h-12 pr-12"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setShowPassword(!showPassword),
												"aria-label": showPassword ? t("register_page.hide_password") : t("register_page.show_password"),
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
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											id: "password-rule",
											className: "text-xs leading-relaxed text-muted-foreground",
											"data-testid": "password-hint",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "md:hidden",
												"data-testid": "password-hint-short",
												children: "8 caractères au moins."
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "hidden md:inline",
												children: "8 caractères au moins."
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: password ? "min-h-[54px]" : "min-h-0 md:min-h-[54px]",
											"data-testid": "password-meter-slot",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PasswordStrengthMeter, {
												password,
												isCommon: isObviouslyWeak(password)
											})
										}),
										formError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											role: "alert",
											"aria-live": "polite",
											"data-testid": "signup-form-error",
											className: "text-sm text-destructive bg-destructive/5 border border-destructive/30 rounded-md px-3 py-2 space-y-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: formError }), refusedPassword !== null && refusedPassword === password && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												type: "button",
												variant: "outline",
												"data-testid": "signup-suggest-after-refusal",
												className: "min-h-11 w-full sm:w-auto",
												onClick: () => {
													setPassword(generateSuggestedPassword());
													setShowPassword(true);
													setRefusedPassword(null);
													setFormError(null);
													try {
														trackEvent("signup_password_generated_used", {
															source: "/inscription",
															metadata: { after: "weak_password" }
														});
													} catch {}
												},
												children: "Utiliser un mot de passe proposé"
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "submit",
									className: "w-full",
									size: "lg",
									disabled: isLoading,
									children: isLoading ? t("register_page.submitting") : t("register_page.submit")
								}),
								termsHighlighted && !acceptedTerms && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "terms-reminder",
									onClick: () => {
										try {
											trackEvent("signup_terms_reminder_clicked", { source: "/inscription" });
										} catch {}
										focusTerms();
									},
									className: "mx-auto flex min-h-[44px] w-full items-center justify-center gap-2 text-sm font-medium text-destructive underline underline-offset-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, {
										className: "h-4 w-4",
										"aria-hidden": "true"
									}), t("register_page.terms_reminder")]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "min-h-6 md:hidden",
									children: step === 2 && totalInscrits !== null && totalInscrits > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										"data-testid": "members-count-under-submit",
										className: "md:hidden flex items-center justify-center gap-2 text-sm text-muted-foreground",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "inline-flex items-center justify-center min-w-6 h-6 px-1 rounded-full bg-primary/10 text-primary text-xs font-semibold tabular-nums",
											children: totalInscrits
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("register_page.members_count") })]
									})
								})
							]
						}),
						step !== "confirmation" && !(v2 && step === 1) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-6 text-center text-sm text-muted-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								t("register_page.have_account"),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: `/login${buildRedirectQuery(redirectTarget)}`,
									className: "text-primary font-medium hover:underline",
									children: t("register_page.sign_in")
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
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
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: existingAccountOpen,
				onOpenChange: setExistingAccountOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "sm:max-w-md",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: t("register_page.existing.title") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: t("register_page.existing.body") })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-3 pt-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: () => {
								setExistingAccountOpen(false);
								goToLoginWithEmail();
							},
							children: t("register_page.existing.sign_in")
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							onClick: () => {
								setExistingAccountOpen(false);
								navigate("/forgot-password");
							},
							children: t("register_page.existing.forgot")
						})]
					})]
				})
			})
		]
	});
};
//#endregion
export { Register as default };
