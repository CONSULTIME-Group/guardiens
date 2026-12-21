import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { n as reportAdminReadError, t as UNAVAILABLE_LABEL } from "./readError-XAr8jo_E.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SignupBrakesCard-o5BEqLX8.js
var import_jsx_runtime = require_jsx_runtime();
var FORM = "/inscription";
var KNOWN = {
	"blocked:terms_not_accepted": {
		title: "Conditions à cocher avant l'envoi",
		detail: "Le formulaire arrête l'envoi et affiche le message sous la case.",
		action: "Voir le formulaire",
		href: FORM
	},
	"blocked:terms_unchecked": {
		title: "Conditions à cocher avant l'envoi",
		detail: "Le formulaire arrête l'envoi et affiche le message sous la case.",
		action: "Voir le formulaire",
		href: FORM
	},
	"failed:weak_password": {
		title: "Mot de passe refusé",
		detail: "Présent dans une liste de mots de passe divulgués. Depuis le 15/11/2026, le formulaire propose un mot de passe.",
		action: "Voir le formulaire",
		href: FORM
	},
	"failed:rate_limited": {
		title: "Second envoi dans la minute",
		detail: "Le premier envoi avait créé le compte. Depuis le 15/11/2026, l'écran de confirmation s'ouvre.",
		action: "Voir le formulaire",
		href: FORM
	},
	"failed:already_registered": {
		title: "Compte déjà existant",
		detail: "La fenêtre de connexion s'ouvre avec l'email saisi.",
		action: "Voir la page de connexion",
		href: "/login"
	},
	"failed:invalid_email": {
		title: "Adresse email invalide",
		detail: "Le format de l'adresse est refusé à l'envoi.",
		action: "Voir le formulaire",
		href: FORM
	},
	"failed:timeout": {
		title: "Délai dépassé à l'envoi",
		detail: "La création du compte a mis plus de 15 secondes.",
		action: "Voir les erreurs",
		href: "/admin/errors"
	}
};
function buildBrakes(input) {
	const merged = /* @__PURE__ */ new Map();
	const add = (key, volume, fallbackTitle) => {
		if (!(volume > 0)) return;
		const known = KNOWN[key] ?? {
			title: fallbackTitle,
			detail: "Motif relevé par le formulaire d'inscription.",
			action: "Voir le formulaire",
			href: FORM
		};
		const id = known.title;
		const cur = merged.get(id);
		if (cur) cur.volume += volume;
		else merged.set(id, {
			key: id,
			volume,
			...known
		});
	};
	for (const b of input.blocked) add(`blocked:${b.reason}`, Number(b.volume), `Blocage du formulaire (${b.reason})`);
	for (const f of input.failed) add(`failed:${f.code}`, Number(f.volume), `Échec à l'envoi (${f.code})`);
	if (input.sitAbandons > 0) merged.set("annonce", {
		key: "annonce",
		volume: input.sitAbandons,
		title: "Création d'annonce quittée à l'étape « L'essentiel »",
		detail: "Sorties sans publication. Le détail par dernier champ touché se lit plus bas.",
		action: "Ouvrir la création d'annonce",
		href: "/sits/create"
	});
	return [...merged.values()].sort((a, b) => b.volume - a.volume);
}
/**
* Lot TRF-5 (15/11/2026, maquette validée) : ce qui freine l'inscription et la
* première annonce, par ordre de volume, chaque ligne menant à l'écran concerné.
* Sources : get_signup_funnel_metrics (blocages et échecs du formulaire) et
* sits_create_abandoned (création d'annonce quittée à l'étape « L'essentiel »).
*/
function SignupBrakesCard({ days }) {
	const { data, isLoading, isError } = useQuery({
		queryKey: ["admin-signup-brakes", days],
		staleTime: 3e5,
		queryFn: async () => {
			const since = (/* @__PURE__ */ new Date(Date.now() - days * 864e5)).toISOString();
			const [metrics, abandons] = await Promise.all([supabase.rpc("get_signup_funnel_metrics", { p_period_days: days }), supabase.from("analytics_events").select("id", {
				count: "exact",
				head: true
			}).eq("event_type", "sits_create_abandoned").gte("created_at", since)]);
			if (metrics.error) {
				reportAdminReadError("Freins de l'inscription", metrics.error);
				throw metrics.error;
			}
			if (abandons.error) reportAdminReadError("Abandons de création d'annonce", abandons.error);
			const m = metrics.data ?? {};
			return {
				blocked: m.blocked_reasons ?? [],
				failed: m.failed_by_code ?? [],
				sitAbandons: abandons.count ?? 0
			};
		}
	});
	const brakes = data ? buildBrakes(data) : [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		"data-testid": "signup-brakes",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
			className: "pb-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Ce qui freine, par ordre de volume"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted-foreground",
				children: [days, " derniers jours. Chaque ligne mène à l'écran concerné."]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "py-8 flex justify-center text-muted-foreground",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin" })
		}) : isError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "py-6 text-center text-sm text-destructive",
			children: UNAVAILABLE_LABEL
		}) : brakes.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "py-4 text-sm text-muted-foreground",
			children: "Aucun frein relevé sur la période."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: brakes.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
			className: "py-3 border-b last:border-b-0 space-y-1",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-baseline justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-semibold",
						children: b.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-semibold tabular-nums",
						children: b.volume.toLocaleString("fr-FR")
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: b.detail
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: b.href,
					target: "_blank",
					rel: "noreferrer",
					className: "inline-flex min-h-11 items-center text-sm text-primary underline underline-offset-2",
					children: b.action
				})
			]
		}, b.key)) }) })]
	});
}
//#endregion
export { SignupBrakesCard, SignupBrakesCard as default };
