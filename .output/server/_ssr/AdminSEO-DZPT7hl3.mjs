import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { r as useQueryClient } from "../_libs/tanstack__react-query2.mjs";
import { t as useMutation } from "../_libs/tanstack__react-query3.mjs";
import { t as ChevronDown } from "../_libs/lucide-react32.mjs";
import { t as ChevronUp } from "../_libs/lucide-react35.mjs";
import { t as CircleAlert } from "../_libs/lucide-react36.mjs";
import { t as CircleCheck } from "../_libs/lucide-react38.mjs";
import { t as CircleX } from "../_libs/lucide-react43.mjs";
import { t as Clock } from "../_libs/lucide-react46.mjs";
import { t as Database } from "../_libs/lucide-react54.mjs";
import { t as ExternalLink } from "../_libs/lucide-react61.mjs";
import { t as Eye } from "../_libs/lucide-react63.mjs";
import { t as Globe } from "../_libs/lucide-react72.mjs";
import { t as Link2 } from "../_libs/lucide-react99.mjs";
import { n as MousePointerClick } from "../_libs/lucide-react119.mjs";
import { t as RefreshCw } from "../_libs/lucide-react126.mjs";
import { t as Search } from "../_libs/lucide-react133.mjs";
import { t as Send } from "../_libs/lucide-react134.mjs";
import { t as Users } from "../_libs/lucide-react161.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { t as formatDistanceToNow } from "../_libs/date-fns19.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as Skeleton } from "./skeleton-DiZLvPFt.mjs";
import { n as reportAdminReadError } from "./readError-XAr8jo_E.mjs";
import { g as adminLabel } from "./labels-C8lv1-8x.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-C6V9g5Np.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { i as seoPhrase, t as TabSynthesis } from "./trafficSynthesis-DhqgqgsJ.mjs";
import { t as ARTICLE_CATEGORIES } from "./articleCategories-Dmp3yqUz.mjs";
import { n as ToggleGroupItem, t as ToggleGroup } from "./toggle-group-D8rD5Xox.mjs";
import { a as frDay, c as recentActionsByPath, i as clicksBeforeAfter, l as reviewDate, o as nextReview, r as articleAgeDays, t as SEO_ACTION_LABELS } from "./seoActionLog-DuWhMX-t.mjs";
import { a as countByStatus, c as organicSessions, d as periodLabel, f as positionsFromTopPages, h as useSeoData, i as articlesWithoutImpressions, l as pagePath, m as topArticles, n as aggregatePages, o as fmtInt, p as priorityActions, r as articleIndexStatus, t as MetricCard, u as pagesFromSeo } from "./useSeoData-BUD-N_1F.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminSEO-DZPT7hl3.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function useBingData(period = 28) {
	return useQuery({
		queryKey: ["bing-data", period],
		staleTime: 36e5,
		gcTime: 216e5,
		retry: 1,
		queryFn: async () => {
			const { data, error } = await supabase.functions.invoke(`fetch-bing-data?period=${period}`);
			if (error) return { error: error.message };
			return data;
		}
	});
}
var StatusBar = ({ data, loading, refreshing, onRefresh }) => {
	const [expert, setExpert] = (0, import_react.useState)(false);
	const updatedAtDate = data?.updated_at ? new Date(data.updated_at) : null;
	const updatedAtRelative = updatedAtDate ? formatDistanceToNow(updatedAtDate, {
		addSuffix: true,
		locale: fr
	}) : null;
	const cacheAgeMs = updatedAtDate ? Date.now() - updatedAtDate.getTime() : null;
	const cacheAgeMin = cacheAgeMs !== null ? Math.floor(cacheAgeMs / 6e4) : null;
	const ga4Active = data?.ga4 && (data.ga4.current.sessions > 0 || data.ga4.current.activeUsers > 0);
	const gscClicks = data?.gsc?.current?.clicks ?? 0;
	const gscImpressions = data?.gsc?.current?.impressions ?? 0;
	const gscAvailable = gscClicks > 0 || gscImpressions > 0;
	const { data: bingData, isLoading: bingLoading } = useBingData();
	const bingImpressions = bingData?.summary?.current?.impressions ?? 0;
	const bingAvailable = !bingData?.error && bingImpressions > 0;
	const bingConfigured = bingData?.error !== "BING_WEBMASTER_API_KEY not configured";
	const ga4Status = loading && !data ? "loading" : ga4Active ? "active" : "unavailable";
	const gscStatus = loading && !data ? "loading" : gscAvailable ? gscImpressions > 100 ? "active" : "partial" : "unavailable";
	const bingStatus = bingLoading ? "loading" : !bingConfigured ? "unavailable" : bingAvailable ? bingImpressions > 50 ? "active" : "partial" : "unavailable";
	const statusIcon = (s) => {
		if (s === "active") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3.5 w-3.5 text-success" });
		if (s === "partial") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-3.5 w-3.5 text-warning" });
		if (s === "unavailable") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-3.5 w-3.5 text-muted-foreground" });
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-3.5 w-3.5 text-muted-foreground animate-pulse" });
	};
	const statusLabel = (source, s) => {
		if (s === "active") return `${source} : actif`;
		if (s === "partial") return `${source} : partiel`;
		if (s === "unavailable") return `${source} : indisponible`;
		return `${source} : chargement…`;
	};
	const today = /* @__PURE__ */ new Date();
	const fmt = (d) => format(d, "dd MMM", { locale: fr });
	const minus = (n) => {
		const d = new Date(today);
		d.setDate(d.getDate() - n);
		return d;
	};
	const ga4Range = `${fmt(minus(29))} → ${fmt(today)}`;
	const gscRange = `${fmt(minus(30))} → ${fmt(minus(2))}`;
	const ga4Days = data?.ga4?.current?.sessionsByDay ?? [];
	const lastGa4Raw = ga4Days[ga4Days.length - 1]?.date ?? null;
	const lastGa4Date = lastGa4Raw ? `${lastGa4Raw.slice(6, 8)}/${lastGa4Raw.slice(4, 6)}/${lastGa4Raw.slice(0, 4)}` : "·";
	const isStale = cacheAgeMin !== null && cacheAgeMin > 15;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-lg border bg-card px-4 py-3 flex items-center justify-between gap-4 flex-wrap",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-6 min-w-0 text-sm flex-wrap",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5",
							children: [statusIcon(ga4Status), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-foreground",
								children: statusLabel("GA4", ga4Status)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5",
							children: [statusIcon(gscStatus), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-foreground",
								children: statusLabel("GSC", gscStatus)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5",
							children: [statusIcon(bingStatus), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-foreground",
								children: statusLabel("Bing", bingStatus)
							})]
						}),
						updatedAtRelative && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: `text-xs ${isStale ? "text-warning font-medium" : "text-muted-foreground"}`,
							children: [
								"Mise à jour ",
								updatedAtRelative,
								data?.cached && " (cache)",
								data?.stale && " · périmé"
							]
						}),
						data?.ga4 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-xs text-muted-foreground",
							title: "Dernier jour pour lequel GA4 a renvoyé des données",
							children: ["Dernier jour GA4 : ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium text-foreground",
								children: lastGa4Date
							})]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "ghost",
						size: "sm",
						onClick: () => setExpert((v) => !v),
						"aria-expanded": expert,
						"aria-label": "Mode expert",
						className: "text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Database, { className: "h-3.5 w-3.5 mr-1" }),
							"Expert",
							expert ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, { className: "h-3.5 w-3.5 ml-1" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "h-3.5 w-3.5 ml-1" })
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						size: "sm",
						onClick: onRefresh,
						disabled: refreshing || loading,
						"aria-label": "Forcer le rafraîchissement (bypass cache)",
						title: "Forcer le rafraîchissement (bypass cache 1h)",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `h-4 w-4 ${refreshing ? "animate-spin" : ""}` })
					})]
				})]
			}),
			expert && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-lg border bg-muted/40 px-4 py-3 text-xs space-y-2 font-mono",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExpertRow, {
							label: "updated_at (UTC)",
							value: updatedAtDate ? updatedAtDate.toISOString() : "·"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExpertRow, {
							label: "updated_at (local)",
							value: updatedAtDate ? format(updatedAtDate, "dd/MM/yyyy HH:mm:ss", { locale: fr }) : "·"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExpertRow, {
							label: "Âge du cache",
							value: cacheAgeMin !== null ? `${cacheAgeMin} min` : "·",
							warn: isStale
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExpertRow, {
							label: "TTL cache",
							value: "15 min (puis fallback 24h si erreur)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExpertRow, {
							label: "Source",
							value: data?.cached ? data?.stale ? "cache périmé (fallback)" : "cache" : "live API"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExpertRow, {
							label: "GA4 propertyId",
							value: data?.ga4?.propertyId ?? "·"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExpertRow, {
							label: "Plage GA4 demandée",
							value: `${ga4Range} (J-29 → aujourd'hui)`
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExpertRow, {
							label: "Dernier jour GA4 reçu",
							value: lastGa4Date
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExpertRow, {
							label: "Plage GSC demandée",
							value: `${gscRange} (J-30 → J-2)`
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExpertRow, {
							label: "GA4 sessions",
							value: data?.ga4?.current?.sessions?.toLocaleString() ?? "·"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExpertRow, {
							label: "GA4 utilisateurs actifs",
							value: data?.ga4?.current?.activeUsers?.toLocaleString() ?? "·"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExpertRow, {
							label: "GSC clics",
							value: gscClicks.toLocaleString()
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExpertRow, {
							label: "GSC impressions",
							value: gscImpressions.toLocaleString()
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pt-2 border-t border-border/60 text-[11px] text-muted-foreground font-sans leading-relaxed",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
						className: "text-foreground",
						children: "Délais natifs Google :"
					}), " GA4 met à jour en quasi temps réel mais peut renvoyer le jour J avec quelques heures de latence. GSC publie avec 2-3 jours de retard (J-2 minimum). Si le « dernier jour GA4 reçu » date de plusieurs jours, vérifiez le compte de service / la propriété GA4."] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-foreground",
								children: "Cache :"
							}),
							" les données sont mises en cache 15 min pour limiter les quotas Google. Cliquez sur l'icône",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "inline h-3 w-3 -mt-0.5" }),
							" pour forcer un appel live."
						]
					})]
				})]
			}),
			gscStatus === "unavailable" && !loading && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-lg border border-warning-border bg-warning-soft px-4 py-3 flex items-start gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-4 w-4 text-warning shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-medium text-warning-foreground",
						children: "Données GSC insuffisantes"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-warning mt-0.5",
						children: "La synchronisation GSC peut prendre 48-72h après la première connexion. Les métriques SEO apparaîtront une fois les premières données collectées."
					})]
				})]
			})
		]
	});
};
var ExpertRow = ({ label, value, warn }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "flex items-baseline justify-between gap-3 border-b border-border/40 pb-1",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "text-muted-foreground font-sans text-[11px]",
		children: label
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `tabular-nums truncate ${warn ? "text-warning font-semibold" : "text-foreground"}`,
		children: value
	})]
});
var CATEGORY_COLORS = {
	ville: "bg-info/10 text-info dark:bg-info dark:text-info",
	guide_race: "bg-success/10 text-success dark:bg-success dark:text-success",
	vie_locale: "bg-warning-soft text-warning-foreground dark:bg-warning dark:text-warning",
	guide_local: "bg-primary/10 text-primary dark:bg-primary dark:text-primary",
	conseil_gardien: "bg-muted text-muted-foreground dark:bg-foreground dark:text-muted-foreground",
	conseil_proprio: "bg-muted text-muted-foreground dark:bg-foreground dark:text-muted-foreground",
	guide_pratique: "bg-warning-soft text-warning-foreground dark:bg-warning dark:text-warning",
	saisonnier: "bg-info/10 text-info dark:bg-info dark:text-info"
};
var CATEGORY_LABELS = {
	ville: "Ville",
	guide_race: "Race",
	vie_locale: "Vie locale",
	guide_local: "Guide local",
	conseil_gardien: "Conseil",
	conseil_proprio: "Conseil",
	guide_pratique: "Pratique",
	saisonnier: "Saisonnier"
};
var TopArticlesTable = ({ rows }) => {
	const mergedRows = rows.map((r) => ({
		...r,
		hasGSC: true
	}));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex items-center justify-between",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
			className: "text-lg",
			children: "Articles les plus cliqués"
		})
	}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
			className: "w-8",
			children: "#"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Titre" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Type" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
			className: "text-right",
			children: "Clics"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
			className: "text-right",
			children: "Impr."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
			className: "text-right",
			children: "Taux de clic"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
			className: "text-center",
			children: "Pos."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
			className: "w-20",
			children: "Action"
		})
	] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: mergedRows.map((row, i) => {
		const clicksColor = !row.hasGSC ? "text-muted-foreground" : row.clicks > 50 ? "text-success font-bold" : row.clicks >= 10 ? "text-warning font-bold" : "text-destructive font-bold";
		const posColor = row.position === null ? "" : row.position <= 3 ? "bg-success text-white" : row.position <= 10 ? "bg-warning text-white" : "bg-destructive text-white";
		const catClass = CATEGORY_COLORS[row.article.category] || "bg-muted text-muted-foreground";
		const catLabel = CATEGORY_LABELS[row.article.category] || ARTICLE_CATEGORIES[row.article.category] || row.article.category;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
				className: "font-medium text-center",
				children: i + 1
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
				className: "max-w-[250px]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: `https://guardiens.fr/actualites/${row.article.slug}`,
					target: "_blank",
					rel: "noopener noreferrer",
					className: "text-sm font-medium hover:underline truncate block",
					children: row.article.title || row.article.slug
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: `text-[10px] px-1.5 py-0.5 rounded-full font-medium ${catClass}`,
				children: catLabel
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
				className: `text-right ${clicksColor}`,
				children: row.hasGSC ? row.clicks : "·"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
				className: "text-right text-muted-foreground",
				children: row.impressions.toLocaleString("fr-FR")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
				className: "text-right text-muted-foreground",
				children: `${(row.ctr * 100).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} %`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
				className: "text-center",
				children: row.position !== null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					className: `text-xs ${posColor}`,
					children: Math.round(row.position * 10) / 10
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-muted-foreground",
					title: "Position lue pour les 25 premières pages seulement",
					children: "·"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "ghost",
				size: "sm",
				className: "h-7 text-xs",
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: `/actualites/${row.article.slug}`,
					target: "_blank",
					rel: "noopener noreferrer",
					children: ["Optimiser ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-3 w-3 ml-1 inline" })]
				})
			}) })
		] }, row.article.slug);
	}) })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mt-3 text-right",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
			href: "/admin/articles",
			className: "text-sm text-primary hover:underline",
			children: "Voir tous les articles →"
		})
	})] })] });
};
/**
* Lot TRF-5 : lecture et écriture du journal des actions SEO (seo_action_log,
* réservé à l'équipe par les règles de la table).
*/
var KEY = ["admin-seo-action-log"];
function useSeoActionLog() {
	return useQuery({
		queryKey: KEY,
		staleTime: 6e4,
		queryFn: async () => {
			const { data, error } = await supabase.from("seo_action_log").select("id, created_at, kind, path, note, before, after").order("created_at", { ascending: false }).limit(200);
			if (error) {
				reportAdminReadError("Journal des actions SEO", error);
				throw error;
			}
			return data ?? [];
		}
	});
}
function useLogSeoAction() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (input) => {
			const { data: auth } = await supabase.auth.getUser();
			const { error } = await supabase.from("seo_action_log").insert({
				actor: auth.user?.id ?? null,
				kind: input.kind,
				path: input.path,
				note: input.note ?? null,
				before: input.before ?? null
			});
			if (error) throw error;
		},
		onSuccess: () => qc.invalidateQueries({ queryKey: KEY })
	});
}
/** Relevés Search Console des pages touchées par le journal (clics par fin de période). */
function useSeoSnapshotPoints(paths) {
	const sorted = [...new Set(paths)].sort();
	return useQuery({
		queryKey: ["admin-seo-snapshots", sorted],
		enabled: sorted.length > 0,
		staleTime: 3e5,
		queryFn: async () => {
			const exact = sorted.filter((p) => !p.endsWith("/*"));
			const prefixes = sorted.filter((p) => p.endsWith("/*")).map((p) => p.slice(0, -1));
			const out = [];
			if (exact.length > 0) {
				const { data, error } = await supabase.from("seo_gsc_snapshots").select("period_end, key, clicks, impressions").eq("kind", "page").in("key", exact).limit(5e3);
				if (error) throw error;
				out.push(...data ?? []);
			}
			for (const prefix of prefixes) {
				const { data, error } = await supabase.from("seo_gsc_snapshots").select("period_end, key, clicks, impressions").eq("kind", "page").like("key", `${prefix}%`).limit(1e4);
				if (error) throw error;
				out.push(...data ?? []);
			}
			return out;
		}
	});
}
var KIND_CONFIG = {
	loin: {
		label: "Loin dans Google",
		badgeClass: "border-destructive/30 text-destructive bg-destructive/10"
	},
	titre: {
		label: "Titre à revoir",
		badgeClass: "border-warning/30 text-warning bg-warning-soft"
	}
};
function reasonOf(a) {
	const ctr = (a.ctr * 100).toLocaleString("fr-FR", { maximumFractionDigits: 1 });
	const base = `${fmtInt(a.impressions)} impressions, ${a.clicks} clic${a.clicks > 1 ? "s" : ""}, taux de clic ${ctr} %`;
	return a.position !== null ? `${base}, position ${Math.round(a.position)}` : base;
}
/** Nombre d'actions à faire montrées d'emblée ; le reste se déplie. */
var VISIBLE_TODO = 4;
/**
* Articles indexables que Google montre souvent et sur lesquels on clique peu.
* Lot TRF-5 (15/11/2026) : une action faite (titre réécrit, « Marquer traité »)
* passe en tête avec sa date de relecture, quatre semaines plus tard, et sort
* des actions à faire.
*/
var PriorityActions = ({ actions, log = [] }) => {
	const [showAll, setShowAll] = (0, import_react.useState)(false);
	const logAction = useLogSeoAction();
	const recent = recentActionsByPath(log);
	const pathOf = (a) => `/actualites/${a.article.slug}`;
	const treated = actions.filter((a) => recent.has(pathOf(a)));
	const todo = actions.filter((a) => !recent.has(pathOf(a)));
	const shown = showAll ? todo : todo.slice(0, VISIBLE_TODO);
	const markTreated = (a) => {
		logAction.mutate({
			kind: "traite",
			path: pathOf(a),
			before: {
				impressions: a.impressions,
				clicks: a.clicks,
				position: a.position
			}
		}, {
			onSuccess: () => toast.success(`Traité. Relecture le ${frDay(reviewDate((/* @__PURE__ */ new Date()).toISOString()))}.`),
			onError: (e) => toast.error(e instanceof Error ? e.message : "Enregistrement impossible")
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
		className: "text-lg",
		children: "À faire cette semaine"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "text-xs text-muted-foreground",
		children: [
			"Articles affichés au moins ",
			100,
			" fois par Google, avec un taux de clic sous 1 %. Une action faite attend sa relecture, quatre semaines plus tard."
		]
	})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [actions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-3 p-4 rounded-lg bg-success/10 text-success",
		"data-testid": "seo-actions-empty",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-5 w-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-sm font-medium",
			children: "Chaque article bien vu par Google est aussi cliqué."
		})]
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
		className: "space-y-3",
		"data-testid": "seo-actions",
		children: [treated.map((item) => {
			const entry = recent.get(pathOf(item));
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "flex flex-col gap-1 py-2 border-b last:border-b-0",
				"data-testid": "seo-action-treated",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
						variant: "outline",
						className: "text-[10px] border-success/30 text-success bg-success/10",
						children: ["Traité le ", frDay(entry.created_at)]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium",
						children: item.article.title || item.article.slug
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground",
						children: [
							SEO_ACTION_LABELS[entry.kind],
							". Aujourd'hui : ",
							reasonOf(item),
							". Relecture le ",
							frDay(reviewDate(entry.created_at)),
							"."
						]
					})
				]
			}, item.article.slug);
		}), shown.map((item) => {
			const config = KIND_CONFIG[item.kind];
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 py-2 border-b last:border-b-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start sm:items-center gap-3 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: "outline",
						className: `text-[10px] shrink-0 ${config.badgeClass}`,
						children: config.label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium sm:truncate",
							children: item.article.title || item.article.slug
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [reasonOf(item), " · Search Console"]
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2 shrink-0 self-start sm:self-auto",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "default",
						size: "sm",
						className: "min-h-11 sm:min-h-9 text-xs",
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: `/admin/articles?slug=${item.article.slug}`,
							children: "Titre et description"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						size: "sm",
						className: "min-h-11 sm:min-h-9 text-xs",
						disabled: logAction.isPending,
						onClick: () => markTreated(item),
						children: "Marquer traité"
					})]
				})]
			}, item.article.slug);
		})]
	}), todo.length > VISIBLE_TODO && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
		variant: "link",
		className: "min-h-11 px-0",
		onClick: () => setShowAll((v) => !v),
		"data-testid": "seo-actions-more",
		children: showAll ? "Réduire la liste" : `Voir les ${todo.length - VISIBLE_TODO} autres`
	})] })] });
};
var PositionBadge = ({ position }) => {
	const rounded = Math.round(position * 10) / 10;
	if (rounded <= 3) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
		className: "bg-success text-white",
		children: rounded
	});
	if (rounded <= 10) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
		className: "bg-warning text-white",
		children: rounded
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
		className: "bg-destructive text-white",
		children: rounded
	});
};
var GSCQueriesTable = ({ rows }) => {
	if (!rows || rows.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "text-sm text-muted-foreground py-4",
		children: "Aucune donnée disponible"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Requête" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
			className: "text-right",
			children: "Clics"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
			className: "text-right",
			children: "Impressions"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
			className: "text-right",
			children: "Taux de clic"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
			className: "text-center",
			children: "Position"
		})
	] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: rows.map((row, i) => {
		const label = row.keys?.[0] || "·";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
				className: "max-w-[300px]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "truncate text-sm font-medium block",
					children: label
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
				className: "text-right font-medium",
				children: row.clicks
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
				className: "text-right text-muted-foreground",
				children: row.impressions.toLocaleString()
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
				className: "text-right text-muted-foreground",
				children: [(row.ctr * 100).toFixed(1), "%"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
				className: "text-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PositionBadge, { position: row.position })
			})
		] }, i);
	}) })] });
};
/**
* IndexNow : push d'URLs vers Bing, Yandex, Seznam, Naver.
* Clé hébergée à /a932ae5a07bd450db43be9ad2fdb7440.txt
*/
function IndexNowPanel() {
	const [extra, setExtra] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(null);
	const [last, setLast] = (0, import_react.useState)(null);
	const run = async (kind) => {
		setBusy(kind);
		try {
			const body = {};
			if (kind === "all") body.all = true;
			else {
				const urls = extra.split(/[\s,;\n]+/).map((s) => s.trim()).filter(Boolean);
				if (!urls.length) {
					toast.error("Renseignez au moins une URL.");
					setBusy(null);
					return;
				}
				body.urls = urls;
			}
			const { data, error } = await supabase.functions.invoke("notify-indexnow", { body });
			if (error) throw error;
			setLast(data);
			if (data.ok) toast.success(`IndexNow : ${data.submitted} URLs envoyées.`);
			else toast.error(`IndexNow refus : status ${data.status}`);
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Erreur IndexNow");
		} finally {
			setBusy(null);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
		className: "text-lg",
		children: "IndexNow, push Bing / Yandex"
	}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted-foreground",
				children: [
					"Notifie instantanément Bing, Yandex, Seznam et Naver des URLs nouvelles ou modifiées. Clé publique : ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
						className: "bg-muted px-1 rounded text-xs",
						children: "/a932ae5a07bd450db43be9ad2fdb7440.txt"
					}),
					"."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: () => run("all"),
					disabled: busy !== null,
					children: busy === "all" ? "Envoi en cours…" : "Tout pousser (articles + villes + guides)"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pt-2 border-t space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "text-sm font-medium",
						children: "URLs ciblées (une par ligne)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						value: extra,
						onChange: (e) => setExtra(e.target.value),
						placeholder: "/actualites/mon-article\nhttps://guardiens.fr/pricing",
						rows: 4,
						className: "font-mono text-xs"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => run("extra"),
						disabled: busy !== null,
						children: busy === "extra" ? "Envoi…" : "Pousser ces URLs"
					})
				]
			}),
			last && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "text-xs text-muted-foreground border rounded p-2 space-y-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					"Status HTTP : ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-mono",
						children: last.status
					}),
					" · ",
					last.submitted,
					" URLs envoyées"
				] }), last.response && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "font-mono whitespace-pre-wrap break-all",
					children: last.response
				})]
			})
		]
	})] });
}
/**
* Historique des dernières soumissions IndexNow.
* Lecture admin uniquement (RLS).
*/
function IndexNowHistory() {
	const [rows, setRows] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		(async () => {
			const { data } = await supabase.from("indexnow_submissions").select("id, submitted_at, url_count, sample_urls, status_code, ok, source").order("submitted_at", { ascending: false }).limit(20);
			setRows(data ?? []);
		})();
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
		className: "text-lg",
		children: "Historique IndexNow (20 dernières)"
	}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: rows === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-muted-foreground",
		children: "Chargement…"
	}) : rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-muted-foreground",
		children: "Aucune soumission enregistrée."
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "space-y-1.5 text-xs",
		children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-3 border-b border-border/40 pb-1.5",
			children: [
				r.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3.5 w-3.5 text-success shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-3.5 w-3.5 text-destructive shrink-0" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-muted-foreground shrink-0 w-20",
					children: r.status_code ?? "·"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "font-mono shrink-0 w-16 text-right",
					children: [r.url_count, " URLs"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-muted-foreground shrink-0 w-24 truncate",
					children: r.source ?? "manual"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-muted-foreground truncate flex-1 min-w-0",
					children: r.sample_urls.slice(0, 2).map((u) => u.replace(/^https?:\/\/[^/]+/, "")).join(" · ")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-muted-foreground shrink-0",
					children: formatDistanceToNow(new Date(r.submitted_at), {
						addSuffix: true,
						locale: fr
					})
				})
			]
		}, r.id))
	}) })] });
}
function BingVisibilityCard({ period = 28 }) {
	const { data, isLoading } = useBingData(period);
	if (isLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
		className: "text-lg",
		children: "Visibilité Bing, détail"
	}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
		className: "text-sm text-muted-foreground",
		children: "Chargement…"
	})] });
	if (data?.error === "BING_WEBMASTER_API_KEY not configured") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		className: "border-warning",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
			className: "text-lg",
			children: "Visibilité Bing"
		}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
			className: "text-sm space-y-2",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-4 w-4 text-warning shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-medium",
					children: "Configuration en attente"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
					className: "list-decimal pl-4 mt-1 space-y-1 text-muted-foreground text-xs",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Aller sur ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							className: "underline",
							href: "https://www.bing.com/webmasters",
							target: "_blank",
							rel: "noreferrer",
							children: "bing.com/webmasters"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Importer le site depuis Google Search Console (1 clic)" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Settings, API access, générer la clé" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Ajouter la clé en secret ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
							className: "bg-muted px-1 rounded",
							children: "BING_WEBMASTER_API_KEY"
						})] })
					]
				})] })]
			})
		})]
	});
	if (data?.error) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		className: "border-destructive",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
			className: "text-lg",
			children: "Visibilité Bing"
		}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
			className: "text-sm text-destructive",
			children: data.error
		})]
	});
	const queryRows = data?.queries && "d" in data.queries ? data.queries.d : void 0;
	const pageRows = data?.pages && "d" in data.pages ? data.pages.d : void 0;
	const byDay = data?.summary?.byDay ?? [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
		className: "text-lg",
		children: "Visibilité Bing, détail"
	}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "space-y-4",
		children: [
			byDay.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs font-semibold text-muted-foreground mb-2",
				children: [
					"Impressions Bing par jour (",
					period,
					"j)"
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-24 flex items-end gap-[2px]",
				children: byDay.map((d, i) => {
					const max = Math.max(...byDay.map((x) => x.impressions), 1);
					const height = d.impressions / max * 100;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex-1 bg-primary/50 hover:bg-primary rounded-t transition-colors relative group cursor-default",
						style: { height: `${Math.max(2, height)}%` },
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "absolute -top-9 left-1/2 -translate-x-1/2 bg-foreground text-background text-[10px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10",
							children: [
								d.date.slice(8, 10),
								"/",
								d.date.slice(5, 7),
								", ",
								d.impressions,
								" imp · ",
								d.clicks,
								" cl"
							]
						})
					}, i);
				})
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 md:grid-cols-2 gap-4",
				children: [queryRows && queryRows.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold text-muted-foreground mb-2",
					children: "Top requêtes Bing"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-1 text-xs",
					children: queryRows.slice(0, 10).map((q, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between gap-2 border-b border-border/40 pb-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate",
							children: q.Query ?? "·"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-mono shrink-0 text-muted-foreground",
							children: [
								q.Clicks ?? 0,
								" cl · ",
								q.Impressions ?? 0,
								" imp"
							]
						})]
					}, i))
				})] }), pageRows && pageRows.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold text-muted-foreground mb-2",
					children: "Top pages Bing"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-1 text-xs",
					children: pageRows.slice(0, 10).map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between gap-2 border-b border-border/40 pb-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate font-mono",
							children: (p.Page ?? p.Query ?? "·").replace(/^https?:\/\/[^/]+/, "")
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-mono shrink-0 text-muted-foreground",
							children: [
								p.Clicks ?? 0,
								" cl · ",
								p.Impressions ?? 0,
								" imp"
							]
						})]
					}, i))
				})] })]
			}),
			!queryRows?.length && !pageRows?.length && byDay.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground py-4 text-center",
				children: "Aucune donnée Bing pour le moment. Vérifiez que le site est bien vérifié dans Bing Webmaster."
			})
		]
	})] });
}
function pctChange(current, previous) {
	if (previous === 0 && current === 0) return 0;
	if (previous === 0) return void 0;
	return (current - previous) / previous * 100;
}
function BingKpiRow({ period = 28 }) {
	const { data, isLoading } = useBingData(period);
	const label = `${period} derniers jours · Bing`;
	if (data?.error) return null;
	const s = data?.summary;
	if (!s) {
		if (isLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-1 sm:grid-cols-3 gap-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
					title: "Clics Bing",
					icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MousePointerClick, { className: "h-4 w-4 text-primary" }),
					value: "…",
					subtitle: label
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
					title: "Impressions Bing",
					icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-4 w-4 text-primary" }),
					value: "…",
					subtitle: label
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
					title: "Position moy. Bing",
					icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "h-4 w-4 text-primary" }),
					value: "…",
					subtitle: "Bing"
				})
			]
		});
		return null;
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid grid-cols-1 sm:grid-cols-3 gap-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
				title: "Clics Bing",
				icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MousePointerClick, { className: "h-4 w-4 text-primary" }),
				value: s.current.clicks.toLocaleString(),
				subtitle: label,
				change: pctChange(s.current.clicks, s.previous.clicks)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
				title: "Impressions Bing",
				icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-4 w-4 text-primary" }),
				value: s.current.impressions.toLocaleString(),
				subtitle: label,
				change: pctChange(s.current.impressions, s.previous.impressions)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
				title: "Position moy. Bing",
				icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "h-4 w-4 text-primary" }),
				value: s.current.position > 0 ? s.current.position.toFixed(1) : "·",
				subtitle: "Plus bas = mieux · Bing",
				change: s.previous.position > 0 ? pctChange(s.current.position, s.previous.position) : void 0,
				invertChange: true
			})
		]
	});
}
/**
* Top backlinks Bing (GetLinkCounts). Affiche les domaines référents
* principaux avec le nombre de liens entrants.
*/
function BingBacklinksCard() {
	const { data, isLoading } = useBingData();
	if (data?.error || isLoading) return null;
	const raw = data?.links && "d" in data.links ? data.links.d : void 0;
	const rows = Array.isArray(raw) ? raw : [];
	if (rows.length === 0) return null;
	const top = [...rows].sort((a, b) => (b.Count ?? 0) - (a.Count ?? 0)).slice(0, 15);
	const total = rows.reduce((s, r) => s + (r.Count ?? 0), 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
		className: "pb-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
			className: "text-lg flex items-center gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link2, { className: "h-4 w-4 text-primary" }), "Backlinks Bing"]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text-xs text-muted-foreground",
			children: [
				rows.length.toLocaleString(),
				" pages référentes, ",
				total.toLocaleString(),
				" liens au total"
			]
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "space-y-1 text-xs",
		children: top.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex justify-between gap-2 border-b border-border/40 pb-1",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: r.Url ?? "#",
				target: "_blank",
				rel: "noreferrer noopener",
				className: "truncate font-mono hover:underline text-foreground",
				children: (r.Url ?? "·").replace(/^https?:\/\//, "")
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "font-mono shrink-0 text-muted-foreground",
				children: [(r.Count ?? 0).toLocaleString(), " liens"]
			})]
		}, i))
	}) })] });
}
/**
* Articles indexables publiés depuis plus de 7 jours, jamais affichés par
* Google. Lot TRF-5 (15/11/2026, maquette validée) : le geste dépend de l'âge.
* Moins de 30 jours : pousser l'adresse. Au-delà : rediriger vers un article
* vu par Google, sortir de l'index, ou garder (hors liste 90 jours).
*/
function NoImpressionActionable({ publishedArticles, pages, totals, log = [], onChanged }) {
	const [busy, setBusy] = (0, import_react.useState)(null);
	const [bulkBusy, setBulkBusy] = (0, import_react.useState)(false);
	const [openSlug, setOpenSlug] = (0, import_react.useState)(null);
	const [target, setTarget] = (0, import_react.useState)("");
	const [done, setDone] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const logAction = useLogSeoAction();
	const kept = (0, import_react.useMemo)(() => {
		const recent = recentActionsByPath(log.filter((e) => e.kind === "traite" || e.kind === "redirection" || e.kind === "noindex"), 90);
		return /* @__PURE__ */ new Set([...recent.keys()]);
	}, [log]);
	const { orphans, setAside, keptCount } = (0, import_react.useMemo)(() => {
		if (!pages) return {
			orphans: [],
			setAside: countByStatus([]),
			keptCount: 0
		};
		const without = articlesWithoutImpressions(publishedArticles, pages);
		const indexable = without.filter((a) => a.status === "indexable");
		const visible = indexable.filter((a) => !kept.has(`/actualites/${a.slug}`) && !done.has(a.slug));
		return {
			orphans: visible,
			setAside: countByStatus(without.filter((a) => a.status !== "indexable")),
			keptCount: indexable.length - visible.length
		};
	}, [
		publishedArticles,
		pages,
		kept,
		done
	]);
	const asideTotal = setAside.redirige + setAside.noindex + setAside.canonique_ailleurs;
	const fresh = orphans.filter((a) => articleAgeDays(a.published_at, a.created_at) < 30);
	const old = orphans.filter((a) => articleAgeDays(a.published_at, a.created_at) >= 30);
	const targets = (0, import_react.useMemo)(() => {
		if (!totals) return [];
		return publishedArticles.filter((a) => a.status === "indexable").map((a) => ({
			slug: a.slug,
			title: a.title,
			impressions: totals.get(`/actualites/${a.slug}`)?.impressions ?? 0
		})).filter((a) => a.impressions > 0).sort((a, b) => b.impressions - a.impressions);
	}, [publishedArticles, totals]);
	const pushSlugs = async (slugs, source) => {
		const { data, error } = await supabase.functions.invoke("notify-indexnow", { body: {
			slugs,
			source
		} });
		if (error) throw error;
		return data;
	};
	const pushOne = async (slug) => {
		setBusy(slug);
		try {
			if ((await pushSlugs([slug], "no-impression-single"))?.ok) {
				toast.success(`Envoyé : ${slug}`);
				logAction.mutate({
					kind: "indexnow",
					path: `/actualites/${slug}`
				});
			} else toast.error("Échec IndexNow");
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Erreur IndexNow");
		} finally {
			setBusy(null);
		}
	};
	const pushAll = async () => {
		if (fresh.length === 0) return;
		if (!window.confirm(`Envoyer ${fresh.length} adresse${fresh.length > 1 ? "s" : ""} à IndexNow (Bing, Yandex) ?`)) return;
		setBulkBusy(true);
		try {
			const data = await pushSlugs(fresh.map((o) => o.slug), "no-impression-bulk");
			toast.success(`${(data?.submitted ?? 0).toLocaleString("fr-FR")} adresses envoyées à Bing et Yandex.`);
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Erreur IndexNow");
		} finally {
			setBulkBusy(false);
		}
	};
	const finish = (slug) => {
		setDone((prev) => new Set(prev).add(slug));
		setOpenSlug(null);
		setTarget("");
	};
	const keep = async (slug) => {
		setBusy(slug);
		try {
			await logAction.mutateAsync({
				kind: "traite",
				path: `/actualites/${slug}`,
				note: "Article gardé tel quel"
			});
			toast.success("Article gardé, hors liste pendant 90 jours.");
			finish(slug);
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Enregistrement impossible");
		} finally {
			setBusy(null);
		}
	};
	const noindex = async (slug) => {
		if (!window.confirm(`Sortir /actualites/${slug} de l'index des moteurs ? L'article reste en ligne et lisible.`)) return;
		setBusy(slug);
		try {
			const { error } = await supabase.from("articles").update({ noindex: true }).eq("slug", slug);
			if (error) throw error;
			await logAction.mutateAsync({
				kind: "noindex",
				path: `/actualites/${slug}`
			});
			toast.success("Article sorti de l'index.");
			finish(slug);
			onChanged?.();
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Modification impossible");
		} finally {
			setBusy(null);
		}
	};
	const redirect = async (slug) => {
		if (!target) return;
		if (!window.confirm(`Rediriger /actualites/${slug} vers /actualites/${target} ? Les visiteurs et les moteurs arrivent sur l'article cible.`)) return;
		setBusy(slug);
		try {
			const { error } = await supabase.from("redirects").insert({
				slug_from: slug,
				slug_to: target,
				redirect_type: 301,
				scope: "article",
				notes: "Admin Trafic : article jamais vu par Google"
			});
			if (error) throw error;
			await logAction.mutateAsync({
				kind: "redirection",
				path: `/actualites/${slug}`,
				note: `Vers /actualites/${target}`
			});
			toast.success("Redirection posée.");
			finish(slug);
			onChanged?.();
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Redirection impossible");
		} finally {
			setBusy(null);
		}
	};
	if (orphans.length === 0 && keptCount === 0) return null;
	const dateOf = (a) => a.published_at ? new Date(a.published_at).toLocaleDateString("fr-FR") : "·";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		"data-testid": "no-impression-card",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
				className: "text-lg",
				children: [
					orphans.length.toLocaleString("fr-FR"),
					" article",
					orphans.length > 1 ? "s" : "",
					" jamais vu",
					orphans.length > 1 ? "s" : "",
					" par Google"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground mt-1",
				children: "Articles indexables publiés depuis plus de 7 jours, sans aucun affichage sur la période. Le geste dépend de l'âge de l'article."
			}),
			(asideTotal > 0 || keptCount > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted-foreground mt-1",
				"data-testid": "no-impression-set-aside",
				children: [
					"Hors liste, par choix : ",
					setAside.redirige,
					" redirigé",
					setAside.redirige > 1 ? "s" : "",
					", ",
					setAside.noindex,
					" en noindex, ",
					setAside.canonique_ailleurs,
					" canonique",
					setAside.canonique_ailleurs > 1 ? "s" : "",
					" vers une autre page",
					keptCount > 0 ? `, ${keptCount} traité${keptCount > 1 ? "s" : ""} depuis moins de 90 jours` : "",
					"."
				]
			})
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "space-y-5",
			children: [fresh.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"data-testid": "no-impression-fresh",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2 mb-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "text-sm font-semibold",
						children: [
							"Moins de ",
							30,
							" jours : ",
							fresh.length,
							" · pousser l'adresse aux moteurs"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: pushAll,
						disabled: bulkBusy,
						size: "sm",
						className: "min-h-11 sm:min-h-9",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-3.5 w-3.5 mr-1.5" }), bulkBusy ? "Envoi…" : "Tout pousser via IndexNow"]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "text-sm",
					children: fresh.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-center justify-between gap-2 border-b border-border/40 py-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: `https://guardiens.fr/actualites/${a.slug}`,
								target: "_blank",
								rel: "noreferrer",
								className: "font-mono text-xs truncate hover:underline flex-1 min-w-0",
								children: ["/actualites/", a.slug]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted-foreground shrink-0",
								children: dateOf(a)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "outline",
								onClick: () => pushOne(a.slug),
								disabled: busy === a.slug || bulkBusy,
								className: "min-h-11 sm:min-h-9",
								children: busy === a.slug ? "…" : "Pousser"
							})
						]
					}, a.slug))
				})]
			}), old.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"data-testid": "no-impression-old",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "text-sm font-semibold mb-1",
						children: [
							"Plus de ",
							30,
							" jours : ",
							old.length,
							" · rediriger, sortir de l'index ou garder"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground mb-2",
						children: "Touchez un article pour choisir. Chaque geste se confirme d'un clic et s'inscrit au journal."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "text-sm max-h-[28rem] overflow-y-auto",
						children: old.map((a) => {
							const open = openSlug === a.slug;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "border-b border-border/40",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"aria-expanded": open,
									onClick: () => {
										setOpenSlug(open ? null : a.slug);
										setTarget("");
									},
									className: "w-full min-h-11 flex items-center justify-between gap-2 text-left",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-mono text-xs truncate flex-1 min-w-0",
										children: ["/actualites/", a.slug]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs text-muted-foreground shrink-0",
										children: dateOf(a)
									})]
								}), open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "pb-3 space-y-2",
									"data-testid": "no-impression-choices",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-medium",
											children: a.title
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-col sm:flex-row gap-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													className: "sr-only",
													htmlFor: `cible-${a.slug}`,
													children: "Article cible de la redirection"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
													id: `cible-${a.slug}`,
													value: target,
													onChange: (e) => setTarget(e.target.value),
													className: "min-h-11 flex-1 min-w-0 rounded-md border border-input bg-background px-2 text-sm",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "",
														children: "Rediriger vers un article vu par Google…"
													}), targets.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
														value: t.slug,
														children: [
															t.title,
															" (",
															t.impressions.toLocaleString("fr-FR"),
															" impressions)"
														]
													}, t.slug))]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													className: "min-h-11",
													disabled: !target || busy === a.slug,
													onClick: () => redirect(a.slug),
													children: "Rediriger"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap gap-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "outline",
													className: "min-h-11",
													disabled: busy === a.slug,
													onClick: () => noindex(a.slug),
													children: "Sortir de l'index"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "outline",
													className: "min-h-11",
													disabled: busy === a.slug,
													onClick: () => keep(a.slug),
													children: "Garder"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "ghost",
													className: "min-h-11",
													asChild: true,
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
														href: `https://guardiens.fr/actualites/${a.slug}`,
														target: "_blank",
														rel: "noreferrer",
														children: "Lire l'article"
													})
												})
											]
										})
									]
								})]
							}, a.slug);
						})
					})
				]
			})]
		})]
	});
}
var verdictColor = (v) => {
	if (!v) return "secondary";
	if (v === "PASS") return "default";
	if (v === "NEUTRAL") return "secondary";
	if (v === "PARTIAL") return "outline";
	return "destructive";
};
function UrlInspectionCard() {
	const [url, setUrl] = (0, import_react.useState)("https://guardiens.fr/");
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [data, setData] = (0, import_react.useState)(null);
	async function inspect() {
		setLoading(true);
		setData(null);
		try {
			const { data: res, error } = await supabase.functions.invoke("gsc-url-inspect", { body: { url } });
			if (error) setData({ error: error.message });
			else setData(res);
		} catch (e) {
			setData({ error: e instanceof Error ? e.message : String(e) });
		} finally {
			setLoading(false);
		}
	}
	const idx = data?.result?.inspectionResult?.indexStatusResult;
	const mob = data?.result?.inspectionResult?.mobileUsabilityResult;
	const rich = data?.result?.inspectionResult?.richResultsResult;
	const link = data?.result?.inspectionResult?.inspectionResultLink;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
		className: "pb-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
			className: "text-lg flex items-center gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4 text-primary" }), "URL Inspection (GSC)"]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground",
			children: "Verdict d'indexation Google en temps réel pour une URL précise. Quota: 2 000 requêtes/jour."
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					value: url,
					onChange: (e) => setUrl(e.target.value),
					placeholder: "https://guardiens.fr/...",
					className: "font-mono text-xs"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: inspect,
					disabled: loading || !url,
					children: loading ? "…" : "Inspecter"
				})]
			}),
			data?.error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-destructive",
				children: data.error
			}),
			idx && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
								variant: verdictColor(idx.verdict),
								children: ["Verdict: ", idx.verdict ?? "·"]
							}),
							idx.coverageState && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "outline",
								children: idx.coverageState
							}),
							idx.robotsTxtState && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
								variant: "outline",
								children: ["robots: ", idx.robotsTxtState]
							}),
							idx.indexingState && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "outline",
								children: idx.indexingState
							}),
							idx.pageFetchState && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
								variant: "outline",
								children: ["fetch: ", idx.pageFetchState]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
						className: "text-xs grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-muted-foreground",
						children: [
							idx.lastCrawlTime && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
									className: "inline font-medium",
									children: "Dernière exploration:"
								}),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "inline",
									children: new Date(idx.lastCrawlTime).toLocaleString("fr-FR")
								})
							] }),
							idx.crawledAs && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
									className: "inline font-medium",
									children: "Crawlé en:"
								}),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "inline",
									children: idx.crawledAs
								})
							] }),
							idx.googleCanonical && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "sm:col-span-2 truncate",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
										className: "inline font-medium",
										children: "Canonical Google:"
									}),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
										className: "inline font-mono",
										children: idx.googleCanonical
									})
								]
							}),
							idx.userCanonical && idx.userCanonical !== idx.googleCanonical && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "sm:col-span-2 truncate",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
										className: "inline font-medium",
										children: "Canonical déclaré:"
									}),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
										className: "inline font-mono",
										children: idx.userCanonical
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2 pt-1",
						children: [
							mob?.verdict && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
								variant: verdictColor(mob.verdict),
								children: ["Mobile: ", mob.verdict]
							}),
							rich?.verdict && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
								variant: verdictColor(rich.verdict),
								children: ["Rich results: ", rich.verdict]
							}),
							rich?.detectedItems?.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
								variant: "secondary",
								children: [
									d.richResultType,
									" (",
									d.items?.length ?? 0,
									")"
								]
							}, i))
						]
					}),
					link && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: link,
						target: "_blank",
						rel: "noreferrer noopener",
						className: "text-xs text-primary hover:underline inline-flex items-center gap-1",
						children: ["Voir dans Search Console ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-3 w-3" })]
					})
				]
			})
		]
	})] });
}
/**
* Lot SEO-B : règles de l'onglet SEO et IA de /admin/traffic, pures et testées.
* Le type de page suit la même règle que public.seob_page_template
* (drizzle/migrations/0172_seob_arrivees.sql).
*/
var PAGE_TEMPLATE_LABELS = {
	accueil: "Accueil",
	articles: "Articles",
	villes: "Villes",
	departements: "Départements",
	races: "Races",
	guides: "Guides",
	associations: "Associations",
	fiches_gardien: "Fiches gardien",
	annonces: "Annonces",
	entraide: "Entraide",
	autres: "Autres pages"
};
var PREFIXES = [
	["/actualites/", "articles"],
	["/articles/", "articles"],
	["/house-sitting/", "villes"],
	["/departement/", "departements"],
	["/races/", "races"],
	["/guides/", "guides"],
	["/associations/", "associations"],
	["/gardiens/", "fiches_gardien"],
	["/annonces/", "annonces"],
	["/sits/", "annonces"],
	["/petites-missions/", "entraide"]
];
/** Type d'une page du site. Une page d'index (/house-sitting) compte en « autres ». */
function pageTemplate(urlOrPath) {
	const p = pagePath(urlOrPath);
	if (p === "/" || p === "") return "accueil";
	for (const [prefix, t] of PREFIXES) if (p.startsWith(prefix) && p.length > prefix.length) return t;
	return "autres";
}
/** Chemins des adresses d'un sitemap XML (balises loc). */
function sitemapPaths(xml) {
	const out = [];
	const re = /<loc>\s*([^<\s]+)\s*<\/loc>/g;
	let m;
	while (m = re.exec(xml)) out.push(pagePath(m[1]));
	return out;
}
/** Ordre d'affichage fixe : ce qui compte pour la garde d'abord. */
var TEMPLATE_ORDER = [
	"accueil",
	"villes",
	"departements",
	"articles",
	"guides",
	"races",
	"fiches_gardien",
	"annonces",
	"associations",
	"entraide",
	"autres"
];
/** Lot SEO-B : où Google nous voit, par type de page. */
function templateTable(sitemap, totals) {
	const rows = /* @__PURE__ */ new Map();
	const get = (t) => {
		let r = rows.get(t);
		if (!r) {
			r = {
				template: t,
				inSitemap: 0,
				seen: 0,
				seenInSitemap: 0,
				offSitemap: 0,
				impressions: 0,
				clicks: 0,
				ctr: 0,
				unseen: []
			};
			rows.set(t, r);
		}
		return r;
	};
	const inSitemap = new Set(sitemap);
	for (const path of inSitemap) {
		const r = get(pageTemplate(path));
		r.inSitemap++;
		if (!((totals.get(path)?.impressions ?? 0) > 0)) r.unseen.push(path);
	}
	for (const [path, t] of totals) {
		if (t.impressions <= 0) continue;
		const r = get(pageTemplate(path));
		r.seen++;
		if (inSitemap.has(path)) r.seenInSitemap++;
		else r.offSitemap++;
		r.impressions += t.impressions;
		r.clicks += t.clicks;
	}
	for (const r of rows.values()) {
		r.ctr = r.impressions > 0 ? r.clicks / r.impressions : 0;
		r.unseen.sort();
	}
	return TEMPLATE_ORDER.filter((t) => rows.has(t)).map((t) => rows.get(t));
}
/** Requêtes de marque : le nom du site, avec ou sans fautes courantes. */
var BRAND_QUERY = /guard(?:i|ia)?ens?\b|guardien\.fr|guardiens\.fr/i;
function isBrandQuery(q) {
	return BRAND_QUERY.test(q);
}
/**
* Lot SEO-B : clics hors marque = clics totaux moins clics des requêtes de
* marque (les requêtes anonymisées par Google restent dans le hors marque).
*/
function nonBrandClicks(totalClicks, queries) {
	const brand = queries.filter((q) => isBrandQuery(q.query)).reduce((s, q) => s + q.clicks, 0);
	return Math.max(0, totalClicks - brand);
}
/**
* Lot SEO-B : requêtes à portée de la première page (position 5 à 20,
* 100 impressions au moins), hors marque, des plus vues aux moins vues,
* avec la page qui ressort quand elle est connue.
*/
function strikingQueries(queries, topPages, limit = 8) {
	return queries.filter((q) => !isBrandQuery(q.query) && q.impressions >= 100 && q.position >= 5 && q.position <= 20).sort((a, b) => b.impressions - a.impressions).slice(0, limit).map((q) => ({
		...q,
		page: topPages?.[q.query] ? pagePath(topPages[q.query]) : null
	}));
}
/** Lecture tolérante de admin_landing_outcomes : tout champ manquant vaut 0. */
function readLandingOutcomes(raw) {
	const obj = raw ?? {};
	const num = (v) => typeof v === "number" ? v : Number(v ?? 0) || 0;
	return {
		templates: (obj.templates ?? []).map((r) => {
			const x = r;
			const t = String(x.template ?? "autres");
			return {
				template: t in PAGE_TEMPLATE_LABELS ? t : "autres",
				visits: num(x.visits),
				signups: num(x.signups),
				published_members: num(x.published_members)
			};
		}),
		pages: (obj.pages ?? []).map((r) => {
			const x = r;
			return {
				path: String(x.path ?? "") || "/",
				visits: num(x.visits),
				signups: num(x.signups),
				published_members: num(x.published_members)
			};
		})
	};
}
/** Position moyenne : écart en places entre deux périodes (positif = recul). */
function positionDelta(current, previous) {
	if (!previous || !current) return null;
	return Math.round((current - previous) * 10) / 10;
}
var pct = (x) => `${(x * 100).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} %`;
var TH = "py-2 px-2 text-xs font-medium text-muted-foreground text-right";
var TD = "py-2.5 px-2 text-sm text-right tabular-nums";
function SeoGoogleKpis({ current, previous, period, queries }) {
	const change = (c, p) => p > 0 ? (c - p) / p * 100 : null;
	const clicksChange = change(current.clicks, previous.clicks);
	const impChange = change(current.impressions, previous.impressions);
	const delta = positionDelta(current.position, previous.position);
	const nonBrand = queries ? nonBrandClicks(current.clicks, queries) : null;
	const tile = (label, value, sub, tone = "flat", testid) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border bg-card p-4",
		"data-testid": testid,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-heading text-2xl font-semibold mt-1",
				children: value
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: `text-xs mt-1 ${tone === "up" ? "text-success" : tone === "down" ? "text-destructive" : "text-muted-foreground"}`,
				children: sub
			})
		]
	});
	const signed = (n) => `${n > 0 ? "+" : ""}${n.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} %`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-3",
		"data-testid": "seo-google-kpis",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
			className: "text-lg font-semibold text-foreground",
			children: ["Google, ", period]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-2 lg:grid-cols-4 gap-3",
			children: [
				tile("Clics", fmtInt(current.clicks), clicksChange === null ? "période précédente vide" : `${signed(clicksChange)} sur la période précédente`, clicksChange === null ? "flat" : clicksChange >= 0 ? "up" : "down"),
				tile("Impressions", fmtInt(current.impressions), impChange === null ? "période précédente vide" : signed(impChange), impChange === null ? "flat" : impChange >= 0 ? "up" : "down"),
				tile("Position moyenne", current.position.toLocaleString("fr-FR", { maximumFractionDigits: 1 }), delta === null ? "plus bas = mieux" : delta > 0 ? `en recul de ${delta.toLocaleString("fr-FR")} place${delta >= 2 ? "s" : ""}` : delta < 0 ? `en progrès de ${(-delta).toLocaleString("fr-FR")} place${-delta >= 2 ? "s" : ""}` : "stable", delta === null || delta === 0 ? "flat" : delta > 0 ? "down" : "up"),
				tile("Clics hors marque", nonBrand === null ? "·" : fmtInt(nonBrand), nonBrand === null ? "lu au prochain rafraîchissement des données" : `${pct(current.clicks > 0 ? nonBrand / current.clicks : 0)} des clics, hors « guardiens »`, "flat", "seo-non-brand")
			]
		})]
	});
}
function SeoTemplatesCard({ totals, period }) {
	const [sitemap, setSitemap] = (0, import_react.useState)(null);
	const [failed, setFailed] = (0, import_react.useState)(false);
	const [open, setOpen] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		fetch("/sitemap.xml", { cache: "no-store" }).then((r) => r.ok ? r.text() : Promise.reject(/* @__PURE__ */ new Error(`sitemap ${r.status}`))).then((xml) => {
			if (!cancelled) setSitemap(sitemapPaths(xml));
		}).catch((e) => {
			if (!cancelled) {
				setFailed(true);
				reportAdminReadError("Trafic : sitemap", e);
			}
		});
		return () => {
			cancelled = true;
		};
	}, []);
	const rows = (0, import_react.useMemo)(() => templateTable(sitemap ?? [], totals), [sitemap, totals]);
	const unseenVilles = rows.find((r) => r.template === "villes")?.unseen.length ?? 0;
	const unseenFiches = rows.find((r) => r.template === "fiches_gardien")?.unseen.length ?? 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		"data-testid": "seo-templates",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
			className: "pb-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-lg",
				children: "Où Google nous voit, par type de page"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted-foreground",
				children: [
					"Pages vues au moins une fois par Google (",
					period,
					"), sur les pages du sitemap. Touchez une ligne pour voir ses pages jamais vues."
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [
			failed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Sitemap illisible pour le moment : la colonne « sitemap » reste vide."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full border-collapse",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-b",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "col",
								className: `${TH} text-left`,
								children: "Type de page"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "col",
								className: TH,
								children: "Vues par Google"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "col",
								className: `${TH} hidden sm:table-cell`,
								children: "Impressions"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "col",
								className: TH,
								children: "Clics"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "col",
								className: `${TH} hidden sm:table-cell`,
								children: "Taux de clic"
							})
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: rows.map((r) => {
						const weak = r.inSitemap >= 20 && r.unseen.length / r.inSitemap > .5;
						const expanded = open === r.template;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FragmentRow, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: `border-b ${weak ? "bg-warning-soft" : ""}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-1 px-2 text-sm text-left",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "min-h-11 text-left font-medium hover:underline disabled:no-underline disabled:cursor-default",
										"aria-expanded": expanded,
										disabled: r.unseen.length === 0,
										onClick: () => setOpen(expanded ? null : r.template),
										children: PAGE_TEMPLATE_LABELS[r.template]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: `${TD} ${weak ? "font-semibold" : ""}`,
									children: [sitemap ? `${r.seenInSitemap} / ${r.inSitemap}` : r.seen, sitemap && r.offSitemap > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "block text-[11px] font-normal text-muted-foreground",
										children: [
											"+ ",
											r.offSitemap,
											" hors sitemap"
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: `${TD} hidden sm:table-cell`,
									children: fmtInt(r.impressions)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: TD,
									children: fmtInt(r.clicks)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: `${TD} hidden sm:table-cell`,
									children: pct(r.ctr)
								})
							]
						}), expanded && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
							className: "border-b bg-muted/30",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								colSpan: 5,
								className: "py-2 px-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground mb-1",
									children: [
										r.unseen.length,
										" page",
										r.unseen.length > 1 ? "s" : "",
										" du sitemap sans impression :"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "text-xs font-mono max-h-56 overflow-y-auto space-y-0.5",
									children: r.unseen.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: p,
										target: "_blank",
										rel: "noreferrer",
										className: "hover:underline",
										children: p
									}) }, p))
								})]
							})
						})] }, r.template);
					}) })]
				})
			}),
			sitemap && (unseenVilles > 0 || unseenFiches > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm mt-3",
				"data-testid": "seo-templates-summary",
				children: [
					unseenVilles,
					" page",
					unseenVilles > 1 ? "s" : "",
					" villes et ",
					unseenFiches,
					" fiche",
					unseenFiches > 1 ? "s" : "",
					" gardien sans aucune impression sur la période."
				]
			})
		] })]
	});
}
function FragmentRow({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
}
function parisDayOffset(days) {
	return (/* @__PURE__ */ new Date(Date.now() - days * 864e5)).toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" });
}
function LandingOutcomesCard({ channel, title, intro, testid }) {
	const [data, setData] = (0, import_react.useState)(null);
	const [failed, setFailed] = (0, import_react.useState)(false);
	const [byPage, setByPage] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		supabase.rpc("admin_landing_outcomes", {
			p_from: parisDayOffset(29),
			p_to: parisDayOffset(0),
			p_channel: channel
		}).then(({ data: raw, error }) => {
			if (cancelled) return;
			if (error) {
				setFailed(true);
				reportAdminReadError(`Trafic : arrivées ${channel}`, error);
				return;
			}
			setData(readLandingOutcomes(raw));
		});
		return () => {
			cancelled = true;
		};
	}, [channel]);
	const rows = data ? byPage ? data.pages.map((p) => ({
		key: p.path,
		label: p.path,
		visits: p.visits,
		signups: p.signups,
		published: p.published_members
	})) : data.templates.map((t) => ({
		key: t.template,
		label: PAGE_TEMPLATE_LABELS[t.template],
		visits: t.visits,
		signups: t.signups,
		published: t.published_members
	})) : [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		"data-testid": testid,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
			className: "pb-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-lg",
				children: title
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: intro
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: failed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: "Lecture impossible pour le moment."
		}) : !data ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: "…"
		}) : rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: "Aucune arrivée sur la période."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex gap-2 mb-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				"aria-pressed": !byPage,
				onClick: () => setByPage(false),
				className: `min-h-11 px-3 rounded-full text-sm ${!byPage ? "bg-primary text-primary-foreground" : "bg-muted"}`,
				children: "Par type de page"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				"aria-pressed": byPage,
				onClick: () => setByPage(true),
				className: `min-h-11 px-3 rounded-full text-sm ${byPage ? "bg-primary text-primary-foreground" : "bg-muted"}`,
				children: "Par page"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "overflow-x-auto",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "w-full border-collapse",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
					className: "border-b",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							className: `${TH} text-left`,
							children: "Arrivée sur"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							className: TH,
							children: "Visites"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							className: TH,
							children: "Inscrits"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							className: `${TH} hidden sm:table-cell`,
							children: "Avec une annonce de garde"
						})
					]
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
					className: "border-b",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: `${TD} text-left ${byPage ? "font-mono text-xs break-all" : ""}`,
							children: r.label
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: TD,
							children: fmtInt(r.visits)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: `${TD} ${r.signups > 0 ? "font-semibold" : ""}`,
							children: fmtInt(r.signups)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: `${TD} hidden sm:table-cell`,
							children: fmtInt(r.published)
						})
					]
				}, r.key)) })]
			})
		})] }) })]
	});
}
function StrikingQueriesCard({ queries, topPages }) {
	const rows = queries ? strikingQueries(queries, topPages) : [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		"data-testid": "seo-striking",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
			className: "pb-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-lg",
				children: "À portée de la première page"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted-foreground",
				children: [
					"Requêtes hors marque en position ",
					5,
					" à ",
					20,
					", vues ",
					100,
					" fois au moins, avec la page qui ressort. Le levier : enrichir cette page, son titre ou sa description."
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: !queries ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: "Requêtes lues au prochain rafraîchissement des données."
		}) : rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: "Aucune requête dans cette zone sur la période."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "overflow-x-auto",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "w-full border-collapse",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
					className: "border-b",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							className: `${TH} text-left`,
							children: "Requête"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							className: TH,
							children: "Impressions"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							className: TH,
							children: "Position"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							className: `${TH} hidden sm:table-cell`,
							children: "Clics"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							className: `${TH} text-left hidden md:table-cell`,
							children: "Page qui ressort"
						})
					]
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: rows.map((q) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
					className: "border-b align-top",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
							className: `${TD} text-left`,
							children: [q.query, q.page && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block md:hidden text-xs font-mono text-muted-foreground break-all",
								children: q.page
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: TD,
							children: fmtInt(q.impressions)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: TD,
							children: q.position.toLocaleString("fr-FR", { maximumFractionDigits: 1 })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: `${TD} hidden sm:table-cell`,
							children: fmtInt(q.clicks)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: `${TD} text-left hidden md:table-cell font-mono text-xs break-all`,
							children: q.page ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: q.page,
								target: "_blank",
								rel: "noreferrer",
								className: "hover:underline",
								children: q.page
							}) : "·"
						})
					]
				}, q.query)) })]
			})
		}) })]
	});
}
var ENGINE_LABELS = {
	chatgpt: "ChatGPT",
	perplexity: "Perplexity",
	gemini: "Gemini",
	copilot: "Copilot",
	claude: "Claude",
	mistral: "Mistral",
	iask: "iAsk",
	phind: "Phind",
	poe: "Poe",
	huggingface: "Hugging Face",
	writesonic: "Writesonic",
	other: "Autre IA"
};
var AiAcquisitionCard = () => {
	const [stats, setStats] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		let mounted = true;
		(async () => {
			try {
				const since = (/* @__PURE__ */ new Date(Date.now() - 2592e6)).toISOString();
				const rows = (await supabase.from("analytics_events").select("user_id, metadata, created_at").eq("event_type", "ai_referral_landing").gte("created_at", since)).data ?? [];
				const counts = /* @__PURE__ */ new Map();
				const users = /* @__PURE__ */ new Set();
				let total = 0;
				for (const r of rows) {
					const meta = r.metadata ?? {};
					if (meta.attribution === "identified") {
						if (r.user_id) users.add(r.user_id);
						continue;
					}
					total++;
					const engine = typeof meta.engine === "string" ? meta.engine : "other";
					counts.set(engine, (counts.get(engine) ?? 0) + 1);
					if (r.user_id) users.add(r.user_id);
				}
				let signups = 0;
				if (users.size > 0) {
					const { data: conv } = await supabase.from("analytics_events").select("user_id").in("event_type", ["signup_form_submitted", "onboarding_completed"]).in("user_id", Array.from(users)).gte("created_at", since);
					signups = new Set((conv ?? []).map((c) => c.user_id).filter(Boolean)).size;
				}
				if (!mounted) return;
				setStats({
					total,
					byEngine: Array.from(counts.entries()).map(([engine, count]) => ({
						engine,
						count
					})).sort((a, b) => b.count - a.count),
					identifiedUsers: users.size,
					signups,
					conversionRate: total > 0 ? signups / total * 100 : 0
				});
			} finally {
				if (mounted) setLoading(false);
			}
		})();
		return () => {
			mounted = false;
		};
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Acquisition IA" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-muted-foreground mt-1",
		children: "Pages ouvertes depuis un assistant IA sur 30 jours glissants : une même visite en compte plusieurs. Les visites comptées une fois (depuis le 13/11/2026) et les inscrits qu'elles donnent se lisent dans le tableau « Pages d'arrivée des assistants IA » plus bas."
	})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
		className: "space-y-4",
		children: loading || !stats ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3",
			children: Array.from({ length: 5 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-20 rounded-lg" }, i))
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: "Pages ouvertes depuis une IA",
					value: stats.total,
					hint: "30 derniers jours, plusieurs par visite"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: "Visiteurs identifiés",
					value: stats.identifiedUsers,
					hint: "rattachés à un compte"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: "Visiteurs IA retrouvés au compte",
					value: stats.signups,
					hint: "inscription ou accueil terminé, anciens membres compris"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: "Part retrouvée au compte",
					value: stats.conversionRate,
					suffix: " %",
					decimals: 1
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2",
			children: "Répartition par moteur"
		}), stats.byEngine.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: "Aucun atterrissage IA enregistré sur la période."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3",
			children: stats.byEngine.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
				label: ENGINE_LABELS[e.engine] ?? adminLabel(e.engine),
				value: e.count,
				hint: `${(e.count / Math.max(stats.total, 1) * 100).toFixed(0)} % du trafic IA`
			}, e.engine))
		})] })] })
	})] });
};
var Stat = ({ label, value, hint, suffix, decimals = 0 }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "rounded-lg border bg-card p-3",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground leading-tight",
			children: label
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text-2xl font-semibold mt-1",
			children: [value.toLocaleString("fr-FR", {
				minimumFractionDigits: decimals,
				maximumFractionDigits: decimals
			}), suffix]
		}),
		hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[11px] text-muted-foreground mt-1",
			children: hint
		})
	]
});
/**
* Lot SEO-A : articles publiés avec leur statut Google (indexable, redirigé,
* noindex, canonique ailleurs), lus une seule fois pour tout l'onglet SEO.
* Mêmes sources que le sitemap : articles.noindex, articles.canonical_url,
* table redirects (scope article).
*/
function useSeoArticles() {
	const [articles, setArticles] = (0, import_react.useState)(null);
	const [allSlugs, setAllSlugs] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		const load = async () => {
			const [art, red] = await Promise.all([supabase.from("articles").select("slug, title, category, published, published_at, created_at, noindex, canonical_url").order("id").range(0, 9999), supabase.from("redirects").select("slug_from").eq("scope", "article").range(0, 9999)]);
			if (cancelled) return;
			if (art.error) {
				reportAdminReadError("Trafic : articles publiés", art.error);
				return;
			}
			if (red.error) reportAdminReadError("Trafic : redirections d'articles", red.error);
			const redirected = new Set((red.data ?? []).map((r) => r.slug_from));
			const rows = art.data ?? [];
			setAllSlugs(new Set(rows.map((a) => a.slug)));
			setArticles(rows.filter((a) => a.published).map((a) => ({
				slug: a.slug,
				title: a.title ?? a.slug,
				category: a.category ?? "",
				published_at: a.published_at,
				created_at: a.created_at,
				status: articleIndexStatus(a, redirected)
			})));
		};
		load();
		return () => {
			cancelled = true;
		};
	}, []);
	return {
		articles,
		allSlugs
	};
}
/**
* Lot TRF-5 (15/11/2026) : journal des actions SEO. Ce qui a été changé, les
* clics du relevé d'avant, et ceux du relevé pris quatre semaines plus tard
* (seo_gsc_snapshots, un relevé par semaine).
*/
var fmt = (n) => new Intl.NumberFormat("fr-FR").format(n);
function SeoActionJournal({ log }) {
	const rows = log.filter((e) => e.kind !== "indexnow" && !(e.kind === "traite" && e.note === "Article gardé tel quel")).slice(0, 20);
	const { data: points = [] } = useSeoSnapshotPoints(rows.map((r) => r.path));
	if (rows.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		"data-testid": "seo-journal",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
			className: "text-lg",
			children: "Journal des actions"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground",
			children: "Ce qui a été changé, et les clics Google avant puis quatre semaines après (relevé hebdomadaire de Search Console, fenêtre de 28 jours)."
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
			className: "overflow-x-auto",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "w-full text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
					className: "border-b text-xs text-muted-foreground",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							className: "py-2 pr-2 text-left font-medium",
							children: "Action"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							className: "py-2 px-2 text-right font-medium",
							children: "Avant"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							className: "py-2 pl-2 text-right font-medium",
							children: "Après"
						})
					]
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: rows.map((e) => {
					const ba = clicksBeforeAfter(e, points);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-b last:border-b-0 align-top",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "py-2 pr-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-medium",
									children: [
										frDay(e.created_at),
										" · ",
										SEO_ACTION_LABELS[e.kind]
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "block text-xs text-muted-foreground break-all",
									children: [e.path, e.note ? ` · ${e.note}` : ""]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 px-2 text-right tabular-nums whitespace-nowrap",
								children: ba.before !== null ? `${fmt(ba.before)} clic${ba.before > 1 ? "s" : ""}` : "relevé à venir"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 pl-2 text-right tabular-nums whitespace-nowrap",
								children: ba.after !== null ? `${fmt(ba.after)} clic${ba.after > 1 ? "s" : ""}` : `le ${frDay(reviewDate(e.created_at))}`
							})
						]
					}, e.id);
				}) })]
			})
		})]
	});
}
function downloadCsv(filename, rows) {
	const head = "key,clicks,impressions,ctr,position\n";
	const body = rows.map((r) => {
		return `"${(r.keys?.[0] ?? "").replace(/"/g, "\"\"")}",${r.clicks},${r.impressions},${(r.ctr * 100).toFixed(2)},${r.position.toFixed(1)}`;
	}).join("\n");
	const blob = new Blob([head + body], { type: "text/csv;charset=utf-8" });
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = filename;
	a.click();
	URL.revokeObjectURL(url);
}
var AdminSEO = ({ extraTools } = {}) => {
	const { data: seoData, loading, error, refresh } = useSeoData();
	const [refreshing, setRefreshing] = (0, import_react.useState)(false);
	const { articles: seoArticles } = useSeoArticles();
	const { data: actionLog = [] } = useSeoActionLog();
	const nextReviewDate = nextReview(actionLog);
	const publishedArticles = seoArticles ?? [];
	const [bingPeriod, setBingPeriod] = (0, import_react.useState)(28);
	const handleRefresh = async () => {
		setRefreshing(true);
		await refresh();
		setRefreshing(false);
	};
	if (!loading && error === "GOOGLE_SERVICE_ACCOUNT_JSON not configured") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-heading text-2xl font-bold tracking-tight text-foreground",
			children: "Dashboard SEO"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
			className: "border-warning",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "py-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-6 w-6 text-warning shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-semibold mb-2",
						children: "Configuration requise"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
						className: "text-sm text-muted-foreground space-y-1 list-decimal pl-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Créer un compte de service Google Cloud" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Activer les API Search Console et Analytics Data" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Ajouter le compte de service en lecteur dans GSC et GA4" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Stocker la clé JSON dans le secret ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
								className: "bg-muted px-1 rounded",
								children: "GOOGLE_SERVICE_ACCOUNT_JSON"
							})] })
						]
					})] })]
				})
			})
		})]
	});
	const ga4 = seoData?.ga4;
	const gsc = seoData?.gsc;
	const gscAvailable = gsc && (gsc.current.clicks > 0 || gsc.current.impressions > 0);
	const allGscPages = pagesFromSeo(gsc);
	const pageTotals = aggregatePages(allGscPages);
	const pagePositions = positionsFromTopPages([...(gsc?.allPages ?? []).filter((p) => typeof p.position === "number").map((p) => ({
		keys: [p.page],
		position: p.position,
		ctr: p.impressions > 0 ? p.clicks / p.impressions : 0
	})), ...gsc?.topPages ?? []]);
	const seoActions = seoArticles ? priorityActions(seoArticles, pageTotals, pagePositions) : [];
	const topArticleRows = seoArticles ? topArticles(seoArticles, pageTotals, pagePositions) : [];
	const organic = organicSessions(ga4?.channels);
	const gscPeriod = periodLabel(seoData?.period?.gscStart, seoData?.period?.gscEnd, "Période GSC");
	const ga4Period = periodLabel(seoData?.period?.ga4Start, seoData?.period?.ga4End, "Période GA4");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBar, {
				data: seoData,
				loading,
				refreshing,
				onRefresh: handleRefresh
			}),
			loading && !seoData && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-8 text-muted-foreground text-center",
				children: "Chargement des données SEO…"
			}),
			error && !seoData && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				className: "border-destructive",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
					className: "py-6 text-sm text-destructive",
					children: error
				})
			}),
			gscAvailable && gsc && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabSynthesis, {
				testid: "seo-synthesis",
				phrase: seoPhrase({
					clicks: gsc.current.clicks,
					previousClicks: gsc.previous?.clicks ?? null,
					nonBrand: nonBrandClicks(gsc.current.clicks, gsc.allQueries ?? []),
					period: gscPeriod,
					treated: recentActionsByPath(actionLog).size,
					nextReview: nextReviewDate ? frDay(nextReviewDate) : null
				}),
				kpis: [
					{
						label: "Clics",
						value: fmtInt(gsc.current.clicks)
					},
					{
						label: "Impressions",
						value: fmtInt(gsc.current.impressions)
					},
					{
						label: "Position",
						value: gsc.current.position.toLocaleString("fr-FR", { maximumFractionDigits: 1 })
					}
				]
			}),
			gscAvailable && seoArticles && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PriorityActions, {
				actions: seoActions,
				log: actionLog
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoImpressionActionable, {
				publishedArticles,
				pages: gscAvailable ? allGscPages : void 0,
				totals: pageTotals,
				log: actionLog
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeoActionJournal, { log: actionLog }),
			gscAvailable && gsc && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
				className: "rounded-2xl border bg-card px-4",
				"data-testid": "seo-detail-google",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
					className: "min-h-11 flex items-center text-base font-semibold cursor-pointer",
					children: "Chiffres Google et types de page"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-6 pb-4 pt-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeoGoogleKpis, {
						current: gsc.current,
						previous: gsc.previous,
						period: gscPeriod,
						queries: gsc.allQueries
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeoTemplatesCard, {
						totals: pageTotals,
						period: gscPeriod
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
				className: "rounded-2xl border bg-card px-4",
				"data-testid": "seo-detail-landings",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
					className: "min-h-11 flex items-center text-base font-semibold cursor-pointer",
					children: "Ce que Google et les assistants IA font venir"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-6 pb-4 pt-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LandingOutcomesCard, {
						channel: "recherche_naturelle",
						title: "Ce que Google fait venir",
						intro: "Visites arrivées depuis Google sur 30 jours et ce qu'elles deviennent, par page d'arrivée (même règle que l'onglet Leads ; visites suivies depuis le 13/11/2026, inscrits depuis le 12/11/2026).",
						testid: "seo-landings-google"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "space-y-4",
						"data-testid": "seo-ai",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-lg font-semibold text-foreground border-b pb-2",
								children: "Assistants IA"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AiAcquisitionCard, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LandingOutcomesCard, {
								channel: "ia",
								title: "Pages d'arrivée des assistants IA",
								intro: "Visites arrivées depuis ChatGPT, Perplexity, Gemini ou Claude sur 30 jours, par page d'arrivée, et les inscrits qu'elles donnent.",
								testid: "seo-landings-ia"
							})
						]
					})]
				})]
			}),
			gscAvailable && gsc && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
				className: "rounded-2xl border bg-card px-4",
				"data-testid": "seo-detail-queries",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
					className: "min-h-11 flex items-center text-base font-semibold cursor-pointer",
					children: "Requêtes à portée de la première page"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pb-4 pt-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StrikingQueriesCard, {
						queries: gsc.allQueries,
						topPages: gsc.queryTopPages
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
				className: "rounded-2xl border bg-card px-4",
				"data-testid": "seo-tools",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
					className: "min-h-11 flex items-center text-base font-semibold cursor-pointer",
					children: "Outils et autres sources : GA4, Bing, IndexNow, inspection d'URL, requêtes et articles détaillés"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-6 pb-4 pt-2",
					children: [
						extraTools,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
							title: "Sessions organiques",
							icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "h-4 w-4 text-primary" }),
							value: organic !== null ? fmtInt(organic) : "·",
							subtitle: `${ga4Period} · canal Organic Search · GA4, visiteurs qui acceptent la mesure`
						}),
						ga4 && ga4.current.sessionsByDay.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
							className: "pb-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
								className: "text-sm font-medium text-muted-foreground",
								children: [
									"Sessions GA4 par jour (",
									ga4Period,
									")"
								]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-32 flex items-end gap-[2px]",
							children: ga4.current.sessionsByDay.map((d, i) => {
								const max = Math.max(...ga4.current.sessionsByDay.map((x) => x.sessions), 1);
								const height = d.sessions / max * 100;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex-1 bg-primary/60 hover:bg-primary rounded-t transition-colors relative group cursor-default",
									style: { height: `${Math.max(2, height)}%` },
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "absolute -top-10 left-1/2 -translate-x-1/2 bg-foreground text-background text-[10px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10",
										children: [
											d.date.replace(/(\d{4})(\d{2})(\d{2})/, "$3/$2"),
											", ",
											d.sessions
										]
									})
								}, i);
							})
						}) })] }),
						gscAvailable && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TopArticlesTable, { rows: topArticleRows }),
						gsc && gsc.topQueries && gsc.topQueries.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
							className: "flex flex-row items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
								className: "text-lg",
								children: "Top 10 requêtes Google"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									size: "sm",
									onClick: () => downloadCsv("gsc-queries.csv", gsc.topQueries),
									children: "Export CSV"
								}), gsc.topPages && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									size: "sm",
									onClick: () => downloadCsv("gsc-pages.csv", gsc.topPages),
									children: "Export pages"
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GSCQueriesTable, { rows: gsc.topQueries }) })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-3 flex-wrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: "Période Bing"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ToggleGroup, {
								type: "single",
								size: "sm",
								value: String(bingPeriod),
								onValueChange: (v) => v && setBingPeriod(Number(v)),
								className: "border rounded-md",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToggleGroupItem, {
										value: "7",
										className: "text-xs px-3",
										children: "7j"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToggleGroupItem, {
										value: "28",
										className: "text-xs px-3",
										children: "28j"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToggleGroupItem, {
										value: "90",
										className: "text-xs px-3",
										children: "90j"
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BingKpiRow, { period: bingPeriod }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BingVisibilityCard, { period: bingPeriod }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BingBacklinksCard, {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UrlInspectionCard, {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IndexNowPanel, {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IndexNowHistory, {})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-3 pb-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: "https://search.google.com/search-console",
							target: "_blank",
							rel: "noopener noreferrer",
							children: ["Search Console ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-4 w-4 ml-2" })]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: "https://analytics.google.com",
							target: "_blank",
							rel: "noopener noreferrer",
							children: ["Analytics ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-4 w-4 ml-2" })]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: "https://guardiens.fr/sitemap.xml",
							target: "_blank",
							rel: "noopener noreferrer",
							children: ["Sitemap ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-4 w-4 ml-2" })]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: "https://www.bing.com/webmasters",
							target: "_blank",
							rel: "noopener noreferrer",
							children: ["Bing Webmaster ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-4 w-4 ml-2" })]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "default",
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/admin/prerender",
							children: "Instantanés des pages"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/admin/build-info",
							children: "Version en ligne"
						})
					})
				]
			})
		]
	});
};
//#endregion
export { AdminSEO as default };
