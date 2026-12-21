import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as Mail } from "../_libs/lucide-react104.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { n as reportAdminReadError, t as UNAVAILABLE_LABEL } from "./readError-XAr8jo_E.mjs";
import { O as suppressionReasonLabel, g as adminLabel } from "./labels-C8lv1-8x.mjs";
import { t as fetchAllRows } from "./fetchAllRows-DXLshja5.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-C6V9g5Np.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, l as AlertDialogTrigger, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { n as ilikeContains, t as createSeqGuard } from "./requestSeq-CQvSq5Pr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminEmailHealth-DD7-9JUL.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var OnboardingReminderCard = () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
	className: "text-base flex items-center gap-2",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "h-4 w-4" }), "Rappels onboarding"]
}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
	className: "text-sm text-muted-foreground mb-4",
	children: "Envoyer manuellement l'email J+1 aux inscrits des dernières 48h avec un profil complété à moins de 60%."
}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialog, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTrigger, {
	asChild: true,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
		variant: "outline",
		size: "sm",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "h-4 w-4 mr-2" }), "Envoyer onboarding J+1 maintenant"]
	})
}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Confirmer l'envoi" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, { children: "Cela enverra un email de rappel aux membres inscrits dans les dernières 48h dont le profil est complété à moins de 60%. Les doublons sont automatiquement exclus." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Annuler" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
	onClick: async () => {
		try {
			const { data, error } = await supabase.functions.invoke("send-onboarding-j1", { body: {
				minHours: 0,
				maxHours: 48
			} });
			if (error) throw error;
			toast.success(`Envoi terminé : ${data?.sent ?? 0} email(s) envoyé(s), ${data?.skipped ?? 0} ignoré(s)`);
		} catch (err) {
			toast.error("Erreur lors de l'envoi : " + (err.message || "Erreur inconnue"));
		}
	},
	children: "Confirmer l'envoi"
})] })] })] })] })] });
/** Lot A10 : tous les statuts connus, pour que la somme égale le total. */
var SEND_STATUSES = [
	"sent",
	"failed",
	"dlq",
	"pending",
	"suppressed",
	"bounced",
	"deferred",
	"unsubscribed_category",
	"cancelled"
];
var SEND_STATUS_FR = {
	sent: "Envoyé",
	failed: "Échec",
	dlq: "Échec définitif",
	pending: "En attente",
	suppressed: "Adresse bloquée",
	bounced: "Rejeté par le serveur",
	deferred: "Différé",
	unsubscribed_category: "Catégorie désactivée",
	cancelled: "Annulé",
	other: "Autre statut"
};
var DEFERRED_STATUS_FR = {
	pending: "En attente",
	sent: "Envoyé",
	failed: "Échec",
	expired: "Expiré",
	abandoned: "Abandonné",
	superseded: "Remplacé"
};
/** Compte par statut, sans perdre de statut inconnu. */
function countSendStatuses(statuses) {
	const c = { total: 0 };
	for (const st of SEND_STATUSES) c[st] = 0;
	c.other = 0;
	for (const st of statuses) {
		c.total++;
		if (st in c && st !== "total") c[st]++;
		else c.other++;
	}
	return c;
}
/** File différée : tous les statuts, alerte sur scheduled_for dépassé. */
function summarizeDeferred(rows, now = Date.now()) {
	const byStatus = {};
	let lateCount = 0;
	let oldest = null;
	for (const r of rows) {
		byStatus[r.status] = (byStatus[r.status] ?? 0) + 1;
		if (r.status === "pending" && r.scheduled_for) {
			const late = (now - new Date(r.scheduled_for).getTime()) / 1e3;
			if (late > 3600) {
				lateCount++;
				if (oldest == null || late > oldest) oldest = late;
			}
		}
	}
	return {
		byStatus,
		lateCount,
		oldest_late_seconds: oldest
	};
}
var formatAge = (seconds) => {
	if (seconds == null) return "jamais";
	if (seconds < 60) return `${Math.round(seconds)}s`;
	if (seconds < 3600) return `${Math.round(seconds / 60)} min`;
	if (seconds < 86400) return `${Math.round(seconds / 3600)} h`;
	return `${Math.round(seconds / 86400)} j`;
};
var StatCard = ({ label, value, hint, tone = "muted" }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
		className: tone === "destructive" ? "border-destructive/50" : tone === "warning" ? "border-warning-border" : tone === "success" ? "border-success/50" : "",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "pt-4 pb-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-xs text-muted-foreground",
					children: label
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `text-2xl font-semibold mt-1 ${tone === "destructive" ? "text-destructive" : tone === "warning" ? "text-warning" : tone === "success" ? "text-success" : "text-foreground"}`,
					children: value
				}),
				hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-[11px] text-muted-foreground mt-1",
					children: hint
				})
			]
		})
	});
};
var PAGE_SIZE = 25;
function AdminEmailHealth() {
	const [health, setHealth] = (0, import_react.useState)(null);
	const [healthLoading, setHealthLoading] = (0, import_react.useState)(true);
	const [logs24h, setLogs24h] = (0, import_react.useState)(null);
	const [logs7d, setLogs7d] = (0, import_react.useState)(null);
	const [deferred, setDeferred] = (0, import_react.useState)(null);
	const [pausedList, setPausedList] = (0, import_react.useState)(null);
	const [showPaused, setShowPaused] = (0, import_react.useState)(false);
	const massPaused = pausedList?.length ?? 0;
	const [suppressedTotal, setSuppressedTotal] = (0, import_react.useState)(0);
	const [suppressedList, setSuppressedList] = (0, import_react.useState)([]);
	const [suppressedPage, setSuppressedPage] = (0, import_react.useState)(0);
	const [suppressedSearch, setSuppressedSearch] = (0, import_react.useState)("");
	const [suppressedLoading, setSuppressedLoading] = (0, import_react.useState)(true);
	const [refreshing, setRefreshing] = (0, import_react.useState)(false);
	const [partial, setPartial] = (0, import_react.useState)(false);
	const fetchHealth = (0, import_react.useCallback)(async () => {
		setHealthLoading(true);
		const { data, error } = await supabase.rpc("admin_email_pipeline_health");
		if (error) toast.error("Impossible de charger l'état du pipeline");
		else {
			const row = Array.isArray(data) ? data[0] : data;
			setHealth(row ?? null);
		}
		setHealthLoading(false);
	}, []);
	const fetchSendCounts = (0, import_react.useCallback)(async (sinceHours) => {
		const since = (/* @__PURE__ */ new Date(Date.now() - sinceHours * 3600 * 1e3)).toISOString();
		const { rows: data, truncated } = await fetchAllRows((from, to) => supabase.from("email_send_log").select("message_id, id, status, created_at").gte("created_at", since).order("created_at", { ascending: false }).order("id", { ascending: false }).range(from, to));
		if (truncated) setPartial(true);
		const seen = /* @__PURE__ */ new Map();
		(data || []).forEach((r) => {
			const key = r.message_id || r.id;
			if (!seen.has(key)) seen.set(key, r.status);
		});
		return countSendStatuses([...seen.values()]);
	}, []);
	const fetchDeferred = (0, import_react.useCallback)(async () => {
		const { rows: data, truncated } = await fetchAllRows((from, to) => supabase.from("email_deferred_queue").select("status, scheduled_for, created_at").order("id", { ascending: true }).range(from, to));
		if (truncated) setPartial(true);
		return summarizeDeferred(data || []);
	}, []);
	const fetchMassPaused = (0, import_react.useCallback)(async () => {
		const { data, error } = await supabase.from("mass_emails").select("id, subject, created_at, recipients_count, sent_count").eq("status", "paused").order("created_at", { ascending: false });
		if (error) throw error;
		return data ?? [];
	}, []);
	const suppressedSeq = (0, import_react.useRef)(createSeqGuard());
	const fetchSuppressed = (0, import_react.useCallback)(async (page, search) => {
		const token = suppressedSeq.current.next();
		setSuppressedLoading(true);
		const term = search.trim();
		let countQuery = supabase.from("suppressed_emails").select("id", {
			count: "exact",
			head: true
		});
		if (term) countQuery = countQuery.ilike("email", ilikeContains(term));
		const { count: totalCount } = await countQuery;
		let listQuery = supabase.from("suppressed_emails").select("id, email, reason, created_at").order("created_at", { ascending: false }).order("id", { ascending: true }).range(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE - 1);
		if (term) listQuery = listQuery.ilike("email", ilikeContains(term));
		const { data, error } = await listQuery;
		if (!suppressedSeq.current.isCurrent(token)) return;
		if (error) toast.error("Erreur lors du chargement des désabonnés");
		setSuppressedList(data || []);
		setSuppressedTotal(totalCount ?? 0);
		setSuppressedLoading(false);
	}, []);
	const refreshAll = (0, import_react.useCallback)(async () => {
		setRefreshing(true);
		setPartial(false);
		try {
			const [a, b, def, mp] = await Promise.all([
				fetchSendCounts(24),
				fetchSendCounts(168),
				fetchDeferred(),
				fetchMassPaused()
			]);
			setLogs24h(a);
			setLogs7d(b);
			setDeferred(def);
			setPausedList(mp);
			await fetchHealth();
		} catch (e) {
			reportAdminReadError("Santé email", e);
		} finally {
			setRefreshing(false);
		}
	}, [
		fetchSendCounts,
		fetchDeferred,
		fetchMassPaused,
		fetchHealth
	]);
	(0, import_react.useEffect)(() => {
		refreshAll();
	}, [refreshAll]);
	const [suppressedSearchDebounced, setSuppressedSearchDebounced] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		const t = setTimeout(() => setSuppressedSearchDebounced(suppressedSearch), 300);
		return () => clearTimeout(t);
	}, [suppressedSearch]);
	(0, import_react.useEffect)(() => {
		fetchSuppressed(suppressedPage, suppressedSearchDebounced);
	}, [
		fetchSuppressed,
		suppressedPage,
		suppressedSearchDebounced
	]);
	const lastRunTone = "muted";
	const failureRateTone = (0, import_react.useMemo)(() => {
		if (!health || health.failure_rate_1h == null) return "muted";
		if (health.failure_rate_1h > .3) return "destructive";
		if (health.failure_rate_1h > .1) return "warning";
		return "success";
	}, [health]);
	const oldestPendingTone = (0, import_react.useMemo)(() => {
		if (!health || health.oldest_pending_age_seconds == null) return "success";
		if (health.oldest_pending_age_seconds > 900) return "destructive";
		if (health.oldest_pending_age_seconds > 300) return "warning";
		return "success";
	}, [health]);
	const stuckTone = health?.stuck_rate_limit ? "destructive" : health ? "success" : "muted";
	const dlqTone = (health?.dlq_last_hour ?? 0) > 0 ? "destructive" : "success";
	const failureRate7d = logs7d && logs7d.total > 0 ? (logs7d.failed + logs7d.dlq + logs7d.bounced) / logs7d.total * 100 : 0;
	const deferredPendingLate = (deferred?.lateCount ?? 0) > 0;
	const suppressedPageCount = Math.max(1, Math.ceil(suppressedTotal / PAGE_SIZE));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6 p-6 max-w-7xl mx-auto",
		children: [
			partial && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-warning",
				children: "Données partielles : plafond de 50 000 lignes atteint."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
				title: "Santé email",
				description: "Délivrabilité, différés, campagnes et désabonnés, en un seul écran.",
				actions: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					size: "sm",
					onClick: refreshAll,
					disabled: refreshing,
					children: refreshing ? "Rafraîchissement…" : "Rafraîchir"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-sm font-medium text-muted-foreground uppercase tracking-wide",
					children: "Pipeline d'envoi"
				}), healthLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Chargement…"
				}) : health ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 md:grid-cols-5 gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
							label: "Dernier passage du worker (file d'authentification)",
							value: formatAge(health.last_run_age_seconds),
							hint: health.last_run_at ? format(new Date(health.last_run_at), "d MMM HH:mm", { locale: fr }) : "aucun run",
							tone: lastRunTone
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
							label: "Plus vieux message en attente",
							value: formatAge(health.oldest_pending_age_seconds),
							hint: "File d'envoi (connexion et transactionnel)",
							tone: oldestPendingTone
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
							label: "Taux d'échec (1h)",
							value: health.failure_rate_1h == null ? "·" : `${Math.round(health.failure_rate_1h * 100)}%`,
							hint: `${health.attempts_1h ?? 0} tentative${(health.attempts_1h ?? 0) > 1 ? "s" : ""}`,
							tone: failureRateTone
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
							label: "Rate limit bloqué",
							value: health.stuck_rate_limit ? "Oui" : "Non",
							hint: health.retry_after_until ? `jusqu'à ${format(new Date(health.retry_after_until), "HH:mm", { locale: fr })}` : "429 non actif",
							tone: stuckTone
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
							label: "Abandonnés, dernière heure",
							value: health.dlq_last_hour ?? 0,
							hint: "Échecs définitifs après 5 tentatives",
							tone: dlqTone
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Aucune donnée."
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-sm font-medium text-muted-foreground uppercase tracking-wide",
					children: "Envois"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "pt-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Statut" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
							className: "text-right",
							children: "24h"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
							className: "text-right",
							children: "7 jours"
						})
					] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableBody, { children: [[...SEND_STATUSES, "other"].filter((s) => s !== "other" || (logs7d?.other ?? 0) > 0).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: SEND_STATUS_FR[s] ?? adminLabel(s) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "text-right tabular-nums",
							children: logs24h ? logs24h[s] : "·"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "text-right tabular-nums",
							children: logs7d ? logs7d[s] : "·"
						})
					] }, s)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "font-medium",
							children: "Total unique"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "text-right tabular-nums font-medium",
							children: logs24h ? logs24h.total : "·"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "text-right tabular-nums font-medium",
							children: logs7d ? logs7d.total : "·"
						})
					] })] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted-foreground",
							children: "Taux d'échec 7 jours : "
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: failureRate7d > 30 ? "text-destructive font-medium" : failureRate7d > 10 ? "text-warning font-medium" : "text-success font-medium",
							children: [failureRate7d.toFixed(1), "%"]
						})]
					})]
				}) })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-medium text-muted-foreground uppercase tracking-wide",
						children: "Emails différés (email_deferred_queue)"
					}),
					deferredPendingLate && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-md border border-destructive/40 bg-destructive/5 px-3 py-2 text-sm",
						children: [
							deferred.lateCount,
							" email",
							deferred.lateCount > 1 ? "s" : "",
							" en attente dont l'heure prévue est dépassée de plus d'une heure (le plus en retard : ",
							formatAge(deferred.oldest_late_seconds),
							")."
						]
					}),
					!deferred ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-destructive",
						children: UNAVAILABLE_LABEL
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 md:grid-cols-4 gap-3",
						children: [Object.entries(deferred.byStatus).sort((a, b) => b[1] - a[1]).map(([st, n]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
							label: DEFERRED_STATUS_FR[st] ?? adminLabel(st),
							value: n.toLocaleString("fr-FR"),
							tone: st === "pending" && deferredPendingLate ? "destructive" : st === "sent" ? "success" : st === "failed" ? "warning" : "muted"
						}, st)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
							label: "Retard du plus ancien en attente",
							value: formatAge(deferred.oldest_late_seconds),
							hint: "Mesuré depuis l'heure prévue d'envoi",
							tone: deferredPendingLate ? "destructive" : "muted"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-sm font-medium text-muted-foreground uppercase tracking-wide",
					children: "Campagnes de masse"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "pt-4 pb-4 flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium",
								children: pausedList ? massPaused : UNAVAILABLE_LABEL
							}),
							" campagne",
							massPaused > 1 ? "s" : "",
							" en pause."
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs text-muted-foreground",
						children: "À reprendre ou annuler manuellement."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							disabled: massPaused === 0,
							onClick: () => setShowPaused((v) => !v),
							children: showPaused ? "Masquer la liste" : "Voir la liste"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							size: "sm",
							variant: "ghost",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/admin/envois-groupes",
								children: "Envois groupés"
							})
						})]
					})]
				}), showPaused && pausedList && pausedList.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
					className: "pt-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "divide-y divide-border text-sm",
						"data-testid": "paused-campaigns",
						children: pausedList.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-center justify-between gap-3 py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate",
								children: c.subject
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "shrink-0 text-xs text-muted-foreground",
								children: [
									format(new Date(c.created_at), "d MMM yyyy", { locale: fr }),
									" · ",
									(c.sent_count ?? 0).toLocaleString("fr-FR"),
									" envoyés sur ",
									(c.recipients_count ?? 0).toLocaleString("fr-FR")
								]
							})]
						}, c.id))
					})
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-medium text-muted-foreground uppercase tracking-wide",
						children: "Désabonnés & suppression list"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
						variant: "secondary",
						children: [suppressedTotal, " au total"]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
					className: "pb-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center gap-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							placeholder: "Rechercher un email…",
							value: suppressedSearch,
							onChange: (e) => {
								setSuppressedPage(0);
								setSuppressedSearch(e.target.value);
							},
							className: "max-w-sm"
						})
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [suppressedLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground py-4",
					children: "Chargement…"
				}) : suppressedList.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground py-4",
					children: "Aucune entrée."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Email" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Raison" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-right",
						children: "Ajouté le"
					})
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: suppressedList.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "font-mono text-xs",
						children: s.email
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: "outline",
						className: "text-xs capitalize",
						children: suppressionReasonLabel(s.reason)
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-right text-xs text-muted-foreground",
						children: format(new Date(s.created_at), "d MMM yyyy HH:mm", { locale: fr })
					})
				] }, s.id)) })] }), suppressedTotal > PAGE_SIZE && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between mt-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs text-muted-foreground",
						children: [
							"Page ",
							suppressedPage + 1,
							" / ",
							suppressedPageCount
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							disabled: suppressedPage === 0,
							onClick: () => setSuppressedPage((p) => Math.max(0, p - 1)),
							children: "Précédent"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							disabled: suppressedPage + 1 >= suppressedPageCount,
							onClick: () => setSuppressedPage((p) => p + 1),
							children: "Suivant"
						})]
					})]
				})] })] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-sm font-medium text-muted-foreground uppercase tracking-wide",
					children: "Rappels onboarding"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OnboardingReminderCard, {})]
			})
		]
	});
}
//#endregion
export { DEFERRED_STATUS_FR, SEND_STATUSES, SEND_STATUS_FR, countSendStatuses, AdminEmailHealth as default, summarizeDeferred };
