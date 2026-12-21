import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { i as rememberReviewNote, l as withReviewNote, r as noteFromQuery } from "./reviewEligibility-BSSEjFZb.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/EmailDeepLink-CkT0iAVa.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Destination interne seulement, jamais un autre domaine. */
function safeDeepLinkPath(p) {
	return typeof p === "string" && p.startsWith("/") && !p.startsWith("//") ? p : "/messages";
}
function deepLinkOutcome(data) {
	const d = data ?? {};
	const next = safeDeepLinkPath(d.next);
	if (d.ok === true && d.sameAccount === true) return {
		kind: "same_account",
		next
	};
	if (d.ok === true && typeof d.url === "string" && d.url.length > 0) return {
		kind: "session",
		url: d.url,
		next
	};
	if (d.ok === false && d.reason === "other_account") return {
		kind: "other_account",
		next
	};
	return {
		kind: "login",
		next
	};
}
/**
* Page d'atterrissage des liens profonds deposes dans les emails declenches
* par un message ou une candidature. Elle consomme le jeton en POST (aucune
* consommation au prechargement d'un client mail), puis :
* - meme compte deja connecte : depose la personne dans le fil concerne ;
* - aucun compte connecte, email immediat de moins de 2 heures : ouvre la
*   session et depose la personne dans le fil (lot Y1, P4-06) ;
* - relance, lien plus ancien, jeton deja utilise : connexion, puis retour
*   sur le bon fil ;
* - autre compte connecte : la session en place est gardee, la personne
*   choisit de changer de compte.
*/
function EmailDeepLink() {
	const [searchParams] = useSearchParams();
	const navigate = useNavigate$1();
	const { logout } = useAuth();
	const [failed, setFailed] = (0, import_react.useState)(false);
	const [otherAccountNext, setOtherAccountNext] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		const token = searchParams.get("t") ?? "";
		const note = noteFromQuery(searchParams.get("note"));
		const run = async () => {
			if (!token) {
				navigate("/login?redirect=%2Fmessages", { replace: true });
				return;
			}
			try {
				const { data, error } = await supabase.functions.invoke("email-deep-link", { body: { token } });
				if (cancelled) return;
				const raw = deepLinkOutcome(error ? null : data);
				if (note && "next" in raw && typeof raw.next === "string" && raw.next.startsWith("/review/")) rememberReviewNote(note);
				const outcome = "next" in raw && typeof raw.next === "string" ? {
					...raw,
					next: withReviewNote(raw.next, note)
				} : raw;
				if (outcome.kind === "session") {
					window.location.replace(outcome.url);
					return;
				}
				if (outcome.kind === "same_account") {
					navigate(outcome.next, { replace: true });
					return;
				}
				if (outcome.kind === "other_account") {
					setOtherAccountNext(outcome.next);
					return;
				}
				navigate(`/login?redirect=${encodeURIComponent(outcome.next)}`, { replace: true });
			} catch {
				if (cancelled) return;
				setFailed(true);
				navigate("/login?redirect=%2Fmessages", { replace: true });
			}
		};
		run();
		return () => {
			cancelled = true;
		};
	}, [searchParams, navigate]);
	if (otherAccountNext) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
		title: "Accès à votre conversation",
		description: "Ouverture de votre conversation Guardiens.",
		noindex: true
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "flex min-h-[60vh] min-w-0 flex-1 items-center justify-center px-6",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center space-y-4",
			"data-testid": "deep-link-other-account",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-heading text-xl font-semibold",
					children: "Ce lien est réservé à un autre compte"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-muted-foreground",
					children: "Vous êtes connecté avec un autre compte sur cet appareil. Pour ouvrir ce message, connectez-vous avec le compte qui a reçu l'email."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col sm:flex-row gap-2 justify-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: async () => {
							await logout();
							navigate(`/login?redirect=${encodeURIComponent(otherAccountNext)}`, { replace: true });
						},
						children: "Changer de compte"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/dashboard",
							children: "Rester sur mon compte"
						})
					})]
				})
			]
		})
	})] });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
		title: "Accès à votre conversation",
		description: "Ouverture de votre conversation Guardiens.",
		noindex: true
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "flex min-h-[60vh] min-w-0 flex-1 items-center justify-center px-6",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-center text-muted-foreground",
			children: failed ? "Nous vous redirigeons vers la page de connexion." : "Ouverture de votre conversation, un instant."
		})
	})] });
}
//#endregion
export { EmailDeepLink as default };
