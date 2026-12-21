import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { o as useNavigate$1 } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { n as useToast } from "./use-toast-KrvZ-dr_.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/DuplicateAccountGuard-C05vryjf.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Détecte le cas "Sign in with Google" où Google a créé un nouveau compte
* (variante d'email Gmail avec/sans points, ou googlemail.com) alors que
* l'utilisateur a déjà un compte canonique Guardiens.
*
* Stratégie en 2 niveaux :
*  1. Compte STRICTEMENT VIDE → suppression automatique + redirect /login.
*  2. Compte avec données (cas rare) → dialog : « me reconnecter » ou « continuer ».
*
* Garde-fous :
*  - Vérif côté serveur via `is_account_empty` (impossible à forger).
*  - Suppression via edge function authentifiée (service_role).
*/
var DuplicateAccountGuard = () => {
	const { user, logout } = useAuth();
	const navigate = useNavigate$1();
	const { toast } = useToast();
	const checked = (0, import_react.useRef)(false);
	const [canonicalEmail, setCanonicalEmail] = (0, import_react.useState)(null);
	const [autoCleaning, setAutoCleaning] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (checked.current) return;
		if (!user?.id || !user.email) return;
		const localPart = user.email.split("@")[0]?.toLowerCase() ?? "";
		const domain = user.email.split("@")[1]?.toLowerCase() ?? "";
		const isGmail = domain === "gmail.com" || domain === "googlemail.com";
		const looksFresh = !user.firstName && !user.onboardingMinimalCompleted && !user.onboardingCompleted;
		if (!isGmail || !looksFresh || !localPart) return;
		checked.current = true;
		(async () => {
			try {
				const { data: dup, error: dupErr } = await supabase.rpc("find_duplicate_gmail_account", { _user_id: user.id });
				if (dupErr) return;
				const canonical = (Array.isArray(dup) ? dup[0] : dup)?.canonical_email;
				if (!canonical) return;
				const { data: emptyData } = await supabase.rpc("is_account_empty", { _user_id: user.id });
				if (emptyData === true) {
					setAutoCleaning(true);
					const { data: result, error: fnErr } = await supabase.functions.invoke("delete-empty-duplicate-account", { body: {} });
					if (fnErr || result?.error) {
						setAutoCleaning(false);
						setCanonicalEmail(canonical);
						return;
					}
					toast({
						title: "Doublon Google détecté et supprimé",
						description: `Google a créé un nouveau compte avec une variante de votre email (points ou googlemail.com). Ce compte vide vient d'être supprimé automatiquement. Reconnectez-vous avec votre adresse d'origine : ${canonical}`,
						duration: 9e3
					});
					await logout();
					navigate(`/login?email=${encodeURIComponent(canonical)}`, {
						replace: true,
						state: {
							prefilledEmail: canonical,
							reason: "duplicate-cleaned"
						}
					});
					return;
				}
				setCanonicalEmail(canonical);
			} catch {}
		})();
	}, [
		user?.id,
		user?.email,
		user?.firstName,
		user?.onboardingMinimalCompleted,
		user?.onboardingCompleted,
		logout,
		navigate,
		toast
	]);
	const handleSwitch = async () => {
		const target = canonicalEmail ? `/login?email=${encodeURIComponent(canonicalEmail)}` : "/login";
		setCanonicalEmail(null);
		await logout();
		navigate(target, { replace: true });
	};
	if (autoCleaning) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-[60] flex items-center justify-center bg-background/90 backdrop-blur-sm px-6",
		role: "status",
		"aria-live": "polite",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "text-center space-y-3 max-w-md",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-heading text-lg",
					children: "Doublon Google détecté"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Google a créé un nouveau compte avec une variante de votre email (points ou googlemail.com). Comme ce compte est vide, nous le supprimons automatiquement et vous renvoyons vers votre compte d'origine."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "Nettoyage en cours…"
				})
			]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
		open: !!canonicalEmail,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Compte existant détecté" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, { children: [
			"Vous possédez déjà un compte Guardiens avec l'adresse",
			" ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: canonicalEmail }),
			". Google a créé une variante de cet email (avec ou sans points), ce qui crée un nouveau compte. Pour retrouver vos données, reconnectez-vous avec votre compte d'origine."
		] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
			onClick: () => setCanonicalEmail(null),
			children: "Continuer quand même"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
			onClick: handleSwitch,
			children: "Me reconnecter avec mon compte"
		})] })] })
	});
};
//#endregion
export { DuplicateAccountGuard as default };
