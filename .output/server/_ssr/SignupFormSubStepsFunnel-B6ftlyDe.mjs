import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { n as reportAdminReadError, t as UNAVAILABLE_LABEL } from "./readError-XAr8jo_E.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SignupFormSubStepsFunnel-B6ftlyDe.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Funnel des sous-étapes du formulaire /inscription sur 30j.
* Objectif : localiser précisément le drop entre "rôle choisi" et
* "submit cliqué". Compte les utilisateurs uniques par étape
* (fallback : nb d'events si user_id NULL, visiteurs anonymes).
*/
var STEPS = [
	{
		key: "signup_page_loaded",
		label: "Page chargée"
	},
	{
		key: "signup_role_selected",
		label: "Rôle sélectionné"
	},
	{
		key: "signup_email_entered",
		label: "Email saisi"
	},
	{
		key: "signup_password_entered",
		label: "Mot de passe saisi"
	}
];
var SUBMIT_KEY = "signup_submit_clicked";
function SignupFormSubStepsFunnel({ days = 30 } = {}) {
	const since = (0, import_react.useMemo)(() => (/* @__PURE__ */ new Date(Date.now() - days * 24 * 3600 * 1e3)).toISOString(), [days]);
	const { data: rows = [], isLoading, isError } = useQuery({
		queryKey: ["signup-substeps-funnel", since],
		queryFn: async () => {
			const { data, error } = await supabase.rpc("admin_a10_signup_substeps", { p_since: since });
			if (error) {
				reportAdminReadError("Sous-étapes d'inscription", error);
				throw error;
			}
			return data ?? [];
		},
		staleTime: 3e5
	});
	const stats = (0, import_react.useMemo)(() => STEPS.map((step) => ({
		...step,
		count: Number(rows.find((r) => r.event_type === step.key)?.n ?? 0)
	})), [rows]);
	const max = stats[0]?.count ?? 0;
	const submitClicks = Number(rows.find((r) => r.event_type === SUBMIT_KEY)?.n ?? 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
		className: "text-base",
		children: [
			"Sous-étapes du formulaire d'inscription (",
			days,
			" j)"
		]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-xs text-muted-foreground",
		children: "Visiteurs par étape. La baisse d'une ligne à la suivante montre où le formulaire perd des visiteurs. Un compte Google saute l'email et le mot de passe."
	})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "py-8 flex items-center justify-center text-muted-foreground",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin" })
	}) : isError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "py-6 text-center text-sm text-destructive",
		children: UNAVAILABLE_LABEL
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2",
		children: [
			stats.map((s, i) => {
				const prev = i > 0 ? stats[i - 1].count : null;
				const dropPct = prev && prev > 0 ? Math.round((prev - s.count) / prev * 100) : null;
				const widthPct = max > 0 ? Math.max(4, s.count / max * 100) : 0;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium text-foreground",
							children: s.label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "tabular-nums text-muted-foreground",
							children: [
								s.count.toLocaleString("fr-FR"),
								dropPct !== null && dropPct > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "ml-2 text-destructive",
									children: [
										"-",
										dropPct,
										"%"
									]
								}),
								dropPct !== null && dropPct <= 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ml-2 text-muted-foreground/60",
									children: "·"
								})
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-2 rounded-full bg-muted overflow-hidden",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-full bg-primary transition-all",
							style: { width: `${widthPct}%` }
						})
					})]
				}, s.key);
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "pt-2 text-xs text-muted-foreground",
				"data-testid": "substeps-submit-clicks",
				children: `Clics sur « Envoyer » : ${submitClicks.toLocaleString("fr-FR")}. Ce nombre compte chaque clic, reprises comprises après une case oubliée ou un mot de passe refusé.`
			}),
			stats.every((s) => s.count === 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-xs text-muted-foreground",
				children: "Aucun événement sur cette période."
			})
		]
	}) })] });
}
//#endregion
export { SignupFormSubStepsFunnel, SignupFormSubStepsFunnel as default };
