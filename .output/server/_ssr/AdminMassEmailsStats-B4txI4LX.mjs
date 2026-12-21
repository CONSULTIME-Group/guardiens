import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { y as campaignLabel } from "./labels-C8lv1-8x.mjs";
import { t as fetchAllRows } from "./fetchAllRows-DXLshja5.mjs";
import { i as LoadingState } from "./ui-Cbqex9Ey.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-C6V9g5Np.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { a as clickRate, f as proximityStats, i as campaignCounts } from "./trueCounts-CWmJCYZU.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminMassEmailsStats-B4txI4LX.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Lot ADM9 : les diffusions de proximité n'ont ni utm_campaign ni gabarit, elles se rangent sous leur segment. */
var PROXIMITY_KEY = "listing_proximity";
/** Taux à une décimale, virgule française (8,2). */
var frPercent = (v) => v.toLocaleString("fr-FR", {
	minimumFractionDigits: 1,
	maximumFractionDigits: 1
});
var campaignKeyOf = (m) => m.segment === "listing_proximity" ? PROXIMITY_KEY : extractCampaign(m.cta_url) ?? m.filters?.template_name ?? null;
var RANGES = [
	{
		label: "7 derniers jours",
		value: 7
	},
	{
		label: "30 derniers jours",
		value: 30
	},
	{
		label: "90 derniers jours",
		value: 90
	},
	{
		label: "Tout",
		value: 0
	}
];
/** Extrait `utm_campaign` d'une URL CTA, sinon null. */
function extractCampaign(url) {
	if (!url) return null;
	try {
		return new URL(url).searchParams.get("utm_campaign");
	} catch {
		return null;
	}
}
function AdminMassEmailsStats() {
	const [events, setEvents] = (0, import_react.useState)([]);
	const [massEmails, setMassEmails] = (0, import_react.useState)([]);
	const [sends, setSends] = (0, import_react.useState)([]);
	const [applications, setApplications] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [days, setDays] = (0, import_react.useState)(30);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		(async () => {
			setLoading(true);
			const since = days > 0 ? (/* @__PURE__ */ new Date(Date.now() - days * 864e5)).toISOString() : null;
			let evQ = supabase.from("email_campaign_events").select("event_type,utm_campaign,utm_content,user_id,mission_id,created_at").order("created_at", { ascending: false }).limit(5e3);
			if (since) evQ = evQ.gte("created_at", since);
			let meQ = supabase.from("mass_emails").select("id,subject,cta_url,status,created_at,filters,segment").order("created_at", { ascending: false }).limit(500);
			if (since) meQ = meQ.gte("created_at", since);
			const [{ data: ev, error: evErr }, { data: me, error: meErr }] = await Promise.all([evQ, meQ]);
			if (cancelled) return;
			if (evErr) console.error(evErr);
			if (meErr) console.error(meErr);
			setEvents(ev ?? []);
			const list = me ?? [];
			setMassEmails(list);
			const ids = list.map((m) => m.id);
			const rows = [];
			for (let i = 0; i < ids.length; i += 100) {
				const chunk = ids.slice(i, i + 100);
				try {
					const res = await fetchAllRows((from, to) => supabase.from("mass_email_sends").select("mass_email_id,recipient_email,status,first_clicked_at").in("mass_email_id", chunk).order("created_at", { ascending: true }).order("id", { ascending: true }).range(from, to));
					rows.push(...res.rows);
				} catch (e) {
					console.error(e);
				}
			}
			let apps = [];
			if (list.some((m) => m.segment === "listing_proximity")) {
				const { data: appData, error: appErr } = await supabase.rpc("admin_get_applications_diagnostic");
				if (appErr) console.error(appErr);
				apps = (appData ?? []).map((a) => ({
					id: a.id,
					sit_id: a.sit_id,
					created_at: a.created_at
				}));
			}
			if (cancelled) return;
			setSends(rows);
			setApplications(apps);
			setLoading(false);
		})();
		return () => {
			cancelled = true;
		};
	}, [days]);
	const stats = (0, import_react.useMemo)(() => {
		const idsByKey = /* @__PURE__ */ new Map();
		for (const m of massEmails) {
			const k = campaignKeyOf(m);
			if (!k) continue;
			if (!idsByKey.has(k)) idsByKey.set(k, /* @__PURE__ */ new Set());
			idsByKey.get(k).add(m.id);
		}
		const missions = /* @__PURE__ */ new Map();
		for (const r of events) if (r.event_type === "mission_created") missions.set(r.utm_campaign, (missions.get(r.utm_campaign) ?? 0) + 1);
		return Array.from(idsByKey.entries()).map(([campaign, ids]) => {
			const c = campaignCounts(sends.filter((s) => ids.has(s.mass_email_id)));
			const m = missions.get(campaign) ?? 0;
			return {
				campaign,
				sent: c.recipients,
				clicks: c.clickers,
				uniqueVisitors: c.clickers,
				missions: m,
				ctr: clickRate(c.clickers, c.recipients),
				conversionRate: c.clickers > 0 ? m / c.clickers * 100 : 0
			};
		}).sort((a, b) => b.sent - a.sent || b.clicks - a.clicks);
	}, [
		events,
		massEmails,
		sends
	]);
	const proximity = (0, import_react.useMemo)(() => proximityStats(massEmails.filter((m) => m.segment === PROXIMITY_KEY), sends, applications), [
		massEmails,
		sends,
		applications
	]);
	const totals = (0, import_react.useMemo)(() => ({
		campaigns: stats.length,
		sent: stats.reduce((a, b) => a + b.sent, 0),
		clicks: stats.reduce((a, b) => a + b.clicks, 0),
		missions: stats.reduce((a, b) => a + b.missions, 0)
	}), [stats]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
				title: "Stats campagnes",
				description: "Envoyés, clics uniques, missions créées, taux de clic et de conversion par campagne."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-center justify-end gap-4 flex-wrap",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: String(days),
						onValueChange: (v) => setDays(Number(v)),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							className: "w-48",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: RANGES.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: String(r.value),
							children: r.label
						}, r.value)) })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/admin/envois-groupes",
							children: "Retour aux envois"
						})
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 sm:grid-cols-4 gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
						label: "Campagnes",
						value: totals.campaigns,
						card: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
						label: "Envoyés",
						value: totals.sent,
						card: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
						label: "Clics uniques",
						value: totals.clicks,
						card: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
						label: "Missions attribuées",
						value: totals.missions,
						card: true
					})
				]
			}),
			!loading && proximity.broadcasts > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				"data-testid": "proximity-stats",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Annonces à proximité" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 sm:grid-cols-4 gap-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
							label: "Diffusions envoyées",
							value: proximity.broadcasts
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
							label: "Envois cumulés",
							value: proximity.sent
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
							label: "Clics uniques",
							value: proximity.clickers
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
							label: "Candidatures sous 7 jours",
							value: proximity.applications
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground mt-3",
					children: "Envois cumulés : une personne compte une fois par diffusion, donc plusieurs fois si elle a reçu plusieurs diffusions (le tableau compte chaque personne une seule fois). Candidatures reçues sur l'annonce diffusée dans les 7 jours qui suivent chaque diffusion, chacune comptée une fois. Lien de cause à effet non établi."
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Toutes les campagnes" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoadingState, {}) : stats.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Aucune campagne sur cette période. Les données apparaîtront après le premier envoi avec UTM actif."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Campagne" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: "text-right",
					children: "Envoyés"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: "text-right",
					children: "Clics uniques"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: "text-right",
					children: "Missions"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: "text-right",
					children: "Taux de clic"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: "text-right",
					children: "Conversion"
				})
			] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: stats.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "font-medium",
					children: campaignLabel(s.campaign)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-right",
					children: s.sent || "·"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-right",
					children: s.uniqueVisitors
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-right",
					children: s.missions > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: "secondary",
						children: s.missions
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-muted-foreground",
						children: "0"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-right",
					children: s.sent > 0 ? `${frPercent(s.ctr)} %` : "·"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-right",
					children: s.uniqueVisitors > 0 ? `${frPercent(s.conversionRate)} %` : "·"
				})
			] }, s.campaign)) })] }) })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted-foreground",
				children: [
					"Méthodologie : ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Envoyés" }),
					" = destinataires distincts des envois groupés (hors ignorés), lus dans le détail des envois. ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Clics uniques" }),
					" = destinataires distincts ayant cliqué, jamais un visiteur anonyme. ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Taux de clic" }),
					" = clics uniques ÷ envoyés, au plus 100 %. ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Conversion" }),
					" = missions créées ÷ clics uniques. Attribution conservée 7 jours en localStorage."
				]
			})
		]
	});
}
function Metric({ label, value, card }) {
	const inner = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "text-xs text-muted-foreground",
		children: label
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "text-2xl font-semibold mt-1",
		children: value
	})] });
	if (card) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
		className: "pt-6",
		children: inner
	}) });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: inner });
}
//#endregion
export { PROXIMITY_KEY, campaignKeyOf, AdminMassEmailsStats as default };
