import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as Skeleton } from "./skeleton-DiZLvPFt.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AcquisitionPilotCard-DJ3m265k.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var AcquisitionPilotCard = () => {
	const [stats, setStats] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		let mounted = true;
		(async () => {
			try {
				const since24h = (/* @__PURE__ */ new Date(Date.now() - 864e5)).toISOString();
				const since7d = (/* @__PURE__ */ new Date(Date.now() - 6048e5)).toISOString();
				const [city, dept, breed, art, idx24, idx7, journeys, sent24, exit24] = await Promise.all([
					supabase.from("seo_city_pages").select("*", {
						count: "exact",
						head: true
					}),
					supabase.from("seo_department_pages").select("*", {
						count: "exact",
						head: true
					}),
					supabase.from("breed_profiles").select("*", {
						count: "exact",
						head: true
					}),
					supabase.from("articles").select("*", {
						count: "exact",
						head: true
					}).eq("published", true),
					supabase.from("indexnow_submissions").select("*", {
						count: "exact",
						head: true
					}).gte("submitted_at", since24h),
					supabase.from("indexnow_submissions").select("*", {
						count: "exact",
						head: true
					}).gte("submitted_at", since7d),
					supabase.from("user_journeys").select("*", {
						count: "exact",
						head: true
					}).eq("status", "active"),
					supabase.from("journey_step_log").select("*", {
						count: "exact",
						head: true
					}).eq("sent", true).gte("created_at", since24h),
					supabase.from("journey_step_log").select("*", {
						count: "exact",
						head: true
					}).eq("reason", "exit_condition_met").gte("created_at", since24h)
				]);
				if (!mounted) return;
				setStats({
					cityPages: city.count ?? 0,
					departmentPages: dept.count ?? 0,
					breedProfiles: breed.count ?? 0,
					articles: art.count ?? 0,
					indexnow24h: idx24.count ?? 0,
					indexnow7d: idx7.count ?? 0,
					activeJourneys: journeys.count ?? 0,
					journeySent24h: sent24.count ?? 0,
					journeyExited24h: exit24.count ?? 0
				});
			} finally {
				if (mounted) setLoading(false);
			}
		})();
		return () => {
			mounted = false;
		};
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
		className: "flex flex-row items-center justify-between gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Pilotage acquisition" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground mt-1",
			children: "SEO programmatique, soumissions automatiques et cycles de vie email."
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				variant: "outline",
				size: "sm",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/admin/traffic?tab=acquisition",
					children: "SEO"
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				variant: "outline",
				size: "sm",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/admin/nurturing",
					children: "Cycles de vie"
				})
			})]
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: loading || !stats ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3",
		children: Array.from({ length: 9 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-20 rounded-lg" }, i))
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
				label: "Pages villes SEO",
				value: stats.cityPages,
				hint: "en ligne"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
				label: "Pages dépt.",
				value: stats.departmentPages,
				hint: "en ligne"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
				label: "Fiches race",
				value: stats.breedProfiles,
				hint: "en ligne"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
				label: "Articles publiés",
				value: stats.articles
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
				label: "Soumissions IndexNow 24h",
				value: stats.indexnow24h,
				hint: `${stats.indexnow7d} sur 7 j.`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
				label: "Parcours actifs",
				value: stats.activeJourneys,
				hint: "cycles de vie"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
				label: "Emails envoyés 24h",
				value: stats.journeySent24h,
				hint: "séquences auto"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
				label: "Sorties objectif 24h",
				value: stats.journeyExited24h,
				hint: "objectif atteint"
			})
		]
	}) })] });
};
var Stat = ({ label, value, hint }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "rounded-lg border bg-card p-3",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground leading-tight",
			children: label
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-2xl font-semibold mt-1",
			children: value.toLocaleString("fr-FR")
		}),
		hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[11px] text-muted-foreground mt-1",
			children: hint
		})
	]
});
//#endregion
export { AcquisitionPilotCard };
