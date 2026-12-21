import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { r as isInAppBrowser } from "./inAppBrowser-Cw2NEM2K.mjs";
import { o as withSignupSrcParam } from "./signupSource-BOTczUEI.mjs";
import { t as Check } from "../_libs/lucide-react31.mjs";
import { t as Copy } from "../_libs/lucide-react50.mjs";
import { t as ExternalLink } from "../_libs/lucide-react61.mjs";
import { t as X } from "../_libs/lucide-react167.mjs";
import { t as createLovableAuth } from "../_libs/lovable.dev__cloud-auth-js.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/InAppBrowserBanner-DkPXrjb6.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var lovableAuth = createLovableAuth();
var lovable = { auth: { signInWithOAuth: async (provider, opts) => {
	const result = await lovableAuth.signInWithOAuth(provider, {
		redirect_uri: opts?.redirect_uri,
		extraParams: { ...opts?.extraParams }
	});
	if (result.redirected) return result;
	if (result.error) return result;
	try {
		await supabase.auth.setSession(result.tokens);
	} catch (e) {
		return { error: e instanceof Error ? e : new Error(String(e)) };
	}
	return result;
} } };
/**
* Bandeau affiché aux visiteurs arrivant depuis un WebView in-app
* (Facebook, Instagram, TikTok…). Les WebViews cassent souvent :
*  - l'autofill / gestionnaire de mots de passe
*  - la confirmation email (le clic sur le lien ouvre l'app mail externe
*    et la session de signup est perdue)
*  - le sign-in Google OAuth (bloqué par les politiques Google)
*
* On propose donc de copier l'URL et d'ouvrir dans Chrome / Safari.
*/
var InAppBrowserBanner = (0, import_react.forwardRef)(({ url, className = "" }, ref) => {
	const inApp = (0, import_react.useMemo)(() => isInAppBrowser(), []);
	const [dismissed, setDismissed] = (0, import_react.useState)(false);
	const [copied, setCopied] = (0, import_react.useState)(false);
	if (!inApp || dismissed) return null;
	const targetUrl = url ?? (typeof window !== "undefined" ? withSignupSrcParam(window.location.href) : "https://guardiens.fr");
	const handleCopy = async () => {
		try {
			if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(targetUrl);
			else {
				const ta = document.createElement("textarea");
				ta.value = targetUrl;
				ta.style.position = "fixed";
				ta.style.opacity = "0";
				document.body.appendChild(ta);
				ta.select();
				document.execCommand("copy");
				document.body.removeChild(ta);
			}
			setCopied(true);
			setTimeout(() => setCopied(false), 2500);
		} catch {}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref,
		role: "alert",
		className: `relative rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-amber-900 shadow-sm ${className}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			onClick: () => setDismissed(true),
			"aria-label": "Fermer",
			className: "absolute right-2 top-2 rounded p-1 text-amber-700 hover:bg-amber-100",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-start gap-3 pr-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "mt-0.5 h-5 w-5 flex-shrink-0 text-amber-700" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2 text-sm leading-relaxed",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold",
						children: "Pour finaliser votre inscription, ouvrez cette page dans votre navigateur."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-amber-900/80 text-xs",
						children: "Vous êtes dans le navigateur intégré de Facebook ou Instagram. La confirmation email et l'enregistrement du mot de passe peuvent ne pas fonctionner ici."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2 pt-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: handleCopy,
							className: "inline-flex items-center gap-1.5 rounded-md bg-amber-900 px-3 py-1.5 text-xs font-medium text-amber-50 hover:bg-amber-800 transition-colors",
							children: copied ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5" }), " Lien copié"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-3.5 w-3.5" }), " Copier le lien"] })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "inline-flex items-center text-xs text-amber-900/70",
							children: "puis collez-le dans Chrome ou Safari"
						})]
					})
				]
			})]
		})]
	});
});
InAppBrowserBanner.displayName = "InAppBrowserBanner";
//#endregion
export { lovable as n, InAppBrowserBanner as t };
