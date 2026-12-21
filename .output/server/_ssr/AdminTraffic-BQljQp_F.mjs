import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams } from "./router-compat-DEGK96FF.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as lazyWithRetry } from "./lazyWithRetry-B5uZHtWX.mjs";
import { t as Eye } from "../_libs/lucide-react63.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { n as MousePointerClick } from "../_libs/lucide-react119.mjs";
import { t as Timer } from "../_libs/lucide-react152.mjs";
import { t as Users } from "../_libs/lucide-react161.mjs";
import { n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-C6V9g5Np.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-Bj_w_qst.mjs";
import { l as leadsRange } from "./channelLeads-CGJ1DjMk.mjs";
import { A as Tooltip, O as Cell, k as ResponsiveContainer } from "../_libs/recharts~AdminTraffic-BQljQp_F~AdminAnalytics-C2kIDWw6~TrendsPanel-CUSBIfN-~AdminNurt~fx2of9uq+[...].mjs";
import { n as Pie, t as PieChart } from "../_libs/recharts.mjs";
import { d as periodLabel, h as useSeoData, o as fmtInt, s as formatDurationFr, t as MetricCard } from "./useSeoData-BUD-N_1F.mjs";
import { a as trafficPeriodFromParam, c as trafficPeriodSpanDays, i as trafficPeriodDays, n as TRAFFIC_PERIODS, o as trafficPeriodPhrase, r as TRAFFIC_PERIOD_PARAM, s as trafficPeriodShortLabel, t as DEFAULT_TRAFFIC_PERIOD } from "./trafficPeriod-D4BX3ivD.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminTraffic-BQljQp_F.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var CHANNEL_MAP = {
	"Organic Search": "Recherche organique",
	Direct: "Direct",
	"Organic Social": "Réseaux sociaux",
	Referral: "Référents"
};
var CHANNEL_COLORS = {
	"Recherche organique": "#2D6A4F",
	Direct: "#52B788",
	"Réseaux sociaux": "#95D5B2",
	Référents: "#B7E4C7",
	Autres: "#D8F3DC"
};
function normalizeChannels(raw) {
	const known = new Set(Object.keys(CHANNEL_MAP));
	const mapped = {};
	for (const row of raw) {
		const label = known.has(row.channel) ? CHANNEL_MAP[row.channel] : "Autres";
		if (!mapped[label]) mapped[label] = {
			sessions: 0,
			activeUsers: 0
		};
		mapped[label].sessions += row.sessions;
		mapped[label].activeUsers += row.activeUsers;
	}
	const totalSessions = Object.values(mapped).reduce((s, v) => s + v.sessions, 0);
	return Object.entries(mapped).map(([name, v]) => ({
		name,
		sessions: v.sessions,
		activeUsers: v.activeUsers,
		percent: totalSessions > 0 ? Math.round(v.sessions / totalSessions * 100) : 0,
		color: CHANNEL_COLORS[name] || "#D8F3DC"
	})).sort((a, b) => b.sessions - a.sessions);
}
var TrafficSources = ({ channels, loading }) => {
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
		className: "py-12 flex items-center justify-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin text-muted-foreground" })
	}) });
	if (!channels || channels.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
		className: "py-8 text-center text-sm text-muted-foreground",
		children: "Aucune donnée sur cette période"
	}) });
	const data = normalizeChannels(channels);
	data.reduce((s, d) => s + d.sessions, 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-semibold text-base mb-4",
			children: "Sources de trafic (30j)"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-1 md:grid-cols-2 gap-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "pt-6 pb-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-52",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
						width: "100%",
						height: "100%",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PieChart, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pie, {
							data,
							cx: "50%",
							cy: "50%",
							innerRadius: 50,
							outerRadius: 80,
							dataKey: "sessions",
							paddingAngle: 2,
							stroke: "none",
							children: data.map((entry, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cell, { fill: entry.color }, i))
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
							formatter: (value) => [value.toLocaleString(), "Sessions"],
							contentStyle: {
								borderRadius: "8px",
								fontSize: "12px"
							}
						})] })
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-x-4 gap-y-1 justify-center mt-2",
					children: data.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1.5 text-xs text-muted-foreground",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "inline-block h-2.5 w-2.5 rounded-full shrink-0",
								style: { backgroundColor: d.color }
							}),
							d.name,
							" · ",
							d.percent,
							"%"
						]
					}, d.name))
				})]
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "pt-6 pb-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Canal" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-right",
						children: "Sessions"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-right",
						children: "Utilisateurs"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-right",
						children: "% du total"
					})
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: data.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "inline-block h-2.5 w-2.5 rounded-full shrink-0",
							style: { backgroundColor: d.color }
						}), d.name]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-right",
						children: d.sessions.toLocaleString()
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-right",
						children: d.activeUsers.toLocaleString()
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
						className: "text-right",
						children: [d.percent, "%"]
					})
				] }, d.name)) })] })
			}) })]
		})]
	});
};
var AdminAnalytics = lazyWithRetry(() => import("./AdminAnalytics-C2kIDWw6.mjs"), "AdminAnalytics");
var AdminSEO = lazyWithRetry(() => import("./AdminSEO-DZPT7hl3.mjs"), "AdminSEO");
var AcquisitionPilotCard = lazyWithRetry(() => import("./AcquisitionPilotCard-DJ3m265k.mjs").then((m) => ({ default: m.AcquisitionPilotCard })), "AcquisitionPilotCard");
var AdminSignupFunnelTab = lazyWithRetry(() => import("./AdminSignupFunnelTab-CykdPjWI.mjs"), "AdminSignupFunnelTab");
var SignupSourcesCard = lazyWithRetry(() => import("./SignupSourcesCard-Dhb-3kxR.mjs"), "SignupSourcesCard");
var DeclaredSourcesCard = lazyWithRetry(() => import("./DeclaredSourcesCard-CuQtEjM8.mjs"), "DeclaredSourcesCard");
var ChannelLeadsCard = lazyWithRetry(() => import("./ChannelLeadsCard-DxvbrJo8.mjs"), "ChannelLeadsCard");
var SignupBrakesCard = lazyWithRetry(() => import("./SignupBrakesCard-o5BEqLX8.mjs"), "SignupBrakesCard");
var Step0AbandonsCard = lazyWithRetry(() => import("./Step0AbandonsCard-Dn-rWk7i.mjs"), "Step0AbandonsCard");
var SignupFormSubStepsFunnel = lazyWithRetry(() => import("./SignupFormSubStepsFunnel-B6ftlyDe.mjs"), "SignupFormSubStepsFunnel");
function trafficTabFromParam(param) {
	if (param === "entonnoir" || param === "interne" || param === "signup-funnel") return "entonnoir";
	if (param === "seo" || param === "acquisition") return "seo";
	return "leads";
}
function pctChange(current, previous) {
	if (previous === 0 && current === 0) return 0;
	if (previous === 0) return void 0;
	return (current - previous) / previous * 100;
}
var formatDuration = formatDurationFr;
/**
* Synthèse GA4 et Search Console, onglet « SEO et IA » (lot TRF2) : lue
* seulement quand l'onglet est ouvert. GA4 ne voit que les visiteurs qui
* acceptent la mesure d'audience ; les onglets Leads et Entonnoir lisent la
* mesure du site.
*/
var SeoSynthesis = () => {
	const { data, loading } = useSeoData();
	const ga4 = data?.ga4;
	const ga4Period = periodLabel(data?.period?.ga4Start, data?.period?.ga4End, "30 jours");
	const kpis = (0, import_react.useMemo)(() => [
		{
			title: "Sessions",
			icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "h-4 w-4 text-primary" }),
			value: ga4 ? fmtInt(ga4.current.sessions) : "·",
			subtitle: `${ga4Period} · GA4, tous canaux`,
			change: ga4?.previous ? pctChange(ga4.current.sessions, ga4.previous.sessions) : void 0
		},
		{
			title: "Visiteurs uniques",
			icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "h-4 w-4 text-primary" }),
			value: ga4 ? fmtInt(ga4.current.activeUsers) : "·",
			subtitle: `${ga4Period} · GA4`,
			change: ga4?.previous ? pctChange(ga4.current.activeUsers, ga4.previous.activeUsers) : void 0
		},
		{
			title: "Temps moyen",
			icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Timer, { className: "h-4 w-4 text-primary" }),
			value: ga4 ? formatDuration(ga4.current.averageSessionDuration) : "·",
			subtitle: `Par session · ${ga4Period}`,
			change: ga4?.previous ? pctChange(ga4.current.averageSessionDuration, ga4.previous.averageSessionDuration) : void 0
		}
	], [ga4, ga4Period]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground rounded-lg border border-border bg-muted/40 px-3 py-2",
			children: "Depuis le bandeau de consentement, les chiffres GA4 couvrent seulement les visiteurs qui ont accepté la mesure d'audience. Les onglets Leads et Entonnoir et Search Console restent complets."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-sm font-semibold text-muted-foreground uppercase tracking-wide",
					children: "Synthèse"
				}),
				loading && !data ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
					className: "py-8 flex items-center justify-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin text-muted-foreground" })
				}) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 sm:grid-cols-3 gap-4",
					children: kpis.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
						title: k.title,
						icon: k.icon,
						value: k.value,
						subtitle: k.subtitle,
						change: k.change
					}, k.title))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrafficSources, {
					channels: ga4?.channels,
					loading: loading && !data
				})
			]
		})]
	});
};
var AdminTraffic = () => {
	const [params, setParams] = useSearchParams();
	const tab = trafficTabFromParam(params.get("tab"));
	const period = trafficPeriodFromParam(params.get(TRAFFIC_PERIOD_PARAM));
	const days = trafficPeriodDays(period);
	const spanDays = (0, import_react.useMemo)(() => trafficPeriodSpanDays(period), [period]);
	const setPeriod = (p) => {
		const next = new URLSearchParams(params);
		if (p === DEFAULT_TRAFFIC_PERIOD) next.delete(TRAFFIC_PERIOD_PARAM);
		else next.set(TRAFFIC_PERIOD_PARAM, String(p));
		setParams(next, { replace: true });
	};
	const fallback = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "p-8 text-center text-muted-foreground",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin inline" })
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
			title: "Trafic",
			description: "D'où viennent les membres qui agissent, ce qui bloque l'inscription, et la visibilité dans les moteurs."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
			value: tab,
			onValueChange: (v) => {
				const next = new URLSearchParams(params);
				if (v === "leads") next.delete("tab");
				else next.set("tab", v);
				setParams(next, { replace: true });
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-x-auto -mx-1 px-1",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
						className: "w-max",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "leads",
								className: "min-h-11 md:min-h-9",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "h-4 w-4 mr-2" }), " Leads"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "entonnoir",
								className: "min-h-11 md:min-h-9",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-4 w-4 mr-2" }), " Entonnoir"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "seo",
								className: "min-h-11 md:min-h-9",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MousePointerClick, { className: "h-4 w-4 mr-2" }), " SEO et IA"]
							})
						]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4 flex flex-wrap items-center gap-2",
					role: "group",
					"aria-label": "Période",
					"data-testid": "traffic-period",
					children: tab === "seo" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs text-muted-foreground",
						"data-testid": "traffic-period-seo",
						children: "Période de cet onglet : Search Console sur sa fenêtre de 28 jours, arrivées sur 30 jours."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs text-muted-foreground",
						children: "Période"
					}), TRAFFIC_PERIODS.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						size: "sm",
						className: "min-h-11 md:min-h-9",
						variant: p === period ? "default" : "outline",
						"aria-pressed": p === period,
						onClick: () => setPeriod(p),
						children: trafficPeriodShortLabel(p)
					}, p))] })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
					value: "leads",
					className: "mt-6 space-y-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
						fallback,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChannelLeadsCard, { period })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
						className: "rounded-2xl border bg-card px-4",
						"data-testid": "leads-production",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
							className: "min-h-11 flex items-center text-base font-semibold cursor-pointer",
							children: "Production : pages en ligne, IndexNow, emails automatiques"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "pb-4 pt-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
								fallback,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AcquisitionPilotCard, {})
							})
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
					value: "entonnoir",
					className: "mt-6 space-y-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
							fallback,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminAnalytics, {
								days: spanDays,
								periodPhrase: trafficPeriodPhrase(period),
								hideActivation: true
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
							fallback,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignupBrakesCard, { days })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
							className: "rounded-2xl border bg-card px-4",
							"data-testid": "funnel-detail-form",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
								className: "min-h-11 flex items-center text-base font-semibold cursor-pointer",
								children: "Détail du formulaire d'inscription : blocages, échecs, sous-étapes"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-6 pb-4 pt-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "sr-only",
										children: "Formulaire d'inscription"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
										fallback,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminSignupFunnelTab, { days })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
										fallback,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignupFormSubStepsFunnel, { days })
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
							className: "rounded-2xl border bg-card px-4",
							"data-testid": "funnel-detail-sources",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
								className: "min-h-11 flex items-center text-base font-semibold cursor-pointer",
								children: "Inscriptions par canal et par rôle"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pb-4 pt-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
									fallback,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignupSourcesCard, { range: leadsRange(period) })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-4",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
										fallback,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DeclaredSourcesCard, { range: leadsRange(period) })
									})
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
							className: "rounded-2xl border bg-card px-4",
							"data-testid": "funnel-detail-sits",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
								className: "min-h-11 flex items-center text-base font-semibold cursor-pointer",
								children: "Création d'annonce : abandons à la première étape"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "pb-4 pt-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
									fallback,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Step0AbandonsCard, {})
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [
								"Profils remplis par semaine et installation de l'application : ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: "/admin#activation",
									className: "text-primary underline underline-offset-2",
									children: "Vue d'ensemble, rubrique Activation"
								}),
								"."
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "seo",
					className: "mt-6 space-y-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
						fallback,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminSEO, { extraTools: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeoSynthesis, {}) })
					})
				})
			]
		})]
	});
};
//#endregion
export { AdminTraffic as default, trafficTabFromParam };
