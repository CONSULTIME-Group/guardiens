import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { i as LoadingState, n as ErrorState } from "./ui-Cbqex9Ey.mjs";
import { n as useDashboardTrends } from "./useDashboardData-CuGXJXe2.mjs";
import { A as Tooltip, O as Cell, d as Bar, k as ResponsiveContainer } from "../_libs/recharts~AdminTraffic-BQljQp_F~AdminAnalytics-C2kIDWw6~TrendsPanel-CUSBIfN-~AdminNurt~fx2of9uq+[...].mjs";
import { i as CartesianGrid, n as YAxis, r as XAxis, t as BarChart } from "../_libs/recharts2.mjs";
import { n as Line, t as LineChart } from "../_libs/recharts3.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/TrendsPanel-CUSBIfN-.js
var import_jsx_runtime = require_jsx_runtime();
var CHART_COLORS = [
	"hsl(var(--primary))",
	"hsl(var(--primary) / 0.8)",
	"hsl(var(--primary) / 0.6)",
	"hsl(var(--primary) / 0.4)",
	"hsl(var(--primary) / 0.25)"
];
var DashboardCharts = ({ weeklySignups, deptData }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "grid grid-cols-1 lg:grid-cols-2 gap-6",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
		className: "text-base",
		children: "Inscriptions par semaine"
	}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-4 mb-3 text-xs text-muted-foreground",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "flex items-center gap-1.5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-3 h-3 rounded-full bg-primary" }), "Gardiens"]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "flex items-center gap-1.5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-3 h-3 rounded-full bg-warning" }), "Propriétaires"]
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "h-56",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
			width: "100%",
			height: "100%",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(LineChart, {
				data: weeklySignups,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
						strokeDasharray: "3 3",
						className: "stroke-border"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
						dataKey: "week",
						tick: { fontSize: 11 },
						className: "text-muted-foreground"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
						allowDecimals: false,
						tick: { fontSize: 11 }
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
						contentStyle: {
							backgroundColor: "hsl(var(--card))",
							border: "1px solid hsl(var(--border))",
							borderRadius: "8px",
							fontSize: "13px"
						},
						labelFormatter: (l) => `Semaine du ${l}`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
						type: "monotone",
						dataKey: "sitters",
						name: "Gardiens",
						stroke: "hsl(var(--primary))",
						strokeWidth: 2.5,
						dot: {
							fill: "hsl(var(--primary))",
							r: 3
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
						type: "monotone",
						dataKey: "owners",
						name: "Propriétaires",
						stroke: "hsl(var(--warning))",
						strokeWidth: 2.5,
						dot: {
							fill: "hsl(var(--warning))",
							r: 3
						}
					})
				]
			})
		})
	})] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
		className: "text-base",
		children: "Répartition par département (top 10)"
	}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "h-56",
		children: deptData.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex items-center justify-center h-full text-muted-foreground text-sm",
			children: "Aucune donnée disponible."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
			width: "100%",
			height: "100%",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BarChart, {
				data: deptData,
				layout: "vertical",
				margin: { left: 8 },
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
						strokeDasharray: "3 3",
						className: "stroke-border",
						horizontal: false
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
						type: "number",
						allowDecimals: false,
						tick: { fontSize: 11 }
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
						dataKey: "dept",
						type: "category",
						tick: { fontSize: 11 },
						width: 140
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
						contentStyle: {
							backgroundColor: "hsl(var(--card))",
							border: "1px solid hsl(var(--border))",
							borderRadius: "8px",
							fontSize: "13px"
						},
						formatter: (v) => [`${v} utilisateurs`, "Inscrits"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
						dataKey: "count",
						radius: [
							0,
							4,
							4,
							0
						],
						children: deptData.map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cell, { fill: CHART_COLORS[i % CHART_COLORS.length] }, i))
					})
				]
			})
		})
	}) })] })]
});
/**
* Lot A13 : chargé par import différé à l'ouverture de la section Tendances,
* pour que la bibliothèque de graphiques et la lecture complète des profils
* restent hors du premier chargement.
*/
var TrendsPanel = () => {
	const trends = useDashboardTrends(true);
	if (trends.loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoadingState, { label: "Chargement des tendances…" });
	if (trends.error) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, { detail: trends.error });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [trends.partial && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-xs text-warning mb-2",
		children: "Données partielles : plafond de 50 000 lignes atteint."
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardCharts, {
		weeklySignups: trends.weeklySignups,
		deptData: trends.deptData
	})] });
};
//#endregion
export { TrendsPanel as default };
