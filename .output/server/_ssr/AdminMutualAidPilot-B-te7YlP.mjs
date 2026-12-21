import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { t as CircleX } from "../_libs/lucide-react43.mjs";
import { t as Download } from "../_libs/lucide-react57.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as RefreshCw } from "../_libs/lucide-react126.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { n as reportAdminReadError, t as UNAVAILABLE_LABEL } from "./readError-XAr8jo_E.mjs";
import { a as CLOSE_REASON_LABELS, g as adminLabel } from "./labels-C8lv1-8x.mjs";
import { t as fetchAllRows } from "./fetchAllRows-DXLshja5.mjs";
import { n as ErrorState, r as KpiTile } from "./ui-Cbqex9Ey.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-C6V9g5Np.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { t as ConfirmDialog } from "./ConfirmDialog-Bw1PazPn.mjs";
import { a as missionCategoryLabel } from "./missionCategories-CoPyOVKo.mjs";
import { t as formatOpenRate } from "./openRate-BA571dUz.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminMutualAidPilot-B-te7YlP.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var RANGE_LABEL = {
	"7d": "7 derniers jours",
	"30d": "30 derniers jours",
	"90d": "90 derniers jours"
};
var pct = (num, den) => den > 0 ? `${(num / den * 100).toFixed(1)}%` : "·";
/** Lot A10 : raisons de clôture réellement automatiques. */
var AUTO_CLOSE_REASONS = ["expired", "auto_completed_after_date"];
var EMAIL_TEMPLATES = [
	{
		key: "mission-daily-digest",
		label: "Résumé quotidien entraide"
	},
	{
		key: "mutual-aid-weekly-digest",
		label: "Résumé hebdomadaire entraide"
	},
	{
		key: "mission-nudge-feedback",
		label: "Nudge feedback (J+2)"
	},
	{
		key: "mission-nudge-no-response",
		label: "Nudge sans réponse (J+7)"
	},
	{
		key: "mission-help-needed",
		label: "Demande d'aide près de chez vous"
	},
	{
		key: "entraide-ligne-relance",
		label: "Ligne d'entraide, relance"
	},
	{
		key: "entraide-ligne-helps-with",
		label: "Ligne d'entraide, ce que vous proposez"
	},
	{
		key: "discover-mutual-aid",
		label: "Découverte de l'entraide"
	}
];
var rangeToStart = (r) => {
	const d = /* @__PURE__ */ new Date();
	const days = r === "7d" ? 7 : r === "30d" ? 30 : 90;
	d.setDate(d.getDate() - days);
	return d;
};
var csvEscape = (v) => {
	const s = v == null ? "" : String(v);
	if (/[",\n;]/.test(s)) return `"${s.replace(/"/g, "\"\"")}"`;
	return s;
};
var downloadCsv = (filename, rows) => {
	const csv = rows.map((r) => r.map(csvEscape).join(",")).join("\n");
	const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = filename;
	document.body.appendChild(a);
	a.click();
	document.body.removeChild(a);
	URL.revokeObjectURL(url);
};
var MutualAidDashboardTab = () => {
	const [range, setRange] = (0, import_react.useState)("30d");
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [kpis, setKpis] = (0, import_react.useState)({
		newMissions: 0,
		responses: 0,
		feedbacks: 0,
		thanks: 0
	});
	const [funnel, setFunnel] = (0, import_react.useState)(null);
	const [emailStats, setEmailStats] = (0, import_react.useState)([]);
	const [dormant, setDormant] = (0, import_react.useState)([]);
	const [loadError, setLoadError] = (0, import_react.useState)(false);
	const [funnelError, setFunnelError] = (0, import_react.useState)(false);
	const [autoClosed, setAutoClosed] = (0, import_react.useState)([]);
	const [closingId, setClosingId] = (0, import_react.useState)(null);
	const seenRef = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (seenRef.current) return;
		seenRef.current = true;
		try {
			trackEvent("admin_mutual_aid_dashboard_seen", {});
		} catch {}
	}, []);
	const load = (0, import_react.useCallback)(async () => {
		setLoading(true);
		setLoadError(false);
		try {
			const start = rangeToStart(range).toISOString();
			const startOfMonth = /* @__PURE__ */ new Date();
			startOfMonth.setDate(1);
			startOfMonth.setHours(0, 0, 0, 0);
			const dormantThreshold = /* @__PURE__ */ new Date();
			dormantThreshold.setDate(dormantThreshold.getDate() - 30);
			const all = (build) => fetchAllRows(build).then((r) => ({
				data: r.rows,
				error: null
			}));
			const projetIds = ((await all((f, t) => supabase.from("small_missions").select("id").eq("category", "projet").order("id").range(f, t))).data || []).map((r) => r.id);
			const [{ count: newMissions, error: newMissionsError }, responsesRes, feedbacksRes, thanksRes, logsRes, dormantRes, autoRes] = await Promise.all([
				supabase.from("small_missions").select("id", {
					count: "exact",
					head: true
				}).gte("created_at", start).neq("category", "projet"),
				all((f, t) => supabase.from("small_mission_responses").select("id, mission_id").gte("created_at", start).order("id").range(f, t)),
				all((f, t) => supabase.from("mission_feedbacks").select("id, mission_id").gte("created_at", start).order("id").range(f, t)),
				all((f, t) => supabase.from("small_mission_response_thanks").select("response_id").gte("created_at", start).order("response_id").range(f, t)),
				all((f, t) => supabase.from("email_send_log").select("id,template_name,status,message_id,delivered_at,open_count,click_count,created_at").in("template_name", EMAIL_TEMPLATES.map((t) => t.key)).gte("created_at", start).order("id").range(f, t)),
				all((f, t) => supabase.from("small_missions").select("id,title,city,created_at,user_id,category").eq("status", "open").neq("category", "projet").lte("created_at", dormantThreshold.toISOString()).order("created_at", { ascending: true }).order("id").range(f, t)),
				all((f, t) => supabase.from("small_missions").select("id,title,city,closed_at,close_reason,category").not("closed_at", "is", null).in("close_reason", AUTO_CLOSE_REASONS).neq("category", "projet").gte("closed_at", startOfMonth.toISOString()).order("closed_at", { ascending: false }).order("id").range(f, t))
			]);
			if (newMissionsError) throw newMissionsError;
			const projetIdSet = new Set(projetIds);
			const responseRows = (responsesRes.data || []).filter((r) => !projetIdSet.has(r.mission_id));
			const feedbackRows = (feedbacksRes.data || []).filter((r) => !projetIdSet.has(r.mission_id));
			let projetResponseIds = /* @__PURE__ */ new Set();
			if (projetIds.length > 0) {
				const { data: projetResponses } = await all((f, t) => supabase.from("small_mission_responses").select("id").in("mission_id", projetIds).order("id").range(f, t));
				projetResponseIds = new Set((projetResponses || []).map((r) => r.id));
			}
			const thanksRows = (thanksRes.data || []).filter((r) => !projetResponseIds.has(r.response_id));
			const responses = responseRows.length;
			const feedbacks = feedbackRows.length;
			const thanks = thanksRows.length;
			setKpis({
				newMissions: newMissions ?? 0,
				responses: responses ?? 0,
				feedbacks: feedbacks ?? 0,
				thanks: thanks ?? 0
			});
			const byTemplate = /* @__PURE__ */ new Map();
			for (const t of EMAIL_TEMPLATES) byTemplate.set(t.key, /* @__PURE__ */ new Map());
			(logsRes.data || []).forEach((r) => {
				const bucket = byTemplate.get(r.template_name);
				if (!bucket) return;
				const k = r.message_id || `no-${r.created_at}`;
				const prev = bucket.get(k);
				if (!prev || new Date(r.created_at) > new Date(prev.created_at)) bucket.set(k, r);
			});
			const stats = EMAIL_TEMPLATES.map((t) => {
				const bucket = byTemplate.get(t.key);
				const dedup = Array.from(bucket.values()).filter((r) => r.status === "sent" || r.delivered_at);
				const sent = dedup.length;
				const delivered = dedup.filter((r) => !!r.delivered_at).length;
				const opened = dedup.reduce((n, r) => n + ((r.open_count ?? 0) > 0 ? 1 : 0), 0);
				const clicked = dedup.reduce((n, r) => n + ((r.click_count ?? 0) > 0 ? 1 : 0), 0);
				return {
					key: t.key,
					label: t.label,
					sent,
					delivered,
					opened,
					clicked
				};
			});
			setEmailStats(stats);
			setDormant(dormantRes.data || []);
			setAutoClosed(autoRes.data || []);
			try {
				const periodDays = range === "7d" ? 7 : range === "30d" ? 30 : 90;
				const { data: funnelData, error: funnelErr } = await supabase.rpc("get_mutual_aid_funnel_metrics", { p_period_days: periodDays });
				if (!funnelErr && funnelData) {
					setFunnel(funnelData);
					setFunnelError(false);
				} else if (funnelErr) {
					reportAdminReadError("Pilotage entraide : tunnel", funnelErr);
					setFunnelError(true);
					setFunnel(null);
				}
			} catch (e) {
				reportAdminReadError("Pilotage entraide : tunnel", e);
				setFunnelError(true);
				setFunnel(null);
			}
		} catch (e) {
			setLoadError(true);
			reportAdminReadError("Pilotage entraide", e);
		}
		setLoading(false);
	}, [range]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	const closeManually = async (id) => {
		setClosingId(id);
		const { error } = await supabase.from("small_missions").update({
			status: "completed",
			closed_at: (/* @__PURE__ */ new Date()).toISOString(),
			close_reason: "manual_admin"
		}).eq("id", id);
		setClosingId(null);
		if (error) {
			toast.error(`Fermeture impossible : ${error.message}`);
			return;
		}
		const { data: { user } } = await supabase.auth.getUser();
		if (user) {
			const { error: logErr } = await supabase.from("admin_action_logs").insert({
				admin_id: user.id,
				action: "small_mission_close_manual",
				target_type: "small_mission",
				target_id: id
			});
			if (logErr) console.error("admin_action_logs close", logErr);
		}
		toast.success("Mission fermée manuellement.");
		setDormant((prev) => prev.filter((m) => m.id !== id));
	};
	const exportDormantCsv = () => {
		const rows = [[
			"id",
			"title",
			"city",
			"category",
			"created_at",
			"user_id"
		], ...dormant.map((m) => [
			m.id,
			m.title,
			m.city || "",
			m.category,
			m.created_at,
			m.user_id
		])];
		downloadCsv(`entraide-missions-dormantes-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.csv`, rows);
	};
	const exportAutoClosedCsv = () => {
		const rows = [[
			"id",
			"title",
			"city",
			"category",
			"closed_at",
			"close_reason"
		], ...autoClosed.map((m) => [
			m.id,
			m.title,
			m.city || "",
			m.category,
			m.closed_at,
			m.close_reason || ""
		])];
		downloadCsv(`entraide-cloturees-auto-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.csv`, rows);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "pt-6 space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-3 flex-wrap",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-heading text-lg font-semibold",
						children: "Pilotage entraide"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Cycle de vie des missions, engagement des emails et missions dormantes."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: range,
							onValueChange: (v) => setRange(v),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
								className: "h-9 w-[180px] text-xs",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: [
								"7d",
								"30d",
								"90d"
							].map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: r,
								className: "text-xs",
								children: RANGE_LABEL[r]
							}, r)) })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							onClick: () => void load(),
							disabled: loading,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `h-3.5 w-3.5 ${loading ? "animate-spin" : ""}` })
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 md:grid-cols-4 gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiCard, {
							label: "Nouvelles missions",
							value: loadError ? UNAVAILABLE_LABEL : kpis.newMissions
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiCard, {
							label: "Réponses",
							value: loadError ? UNAVAILABLE_LABEL : kpis.responses
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiCard, {
							label: "Retours",
							value: loadError ? UNAVAILABLE_LABEL : kpis.feedbacks
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiCard, {
							label: "Remerciements",
							value: loadError ? UNAVAILABLE_LABEL : kpis.thanks
						})
					]
				})]
			}) }),
			(funnelError || loadError) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {
				detail: "Tunnel de l'entraide",
				onRetry: () => void load()
			}),
			funnel && !loadError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "pt-6 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "font-heading text-base font-semibold",
						children: ["Tunnel de conversion, ", RANGE_LABEL[range].toLowerCase()]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Parcours d'une mission publiée jusqu'au retour laissé. Les pourcentages sont calculés sur l'étape immédiatement précédente."
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 md:grid-cols-5 gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FunnelStep, {
								label: "Publiées",
								value: funnel.missions.published,
								rate: null,
								first: true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FunnelStep, {
								label: "Avec une réponse",
								value: funnel.missions.with_response,
								rate: funnel.missions.rate_response
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FunnelStep, {
								label: "Personne retenue",
								value: funnel.missions.with_accepted,
								rate: funnel.missions.rate_accepted
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FunnelStep, {
								label: "Terminées",
								value: funnel.missions.completed,
								rate: funnel.missions.rate_completed
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FunnelStep, {
								label: "Retour laissé",
								value: funnel.missions.with_feedback,
								rate: funnel.missions.rate_feedback
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-border",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricPill, {
								label: "Bout en bout",
								value: funnel.missions.rate_end_to_end != null ? `${funnel.missions.rate_end_to_end}%` : "·",
								hint: "Publication vers retour laissé"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricPill, {
								label: "Temps médian vers 1re réponse",
								value: formatMedianDuration(funnel.missions.median_seconds_to_first_response),
								hint: "Sur les missions ayant reçu au moins une réponse"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricPill, {
								label: "Questions avec réponse",
								value: funnel.questions.rate_answered != null ? `${funnel.questions.rate_answered}%` : "·",
								hint: `${funnel.questions.with_answer} sur ${funnel.questions.posted} posée${funnel.questions.posted > 1 ? "s" : ""}`
							})
						]
					})
				]
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "pt-6 space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-heading text-base font-semibold",
					children: "Engagement par email"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Modèle" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-right",
						children: "Envoyés"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-right",
						children: "Ouverts"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-right",
						children: "Taux ouverture"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-right",
						children: "Cliqués"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-right",
						children: "Taux clic"
					})
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableBody, { children: [loadError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 6,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {
						detail: "Engagement par email",
						onRetry: () => void load()
					})
				}) }), !loadError && emailStats.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "font-medium",
						children: s.label
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-right tabular-nums",
						children: s.sent
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-right tabular-nums",
						children: s.opened
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-right tabular-nums",
						children: formatOpenRate(s.opened, s.delivered)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-right tabular-nums",
						children: s.clicked
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-right tabular-nums",
						children: pct(s.clicked, s.sent)
					})
				] }, s.key))] })] })]
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "pt-6 space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-2 flex-wrap",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-heading text-base font-semibold",
						children: "Missions dormantes"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Missions ouvertes depuis 30 jours ou plus."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						variant: "outline",
						onClick: exportDormantCsv,
						disabled: dormant.length === 0,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-3.5 w-3.5 mr-1" }), " Exporter CSV"]
					})]
				}), loadError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {
					detail: "Missions dormantes",
					onRetry: () => void load()
				}) : dormant.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground py-6 text-center",
					children: "Aucune mission dormante. Bien joué."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Titre" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Ville" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Catégorie" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Créée le" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-right",
						children: "Action"
					})
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: dormant.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "font-medium max-w-[24rem]",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "line-clamp-1",
							children: m.title
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: m.city || "·" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: missionCategoryLabel(m.category) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: format(new Date(m.created_at), "d MMM yyyy", { locale: fr }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-right",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
							title: "Fermer cette demande ?",
							description: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								"« ",
								m.title,
								" » passe au statut terminée. La fermeture est définitive et tracée dans le journal d'audit."
							] }),
							confirmLabel: "Fermer la demande",
							destructive: true,
							onConfirm: () => closeManually(m.id),
							trigger: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "ghost",
								disabled: closingId === m.id,
								children: closingId === m.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-3.5 w-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-3.5 w-3.5 mr-1" }), " Fermer"] })
							})
						})
					})
				] }, m.id)) })] })]
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "pt-6 space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-2 flex-wrap",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-heading text-base font-semibold",
						children: "Clôtures automatiques du mois"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Missions fermées automatiquement depuis le 1er du mois."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						variant: "outline",
						onClick: exportAutoClosedCsv,
						disabled: autoClosed.length === 0,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-3.5 w-3.5 mr-1" }), " Exporter CSV"]
					})]
				}), loadError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {
					detail: "Clôtures automatiques",
					onRetry: () => void load()
				}) : autoClosed.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground py-6 text-center",
					children: "Aucune clôture automatique enregistrée ce mois."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Titre" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Ville" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Catégorie" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Fermée le" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Raison" })
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: autoClosed.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "font-medium max-w-[24rem]",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "line-clamp-1",
							children: m.title
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: m.city || "·" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: missionCategoryLabel(m.category) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: format(new Date(m.closed_at), "d MMM yyyy", { locale: fr }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs",
						title: m.close_reason ?? void 0,
						children: adminLabel(m.close_reason, CLOSE_REASON_LABELS)
					}) })
				] }, m.id)) })] })]
			}) })
		]
	});
};
var KpiCard = ({ label, value }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
	label,
	value
});
var FunnelStep = ({ label, value, rate, first = false }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "rounded-xl border border-border bg-card px-3 py-3",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[10px] uppercase tracking-wide text-muted-foreground font-semibold",
			children: label
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-xl font-bold tabular-nums text-foreground",
			children: value
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[11px] text-muted-foreground tabular-nums",
			children: rate != null ? `${rate}% de l'étape précédente` : first ? "point de départ" : "étape précédente à 0"
		})
	]
});
var MetricPill = ({ label, value, hint }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "rounded-xl bg-muted/40 px-3 py-3",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[10px] uppercase tracking-wide text-muted-foreground font-semibold",
			children: label
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-lg font-bold tabular-nums text-foreground",
			children: value
		}),
		hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[11px] text-muted-foreground",
			children: hint
		})
	]
});
var formatMedianDuration = (seconds) => {
	if (seconds == null) return "·";
	if (seconds < 3600) return `${Math.round(seconds / 60)} min`;
	if (seconds < 86400) return `${(seconds / 3600).toFixed(1)} h`;
	return `${(seconds / 86400).toFixed(1)} j`;
};
/**
* Lot A11 : « Pilotage entraide » a sa propre route, sortie de la page
* Emails transactionnels. L'ancien lien ?tab=mutual-aid y redirige.
*/
var AdminMutualAidPilot = () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "space-y-6",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
		title: "Pilotage entraide",
		description: "Tunnel de conversion, missions dormantes et clôtures automatiques de l'entraide."
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MutualAidDashboardTab, {})]
});
//#endregion
export { AdminMutualAidPilot as default };
