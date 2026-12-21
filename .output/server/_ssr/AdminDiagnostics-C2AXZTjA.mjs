import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as CircleCheck } from "../_libs/lucide-react38.mjs";
import { t as RefreshCw } from "../_libs/lucide-react126.mjs";
import { t as Search } from "../_libs/lucide-react133.mjs";
import { t as TriangleAlert } from "../_libs/lucide-react156.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-uiWJze1z.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { i as LoadingState, n as ErrorState, r as KpiTile, t as EmptyState } from "./ui-Cbqex9Ey.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-C6V9g5Np.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { t as firstCardMeasureNotice } from "./measureBreak-Dr0jsXK4.mjs";
import { t as useAdmin } from "./useAdmin-Ce4K94I0.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminDiagnostics-C2AXZTjA.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var SUMMARY_METRICS = [
	"LCP",
	"INP",
	"LONG_TASK",
	"CONTENT",
	"GESTURE"
];
/** 75e centile, méthode du rang le plus proche (valeur réellement observée). */
function p75(values) {
	if (values.length === 0) return null;
	const s = [...values].sort((a, b) => a - b);
	return s[Math.max(0, Math.ceil(.75 * s.length) - 1)];
}
var DEVICES = [
	"mobile",
	"tablet",
	"desktop"
];
/**
* Lot perf 20 : page de l'interaction (attr.page de l'INP) si elle est
* lisible, sinon le chemin d'arrivée de la ligne (mesures d'avant le lot).
*/
function inpPage(page, path) {
	return typeof page === "string" && page.startsWith("/") && page.length <= 120 ? page : path;
}
function summarizeVitals(rows, topN = 10) {
	const acc = /* @__PURE__ */ new Map();
	let measures = 0;
	for (const r of rows) {
		const m = r.metadata;
		if (!m || m.host !== "guardiens.fr" || typeof m.path !== "string" || !DEVICES.includes(m.device) || !m.metrics) continue;
		measures++;
		const e = acc.get(m.path) ?? {
			total: 0,
			v: {},
			empty: {
				mobile: 0,
				tablet: 0,
				desktop: 0
			}
		};
		e.total++;
		if (m.metrics.FIRST_RESULT?.attr?.outcome === "empty") e.empty[m.device]++;
		for (const k of SUMMARY_METRICS) {
			const entry = k === "CONTENT" ? m.metrics.FIRST_CARD ?? m.metrics.SIT_HERO : k === "GESTURE" ? m.metrics.GESTURE_CARD : m.metrics[k];
			if (k === "CONTENT" && entry?.rating === "abandoned") continue;
			const val = entry?.value;
			if (typeof val !== "number" || !Number.isFinite(val)) continue;
			const page = k === "INP" ? inpPage(m.metrics.INP?.attr?.page, m.path) : m.path;
			if (page === m.path) (e.v[`${m.device}:${k}`] ??= []).push(val);
			else {
				const other = acc.get(page) ?? {
					total: 0,
					v: {},
					empty: {
						mobile: 0,
						tablet: 0,
						desktop: 0
					}
				};
				(other.v[`${m.device}:${k}`] ??= []).push(val);
				acc.set(page, other);
			}
		}
		acc.set(m.path, e);
	}
	return {
		paths: [...acc.entries()].sort((a, b) => b[1].total - a[1].total || a[0].localeCompare(b[0])).slice(0, topN).map(([path, e]) => {
			const byDevice = {};
			for (const d of DEVICES) {
				byDevice[d] = {};
				for (const k of SUMMARY_METRICS) {
					const vals = e.v[`${d}:${k}`] ?? [];
					byDevice[d][k] = {
						p75: p75(vals),
						count: vals.length
					};
				}
			}
			return {
				path,
				total: e.total,
				byDevice,
				emptyFirst: e.empty
			};
		}),
		measures
	};
}
var DEVICE_LABEL = {
	mobile: "Téléphone",
	tablet: "Tablette",
	desktop: "Ordinateur"
};
var MAX_ROWS = 5e3;
var fmt = (c) => c.p75 == null ? "·" : `${c.p75} ms`;
var WINDOW_MS = 6048e5;
async function fetchWebVitalRows() {
	const since = (/* @__PURE__ */ new Date(Date.now() - WINDOW_MS)).toISOString();
	const { data, error } = await supabase.from("analytics_events").select("metadata").eq("event_type", "web_vital").eq("metadata->>host", "guardiens.fr").gte("created_at", since).order("created_at", { ascending: false }).limit(MAX_ROWS);
	if (error) throw error;
	return data ?? [];
}
/** Carte « Vitesse ressentie » (lot P2b), Site public guardiens.fr, 7 derniers jours, 75e centile. */
function WebVitalsCard() {
	const q = useQuery({
		queryKey: ["admin", "web-vitals-7d"],
		queryFn: fetchWebVitalRows,
		staleTime: 3e5
	});
	const summary = q.data ? summarizeVitals(q.data) : null;
	const breakNotice = firstCardMeasureNotice(/* @__PURE__ */ new Date(Date.now() - WINDOW_MS));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Vitesse ressentie" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardDescription, { children: [
		"Site public guardiens.fr, 7 derniers jours, 75e centile (3 visites sur 4 font mieux). Affichage principal (LCP), réactivité (INP, rangée sous la page où le geste a eu lieu), plus longue tâche des 10 premières secondes.",
		summary ? ` ${summary.measures.toLocaleString("fr-FR")} mesures.` : "",
		q.data && q.data.length >= MAX_ROWS ? ` Limité aux ${MAX_ROWS.toLocaleString("fr-FR")} plus récentes.` : "",
		" ",
		"« Après un geste » : de l'élargissement ou du changement de lieu à la première carte. « Issue vide » : vues dont la première recherche n'a rendu aucune carte.",
		breakNotice ? ` ${breakNotice}` : ""
	] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: q.isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoadingState, {}) : q.isError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, { onRetry: () => q.refetch() }) : !summary || summary.paths.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, { children: "Aucune mesure sur les 7 derniers jours." }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "overflow-x-auto",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Page" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Appareil" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
				className: "text-right",
				children: "Affichage"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
				className: "text-right",
				children: "Première annonce"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
				className: "text-right",
				children: "Après un geste"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
				className: "text-right",
				children: "Issue vide"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
				className: "text-right",
				children: "Réactivité"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
				className: "text-right",
				children: "Plus longue tâche"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
				className: "text-right",
				children: "Mesures"
			})
		] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: summary.paths.flatMap((p) => Object.keys(DEVICE_LABEL).filter((d) => Object.values(p.byDevice[d]).some((c) => c.count > 0) || p.emptyFirst[d] > 0).map((d) => {
			const c = p.byDevice[d];
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "font-mono text-xs",
					children: p.path
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: DEVICE_LABEL[d] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-right",
					children: fmt(c.LCP)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-right",
					children: fmt(c.CONTENT)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-right",
					children: fmt(c.GESTURE)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-right",
					children: p.emptyFirst[d] || "·"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-right",
					children: fmt(c.INP)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-right",
					children: fmt(c.LONG_TASK)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-right",
					children: Math.max(c.LCP.count, c.INP.count, c.LONG_TASK.count, c.CONTENT.count)
				})
			] }, `${p.path}-${d}`);
		})) })] })
	}) })] });
}
var statusColor = {
	pending: "bg-warning-soft text-warning-foreground dark:bg-warning dark:text-warning",
	accepted: "bg-success/10 text-success dark:bg-success dark:text-success",
	rejected: "bg-destructive/10 text-destructive dark:bg-destructive dark:text-destructive",
	withdrawn: "bg-muted text-muted-foreground"
};
var AdminDiagnostics = () => {
	const { user } = useAuth();
	const { isAdmin } = useAdmin();
	const [rows, setRows] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [filter, setFilter] = (0, import_react.useState)("");
	const [lastFetched, setLastFetched] = (0, import_react.useState)(null);
	const [geoLoading, setGeoLoading] = (0, import_react.useState)(false);
	const [geoError, setGeoError] = (0, import_react.useState)(null);
	const [geoResult, setGeoResult] = (0, import_react.useState)(null);
	const [geoConfirmOpen, setGeoConfirmOpen] = (0, import_react.useState)(false);
	const fetchData = async () => {
		setLoading(true);
		setError(null);
		try {
			const { data, error: err } = await supabase.rpc("admin_get_applications_diagnostic");
			if (err) throw err;
			const enriched = (data || []).map((r) => ({
				id: r.id,
				status: r.status,
				created_at: r.created_at,
				sit_id: r.sit_id,
				sitter_id: r.sitter_id,
				sit: {
					title: r.sit_title,
					user_id: r.sit_user_id,
					status: r.sit_status
				},
				sitter: {
					first_name: r.sitter_first_name,
					last_name: r.sitter_last_name
				},
				owner: {
					first_name: r.owner_first_name,
					last_name: r.owner_last_name
				}
			}));
			setRows(enriched);
			setLastFetched(/* @__PURE__ */ new Date());
		} catch (e) {
			setError(e?.message || "Erreur inconnue");
		} finally {
			setLoading(false);
		}
	};
	(0, import_react.useEffect)(() => {
		fetchData();
	}, []);
	const runCoordinateBackfill = async () => {
		setGeoLoading(true);
		setGeoError(null);
		setGeoResult(null);
		try {
			if (!isAdmin) throw new Error("Accès réservé aux admins.");
			const { data, error: invokeError } = await supabase.functions.invoke("backfill-profile-coordinates", { body: {} });
			if (invokeError) throw invokeError;
			if (data?.error) throw new Error(data.error);
			const result = data;
			setGeoResult(result);
			const { data: userData } = await supabase.auth.getUser();
			const adminId = userData.user?.id;
			if (adminId) await supabase.from("admin_action_logs").insert({
				admin_id: adminId,
				action: "coordinate_backfill",
				target_type: "profiles_bulk",
				target_id: null,
				metadata: {
					affected: result?.updated ?? null,
					processed: result?.processed ?? null,
					skipped: result?.skipped ?? null,
					errors: result?.errors ?? null
				}
			});
		} catch (e) {
			setGeoError(e?.message || "Erreur inconnue");
		} finally {
			setGeoLoading(false);
			setGeoConfirmOpen(false);
		}
	};
	const filtered = (0, import_react.useMemo)(() => {
		if (!filter.trim()) return rows;
		const q = filter.toLowerCase();
		return rows.filter((r) => {
			return r.sit?.title?.toLowerCase().includes(q) || r.sitter?.first_name?.toLowerCase().includes(q) || r.sitter?.last_name?.toLowerCase().includes(q) || r.owner?.first_name?.toLowerCase().includes(q) || r.owner?.last_name?.toLowerCase().includes(q) || r.sit_id.includes(q) || r.sitter_id.includes(q) || r.id.includes(q);
		});
	}, [rows, filter]);
	const countsBySit = (0, import_react.useMemo)(() => {
		const m = /* @__PURE__ */ new Map();
		rows.forEach((r) => {
			const cur = m.get(r.sit_id) || {
				total: 0,
				pending: 0,
				title: r.sit?.title || "·"
			};
			cur.total += 1;
			if (r.status === "pending") cur.pending += 1;
			m.set(r.sit_id, cur);
		});
		return Array.from(m.entries()).sort((a, b) => b[1].total - a[1].total);
	}, [rows]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
				title: "Diagnostic",
				description: "Candidatures lisibles par votre compte administrateur, avec les outils techniques de mise en ligne.",
				actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "ghost",
						size: "sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/admin/build-info",
							children: "Version en ligne"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "ghost",
						size: "sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/admin/prerender",
							children: "Instantanés des pages"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: fetchData,
						disabled: loading,
						variant: "outline",
						size: "sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `h-4 w-4 mr-1.5 ${loading ? "animate-spin" : ""}` }), "Recharger"]
					})
				] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WebVitalsCard, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
				className: "pb-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Contexte d'authentification"
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-1.5 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted-foreground w-32",
							children: "auth.uid()"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
							className: "text-xs bg-muted px-2 py-0.5 rounded",
							children: user?.id || "·"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted-foreground w-32",
							children: "email"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: user?.email || "·" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2 items-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted-foreground w-32",
							children: "rôle admin"
						}), isAdmin ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
							className: "bg-success/10 text-success dark:bg-success dark:text-success",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3 w-3 mr-1" }), " admin"]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "outline",
							children: "non admin"
						})]
					}),
					lastFetched && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2 text-xs text-muted-foreground pt-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "w-32",
							children: "dernière requête"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: format(lastFetched, "PPpp", { locale: fr }) })]
					})
				]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "pb-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Coordonnées des profils"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Rattrape les profils qui ont un code postal mais pas encore de latitude/longitude, afin que le rayon d'entraide fonctionne sur une vraie distance." })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							onClick: () => setGeoConfirmOpen(true),
							disabled: geoLoading || !isAdmin,
							size: "sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `h-4 w-4 mr-1.5 ${geoLoading ? "animate-spin" : ""}` }), "Rattraper les coordonnées"]
						}), !isAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm text-muted-foreground",
							children: "Admin requis."
						})]
					}),
					geoError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-md border border-destructive/50 bg-destructive/5 px-3 py-2 text-sm text-destructive",
						children: geoError
					}),
					geoResult && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 md:grid-cols-5 gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineMetric, {
								label: "Profils traités",
								value: geoResult.processed
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineMetric, {
								label: "Mis à jour",
								value: geoResult.updated,
								tone: "emerald"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineMetric, {
								label: "Ignorés",
								value: geoResult.skipped
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineMetric, {
								label: "Erreurs",
								value: geoResult.errors,
								tone: "amber"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineMetric, {
								label: "Codes postaux",
								value: geoResult.unique_postal_codes
							})
						]
					})
				]
			})] }),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				className: "border-destructive/50 bg-destructive/5",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "pt-6 flex items-start gap-3 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-5 w-5 text-destructive shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold text-destructive",
						children: "Erreur de requête"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground mt-1",
						children: error
					})] })]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 md:grid-cols-4 gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Total visibles",
						value: rows.length
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "En attente",
						value: rows.filter((r) => r.status === "pending").length,
						tone: "amber"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Acceptées",
						value: rows.filter((r) => r.status === "accepted").length,
						tone: "emerald"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Annonces concernées",
						value: countsBySit.length
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "pb-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Compteurs par annonce"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Permet de comparer rapidement avec ce qu'affiche l'écran public ou le dashboard propriétaire." })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "p-0",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Annonce" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
							className: "w-24 text-right",
							children: "Total"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
							className: "w-28 text-right",
							children: "En attente"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
							className: "w-32",
							children: "Annonce"
						})
					] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: countsBySit.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						colSpan: 4,
						className: "text-center text-muted-foreground py-6",
						children: loading ? "Chargement…" : "Aucune candidature visible."
					}) }) : countsBySit.map(([sitId, c]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "font-medium",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: `/sits/${sitId}`,
								className: "hover:underline text-primary",
								children: c.title
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "text-right tabular-nums",
							children: c.total
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "text-right tabular-nums",
							children: c.pending > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								className: statusColor.pending,
								children: c.pending
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground",
								children: "0"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("code", {
							className: "text-[11px] text-muted-foreground",
							children: [sitId.slice(0, 8), "…"]
						}) })
					] }, sitId)) })] })
				})
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "pb-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Détail des candidatures"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardDescription, { children: [
					"Liste brute filtrée par RLS. Si une ligne attendue n'apparaît pas ici, c'est qu'elle est bloquée par les policies pour ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("code", { children: [user?.id?.slice(0, 8), "…"] }),
					"."
				] })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						placeholder: "Filtrer par titre, prénom, ID…",
						value: filter,
						onChange: (e) => setFilter(e.target.value),
						className: "pl-9"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Date" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Annonce" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Propriétaire" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Candidat" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Statut" })
					] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						colSpan: 5,
						className: "text-center text-muted-foreground py-6",
						children: loading ? "Chargement…" : "Aucun résultat."
					}) }) : filtered.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "text-xs text-muted-foreground whitespace-nowrap",
							children: format(new Date(r.created_at), "dd/MM/yy HH:mm")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "max-w-[260px] truncate",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: `/sits/${r.sit_id}`,
								className: "hover:underline text-primary text-sm",
								children: r.sit?.title || "·"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "text-sm",
							children: r.owner ? `${r.owner.first_name || ""} ${r.owner.last_name || ""}`.trim() || "·" : "·"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "text-sm",
							children: r.sitter ? `${r.sitter.first_name || ""} ${r.sitter.last_name || ""}`.trim() || "·" : "·"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							className: statusColor[r.status] || "",
							children: r.status
						}) })
					] }, r.id)) })] })
				})]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: geoConfirmOpen,
				onOpenChange: (v) => {
					if (!v && !geoLoading) setGeoConfirmOpen(false);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Rattraper les coordonnées ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, { children: "Cette opération va recalculer et réécrire en base les coordonnées (latitude/longitude) de nombreux profils à partir de leur code postal. C'est une action de masse qui modifie durablement les données de géolocalisation des membres. Elle sera tracée dans le journal d'audit." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
					disabled: geoLoading,
					children: "Annuler"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					disabled: geoLoading,
					onClick: (e) => {
						e.preventDefault();
						runCoordinateBackfill();
					},
					children: geoLoading ? "Traitement…" : "Confirmer"
				})] })] })
			})
		]
	});
};
var StatCard = ({ label, value, tone }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
	label,
	value,
	tone: tone === "amber" ? "warning" : tone === "emerald" ? "success" : "default"
});
var InlineMetric = ({ label, value, tone }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "rounded-md border bg-muted/30 px-3 py-2",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-xs text-muted-foreground",
		children: label
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: `text-xl font-bold tabular-nums mt-1 ${tone === "amber" ? "text-warning dark:text-warning" : tone === "emerald" ? "text-success dark:text-success" : "text-foreground"}`,
		children: value
	})]
});
//#endregion
export { AdminDiagnostics as default };
