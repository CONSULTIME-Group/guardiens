import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as ChevronDown } from "../_libs/lucide-react32.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { n as reportAdminReadError, t as UNAVAILABLE_LABEL } from "./readError-XAr8jo_E.mjs";
import { a as campaignLabel, c as leadsPeriodLabel, i as buildChannelLeads, l as leadsRange, n as LEADS_PERIODS, s as leadsCoverage, t as DEFAULT_LEADS_PERIOD } from "./channelLeads-CGJ1DjMk.mjs";
import { a as totalVisits, r as leadsPhrase, t as TabSynthesis } from "./trafficSynthesis-DhqgqgsJ.mjs";
import { n as SHORT_LINK_BY_CHANNEL, s as publicationShortLink } from "./seoActionLog-DuWhMX-t.mjs";
import { o as trafficPeriodPhrase } from "./trafficPeriod-D4BX3ivD.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ChannelLeadsCard-DxvbrJo8.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot TRF2 (15/11/2026) : onglet Leads de /admin/traffic. D'où viennent les
* nouveaux membres qui agissent, par réseau puis par publication (campagne).
* Mesure du site (événements internes, tous visiteurs) et source enregistrée
* à l'inscription ; maquette Claude Design « Trafic : onglet Leads et ménage ».
*/
var fmt = (n) => new Intl.NumberFormat("fr-FR").format(n);
/** Lot TRF-5 : lien court d'une publication, à coller dans la publication (guardiens.fr/fb?utm_campaign=…). */
function ShortLinkBuilder({ channel, label }) {
	const [name, setName] = (0, import_react.useState)("");
	const link = publicationShortLink(channel, name);
	const copy = async () => {
		if (!link) return;
		try {
			await navigator.clipboard.writeText(link);
			toast.success("Lien copié.");
		} catch {
			toast.error("Copie impossible, sélectionnez le lien à la main.");
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2",
		"data-testid": `leads-shortlink-${channel}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				htmlFor: `pub-${channel}`,
				className: "block text-xs font-medium text-foreground",
				children: ["Lien court pour une publication ", label]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					id: `pub-${channel}`,
					value: name,
					onChange: (e) => setName(e.target.value),
					placeholder: "Nom de la publication, par exemple : groupe Toulon 16/11",
					className: "min-h-11 flex-1 min-w-0 rounded-md border border-input bg-background px-3 text-sm"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					className: "min-h-11",
					disabled: !link,
					onClick: copy,
					children: "Copier le lien"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground break-all",
				children: link ?? "Le lien se compose avec le nom saisi. La publication apparaît dans ce tableau dès sa première visite."
			})
		]
	});
}
function exportLeadsCsv(channels) {
	const head = [
		"reseau",
		"visites",
		"inscrits",
		"annonces",
		"candidatures",
		"coups_de_main",
		"sorties"
	];
	const lines = channels.map((c) => [
		`"${c.label.replace(/"/g, "\"\"")}"`,
		c.visits,
		c.signups,
		c.publishedMembers,
		c.applicants,
		c.helpers,
		c.outingMembers
	].join(","));
	const blob = new Blob(["﻿" + [head.join(","), ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = "guardiens-leads-par-reseau.csv";
	a.click();
	URL.revokeObjectURL(url);
}
function ChannelLeadsCard({ period } = {}) {
	const [ownDays, setDays] = (0, import_react.useState)(DEFAULT_LEADS_PERIOD);
	const days = period ?? ownDays;
	const [open, setOpen] = (0, import_react.useState)(null);
	const range = leadsRange(days);
	const { data, isLoading, isError } = useQuery({
		queryKey: [
			"admin-channel-leads",
			range.from,
			range.to
		],
		staleTime: 3e5,
		queryFn: async () => {
			const { data: raw, error } = await supabase.rpc("admin_channel_leads", {
				p_from: range.from,
				p_to: range.to
			});
			if (error) {
				reportAdminReadError("Leads par réseau", error);
				throw error;
			}
			return buildChannelLeads(raw);
		}
	});
	const coverage = leadsCoverage(data?.channels ?? []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		"data-testid": "channel-leads",
		children: [!period && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex flex-wrap items-center justify-between gap-3",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex gap-1",
				role: "group",
				"aria-label": "Période",
				children: LEADS_PERIODS.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					size: "sm",
					className: "min-h-11 md:min-h-9",
					variant: d === days ? "default" : "outline",
					"aria-pressed": d === days,
					onClick: () => setDays(d),
					children: leadsPeriodLabel(d)
				}, d))
			})
		}), isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "py-10 flex items-center justify-center text-muted-foreground",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin" })
		}) : isError || !data ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "py-6 text-center text-sm text-destructive",
			children: UNAVAILABLE_LABEL
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabSynthesis, {
				testid: "leads-synthesis",
				phrase: leadsPhrase(data.channels, trafficPeriodPhrase(days)),
				kpis: [
					{
						label: "Inscrits",
						value: fmt(coverage.signups),
						hint: `source connue : ${Math.round(coverage.share * 100)} %`
					},
					{
						label: "Annonces de garde",
						value: fmt(data.sitsPublished),
						hint: "publiées sur la période"
					},
					{
						label: "Visites",
						value: fmt(totalVisits(data.channels)),
						hint: "suivies depuis le 13/11"
					}
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "pb-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
						className: "text-base",
						children: "D'où viennent les nouveaux membres"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Visites : première page de chaque visite, tous visiteurs (suivi des visites depuis le 13/11/2026). Inscrits : comptes créés, canal enregistré à l'inscription. Touchez un réseau pour voir ses publications."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-medium text-foreground",
						"data-testid": "leads-coverage",
						children: `Source enregistrée pour ${fmt(coverage.known)} inscrit${coverage.known > 1 ? "s" : ""} sur ${fmt(coverage.signups)} (${Math.round(coverage.share * 100)} %). La source s'enregistre depuis le 12/11/2026.`
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "overflow-x-auto",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-b text-xs text-muted-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 pr-2 text-left font-medium",
									children: "Réseau"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 px-2 text-right font-medium",
									children: "Visites"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 px-2 text-right font-medium",
									children: "Inscrits"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 px-2 text-right font-medium",
									children: "Annonces"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "hidden py-2 px-2 text-right font-medium md:table-cell",
									children: "Candidatures"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "hidden py-2 px-2 text-right font-medium md:table-cell",
									children: "Coups de main"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "hidden py-2 pl-2 text-right font-medium md:table-cell",
									children: "Sorties"
								})
							]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: data.channels.map((c) => {
							const social = c.channel in SHORT_LINK_BY_CHANNEL;
							const expandable = c.campaigns.length > 0 || social;
							const isOpen = open === c.channel;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_react.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "border-b",
									"data-testid": `leads-row-${c.channel}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-1 pr-2",
											children: expandable ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => setOpen(isOpen ? null : c.channel),
												"aria-expanded": isOpen,
												className: "min-h-11 inline-flex items-center gap-1 font-medium text-left",
												children: [c.label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
													className: cn("h-4 w-4 text-muted-foreground transition-transform", isOpen && "rotate-180"),
													"aria-hidden": "true"
												})]
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "min-h-11 inline-flex items-center font-medium",
												children: c.label
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-2 text-right tabular-nums",
											children: fmt(c.visits)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-2 text-right tabular-nums",
											children: fmt(c.signups)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-2 text-right tabular-nums",
											children: fmt(c.publishedMembers)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "hidden px-2 text-right tabular-nums md:table-cell",
											children: fmt(c.applicants)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "hidden px-2 text-right tabular-nums md:table-cell",
											children: fmt(c.helpers)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "hidden pl-2 text-right tabular-nums md:table-cell",
											children: fmt(c.outingMembers)
										})
									]
								}),
								isOpen && c.campaigns.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "border-b bg-muted/40",
									"data-testid": `leads-campaign-${c.channel}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2 pl-4 pr-2 text-foreground/80",
											children: campaignLabel(k.campaign)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-2 text-right tabular-nums",
											children: fmt(k.visits)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-2 text-right tabular-nums",
											children: fmt(k.signups)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-2 text-right tabular-nums",
											children: fmt(k.publishedMembers)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "hidden px-2 text-right tabular-nums md:table-cell",
											children: fmt(k.applicants)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "hidden px-2 text-right tabular-nums md:table-cell",
											children: fmt(k.helpers)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "hidden pl-2 text-right tabular-nums md:table-cell",
											children: fmt(k.outingMembers)
										})
									]
								}, `${c.channel}-${k.campaign ?? "sans"}`)),
								isOpen && social && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
									className: "border-b bg-muted/40",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										colSpan: 7,
										className: "py-3 px-4",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShortLinkBuilder, {
											channel: c.channel,
											label: c.label
										})
									})
								})
							] }, c.channel);
						}) })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-xs text-muted-foreground md:hidden",
						children: "Candidatures, coups de main et sorties s'affichent sur un écran plus large."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						className: "mt-3 min-h-11 md:min-h-9",
						onClick: () => exportLeadsCsv(data.channels),
						"data-testid": "leads-csv",
						children: "Exporter en CSV"
					})
				]
			})] })]
		})]
	});
}
//#endregion
export { ChannelLeadsCard, ChannelLeadsCard as default };
