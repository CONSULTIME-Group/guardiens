import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, r as Navigate } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as CircleAlert } from "../_libs/lucide-react36.mjs";
import { t as CircleCheck } from "../_libs/lucide-react38.mjs";
import { t as CircleX } from "../_libs/lucide-react43.mjs";
import { t as Clock } from "../_libs/lucide-react46.mjs";
import { t as Eye } from "../_libs/lucide-react63.mjs";
import { i as Hourglass, n as SendHorizontal, r as Play, t as ShieldOff } from "../_libs/lucide-react83.mjs";
import { t as Inbox } from "../_libs/lucide-react90.mjs";
import { t as Info } from "../_libs/lucide-react91.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as Mail } from "../_libs/lucide-react104.mjs";
import { t as RefreshCw } from "../_libs/lucide-react126.mjs";
import { t as Search } from "../_libs/lucide-react133.mjs";
import { t as Send } from "../_libs/lucide-react134.mjs";
import { t as Settings2 } from "../_libs/lucide-react135.mjs";
import { t as TriangleAlert } from "../_libs/lucide-react156.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { t as formatDistanceToNowStrict } from "../_libs/date-fns24.mjs";
import { n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { g as adminLabel, k as templateDisplayName } from "./labels-C8lv1-8x.mjs";
import { t as fetchAllRows } from "./fetchAllRows-DXLshja5.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { r as KpiTile } from "./ui-Cbqex9Ey.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-C6V9g5Np.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { i as TabsTrigger, r as TabsList, t as Tabs } from "./tabs-Bj_w_qst.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { t as Switch } from "./switch-JMM3RlDN.mjs";
import { t as createSeqGuard } from "./requestSeq-CQvSq5Pr.mjs";
import { t as formatOpenRate } from "./openRate-BA571dUz.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminEmails-CrMMHJI9.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Début de période pour les sélecteurs 24 h / 7 j / 30 j / 90 j. */
function periodStart(range, now = /* @__PURE__ */ new Date()) {
	const hours = range === "24h" ? 24 : range === "7d" ? 168 : range === "90d" ? 2160 : 720;
	return /* @__PURE__ */ new Date(now.getTime() - hours * 3600 * 1e3);
}
/** Garde la ligne la plus récente par message_id (repli sur id). */
function dedupeByMessageId(rows) {
	const by = /* @__PURE__ */ new Map();
	for (const r of rows) {
		const k = r.message_id || r.id || `${r.created_at}`;
		const prev = by.get(k);
		if (!prev || new Date(r.created_at) > new Date(prev.created_at)) by.set(k, r);
	}
	return Array.from(by.values()).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}
var RANGES = [
	{
		label: "24h",
		value: 1
	},
	{
		label: "7 j",
		value: 7
	},
	{
		label: "30 j",
		value: 30
	}
];
var formatDelay = (s) => {
	if (s === null || s === void 0) return "·";
	if (s < 0) return "·";
	if (s < 60) return `${Math.round(s)}s`;
	if (s < 3600) return `${Math.round(s / 60)} min`;
	if (s < 86400) return `${(s / 3600).toFixed(1)} h`;
	return `${(s / 86400).toFixed(1)} j`;
};
var StatusBadge$1 = ({ row }) => {
	if (row.confirmed_at) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
		variant: "outline",
		className: "border-success text-success gap-1",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3 w-3" }), "Confirmé"]
	});
	if (row.status === "sent") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
		variant: "outline",
		className: "border-warning text-warning gap-1",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hourglass, { className: "h-3 w-3" }), "En attente"]
	});
	if (row.status === "failed" || row.status === "dlq" || row.status === "bounced") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
		variant: "destructive",
		className: "gap-1",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-3 w-3" }), "Échec"]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
		variant: "secondary",
		className: "gap-1",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-3 w-3" }), row.status]
	});
};
var ConfirmationsTab = () => {
	const [days, setDays] = (0, import_react.useState)(7);
	const [rows, setRows] = (0, import_react.useState)([]);
	const [stats, setStats] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [search, setSearch] = (0, import_react.useState)("");
	const [filter, setFilter] = (0, import_react.useState)("all");
	const load = (0, import_react.useCallback)(async () => {
		setLoading(true);
		const [r, s] = await Promise.all([supabase.rpc("admin_get_signup_confirmations", { p_days: days }), supabase.rpc("admin_get_signup_confirmation_stats", { p_days: days })]);
		if (r.error) toast.error("Erreur chargement");
		else setRows(r.data ?? []);
		if (!s.error && s.data && Array.isArray(s.data) && s.data[0]) setStats(s.data[0]);
		setLoading(false);
	}, [days]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	const filtered = rows.filter((r) => {
		if (search && !r.recipient_email.toLowerCase().includes(search.toLowerCase())) return false;
		if (filter === "confirmed") return !!r.confirmed_at;
		if (filter === "pending") return r.status === "sent" && !r.confirmed_at;
		if (filter === "failed") return [
			"failed",
			"dlq",
			"bounced"
		].includes(r.status);
		return true;
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [RANGES.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: days === r.value ? "default" : "outline",
					onClick: () => setDays(r.value),
					children: r.label
				}, r.value)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					variant: "ghost",
					onClick: load,
					disabled: loading,
					className: "ml-auto gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `h-3.5 w-3.5 ${loading ? "animate-spin" : ""}` }), " Rafraîchir"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 md:grid-cols-4 gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted-foreground",
							children: "Emails envoyés"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-2xl font-bold",
							children: stats?.total_sent ?? "·"
						})]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs text-muted-foreground",
								children: "Confirmés"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-2xl font-bold text-success",
								children: stats?.total_confirmed ?? "·"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs text-muted-foreground mt-1",
								children: [
									"Taux : ",
									stats?.confirmation_rate ?? 0,
									"%"
								]
							})
						]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted-foreground",
							children: "En attente"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-2xl font-bold text-warning",
							children: stats?.total_pending ?? "·"
						})]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted-foreground",
							children: "Échecs"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-2xl font-bold text-destructive",
							children: stats?.total_failed ?? "·"
						})]
					}) })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 md:grid-cols-3 gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted-foreground",
							children: "Délai médian de confirmation"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xl font-semibold",
							children: formatDelay(stats?.median_delay_seconds ?? null)
						})]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted-foreground",
							children: "Délai moyen"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xl font-semibold",
							children: formatDelay(stats?.avg_delay_seconds ?? null)
						})]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted-foreground",
							children: "Délai p90 (90% confirmés en moins de)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xl font-semibold",
							children: formatDelay(stats?.p90_delay_seconds ?? null)
						})]
					}) })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						placeholder: "Rechercher un email…",
						value: search,
						onChange: (e) => setSearch(e.target.value),
						className: "max-w-xs"
					}),
					[
						"all",
						"confirmed",
						"pending",
						"failed"
					].map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: filter === f ? "default" : "outline",
						onClick: () => setFilter(f),
						children: f === "all" ? "Tous" : f === "confirmed" ? "Confirmés" : f === "pending" ? "En attente" : "Échecs"
					}, f)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-xs text-muted-foreground ml-auto",
						children: [filtered.length, " ligne(s)"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "p-0",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Destinataire" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Envoi" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Statut" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Confirmé le" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Délai" })
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableBody, { children: [filtered.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 5,
					className: "text-center text-muted-foreground py-8",
					children: loading ? "Chargement…" : "Aucune confirmation sur la période"
				}) }), filtered.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "font-mono text-xs",
						children: row.recipient_email
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
						className: "text-xs",
						children: [format(new Date(row.sent_at), "dd MMM HH:mm", { locale: fr }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-muted-foreground",
							children: ["il y a ", formatDistanceToNowStrict(new Date(row.sent_at), { locale: fr })]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge$1, { row }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-xs",
						children: row.confirmed_at ? format(new Date(row.confirmed_at), "dd MMM HH:mm", { locale: fr }) : "·"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-xs font-medium",
						children: formatDelay(row.delay_seconds)
					})
				] }, row.message_id))] })] })
			}) })
		]
	});
};
var statusBadge = (s) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
		variant: "outline",
		className: {
			pending: "bg-warning/15 text-warning border-warning/30",
			processing: "bg-info/15 text-info border-info/30",
			sent: "bg-success/15 text-success border-success/30",
			delivered: "bg-success/15 text-success border-success/30",
			failed: "bg-destructive/15 text-destructive border-destructive/30",
			dlq: "bg-destructive/15 text-destructive border-destructive/30",
			bounced: "bg-destructive/15 text-destructive border-destructive/30",
			complained: "bg-destructive/15 text-destructive border-destructive/30",
			suppressed: "bg-muted text-muted-foreground border-border",
			cancelled: "bg-muted text-muted-foreground border-border"
		}[s] ?? "",
		children: s
	});
};
var fmt = (d) => d ? format(new Date(d), "dd/MM/yyyy HH:mm", { locale: fr }) : "·";
var urgencyBadge = (metadata) => {
	if (!metadata) return null;
	if (metadata.isUrgent) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
		variant: "outline",
		className: "bg-warning-soft text-warning border-warning-border text-[10px]",
		children: "Urgent"
	});
	if (metadata.bypass) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
		variant: "outline",
		className: "bg-info/10 text-info border-info/30 text-[10px]",
		children: "Bypass"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
		variant: "outline",
		className: "text-muted-foreground text-[10px]",
		children: "Standard"
	});
};
function QueueTab() {
	const [rows, setRows] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [statusFilter, setStatusFilter] = (0, import_react.useState)("all");
	const loadQueue = (0, import_react.useCallback)(async () => {
		setLoading(true);
		let q = supabase.from("email_deferred_queue").select("*").order("scheduled_for", { ascending: true }).limit(200);
		if (statusFilter !== "all") q = q.eq("status", statusFilter);
		const { data, error } = await q;
		if (error) toast.error("Impossible de charger la file");
		else setRows(data ?? []);
		setLoading(false);
	}, [statusFilter]);
	(0, import_react.useEffect)(() => {
		loadQueue();
	}, [loadQueue]);
	const [idemRows, setIdemRows] = (0, import_react.useState)([]);
	const [idemDays, setIdemDays] = (0, import_react.useState)(7);
	const [idemLoading, setIdemLoading] = (0, import_react.useState)(false);
	const loadIdemHits = (0, import_react.useCallback)(async () => {
		setIdemLoading(true);
		const since = /* @__PURE__ */ new Date();
		since.setDate(since.getDate() - idemDays);
		const sinceIso = since.toISOString().slice(0, 10);
		const { data, error } = await supabase.from("email_idempotency_daily_counts").select("*").gte("day", sinceIso).order("day", { ascending: false });
		if (error) toast.error("Impossible de charger les doublons");
		else setIdemRows(data ?? []);
		setIdemLoading(false);
	}, [idemDays]);
	(0, import_react.useEffect)(() => {
		loadIdemHits();
	}, [loadIdemHits]);
	const idemTotals = idemRows.reduce((acc, r) => {
		if (r.hit_type === "duplicate_send") acc.dup += Number(r.hits);
		else if (r.hit_type === "already_queued") acc.queued += Number(r.hits);
		acc.total += Number(r.hits);
		return acc;
	}, {
		dup: 0,
		queued: 0,
		total: 0
	});
	const [lookup, setLookup] = (0, import_react.useState)("");
	const [logRows, setLogRows] = (0, import_react.useState)(null);
	const [searching, setSearching] = (0, import_react.useState)(false);
	const search = async () => {
		const term = lookup.trim();
		if (!term) {
			toast.info("Saisissez un resend_id, message_id ou email");
			return;
		}
		setSearching(true);
		const { data, error } = await supabase.from("email_send_log").select("*").or(`resend_id.eq.${term},message_id.eq.${term},recipient_email.eq.${term}`).order("created_at", { ascending: false }).limit(50);
		if (error) toast.error("Recherche échouée");
		else setLogRows(data ?? []);
		setSearching(false);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "pt-6 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-3 flex-wrap",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-body text-lg font-semibold flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Inbox, { className: "h-4 w-4" }), " File d'envoi différée"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Emails en attente, en cours, ou échoués après plusieurs tentatives."
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
								value: statusFilter,
								onValueChange: setStatusFilter,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
									className: "w-40",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: "all",
										children: "Tous les statuts"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: "pending",
										children: "En attente"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: "processing",
										children: "En traitement"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: "sent",
										children: "Envoyés"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: "failed",
										children: "Échoués"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: "dlq",
										children: "Abandonnés"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: "cancelled",
										children: "Annulés"
									})
								] })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								size: "sm",
								onClick: loadQueue,
								disabled: loading,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `h-4 w-4 ${loading ? "animate-spin" : ""}` })
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-md border overflow-x-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Destinataire" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Modèle" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Statut" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
								className: "text-center",
								children: "Tentatives"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Prochaine tentative" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Dernière tentative" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Raison / Erreur" })
						] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							colSpan: 7,
							className: "text-center text-sm text-muted-foreground py-8",
							children: loading ? "Chargement…" : "Aucun email dans la file."
						}) }) : rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "text-sm",
								children: r.recipient_email
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "text-xs",
								title: r.template_name,
								children: adminLabel(r.template_name)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: statusBadge(r.status) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "text-center text-sm",
								children: r.attempts
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "text-xs whitespace-nowrap",
								children: fmt(r.scheduled_for)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "text-xs whitespace-nowrap",
								children: fmt(r.last_attempt_at)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "text-xs max-w-xs truncate",
								title: r.last_error ?? r.defer_reason,
								children: r.last_error || r.defer_reason
							})
						] }, r.id)) })] })
					}),
					rows.length === 200 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Affichage limité à 200 lignes, affinez le filtre pour voir le reste."
					})
				]
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "pt-6 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-3 flex-wrap",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-body text-lg font-semibold flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-4 w-4 text-warning" }), " Doublons de clé d'idempotence"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted-foreground",
							children: [
								"Comptage par jour et par template des appels où la même ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
									className: "text-xs",
									children: "idempotencyKey"
								}),
								" a été détectée comme déjà envoyée ou déjà en file."
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
								value: String(idemDays),
								onValueChange: (v) => setIdemDays(Number(v)),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
									className: "w-32",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: "7",
										children: "7 jours"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: "14",
										children: "14 jours"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: "30",
										children: "30 jours"
									})
								] })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								size: "sm",
								onClick: loadIdemHits,
								disabled: idemLoading,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `h-4 w-4 ${idemLoading ? "animate-spin" : ""}` })
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-3 gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "pt-4 pb-3 text-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-2xl font-bold",
									children: idemTotals.total
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs text-muted-foreground",
									children: [
										"Total (",
										idemDays,
										" j)"
									]
								})]
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "pt-4 pb-3 text-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-2xl font-bold text-info",
									children: idemTotals.dup
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs text-muted-foreground",
									children: "duplicate_send"
								})]
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "pt-4 pb-3 text-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-2xl font-bold text-warning",
									children: idemTotals.queued
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs text-muted-foreground",
									children: "already_queued"
								})]
							}) })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-md border overflow-x-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Jour" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Modèle" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Type" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
								className: "text-right",
								children: "Hits"
							})
						] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: idemRows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							colSpan: 4,
							className: "text-center text-sm text-muted-foreground py-8",
							children: idemLoading ? "Chargement…" : "Aucun doublon sur la période, l'idempotence fait son travail."
						}) }) : idemRows.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "text-xs whitespace-nowrap",
								children: format(new Date(r.day), "dd/MM/yyyy", { locale: fr })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "text-xs",
								title: r.template_name,
								children: adminLabel(r.template_name)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "outline",
								className: r.hit_type === "duplicate_send" ? "bg-info/15 text-info border-info/30 text-[10px]" : "bg-warning/15 text-warning border-warning/30 text-[10px]",
								children: r.hit_type
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "text-right text-sm font-semibold",
								children: r.hits
							})
						] }, `${r.day}-${r.template_name}-${r.hit_type}-${i}`)) })] })
					})
				]
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "pt-6 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-body text-lg font-semibold flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4" }), " Recherche par resend_id, message_id ou email"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Affiche le statut détaillé (envoi, ouverture, clic, bounce, plainte) depuis email_send_log."
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							placeholder: "ex : 4ef9b2d8-… ou destinataire@email.com",
							value: lookup,
							onChange: (e) => setLookup(e.target.value),
							onKeyDown: (e) => e.key === "Enter" && search()
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							onClick: search,
							disabled: searching,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4 mr-2" }), "Rechercher"]
						})]
					}),
					logRows !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-md border overflow-x-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Date" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Modèle" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Type" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Destinataire" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Statut" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Délivré" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
								className: "text-center",
								children: "Ouverture"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
								className: "text-center",
								children: "Clics"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Rejet ou plainte" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "resend_id" })
						] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: logRows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							colSpan: 10,
							className: "text-center text-sm text-muted-foreground py-8",
							children: "Aucun résultat."
						}) }) : logRows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "text-xs whitespace-nowrap",
								children: fmt(r.created_at)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "text-xs",
								title: r.template_name,
								children: adminLabel(r.template_name)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: urgencyBadge(r.metadata) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "text-sm",
								children: r.recipient_email
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: statusBadge(r.status) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "text-xs whitespace-nowrap",
								children: fmt(r.delivered_at)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "text-center text-sm",
								children: r.open_count > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									title: `Dernière : ${fmt(r.last_opened_at)}`,
									children: r.open_count
								}) : "·"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "text-center text-sm",
								children: r.click_count > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									title: r.last_clicked_url ?? "",
									children: r.click_count
								}) : "·"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
								className: "text-xs",
								children: [
									r.bounced_at && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-destructive",
										children: ["Rebond ", fmt(r.bounced_at)]
									}),
									r.complained_at && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-destructive",
										children: ["Plainte ", fmt(r.complained_at)]
									}),
									r.error_message && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-muted-foreground truncate max-w-[200px]",
										title: r.error_message,
										children: r.error_message
									}),
									!r.bounced_at && !r.complained_at && !r.error_message && "·"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "text-xs font-mono truncate max-w-[160px]",
								title: r.resend_id ?? "",
								children: r.resend_id ?? "·"
							})
						] }, r.id)) })] })
					})
				]
			}) })
		]
	});
}
var pct$3 = (n) => `${n.toFixed(2)} %`;
var DeliveryTab = () => {
	const [threshold, setThreshold] = (0, import_react.useState)(null);
	const [snapshots, setSnapshots] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [editOpen, setEditOpen] = (0, import_react.useState)(false);
	const [draft, setDraft] = (0, import_react.useState)(null);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [running, setRunning] = (0, import_react.useState)(false);
	const load = (0, import_react.useCallback)(async () => {
		setLoading(true);
		const [{ data: th }, { data: snaps }] = await Promise.all([supabase.from("email_delivery_thresholds").select("*").eq("id", 1).maybeSingle(), supabase.from("email_delivery_snapshots").select("*").order("snapshot_date", { ascending: false }).limit(30)]);
		if (th) setThreshold(th);
		if (snaps) setSnapshots(snaps);
		setLoading(false);
	}, []);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	const openEdit = () => {
		if (threshold) {
			setDraft({ ...threshold });
			setEditOpen(true);
		}
	};
	const save = async () => {
		if (!draft) return;
		setSaving(true);
		const { error } = await supabase.from("email_delivery_thresholds").update({
			bounce_pct_max: draft.bounce_pct_max,
			open_pct_min: draft.open_pct_min,
			complaint_pct_max: draft.complaint_pct_max,
			min_sends: draft.min_sends,
			window_days: draft.window_days,
			alert_enabled: draft.alert_enabled,
			alert_recipient: draft.alert_recipient?.trim() || null,
			updated_at: (/* @__PURE__ */ new Date()).toISOString()
		}).eq("id", 1);
		setSaving(false);
		if (error) {
			toast.error("Erreur : " + error.message);
			return;
		}
		toast.success("Seuils mis à jour");
		setEditOpen(false);
		load();
	};
	const runNow = async (dryRun = false) => {
		setRunning(true);
		const { data, error } = await supabase.functions.invoke("email-delivery-daily", { body: { dry_run: dryRun } });
		setRunning(false);
		if (error) {
			toast.error("Erreur : " + error.message);
			return;
		}
		toast.success(dryRun ? "Simulation réussie" : `Snapshot calculé (${data?.breaches?.length || 0} alertes)`);
		load();
	};
	const latest = snapshots[0];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Délivrabilité pure : la mécanique d'envoi fonctionne-t-elle ? Rebonds, plaintes, pixels de tracking. Snapshot quotidien calculé à 9h Paris. Alerte email admin si seuils dépassés."
			}),
			threshold && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "pt-4 pb-4 flex flex-wrap items-center gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-sm flex-1 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "font-medium",
							children: [
								"Seuils actifs (fenêtre ",
								threshold.window_days,
								" j)"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-muted-foreground mt-1",
							children: [
								"Rebond > ",
								threshold.bounce_pct_max,
								"% · Ouverture < ",
								threshold.open_pct_min,
								"% (min ",
								threshold.min_sends,
								" envois) · Plainte > ",
								threshold.complaint_pct_max,
								"%",
								" · ",
								"Alerte : ",
								threshold.alert_enabled ? "activée" : "désactivée",
								threshold.alert_recipient ? ` (${threshold.alert_recipient})` : " (1er admin)"
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						variant: "outline",
						onClick: openEdit,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings2, { className: "h-3.5 w-3.5 mr-1" }), " Modifier les seuils"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						onClick: () => runNow(true),
						disabled: running,
						children: "Dry-run"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						onClick: () => runNow(false),
						disabled: running,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "h-3.5 w-3.5 mr-1" }), " Recalculer maintenant"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "ghost",
						onClick: load,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-3.5 w-3.5" })
					})
				]
			}) }),
			latest && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 md:grid-cols-6 gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Envoyés",
						value: latest.total_sent
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Livrés",
						value: latest.total_delivered
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Rejets",
						value: pct$3(latest.bounce_rate),
						tone: latest.bounce_rate > (threshold?.bounce_pct_max ?? 5) ? "destructive" : "muted"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Plainte",
						value: pct$3(latest.complaint_rate),
						tone: latest.complaint_rate > (threshold?.complaint_pct_max ?? .1) ? "destructive" : "muted"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Ouverture",
						value: pct$3(latest.open_rate),
						tone: latest.total_sent > (threshold?.min_sends ?? 10) && latest.open_rate < (threshold?.open_pct_min ?? 15) ? "warning" : "success"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Clic",
						value: pct$3(latest.click_rate),
						tone: "muted"
					})
				]
			}),
			latest && latest.breaches.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				className: "border-destructive/40 bg-destructive/5",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "pt-4 pb-4 space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-destructive font-medium",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-4 w-4" }),
							" ",
							latest.breaches.length,
							" seuil(s) dépassé(s)"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "text-sm space-y-1",
						children: latest.breaches.map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "destructive",
								className: "mr-2",
								children: b.metric
							}),
							b.value.toFixed(2),
							" % (seuil ",
							b.threshold,
							" %)",
							b.detail ? ` · ${b.detail}` : ""
						] }, i))
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-md border overflow-auto",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "px-4 py-2 text-xs font-medium text-muted-foreground border-b bg-muted/30",
					children: "Historique des snapshots (30 derniers jours)"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs",
						children: "Date"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs text-right",
						children: "Envoyés"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs text-right",
						children: "Livrés"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs text-right",
						children: "Rejets"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs text-right",
						children: "Plainte"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs text-right",
						children: "Ouverture"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs text-right",
						children: "Clic"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs text-right",
						children: "Alertes"
					})
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 8,
					className: "text-center text-muted-foreground py-8",
					children: "Chargement…"
				}) }) : snapshots.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 8,
					className: "text-center text-muted-foreground py-8",
					children: "Aucun snapshot. Lancez « Recalculer maintenant »."
				}) }) : snapshots.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-xs",
						children: format(new Date(s.snapshot_date), "d MMM yyyy", { locale: fr })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-xs text-right",
						children: s.total_sent
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-xs text-right",
						children: s.total_delivered
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: `text-xs text-right ${s.bounce_rate > (threshold?.bounce_pct_max ?? 5) ? "text-destructive font-medium" : ""}`,
						children: pct$3(s.bounce_rate)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: `text-xs text-right ${s.complaint_rate > (threshold?.complaint_pct_max ?? .1) ? "text-destructive font-medium" : ""}`,
						children: pct$3(s.complaint_rate)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-xs text-right",
						children: pct$3(s.open_rate)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-xs text-right",
						children: pct$3(s.click_rate)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-xs text-right",
						children: s.breaches.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "destructive",
							children: s.breaches.length
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted-foreground",
							children: "·"
						})
					})
				] }, `${s.snapshot_date}-${s.window_days}`)) })] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: editOpen,
				onOpenChange: setEditOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Modifier les seuils de délivrabilité" }) }),
					draft && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumField, {
								label: "Rejets maximum (%)",
								value: draft.bounce_pct_max,
								onChange: (v) => setDraft({
									...draft,
									bounce_pct_max: v
								}),
								step: .1
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumField, {
								label: "Ouverture min (%)",
								value: draft.open_pct_min,
								onChange: (v) => setDraft({
									...draft,
									open_pct_min: v
								}),
								step: .5
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumField, {
								label: "Plainte max (%)",
								value: draft.complaint_pct_max,
								onChange: (v) => setDraft({
									...draft,
									complaint_pct_max: v
								}),
								step: .01
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumField, {
								label: "Min envois pour évaluer l'ouverture",
								value: draft.min_sends,
								onChange: (v) => setDraft({
									...draft,
									min_sends: Math.round(v)
								}),
								step: 1
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumField, {
								label: "Fenêtre (jours)",
								value: draft.window_days,
								onChange: (v) => setDraft({
									...draft,
									window_days: Math.round(v)
								}),
								step: 1
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Alerte email activée" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
									checked: draft.alert_enabled,
									onCheckedChange: (v) => setDraft({
										...draft,
										alert_enabled: v
									})
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									className: "text-xs",
									children: "Destinataire de l'alerte (optionnel)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									type: "email",
									placeholder: "1er admin par défaut",
									value: draft.alert_recipient ?? "",
									onChange: (e) => setDraft({
										...draft,
										alert_recipient: e.target.value
									})
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => setEditOpen(false),
						children: "Annuler"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: save,
						disabled: saving,
						children: saving ? "…" : "Enregistrer"
					})] })
				] })
			})
		]
	});
};
var Kpi = ({ label, value, tone = "muted" }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
	label,
	value,
	tone: tone === "muted" ? "default" : tone
});
var NumField = ({ label, value, onChange, step }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "space-y-1",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
		className: "text-xs",
		children: label
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
		type: "number",
		value,
		step,
		onChange: (e) => onChange(Number(e.target.value))
	})]
});
var EMAIL_SECTIONS = [
	{
		key: "modeles",
		label: "Modèles",
		tabs: [{
			key: "templates",
			label: "Modèles"
		}]
	},
	{
		key: "envois",
		label: "Envois",
		tabs: [
			{
				key: "logs",
				label: "Journaux"
			},
			{
				key: "queue",
				label: "File"
			},
			{
				key: "suppressions",
				label: "Suppressions"
			},
			{
				key: "config",
				label: "Réglages"
			}
		]
	},
	{
		key: "performance",
		label: "Performance",
		tabs: [
			{
				key: "engagement",
				label: "Engagement"
			},
			{
				key: "confirmations",
				label: "Confirmations"
			},
			{
				key: "delivery",
				label: "Délivrabilité"
			}
		]
	},
	{
		key: "resumes",
		label: "Résumés quotidiens",
		tabs: [{
			key: "sitter-digest",
			label: "Gardien"
		}, {
			key: "mission-digest",
			label: "Entraide"
		}]
	}
];
/** Onglet Entraide sorti de la page : ?tab=mutual-aid redirige ici. */
var MUTUAL_AID_PILOT_ROUTE = "/admin/pilotage-entraide";
function resolveEmailTab(raw) {
	if (raw === "mutual-aid") return { redirect: MUTUAL_AID_PILOT_ROUTE };
	if (raw) for (const s of EMAIL_SECTIONS) {
		if (s.key === raw) return {
			section: s.key,
			tab: s.tabs[0].key
		};
		if (s.tabs.some((t) => t.key === raw)) return {
			section: s.key,
			tab: raw
		};
	}
	return {
		section: "modeles",
		tab: "templates"
	};
}
function digestConfirmText(s) {
	const n = `${s.count} ${s.count === 1 ? "destinataire" : "destinataires"}`;
	if (s.targeted) return `${n}. Envoi ciblé sur un seul membre : il contourne l'anti-doublon 24 h, la réservation inter-canaux et le verrou.`;
	return `${n}. Mêmes garde-fous que l'envoi automatique : anti-doublon 24 h, réservation inter-canaux et verrou.`;
}
/** Nombre de destinataires d'un plan de simulation. */
var planRecipientCount = (data) => {
	const plan = data?.plan;
	return Array.isArray(plan) ? plan.length : 0;
};
var DigestSendConfirm = ({ state, onCancel, onConfirm }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
	open: !!state,
	onOpenChange: (o) => {
		if (!o) onCancel();
	},
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Envoyer le digest maintenant ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, {
		"data-testid": "digest-confirm-text",
		children: state ? digestConfirmText(state) : ""
	})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Annuler" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
		onClick: onConfirm,
		disabled: !state || state.count === 0,
		children: "Envoyer"
	})] })] })
});
var pct$2 = (num, den) => den > 0 ? `${(num / den * 100).toFixed(1)}%` : "·";
/**
* Onglet admin dédié au digest quotidien sitter.
* KPIs, table par date, envoi manuel, export CSV.
* Source de vérité :
*   - email_send_log filtré template_name='sitter-daily-digest' (dédup message_id)
*   - analytics_events event_type='sitter_digest_apply_from_email' pour les candidatures attribuées
*   - sitter_digest_queue pour la file en attente
*/
var SitterDigestTab = () => {
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [timeRange, setTimeRange] = (0, import_react.useState)("30d");
	const [days, setDays] = (0, import_react.useState)([]);
	const [totals, setTotals] = (0, import_react.useState)({
		sent: 0,
		delivered: 0,
		opened: 0,
		clicked: 0,
		applied: 0,
		queuedPending: 0
	});
	const [manualSitterId, setManualSitterId] = (0, import_react.useState)("");
	const [sending, setSending] = (0, import_react.useState)(false);
	const [dryRun, setDryRun] = (0, import_react.useState)(false);
	const [dataTruncated, setDataTruncated] = (0, import_react.useState)(false);
	const statsSeq = (0, import_react.useRef)(createSeqGuard());
	const fetchStats = async () => {
		const token = statsSeq.current.next();
		setLoading(true);
		const now = /* @__PURE__ */ new Date();
		const start = /* @__PURE__ */ new Date();
		if (timeRange === "24h") start.setHours(now.getHours() - 24);
		else if (timeRange === "7d") start.setDate(now.getDate() - 7);
		else if (timeRange === "30d") start.setDate(now.getDate() - 30);
		else if (timeRange === "90d") start.setDate(now.getDate() - 90);
		let logs = [];
		let logsErr = null;
		let logsTruncated = false;
		try {
			const res = await fetchAllRows((from, to) => supabase.from("email_send_log").select("id,message_id,status,created_at,delivered_at,open_count,click_count").eq("template_name", "sitter-daily-digest").gte("created_at", start.toISOString()).order("created_at", { ascending: false }).order("id", { ascending: true }).range(from, to));
			logs = res.rows;
			logsTruncated = res.truncated;
		} catch (e) {
			logsErr = e;
		}
		if (!statsSeq.current.isCurrent(token)) return;
		if (logsErr) {
			toast.error("Erreur lors du chargement des logs");
			setLoading(false);
			return;
		}
		const byMsg = /* @__PURE__ */ new Map();
		(logs || []).forEach((r) => {
			const k = r.message_id || `no-${r.created_at}`;
			const prev = byMsg.get(k);
			if (!prev || new Date(r.created_at) > new Date(prev.created_at)) byMsg.set(k, r);
		});
		const dedup = Array.from(byMsg.values()).filter((r) => r.status === "sent" || r.delivered_at);
		const appliesRes = await fetchAllRows((from, to) => supabase.from("analytics_events").select("id,created_at").eq("event_type", "sitter_digest_apply_from_email").gte("created_at", start.toISOString()).order("created_at", { ascending: true }).order("id", { ascending: true }).range(from, to)).catch(() => ({
			rows: [],
			truncated: false
		}));
		const applies = appliesRes.rows;
		const { count: queuedPending } = await supabase.from("sitter_digest_queue").select("id", {
			count: "exact",
			head: true
		}).eq("status", "queued");
		if (!statsSeq.current.isCurrent(token)) return;
		setDataTruncated(logsTruncated || appliesRes.truncated);
		const byDay = /* @__PURE__ */ new Map();
		const bump = (d, key, n = 1) => {
			const s = byDay.get(d) || {
				date: d,
				sent: 0,
				delivered: 0,
				opened: 0,
				clicked: 0,
				applied: 0
			};
			s[key] += n;
			byDay.set(d, s);
		};
		dedup.forEach((r) => {
			const d = (r.created_at || "").slice(0, 10);
			if (!d) return;
			bump(d, "sent");
			if (r.delivered_at) bump(d, "delivered");
			if ((r.open_count || 0) > 0) bump(d, "opened");
			if ((r.click_count || 0) > 0) bump(d, "clicked");
		});
		(applies || []).forEach((r) => {
			const d = (r.created_at || "").slice(0, 10);
			if (d) bump(d, "applied");
		});
		const list = Array.from(byDay.values()).sort((a, b) => a.date < b.date ? 1 : -1);
		setDays(list);
		setTotals({
			sent: list.reduce((a, b) => a + b.sent, 0),
			delivered: list.reduce((a, b) => a + b.delivered, 0),
			opened: list.reduce((a, b) => a + b.opened, 0),
			clicked: list.reduce((a, b) => a + b.clicked, 0),
			applied: list.reduce((a, b) => a + b.applied, 0),
			queuedPending: queuedPending || 0
		});
		setLoading(false);
	};
	(0, import_react.useEffect)(() => {
		fetchStats();
	}, [timeRange]);
	const [confirmState, setConfirmState] = (0, import_react.useState)(null);
	const buildBody = (dry) => {
		const body = { manual: true };
		if (dry) body.dry_run = true;
		if (manualSitterId.trim()) body.sitter_id = manualSitterId.trim();
		return body;
	};
	const runManual = async () => {
		setSending(true);
		try {
			const { data, error } = await supabase.functions.invoke("send-sitter-daily-digest", { body: buildBody(true) });
			if (error) throw error;
			if (dryRun) {
				toast.success("Simulation exécutée", { description: data ? JSON.stringify(data).slice(0, 200) : void 0 });
				return;
			}
			setConfirmState({
				count: planRecipientCount(data),
				targeted: !!manualSitterId.trim()
			});
		} catch (e) {
			toast.error("Simulation échouée", { description: e?.message?.slice(0, 200) });
		} finally {
			setSending(false);
		}
	};
	const confirmSend = async () => {
		setConfirmState(null);
		setSending(true);
		try {
			const { data, error } = await supabase.functions.invoke("send-sitter-daily-digest", { body: buildBody(false) });
			if (error) throw error;
			toast.success("Envoi manuel déclenché", { description: data ? JSON.stringify(data).slice(0, 200) : void 0 });
			fetchStats();
		} catch (e) {
			toast.error("Envoi échoué", { description: e?.message?.slice(0, 200) });
		} finally {
			setSending(false);
		}
	};
	const exportCsv = () => {
		const lines = days.map((d) => `${d.date},${d.sent},${d.opened},${d.clicked},${d.applied},${formatOpenRate(d.opened, d.delivered)},${pct$2(d.clicked, d.sent)},${pct$2(d.applied, d.sent)}`);
		const blob = new Blob(["date,sent,opened,clicked,applied,open_rate,click_rate,apply_rate\n" + lines.join("\n")], { type: "text/csv" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `sitter-digest-${timeRange}-${Date.now()}.csv`;
		a.click();
		URL.revokeObjectURL(url);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			dataTruncated && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "text-sm text-warning",
				children: "Données partielles, plus de 50 000 lignes sur la période"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted-foreground",
				children: [
					"Digest quotidien envoyé à 8 h, heure de Paris, aux gardiens opt-in. Attribution des candidatures via",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
						className: "text-xs bg-muted px-1 rounded ml-1",
						children: "utm_campaign=sitter_daily_digest"
					}),
					" et event",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
						className: "text-xs bg-muted px-1 rounded ml-1",
						children: "sitter_digest_apply_from_email"
					}),
					"."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 md:grid-cols-5 gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "pt-4 pb-3 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-2xl font-bold",
							children: totals.sent
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted-foreground",
							children: "Digests envoyés"
						})]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "pt-4 pb-3 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-2xl font-bold text-success",
							children: formatOpenRate(totals.opened, totals.delivered)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted-foreground",
							children: "Ouverture"
						})]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "pt-4 pb-3 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-2xl font-bold text-success",
							children: pct$2(totals.clicked, totals.sent)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted-foreground",
							children: "Clic sur le bouton"
						})]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "pt-4 pb-3 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-2xl font-bold text-primary",
							children: totals.applied
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-muted-foreground",
							children: [
								"Candidatures (",
								pct$2(totals.applied, totals.sent),
								")"
							]
						})]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "pt-4 pb-3 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-2xl font-bold text-warning",
							children: totals.queuedPending
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted-foreground",
							children: "En file (queued)"
						})]
					}) })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2 items-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex gap-1",
						children: [
							"24h",
							"7d",
							"30d",
							"90d"
						].map((range) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: timeRange === range ? "default" : "outline",
							onClick: () => setTimeRange(range),
							children: range === "24h" ? "24h" : range === "7d" ? "7 jours" : range === "30d" ? "30 jours" : "90 jours"
						}, range))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "ghost",
						onClick: fetchStats,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-3.5 w-3.5" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex-1" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						onClick: exportCsv,
						disabled: days.length === 0,
						children: "Export CSV"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "pt-4 pb-4 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground",
						children: "Envoi manuel (test)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2 items-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								placeholder: "sitter_id (UUID) optionnel, sinon tous",
								value: manualSitterId,
								onChange: (e) => setManualSitterId(e.target.value),
								className: "max-w-md text-xs font-mono"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-1 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: dryRun,
									onChange: (e) => setDryRun(e.target.checked)
								}), "Dry-run"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								onClick: runManual,
								disabled: sending,
								children: [sending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-3.5 w-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ml-1",
									children: dryRun ? "Simuler" : "Envoyer maintenant"
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-muted-foreground",
						children: "Sans identifiant, l'envoi manuel suit les garde-fous du cron (anti-doublon 24 h, réservation, verrou). Avec un identifiant, il vise un seul membre et les contourne. Le dry-run ne modifie ni la file ni les logs, il liste seulement le plan d'envoi."
					})
				]
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DigestSendConfirm, {
				state: confirmState,
				onCancel: () => setConfirmState(null),
				onConfirm: confirmSend
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-md border overflow-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs",
						children: "Date"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs text-right",
						children: "Envoyés"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs text-right",
						children: "Ouverture"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs text-right",
						children: "Clic"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs text-right",
						children: "Candidatures"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs text-right",
						children: "Cand./envoi"
					})
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 6,
					className: "text-center text-muted-foreground py-8",
					children: "Chargement..."
				}) }) : days.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 6,
					className: "text-center text-muted-foreground py-8",
					children: "Aucun envoi sur la période"
				}) }) : days.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-xs",
						children: format(new Date(d.date), "d MMM yyyy", { locale: fr })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-xs text-right",
						children: d.sent
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
						className: "text-xs text-right",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium",
							children: formatOpenRate(d.opened, d.delivered)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-muted-foreground text-[10px] ml-1",
							children: [
								"(",
								d.opened,
								")"
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
						className: "text-xs text-right",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium",
							children: pct$2(d.clicked, d.sent)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-muted-foreground text-[10px] ml-1",
							children: [
								"(",
								d.clicked,
								")"
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-xs text-right text-primary font-medium",
						children: d.applied
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-xs text-right",
						children: pct$2(d.applied, d.sent)
					})
				] }, d.date)) })] })
			})
		]
	});
};
var pct$1 = (num, den) => den > 0 ? `${(num / den * 100).toFixed(1)}%` : "·";
/**
* Onglet admin dédié au digest quotidien entraide (missions).
* Source de vérité :
*   - email_send_log filtré template_name='mission-daily-digest' (dédup message_id)
*   - mission_notification_queue pour la file en attente
*/
var MissionDigestTab = () => {
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [timeRange, setTimeRange] = (0, import_react.useState)("30d");
	const [days, setDays] = (0, import_react.useState)([]);
	const [totals, setTotals] = (0, import_react.useState)({
		sent: 0,
		delivered: 0,
		opened: 0,
		clicked: 0,
		queuedPending: 0
	});
	const [manualHelperId, setManualHelperId] = (0, import_react.useState)("");
	const [sending, setSending] = (0, import_react.useState)(false);
	const [dryRun, setDryRun] = (0, import_react.useState)(false);
	const fetchStats = async () => {
		setLoading(true);
		const now = /* @__PURE__ */ new Date();
		const start = /* @__PURE__ */ new Date();
		if (timeRange === "24h") start.setHours(now.getHours() - 24);
		else if (timeRange === "7d") start.setDate(now.getDate() - 7);
		else if (timeRange === "30d") start.setDate(now.getDate() - 30);
		else if (timeRange === "90d") start.setDate(now.getDate() - 90);
		const { data: logs, error: logsErr } = await supabase.from("email_send_log").select("message_id,status,created_at,delivered_at,open_count,click_count").eq("template_name", "mission-daily-digest").gte("created_at", start.toISOString()).order("created_at", { ascending: false }).limit(1e4);
		if (logsErr) {
			toast.error("Erreur chargement logs");
			setLoading(false);
			return;
		}
		const byMsg = /* @__PURE__ */ new Map();
		(logs || []).forEach((r) => {
			const k = r.message_id || `no-${r.created_at}`;
			const prev = byMsg.get(k);
			if (!prev || new Date(r.created_at) > new Date(prev.created_at)) byMsg.set(k, r);
		});
		const dedup = Array.from(byMsg.values()).filter((r) => r.status === "sent" || r.delivered_at);
		const { count: queuedPending } = await supabase.from("mission_notification_queue").select("id", {
			count: "exact",
			head: true
		}).eq("status", "queued");
		const byDay = /* @__PURE__ */ new Map();
		const bump = (d, key, n = 1) => {
			const s = byDay.get(d) || {
				date: d,
				sent: 0,
				delivered: 0,
				opened: 0,
				clicked: 0
			};
			s[key] += n;
			byDay.set(d, s);
		};
		dedup.forEach((r) => {
			const d = (r.created_at || "").slice(0, 10);
			if (!d) return;
			bump(d, "sent");
			if (r.delivered_at) bump(d, "delivered");
			if ((r.open_count || 0) > 0) bump(d, "opened");
			if ((r.click_count || 0) > 0) bump(d, "clicked");
		});
		const list = Array.from(byDay.values()).sort((a, b) => a.date < b.date ? 1 : -1);
		setDays(list);
		setTotals({
			sent: list.reduce((a, b) => a + b.sent, 0),
			delivered: list.reduce((a, b) => a + b.delivered, 0),
			opened: list.reduce((a, b) => a + b.opened, 0),
			clicked: list.reduce((a, b) => a + b.clicked, 0),
			queuedPending: queuedPending || 0
		});
		setLoading(false);
	};
	(0, import_react.useEffect)(() => {
		fetchStats();
	}, [timeRange]);
	const [confirmState, setConfirmState] = (0, import_react.useState)(null);
	const buildBody = (dry) => {
		const body = { manual: true };
		if (dry) body.dry_run = true;
		if (manualHelperId.trim()) body.helper_id = manualHelperId.trim();
		return body;
	};
	const runManual = async () => {
		setSending(true);
		try {
			const { data, error } = await supabase.functions.invoke("send-mission-daily-digest", { body: buildBody(true) });
			if (error) throw error;
			if (dryRun) {
				toast.success("Simulation exécutée", { description: data ? JSON.stringify(data).slice(0, 200) : void 0 });
				return;
			}
			setConfirmState({
				count: planRecipientCount(data),
				targeted: !!manualHelperId.trim()
			});
		} catch (e) {
			toast.error("Simulation échouée", { description: e?.message?.slice(0, 200) });
		} finally {
			setSending(false);
		}
	};
	const confirmSend = async () => {
		setConfirmState(null);
		setSending(true);
		try {
			const { data, error } = await supabase.functions.invoke("send-mission-daily-digest", { body: buildBody(false) });
			if (error) throw error;
			toast.success("Envoi manuel déclenché", { description: data ? JSON.stringify(data).slice(0, 200) : void 0 });
			fetchStats();
		} catch (e) {
			toast.error("Envoi échoué", { description: e?.message?.slice(0, 200) });
		} finally {
			setSending(false);
		}
	};
	const exportCsv = () => {
		const lines = days.map((d) => `${d.date},${d.sent},${d.opened},${d.clicked},${formatOpenRate(d.opened, d.delivered)},${pct$1(d.clicked, d.sent)}`);
		const blob = new Blob(["date,sent,opened,clicked,open_rate,click_rate\n" + lines.join("\n")], { type: "text/csv" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `mission-digest-${timeRange}-${Date.now()}.csv`;
		a.click();
		URL.revokeObjectURL(url);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted-foreground",
				children: [
					"Digest quotidien entraide envoyé chaque soir aux membres du coin opt-in dans un rayon de 30 km. Attribution via ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
						className: "text-xs bg-muted px-1 rounded",
						children: "utm_campaign=mission_daily_digest"
					}),
					"."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 md:grid-cols-4 gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "pt-4 pb-3 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-2xl font-bold",
							children: totals.sent
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted-foreground",
							children: "Digests envoyés"
						})]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "pt-4 pb-3 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-2xl font-bold text-success",
							children: formatOpenRate(totals.opened, totals.delivered)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted-foreground",
							children: "Ouverture"
						})]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "pt-4 pb-3 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-2xl font-bold text-success",
							children: pct$1(totals.clicked, totals.sent)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted-foreground",
							children: "Clic sur le bouton"
						})]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "pt-4 pb-3 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-2xl font-bold text-warning",
							children: totals.queuedPending
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted-foreground",
							children: "En file (queued)"
						})]
					}) })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2 items-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex gap-1",
						children: [
							"24h",
							"7d",
							"30d",
							"90d"
						].map((range) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: timeRange === range ? "default" : "outline",
							onClick: () => setTimeRange(range),
							children: range === "24h" ? "24h" : range === "7d" ? "7 jours" : range === "30d" ? "30 jours" : "90 jours"
						}, range))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "ghost",
						onClick: fetchStats,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-3.5 w-3.5" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex-1" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						onClick: exportCsv,
						disabled: days.length === 0,
						children: "Export CSV"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "pt-4 pb-4 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground",
						children: "Envoi manuel (test)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2 items-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								placeholder: "helper_id (UUID) optionnel, sinon tous",
								value: manualHelperId,
								onChange: (e) => setManualHelperId(e.target.value),
								className: "max-w-md text-xs font-mono"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-1 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: dryRun,
									onChange: (e) => setDryRun(e.target.checked)
								}), "Dry-run"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								onClick: runManual,
								disabled: sending,
								children: [sending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-3.5 w-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ml-1",
									children: dryRun ? "Simuler" : "Envoyer maintenant"
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-muted-foreground",
						children: "Sans identifiant, l'envoi manuel suit les garde-fous du cron (anti-doublon 24 h, réservation, verrou). Avec un identifiant, il vise un seul membre et les contourne. Le dry-run ne modifie ni la file ni les logs, il liste seulement le plan d'envoi."
					})
				]
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DigestSendConfirm, {
				state: confirmState,
				onCancel: () => setConfirmState(null),
				onConfirm: confirmSend
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-md border overflow-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs",
						children: "Date"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs text-right",
						children: "Envoyés"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs text-right",
						children: "Ouverture"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs text-right",
						children: "Clic"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs text-right",
						children: "Taux ouv."
					})
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 5,
					className: "text-center text-muted-foreground py-8",
					children: "Chargement..."
				}) }) : days.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 5,
					className: "text-center text-muted-foreground py-8",
					children: "Aucun envoi sur la période"
				}) }) : days.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-xs",
						children: d.date
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-right text-xs font-semibold",
						children: d.sent
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-right text-xs",
						children: d.opened
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-right text-xs",
						children: d.clicked
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-right text-xs",
						children: formatOpenRate(d.opened, d.delivered)
					})
				] }, d.date)) })] })
			})
		]
	});
};
/**
* Bornes et exclusions pour les statistiques d'engagement email.
*
* Pourquoi une borne basse : le webhook Resend n'a commencé à remonter les
* événements (delivered, opened, clicked, bounced, complained) que le
* 22 juillet 2026. Tout envoi antérieur existe en base sans aucune donnée de
* livraison, non parce qu'il n'a pas été délivré, mais parce que personne
* n'écoutait. Les inclure écrase mécaniquement le taux de livraison affiché
* (32 % observé, contre 99,8 % réels sur la période instrumentée) et conduit
* à un mauvais diagnostic. On refuse donc de calculer un taux sur cette zone
* aveugle.
*/
var EMAIL_TRACKING_START = /* @__PURE__ */ new Date("2026-07-22T00:00:00.000Z");
/**
* Templates non instrumentés : les emails d'authentification transitent par le
* hook auth et la file auth_emails, sans passage par le tuyau qui enregistre le
* resend_id. Aucun événement webhook ne peut donc leur être rattaché. Ils sont
* exclus des taux et comptés à part, pour ne jamais être confondus avec des
* non-délivrances.
*/
var UNINSTRUMENTED_TEMPLATES = [
	"signup",
	"magiclink",
	"recovery",
	"invite",
	"email_change",
	"reauthentication",
	"auth_emails"
];
function isUninstrumentedTemplate(template) {
	if (!template) return false;
	return UNINSTRUMENTED_TEMPLATES.includes(template);
}
/** Retourne la borne de début effective, jamais antérieure à la mise en service du webhook. */
function clampToTrackingStart(start) {
	return start < EMAIL_TRACKING_START ? EMAIL_TRACKING_START : start;
}
var authTemplates = [
	{
		name: "Confirmation d'inscription",
		trigger: "Après inscription",
		key: "signup"
	},
	{
		name: "Réinitialisation de mot de passe",
		trigger: "Demande de reset",
		key: "recovery"
	},
	{
		name: "Lien magique",
		trigger: "Connexion sans mot de passe",
		key: "magic-link"
	},
	{
		name: "Changement d'email",
		trigger: "Modification d'email",
		key: "email-change"
	},
	{
		name: "Ré-authentification",
		trigger: "Action sensible",
		key: "reauthentication"
	},
	{
		name: "Invitation",
		trigger: "Invitation envoyée",
		key: "invite"
	}
];
var TemplatesTab = () => {
	const { user } = useAuth();
	const [transactionalTemplates, setTransactionalTemplates] = (0, import_react.useState)([]);
	const [loadingTemplates, setLoadingTemplates] = (0, import_react.useState)(true);
	const [previewOpen, setPreviewOpen] = (0, import_react.useState)(false);
	const [previewHtml, setPreviewHtml] = (0, import_react.useState)("");
	const [previewSubject, setPreviewSubject] = (0, import_react.useState)("");
	const [previewName, setPreviewName] = (0, import_react.useState)("");
	const [loadingPreview, setLoadingPreview] = (0, import_react.useState)(false);
	const [testEmail, setTestEmail] = (0, import_react.useState)(user?.email || "");
	const [sendingTest, setSendingTest] = (0, import_react.useState)(null);
	const [authInfoOpen, setAuthInfoOpen] = (0, import_react.useState)(false);
	const fetchTemplates = (0, import_react.useCallback)(async () => {
		setLoadingTemplates(true);
		const { data, error } = await supabase.functions.invoke("admin-preview-email", { body: {} });
		if (!error && data?.templates) setTransactionalTemplates(data.templates);
		setLoadingTemplates(false);
	}, []);
	(0, import_react.useEffect)(() => {
		fetchTemplates();
	}, [fetchTemplates]);
	const handlePreview = async (templateName) => {
		setLoadingPreview(true);
		setPreviewOpen(true);
		setPreviewName(templateDisplayName(transactionalTemplates.find((t) => t.name === templateName)?.displayName ?? templateName));
		const { data, error } = await supabase.functions.invoke("admin-preview-email", { body: { templateName } });
		if (!error && data?.html) {
			setPreviewHtml(data.html);
			setPreviewSubject(data.subject);
		} else {
			setPreviewHtml("<p style='padding:20px;color:#999;'>Erreur lors du rendu du template.</p>");
			setPreviewSubject("");
		}
		setLoadingPreview(false);
	};
	const handleTestSend = async (templateName) => {
		if (!testEmail) {
			toast.error("Entrez un email de test");
			return;
		}
		setSendingTest(templateName);
		const { error } = await supabase.functions.invoke("send-transactional-email", { body: {
			templateName,
			recipientEmail: testEmail,
			idempotencyKey: `admin-test-${templateName}-${Date.now()}`
		} });
		if (error) toast.error("Erreur lors de l'envoi du test");
		else toast.success(`Email de test envoyé à ${testEmail}`);
		setSendingTest(null);
	};
	const handleAuthPreview = async (type) => {
		setLoadingPreview(true);
		setPreviewOpen(true);
		setPreviewName(authTemplates.find((t) => t.key === type)?.name || type);
		try {
			const { data, error } = await supabase.functions.invoke("admin-preview-email", { body: { authType: type } });
			if (!error && data?.html) {
				setPreviewHtml(data.html);
				setPreviewSubject("");
			} else setPreviewHtml("<p style='padding:20px;color:#999;'>Erreur lors du rendu du template auth.</p>");
		} catch {
			setPreviewHtml("<p style='padding:20px;color:#999;'>Erreur lors du rendu du template auth.</p>");
		}
		setLoadingPreview(false);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3 bg-accent/50 rounded-lg p-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "h-4 w-4 text-muted-foreground shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "text-xs font-medium text-muted-foreground",
						children: "Email de test"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						value: testEmail,
						onChange: (e) => setTestEmail(e.target.value),
						placeholder: "admin@example.com",
						className: "h-8 text-sm mt-0.5"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
				className: "font-medium text-sm mb-3 flex items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SendHorizontal, { className: "h-4 w-4 text-primary" }),
					" Modèles transactionnels",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: "secondary",
						className: "text-[10px]",
						children: transactionalTemplates.length
					})
				]
			}), loadingTemplates ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground py-4 text-center",
				children: "Chargement des templates..."
			}) : transactionalTemplates.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground py-4 text-center",
				children: "Aucun template transactionnel trouvé"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-2",
				children: transactionalTemplates.map((tpl) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "flex items-center justify-between py-3 px-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3 flex-1 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "h-4 w-4 text-primary shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-medium text-sm",
								children: templateDisplayName(tpl.displayName)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs text-muted-foreground truncate",
								children: ["Objet : ", tpl.subject]
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							variant: "outline",
							className: "h-7 text-xs gap-1",
							onClick: () => handlePreview(tpl.name),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-3.5 w-3.5" }), " Prévisualiser"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							variant: "outline",
							className: "h-7 text-xs gap-1",
							onClick: () => handleTestSend(tpl.name),
							disabled: sendingTest === tpl.name,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-3.5 w-3.5" }),
								" ",
								sendingTest === tpl.name ? "Envoi..." : "Envoyer un test"
							]
						})]
					})]
				}) }, tpl.name))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
				className: "font-medium text-sm mb-3 flex items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-4 w-4 text-muted-foreground" }),
					" Modèles d'authentification",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: "outline",
						className: "text-[10px]",
						children: "Auth"
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-2",
				children: authTemplates.map((tpl) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "flex items-center justify-between py-3 px-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3 flex-1 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "h-4 w-4 text-muted-foreground shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-medium text-sm",
								children: tpl.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs text-muted-foreground flex items-center gap-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-3 w-3" }),
									" ",
									tpl.trigger
								]
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 shrink-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "outline",
								className: "h-7 text-xs gap-1",
								onClick: () => handleAuthPreview(tpl.key),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-3.5 w-3.5" }), " Prévisualiser"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "default",
								className: "text-xs",
								children: "Auth"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "ghost",
								className: "h-7 text-xs gap-1",
								onClick: () => setAuthInfoOpen(true),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, { className: "h-3.5 w-3.5" })
							})
						]
					})]
				}) }, tpl.key))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: previewOpen,
				onOpenChange: setPreviewOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-2xl max-h-[85vh] flex flex-col",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
							className: "text-base",
							children: ["Prévisualisation, ", previewName]
						}), previewSubject && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted-foreground",
							children: ["Objet : ", previewSubject]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex-1 overflow-auto border rounded-lg bg-white",
							children: loadingPreview ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex items-center justify-center h-64 text-muted-foreground text-sm",
								children: "Rendu en cours..."
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
								srcDoc: previewHtml,
								className: "w-full h-[500px] border-0",
								sandbox: "allow-same-origin",
								title: "Email preview"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, {
							className: "flex-row gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "outline",
								size: "sm",
								className: "gap-1.5",
								onClick: () => handleTestSend(previewName),
								disabled: sendingTest === previewName,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-3.5 w-3.5" }),
									" ",
									sendingTest === previewName ? "Envoi..." : `Envoyer un test à ${testEmail || "..."}`
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								size: "sm",
								onClick: () => setPreviewOpen(false),
								children: "Fermer"
							})]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: authInfoOpen,
				onOpenChange: setAuthInfoOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-md",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
							className: "text-base flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, { className: "h-4 w-4 text-muted-foreground" }), " Template d'authentification"]
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "Ce template est géré dans le code source de l'application et ne peut pas être modifié depuis cette interface."
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-muted-foreground",
								children: [
									"Pour le modifier, contactez le support ou modifiez directement les fichiers dans ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
										className: "text-xs bg-muted px-1.5 py-0.5 rounded",
										children: "supabase/functions/_shared/email-templates/"
									}),
									"."
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogFooter, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							size: "sm",
							onClick: () => setAuthInfoOpen(false),
							children: "Compris"
						}) })
					]
				})
			})
		]
	});
};
var statusConfig = {
	pending: {
		label: "En attente",
		variant: "secondary"
	},
	sent: {
		label: "Envoyé",
		variant: "default"
	},
	failed: {
		label: "Échoué",
		variant: "destructive"
	},
	dlq: {
		label: "Abandonné après essais",
		variant: "destructive"
	},
	suppressed: {
		label: "Supprimé",
		variant: "outline"
	},
	bounced: {
		label: "Rebond",
		variant: "destructive"
	},
	complained: {
		label: "Plainte",
		variant: "destructive"
	}
};
var StatusBadge = ({ status }) => {
	const config = statusConfig[status] || {
		label: status,
		variant: "outline"
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
		variant: config.variant,
		className: "text-xs",
		children: config.label
	});
};
var UrgencyBadge = ({ metadata }) => {
	if (!metadata) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
		variant: "outline",
		className: "text-muted-foreground text-[10px]",
		children: "Standard"
	});
	if (metadata.isUrgent) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
		variant: "outline",
		className: "bg-warning-soft text-warning border-warning-border text-[10px]",
		children: "Urgent"
	});
	if (metadata.bypass) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
		variant: "outline",
		className: "bg-info/10 text-info border-info/30 text-[10px]",
		children: "Bypass"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
		variant: "outline",
		className: "text-muted-foreground text-[10px]",
		children: "Standard"
	});
};
var LogsTab = () => {
	const [logs, setLogs] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [timeRange, setTimeRange] = (0, import_react.useState)("24h");
	const [statusFilter, setStatusFilter] = (0, import_react.useState)("all");
	const [templateFilter, setTemplateFilter] = (0, import_react.useState)("all");
	const [templates, setTemplates] = (0, import_react.useState)([]);
	const [stats, setStats] = (0, import_react.useState)({
		total: 0,
		sent: 0,
		failed: 0,
		dlq: 0,
		suppressed: 0
	});
	const [statsTruncated, setStatsTruncated] = (0, import_react.useState)(false);
	const logsSeq = (0, import_react.useRef)(createSeqGuard());
	const fetchLogs = async () => {
		const token = logsSeq.current.next();
		setLoading(true);
		const start = periodStart(timeRange).toISOString();
		const statsPromise = fetchAllRows((from, to) => {
			let q = supabase.from("email_send_log").select("id, message_id, status, created_at").gte("created_at", start).order("created_at", { ascending: true }).order("id", { ascending: true });
			if (templateFilter !== "all") q = q.eq("template_name", templateFilter);
			return q.range(from, to);
		});
		let tableQuery = supabase.from("email_send_log").select("*").gte("created_at", start).order("created_at", { ascending: false }).order("id", { ascending: true }).limit(200);
		if (statusFilter !== "all") tableQuery = tableQuery.eq("status", statusFilter);
		if (templateFilter !== "all") tableQuery = tableQuery.eq("template_name", templateFilter);
		try {
			const [statsRes, tableRes] = await Promise.all([statsPromise, tableQuery]);
			if (!logsSeq.current.isCurrent(token)) return;
			if (tableRes.error) throw tableRes.error;
			const latest = dedupeByMessageId(statsRes.rows);
			setStats({
				total: latest.length,
				sent: latest.filter((l) => l.status === "sent").length,
				failed: latest.filter((l) => l.status === "failed").length,
				dlq: latest.filter((l) => l.status === "dlq").length,
				suppressed: latest.filter((l) => l.status === "suppressed").length
			});
			setStatsTruncated(statsRes.truncated);
			setLogs(dedupeByMessageId(tableRes.data || []).slice(0, 50));
		} catch {
			if (!logsSeq.current.isCurrent(token)) return;
			toast.error("Erreur lors du chargement des logs");
		}
		setLoading(false);
	};
	const fetchTemplates = async () => {
		const res = await fetchAllRows((from, to) => supabase.from("email_send_log").select("template_name").order("created_at", { ascending: true }).order("id", { ascending: true }).range(from, to)).catch(() => ({ rows: [] }));
		const unique = [...new Set(res.rows.map((d) => d.template_name).filter(Boolean))].sort();
		setTemplates(unique);
	};
	(0, import_react.useEffect)(() => {
		fetchTemplates();
	}, []);
	(0, import_react.useEffect)(() => {
		fetchLogs();
	}, [
		timeRange,
		statusFilter,
		templateFilter
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			stats.dlq > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-md border border-destructive/40 bg-destructive/5 px-3 py-2 text-sm flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: stats.dlq }),
					" email",
					stats.dlq > 1 ? "s" : "",
					" abandonné",
					stats.dlq > 1 ? "s" : "",
					" après 5 tentatives sur la période sélectionnée."
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: "outline",
					onClick: () => setStatusFilter("dlq"),
					children: "Voir"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted-foreground",
				children: [
					"Indicateurs calculés sur ",
					timeRange === "24h" ? "les dernières 24 heures" : timeRange === "7d" ? "les 7 derniers jours" : "les 30 derniers jours",
					", un envoi compté une fois (dernier statut). Tableau : 50 derniers envois."
				]
			}),
			statsTruncated && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "text-sm text-warning",
				children: "Données partielles, plus de 50 000 lignes sur la période"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 md:grid-cols-5 gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "pt-4 pb-3 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-2xl font-bold",
							children: stats.total
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted-foreground",
							children: "Total"
						})]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "pt-4 pb-3 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-2xl font-bold text-success",
							children: stats.sent
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted-foreground",
							children: "Envoyés"
						})]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "pt-4 pb-3 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-2xl font-bold text-destructive",
							children: stats.failed
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted-foreground",
							children: "Échoués"
						})]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						className: stats.dlq > 0 ? "border-destructive cursor-pointer hover:bg-destructive/5 transition-colors" : "cursor-pointer hover:bg-muted/50 transition-colors",
						onClick: () => setStatusFilter("dlq"),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "pt-4 pb-3 text-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: `text-2xl font-bold ${stats.dlq > 0 ? "text-destructive" : "text-muted-foreground"}`,
								children: stats.dlq
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs text-muted-foreground",
								children: "Abandonnés"
							})]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "pt-4 pb-3 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-2xl font-bold text-warning",
							children: stats.suppressed
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted-foreground",
							children: "Supprimés"
						})]
					}) })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2 items-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex gap-1",
						children: [
							"24h",
							"7d",
							"30d"
						].map((range) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: timeRange === range ? "default" : "outline",
							onClick: () => setTimeRange(range),
							children: range === "24h" ? "24h" : range === "7d" ? "7 jours" : "30 jours"
						}, range))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: statusFilter,
						onValueChange: setStatusFilter,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							className: "w-[140px] h-8 text-xs",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "all",
								children: "Tous les statuts"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "sent",
								children: "Envoyé"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "failed",
								children: "Échoué"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "dlq",
								children: "Abandonnés"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "suppressed",
								children: "Supprimé"
							})
						] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: templateFilter,
						onValueChange: setTemplateFilter,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							className: "w-[180px] h-8 text-xs",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: "all",
							children: "Tous les templates"
						}), templates.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: t,
							children: t
						}, t))] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "ghost",
						onClick: fetchLogs,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-3.5 w-3.5" })
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-md border overflow-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs",
						children: "Modèle"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs",
						children: "Type"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs",
						children: "Destinataire"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs",
						children: "Statut"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs",
						children: "Date"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs",
						children: "Erreur"
					})
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 6,
					className: "text-center text-muted-foreground py-8",
					children: "Chargement..."
				}) }) : logs.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 6,
					className: "text-center text-muted-foreground py-8",
					children: "Aucun email trouvé"
				}) }) : logs.slice(0, 50).map((log) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-xs font-mono",
						children: log.template_name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UrgencyBadge, { metadata: log.metadata }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-xs",
						children: log.recipient_email
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: log.status }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-xs text-muted-foreground",
						children: format(new Date(log.created_at), "dd MMM HH:mm", { locale: fr })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-xs text-destructive max-w-[200px] truncate",
						children: log.error_message || "·"
					})
				] }, log.id)) })] })
			})
		]
	});
};
var SuppressionsTab = () => {
	const [suppressions, setSuppressions] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [pendingUnblock, setPendingUnblock] = (0, import_react.useState)(null);
	const fetchSuppressions = async () => {
		setLoading(true);
		try {
			const { rows } = await fetchAllRows((from, to) => supabase.from("suppressed_emails").select("*").order("created_at", { ascending: false }).order("id", { ascending: true }).range(from, to));
			setSuppressions(rows);
		} catch {
			toast.error("Erreur lors du chargement des suppressions");
		}
		setLoading(false);
	};
	const handleUnblock = async () => {
		if (!pendingUnblock) return;
		const { error } = await supabase.from("suppressed_emails").delete().eq("id", pendingUnblock.id);
		if (error) toast.error("Erreur lors du déblocage");
		else {
			toast.success(`${pendingUnblock.email} débloqué`);
			setSuppressions((prev) => prev.filter((s) => s.id !== pendingUnblock.id));
		}
		setPendingUnblock(null);
	};
	(0, import_react.useEffect)(() => {
		fetchSuppressions();
	}, []);
	const reasonLabels = {
		unsubscribe: "Désabonnement",
		bounce: "Rebond",
		complaint: "Plainte spam"
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Emails bloqués automatiquement suite à un rebond, une plainte ou un désabonnement."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-md border overflow-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs",
						children: "Email"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs",
						children: "Raison"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs",
						children: "Date"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs",
						children: "Action"
					})
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 4,
					className: "text-center text-muted-foreground py-8",
					children: "Chargement..."
				}) }) : suppressions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 4,
					className: "text-center text-muted-foreground py-8",
					children: "Aucune adresse bloquée, tous les envois peuvent partir."
				}) }) : suppressions.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-sm",
						children: s.email
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: s.reason === "bounce" || s.reason === "complaint" ? "destructive" : "secondary",
						className: "text-xs",
						children: reasonLabels[s.reason] || adminLabel(s.reason)
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-xs text-muted-foreground",
						children: format(new Date(s.created_at), "dd MMM yyyy HH:mm", { locale: fr })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						variant: "ghost",
						className: "text-xs h-7",
						onClick: () => setPendingUnblock({
							id: s.id,
							email: s.email,
							reason: s.reason
						}),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldOff, { className: "h-3.5 w-3.5 mr-1" }), " Débloquer"]
					}) })
				] }, s.id)) })] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: !!pendingUnblock,
				onOpenChange: (o) => !o && setPendingUnblock(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Débloquer cet email ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, { children: [pendingUnblock?.email, " sera retiré de la liste des suppressions et pourra à nouveau recevoir des emails."] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Annuler" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					onClick: () => {
						if (pendingUnblock?.reason === "complaint" && !window.confirm(`Seconde confirmation : ${pendingUnblock?.email} a signalé un email comme spam. Le débloquer l'expose à de nouveaux envois. Confirmez-vous le déblocage ?`)) return;
						handleUnblock();
					},
					className: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
					children: "Débloquer"
				})] })] })
			})
		]
	});
};
var ConfigTab = () => {
	const [config, setConfig] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const fetchConfig = async () => {
		setLoading(true);
		const { data, error } = await supabase.from("email_send_state").select("*").eq("id", 1).single();
		if (!error && data) setConfig(data);
		setLoading(false);
	};
	const saveConfig = async () => {
		if (!config) return;
		setSaving(true);
		const { error } = await supabase.from("email_send_state").update({
			batch_size: config.batch_size,
			send_delay_ms: config.send_delay_ms,
			auth_email_ttl_minutes: config.auth_email_ttl_minutes,
			transactional_email_ttl_minutes: config.transactional_email_ttl_minutes
		}).eq("id", 1);
		if (error) toast.error("Erreur lors de la sauvegarde");
		else toast.success("Configuration sauvegardée");
		setSaving(false);
	};
	(0, import_react.useEffect)(() => {
		fetchConfig();
	}, []);
	if (loading || !config) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "text-center text-muted-foreground py-8",
		children: "Chargement..."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6 max-w-lg",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: "Paramètres de la file d'envoi. Les changements prennent effet immédiatement."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "text-sm font-medium",
						children: "Taille du batch"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground mb-2",
						children: [
							"Nombre d'emails traités par cycle (actuel : ",
							config.batch_size,
							")"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "number",
						min: 1,
						max: 100,
						value: config.batch_size,
						onChange: (e) => setConfig({
							...config,
							batch_size: parseInt(e.target.value) || 10
						})
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "text-sm font-medium",
						children: "Délai entre envois (ms)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground mb-2",
						children: [
							"Pause entre chaque email (actuel : ",
							config.send_delay_ms,
							"ms)"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "number",
						min: 0,
						max: 5e3,
						value: config.send_delay_ms,
						onChange: (e) => setConfig({
							...config,
							send_delay_ms: parseInt(e.target.value) || 200
						})
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "text-sm font-medium",
						children: "TTL emails d'authentification (minutes)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground mb-2",
						children: [
							"Durée de vie max d'un email d'auth (actuel : ",
							config.auth_email_ttl_minutes,
							" min)"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "number",
						min: 1,
						max: 120,
						value: config.auth_email_ttl_minutes,
						onChange: (e) => setConfig({
							...config,
							auth_email_ttl_minutes: parseInt(e.target.value) || 15
						})
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "text-sm font-medium",
						children: "TTL emails transactionnels (minutes)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground mb-2",
						children: [
							"Durée de vie max d'un email transactionnel (actuel : ",
							config.transactional_email_ttl_minutes,
							" min)"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "number",
						min: 1,
						max: 1440,
						value: config.transactional_email_ttl_minutes,
						onChange: (e) => setConfig({
							...config,
							transactional_email_ttl_minutes: parseInt(e.target.value) || 60
						})
					})
				] }),
				config.retry_after_until && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
					className: "border-warning-border bg-warning-soft",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
						className: "py-3 px-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-warning-foreground text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-4 w-4" }),
								"Rate-limit actif jusqu'à ",
								format(new Date(config.retry_after_until), "dd MMM HH:mm", { locale: fr })
							]
						})
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: saveConfig,
					disabled: saving,
					children: saving ? "Sauvegarde..." : "Sauvegarder"
				})
			]
		})]
	});
};
var pct = (num, den) => den > 0 ? `${(num / den * 100).toFixed(1)}%` : "·";
var EngagementTab = () => {
	const [rows, setRows] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [timeRange, setTimeRange] = (0, import_react.useState)("30d");
	const [totals, setTotals] = (0, import_react.useState)({
		sent: 0,
		delivered: 0,
		opened: 0,
		clicked: 0,
		bounced: 0,
		unsub: 0
	});
	const [uninstrumented, setUninstrumented] = (0, import_react.useState)(0);
	const [truncated, setTruncated] = (0, import_react.useState)(false);
	const [rowsTruncated, setRowsTruncated] = (0, import_react.useState)(false);
	const engagementSeq = (0, import_react.useRef)(createSeqGuard());
	const fetchStats = async () => {
		const token = engagementSeq.current.next();
		setLoading(true);
		const now = /* @__PURE__ */ new Date();
		const start = /* @__PURE__ */ new Date();
		if (timeRange === "24h") start.setHours(now.getHours() - 24);
		else if (timeRange === "7d") start.setDate(now.getDate() - 7);
		else if (timeRange === "30d") start.setDate(now.getDate() - 30);
		else if (timeRange === "90d") start.setDate(now.getDate() - 90);
		const effectiveStart = clampToTrackingStart(start);
		setTruncated(effectiveStart.getTime() !== start.getTime());
		let logs = [];
		let logsErr = null;
		let logsTruncated = false;
		try {
			const res = await fetchAllRows((from, to) => supabase.from("email_send_log").select("id,template_name,recipient_email,status,message_id,created_at,delivered_at,open_count,click_count,bounced_at,complained_at").gte("created_at", effectiveStart.toISOString()).order("created_at", { ascending: false }).order("id", { ascending: true }).range(from, to));
			logs = res.rows;
			logsTruncated = res.truncated;
		} catch (e) {
			logsErr = e;
		}
		if (!engagementSeq.current.isCurrent(token)) return;
		if (logsErr) {
			toast.error("Erreur lors du chargement");
			setLoading(false);
			return;
		}
		const byMsg = /* @__PURE__ */ new Map();
		(logs || []).forEach((r) => {
			const k = r.message_id || `${r.template_name}-${r.recipient_email}-${r.created_at}`;
			const prev = byMsg.get(k);
			if (!prev || new Date(r.created_at) > new Date(prev.created_at)) byMsg.set(k, r);
		});
		const dedupAll = Array.from(byMsg.values()).filter((r) => r.status === "sent" || r.delivered_at || r.open_count > 0 || r.click_count > 0);
		const dedup = dedupAll.filter((r) => !isUninstrumentedTemplate(r.template_name));
		setUninstrumented(dedupAll.length - dedup.length);
		const unsubRes = await fetchAllRows((from, to) => supabase.from("suppressed_emails").select("id,email,created_at").eq("reason", "unsubscribe").gte("created_at", effectiveStart.toISOString()).order("created_at", { ascending: true }).order("id", { ascending: true }).range(from, to)).catch(() => ({
			rows: [],
			truncated: false
		}));
		if (!engagementSeq.current.isCurrent(token)) return;
		const unsubs = unsubRes.rows;
		setRowsTruncated(logsTruncated || unsubRes.truncated);
		const unsubByTpl = /* @__PURE__ */ new Map();
		(unsubs || []).forEach((u) => {
			const tpl = dedup.filter((d) => d.recipient_email?.toLowerCase() === u.email?.toLowerCase() && new Date(d.created_at) <= new Date(u.created_at)).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0]?.template_name || "(non attribué)";
			unsubByTpl.set(tpl, (unsubByTpl.get(tpl) || 0) + 1);
		});
		const byTpl = /* @__PURE__ */ new Map();
		dedup.forEach((r) => {
			const t = r.template_name || "(inconnu)";
			const s = byTpl.get(t) || {
				template: t,
				sent: 0,
				delivered: 0,
				opened: 0,
				clicked: 0,
				bounced: 0,
				complained: 0,
				unsubscribed: 0
			};
			s.sent += 1;
			if (r.delivered_at) s.delivered += 1;
			if ((r.open_count || 0) > 0) s.opened += 1;
			if ((r.click_count || 0) > 0) s.clicked += 1;
			if (r.bounced_at) s.bounced += 1;
			if (r.complained_at) s.complained += 1;
			byTpl.set(t, s);
		});
		unsubByTpl.forEach((n, tpl) => {
			const s = byTpl.get(tpl) || {
				template: tpl,
				sent: 0,
				delivered: 0,
				opened: 0,
				clicked: 0,
				bounced: 0,
				complained: 0,
				unsubscribed: 0
			};
			s.unsubscribed = n;
			byTpl.set(tpl, s);
		});
		const list = Array.from(byTpl.values()).sort((a, b) => b.sent - a.sent);
		setRows(list);
		setTotals({
			sent: list.reduce((a, b) => a + b.sent, 0),
			delivered: list.reduce((a, b) => a + b.delivered, 0),
			opened: list.reduce((a, b) => a + b.opened, 0),
			clicked: list.reduce((a, b) => a + b.clicked, 0),
			bounced: list.reduce((a, b) => a + b.bounced, 0),
			unsub: (unsubs || []).length
		});
		setLoading(false);
	};
	(0, import_react.useEffect)(() => {
		fetchStats();
	}, [timeRange]);
	const exportCsv = () => {
		const lines = rows.map((r) => [
			r.template,
			r.sent,
			r.delivered,
			r.opened,
			r.clicked,
			r.bounced,
			r.complained,
			r.unsubscribed,
			pct(r.delivered, r.sent),
			formatOpenRate(r.opened, r.delivered),
			pct(r.clicked, r.delivered),
			pct(r.unsubscribed, r.delivered),
			pct(r.bounced, r.sent)
		].join(","));
		const blob = new Blob(["template,sent,delivered,opened,clicked,bounced,complained,unsubscribed,delivery_rate,open_rate,click_rate,unsub_rate,bounce_rate\n" + lines.join("\n")], { type: "text/csv" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `engagement-${timeRange}-${Date.now()}.csv`;
		a.click();
		URL.revokeObjectURL(url);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted-foreground",
				children: [
					"Open rate, click rate, désabonnements et bounces par template. Déduplication par ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
						className: "text-xs bg-muted px-1 rounded",
						children: "message_id"
					}),
					". Les taux d'ouverture/clic sont basés sur les emails ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "livrés" }),
					"."
				]
			}),
			rowsTruncated && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "text-sm text-warning",
				children: "Données partielles, plus de 50 000 lignes sur la période"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-md border bg-muted/40 p-3 text-xs text-muted-foreground space-y-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Période de calcul bornée au ",
					EMAIL_TRACKING_START.toLocaleDateString("fr-FR"),
					", date de mise en service du webhook Resend. Avant cette date, aucun événement de livraison n'était enregistré : ces envois sont bien partis, seul leur retour de livraison manque.",
					truncated ? " La fenêtre demandée a été raccourcie à cette borne." : ""
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: uninstrumented > 0 ? `${uninstrumented} email(s) d'authentification (inscription, réinitialisation, invitation) exclus des taux : non instrumentés, ils transitent par la file auth et ne peuvent pas remonter d'événement. Ce ne sont pas des non-délivrances.` : "Les emails d'authentification (inscription, réinitialisation, invitation) sont exclus des taux : non instrumentés, ils ne peuvent pas remonter d'événement." })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 md:grid-cols-6 gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "pt-4 pb-3 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-2xl font-bold",
							children: totals.sent
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted-foreground",
							children: "Envoyés"
						})]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "pt-4 pb-3 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-2xl font-bold",
							children: pct(totals.delivered, totals.sent)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted-foreground",
							children: "Livraison"
						})]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "pt-4 pb-3 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-2xl font-bold text-success",
							children: formatOpenRate(totals.opened, totals.delivered)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted-foreground",
							children: "Ouverture"
						})]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "pt-4 pb-3 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-2xl font-bold text-success",
							children: pct(totals.clicked, totals.delivered)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted-foreground",
							children: "Clic"
						})]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "pt-4 pb-3 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-2xl font-bold text-warning",
							children: pct(totals.unsub, totals.delivered)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted-foreground",
							children: "Désabos"
						})]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "pt-4 pb-3 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-2xl font-bold text-destructive",
							children: pct(totals.bounced, totals.sent)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted-foreground",
							children: "Rejets"
						})]
					}) })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2 items-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex gap-1",
						children: [
							"24h",
							"7d",
							"30d",
							"90d"
						].map((range) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: timeRange === range ? "default" : "outline",
							onClick: () => setTimeRange(range),
							children: range === "24h" ? "24h" : range === "7d" ? "7 jours" : range === "30d" ? "30 jours" : "90 jours"
						}, range))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "ghost",
						onClick: fetchStats,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-3.5 w-3.5" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex-1" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						onClick: exportCsv,
						disabled: rows.length === 0,
						children: "Export CSV"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-md border overflow-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs",
						children: "Modèle"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs text-right",
						children: "Envoyés"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs text-right",
						children: "Livrés"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs text-right",
						children: "Taux d'ouverture"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs text-right",
						children: "Taux de clic"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs text-right",
						children: "Unsub rate"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-xs text-right",
						children: "Rejets"
					})
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 7,
					className: "text-center text-muted-foreground py-8",
					children: "Chargement..."
				}) }) : rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 7,
					className: "text-center text-muted-foreground py-8",
					children: "Aucune donnée sur la période"
				}) }) : rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-xs font-mono",
						children: r.template
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-xs text-right",
						children: r.sent
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
						className: "text-xs text-right text-muted-foreground",
						children: [
							r.delivered,
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[10px]",
								children: [
									"(",
									pct(r.delivered, r.sent),
									")"
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
						className: "text-xs text-right",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium",
							children: formatOpenRate(r.opened, r.delivered)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-muted-foreground text-[10px] ml-1",
							children: [
								"(",
								r.opened,
								")"
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
						className: "text-xs text-right",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium",
							children: pct(r.clicked, r.delivered)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-muted-foreground text-[10px] ml-1",
							children: [
								"(",
								r.clicked,
								")"
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
						className: "text-xs text-right",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: r.unsubscribed > 0 ? "font-medium text-warning" : "text-muted-foreground",
							children: pct(r.unsubscribed, r.delivered)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-muted-foreground text-[10px] ml-1",
							children: [
								"(",
								r.unsubscribed,
								")"
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
						className: "text-xs text-right",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: r.bounced > 0 ? "text-destructive" : "text-muted-foreground",
							children: pct(r.bounced, r.sent)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-muted-foreground text-[10px] ml-1",
							children: [
								"(",
								r.bounced,
								")"
							]
						})]
					})
				] }, r.template)) })] })
			})
		]
	});
};
var TAB_CONTENT = {
	templates: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TemplatesTab, {}),
	confirmations: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmationsTab, {}),
	delivery: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DeliveryTab, {}),
	engagement: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EngagementTab, {}),
	"sitter-digest": () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitterDigestTab, {}),
	"mission-digest": () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MissionDigestTab, {}),
	queue: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QueueTab, {}),
	logs: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogsTab, {}),
	suppressions: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SuppressionsTab, {}),
	config: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfigTab, {})
};
var AdminEmails = () => {
	const [searchParams, setSearchParams] = useSearchParams();
	const resolved = resolveEmailTab(searchParams.get("tab"));
	if ("redirect" in resolved) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
		to: resolved.redirect,
		replace: true
	});
	const { section, tab } = resolved;
	const current = EMAIL_SECTIONS.find((s) => s.key === section);
	const setTab = (v) => {
		const next = new URLSearchParams(searchParams);
		next.set("tab", v);
		setSearchParams(next, { replace: true });
	};
	const Content = TAB_CONTENT[tab];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
				title: "Emails transactionnels",
				description: "Modèles, envois, performance et résumés quotidiens des emails automatiques."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tabs, {
				value: section,
				onValueChange: setTab,
				className: "space-y-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-x-auto -mx-1 px-1",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsList, {
						className: "w-max",
						children: EMAIL_SECTIONS.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
							value: s.key,
							children: s.label
						}, s.key))
					})
				})
			}),
			current.tabs.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-x-auto -mx-1 px-1",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex w-max gap-2",
					role: "tablist",
					"aria-label": `Sous-sections ${current.label}`,
					children: current.tabs.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						role: "tab",
						"aria-selected": t.key === tab,
						size: "sm",
						variant: t.key === tab ? "default" : "outline",
						onClick: () => setTab(t.key),
						children: t.label
					}, t.key))
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Content, {})
		]
	});
};
//#endregion
export { AdminEmails as default };
