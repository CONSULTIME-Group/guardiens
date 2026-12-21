import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { r as Navigate } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-uiWJze1z.mjs";
import { t as Switch } from "./switch-JMM3RlDN.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/EmailPreferences-BLpRKgWm.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var RADIUS_OPTIONS = [
	5,
	15,
	30,
	50,
	100
];
var SIT_CHOICES = [
	{
		value: "immediate",
		label: "À chaque nouvelle annonce",
		help: "Un email dès qu'une garde correspond à votre secteur."
	},
	{
		value: "weekly",
		label: "Une fois par semaine",
		help: "Un seul résumé, le mercredi matin."
	},
	{
		value: "none",
		label: "Jamais",
		help: "Vous consultez les annonces quand vous le souhaitez."
	}
];
var MUTUAL_AID_CHOICES = [{
	value: "weekly",
	label: "Une fois par semaine",
	help: "Les coups de main et les questions ouvertes autour de vous, le mercredi matin."
}, {
	value: "none",
	label: "Jamais",
	help: "Aucun email d'entraide."
}];
function ChoiceRow({ choices, value, onChange, name }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "radiogroup",
		"aria-label": name,
		className: "space-y-2",
		children: choices.map((c) => {
			const selected = value === c.value;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				role: "radio",
				"aria-checked": selected,
				onClick: () => onChange(c.value),
				className: `w-full text-left rounded-lg border px-4 py-3 transition ${selected ? "border-primary bg-primary/5" : "border-input bg-background hover:bg-muted"}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block text-sm font-medium text-foreground",
					children: c.label
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block text-xs text-muted-foreground mt-0.5",
					children: c.help
				})]
			}, c.value);
		})
	});
}
var EmailPreferences = () => {
	const { user, loading: authLoading } = useAuth();
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [prefs, setPrefs] = (0, import_react.useState)({
		product_emails: true,
		sit_alert_frequency: "immediate",
		mutual_aid_frequency: "weekly",
		nearby_daily_radius_km: 30
	});
	(0, import_react.useEffect)(() => {
		if (!user) return;
		(async () => {
			const { data } = await supabase.from("email_preferences").select("product_emails, sit_alert_frequency, mutual_aid_frequency, nearby_daily_radius_km").eq("user_id", user.id).maybeSingle();
			if (data) setPrefs({
				product_emails: data.product_emails ?? true,
				sit_alert_frequency: data.sit_alert_frequency ?? "immediate",
				mutual_aid_frequency: data.mutual_aid_frequency ?? "weekly",
				nearby_daily_radius_km: data.nearby_daily_radius_km ?? 30
			});
			setLoading(false);
		})();
	}, [user]);
	if (!authLoading && !user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
		to: "/login",
		replace: true
	});
	const save = async () => {
		setSaving(true);
		const { error } = await supabase.rpc("upsert_my_email_preferences", {
			p_product: prefs.product_emails,
			p_digest: prefs.sit_alert_frequency !== "none" || prefs.mutual_aid_frequency !== "none",
			p_alert: prefs.sit_alert_frequency !== "none",
			p_new_mission_digest: prefs.mutual_aid_frequency !== "none",
			p_nearby_daily_digest: prefs.sit_alert_frequency === "immediate",
			p_nearby_daily_radius_km: prefs.nearby_daily_radius_km,
			p_sit_alert_frequency: prefs.sit_alert_frequency,
			p_mutual_aid_frequency: prefs.mutual_aid_frequency
		});
		const keepsAFamily = prefs.product_emails || prefs.sit_alert_frequency !== "none" || prefs.mutual_aid_frequency !== "none";
		if (!error && keepsAFamily) {
			const { error: liftError } = await supabase.rpc("lift_my_unsubscribe");
			if (liftError) console.warn("[email-preferences] lift_my_unsubscribe", liftError.message);
		}
		setSaving(false);
		if (error) toast.error("Impossible d'enregistrer vos préférences");
		else toast.success("Préférences enregistrées");
	};
	const showRadius = prefs.sit_alert_frequency !== "none" || prefs.mutual_aid_frequency !== "none";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background py-6 md:py-10 px-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Head, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("title", { children: "Préférences email, Guardiens" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
			name: "robots",
			content: "noindex, nofollow"
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-2xl space-y-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-heading text-2xl md:text-3xl mb-2",
				children: "Préférences email"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-muted-foreground",
				children: "Trois réglages, un par type d'email. Chaque flux est indépendant : couper l'un n'éteint jamais les autres. Les emails essentiels (confirmations de garde, identité, sécurité) restent toujours envoyés."
			})] }), loading || authLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex justify-center py-12",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-6 w-6 animate-spin text-muted-foreground" })
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Nouvelles annonces de garde"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Les gardes publiées autour de chez vous." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChoiceRow, {
					name: "Fréquence des nouvelles annonces",
					choices: SIT_CHOICES,
					value: prefs.sit_alert_frequency,
					onChange: (v) => setPrefs((p) => ({
						...p,
						sit_alert_frequency: v
					}))
				}) })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Entraide et questions"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Les coups de main demandés ou proposés près de chez vous, et les questions encore sans réponse retenue. L'entraide reste sans contrepartie financière." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChoiceRow, {
					name: "Fréquence de l'entraide",
					choices: MUTUAL_AID_CHOICES,
					value: prefs.mutual_aid_frequency,
					onChange: (v) => setPrefs((p) => ({
						...p,
						mutual_aid_frequency: v
					}))
				}) })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
					className: "flex flex-row items-start justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
						className: "text-base",
						children: "Conseils et accompagnement"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Conseils pour publier votre annonce, complétion de profil, rappels d'avis." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
						checked: prefs.product_emails,
						onCheckedChange: (v) => setPrefs((p) => ({
							...p,
							product_emails: v
						})),
						"aria-label": "Conseils et accompagnement"
					})]
				}) }),
				showRadius && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Votre rayon"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Nous regardons d'abord dans ce rayon. S'il n'y a presque rien cette semaine, nous élargissons jusqu'à 100 km et nous vous le disons dans l'email. Si rien n'existe, aucun email ne part." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: RADIUS_OPTIONS.map((km) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setPrefs((p) => ({
							...p,
							nearby_daily_radius_km: km
						})),
						className: `px-4 py-2 rounded-md text-sm border transition ${prefs.nearby_daily_radius_km === km ? "bg-primary text-primary-foreground border-primary" : "bg-background text-foreground border-input hover:bg-muted"}`,
						children: [km, " km"]
					}, km))
				}) })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex justify-end",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: save,
						disabled: saving,
						className: "h-11 md:h-auto",
						children: [saving && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 mr-2 animate-spin" }), "Enregistrer mes préférences"]
					})
				})
			] })]
		})]
	});
};
//#endregion
export { EmailPreferences as default };
