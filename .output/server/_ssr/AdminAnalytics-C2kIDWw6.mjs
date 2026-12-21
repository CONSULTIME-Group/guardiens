import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as CircleAlert } from "../_libs/lucide-react36.mjs";
import { t as Facebook } from "../_libs/lucide-react64.mjs";
import { t as Funnel } from "../_libs/lucide-react69.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as Meh } from "../_libs/lucide-react110.mjs";
import { t as MessageSquare } from "../_libs/lucide-react113.mjs";
import { n as MousePointerClick, t as TrendingDown } from "../_libs/lucide-react119.mjs";
import { t as ThumbsUp } from "../_libs/lucide-react151.mjs";
import { t as TrendingUp } from "../_libs/lucide-react155.mjs";
import { t as Users } from "../_libs/lucide-react161.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { t as startOfDay } from "../_libs/date-fns8.mjs";
import { t as subDays } from "../_libs/date-fns29.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as fetchAllRows } from "./fetchAllRows-DXLshja5.mjs";
import { i as TabsTrigger, r as TabsList, t as Tabs } from "./tabs-Bj_w_qst.mjs";
import { o as cleanLandingPath } from "./channelLeads-CGJ1DjMk.mjs";
import { n as funnelPhrase, t as TabSynthesis } from "./trafficSynthesis-DhqgqgsJ.mjs";
import { t as NOT_DELETED_FILTER } from "./useDashboardData-CuGXJXe2.mjs";
import { t as ProfileCompletionCohortsCard } from "./ProfileCompletionCohortsCard-y8Cs5Az7.mjs";
import { n as measureBreakNotice } from "./measureBreak-Dr0jsXK4.mjs";
import { l as distinctCohortPeople, n as ONBOARDING_DEFINITION, p as rateOf, r as ONBOARDING_END_EVENT_TYPES, u as isOnboardingEndEvent } from "./trueCounts-CWmJCYZU.mjs";
import { A as Tooltip, d as Bar, k as ResponsiveContainer } from "../_libs/recharts~AdminTraffic-BQljQp_F~AdminAnalytics-C2kIDWw6~TrendsPanel-CUSBIfN-~AdminNurt~fx2of9uq+[...].mjs";
import { i as CartesianGrid, n as YAxis, r as XAxis, t as BarChart } from "../_libs/recharts2.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminAnalytics-C2kIDWw6.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot ADM17 (lot B H1, lot B F1) : une fenêtre pour tous les chiffres de
* Trafic. « 7 jours » = les 168 dernières heures, comme l'entonnoir
* d'inscription (get_signup_funnel_metrics), Utilisateurs et la vue
* d'ensemble ; la période comparée est celle qui la précède, de même durée.
*/
function trafficWindow(days, now = /* @__PURE__ */ new Date()) {
	const ms = days * 24 * 60 * 60 * 1e3;
	const until = now;
	const since = new Date(now.getTime() - ms);
	return {
		since,
		until,
		sincePrev: new Date(since.getTime() - ms)
	};
}
var FacebookReferralCard = ({ rangeDays }) => {
	const [rows, setRows] = (0, import_react.useState)(null);
	const [landingCount, setLandingCount] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		setLoading(true);
		(async () => {
			const since = startOfDay(subDays(/* @__PURE__ */ new Date(), rangeDays - 1)).toISOString();
			const countRes = await supabase.from("analytics_events").select("id", {
				count: "exact",
				head: true
			}).eq("event_type", "fb_referral_landing").gte("created_at", since);
			if (!cancelled) setLandingCount(countRes.error ? null : countRes.count ?? 0);
			const { data, error } = await supabase.from("analytics_events").select("event_type, metadata, source, created_at").in("event_type", [
				"fb_referral_landing",
				"fb_referral_feedback",
				"fb_referral_dismissed"
			]).gte("created_at", since).order("created_at", { ascending: false }).limit(1e3);
			if (cancelled) return;
			if (!error && data) setRows(data);
			setLoading(false);
		})();
		return () => {
			cancelled = true;
		};
	}, [rangeDays]);
	const stats = (0, import_react.useMemo)(() => {
		if (!rows) return null;
		const landings = rows.filter((r) => r.event_type === "fb_referral_landing");
		const feedbacks = rows.filter((r) => r.event_type === "fb_referral_feedback");
		const dismissed = rows.filter((r) => r.event_type === "fb_referral_dismissed");
		const reactions = {
			useful: 0,
			meh: 0,
			comment: 0
		};
		const comments = [];
		for (const f of feedbacks) {
			const r = f.metadata?.reaction;
			if (r === "useful" || r === "meh" || r === "comment") reactions[r]++;
			if (r === "comment" && f.metadata?.comment) comments.push({
				text: f.metadata.comment,
				at: f.created_at
			});
		}
		const landingPaths = {};
		for (const l of landings) {
			const p = cleanLandingPath(l.metadata?.landing_path || l.source || "(?)");
			landingPaths[p] = (landingPaths[p] || 0) + 1;
		}
		const topPaths = Object.entries(landingPaths).sort((a, b) => b[1] - a[1]).slice(0, 5);
		const landingTotal = landingCount ?? landings.length;
		const responseRate = landingTotal ? Math.round(feedbacks.length / landingTotal * 100) : 0;
		return {
			landings: landingTotal,
			feedbacks: feedbacks.length,
			dismissed: dismissed.length,
			reactions,
			comments,
			topPaths,
			responseRate
		};
	}, [rows, landingCount]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
		className: "flex items-center gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Facebook, { className: "h-5 w-5 text-primary" }), "Trafic Facebook (commentaires)"]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "text-xs text-muted-foreground",
		children: [
			"Arrivées par les liens des commentaires Facebook, ",
			rangeDays === 1 ? "24 dernières heures" : `${rangeDays} derniers jours`,
			". Chaque page ouverte avec un lien Facebook compte : une même visite peut en compter plusieurs. Les visites comptées une fois se lisent dans l'onglet Leads."
		]
	})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: loading || !stats ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex justify-center py-10",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin text-muted-foreground" })
	}) : stats.landings === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "text-sm text-muted-foreground py-6 text-center",
		children: [
			"Aucune visite identifiée depuis Facebook sur cette période.",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "text-xs",
				children: [
					"Astuce : ajoutez ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
						className: "bg-muted px-1 rounded",
						children: "?utm_source=facebook&utm_medium=comment"
					}),
					" à vos liens."
				]
			})
		]
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 md:grid-cols-4 gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Pages ouvertes depuis Facebook",
						value: stats.landings
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Retours",
						value: stats.feedbacks,
						hint: `${stats.responseRate}% de réponse`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Fermés",
						value: stats.dismissed
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Commentaires",
						value: stats.comments.length
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs uppercase tracking-wide text-muted-foreground mb-2",
				children: "Réactions"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-3 gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReactionTile, {
						icon: ThumbsUp,
						label: "Utile",
						value: stats.reactions.useful,
						tone: "text-success"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReactionTile, {
						icon: Meh,
						label: "Bof",
						value: stats.reactions.meh,
						tone: "text-warning"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReactionTile, {
						icon: MessageSquare,
						label: "Commenté",
						value: stats.reactions.comment,
						tone: "text-primary"
					})
				]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs uppercase tracking-wide text-muted-foreground mb-2",
				children: "Pages d'arrivée"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-1",
				children: stats.topPaths.map(([path, n]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-center justify-between text-sm border-b border-border/50 py-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-mono text-xs truncate",
						children: path
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "tabular-nums text-muted-foreground",
						children: n
					})]
				}, path))
			})] }),
			stats.comments.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs uppercase tracking-wide text-muted-foreground mb-2",
				children: "Commentaires reçus"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-2",
				children: stats.comments.slice(0, 8).map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "bg-muted/40 rounded-md p-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-foreground",
						children: c.text
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-muted-foreground mt-1",
						children: format(new Date(c.at), "d MMM yyyy 'à' HH:mm", { locale: fr })
					})]
				}, i))
			})] })
		]
	}) })] });
};
var Kpi = ({ label, value, hint }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "bg-muted/40 rounded-lg p-3 border border-border",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[11px] uppercase tracking-wide text-muted-foreground",
			children: label
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-2xl font-bold tabular-nums text-foreground mt-0.5",
			children: value
		}),
		hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[11px] text-muted-foreground mt-0.5",
			children: hint
		})
	]
});
var ReactionTile = ({ icon: Icon, label, value, tone }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "border border-border rounded-lg p-3 flex flex-col items-center gap-1",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: `h-5 w-5 ${tone}` }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-xs text-muted-foreground",
			children: label
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-lg font-bold tabular-nums text-foreground",
			children: value
		})
	]
});
var FUNNEL_STEPS = [
	{
		key: "signup_started",
		label: "1. Inscription démarrée"
	},
	{
		key: "signup_role_selected",
		label: "2. Rôle choisi"
	},
	{
		key: "signup_form_submitted",
		label: "3. Formulaire envoyé"
	},
	{
		key: "signup_email_confirmed",
		label: "4. Email confirmé"
	},
	{
		key: "onboarding_started",
		label: "5. Onboarding ouvert"
	},
	{
		key: "onboarding_completed",
		label: "6. Onboarding terminé"
	},
	{
		key: "first_action",
		label: "7. 1ère action"
	}
];
var ROLE_AGNOSTIC_EVENTS = /* @__PURE__ */ new Set([
	"page_view",
	"signup_started",
	"signup_email_confirmed",
	"fb_referral_landing",
	"fb_referral_feedback",
	"fb_referral_dismissed"
]);
/**
* Lot ADM17 (lot B H3) : le tableau par rôle ne montre que les étapes qui
* portent le rôle (metadata.role) ; les autres valaient toujours 0.
*/
var ROLE_TABLE_STEPS = FUNNEL_STEPS.filter((s) => !ROLE_AGNOSTIC_EVENTS.has(s.key) && s.key !== "first_action");
var AdminAnalytics = ({ days, periodPhrase, hideActivation = false } = {}) => {
	const [ownRange, setRange] = (0, import_react.useState)(7);
	const range = days ?? ownRange;
	const [roleFilter, setRoleFilter] = (0, import_react.useState)("all");
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [daily, setDaily] = (0, import_react.useState)([]);
	const [funnelCounts, setFunnelCounts] = (0, import_react.useState)({});
	const [installCounts, setInstallCounts] = (0, import_react.useState)({});
	const [previousFunnel, setPreviousFunnel] = (0, import_react.useState)({});
	const [pageViews, setPageViews] = (0, import_react.useState)(0);
	const [previousPageViews, setPreviousPageViews] = (0, import_react.useState)(0);
	const [topPages, setTopPages] = (0, import_react.useState)([]);
	const [stepDropoffByRole, setStepDropoffByRole] = (0, import_react.useState)({});
	const [trackingHealth, setTrackingHealth] = (0, import_react.useState)({
		lastEvent: null,
		eventsCount24h: 0
	});
	const [totalInscrits, setTotalInscrits] = (0, import_react.useState)(0);
	const [onboardedPeople, setOnboardedPeople] = (0, import_react.useState)(0);
	const [error, setError] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		const load = async () => {
			setLoading(true);
			setError(null);
			const now = /* @__PURE__ */ new Date();
			const { since, until, sincePrev } = trafficWindow(range, now);
			const rpcRole = roleFilter === "all" ? null : roleFilter;
			try {
				const profilesQuery = fetchAllRows((from, to) => supabase.from("profiles").select("id, created_at, role").or(NOT_DELETED_FILTER).gte("created_at", since.toISOString()).lt("created_at", until.toISOString()).order("id").range(from, to)).then((r) => ({
					data: r.rows,
					error: null
				})).catch((e) => ({
					data: null,
					error: e
				}));
				const onboardingQuery = fetchAllRows((from, to) => supabase.from("analytics_events").select("id, user_id, event_type, metadata").in("event_type", [...ONBOARDING_END_EVENT_TYPES]).gte("created_at", since.toISOString()).lt("created_at", until.toISOString()).order("id").range(from, to)).then((r) => ({
					data: r.rows,
					error: null
				})).catch((e) => ({
					data: null,
					error: e
				}));
				const countsRolePromise = supabase.rpc("admin_analytics_event_counts", {
					_since: since.toISOString(),
					_until: until.toISOString(),
					_role: rpcRole
				});
				const countsAllPromise = supabase.rpc("admin_analytics_event_counts", {
					_since: since.toISOString(),
					_until: until.toISOString(),
					_role: null
				});
				const prevCountsPromise = supabase.rpc("admin_analytics_event_counts", {
					_since: sincePrev.toISOString(),
					_until: since.toISOString(),
					_role: rpcRole
				});
				const prevCountsAllPromise = supabase.rpc("admin_analytics_event_counts", {
					_since: sincePrev.toISOString(),
					_until: since.toISOString(),
					_role: null
				});
				const dailyPromise = supabase.rpc("admin_analytics_daily_events", {
					_since: since.toISOString(),
					_until: until.toISOString(),
					_role: rpcRole
				});
				const topPromise = supabase.rpc("admin_analytics_top_sources", {
					_since: since.toISOString(),
					_until: until.toISOString(),
					_role: null,
					_limit: 15
				});
				const breakdownPromise = supabase.rpc("admin_analytics_role_breakdown", {
					_since: since.toISOString(),
					_until: until.toISOString()
				});
				const lastEvPromise = supabase.from("analytics_events").select("created_at").order("created_at", { ascending: false }).limit(1);
				const last24h = subDays(now, 1);
				const count24hPromise = supabase.from("analytics_events").select("*", {
					count: "exact",
					head: true
				}).gte("created_at", last24h.toISOString());
				const [{ data: profilesData, error: profilesErr }, { data: countsRole, error: countsRoleErr }, { data: countsAll, error: countsAllErr }, { data: prevCounts, error: prevCountsErr }, { data: prevCountsAll, error: prevCountsAllErr }, { data: dailyData, error: dailyErr }, { data: topData, error: topErr }, { data: breakdownData, error: breakdownErr }, { data: lastEv }, { count: count24h }, { data: onboardingData, error: onboardingErr }] = await Promise.all([
					profilesQuery,
					countsRolePromise,
					countsAllPromise,
					prevCountsPromise,
					prevCountsAllPromise,
					dailyPromise,
					topPromise,
					breakdownPromise,
					lastEvPromise,
					count24hPromise,
					onboardingQuery
				]);
				const firstErr = profilesErr || countsRoleErr || countsAllErr || prevCountsErr || prevCountsAllErr || dailyErr || topErr || breakdownErr || onboardingErr;
				if (firstErr) throw new Error(firstErr.message);
				setTrackingHealth({
					lastEvent: lastEv?.[0]?.created_at ? new Date(lastEv[0].created_at) : null,
					eventsCount24h: count24h ?? 0
				});
				const filteredProfiles = (profilesData || []).filter((p) => roleFilter === "all" ? true : p.role === roleFilter);
				setTotalInscrits(filteredProfiles.length);
				setOnboardedPeople(distinctCohortPeople(filteredProfiles.map((p) => p.id), (onboardingData || []).filter(isOnboardingEndEvent).map((e) => e.user_id)));
				const roleMap = /* @__PURE__ */ new Map();
				(countsRole || []).forEach((r) => roleMap.set(r.event_type, Number(r.cnt)));
				const allMap = /* @__PURE__ */ new Map();
				(countsAll || []).forEach((r) => allMap.set(r.event_type, Number(r.cnt)));
				setInstallCounts(Object.fromEntries([...allMap].filter(([key]) => key.startsWith("pwa_"))));
				const prevRoleMap = /* @__PURE__ */ new Map();
				(prevCounts || []).forEach((r) => prevRoleMap.set(r.event_type, Number(r.cnt)));
				const prevAllMap = /* @__PURE__ */ new Map();
				(prevCountsAll || []).forEach((r) => prevAllMap.set(r.event_type, Number(r.cnt)));
				const counts = {};
				const prevC = {};
				FUNNEL_STEPS.forEach((s) => {
					const useAll = ROLE_AGNOSTIC_EVENTS.has(s.key);
					counts[s.key] = (useAll ? allMap : roleMap).get(s.key) || 0;
					prevC[s.key] = (useAll ? prevAllMap : prevRoleMap).get(s.key) || 0;
				});
				setFunnelCounts(counts);
				setPreviousFunnel(prevC);
				setPageViews(allMap.get("page_view") || 0);
				setPreviousPageViews(prevAllMap.get("page_view") || 0);
				const dayMap = /* @__PURE__ */ new Map();
				for (let i = 0; i <= range; i++) {
					const d = format(subDays(now, i), "yyyy-MM-dd");
					dayMap.set(d, {
						jour: d,
						inscrits: 0,
						page_views: 0,
						signup_started: 0,
						signup_completed: 0
					});
				}
				(dailyData || []).forEach((r) => {
					const k = r.jour;
					const row = dayMap.get(k);
					if (!row) return;
					row.page_views = Number(r.page_views) || 0;
					row.signup_started = Number(r.signup_started) || 0;
					row.signup_completed = Number(r.signup_completed) || 0;
				});
				filteredProfiles.forEach((p) => {
					const k = format(new Date(p.created_at), "yyyy-MM-dd");
					const row = dayMap.get(k);
					if (row) row.inscrits++;
				});
				setDaily(Array.from(dayMap.values()).sort((a, b) => a.jour.localeCompare(b.jour)));
				setTopPages((topData || []).map((r) => ({
					path: r.path,
					views: Number(r.views)
				})));
				const byRole = {
					owner: {},
					sitter: {},
					both: {}
				};
				[
					"owner",
					"sitter",
					"both"
				].forEach((r) => FUNNEL_STEPS.forEach((s) => {
					byRole[r][s.key] = 0;
				}));
				(breakdownData || []).forEach((r) => {
					if (!byRole[r.role]) return;
					if (byRole[r.role][r.event_type] !== void 0) byRole[r.role][r.event_type] = Number(r.cnt);
				});
				setStepDropoffByRole(byRole);
			} catch (e) {
				setError(e?.message || "Erreur de chargement");
			} finally {
				setLoading(false);
			}
		};
		load();
	}, [range, roleFilter]);
	const trackingOK = trackingHealth.lastEvent && Date.now() - trackingHealth.lastEvent.getTime() < 36e5;
	const kpis = (0, import_react.useMemo)(() => {
		const started = funnelCounts.signup_started || 0;
		const formSubmitted = funnelCounts.signup_form_submitted || 0;
		const realSignups = totalInscrits;
		const onboardingCompleted = funnelCounts.onboarding_completed || 0;
		const firstAction = funnelCounts.first_action || 0;
		const clamp = (v) => Math.min(100, Math.max(0, v));
		return {
			signupConversionRate: started > 0 ? clamp(Math.round(realSignups / started * 100)) : 0,
			formSubmissionRate: started > 0 ? clamp(Math.round(formSubmitted / started * 100)) : 0,
			activationRate: rateOf(onboardedPeople, realSignups),
			deepActivationRate: onboardingCompleted > 0 ? clamp(Math.round(firstAction / onboardingCompleted * 100)) : 0,
			globalConversion: started > 0 ? clamp(Math.round(firstAction / started * 100)) : 0
		};
	}, [
		funnelCounts,
		totalInscrits,
		onboardedPeople
	]);
	(0, import_react.useMemo)(() => {
		const colors = [
			"hsl(var(--muted-foreground))",
			"hsl(var(--primary) / 0.5)",
			"hsl(var(--primary) / 0.65)",
			"hsl(var(--primary) / 0.8)",
			"hsl(var(--primary) / 0.85)",
			"hsl(var(--primary) / 0.9)",
			"hsl(var(--primary))"
		];
		return [
			{
				etape: "1. Inscription démarrée",
				count: funnelCounts.signup_started || 0,
				color: colors[0]
			},
			{
				etape: "2. Rôle choisi",
				count: funnelCounts.signup_role_selected || 0,
				color: colors[1]
			},
			{
				etape: "3. Formulaire envoyé",
				count: funnelCounts.signup_form_submitted || 0,
				color: colors[2]
			},
			{
				etape: "4. Compte créé (réel)",
				count: totalInscrits,
				color: colors[3]
			},
			{
				etape: "5. Onboarding ouvert",
				count: funnelCounts.onboarding_started || 0,
				color: colors[4]
			},
			{
				etape: "6. Onboarding terminé",
				count: funnelCounts.onboarding_completed || 0,
				color: colors[5]
			},
			{
				etape: "7. 1ère action",
				count: funnelCounts.first_action || 0,
				color: colors[6]
			}
		];
	}, [funnelCounts, totalInscrits]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between flex-wrap gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-heading text-xl font-semibold text-foreground",
					children: "Activation interne"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Entonnoir d'activation, conversions et inscriptions"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 flex-wrap",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tabs, {
						value: roleFilter,
						onValueChange: (v) => setRoleFilter(v),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
								value: "all",
								children: "Tous"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
								value: "owner",
								children: "Propriétaires"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
								value: "sitter",
								children: "Gardiens"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
								value: "both",
								children: "Les deux"
							})
						] })
					}), days === void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tabs, {
						value: String(range),
						onValueChange: (v) => setRange(Number(v)),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
								value: "1",
								children: "24h"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
								value: "7",
								children: "7 jours"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
								value: "30",
								children: "30 jours"
							})
						] })
					})]
				})]
			}),
			(() => {
				const notice = measureBreakNotice(trafficWindow(range, /* @__PURE__ */ new Date()).sincePrev);
				return notice ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "rounded-lg border border-warning/40 bg-warning/10 px-3 py-2 text-xs text-foreground",
					"data-testid": "measure-break-notice",
					children: notice
				}) : null;
			})(),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				className: "border-destructive bg-destructive/5",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "flex items-start gap-3 p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-5 w-5 text-destructive shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium text-destructive",
							children: "Chargement impossible"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted-foreground mt-0.5",
							children: error
						})]
					})]
				})
			}),
			!trackingOK && !error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				className: "border-destructive bg-destructive/5",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "flex items-start gap-3 p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-5 w-5 text-destructive shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium text-destructive",
							children: "Mesure inactive"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted-foreground mt-0.5",
							children: trackingHealth.lastEvent ? `Dernier événement reçu il y a ${formatRelative(trackingHealth.lastEvent)}.` : "Les événements apparaîtront ici."
						})]
					})]
				})
			}),
			loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex justify-center py-20",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-8 w-8 animate-spin text-muted-foreground" })
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				periodPhrase && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabSynthesis, {
					testid: "funnel-synthesis",
					phrase: funnelPhrase(funnelCounts.signup_started || 0, totalInscrits, funnelCounts.first_action || 0, periodPhrase),
					kpis: [
						{
							label: "Démarrées",
							value: String(funnelCounts.signup_started || 0),
							hint: "inscriptions"
						},
						{
							label: "Comptes créés",
							value: String(totalInscrits),
							hint: `${kpis.signupConversionRate} % des démarrées`
						},
						{
							label: "Première action",
							value: String(funnelCounts.first_action || 0),
							hint: `${kpis.globalConversion} % des démarrées`
						}
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 md:grid-cols-4 gap-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
							label: "Inscrits (réels)",
							value: totalInscrits,
							delta: null,
							icon: Users,
							hint: range === 1 ? "Comptes non supprimés, 24 dernières heures" : `Comptes non supprimés, ${Math.ceil(range)} derniers jours${Number.isInteger(range) ? " glissants" : ", depuis le début du suivi"}`
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
							label: "Pages vues",
							value: pageViews,
							delta: delta(pageViews, previousPageViews),
							icon: MousePointerClick
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
							label: "Inscriptions démarrées",
							value: funnelCounts.signup_started || 0,
							delta: delta(funnelCounts.signup_started, previousFunnel.signup_started),
							icon: TrendingUp
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
							label: "Conversion globale",
							value: `${kpis.globalConversion}%`,
							delta: null,
							icon: TrendingUp,
							hint: `${funnelCounts.first_action || 0} ont fait une 1ère action`
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
					className: "text-base flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Funnel, { className: "h-4 w-4" }), " Taux de conversion par étape"]
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 md:grid-cols-4 gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConversionTile, {
							label: "Démarré → Formulaire",
							value: kpis.formSubmissionRate,
							hint: `${funnelCounts.signup_form_submitted || 0} / ${funnelCounts.signup_started || 0}`
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConversionTile, {
							label: "Démarré → Compte créé",
							value: kpis.signupConversionRate,
							hint: `${totalInscrits} / ${funnelCounts.signup_started || 0} (vrais inscrits)`
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConversionTile, {
							label: "Compte créé → Onboarding terminé",
							value: kpis.activationRate,
							hint: `${onboardedPeople} / ${totalInscrits} personnes`,
							definition: ONBOARDING_DEFINITION
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConversionTile, {
							label: "Onboarding → 1ère action",
							value: kpis.deepActivationRate,
							hint: `${funnelCounts.first_action || 0} membres / ${funnelCounts.onboarding_completed || 0} onboardings terminés (événements, anciens comptes compris)`
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground mt-3",
					children: "Source de vérité pour « Compte créé » : les profils. Les événements « Formulaire d'inscription envoyé » et « Email d'inscription confirmé » sont indicatifs (sous-comptés sur les inscriptions via Google et les anciens comptes)."
				})] })] }),
				!hideActivation && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileCompletionCohortsCard, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "Les blocages, les échecs et les sous-étapes du formulaire d'inscription se lisent plus bas, sous « Formulaire d'inscription »."
				}),
				roleFilter === "all" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Comparaison Propriétaires vs Gardiens vs Les deux"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-b border-border",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "text-left py-2 font-medium text-muted-foreground",
									children: "Étape"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "text-right py-2 font-medium text-muted-foreground",
									children: "Propriétaires"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "text-right py-2 font-medium text-muted-foreground",
									children: "Gardiens"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "text-right py-2 font-medium text-muted-foreground",
									children: "Les deux"
								})
							]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: ROLE_TABLE_STEPS.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-b border-border last:border-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2 text-foreground",
									children: s.label
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "text-right py-2 tabular-nums",
									children: stepDropoffByRole.owner?.[s.key] || 0
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "text-right py-2 tabular-nums",
									children: stepDropoffByRole.sitter?.[s.key] || 0
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "text-right py-2 tabular-nums",
									children: stepDropoffByRole.both?.[s.key] || 0
								})
							]
						}, s.key)) })]
					})
				}) })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Inscriptions par jour"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-[280px]",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
						width: "100%",
						height: "100%",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BarChart, {
							data: daily,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
									strokeDasharray: "3 3",
									className: "stroke-border"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
									dataKey: "jour",
									tickFormatter: (v) => format(new Date(v), "dd/MM"),
									className: "text-xs"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, { className: "text-xs" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
									labelFormatter: (v) => {
										if (typeof v !== "string" && typeof v !== "number") return "";
										const date = new Date(v);
										return Number.isNaN(date.getTime()) ? "" : format(date, "dd MMMM yyyy", { locale: fr });
									},
									contentStyle: {
										background: "hsl(var(--card))",
										border: "1px solid hsl(var(--border))",
										borderRadius: 8
									}
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
									dataKey: "inscrits",
									fill: "hsl(var(--primary))",
									radius: [
										4,
										4,
										0,
										0
									]
								})
							]
						})
					})
				}) })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Pages les plus vues"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-muted-foreground mt-1",
					children: [
						"Chemins normalisés (UUID/slug regroupés sous ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
							className: "text-foreground/70",
							children: ":id"
						}),
						" / ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
							className: "text-foreground/70",
							children: ":slug"
						}),
						")"
					]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: topPages.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground text-center py-8",
					children: "Aucune vue enregistrée sur la période."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					style: { height: Math.max(240, topPages.length * 32) },
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
						width: "100%",
						height: "100%",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BarChart, {
							data: topPages,
							layout: "vertical",
							margin: {
								top: 4,
								right: 24,
								left: 8,
								bottom: 4
							},
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
									strokeDasharray: "3 3",
									className: "stroke-border",
									horizontal: false
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
									type: "number",
									className: "text-xs",
									allowDecimals: false
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
									type: "category",
									dataKey: "path",
									width: 220,
									tick: { fontSize: 11 },
									interval: 0
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
									cursor: { fill: "hsl(var(--muted) / 0.5)" },
									contentStyle: {
										background: "hsl(var(--card))",
										border: "1px solid hsl(var(--border))",
										borderRadius: 8,
										fontSize: 12
									},
									formatter: (value) => [`${value} vues`, "Pages vues"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
									dataKey: "views",
									fill: "hsl(var(--primary))",
									radius: [
										0,
										4,
										4,
										0
									]
								})
							]
						})
					})
				}) })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FacebookReferralCard, { rangeDays: Math.ceil(range) }),
				!hideActivation && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Installation de Guardiens" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Période sélectionnée, tous rôles. Événements observés depuis la mise en place du suivi, historique antérieur inconnu."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
							className: "grid grid-cols-2 md:grid-cols-4 gap-4",
							children: [
								["pwa_install_suggestion_shown", "Propositions d'installation"],
								["pwa_install_guide_viewed", "Consultations du guide"],
								["pwa_installed", "Installations confirmées par le navigateur"],
								["pwa_app_open", "Ouvertures en mode app"]
							].map(([event, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "text-sm text-muted-foreground",
								children: label
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
								className: "text-2xl font-semibold",
								children: installCounts[event] ?? 0
							})] }, event))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Les confirmations dépendent du navigateur : les installations manuelles sur iPhone s'ajoutent à part. Les ouvertures sont comptées une fois par session et par compte connecté, en sessions plutôt qu'en utilisateurs uniques. Un clic ou « Je l'ai déjà installée » compte comme une déclaration, la confirmation vient du navigateur."
						})
					]
				})] })
			] })
		]
	});
};
var StatCard = ({ label, value, delta, icon: Icon, hint }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
	className: "p-4",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-start justify-between mb-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-xs text-muted-foreground uppercase tracking-wide",
				children: label
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-4 w-4 text-muted-foreground" })]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "text-2xl font-bold text-foreground tabular-nums",
			children: value
		}),
		delta !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `flex items-center gap-1 text-xs mt-1 ${delta > 0 ? "text-success" : delta < 0 ? "text-destructive" : "text-muted-foreground"}`,
			children: [delta > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "h-3 w-3" }) : delta < 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingDown, { className: "h-3 w-3" }) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
				delta > 0 ? "+" : "",
				delta,
				"% vs période préc."
			] })]
		}),
		hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground mt-1",
			children: hint
		})
	]
}) });
var ConversionTile = ({ label, value, hint, definition }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bg-muted/40 rounded-lg p-3 border border-border",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground leading-tight mb-2",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: `text-2xl font-bold tabular-nums ${value >= 50 ? "text-success" : value >= 25 ? "text-warning" : "text-destructive"}`,
				children: [value, "%"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[10px] text-muted-foreground mt-1 tabular-nums",
				children: hint
			}),
			definition && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[10px] text-muted-foreground mt-1 leading-snug",
				children: definition
			})
		]
	});
};
var delta = (current, previous) => {
	if (current === void 0 || previous === void 0 || previous === 0) return null;
	return Math.round((current - previous) / previous * 100);
};
var formatRelative = (date) => {
	const ms = Date.now() - date.getTime();
	const min = Math.floor(ms / 6e4);
	if (min < 60) return `${min} min`;
	const h = Math.floor(min / 60);
	if (h < 24) return `${h} h`;
	return `${Math.floor(h / 24)} j`;
};
//#endregion
export { ConversionTile, AdminAnalytics as default };
