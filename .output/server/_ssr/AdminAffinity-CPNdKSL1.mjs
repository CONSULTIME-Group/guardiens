import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as Skeleton } from "./skeleton-DiZLvPFt.mjs";
import { n as reportAdminReadError } from "./readError-XAr8jo_E.mjs";
import { E as reasonLabel, g as adminLabel, m as SURFACE_LABELS } from "./labels-C8lv1-8x.mjs";
import { t as fetchAllRows } from "./fetchAllRows-DXLshja5.mjs";
import { n as ErrorState, t as EmptyState } from "./ui-Cbqex9Ey.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminAffinity-CPNdKSL1.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Carte admin : pilotage du score d'affinité.
*
* Affiche la distribution des impressions (badges affichés vs masqués),
* la médiane des scores, et la répartition par contexte (sit_detail,
* public_profile, search_listing, favorites).
*
* Source : `analytics_events` event_type = 'affinity_badge_seen' sur 30 jours.
*
* Sert à décider :
*  - faut-il abaisser/relever le seuil de 40 % ?
*  - quelles surfaces génèrent le plus de matches ?
*  - le CTA `_missing` est-il vu ?
*/
var SCORE_BUCKETS = [
	{
		label: "40 à 49",
		min: 40,
		max: 49
	},
	{
		label: "50 à 59",
		min: 50,
		max: 59
	},
	{
		label: "60 à 69",
		min: 60,
		max: 69
	},
	{
		label: "70 à 79",
		min: 70,
		max: 79
	},
	{
		label: "80 à 89",
		min: 80,
		max: 89
	},
	{
		label: "90 à 100",
		min: 90,
		max: 100
	}
];
/** Calcul inchangé, extrait pour être testé sur le jeu complet. */
function computeAffinityStats(data) {
	let displayed = 0;
	let hidden = 0;
	let missing = 0;
	const bucketCounts = SCORE_BUCKETS.map((b) => ({
		label: b.label,
		count: 0
	}));
	const ctxMap = /* @__PURE__ */ new Map();
	const reasonMap = /* @__PURE__ */ new Map();
	for (const row of data) {
		const m = row.metadata ?? {};
		const ctx = String(m.context ?? "unknown");
		ctxMap.set(ctx, (ctxMap.get(ctx) ?? 0) + 1);
		if (ctx.endsWith("_missing")) {
			missing++;
			continue;
		}
		if (m.displayed === false) {
			hidden++;
			const reason = String(m.hidden_reason ?? "unknown");
			reasonMap.set(reason, (reasonMap.get(reason) ?? 0) + 1);
			continue;
		}
		displayed++;
		const score = Number(m.score ?? 0);
		for (let i = 0; i < SCORE_BUCKETS.length; i++) {
			const b = SCORE_BUCKETS[i];
			if (score >= b.min && score <= b.max) {
				bucketCounts[i].count++;
				break;
			}
		}
	}
	return {
		total: data.length,
		displayed,
		hidden,
		missing,
		buckets: bucketCounts,
		byContext: Array.from(ctxMap.entries()).map(([context, count]) => ({
			context,
			count
		})).sort((a, b) => b.count - a.count),
		hiddenReasons: Array.from(reasonMap.entries()).map(([reason, count]) => ({
			reason,
			count
		})).sort((a, b) => b.count - a.count)
	};
}
var AffinityPilotCard = () => {
	const [stats, setStats] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [loadError, setLoadError] = (0, import_react.useState)(false);
	const [nonce, setNonce] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		const load = async () => {
			setLoading(true);
			setLoadError(false);
			const since = /* @__PURE__ */ new Date();
			since.setDate(since.getDate() - 30);
			try {
				const { rows, truncated } = await fetchAllRows((from, to) => supabase.from("analytics_events").select("metadata").eq("event_type", "affinity_badge_seen").gte("created_at", since.toISOString()).order("created_at", { ascending: true }).order("id", { ascending: true }).range(from, to));
				setStats({
					...computeAffinityStats(rows),
					partial: truncated
				});
			} catch (e) {
				reportAdminReadError("Affinité : lecture", e);
				setLoadError(true);
				setStats(null);
			}
			setLoading(false);
		};
		load();
	}, [nonce]);
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
		className: "text-base",
		children: "Pilotage du score d'affinité (30 j)"
	}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-32 w-full" }) })] });
	if (loadError) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
		className: "text-base",
		children: "Pilotage du score d'affinité (30 j)"
	}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {
		detail: "Affichages du score d'affinité",
		onRetry: () => setNonce((n) => n + 1)
	}) })] });
	if (!stats || stats.total === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
		className: "text-base",
		children: "Pilotage du score d'affinité (30 j)"
	}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, { children: "Aucune donnée sur les 30 derniers jours." }) })] });
	const maxBucket = Math.max(1, ...stats.buckets.map((b) => b.count));
	const visibilityRate = stats.displayed + stats.hidden > 0 ? Math.round(stats.displayed / (stats.displayed + stats.hidden) * 100) : 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
		className: "text-base",
		children: "Pilotage du score d'affinité (30 j)"
	}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "space-y-6",
		children: [
			stats.partial && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-warning",
				children: "Données partielles : plafond de 50 000 lignes atteint."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 md:grid-cols-4 gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
						label: "Impressions totales",
						value: stats.total
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
						label: "Badges affichés",
						value: stats.displayed,
						hint: `${visibilityRate}% des scores calculés`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
						label: "Scores masqués",
						value: stats.hidden,
						hint: "seuil ou critères"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
						label: "Bouton « compléter »",
						value: stats.missing,
						hint: "profil incomplet"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-medium text-foreground mb-2",
				children: "Distribution des scores affichés"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-1.5",
				children: stats.buckets.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3 text-xs",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "w-14 text-muted-foreground",
							children: b.label
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex-1 h-2 bg-muted rounded-full overflow-hidden",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-full bg-primary",
								style: { width: `${b.count / maxBucket * 100}%` }
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "w-10 text-right tabular-nums",
							children: b.count
						})
					]
				}, b.label))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 md:grid-cols-2 gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-medium text-foreground mb-2",
					children: "Par surface"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-1 text-xs",
					children: stats.byContext.slice(0, 8).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex justify-between text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate",
							children: adminLabel(c.context, SURFACE_LABELS)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "tabular-nums",
							children: c.count
						})]
					}, c.context))
				})] }), stats.hiddenReasons.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-medium text-foreground mb-2",
					children: "Raisons de masquage"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-1 text-xs",
					children: stats.hiddenReasons.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex justify-between text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: labelReason(r.reason) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "tabular-nums",
							children: r.count
						})]
					}, r.reason))
				})] })]
			})
		]
	})] });
};
var Metric = ({ label, value, hint }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "rounded-xl border border-border bg-card p-3",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[11px] text-muted-foreground",
			children: label
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xl font-semibold mt-0.5 tabular-nums",
			children: value.toLocaleString("fr-FR")
		}),
		hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[10px] text-muted-foreground mt-0.5",
			children: hint
		})
	]
});
function labelReason(r) {
	switch (r) {
		case "below_threshold": return "Sous le seuil (40 %)";
		case "too_few_criteria": return "Moins de 3 critères communs";
		case "disqualified": return "Disqualification (allergie, refus)";
		default: return reasonLabel(r);
	}
}
/**
* Page dédiée au pilotage du score d'affinité. Accueille la carte déplacée
* depuis la vue d'ensemble (distribution, visibilité, surfaces, 30 jours).
* Le titre d'onglet est posé par AdminLayout ("Affinité | Admin Guardiens").
*/
var AdminAffinity = () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "space-y-6",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
		title: "Affinité",
		description: "Distribution, visibilité et surfaces du score d'affinité sur 30 jours."
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AffinityPilotCard, {})]
});
//#endregion
export { AdminAffinity as default };
