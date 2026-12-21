import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { r as useQueryClient } from "../_libs/tanstack__react-query2.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as lazyWithRetry } from "./lazyWithRetry-B5uZHtWX.mjs";
import { a as CalendarX, i as MailPlus, n as Repeat, r as OctagonAlert, t as ScanFace } from "../_libs/lucide-react24.mjs";
import { t as ChevronDown } from "../_libs/lucide-react32.mjs";
import { t as ChevronUp } from "../_libs/lucide-react35.mjs";
import { t as CircleCheck } from "../_libs/lucide-react38.mjs";
import { t as Clock } from "../_libs/lucide-react46.mjs";
import { t as ExternalLink } from "../_libs/lucide-react61.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as Mail } from "../_libs/lucide-react104.mjs";
import { t as PenLine } from "../_libs/lucide-react121.mjs";
import { t as RefreshCw } from "../_libs/lucide-react126.mjs";
import { t as Search } from "../_libs/lucide-react133.mjs";
import { t as Send } from "../_libs/lucide-react134.mjs";
import { t as ShieldAlert } from "../_libs/lucide-react138.mjs";
import { t as Star } from "../_libs/lucide-react146.mjs";
import { t as TriangleAlert } from "../_libs/lucide-react156.mjs";
import { r as useFeatureFlag } from "./useFeatureFlag-DL25ql65.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as formatDistanceToNow } from "../_libs/date-fns19.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as Skeleton } from "./skeleton-DiZLvPFt.mjs";
import { n as reportAdminReadError, t as UNAVAILABLE_LABEL } from "./readError-XAr8jo_E.mjs";
import { S as displayText, g as adminLabel } from "./labels-C8lv1-8x.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { i as LoadingState, n as ErrorState, r as KpiTile } from "./ui-Cbqex9Ey.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { i as AccordionTrigger, n as AccordionContent, r as AccordionItem, t as Accordion } from "./accordion-CgKXgs2i.mjs";
import { t as CollapsibleSection } from "./CollapsibleSection-C-i2KF1P.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { a as useRecentActivity, i as useListingFlow, r as useKeyFigures } from "./useDashboardData-CuGXJXe2.mjs";
import { t as ProfileCompletionCohortsCard } from "./ProfileCompletionCohortsCard-y8Cs5Az7.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { n as refreshAdminBadges } from "./useAdminBadges-DmbGYpv9.mjs";
import { C as useWorkList, E as workListCountText, S as unavailableSentence, _ as isSitStarted, a as SIGNAL_TYPES, b as sitGroupLine, c as applyOwnerAbsence, d as buildGestures, f as daysUntilStart, g as isSitImminent, h as hebdoBreakdown, i as SIGNAL_ACTIONS, l as autoBreakdown, m as hasDestination, n as AUTO_RELANCE_TEMPLATES, o as SIT_ACTION_PRIORITY, p as gesturesSentence, r as QUEUE_GROUP_LABELS, s as SIT_TIMED_TYPES, t as ANIMATE_TYPES, u as broadcastSitIds, v as signalAction, x as sitGroupSummary, y as signalConfig } from "./useWorkList-CY738j7e.mjs";
import { n as AlertDescription, t as Alert } from "./alert-CYuC96MZ.mjs";
import { t as WriteToMemberDialog } from "./WriteToMemberDialog-S5iPR8-R.mjs";
import { a as clampRadiusInput, d as proximityEmptyText, f as radiusConfirmationTitle, i as MAX_RADIUS_KM, l as manualDraftReminderMessage, n as DRAFT_REMINDER_SKIP_LABELS, o as draftReminderHistoryFilter, s as draftReminderStageDecision, u as needsRadiusConfirmation } from "./proximityRadius-_NVSRD2E.mjs";
import { n as SitOwnerAbsenceNotice } from "./OwnerAbsenceBadge-Weln74yF.mjs";
import { t as memberMessageDrafts } from "./memberMessageDrafts-o6tS69EA.mjs";
import { t as AccountMeasureDialog } from "./AccountMeasureDialog-D2MtN4hu.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminOverview-BJ64zNrY.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot TRF-6 (15/11/2026) : installation de l'application, lue dans « Vue
* d'ensemble » (rubrique Activation). Elle quitte l'onglet Entonnoir de
* /admin/traffic, qui se resserre sur l'inscription.
*/
var EVENTS = [
	["pwa_install_suggestion_shown", "Propositions d'installation"],
	["pwa_install_guide_viewed", "Consultations du guide"],
	["pwa_installed", "Installations confirmées par le navigateur"],
	["pwa_app_open", "Ouvertures en mode app"]
];
function AppInstallCard({ days = 30 }) {
	const { data, isError } = useQuery({
		queryKey: ["admin-app-install", days],
		staleTime: 3e5,
		queryFn: async () => {
			const until = /* @__PURE__ */ new Date();
			const since = /* @__PURE__ */ new Date(until.getTime() - days * 864e5);
			const { data: rows, error } = await supabase.rpc("admin_analytics_event_counts", {
				_since: since.toISOString(),
				_until: until.toISOString(),
				_role: null
			});
			if (error) {
				reportAdminReadError("Installation de l'application", error);
				throw error;
			}
			return new Map((rows ?? []).map((r) => [r.event_type, Number(r.cnt)]));
		}
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		"data-testid": "app-install-card",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
			className: "text-base",
			children: "Installation de Guardiens"
		}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted-foreground",
					children: [days, " derniers jours, tous rôles."]
				}),
				isError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-destructive",
					children: UNAVAILABLE_LABEL
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
					className: "grid grid-cols-2 md:grid-cols-4 gap-4",
					children: EVENTS.map(([event, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: "text-sm text-muted-foreground",
						children: label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
						className: "text-2xl font-semibold tabular-nums",
						children: data ? (data.get(event) ?? 0).toLocaleString("fr-FR") : "·"
					})] }, event))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "Les confirmations dépendent du navigateur : les installations manuelles sur iPhone s'ajoutent à part. Les ouvertures sont comptées une fois par session et par compte connecté."
				})
			]
		})]
	});
}
/**
* Lot A13 : la dernière analyse est lue directement dans la table
* admin_activity_analysis (lecture réservée aux admins), sans appel de
* fonction serveur au chargement. La fonction admin-activity-analysis n'est
* appelée qu'au clic sur « Générer » ou « Régénérer l'analyse ».
*/
function useActivityAnalysis() {
	const [analysis, setAnalysis] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [error, setError] = (0, import_react.useState)(false);
	const [refreshing, setRefreshing] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		(async () => {
			try {
				const { data, error } = await supabase.from("admin_activity_analysis").select("summary, actions, generated_at").order("generated_at", { ascending: false }).limit(1).maybeSingle();
				if (error) throw error;
				if (cancelled) return;
				setAnalysis(data && typeof data.summary === "string" ? {
					analysis: data.summary,
					actions: Array.isArray(data.actions) ? data.actions : [],
					generated_at: data.generated_at
				} : null);
			} catch {
				if (!cancelled) setError(true);
			} finally {
				if (!cancelled) setLoading(false);
			}
		})();
		return () => {
			cancelled = true;
		};
	}, []);
	return {
		analysis,
		loading,
		error,
		refreshing,
		refresh: (0, import_react.useCallback)(async () => {
			setRefreshing(true);
			try {
				const { data, error } = await supabase.functions.invoke("admin-activity-analysis", { body: { mode: "refresh" } });
				if (error) throw error;
				const payload = data?.analysis;
				if (payload && typeof payload.analysis === "string") {
					setAnalysis(payload);
					setError(false);
				}
				toast.success("Analyse régénérée.");
			} catch (e) {
				toast.error(`Analyse impossible : ${e.message}`);
			} finally {
				setRefreshing(false);
			}
		}, [])
	};
}
var ACTIVITY_BADGE = {
	inscription: {
		label: "Inscription",
		variant: "secondary"
	},
	annonce: {
		label: "Annonce",
		variant: "outline"
	},
	avis: {
		label: "Avis",
		variant: "secondary"
	},
	candidature: {
		label: "Candidature",
		variant: "outline"
	},
	publication: {
		label: "Publication",
		variant: "secondary"
	},
	confirmation: {
		label: "Garde confirmée",
		variant: "secondary"
	},
	expiration: {
		label: "Annonce expirée",
		variant: "outline"
	},
	brouillon: {
		label: "Remise en brouillon",
		variant: "outline"
	},
	depublication: {
		label: "Retirée",
		variant: "outline"
	},
	suppression: {
		label: "Suppression compte",
		variant: "destructive"
	}
};
/** Activité récente, dépliée sur la vue d'ensemble (lot A13). */
var RecentActivity = ({ activity, loading, error }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CollapsibleSection, {
	title: "Activité récente",
	defaultOpen: true,
	testId: "overview-activity",
	children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoadingState, {}) : error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {}) : activity.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-muted-foreground",
		children: "Aucune activité récente."
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "space-y-0",
		children: activity.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: item.link,
			className: "flex items-start gap-3 w-full text-left py-3 px-2 rounded-lg hover:bg-accent/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mt-1.5 w-2 h-2 rounded-full bg-primary shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 flex-wrap",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: ACTIVITY_BADGE[item.type].variant,
						className: "text-[10px] px-1.5 py-0",
						children: ACTIVITY_BADGE[item.type].label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-foreground",
						children: item.text
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground mt-0.5",
					children: formatDistanceToNow(new Date(item.time), {
						addSuffix: true,
						locale: fr
					})
				})]
			})]
		}, item.id))
	})
});
var STALE_AFTER_MS = 864e5;
/**
* Narratif de l'analyse IA de l'activité, avec horodatage et bandeau de
* péremption. Les actions suggérées sont fusionnées dans la file
* « À traiter » (SignalsSection) : cette carte ne les affiche pas.
*/
var ActivityAnalysisCard = ({ analysis, loading, error, refreshing, onRefresh, collapsible }) => {
	const valid = !!analysis && typeof analysis.analysis === "string";
	const stale = valid && Date.now() - new Date(analysis.generated_at).getTime() > STALE_AFTER_MS;
	const body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoadingState, {}) : error && !valid ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {}) : !valid ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: "Aucune analyse disponible. Lancez la génération pour obtenir la première."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			stale && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-lg border border-warning/40 bg-warning/10 px-3 py-2 text-xs text-warning-foreground",
				children: "Analyse basée sur des chiffres de plus de 24 h. Régénérez pour actualiser."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-foreground leading-relaxed whitespace-pre-line",
				children: analysis.analysis
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted-foreground",
				children: [
					"Chiffres arrêtés au",
					" ",
					new Date(analysis.generated_at).toLocaleString("fr-FR", {
						day: "2-digit",
						month: "2-digit",
						year: "numeric",
						hour: "2-digit",
						minute: "2-digit"
					})
				]
			})
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			variant: "outline",
			size: "sm",
			onClick: onRefresh,
			disabled: refreshing || loading,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, {
				className: `h-4 w-4 mr-2 ${refreshing ? "animate-spin" : ""}`,
				"aria-hidden": true
			}), refreshing ? "Analyse en cours…" : valid ? "Régénérer l'analyse" : "Générer l'analyse"]
		})]
	});
	if (collapsible) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CollapsibleSection, {
		title: "Analyse IA de l'activité",
		children: body
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-xl border border-border bg-card p-6 shadow-sm",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "mb-4 text-base font-heading font-semibold",
			children: "Analyse IA de l'activité"
		}), body]
	});
};
/**
* CronHealthCard : santé des crons edge, sourcée à 100 % de cron_run_log
* via admin_cron_health (l'âge de la dernière exécution et le ratio
* d'échecs 7 j proviennent de la même table de logs).
*
* Trois états calculés côté RPC :
*  - ok : 0 échec sur 7 j et dernière exécution dans la fenêtre attendue
*  - degraded : au moins 1 échec ou passage partiel sur 7 j
*  - désactivé : toutes ses planifications cron.job inactives, hors liste (lot CRON1)
*  - critical : aucune exécution dans la fenêtre attendue (2x la périodicité
*    déclarée du cron, convention historique du contrôle de fraîcheur)
*
* Affichage : une ligne de résumé, puis uniquement les crons dégradés ou
* critiques. Les crons sains sont repliés derrière un accordéon fermé.
*
* Respecte le feature flag admin_signals_active.
*/
var STATE_STYLE = {
	critical: "bg-destructive/10 text-destructive border-destructive/30",
	degraded: "bg-warning/10 text-warning-foreground border-warning/30",
	ok: "bg-muted text-muted-foreground border-border"
};
var STATE_LABEL = {
	critical: "Critique",
	degraded: "Dégradé",
	ok: "Sain"
};
function formatAge(minutes) {
	if (minutes == null) return "jamais exécuté";
	if (minutes < 1) return "à l'instant";
	if (minutes < 60) return `il y a ${Math.round(minutes)} min`;
	const h = Math.round(minutes / 60);
	if (h < 48) return `il y a ${h} h`;
	return `il y a ${Math.round(h / 24)} j`;
}
var pluralize = (n, one, many) => n > 1 ? many : one;
/** Lot A10 : statuts d'exécution en français. */
var RUN_STATUS_FR = {
	success: "réussi",
	failed: "échec",
	partial: "partiel"
};
function cronSummary(ok, degraded, critical) {
	return `${ok} ${pluralize(ok, "cron sain", "crons sains")}, ${degraded} ${pluralize(degraded, "dégradé", "dégradés")}, ${critical} ${pluralize(critical, "critique", "critiques")}`;
}
var CronRow = ({ r }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
	className: "flex items-start gap-3 rounded-lg border p-3",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
		variant: "outline",
		className: cn("text-[10px] uppercase tracking-wide shrink-0", STATE_STYLE[r.state]),
		children: [STATE_LABEL[r.state], r.state === "critical" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
			className: "h-3 w-3 ml-1",
			"aria-hidden": true
		}) : null]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex-1 min-w-0",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-medium text-foreground truncate",
				children: displayText(r.label)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted-foreground",
				children: [
					"Dernière exécution : ",
					formatAge(r.age_minutes),
					" ·",
					" ",
					"Statut : ",
					r.last_status ? RUN_STATUS_FR[r.last_status] ?? adminLabel(r.last_status) : "inconnu",
					" ·",
					" ",
					"Échecs 7 j : ",
					r.failed_7d,
					"/",
					r.runs_7d,
					" ",
					"· Partiels 7 j : ",
					r.partial_7d ?? 0,
					"/",
					r.runs_7d
				]
			}),
			r.last_error ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
				className: "mt-1 text-xs",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
					className: "cursor-pointer text-destructive",
					children: "Voir l'erreur technique"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 break-words text-muted-foreground",
					children: r.last_error
				})]
			}) : null
		]
	})]
});
/**
* Lot A13 : ligne de synthèse, en tâches, lisible d'un coup d'oeil.
* Lot CRON1 : une tâche critique est « à l'arrêt » (aucun passage dans la
* fenêtre attendue), une tâche dégradée a eu des incidents sur 7 jours mais
* tourne ; les deux ne se disent plus « en échec ».
*/
function cronOneLine(rows) {
	const name = (r) => displayText(r.label) || adminLabel(r.edge_name);
	const stopped = rows.filter((r) => r.state === "critical");
	const degraded = rows.filter((r) => r.state === "degraded");
	if (stopped.length === 0 && degraded.length === 0) return `${rows.length} ${pluralize(rows.length, "tâche en bonne santé", "tâches en bonne santé")}`;
	const parts = [];
	if (stopped.length) parts.push(`${stopped.length} ${pluralize(stopped.length, "tâche à l'arrêt", "tâches à l'arrêt")} : ${stopped.map(name).join(", ")}`);
	if (degraded.length) parts.push(`${degraded.length} ${pluralize(degraded.length, "tâche avec incidents sur 7 jours", "tâches avec incidents sur 7 jours")} : ${degraded.map(name).join(", ")}`);
	return `${parts.join(". ")}.`;
}
var CronHealthCard = ({ enabled = true }) => {
	const { enabled: flagEnabled, loading: flagLoading } = useFeatureFlag("admin_signals_active");
	const { data, isLoading, error } = useQuery({
		queryKey: ["admin_cron_health"],
		queryFn: async () => {
			const { data, error } = await supabase.rpc("admin_cron_health");
			if (error) throw error;
			return data ?? [];
		},
		enabled: flagEnabled && enabled,
		staleTime: 3e4
	});
	if (flagLoading || !flagEnabled) return null;
	const rows = data ?? [];
	const attention = rows.filter((r) => r.state !== "ok").sort((a, b) => (a.state === "critical" ? 0 : 1) - (b.state === "critical" ? 0 : 1));
	const ok = rows.filter((r) => r.state === "ok");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		"data-testid": "cron-health",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
			className: "pb-2",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
				className: "text-base font-heading flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, {
					className: "h-4 w-4 text-muted-foreground",
					"aria-hidden": true
				}), "Santé des crons"]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
			className: "space-y-2",
			children: !enabled || isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-5 w-64" }) : error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "text-sm text-destructive",
				children: "Chiffre indisponible"
			}) : rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Aucune donnée disponible."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "flex items-center gap-2 text-sm text-muted-foreground",
				"data-testid": "cron-one-line",
				children: [attention.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
					className: "h-4 w-4 text-success shrink-0",
					"aria-hidden": true
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
					className: "h-4 w-4 text-warning-foreground shrink-0",
					"aria-hidden": true
				}), cronOneLine(rows)]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Accordion, {
				type: "single",
				collapsible: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AccordionItem, {
					value: "detail",
					className: "border-none",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AccordionTrigger, {
						className: "py-2 text-sm text-muted-foreground hover:no-underline",
						children: [
							"Voir le détail (",
							cronSummary(ok.length, rows.filter((r) => r.state === "degraded").length, rows.filter((r) => r.state === "critical").length),
							")"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-2",
						children: [...attention, ...ok].map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CronRow, { r }, r.edge_name))
					}) })]
				})
			})] })
		})]
	});
};
/** Lien vers la liste de chaque type à animer. */
var ANIMATE_LINKS = {
	dormant_sitter: "/admin/users",
	affinity_onboarding_stale: "/admin/affinity"
};
/**
* Lot S2 : carte « À animer », hors file d'actions. Les détecteurs et leurs
* relances automatiques continuent de tourner ; ici, deux compteurs exacts.
*/
var AnimateCard = () => {
	const { data, isLoading, isError } = useQuery({
		queryKey: ["admin_animate_counts"],
		queryFn: async () => {
			const out = {};
			for (const t of ANIMATE_TYPES) {
				const { count, error } = await supabase.from("admin_signals").select("id", {
					count: "exact",
					head: true
				}).eq("signal_type", t).is("resolved_at", null);
				if (error) {
					reportAdminReadError("À animer", error);
					throw error;
				}
				out[t] = count ?? 0;
			}
			return out;
		},
		staleTime: 6e4
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
		className: "text-base font-heading",
		children: "À animer"
	}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "grid gap-3 sm:grid-cols-2",
		children: ANIMATE_TYPES.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
			className: "rounded-lg border border-border p-3",
			"data-testid": `animate-${t}`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-2xl font-heading text-foreground",
					children: isError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-base text-destructive",
						children: UNAVAILABLE_LABEL
					}) : isLoading ? "…" : data?.[t] ?? 0
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: SIGNAL_TYPES[t].label
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: ANIMATE_LINKS[t] ?? "/admin",
					className: "text-sm text-primary underline-offset-4 hover:underline",
					children: "Voir la liste"
				})
			]
		}, t))
	}) })] });
};
function scrollMarginTop(el) {
	try {
		return parseFloat(window.getComputedStyle(el).scrollMarginTop) || 0;
	} catch {
		return 0;
	}
}
function followCronsCard(getEl) {
	let stopped = false;
	let lastTop = null;
	let stableTicks = 0;
	const started = Date.now();
	const stop = () => {
		stopped = true;
		window.clearInterval(timer);
		window.removeEventListener("wheel", stop);
		window.removeEventListener("touchmove", stop);
		window.removeEventListener("keydown", stop);
	};
	const tick = () => {
		if (stopped) return;
		const el = getEl();
		if (el) {
			const target = scrollMarginTop(el);
			const top = el.getBoundingClientRect().top;
			if (Math.abs(top - target) > 8) el.scrollIntoView?.({
				block: "start",
				behavior: "instant"
			});
			if (lastTop !== null && Math.abs(top - lastTop) <= 2 && Math.abs(top - target) <= 8) stableTicks += 1;
			else stableTicks = 0;
			lastTop = el.getBoundingClientRect().top;
		}
		if (stableTicks >= 3 || Date.now() - started > 6e3) stop();
	};
	const timer = window.setInterval(tick, 250);
	window.addEventListener("wheel", stop, { passive: true });
	window.addEventListener("touchmove", stop, { passive: true });
	window.addEventListener("keydown", stop);
	return stop;
}
/**
* Rendu SEO sous le voyant de la vue d'ensemble.
*
* Lot SEO1 (19/10/2026) : seuls les rendus réussis (ok = true) comptent.
* Lot ADM12 (09/11/2026, arène admin) : depuis le lot PR3 (06/11/2026),
* public.seo_reserve_render compte les rendus réussis depuis le début du cycle
* de facturation Prerender, le 4 du mois à 0 h (heure de Paris), et refuse tout
* rendu à partir de 9 900 (hors rallonge seo_render_allowance). La phrase
* compte donc sur le même cycle ; au plafond, la reprise a lieu au cycle
* suivant. L'ancienne fenêtre glissante de 30 jours affichait un chiffre qui ne
* bloquait plus rien (9 727 sur 30 jours pour 1 969 sur le cycle, 09/11/2026).
*/
var CONSUMER_RENDER_CEILING = 9900;
var PARIS = "Europe/Paris";
function parisParts(t) {
	const parts = new Intl.DateTimeFormat("en-GB", {
		timeZone: PARIS,
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
		hourCycle: "h23"
	}).formatToParts(new Date(t));
	const get = (k) => Number(parts.find((p) => p.type === k)?.value);
	return {
		y: get("year"),
		m: get("month"),
		d: get("day"),
		h: get("hour"),
		mi: get("minute")
	};
}
/** Instant UTC de minuit, heure de Paris, pour un jour donné (mois 1 à 12, débordement accepté). */
function parisMidnight(y, m, d) {
	const naive = Date.UTC(y, m - 1, d, 0, 0);
	let t = naive;
	for (let i = 0; i < 2; i++) {
		const p = parisParts(t);
		t = naive - (Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi) - t);
	}
	return new Date(t);
}
/** Début du cycle en cours : le 4 du mois à 0 h à Paris, ou celui du mois précédent avant le 4. */
function renderCycleStart(now) {
	const p = parisParts(now.getTime());
	const thisMonth = parisMidnight(p.y, p.m, 4);
	return now.getTime() >= thisMonth.getTime() ? thisMonth : parisMidnight(p.y, p.m - 1, 4);
}
/** Début du cycle suivant : date de reprise quand le plafond est atteint. */
function nextRenderCycleStart(now) {
	const p = parisParts(renderCycleStart(now).getTime());
	return parisMidnight(p.y, p.m + 1, 4);
}
function formatParisDay(d) {
	return new Intl.DateTimeFormat("fr-FR", {
		timeZone: PARIS,
		day: "2-digit",
		month: "2-digit",
		year: "numeric"
	}).format(d);
}
var fmtCount = (n) => new Intl.NumberFormat("fr-FR").format(n);
/** Phrase de la vue d'ensemble, sur le cycle qui décide réellement du blocage. */
function prerenderResumeSentence({ okRendersInCycle, cycleStart, nextCycleStart, backlog }) {
	const pages = `${backlog} page${backlog > 1 ? "s" : ""} en attente de rendu`;
	const since = `depuis le ${formatParisDay(cycleStart)}`;
	if (okRendersInCycle < 9900) return `Rendu actif : ${fmtCount(okRendersInCycle)} rendus ${since} (plafond ${fmtCount(CONSUMER_RENDER_CEILING)}), ${pages}.`;
	return `${fmtCount(okRendersInCycle)} rendus ${since} (plafond ${fmtCount(CONSUMER_RENDER_CEILING)}), reprise le ${formatParisDay(nextCycleStart)}, ${pages}.`;
}
/**
* Lot SEO1 : sous le voyant « Rendu SEO » en alerte, la date de reprise
* estimée et l'arriéré. Monté seulement quand le voyant est rouge : aucune
* lecture quand le rendu tourne.
*
* Sources lisibles par un admin : prerender_recache_log (rendus réussis depuis
* le début du cycle, le 4 du mois à 0 h à Paris, comme seo_reserve_render) et
* seo_dirty_at des pages publiées (villes, départements, guides, articles).
* La file d'adresses seo_url_outbox reste fermée aux comptes admin : elle
* n'entre pas dans l'arriéré affiché.
*/
var DIRTY_TABLES = [
	"seo_city_pages",
	"seo_department_pages",
	"city_guides",
	"articles"
];
var PRERENDER_RESUME_QUERY_KEY = ["admin_prerender_resume"];
function PrerenderResumeLine() {
	const { data, isLoading, isError } = useQuery({
		queryKey: PRERENDER_RESUME_QUERY_KEY,
		staleTime: 6e5,
		queryFn: async () => {
			const db = supabase;
			const now = /* @__PURE__ */ new Date();
			const cycleStart = renderCycleStart(now);
			const okCount = await db.from("prerender_recache_log").select("id", {
				count: "exact",
				head: true
			}).eq("ok", true).gte("created_at", cycleStart.toISOString());
			if (okCount.error) throw okCount.error;
			const okRendersInCycle = okCount.count ?? 0;
			const dirty = await Promise.all(DIRTY_TABLES.map((t) => db.from(t).select("id", {
				count: "exact",
				head: true
			}).eq("published", true).not("seo_dirty_at", "is", null)));
			const failed = dirty.find((r) => r.error);
			if (failed) throw failed.error;
			const backlog = dirty.reduce((n, r) => n + (r.count ?? 0), 0);
			return {
				okRendersInCycle,
				cycleStart,
				nextCycleStart: nextRenderCycleStart(now),
				backlog
			};
		}
	});
	if (isLoading) return null;
	if (isError || !data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-xs text-muted-foreground",
		"data-testid": "prerender-resume",
		children: "Reprise du rendu : lecture impossible."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-xs text-muted-foreground",
		"data-testid": "prerender-resume",
		children: prerenderResumeSentence(data)
	});
}
/**
* Lot ADM6 : encart « État du site » en tête de la vue d'ensemble. Six
* voyants (tâches, emails, IA, SEO, erreurs, audience). Lot ADM14 : lus dans
* la liste de travail (admin_work_list), chaque voyant est touchable et mène
* à sa page ; la phrase d'un voyant rouge est la ligne de la liste.
*/
/** Garde les voyants bien formés ; un voyant illisible n'est jamais affiché vert. */
function parseSiteHealth(raw) {
	if (!Array.isArray(raw)) return [];
	return raw.flatMap((c) => {
		if (!c || typeof c !== "object") return [];
		const o = c;
		if (typeof o.key !== "string" || typeof o.label !== "string") return [];
		return [{
			key: o.key,
			label: o.label,
			state: o.state === "ok" ? "ok" : "alert",
			detail: typeof o.detail === "string" ? o.detail : "",
			link: typeof o.link === "string" && o.link.startsWith("/admin") ? o.link : null
		}];
	});
}
/** Phrase de tête : « Tout fonctionne » ou le nombre de voyants rouges. */
function siteHealthHeadline(checks) {
	const alerts = checks.filter((c) => c.state === "alert").length;
	if (alerts === 0) return "Tout fonctionne";
	return alerts === 1 ? "1 point à regarder" : `${alerts} points à regarder`;
}
function SiteHealthStrip() {
	const { model, loading, error } = useWorkList();
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
		className: "h-[52px] rounded-lg",
		"data-testid": "site-health-loading"
	});
	const data = model && !model.unavailable.includes("health") ? parseSiteHealth(model.health) : [];
	if (error || !model || data.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		"aria-label": "État du site",
		"data-testid": "site-health",
		className: "rounded-lg border border-destructive/40 bg-destructive/5 p-3",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-foreground",
			children: "État du site : lecture impossible. Les voyants restent à vérifier tant qu'elle échoue."
		})
	});
	const alerts = data.filter((c) => c.state === "alert");
	const seoAlert = alerts.some((c) => c.key === "seo");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-label": "État du site",
		"data-testid": "site-health",
		className: "rounded-lg border border-border bg-card p-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center gap-x-3 gap-y-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm font-semibold text-foreground",
				children: ["État du site : ", siteHealthHeadline(data)]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "flex flex-wrap gap-1.5",
				"aria-label": "Voyants",
				children: data.map((c) => {
					const cls = `inline-flex min-h-8 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs ${c.state === "ok" ? "border-border text-muted-foreground" : "border-destructive/50 bg-destructive/10 font-medium text-destructive"}`;
					const inner = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": true,
							className: `h-2 w-2 rounded-full ${c.state === "ok" ? "bg-success" : "bg-destructive"}`
						}),
						c.label,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "sr-only",
							children: c.state === "ok" ? " : normal" : ` : à regarder. ${c.detail}`
						})
					] });
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						"data-state": c.state,
						title: c.detail,
						children: c.link ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: c.link,
							className: `${cls} hover:underline underline-offset-2`,
							"data-testid": "site-health-chip",
							children: inner
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: cls,
							"data-testid": "site-health-chip",
							children: inner
						})
					}, c.key);
				})
			})]
		}), alerts.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-2 space-y-1",
			"data-testid": "site-health-alerts",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-foreground",
				children: alerts.length > 1 ? "Le détail de ces voyants ouvre la liste ci-dessous." : "Le détail de ce voyant ouvre la liste ci-dessous."
			}), seoAlert && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PrerenderResumeLine, {})]
		})]
	});
}
/**
* Lot ADM21 (audit admin du 11/11/2026) : ordre de la vue d'ensemble sur
* téléphone. Tous les voyants lus et verts : la liste de travail d'abord,
* l'état du site ensuite. Un voyant « alert », aucun voyant lu, une lecture
* en cours ou en échec : l'état du site reste en tête.
*/
function isListFirstOnPhone(health, loading, error) {
	if (loading || error || !health || health.length === 0) return false;
	return health.every((c) => c.state === "ok");
}
/** Lot ADM23 : le geste fait, dit comme le journal d'une ligne. */
var GESTURE_WORDS = {
	owner_written: "Écrit au propriétaire",
	member_written: "Écrit au membre",
	broadcast_sent: "Annonce diffusée",
	email_sent: "Email envoyé",
	dismissed: "Traité",
	snoozed: "Reporté"
};
var TYPE_WORDS = {
	pending_application: "Candidature sans réponse",
	no_applications: "Annonce sans candidature",
	stale_draft: "Brouillon en attente",
	owner_sit_unconfirmed: "Garde à confirmer"
};
var dayMonth = (iso) => new Intl.DateTimeFormat("fr-FR", {
	day: "2-digit",
	month: "2-digit",
	timeZone: "Europe/Paris"
}).format(new Date(iso));
/** « Écrit au propriétaire le 20/12 par vous, revient le 23/12 » : une ligne du journal. */
function waitingJournal(w, meId) {
	const gesture = GESTURE_WORDS[w.gesture] ?? "Traité";
	const by = w.admin_id && meId && w.admin_id === meId ? " par vous" : "";
	return `${gesture} le ${dayMonth(w.at)}${by}, revient le ${dayMonth(w.until)} si rien ne change`;
}
function waitingTitle(w) {
	const m = w.metadata ?? {};
	return [
		TYPE_WORDS[w.signal_type] ?? "Ligne en attente",
		m.owner_first_name || m.sitter_first_name,
		m.sit_title || m.sit_city
	].filter(Boolean).join(" · ");
}
/**
* Lot ADM14 (lot 3 du plan de l'arène admin du 09/11/2026) : textes de la vue
* d'ensemble calculés sur les données, sans liste figée.
*/
var FAMILY_WORDS = {
	candidatures: "candidatures",
	annonces: "annonces",
	emails: "emails",
	editorial: "contenus",
	couverture: "couverture des villes",
	animation: "animation",
	identite: "identité",
	moderation: "modération",
	technique: "rendu et tâches du site",
	accueil: "accueil"
};
/** « emails, annonces » : familles réelles des signaux techniques ouverts, sans doublon, dans l'ordre d'arrivée. */
function technicalFamiliesText(signals) {
	const words = [];
	for (const s of signals) {
		const fam = signalConfig(s.signal_type)?.family;
		const w = fam ? FAMILY_WORDS[fam] : "autres";
		if (!words.includes(w)) words.push(w);
	}
	return words.join(", ");
}
/** Lundi à Paris : la synthèse de la semaine ne s'affiche que ce jour-là (lot A V12). */
function isMondayInParis(now = Date.now()) {
	return new Intl.DateTimeFormat("en-GB", {
		timeZone: "Europe/Paris",
		weekday: "short"
	}).format(new Date(now)) === "Mon";
}
/** « 9 nov. à 14 h 05 » : date d'un repérage, sans secondes. */
function shortDetectedAt(iso) {
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return "";
	const date = new Intl.DateTimeFormat("fr-FR", {
		timeZone: "Europe/Paris",
		day: "numeric",
		month: "short"
	}).format(d);
	const parts = new Intl.DateTimeFormat("fr-FR", {
		timeZone: "Europe/Paris",
		hour: "2-digit",
		minute: "2-digit",
		hour12: false
	}).formatToParts(d);
	const h = parts.find((p) => p.type === "hour")?.value ?? "";
	const m = parts.find((p) => p.type === "minute")?.value ?? "";
	return `${date} à ${Number(h)} h ${m}`;
}
/**
* Regroupement d'affichage des signaux admin : libellés français, noms
* d'entités pour les compteurs, fonctions de relance de masse et liens
* vers les pages admin concernées.
*
* Le regroupement est purement visuel : aucune ligne n'est fusionnée ou
* supprimée en base.
*/
/**
* Libellés lisibles par signal_type, dérivés de la configuration unique
* (supabase/functions/_shared/admin-signal-config.ts). Les types dépréciés
* n'ont plus de libellé à l'écran.
*/
var SIGNAL_TYPE_LABELS = {
	...Object.fromEntries(Object.entries(SIGNAL_TYPES).filter(([, c]) => !c.deprecated).map(([t, c]) => [t, c.label])),
	...Object.fromEntries(Object.entries(QUEUE_GROUP_LABELS).map(([g, l]) => [`group:${g}`, l]))
};
/**
* Libellé lisible d'un signal. Un type inconnu n'emprunte jamais le libellé
* d'un autre type : il est annoncé explicitement, type brut inclus.
*/
var signalTypeLabel = (type) => SIGNAL_TYPE_LABELS[type] ?? `Signal inconnu : ${type}`;
var ENTITY_NOUNS = {
	profile: {
		one: "membre",
		many: "membres"
	},
	sit: {
		one: "annonce",
		many: "annonces"
	},
	application: {
		one: "candidature",
		many: "candidatures"
	},
	mission: {
		one: "mission",
		many: "missions"
	},
	review: {
		one: "avis",
		many: "avis"
	},
	message: {
		one: "message",
		many: "messages"
	},
	report: {
		one: "signalement",
		many: "signalements"
	}
};
/** Nom d'entité accordé au nombre de signaux du groupe ("8 membres"). */
var entityNoun = (signals) => {
	const types = new Set(signals.map((s) => s.entity_type));
	const n = signals.length;
	if (types.size === 1) {
		const nouns = ENTITY_NOUNS[[...types][0]];
		if (nouns) return n > 1 ? nouns.many : nouns.one;
	}
	return n > 1 ? "éléments" : "élément";
};
/** Liste admin du type d'entité (carte groupée : plusieurs éléments). */
function signalListLink(s) {
	switch (s.entity_type) {
		case "sit":
		case "application": return "/admin/listings";
		case "mission":
		case "small_mission": return "/admin/small-missions";
		case "profile": return "/admin/users";
		case "review": return "/admin/reviews";
		case "report": return "/admin/reports";
		case "message": return "/admin/messages";
		case "content": return "/admin/articles";
		case "city": return "/admin/city-pages";
		default: return "/admin";
	}
}
/**
* Lien vers l'élément même (lot ADM16, lot A V4 et E5) : l'annonce
* (?sit=), le besoin (?mission=), la fiche du membre (?user=, qui ouvre la
* fiche), le fil (?conversation=). Sans identifiant, la liste du type.
*/
function signalAdminLink(s) {
	if (typeof s.metadata?.profile_id === "string") return `/admin/users?user=${s.metadata.profile_id}`;
	const id = typeof s.entity_id === "string" && s.entity_id ? encodeURIComponent(s.entity_id) : null;
	const sitId = typeof s.metadata?.sit_id === "string" ? encodeURIComponent(s.metadata.sit_id) : null;
	switch (s.entity_type) {
		case "sit": return id ? `/admin/listings?sit=${id}` : "/admin/listings";
		case "application": return sitId ? `/admin/listings?sit=${sitId}` : "/admin/listings";
		case "mission":
		case "small_mission": return id ? `/admin/small-missions?mission=${id}` : "/admin/small-missions";
		case "profile": return id ? `/admin/users?user=${id}` : "/admin/users";
		case "message": return s.metadata?.conversation_id ? `/admin/messages?conversation=${s.metadata.conversation_id}` : "/admin/messages";
		default: return signalListLink(s);
	}
}
/** Regroupe par signal_type en conservant l'ordre de première apparition. */
function groupSignals(signals) {
	const byType = /* @__PURE__ */ new Map();
	for (const s of signals) {
		const list = byType.get(s.signal_type) ?? [];
		list.push(s);
		byType.set(s.signal_type, list);
	}
	return [...byType.entries()].map(([signalType, items]) => ({
		signalType,
		items,
		severity: items.some((s) => s.severity === "critical") ? "critical" : "warning"
	}));
}
/** Gravité d'un signal projetée sur l'échelle unifiée. */
var severityToPriority = (severity) => severity === "critical" ? "haute" : "moyenne";
/**
* Sujet métier porté par chaque type de signal. Sert à écarter les
* suggestions IA qui traitent du même sujet qu'un signal visible, même
* quand les liens diffèrent (par exemple relance de masse vers
* /admin/envois-groupes contre signal pointant vers /admin/users).
*/
var SIGNAL_TOPIC = {
	dormant_sitter: "gardiens_dormants",
	dormant_top_sitter: "gardiens_dormants",
	affinity_onboarding_stale: "onboarding_affinite",
	owner_sit_unconfirmed: "gardes_non_confirmees",
	pending_application: "candidatures_sans_reponse",
	stalled_discussion: "candidatures_sans_reponse",
	"group:sit": "candidatures_sans_reponse",
	"group:digest_queue": "deliverabilite_email",
	no_applications: "liquidite_annonces",
	stale_draft: "liquidite_annonces",
	city_coverage_gap: "liquidite_annonces",
	city_seo_tension: "liquidite_annonces",
	email_delivery_low: "deliverabilite_email",
	digest_queue_stalled: "deliverabilite_email",
	digest_queue_morning_backlog: "deliverabilite_email",
	notification_delivery_failed: "deliverabilite_email",
	nurturing_run_anomaly: "deliverabilite_email",
	stale_verification: "verifications_identite",
	identity_needs_review: "verifications_identite",
	identity_orphan_documents: "verifications_identite",
	repeated_cancellations: "retention_membres",
	repeated_republish: "retention_membres",
	pro_pending_review: "annuaire_pros",
	prerender_monthly_budget_reached: "rendu_seo"
};
var PRIORITY_RANK = {
	haute: 0,
	moyenne: 1,
	basse: 2
};
/** Priorité d'une entrée sur l'échelle unifiée (signal ou suggestion IA). */
var entryPriority = (entry) => entry.kind === "ai" ? entry.action.priority : severityToPriority(entry.kind === "group" || entry.kind === "sit" ? entry.kind === "group" ? entry.group.severity : entry.severity : entry.signal.severity);
var sitIdOf = (s) => {
	const m = s.metadata ?? {};
	if (typeof m.sit_id === "string") return m.sit_id;
	if (s.entity_type === "sit" && s.entity_id) return s.entity_id;
	return null;
};
/**
* Lot VE-6 : types rangés dans l'entrée par annonce. owner_sit_unconfirmed
* rejoint les candidatures et les discussions pour ouvrir la carte qui écrit
* au propriétaire (son gabarit existe dans ownerMessageDrafts). Liste locale :
* queueGroup, lu aussi par l'email du matin, reste tel quel.
*/
var SIT_ENTRY_TYPES = /* @__PURE__ */ new Set([
	"pending_application",
	"stalled_discussion",
	"owner_sit_unconfirmed"
]);
var highest = (items) => items.some((s) => s.severity === "critical") ? "critical" : "warning";
/**
* Lot S2 : ne garde que les types destinés à la file d'actions (configuration
* unique) et forme les regroupements : une entrée par annonce pour les
* candidatures et discussions, une entrée « File des digests », une entrée
* « Qualité éditoriale ». Aucun signal n'est perdu : tout signal de la file
* figure dans exactement une entrée.
*/
function groupQueueSignals(signals, opts = {}) {
	const now = opts.now ?? Date.now();
	const startOf = (sitId) => sitId ? opts.sits?.get(sitId)?.start_date ?? null : null;
	const queued = signals.filter((s) => hasDestination(s.signal_type, "action_queue") && !(SIT_TIMED_TYPES.has(s.signal_type) && isSitStarted(startOf(sitIdOf(s)), now)));
	const bySit = /* @__PURE__ */ new Map();
	const byFamily = /* @__PURE__ */ new Map();
	const rest = [];
	for (const s of queued) {
		const g = SIT_ENTRY_TYPES.has(s.signal_type) ? "sit" : SIGNAL_TYPES[s.signal_type]?.queueGroup;
		const sitId = g === "sit" ? sitIdOf(s) : null;
		if (sitId) bySit.set(sitId, [...bySit.get(sitId) ?? [], s]);
		else if (g === "digest_queue" || g === "content") byFamily.set(g, [...byFamily.get(g) ?? [], s]);
		else rest.push(s);
	}
	const out = [];
	for (const [sitId, items] of bySit) out.push({
		kind: "sit",
		sitId,
		items,
		severity: isSitImminent(startOf(sitId), now) ? "critical" : highest(items)
	});
	for (const [g, items] of byFamily) out.push({
		kind: "group",
		group: {
			signalType: `group:${g}`,
			items,
			severity: highest(items)
		}
	});
	for (const g of groupSignals(rest)) if (g.items.length >= 2) out.push({
		kind: "group",
		group: g
	});
	else out.push(...g.items.map((s) => ({
		kind: "signal",
		signal: s
	})));
	return out;
}
/** Chemin normalisé d'un lien admin (sans requête ni slash final). */
var linkPath = (href) => {
	try {
		return new URL(href, "https://admin.local").pathname.replace(/\/+$/, "") || "/";
	} catch {
		return href;
	}
};
/**
* Construit la file "À traiter" : signaux groupés dès GROUP_THRESHOLD du
* même type, puis suggestions IA dédupliquées. Une suggestion est écartée
* quand son lien OU son sujet (topic) est déjà porté par un signal : le
* signal porte l'action concrète, la suggestion n'est que descriptive. Les
* suggestions IA sont aussi dédupliquées entre elles par sujet, en gardant
* la plus prioritaire. Tri stable sur l'échelle unifiée haute, moyenne,
* basse ; à priorité égale, les signaux passent d'abord.
*/
function buildActionQueue(signals, aiActions, opts = {}) {
	const signalPaths = new Set(signals.map((s) => linkPath(signalAdminLink(s))));
	const signalTopics = new Set(signals.map((s) => SIGNAL_TOPIC[s.signal_type]).filter((t) => Boolean(t)));
	const aiByPriority = aiActions.map((a) => ({
		...a,
		topic: inferAiTopic(a)
	})).sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);
	const seenAiTopics = /* @__PURE__ */ new Set();
	const dedupedAi = aiByPriority.filter((a) => {
		if (signalPaths.has(linkPath(a.link))) return false;
		const topic = a.topic && a.topic !== "autre" ? a.topic : null;
		if (!topic) return true;
		if (signalTopics.has(topic) || seenAiTopics.has(topic)) return false;
		seenAiTopics.add(topic);
		return true;
	});
	const signalEntries = groupQueueSignals(signals, opts);
	const startKey = (e) => e.kind === "sit" ? opts.sits?.get(e.sitId)?.start_date?.slice(0, 10) ?? "9999-12-31" : "9999-12-31";
	return [...signalEntries, ...dedupedAi.map((a) => ({
		kind: "ai",
		action: a
	}))].sort((a, b) => PRIORITY_RANK[entryPriority(a)] - PRIORITY_RANK[entryPriority(b)] || startKey(a).localeCompare(startKey(b)));
}
/**
* Lot ADM1 : sujet d'une suggestion IA. Une suggestion sans sujet qui parle du
* rendu SEO prend le sujet rendu_seo, pour ne jamais doubler le signal
* prerender_monthly_budget_reached avec une priorité différente.
*/
function inferAiTopic(a) {
	if (a.topic && a.topic !== "autre") return a.topic;
	const text = `${a.title} ${a.why}`.toLowerCase();
	if (/pr[ée]-?rendu|prerender|rendu seo|service de rendu|renders?\b/.test(text)) return "rendu_seo";
	return a.topic;
}
/** Durée pendant laquelle « Annuler » rouvre les signaux ignorés. */
var IGNORE_UNDO_MS = 1e4;
/** Titre de la confirmation : le nombre est dit, jamais deviné. */
function ignoreConfirmTitle(count) {
	return count > 1 ? `Ignorer ces ${count} signaux ?` : "Ignorer ce signal ?";
}
/**
* Lot VE-7 : mots de la fermeture. « ignore » pour les cartes (inchangé),
* « done » pour « Marquer comme traité » sur une ligne de la vue d'ensemble :
* même action enregistrée (dismissed), la fenêtre et le message parlent de la ligne.
*/
function closeWording(done, count) {
	const many = count > 1;
	return done ? {
		title: "Marquer cette ligne comme traitée ?",
		description: `${many ? `Ses ${count} signaux sortent` : "Elle sort"} de la liste et de l'email du matin. Vous pourrez annuler pendant 10 secondes.`,
		confirm: "Marquer comme traité",
		success: "Ligne marquée comme traitée.",
		failure: "Enregistrement impossible : la ligne reste dans la liste.",
		restored: "Ligne remise dans la liste.",
		restoreFailure: "Annulation impossible : la ligne reste marquée comme traitée."
	} : {
		title: ignoreConfirmTitle(count),
		description: `${many ? "Ils sortent de la liste" : "Il sort de la liste"} et de l'email du matin. Vous pourrez annuler pendant 10 secondes.`,
		confirm: "Ignorer",
		success: many ? `${count} signaux ignorés.` : "Signal ignoré.",
		failure: many ? "Impossible d'ignorer ces signaux." : "Impossible d'ignorer ce signal.",
		restored: many ? "Signaux remis dans la liste." : "Signal remis dans la liste.",
		restoreFailure: "Impossible de rouvrir : le signal reste ignoré."
	};
}
/** Ferme les signaux comme ignorés par l'admin connecté. */
async function dismissSignals(ids) {
	const { data: { user } } = await supabase.auth.getUser();
	return supabase.from("admin_signals").update({
		resolved_at: (/* @__PURE__ */ new Date()).toISOString(),
		action_taken: "dismissed",
		admin_id: user?.id ?? null
	}).in("id", ids).is("resolved_at", null);
}
/** Rouvre des signaux ignorés à l'instant (seulement ceux qui le sont encore). */
async function restoreSignals(ids) {
	return supabase.from("admin_signals").update({
		resolved_at: null,
		action_taken: null,
		admin_id: null
	}).in("id", ids).eq("action_taken", "dismissed");
}
/**
* Lot ADM14 (lot A V5 de l'arène admin du 09/11/2026) : « Ignorer » et « Tout
* ignorer » demandent confirmation avec le nombre de signaux, puis laissent
* 10 secondes pour annuler. Un seul composant pour toutes les cartes.
* Lot VE-6 : className habille le bouton en lien sur une ligne de la vue d'ensemble.
*/
var IgnoreSignalsButton = ({ ids, label, className, done = false }) => {
	const qc = useQueryClient();
	const [open, setOpen] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const count = ids.length;
	const words = closeWording(done, count);
	const refresh = () => {
		qc.invalidateQueries({ queryKey: ["admin_dashboard_snapshot"] });
		refreshAdminBadges();
	};
	const confirm = async () => {
		setBusy(true);
		const { error } = await dismissSignals(ids);
		setBusy(false);
		setOpen(false);
		if (error) {
			toast.error(words.failure);
			return;
		}
		refresh();
		toast.success(words.success, {
			duration: IGNORE_UNDO_MS,
			action: {
				label: "Annuler",
				onClick: async () => {
					if ((await restoreSignals(ids)).error) {
						toast.error(words.restoreFailure);
						return;
					}
					refresh();
					toast.success(words.restored);
				}
			}
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
		size: "sm",
		variant: "ghost",
		className,
		onClick: () => setOpen(true),
		disabled: busy || count === 0,
		children: label ?? (count > 1 ? "Tout ignorer" : "Ignorer")
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
		open,
		onOpenChange: setOpen,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: words.title }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, { children: words.description })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
			disabled: busy,
			children: "Garder"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
			disabled: busy,
			onClick: (e) => {
				e.preventDefault();
				confirm();
			},
			children: busy ? "En cours…" : words.confirm
		})] })] })
	})] });
};
var BroadcastSitDialog = ({ open, onOpenChange, signal, onSent }) => {
	const m = signal.metadata ?? {};
	const sitId = signal.entity_id;
	const [radiusKm, setRadiusKm] = (0, import_react.useState)(clampRadiusInput(m.eligible_radius_km ?? 150));
	const [radiusConfirmOpen, setRadiusConfirmOpen] = (0, import_react.useState)(false);
	const [preview, setPreview] = (0, import_react.useState)(null);
	const [previewing, setPreviewing] = (0, import_react.useState)(false);
	const [sending, setSending] = (0, import_react.useState)(false);
	const [errorMessage, setErrorMessage] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!open) {
			setPreview(null);
			setPreviewing(false);
			setSending(false);
			setErrorMessage(null);
			setRadiusConfirmOpen(false);
		}
	}, [open]);
	const invokeProximity = async (mode) => {
		const { data, error } = await supabase.functions.invoke("send-listing-proximity", { body: {
			mode,
			sit_id: sitId,
			radius_km: radiusKm,
			signal_id: mode === "send" ? signal.id : null
		} });
		if (error) {
			const ctx = error.context;
			if (ctx && typeof ctx.json === "function") try {
				const msg = (await ctx.json())?.error ?? error.message;
				throw new Error(String(msg));
			} catch {
				throw error;
			}
			throw error;
		}
		if (data?.error) throw new Error(data.error);
		return data;
	};
	const doPreview = async () => {
		setPreviewing(true);
		setErrorMessage(null);
		try {
			const data = await invokeProximity("preview");
			setPreview(data);
		} catch (e) {
			setErrorMessage(e?.message ?? "Prévisualisation impossible.");
		} finally {
			setPreviewing(false);
		}
	};
	const autoPreviewed = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (!open) {
			autoPreviewed.current = false;
			return;
		}
		if (autoPreviewed.current) return;
		autoPreviewed.current = true;
		doPreview();
	}, [open]);
	const requestSend = () => {
		if (!preview || preview.count === 0) return;
		if (needsRadiusConfirmation(radiusKm)) {
			setRadiusConfirmOpen(true);
			return;
		}
		doSend();
	};
	const doSend = async () => {
		if (!preview || preview.count === 0) return;
		setRadiusConfirmOpen(false);
		setSending(true);
		setErrorMessage(null);
		try {
			const d = await invokeProximity("send");
			const queued = d.queued ?? 0;
			const excludedRecent = d.excluded_recent ?? 0;
			const parts = [`${queued} email${queued > 1 ? "s" : ""} mis en file`];
			if (excludedRecent > 0) parts.push(`${excludedRecent} écarté${excludedRecent > 1 ? "s" : ""} (déjà servis pour cette annonce ou dans les 7 derniers jours)`);
			toast.success(queued > 0 ? `Diffusion enfilée, ${parts.join(", ")}. L'expédition se fait par la file, en quelques minutes.` : `Aucun envoi, ${parts.join(", ")}.`);
			onOpenChange(false);
			onSent();
		} catch (e) {
			setErrorMessage(e?.message ?? "Envoi impossible.");
		} finally {
			setSending(false);
		}
	};
	const showLargeRadiusWarning = radiusKm >= 200;
	const recipientCount = preview?.count ?? 0;
	const sendLabel = sending ? "Envoi en cours..." : recipientCount === 0 ? "Aucun destinataire" : `Envoyer les ${recipientCount} email${recipientCount > 1 ? "s" : ""}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
		open,
		onOpenChange,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-2xl p-0 gap-0 max-h-[95vh] sm:max-h-[85vh] flex flex-col overflow-hidden",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, {
					className: "px-6 pt-6 pb-4 border-b border-border shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Diffuser l'annonce aux gardiens du coin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Envoi individuel avec le template riche (photo, animaux, dates, affinité). La liste des destinataires s'affiche à l'ouverture." })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 overflow-y-auto px-6 py-3 space-y-3 min-h-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-end gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5 w-28 shrink-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "radius",
										className: "text-xs",
										children: "Rayon (km)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "radius",
										type: "number",
										min: 1,
										max: MAX_RADIUS_KM,
										value: radiusKm,
										onChange: (e) => setRadiusKm(clampRadiusInput(e.target.value))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] text-muted-foreground",
										children: [
											"Rayon jusqu'à ",
											MAX_RADIUS_KM.toLocaleString("fr-FR"),
											" km, confirmé au-delà de ",
											200,
											" km. Les gardiens déjà servis pour cette annonce, ou touchés par une diffusion dans les ",
											7,
											" derniers jours, sont exclus."
										]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-muted-foreground truncate flex-1 pb-2",
								title: m.sit_title ?? sitId,
								children: [
									"« ",
									m.sit_title ?? sitId,
									" »"
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitOwnerAbsenceNotice, { sitId }),
						showLargeRadiusWarning && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
							variant: "default",
							className: "border-warning/40 bg-warning/5 py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, {
								className: "text-xs",
								children: "Rayon large : l'envoi peut concerner beaucoup de gardiens. Vérifiez votre segment."
							})]
						}),
						errorMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
							variant: "default",
							className: "border-warning/40 bg-warning/5 py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, {
								className: "text-sm",
								children: errorMessage
							})]
						}),
						preview ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-lg border border-border overflow-hidden",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "px-3 py-2 bg-muted/40 border-b border-border",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm font-medium text-foreground",
										children: [
											preview.count,
											" destinataire",
											preview.count > 1 ? "s" : "",
											" ciblé",
											preview.count > 1 ? "s" : ""
										]
									}), preview.subject && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground mt-0.5 truncate",
										title: preview.subject,
										children: ["Objet : ", preview.subject]
									})]
								}),
								preview.recipients.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "max-h-[240px] overflow-y-auto",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "divide-y divide-border text-xs",
										children: preview.recipients.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
											className: "px-3 py-1.5 flex items-center justify-between gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-foreground truncate",
												children: [r.first_name || "(sans prénom)", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-muted-foreground",
													children: [" · ", r.city || "?"]
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-muted-foreground shrink-0 tabular-nums",
												children: r.distance_km == null ? "lieu non renseigné" : `${r.distance_km} km`
											})]
										}, r.email))
									})
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "px-3 py-4 text-sm text-muted-foreground",
									"data-testid": "proximity-empty",
									children: proximityEmptyText(preview.excluded_recent, radiusKm)
								}),
								preview.truncated && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "px-3 py-1.5 text-xs italic text-muted-foreground border-t border-border",
									children: [
										"Liste tronquée à l'affichage. L'envoi couvrira les ",
										preview.count,
										" destinataires."
									]
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "rounded-lg border border-dashed border-border p-3 text-sm text-muted-foreground bg-muted/20",
							children: previewing ? "Recherche des destinataires…" : "« Prévisualiser » relance la recherche avec le rayon choisi."
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, {
					className: "px-6 py-4 border-t border-border bg-background gap-2 shrink-0 sm:justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						onClick: doPreview,
						disabled: previewing || sending,
						children: [previewing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 mr-2 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4 mr-2" }), "Prévisualiser"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							onClick: () => onOpenChange(false),
							disabled: sending,
							children: "Fermer"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							onClick: requestSend,
							disabled: sending || !preview || recipientCount === 0,
							children: [sending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 mr-2 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4 mr-2" }), sendLabel]
						})]
					})]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
			open: radiusConfirmOpen,
			onOpenChange: setRadiusConfirmOpen,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, {
				"data-testid": "radius-confirm-dialog",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: radiusConfirmationTitle(radiusKm) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, { children: [
					"Le rayon dépasse ",
					200,
					" km : ",
					recipientCount,
					" gardien",
					recipientCount > 1 ? "s" : "",
					" recevront l'annonce « ",
					m.sit_title ?? sitId,
					" »."
				] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Revoir le rayon" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogAction, {
					onClick: () => void doSend(),
					disabled: sending,
					children: [
						"Diffuser à ",
						radiusKm.toLocaleString("fr-FR"),
						" km"
					]
				})] })]
			})
		})]
	});
};
var NoApplicationsCard = ({ signal }) => {
	const qc = useQueryClient();
	const [dialogOpen, setDialogOpen] = (0, import_react.useState)(false);
	const m = signal.metadata ?? {};
	const eligible = m.eligible_sitters_count ?? 0;
	const canBroadcast = eligible > 0;
	const invalidate = () => qc.invalidateQueries({ queryKey: ["admin_dashboard_snapshot"] });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
		className: "border-warning/30 bg-warning/5",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
			className: "pt-4 pb-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-full bg-warning/15 p-2 shrink-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
						className: "h-4 w-4 text-warning-foreground",
						"aria-hidden": true
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 min-w-0 space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-semibold text-foreground",
								children: "Annonce sans candidature"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-sm text-foreground",
							children: [
								"« ",
								m.sit_title ?? "Annonce",
								" »",
								m.sit_city ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [" à ", m.sit_city] }) : null
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [
								"Publiée il y a ",
								m.days_since_published ?? "?",
								" jours",
								canBroadcast ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									" · ",
									eligible,
									" gardien",
									eligible > 1 ? "s" : "",
									" à proximité, dans un rayon de",
									" ",
									m.eligible_radius_km ?? 30,
									" km"
								] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: " · rayon de diffusion à élargir" })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2 pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								onClick: () => setDialogOpen(true),
								disabled: !canBroadcast,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4 mr-2" }), "Prévenir les gardiens à proximité"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IgnoreSignalsButton, { ids: [signal.id] })]
						})
					]
				})]
			})
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BroadcastSitDialog, {
		open: dialogOpen,
		onOpenChange: setDialogOpen,
		signal,
		onSent: invalidate
	})] });
};
var PendingApplicationCard = ({ signal }) => {
	const qc = useQueryClient();
	const [sending, setSending] = (0, import_react.useState)(false);
	const m = signal.metadata ?? {};
	const isCritical = signal.severity === "critical";
	const hours = m.hours_since_created ?? 0;
	const days = Math.max(1, Math.floor(hours / 24));
	const Icon = isCritical ? OctagonAlert : TriangleAlert;
	const ownerEmail = m.owner_email ?? "";
	const applicationId = signal.entity_id;
	const dashboardUrl = `https://guardiens.fr/dashboard/candidatures/${applicationId}`;
	const invalidate = () => qc.invalidateQueries({ queryKey: ["admin_dashboard_snapshot"] });
	const handleSendReminder = async () => {
		setSending(true);
		try {
			const { data, error } = await supabase.functions.invoke("nudge-owner-pending-application", { body: {
				mode: "manual",
				application_id: applicationId,
				signal_id: signal.id
			} });
			if (error) throw error;
			const payload = data;
			if (payload?.sent) toast.success(`Relance envoyée à ${payload.recipient ?? ownerEmail}.`);
			else {
				const reason = payload?.error === "opted_out" ? "Ce propriétaire s'est désinscrit des emails produit." : payload?.error === "suppressed" ? "Cet email est en liste de suppression." : payload?.error === "already_sent" ? "Une relance a déjà été envoyée récemment." : "Envoi impossible pour le moment.";
				toast.error(reason);
			}
			invalidate();
		} catch (e) {
			toast.error(`Impossible d'envoyer la relance : ${e.message}`);
		} finally {
			setSending(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
		className: isCritical ? "border-destructive/30 bg-destructive/5" : "border-warning/30 bg-warning/5",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
			className: "pt-4 pb-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `rounded-full p-2 shrink-0 ${isCritical ? "bg-destructive/15 text-destructive" : "bg-warning/15 text-warning-foreground"}`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
						className: "h-4 w-4",
						"aria-hidden": true
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 min-w-0 space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-semibold text-foreground",
								children: "Candidature sans réponse"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-sm text-foreground",
							children: [
								m.sitter_first_name || "Un gardien",
								" a candidaté à «\xA0",
								m.sit_title ?? "annonce",
								"\xA0» il y a ",
								days,
								" jour",
								days > 1 ? "s" : "",
								"."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [
								"Propriétaire : ",
								m.owner_first_name || "propriétaire",
								" (",
								ownerEmail || "email inconnu",
								")"
							]
						}),
						isCritical && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-destructive",
							children: "Il est temps de relancer le propriétaire directement."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2 pt-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									onClick: handleSendReminder,
									disabled: sending || !ownerEmail,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "h-4 w-4 mr-2" }), sending ? "Envoi..." : "Relancer par email"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "ghost",
									asChild: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
										href: dashboardUrl,
										target: "_blank",
										rel: "noopener noreferrer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-4 w-4 mr-2" }), "Voir la candidature"]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IgnoreSignalsButton, { ids: [signal.id] })
							]
						})
					]
				})]
			})
		})
	});
};
var StaleVerificationCard = ({ signal }) => {
	const m = signal.metadata ?? {};
	const isCritical = signal.severity === "critical";
	const first = m.first_name || "Ce membre";
	const days = m.days_since_request ?? 0;
	const openUrl = `/admin/verifications?id=${signal.entity_id}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
		className: isCritical ? "border-destructive/30 bg-destructive/5" : "border-warning/30 bg-warning/5",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
			className: "pt-4 pb-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `rounded-full p-2 shrink-0 ${isCritical ? "bg-destructive/15 text-destructive" : "bg-warning/15 text-warning-foreground"}`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, {
						className: "h-4 w-4",
						"aria-hidden": true
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 min-w-0 space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-semibold text-foreground",
								children: "Vérification d'identité en attente"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-sm text-foreground",
							children: [
								first,
								" attend depuis ",
								days,
								" jour",
								days > 1 ? "s" : "",
								"."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2 pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								asChild: true,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: openUrl,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-4 w-4 mr-2" }), "Ouvrir la vérification"]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IgnoreSignalsButton, { ids: [signal.id] })]
						})
					]
				})]
			})
		})
	});
};
var DormantTopSitterCard = ({ signal }) => {
	const qc = useQueryClient();
	const [busy, setBusy] = (0, import_react.useState)(null);
	const m = signal.metadata ?? {};
	const first = m.first_name || "Ce gardien";
	const rating = m.avg_rating ?? 0;
	const reviews = m.reviews_count ?? 0;
	const days = m.days_since_last_application ?? 0;
	const profileUrl = `https://guardiens.fr/gardiens/${signal.entity_id}`;
	const resolve = async (action) => {
		const { data: { user } } = await supabase.auth.getUser();
		return supabase.from("admin_signals").update({
			resolved_at: (/* @__PURE__ */ new Date()).toISOString(),
			action_taken: action,
			admin_id: user?.id ?? null
		}).eq("id", signal.id);
	};
	const invalidate = () => qc.invalidateQueries({ queryKey: ["admin_dashboard_snapshot"] });
	const handleBoost = async () => {
		setBusy("boost");
		const boostedUntil = new Date(Date.now() + 6048e5).toISOString();
		const { error } = await supabase.from("profiles").update({ boosted_until: boostedUntil }).eq("id", signal.entity_id);
		if (error) {
			toast.error(`Boost impossible : ${error.message}`);
			setBusy(null);
			return;
		}
		await resolve("boosted_7d");
		toast.success("Profil boosté 7 jours.");
		setBusy(null);
		invalidate();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
		className: "border-warning/30 bg-warning/5",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
			className: "pt-4 pb-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-full p-2 shrink-0 bg-warning/15 text-warning-foreground",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, {
						className: "h-4 w-4",
						"aria-hidden": true
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 min-w-0 space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-semibold text-foreground",
								children: "Top gardien dormant"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-sm text-foreground",
							children: [
								first,
								" (note ",
								rating,
								"/5, ",
								reviews,
								" avis) n'a pas candidaté depuis ",
								days,
								" jours."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2 pt-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									onClick: handleBoost,
									disabled: busy !== null,
									children: busy === "boost" ? "Boost..." : "Booster 7 jours"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "ghost",
									asChild: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
										href: profileUrl,
										target: "_blank",
										rel: "noopener noreferrer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-4 w-4 mr-2" }), "Contacter"]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IgnoreSignalsButton, { ids: [signal.id] })
							]
						})
					]
				})]
			})
		})
	});
};
var SuspiciousAccountCard = ({ signal }) => {
	const qc = useQueryClient();
	const [busy, setBusy] = (0, import_react.useState)(null);
	const m = signal.metadata ?? {};
	const first = m.first_name || "Utilisateur";
	const email = m.email || "email inconnu";
	const detail = m.detail || "";
	const profileUrl = `/admin/users?user=${signal.entity_id}`;
	const resolve = async (action) => {
		const { data: { user } } = await supabase.auth.getUser();
		return supabase.from("admin_signals").update({
			resolved_at: (/* @__PURE__ */ new Date()).toISOString(),
			action_taken: action,
			admin_id: user?.id ?? null
		}).eq("id", signal.id);
	};
	const invalidate = () => qc.invalidateQueries({ queryKey: ["admin_dashboard_snapshot"] });
	const [measureTarget, setMeasureTarget] = (0, import_react.useState)(null);
	const handleSuspend = () => {
		setMeasureTarget({
			userId: signal.entity_id,
			userName: `${first} (${email})`,
			firstName: m.first_name ?? null
		});
	};
	const handleVerify = async () => {
		setBusy("verify");
		const { error } = await resolve("verified_ok");
		setBusy(null);
		if (error) {
			toast.error("Action impossible.");
			return;
		}
		toast.success("Compte marqué vérifié.");
		invalidate();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		className: "border-destructive/30 bg-destructive/5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
			className: "pt-4 pb-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-full p-2 shrink-0 bg-destructive/15 text-destructive",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, {
						className: "h-4 w-4",
						"aria-hidden": true
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 min-w-0 space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-semibold text-foreground",
								children: "Compte à examiner"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-sm text-foreground",
							children: [
								first,
								" (",
								email,
								") : ",
								detail
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2 pt-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "ghost",
									asChild: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
										href: profileUrl,
										target: "_blank",
										rel: "noopener noreferrer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-4 w-4 mr-2" }), "Voir le profil"]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "destructive",
									onClick: handleSuspend,
									disabled: busy !== null,
									children: "Suspendre le compte"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "ghost",
									onClick: handleVerify,
									disabled: busy !== null,
									children: "Marquer vérifié"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IgnoreSignalsButton, { ids: [signal.id] })
							]
						})
					]
				})]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccountMeasureDialog, {
			target: measureTarget,
			measure: "suspend",
			origin: "initiative",
			automated: "detection",
			defaultDurationDays: 7,
			factsHint: detail || void 0,
			onClose: () => setMeasureTarget(null),
			onDone: async (result, input) => {
				setBusy("suspend");
				const action = input.mode === "notice" ? "notice_sent" : `suspended_${input.durationDays ? `${input.durationDays}d` : "review"}`;
				const { error } = await resolve(action);
				setBusy(null);
				if (error) toast.error("Mesure appliquée, signal encore ouvert.");
				if (result.ok) invalidate();
			}
		})]
	});
};
var RepeatedCancellationsCard = ({ signal }) => {
	const qc = useQueryClient();
	const m = signal.metadata ?? {};
	const first = m.first_name || "Utilisateur";
	const role = m.role === "gardien" ? "gardien" : m.role === "proprio" ? "propriétaire" : "utilisateur";
	const count = m.cancellations_count ?? 0;
	const period = m.period_days ?? 90;
	const historyUrl = `/admin/users?user=${signal.entity_id}`;
	const resolve = async (action) => {
		const { data: { user } } = await supabase.auth.getUser();
		return supabase.from("admin_signals").update({
			resolved_at: (/* @__PURE__ */ new Date()).toISOString(),
			action_taken: action,
			admin_id: user?.id ?? null
		}).eq("id", signal.id);
	};
	const invalidate = () => qc.invalidateQueries({ queryKey: ["admin_dashboard_snapshot"] });
	const [writeTarget, setWriteTarget] = (0, import_react.useState)(null);
	const handleSent = async () => {
		const { error } = await resolve("member_written");
		if (error) {
			toast.error("Message accepté, mais le signal reste ouvert.");
			return;
		}
		invalidate();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		className: "border-warning/30 bg-warning/5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
			className: "pt-4 pb-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-full p-2 shrink-0 bg-warning/15 text-warning-foreground",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarX, {
						className: "h-4 w-4",
						"aria-hidden": true
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 min-w-0 space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-semibold text-foreground",
								children: "Annulations répétées"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-sm text-foreground",
							children: [
								first,
								" (",
								role,
								") a annulé ",
								count,
								" gardes en ",
								period,
								" jours."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2 pt-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "ghost",
									asChild: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
										href: historyUrl,
										target: "_blank",
										rel: "noopener noreferrer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-4 w-4 mr-2" }), "Voir historique"]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									onClick: () => setWriteTarget({
										userId: signal.entity_id,
										userName: m.first_name || "ce membre"
									}),
									children: "Écrire au membre"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IgnoreSignalsButton, { ids: [signal.id] })
							]
						})
					]
				})]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WriteToMemberDialog, {
			target: writeTarget,
			onClose: () => setWriteTarget(null),
			onSent: () => {
				handleSent();
			}
		})]
	});
};
var RepeatedRepublishCard = ({ signal }) => {
	const qc = useQueryClient();
	const m = signal.metadata ?? {};
	const first = m.first_name || "Un propriétaire";
	const pattern = m.sit_title_pattern || "annonce";
	const count = m.republish_count ?? 0;
	const listingsUrl = `/admin/listings?owner=${signal.entity_id}`;
	const resolve = async (action) => {
		const { data: { user } } = await supabase.auth.getUser();
		return supabase.from("admin_signals").update({
			resolved_at: (/* @__PURE__ */ new Date()).toISOString(),
			action_taken: action,
			admin_id: user?.id ?? null
		}).eq("id", signal.id);
	};
	const invalidate = () => qc.invalidateQueries({ queryKey: ["admin_dashboard_snapshot"] });
	const [writeTarget, setWriteTarget] = (0, import_react.useState)(null);
	const handleSent = async () => {
		const { error } = await resolve("member_written");
		if (error) {
			toast.error("Message accepté, mais le signal reste ouvert.");
			return;
		}
		invalidate();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		className: "border-warning/30 bg-warning/5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
			className: "pt-4 pb-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-full p-2 shrink-0 bg-warning/15 text-warning-foreground",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Repeat, {
						className: "h-4 w-4",
						"aria-hidden": true
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 min-w-0 space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-semibold text-foreground",
								children: "Annonce republiée sans succès"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-sm text-foreground",
							children: [
								first,
								" a republié « ",
								pattern,
								"... » ",
								count,
								" fois en 180 jours."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2 pt-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									onClick: () => setWriteTarget({
										userId: signal.entity_id,
										userName: m.first_name || "ce propriétaire"
									}),
									children: "Écrire au propriétaire"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "ghost",
									asChild: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
										href: listingsUrl,
										target: "_blank",
										rel: "noopener noreferrer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-4 w-4 mr-2" }), "Voir annonces"]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IgnoreSignalsButton, { ids: [signal.id] })
							]
						})
					]
				})]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WriteToMemberDialog, {
			target: writeTarget,
			onClose: () => setWriteTarget(null),
			onSent: () => {
				handleSent();
			}
		})]
	});
};
var OwnerMissingCoordinatesCard = ({ signal }) => {
	const qc = useQueryClient();
	const [sending, setSending] = (0, import_react.useState)(false);
	const m = signal.metadata ?? {};
	const firstName = m.owner_first_name?.trim() || "Ce propriétaire";
	const sitTitle = m.sit_title || "son annonce";
	const invalidate = () => qc.invalidateQueries({ queryKey: ["admin_dashboard_snapshot"] });
	const handleSendRelance = async () => {
		setSending(true);
		try {
			const { data: profile, error: pErr } = await supabase.from("profiles").select("email, first_name").eq("id", signal.entity_id).maybeSingle();
			if (pErr || !profile?.email) throw new Error("Email du propriétaire introuvable.");
			const { error } = await supabase.functions.invoke("send-transactional-email", { body: {
				templateName: "relance-cp-manquant",
				recipientEmail: profile.email,
				idempotencyKey: `relance-cp-${signal.id}`,
				templateData: { firstName: profile.first_name || "" }
			} });
			if (error) throw error;
			const { data: { user } } = await supabase.auth.getUser();
			await supabase.from("admin_signals").update({
				resolved_at: (/* @__PURE__ */ new Date()).toISOString(),
				action_taken: "relance_cp_manquant_sent",
				admin_id: user?.id ?? null
			}).eq("id", signal.id);
			toast.success("Email de relance envoyé.");
			invalidate();
		} catch (e) {
			toast.error(e?.message ?? "Envoi impossible.");
		} finally {
			setSending(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
		className: "border-warning/30 bg-warning/5",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
			className: "pt-4 pb-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-full bg-warning/15 p-2 shrink-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
						className: "h-4 w-4 text-warning-foreground",
						"aria-hidden": true
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 min-w-0 space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-semibold text-foreground",
								children: "Propriétaire sans coordonnées"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-foreground",
							children: [
								firstName,
								" a publié « ",
								sitTitle,
								" » mais n'a pas de coordonnées géographiques dans son profil. Son annonce ne pourra pas être diffusée par proximité."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [
								"Détecté le ",
								new Date(signal.detected_at).toLocaleDateString("fr-FR"),
								"."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2 pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								onClick: handleSendRelance,
								disabled: sending,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MailPlus, { className: "h-4 w-4 mr-2" }), "Envoyer un email de relance"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IgnoreSignalsButton, { ids: [signal.id] })]
						})
					]
				})]
			})
		})
	});
};
var IdentityNeedsReviewCard = ({ signal }) => {
	const m = signal.metadata ?? {};
	const confidence = typeof m.confidence === "number" ? Math.round(m.confidence * 100) : null;
	const openUrl = `/admin/verifications?id=${signal.entity_id}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
		className: "border-warning/30 bg-warning/5",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
			className: "pt-4 pb-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-full p-2 shrink-0 bg-warning/15 text-warning-foreground",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanFace, {
						className: "h-4 w-4",
						"aria-hidden": true
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 min-w-0 space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-semibold text-foreground",
								children: "Dossier d'identité en attente de décision humaine"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-foreground",
							children: [
								"Le contrôle automatique n'a pas tranché",
								confidence !== null ? ` (indice de confiance ${confidence} pour cent)` : "",
								". Une décision de l'équipe est attendue sous 24 heures, délai annoncé au membre."
							]
						}),
						Array.isArray(m.red_flags) && m.red_flags.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground line-clamp-2",
							children: ["Points relevés : ", m.red_flags.join(" ; ")]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: ["Détecté le ", new Date(signal.detected_at).toLocaleString("fr-FR")]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2 pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								asChild: true,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: openUrl,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-4 w-4 mr-2" }), "Ouvrir la vérification"]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IgnoreSignalsButton, { ids: [signal.id] })]
						})
					]
				})]
			})
		})
	});
};
/**
* Lot DRAFT3 (08/12/2026) : ce que la carte « Annonce en brouillon » de la vue
* d'ensemble dit avant tout clic.
*
* Même politique que le serveur (draftReminderStageDecision de
* supabase/functions/_shared/draft-reminder-policy.ts) : la carte annonce les
* relances déjà parties, la dernière visite du propriétaire, et ne propose
* « Relancer » que lorsqu'une relance peut encore partir. Sinon, le geste utile
* est un message personnel (« Écrire à {prénom} »).
*
* Relevé du 08/12/2026 : 26 brouillons signalés, 24 avec une ou deux relances
* déjà parties ; le bouton « Relancer » répondait « aucun envoi » après 10 s
* (Aurélia, Lyon : relance du 23/09, dernière visite le 01/10).
*/
var RESUME_LINK_LABEL = "Reprendre mon annonce";
var draftResumeLink = (sitId) => `https://guardiens.fr/sits/create?resume=${encodeURIComponent(sitId)}`;
var MONTHS = [
	"janvier",
	"février",
	"mars",
	"avril",
	"mai",
	"juin",
	"juillet",
	"août",
	"septembre",
	"octobre",
	"novembre",
	"décembre"
];
/** « 1er octobre », « 23 septembre » ; l'année seulement quand elle diffère de celle de now. */
function frenchDay(iso, now = Date.now()) {
	const d = new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso);
	if (Number.isNaN(d.getTime())) return "";
	const parts = new Intl.DateTimeFormat("fr-FR", {
		timeZone: "Europe/Paris",
		day: "numeric",
		month: "numeric",
		year: "numeric"
	}).formatToParts(d);
	const day = Number(parts.find((p) => p.type === "day")?.value);
	const month = Number(parts.find((p) => p.type === "month")?.value);
	const year = Number(parts.find((p) => p.type === "year")?.value);
	const nowYear = Number(new Intl.DateTimeFormat("fr-FR", {
		timeZone: "Europe/Paris",
		year: "numeric"
	}).format(new Date(now)));
	return `${day === 1 ? "1er" : day} ${MONTHS[month - 1]}${year !== nowYear ? ` ${year}` : ""}`;
}
function parisToday(now) {
	return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(new Date(now));
}
function staleDraftState(input) {
	const now = input.now ?? Date.now();
	const lines = [];
	if (input.startDate && input.startDate < parisToday(now)) return {
		gesture: "close",
		lines: [`Date de début passée (${frenchDay(input.startDate, now)}) : ce brouillon peut être classé.`]
	};
	const sent = input.logs.filter((l) => l.status === "sent").map((l) => l.created_at).sort();
	if (sent.length === 1) lines.push(`Relance automatique partie le ${frenchDay(sent[0], now)}.`);
	if (sent.length >= 2) lines.push(`${sent.length} relances automatiques parties : ${sent.map((s) => frenchDay(s, now)).join(" et ")}.`);
	const name = input.ownerName?.trim();
	if (input.lastSeen) lines.push(`Dernière visite${name ? ` de ${name}` : ""} : ${frenchDay(input.lastSeen, now)}.`);
	const decision = draftReminderStageDecision(input.logs, input.lastSeen, now);
	if (decision.stage !== null) {
		lines.push(decision.stage === 2 ? "Une seconde relance automatique peut partir." : "Une relance automatique peut partir.");
		return {
			gesture: "relaunch",
			lines
		};
	}
	if (decision.reason === "send_in_progress") {
		lines.push("Une relance est en file d'envoi.");
		return {
			gesture: "close",
			lines
		};
	}
	lines.push(`Relance automatique fermée : ${DRAFT_REMINDER_SKIP_LABELS[decision.reason].toLowerCase()}. Un message personnel prend le relais.`);
	return {
		gesture: "write",
		lines
	};
}
/**
* Lot DRAFT3 (08/12/2026) : avant tout clic, la carte lit les relances déjà
* parties et la dernière visite du propriétaire (staleDraftState). « Relancer »
* ne s'affiche que lorsqu'une relance peut partir ; sinon « Écrire à {prénom} »
* ouvre un message personnel prêt (draft_waiting, lien « Reprendre mon
* annonce »), et l'envoi ferme le signal. Le motif d'un refus reste écrit sur
* la carte après le clic.
*/
function useDraftReminderFacts(sitId, ownerId) {
	return useQuery({
		queryKey: [
			"admin_dashboard_snapshot",
			"stale-draft-facts",
			sitId
		],
		staleTime: 6e4,
		queryFn: async () => {
			const [logs, owner] = await Promise.all([supabase.from("email_send_log").select("status, created_at, metadata").eq("template_name", "sit-draft-reminder").or(draftReminderHistoryFilter(sitId)), ownerId ? supabase.from("profiles").select("last_seen_at").eq("id", ownerId).maybeSingle() : Promise.resolve({
				data: null,
				error: null
			})]);
			if (logs.error) throw logs.error;
			if (owner.error) throw owner.error;
			return {
				logs: logs.data ?? [],
				lastSeen: owner.data?.last_seen_at ?? null
			};
		}
	});
}
var StaleDraftCard = ({ signal }) => {
	const qc = useQueryClient();
	const [sending, setSending] = (0, import_react.useState)(false);
	const [refusal, setRefusal] = (0, import_react.useState)(null);
	const [writeTarget, setWriteTarget] = (0, import_react.useState)(null);
	const facts = useDraftReminderFacts(signal.entity_id, signal.metadata?.owner_id);
	const m = signal.metadata ?? {};
	const isCritical = signal.severity === "critical";
	const Icon = isCritical ? OctagonAlert : TriangleAlert;
	const days = m.days_since_created ?? 0;
	const ownerEmail = m.owner_email ?? "";
	const sitId = signal.entity_id;
	const startLabel = m.start_date ? (/* @__PURE__ */ new Date(`${m.start_date}T00:00:00`)).toLocaleDateString("fr-FR", {
		day: "numeric",
		month: "long",
		year: "numeric"
	}) : "dates non renseignées";
	const invalidate = () => qc.invalidateQueries({ queryKey: ["admin_dashboard_snapshot"] });
	const handleSendReminder = async () => {
		setSending(true);
		try {
			const { data, error } = await supabase.functions.invoke("nudge-stale-draft", { body: {
				mode: "manual",
				sit_id: sitId,
				signal_id: signal.id
			} });
			if (error) throw error;
			const payload = data;
			const message = manualDraftReminderMessage(payload);
			if (payload?.sent) toast.success(message);
			else {
				toast.error(message);
				setRefusal(message);
			}
			invalidate();
		} catch (e) {
			const message = `Impossible d'envoyer la relance : ${e.message}`;
			toast.error(message);
			setRefusal(message);
		} finally {
			setSending(false);
		}
	};
	const state = facts.data ? staleDraftState({
		logs: facts.data.logs,
		lastSeen: facts.data.lastSeen,
		startDate: m.start_date ?? null,
		ownerName: m.owner_first_name
	}) : null;
	const firstName = (m.owner_first_name || "").trim();
	const writeLabel = firstName ? `Écrire à ${firstName}` : "Écrire au propriétaire";
	const startsWhen = m.days_until_start != null && m.days_until_start >= 0 ? m.days_until_start === 0 ? "aujourd'hui" : m.days_until_start === 1 ? "demain" : `dans ${m.days_until_start} jours` : null;
	const openWrite = () => {
		if (!m.owner_id) return;
		setWriteTarget({
			userId: m.owner_id,
			userName: firstName || "le propriétaire",
			drafts: memberMessageDrafts("draft_waiting", {
				name: firstName || null,
				city: m.city ?? null,
				startsWhen
			}),
			context: { lines: state?.lines ?? [] },
			signalIds: [signal.id],
			link: {
				linkLabel: RESUME_LINK_LABEL,
				linkUrl: draftResumeLink(sitId)
			}
		});
	};
	const handleWritten = () => {
		invalidate();
	};
	const showRelaunch = !state || state.gesture === "relaunch";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		className: isCritical ? "border-destructive/30 bg-destructive/5" : "border-warning/30 bg-warning/5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
			className: "pt-4 pb-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `rounded-full p-2 shrink-0 ${isCritical ? "bg-destructive/15 text-destructive" : "bg-warning/15 text-warning-foreground"}`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
						className: "h-4 w-4",
						"aria-hidden": true
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 min-w-0 space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-semibold text-foreground",
								children: "Annonce en brouillon"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-sm text-foreground",
							children: [
								"«\xA0",
								m.sit_title || "Annonce sans titre",
								"\xA0»",
								m.city ? ` à ${m.city}` : "",
								", début le ",
								startLabel,
								"."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [
								"Propriétaire : ",
								m.owner_first_name || "propriétaire",
								" (",
								ownerEmail || "email inconnu",
								") · brouillon depuis ",
								days,
								" jour",
								days > 1 ? "s" : ""
							]
						}),
						state && state.lines.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "space-y-0.5 text-xs text-foreground",
							"data-testid": "stale-draft-facts",
							children: state.lines.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: line }, line))
						}),
						facts.isError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Historique des relances illisible pour le moment."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2 pt-1",
							children: [
								showRelaunch && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									onClick: handleSendReminder,
									disabled: sending || !ownerEmail || facts.isLoading,
									"data-testid": "stale-draft-relaunch",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "h-4 w-4 mr-2" }), sending ? "Envoi…" : "Relancer"]
								}),
								state?.gesture === "write" && m.owner_id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									onClick: openWrite,
									"data-testid": "stale-draft-write",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "h-4 w-4 mr-2" }), writeLabel]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "ghost",
									asChild: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
										href: `/admin/listings?sit=${sitId}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-4 w-4 mr-2" }), "Voir l'annonce"]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IgnoreSignalsButton, { ids: [signal.id] })
							]
						}),
						refusal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "status",
							className: "text-xs font-medium text-destructive",
							"data-testid": "stale-draft-refusal",
							children: refusal
						})
					]
				})]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WriteToMemberDialog, {
			target: writeTarget,
			onClose: () => setWriteTarget(null),
			onSent: handleWritten
		})]
	});
};
/**
* Carte générique des signaux sans rendu dédié : libellé français (repli
* sur le signal_type brut si inconnu), lien vers la page admin concernée
* et bouton "Ignorer" qui pose resolved_at sur la ligne.
*/
var GenericSignalCard = ({ signal }) => {
	const excerpt = typeof signal.metadata?.excerpt === "string" ? signal.metadata.excerpt : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-lg border p-3 space-y-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex items-start gap-3",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 min-w-0",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium text-foreground",
						children: signalTypeLabel(signal.signal_type)
					}),
					SIGNAL_ACTIONS[signal.signal_type] && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-foreground mt-0.5",
						children: SIGNAL_ACTIONS[signal.signal_type]
					}),
					excerpt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground line-clamp-2 mt-0.5",
						children: excerpt
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground mt-0.5",
						children: ["Repéré le ", new Date(signal.detected_at).toLocaleString("fr-FR", {
							dateStyle: "long",
							timeStyle: "short"
						})]
					})
				]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				size: "sm",
				variant: "outline",
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: signalAdminLink(signal),
					children: "Ouvrir la page"
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IgnoreSignalsButton, { ids: [signal.id] })]
		})]
	});
};
/**
* Carte de regroupement (2 signaux ou plus du même type) : compteur, détail
* pliable et « Tout ignorer », qui pose resolved_at sur TOUTES les lignes du
* groupe après confirmation (lot ADM14, IgnoreSignalsButton). Lot ADM2 : la relance se fait carte par carte dans le détail, où
* chaque carte appelle sa fonction en mode manuel (un email réel par membre).
*/
var GroupedSignalCard = ({ signalType, signals, renderDetail }) => {
	const [expanded, setExpanded] = (0, import_react.useState)(false);
	const count = signals.length;
	const lastDetected = signals.reduce((max, s) => s.detected_at > max ? s.detected_at : max, signals[0]?.detected_at ?? "");
	const link = signals[0] ? signalListLink(signals[0]) : "/admin";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-lg border p-3 space-y-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-start gap-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm font-medium text-foreground",
						children: [
							signalTypeLabel(signalType),
							", ",
							count,
							" ",
							entityNoun(signals)
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground",
						children: ["Dernier repérage le ", shortDetectedAt(lastDetected)]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: link,
							children: "Ouvrir la page"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						variant: "ghost",
						onClick: () => setExpanded((v) => !v),
						children: [expanded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, {
							className: "h-4 w-4 mr-2",
							"aria-hidden": true
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
							className: "h-4 w-4 mr-2",
							"aria-hidden": true
						}), expanded ? "Masquer le détail" : "Voir le détail"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IgnoreSignalsButton, {
						ids: signals.map((s) => s.id),
						label: "Tout ignorer"
					})
				]
			}),
			expanded && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-2 pt-1",
				children: signals.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: renderDetail(s) }, s.id))
			})
		]
	});
};
/**
* Lot ADM11 : « Écrire au propriétaire » s'ouvre avec un objet et un texte
* prêts, choisis selon le sujet de l'annonce (même priorité que le verbe
* d'action de la carte). Module pur : tout reste modifiable avant l'envoi.
*
* L'email part signé « Jérémie, Guardiens » par admin-personal-message, le
* texte est donc écrit à la première personne, avec la salutation et la
* formule de fin que le gabarit serveur attend dans le corps.
* Règles de contenu : aucune promesse de chercher un gardien, rencontre
* facultative, ponctuation sans tiret cadratin ni demi-cadratin.
*/
var FALLBACK_NAME = "le propriétaire";
/** « aujourd'hui », « demain », « dans 4 jours » ; null sans date lisible. */
function departureWhen(startDate, now = Date.now()) {
	const d = daysUntilStart(startDate, now);
	if (d === null || d < 0) return null;
	if (d === 0) return "aujourd'hui";
	if (d === 1) return "demain";
	return `dans ${d} jours`;
}
var greeting = (name) => name && name !== FALLBACK_NAME ? `Bonjour ${name},` : "Bonjour,";
var CLOSING = "Belle journée à vous,";
var inCity = (city) => city?.trim() ? ` à ${city.trim()}` : "";
/** Type principal d'un groupe de signaux, selon SIT_ACTION_PRIORITY. */
function mainSitType(types) {
	return SIT_ACTION_PRIORITY.find((t) => types.includes(t)) ?? null;
}
/**
* Les trois textes posent la même question au propriétaire : où en est votre
* garde ? Il cherche toujours (il répond aux gardiens) ou son projet a changé
* (il dépublie en déclinant les candidatures : « Décliner ces candidatures et
* dépublier » prévient chaque gardien par message et par email, OwnerSitView).
*/
var OPEN_ISSUE = "Si votre projet a changé ou si vous avez trouvé une solution de votre côté, dépubliez votre annonce en déclinant les candidatures : chaque gardien est prévenu par message et par email et peut se tourner vers une autre garde.";
var REPLY_LINE = "Le lien ci-dessous ouvre votre annonce. Une réponse à ce message me suffit pour vous aider, je vous lis.";
var startsLine = (c, when) => when ? `Votre garde${inCity(c.city)} démarre ${when}` : `Votre garde${inCity(c.city)} attend une suite`;
var DRAFTS = {
	pending_application: (c, when) => {
		const n = c.applications ?? 0;
		const counted = n > 1 ? `${n} gardiens attendent` : n === 1 ? "1 gardien attend" : "des gardiens attendent";
		const waiting = n > 1 ? `${n} gardiens attendent` : n === 1 ? "un gardien attend" : "des gardiens attendent";
		return {
			subject: `Votre garde${inCity(c.city)} : ${counted} une réponse`,
			body: [
				greeting(c.ownerName),
				`${startsLine(c, when)}${when ? " et " : " : "}${waiting} une réponse de votre part. Je vous écris pour savoir où vous en êtes.`,
				"Si vous cherchez toujours un gardien, écrivez à celui ou celle qui vous inspire confiance depuis votre messagerie : vous réglez ensemble les derniers détails, et un échange en visio ou une rencontre avant la garde reste possible si vous le souhaitez (facultatif).",
				OPEN_ISSUE,
				REPLY_LINE,
				CLOSING
			].join("\n\n")
		};
	},
	owner_sit_unconfirmed: (c, when) => ({
		subject: `Où en est votre garde${inCity(c.city)} ?`,
		body: [
			greeting(c.ownerName),
			`${startsLine(c, when)} et le gardien reste à confirmer. Je vous écris pour savoir où vous en êtes.`,
			"Si vous cherchez toujours un gardien, choisissez le profil qui vous convient et confirmez-le depuis votre messagerie, puis transmettez-lui vos consignes (animaux, maison, habitudes du quotidien). Vous partez l'esprit tranquille dès que c'est fait.",
			OPEN_ISSUE,
			REPLY_LINE,
			CLOSING
		].join("\n\n")
	}),
	stalled_discussion: (c, when) => ({
		subject: `Votre échange avec un gardien${inCity(c.city)} : une suite ?`,
		body: [
			greeting(c.ownerName),
			`${when ? `${startsLine(c, when)} et votre échange avec un gardien est en pause` : `Votre échange avec un gardien pour votre garde${inCity(c.city)} est en pause`}. Je vous écris pour savoir où vous en êtes.`,
			"Si vous cherchez toujours un gardien, un message de votre part relance la conversation : confirmer votre intérêt, poser une dernière question, proposer un échange en visio ou un moment pour faire connaissance (facultatif, selon ce qui vous convient).",
			OPEN_ISSUE,
			REPLY_LINE,
			CLOSING
		].join("\n\n")
	})
};
/** Objet et texte prêts pour le groupe de signaux d'une annonce ; null si aucun gabarit. */
function ownerMessageDraft(types, ctx) {
	const main = mainSitType(types);
	const build = main ? DRAFTS[main] : void 0;
	if (!build) return null;
	return build(ctx, departureWhen(ctx.startDate, ctx.now));
}
/** Lot ADM1 : échéance lisible de la garde (« commence aujourd'hui », « dans 3 jours »). */
function startCountdown(startDate, now = Date.now()) {
	const d = daysUntilStart(startDate, now);
	if (d === null || d < 0) return null;
	if (d === 0) return "La garde commence aujourd'hui.";
	if (d === 1) return "La garde commence demain.";
	return `La garde commence dans ${d} jours.`;
}
/** Lot ADM1 : verbe d'action de l'annonce, même règle que l'email du matin. */
function sitGroupAction(types) {
	const main = SIT_ACTION_PRIORITY.find((t) => types.includes(t)) ?? types[0] ?? "";
	return signalAction(main);
}
/**
* Lot VE-6 : ligne de résumé de la carte. « garde à confirmer » complète le
* résumé partagé quand l'annonce porte owner_sit_unconfirmed (sitGroupSummary,
* lu aussi par l'email du matin, reste tel quel).
*/
function sitCardLine(sit, types) {
	const head = sitGroupLine(sit, []).replace(/\s*:\s*$/, "");
	const summary = [sitGroupSummary(types), types.includes("owner_sit_unconfirmed") ? "garde à confirmer" : ""].filter(Boolean).join(", ");
	return summary ? `${head} : ${summary}` : head;
}
/** Lot ADM2 : propriétaire de l'annonce, lu dans les métadonnées du groupe. */
function sitGroupOwner(items) {
	for (const s of items) {
		const id = s.metadata?.owner_id;
		if (typeof id === "string" && id) {
			const first = s.metadata?.owner_first_name;
			return {
				userId: id,
				name: typeof first === "string" && first.trim() ? first.trim() : "le propriétaire"
			};
		}
	}
	return null;
}
/**
* Lot S2 : une entrée par annonce pour les candidatures sans réponse et les
* discussions à l'arrêt. « Marquer comme traité » résout TOUS les signaux du
* groupe, aucune ligne n'est supprimée.
* Lot ADM2 : « Écrire au propriétaire » envoie un vrai email (admin-personal-message)
* et ne ferme les signaux qu'après un envoi accepté.
*/
var SitSignalGroupCard = ({ sitId, sit, items }) => {
	const qc = useQueryClient();
	const [busy, setBusy] = (0, import_react.useState)(false);
	const fallbackTitle = items[0]?.metadata?.sit_title ?? null;
	const line = sitCardLine({
		title: sit?.title ?? fallbackTitle,
		city: sit?.city,
		start_date: sit?.start_date
	}, items.map((s) => s.signal_type));
	const countdown = startCountdown(sit?.start_date);
	const owner = sitGroupOwner(items);
	const [writeTarget, setWriteTarget] = (0, import_react.useState)(null);
	const resolveAll = async (action = "resolved_sit_group") => {
		setBusy(true);
		const { data: { user } } = await supabase.auth.getUser();
		const { error } = await supabase.from("admin_signals").update({
			resolved_at: (/* @__PURE__ */ new Date()).toISOString(),
			action_taken: action,
			admin_id: user?.id ?? null
		}).in("id", items.map((s) => s.id));
		setBusy(false);
		if (error) {
			toast.error("Mise à jour impossible. Réessayez plus tard.");
			return;
		}
		if (action === "resolved_sit_group") toast.success("Annonce marquée comme traitée.");
		qc.invalidateQueries({ queryKey: ["admin_dashboard_snapshot"] });
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-lg border border-border bg-card p-3 space-y-2",
		"data-testid": "sit-signal-group",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-start justify-between gap-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 space-y-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium text-foreground",
							children: sitGroupAction(items.map((s) => s.signal_type))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: line
						}),
						countdown && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-medium text-foreground",
							"data-testid": "sit-countdown",
							children: countdown
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					owner && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						onClick: () => setWriteTarget({
							userId: owner.userId,
							userName: owner.name,
							sitId,
							draft: ownerMessageDraft(items.map((s) => s.signal_type), {
								ownerName: owner.name,
								city: sit?.city,
								startDate: sit?.start_date,
								applications: items.filter((s) => s.signal_type === "pending_application").length
							}) ?? void 0
						}),
						disabled: busy,
						children: "Écrire au propriétaire"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						size: "sm",
						variant: "outline",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: `/admin/listings?sit=${sitId}`,
							children: "Voir l'annonce"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "ghost",
						onClick: () => resolveAll(),
						disabled: busy,
						children: "Marquer comme traité"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WriteToMemberDialog, {
				target: writeTarget,
				onClose: () => setWriteTarget(null),
				onSent: () => {
					resolveAll("owner_written");
				}
			})
		]
	});
};
/**
* Lot ADM14 (lot 3 du plan de l'arène admin du 09/11/2026) : cartes d'action
* des lignes de la vue d'ensemble, reprises de l'ancienne file « À traiter »
* (SignalsSection, retirée avec WaitingMembersLine : plus rendues depuis le
* lot ADM10, lot A V14).
*/
/**
* Rendu unitaire d'un signal : carte dédiée si elle existe, générique sinon.
* Lot ADM4 : les types d'animation et de couverture (dormant_sitter,
* affinity_onboarding_stale, city_coverage_gap, city_seo_tension) ne vont pas
* dans la file ; leurs cartes, jamais rendues, sont retirées.
*/
function renderSignal(s) {
	if (s.signal_type === "no_applications") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoApplicationsCard, { signal: s });
	if (s.signal_type === "pending_application") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PendingApplicationCard, { signal: s });
	if (s.signal_type === "stale_verification") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StaleVerificationCard, { signal: s });
	if (s.signal_type === "dormant_top_sitter") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DormantTopSitterCard, { signal: s });
	if (s.signal_type === "suspicious_account") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SuspiciousAccountCard, { signal: s });
	if (s.signal_type === "repeated_cancellations") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RepeatedCancellationsCard, { signal: s });
	if (s.signal_type === "repeated_republish") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RepeatedRepublishCard, { signal: s });
	if (s.signal_type === "owner_missing_coordinates") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerMissingCoordinatesCard, { signal: s });
	if (s.signal_type === "identity_needs_review") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IdentityNeedsReviewCard, { signal: s });
	if (s.signal_type === "stale_draft") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StaleDraftCard, { signal: s });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GenericSignalCard, { signal: s });
}
/** Rendu d'une entrée de la file (annonce, groupe, signal ou suggestion IA). */
function renderEntry(entry, sitMap) {
	if (entry.kind === "group") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GroupedSignalCard, {
		signalType: entry.group.signalType,
		signals: entry.group.items,
		severity: entry.group.severity,
		renderDetail: renderSignal
	}) }, `group-${entry.group.signalType}`);
	if (entry.kind === "sit") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitSignalGroupCard, {
		sitId: entry.sitId,
		sit: sitMap?.get(entry.sitId),
		items: entry.items,
		severity: entry.severity
	}) }, `sit-${entry.sitId}`);
	if (entry.kind === "signal") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: renderSignal(entry.signal) }, entry.signal.id);
	return null;
}
/**
* Bloc Liquidité : la place de marché fonctionne-t-elle ? Quatre indicateurs
* sur 90 jours glissants, calculés par admin_liquidity_snapshot. Règle
* d'affichage : jamais de taux ni de médiane sans son dénominateur, et
* compte brut avec mention explicite si l'effectif est inférieur à 5.
*/
var LIQUIDITY_QUERY_KEY = ["admin_liquidity_snapshot"];
/** Lecture partagée (même clé) entre le bloc et la rangée de chiffres clés. */
var useLiquiditySnapshot = () => useQuery({
	queryKey: LIQUIDITY_QUERY_KEY,
	queryFn: async () => {
		const { data, error } = await supabase.rpc("admin_liquidity_snapshot");
		if (error) throw error;
		return data;
	},
	staleTime: 3e4
});
/**
* Lot ADM10 puis lot ADM13 (09/11/2026) : la vue d'ensemble lit la liste de
* travail en une lecture (public.admin_work_list) et la met en forme par
* buildWorkList (supabase/functions/_shared/admin-work-list.ts), comme l'email
* du matin : même nombre de lignes à l'écran et dans l'email. Lot ADM14 : la
* même lecture (useWorkList) porte la pastille du menu et l'état du site.
*/
function usePilotage() {
	const { enabled: flagEnabled, loading: flagLoading } = useFeatureFlag("admin_signals_active");
	const { model, loading, error } = useWorkList();
	return {
		flagEnabled,
		flagLoading,
		model,
		sitMap: model?.sits ?? /* @__PURE__ */ new Map(),
		loading,
		error
	};
}
/** Cartes d'action existantes d'une ligne, regroupées comme dans l'ancienne file. */
var LineDetail = ({ signals, sitMap }) => {
	const entries = buildActionQueue(signals, [], { sits: sitMap });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "space-y-2 px-4 pb-4 sm:px-5",
		children: entries.map((e) => renderEntry(e, sitMap))
	});
};
var TONE_CLASS = {
	urgent: "text-destructive font-semibold",
	late: "text-secondary font-semibold",
	normal: "text-muted-foreground"
};
var LINK_CLASS = "inline-flex min-h-11 items-center text-[13px] font-semibold text-primary underline underline-offset-2";
/** Lot VE-6 : « Marquer comme traité » se lit comme un lien de la ligne, en retrait des gestes. */
var CLOSE_CLASS = "h-auto min-h-11 rounded-none px-0 py-0 text-[13px] font-semibold text-muted-foreground underline underline-offset-2 hover:bg-transparent hover:text-foreground";
var PRIMARY_CLASS = "min-h-11 w-full rounded-full px-5 font-bold sm:w-auto";
/** Ce que le membre a écrit à Alma ce jour-là, pour le rappeler au-dessus du message. */
async function almaContextLines(g) {
	const fallback = g.quote ? [`${g.detail} Son message : « ${g.quote} »`] : [g.detail];
	const userId = g.write?.userId;
	const oldest = g.signals.map((s) => s.detected_at).sort()[0];
	if (!userId || !oldest) return fallback;
	const from = (/* @__PURE__ */ new Date(new Date(oldest).getTime() - 216e5)).toISOString();
	const { data, error } = await supabase.from("alma_conversations").select("question, created_at").eq("user_id", userId).gte("created_at", from).order("created_at", { ascending: true }).limit(6);
	const asked = (data ?? []).map((r) => typeof r.question === "string" ? r.question.trim() : "").filter(Boolean);
	if (error || asked.length === 0) return fallback;
	return [g.detail, `Ses messages à Alma : ${asked.map((q) => `« ${q.slice(0, 160)} »`).join(", ")}.`];
}
/** Cible du composeur pour une ligne « Écrire à… » : contexte, trois versions, messagerie d'abord. */
async function writeTargetOf(g, w, closes) {
	const m = g.signals[0]?.metadata ?? {};
	const alma = w.topic === "alma_help" || w.topic === "alma_churn";
	const drafts = memberMessageDrafts(w.topic, {
		name: w.firstName,
		quote: g.quote,
		subjectHint: alma && Array.isArray(m.messages) ? m.messages[0]?.bug_item : null,
		city: typeof m.sit_city === "string" ? m.sit_city : null,
		startsWhen: g.chip.startsWith("Départ ") ? g.chip.replace(/^Départ /, "") : null,
		sittersNearby: Number(m.eligible_sitters_count ?? 0) || 0,
		daysPublished: Number(m.days_since_published ?? 0) || 0,
		daysQuiet: Number(m.days_since_last_application ?? 0) || 0
	});
	return {
		userId: w.userId,
		userName: w.firstName || (w.topic === "no_applications" ? "le propriétaire" : "ce membre"),
		sitId: w.sitId,
		drafts,
		channel: "message",
		context: {
			lines: alma ? await almaContextLines(g) : [g.title, g.detail],
			link: alma ? {
				label: "Les échanges avec Alma",
				to: "/admin/alma"
			} : void 0
		},
		signalIds: closes ? g.signals.map((s) => s.id) : void 0
	};
}
/**
* Lot VE-6 : message au propriétaire d'une ligne de garde, texte prêt par
* ownerMessageDraft (mêmes gabarits que la carte de l'annonce).
*/
function ownerWriteTargetOf(g) {
	const o = g.ownerWrite;
	if (!o) return null;
	const name = o.firstName || "le propriétaire";
	return {
		userId: o.userId,
		userName: name,
		sitId: o.sitId,
		draft: ownerMessageDraft(o.types, {
			ownerName: name,
			city: o.city,
			startDate: o.startDate,
			applications: o.applications
		}) ?? void 0
	};
}
/**
* Lot VE-6 : dernière visite des propriétaires des annonces « aucune
* candidature », en une lecture pour toutes les lignes (même jointure que
* useSitOwnerLastSeen, cache 5 minutes). En échec, la liste reste telle quelle.
*/
function useSitOwnersLastSeen(sitIds) {
	return useQuery({
		queryKey: ["admin-sits-owner-last-seen", sitIds],
		enabled: sitIds.length > 0,
		staleTime: 3e5,
		retry: 1,
		queryFn: async () => {
			const { data, error } = await supabase.from("sits").select("id, owner:profiles!sits_user_id_fkey(last_seen_at)").in("id", sitIds);
			if (error) throw error;
			return new Map((data ?? []).map((r) => [r.id, r.owner?.last_seen_at ?? null]));
		}
	});
}
/** Lot VE-6 : à l'envoi du message au propriétaire, les signaux de la ligne se ferment (comme SitSignalGroupCard). */
async function closeAsOwnerWritten(ids) {
	if (ids.length === 0) return true;
	const { data: { user } } = await supabase.auth.getUser();
	const { error } = await supabase.from("admin_signals").update({
		resolved_at: (/* @__PURE__ */ new Date()).toISOString(),
		action_taken: "owner_written",
		admin_id: user?.id ?? null
	}).in("id", ids);
	return !error;
}
/**
* Lot VE-1 : une ligne = une personne ou une annonce. Le bouton porte le
* verbe et fait le geste sur place : écrire (message prêt), prévenir les
* gardiens (diffusion), ouvrir la file, ou déplier la carte d'action du signal.
*/
var GestureRow = ({ g, sitMap, last, onWrite, onOwnerWrite }) => {
	const [open, setOpen] = (0, import_react.useState)(false);
	const [more, setMore] = (0, import_react.useState)(false);
	const [broadcast, setBroadcast] = (0, import_react.useState)(false);
	const qc = useQueryClient();
	const id = `pilotage-${g.key.replace(/[^a-z0-9_-]/gi, "-")}`;
	const ownerAway = g.kind === "broadcast" && g.ownerAbsentDays != null && !!g.secondaryWrite;
	const closable = g.signals.length > 0 && g.kind !== "more";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: last ? "" : "border-b border-border/70",
		"data-testid": "pilotage-line",
		"data-family": g.family,
		"data-kind": g.kind,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-x-5 gap-y-2 px-4 py-4 sm:px-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-[1_1_320px]",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[15px] font-semibold text-foreground",
								children: g.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-0.5 text-[13px] text-muted-foreground",
								children: g.detail
							}),
							g.quote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1.5 inline-block rounded-lg bg-muted/60 px-3 py-2 text-sm text-foreground",
								children: [
									"« ",
									g.quote.slice(0, 200),
									" »"
								]
							}),
							(g.links.length > 0 || g.secondaryWrite || g.moreActions || closable) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "mt-1.5 flex flex-wrap gap-x-4 gap-y-0",
								"data-testid": "pilotage-elements",
								children: [
									g.links.slice(0, 3).map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: l.to,
										className: LINK_CLASS,
										children: l.label
									}) }, l.to + l.label)),
									g.secondaryWrite && !ownerAway && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: LINK_CLASS,
										onClick: () => onWrite(g, g.secondaryWrite, false),
										children: g.secondaryWrite.label
									}) }),
									ownerAway && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: LINK_CLASS,
										"data-testid": "pilotage-broadcast-link",
										onClick: () => setBroadcast(true),
										children: "Diffuser l'annonce"
									}) }),
									g.moreActions && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: LINK_CLASS,
										"aria-expanded": more,
										onClick: () => setMore((v) => !v),
										children: more ? "Replier" : "Autres gestes"
									}) }),
									closable && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
										"data-testid": "pilotage-close",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IgnoreSignalsButton, {
											ids: g.signals.map((s) => s.id),
											label: "Marquer comme traité",
											className: CLOSE_CLASS,
											done: true
										})
									}),
									closable && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
										"data-testid": "pilotage-snooze",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SnoozeLink, { ids: g.signals.map((s) => s.id) })
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `text-[13px] ${TONE_CLASS[g.tone]}`,
						children: g.chip
					}),
					g.kind === "link" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						className: PRIMARY_CLASS,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: g.link ?? "/admin",
							children: g.actionLabel
						})
					}) : g.kind === "write" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: PRIMARY_CLASS,
						onClick: () => g.ownerWrite ? onOwnerWrite(g) : g.write && onWrite(g, g.write, true),
						children: g.actionLabel
					}) : ownerAway ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: PRIMARY_CLASS,
						onClick: () => onWrite(g, g.secondaryWrite, false),
						children: g.actionLabel
					}) : g.kind === "broadcast" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: PRIMARY_CLASS,
						onClick: () => setBroadcast(true),
						children: g.actionLabel
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						className: PRIMARY_CLASS,
						"aria-expanded": open,
						"aria-controls": id,
						onClick: () => setOpen((o) => !o),
						children: open ? "Replier" : g.actionLabel
					})
				]
			}),
			(g.kind === "card" && open || g.moreActions && more) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				id,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LineDetail, {
					signals: g.signals,
					sitMap
				})
			}),
			g.kind === "more" && open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				id,
				className: "border-t border-border/70 bg-muted/20",
				children: (g.children ?? []).map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GestureRow, {
					g: c,
					sitMap,
					last: i === (g.children?.length ?? 0) - 1,
					onWrite,
					onOwnerWrite
				}, c.key))
			}),
			g.kind === "broadcast" && broadcast && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BroadcastSitDialog, {
				open: broadcast,
				onOpenChange: setBroadcast,
				signal: g.signals[0],
				onSent: () => {
					qc.invalidateQueries({ queryKey: ["admin_dashboard_snapshot"] });
				}
			})
		]
	});
};
/** Lot ADM23 : « Reporter » ferme la ligne et la rend muette 3 ou 7 jours. */
var SnoozeLink = ({ ids }) => {
	const qc = useQueryClient();
	const [busy, setBusy] = (0, import_react.useState)(false);
	const snooze = async (days) => {
		setBusy(true);
		const { error } = await supabase.rpc("admin_snooze_signals", {
			p_ids: ids,
			p_days: days
		});
		setBusy(false);
		if (error) {
			toast.error("Report impossible : la ligne reste dans la liste.");
			return;
		}
		toast.success(`Ligne reportée de ${days} jours.`);
		qc.invalidateQueries({ queryKey: ["admin_dashboard_snapshot"] });
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "inline-flex gap-x-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: CLOSE_CLASS,
			disabled: busy,
			onClick: () => void snooze(3),
			children: "Reporter 3 jours"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: CLOSE_CLASS,
			disabled: busy,
			onClick: () => void snooze(7),
			children: "7 jours"
		})]
	});
};
/** Lot ADM23 : « En attente de réponse », les lignes dont le geste est fait. */
var WaitingBlock = ({ waiting }) => {
	const { user } = useAuth();
	if (waiting.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
		className: "rounded-2xl border border-border bg-card",
		"data-testid": "pilotage-waiting",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
			className: "cursor-pointer px-4 py-3 text-sm font-semibold sm:px-5",
			children: [
				"En attente de réponse (",
				waiting.length,
				")"
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "border-t border-border/70",
			children: waiting.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "border-b border-border/70 px-4 py-3 last:border-b-0 sm:px-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[15px] text-foreground",
					children: waitingTitle(w)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-0.5 text-[13px] text-muted-foreground",
					children: waitingJournal(w, user?.id)
				})]
			}, `${w.signal_type}-${w.entity_id}`))
		})]
	});
};
var BUCKET_LABELS = {
	today: "Aujourd'hui",
	week: "Cette semaine"
};
var GestureGroup = ({ bucket, rows, sitMap, onWrite, onOwnerWrite }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "overflow-hidden rounded-2xl border border-border bg-card",
	"data-testid": "pilotage-group",
	"data-bucket": bucket,
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: `border-b border-border/70 px-4 py-3 text-xs font-semibold uppercase tracking-[0.08em] sm:px-5 ${bucket === "today" ? "bg-destructive/5 text-destructive" : "text-muted-foreground"}`,
		children: BUCKET_LABELS[bucket]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: rows.map((g, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GestureRow, {
		g,
		sitMap,
		last: i === rows.length - 1,
		onWrite,
		onOwnerWrite
	}, g.key)) })]
});
/** Question 1, suite de l'état du site : les signaux techniques, repliés. */
var TechnicalSignalsLine = () => {
	const { model, sitMap, loading, error } = usePilotage();
	const [open, setOpen] = (0, import_react.useState)(false);
	if (loading) return null;
	if (error || !model || model.unavailable.includes("signals")) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mt-2 rounded-xl border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-foreground",
		"data-testid": "pilotage-technique-error",
		children: "Signaux techniques : lecture impossible."
	});
	if (model.technique.length === 0) return null;
	const k = model.technique.length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-2 rounded-xl border border-border bg-card",
		"data-testid": "pilotage-technique",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center justify-between gap-2 px-4 py-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-foreground",
				children: [
					k,
					" ",
					k > 1 ? "signaux techniques ouverts" : "signal technique ouvert",
					" : ",
					technicalFamiliesText(model.technique),
					"."
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "ghost",
				size: "sm",
				"aria-expanded": open,
				onClick: () => setOpen((o) => !o),
				children: open ? "Replier" : "Voir"
			})]
		}), open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LineDetail, {
			signals: model.technique,
			sitMap
		})]
	});
};
/** Question 2 : ce qui vous attend, une ligne par personne ou par annonce (lot VE-1). */
var TodaySection = () => {
	const { flagEnabled, flagLoading, model, sitMap, loading, error } = usePilotage();
	const [writeTarget, setWriteTarget] = (0, import_react.useState)(null);
	const [ownerSignalIds, setOwnerSignalIds] = (0, import_react.useState)([]);
	const qc = useQueryClient();
	const built = (0, import_react.useMemo)(() => buildGestures(model), [model]);
	const lastSeen = useSitOwnersLastSeen((0, import_react.useMemo)(() => broadcastSitIds(built), [built]));
	if (flagLoading) return null;
	const gestures = applyOwnerAbsence(built, lastSeen.data);
	const membresWaiting = (model?.items ?? []).some((i) => i.family === "membres");
	const onWrite = (g, w, closes) => {
		setOwnerSignalIds([]);
		writeTargetOf(g, w, closes).then(setWriteTarget);
	};
	const onOwnerWrite = (g) => {
		setOwnerSignalIds(g.signals.map((s) => s.id));
		setWriteTarget(ownerWriteTargetOf(g));
	};
	const onSent = () => {
		if (ownerSignalIds.length === 0) return;
		closeAsOwnerWritten(ownerSignalIds).then((ok) => {
			if (!ok) toast.error("Message parti, la ligne reste dans la liste : marquez-la comme traitée.");
			qc.invalidateQueries({ queryKey: ["admin_dashboard_snapshot"] });
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-labelledby": "pilotage-today",
		className: "space-y-3.5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-baseline justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "pilotage-today",
					className: "font-heading text-2xl font-semibold",
					children: "Ce qui vous attend"
				}), model && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					"data-testid": "pilotage-count",
					children: workListCountText(gestures.length)
				})]
			}),
			model && !error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[15px] text-foreground",
				"data-testid": "pilotage-sentence",
				children: gesturesSentence(gestures)
			}),
			!flagEnabled && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-foreground",
				"data-testid": "signals-disabled",
				children: [
					"Les signaux sont désactivés : la file ne se remplit plus et les relances automatiques sont coupées.",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/admin/settings",
						className: "underline",
						children: "Réactiver dans Paramètres"
					}),
					"."
				]
			}),
			loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-16 rounded-2xl" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-16 rounded-2xl" })]
			}) : error || !model ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-destructive",
				"data-testid": "pilotage-error",
				children: "Lecture impossible : les files restent ouvertes dans le menu, sous Outils."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				model.unavailable.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-semibold text-destructive",
					"data-testid": "pilotage-unavailable",
					children: unavailableSentence(model.unavailable)
				}),
				["today", "week"].map((bucket) => {
					const rows = gestures.filter((g) => g.bucket === bucket);
					return rows.length === 0 ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GestureGroup, {
						bucket,
						rows,
						sitMap,
						onWrite,
						onOwnerWrite
					}, bucket);
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WaitingBlock, { waiting: model.waiting }),
				!membresWaiting && !model.unavailable.includes("queues") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					"data-testid": "waiting-members",
					children: "Tous les membres ont leur réponse."
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WriteToMemberDialog, {
				target: writeTarget,
				onClose: () => setWriteTarget(null),
				onSent
			})
		]
	});
};
/** Question 3 : Guardiens avance ? Quatre chiffres reliés à l'objectif. */
var ProgressSection = () => {
	const navigate = useNavigate$1();
	const kf = useKeyFigures();
	const flow = useListingFlow();
	const liq = useLiquiditySnapshot();
	const val = (loading, err, v) => err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "text-base text-destructive",
		children: UNAVAILABLE_LABEL
	}) : loading ? "…" : v;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-labelledby": "pilotage-progress",
		className: "space-y-3.5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			id: "pilotage-progress",
			className: "font-heading text-2xl font-semibold",
			children: "Guardiens avance ?"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-2 gap-3 lg:grid-cols-4",
			"data-testid": "overview-key-figures",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
					label: "Annonces publiées, 7 jours",
					value: val(flow.isLoading, flow.error, flow.data?.publishedLast7d),
					hint: flow.data ? `${flow.data.publishedPrev7d} la semaine d'avant` : void 0,
					onClick: () => navigate("/admin/listings?filter=recent")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
					label: "Candidatures sans réponse",
					value: val(liq.isLoading, liq.error, liq.data?.pending_applications),
					hint: liq.data && liq.data.pending_applications > 0 && liq.data.pending_oldest_days !== null ? `Plus ancienne : ${liq.data.pending_oldest_days} j` : void 0,
					onClick: () => navigate("/admin/listings?filter=awaiting_reply")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
					label: "Gardes confirmées à venir",
					value: val(kf.isLoading, kf.error, kf.data?.confirmedUpcoming),
					hint: kf.data ? `${kf.data.ongoingSits} en cours` : void 0,
					onClick: () => navigate("/admin/sits-management")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
					label: "Inscrits, 7 jours",
					value: val(kf.isLoading, kf.error, kf.data?.newThisWeek),
					hint: kf.data ? `${kf.data.newPrevWeek} la semaine d'avant` : void 0,
					onClick: () => navigate("/admin/users?new=7")
				})
			]
		})]
	});
};
var FAILED = /* @__PURE__ */ new Set(["failed", "bounced"]);
var WAITING = /* @__PURE__ */ new Set([
	"pending",
	"deferred",
	"queued"
]);
/** Comptes des relances automatiques (email_send_log), une fonction pure testée. */
function summarizeRelances(rows, closed24h, now = Date.now()) {
	const d1 = now - 864e5;
	const last24 = rows.filter((r) => new Date(r.created_at).getTime() >= d1);
	return {
		sent24h: last24.filter((r) => r.status === "sent" || r.status === "delivered").length,
		waiting24h: last24.filter((r) => WAITING.has(r.status)).length,
		failed24h: last24.filter((r) => FAILED.has(r.status)).length,
		failed7d: rows.filter((r) => FAILED.has(r.status)).length,
		closed24h
	};
}
function useAutomation() {
	return useQuery({
		queryKey: ["admin_overview_automation"],
		staleTime: 6e4,
		queryFn: async () => {
			const now = Date.now();
			const d7 = (/* @__PURE__ */ new Date(now - 6048e5)).toISOString();
			const d1 = (/* @__PURE__ */ new Date(now - 864e5)).toISOString();
			const [logs, closed] = await Promise.all([supabase.from("email_send_log").select("status, created_at").in("template_name", AUTO_RELANCE_TEMPLATES).gte("created_at", d7).limit(5e3), supabase.from("admin_signals").select("id", {
				count: "exact",
				head: true
			}).gte("resolved_at", d1).like("action_taken", "auto%")]);
			const failed = [logs, closed].find((r) => r.error);
			if (failed) {
				reportAdminReadError("Vue d'ensemble : relances automatiques", failed.error);
				throw failed.error;
			}
			return summarizeRelances(logs.data ?? [], closed.count ?? 0, now);
		}
	});
}
/**
* Le système s'en charge : ce qui avance seul, pour surveiller sans agir.
* Lot ADM14 : replié (une phrase), le détail des relances n'est lu qu'à
* l'ouverture ; la synthèse de la semaine ne s'affiche que le lundi (lot A V12).
*/
var SystemSection = ({ now = Date.now() } = {}) => {
	const { model } = usePilotage();
	const [open, setOpen] = (0, import_react.useState)(false);
	if (!model) return null;
	const headline = model.autoTotal > 0 ? `${model.autoTotal} ${model.autoTotal > 1 ? "situations suivies" : "situation suivie"} par les relances automatiques.` : "Relances automatiques : file vide.";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-labelledby": "pilotage-system",
		className: "space-y-2.5 rounded-2xl border border-primary/20 bg-primary/5 p-5 sm:p-6",
		"data-testid": "pilotage-systeme",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "pilotage-system",
						className: "text-base font-semibold text-primary",
						children: "Le site s'en charge, vous surveillez"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[15px] text-foreground",
						children: headline
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					size: "sm",
					className: "min-h-11",
					"aria-expanded": open,
					"aria-controls": "pilotage-system-detail",
					onClick: () => setOpen((o) => !o),
					children: open ? "Replier" : "Voir"
				})]
			}),
			open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SystemDetail, { model }),
			isMondayInParis(now) && model.hebdo.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "border-t border-primary/15 pt-3 text-sm text-muted-foreground",
				"data-testid": "pilotage-hebdo",
				children: [
					"Synthèse de la semaine : ",
					hebdoBreakdown(model.hebdo),
					"."
				]
			})
		]
	});
};
var SystemDetail = ({ model }) => {
	const auto = useAutomation();
	const a = auto.data;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		id: "pilotage-system-detail",
		className: "space-y-2.5",
		children: [
			model.autoTotal > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[15px] leading-relaxed text-foreground",
				children: `Dans le détail : ${autoBreakdown(model.auto)}. Elles remontent dans la liste si le départ approche ou si une relance échoue.`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-foreground/80",
				children: auto.error ? `Relances des dernières 24 heures : ${UNAVAILABLE_LABEL.toLowerCase()}.` : !a ? "Relances des dernières 24 heures : chargement…" : `Dernières 24 heures : ${a.sent24h} ${a.sent24h > 1 ? "relances parties" : "relance partie"}, ${a.waiting24h} en attente d'envoi, ${a.failed24h} en échec. ${a.closed24h} ${a.closed24h > 1 ? "situations closes" : "situation close"} d'elles-mêmes.`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/admin/emails",
				className: "inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-2",
				children: "Voir le détail des relances"
			})
		]
	});
};
var TrendsPanel = lazyWithRetry(() => import("./TrendsPanel-CUSBIfN-.mjs"), "TrendsPanel");
/** Contenu du bloc replié, lu seulement à l'ouverture (activité, IA, crons, tendances). */
var MoreContent = ({ focusCrons = false }) => {
	const cronsRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (!focusCrons) return;
		return followCronsCard(() => cronsRef.current);
	}, [focusCrons]);
	const keyFigures = useKeyFigures();
	const activity = useRecentActivity();
	const { analysis, loading, error, refreshing, refresh } = useActivityAnalysis();
	const merged = [...keyFigures.data?.recentSignups ?? [], ...activity.data ?? []].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).slice(0, 12);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RecentActivity, {
				activity: merged,
				loading: activity.isLoading,
				error: !!activity.error
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimateCard, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
				fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoadingState, { label: "Chargement des tendances…" }),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendsPanel, {})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-4",
				"data-testid": "overview-activation",
				id: "activation",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-semibold text-foreground border-b pb-2",
						children: "Activation"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileCompletionCohortsCard, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppInstallCard, {})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				ref: cronsRef,
				id: "taches-planifiees",
				className: "scroll-mt-20",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CronHealthCard, {})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActivityAnalysisCard, {
				analysis,
				loading,
				error,
				refreshing,
				onRefresh: refresh
			})
		]
	});
};
/**
* Vue d'ensemble admin. Lot ADM10 (22/10/2026, maquette Claude Design
* validée par Jérémie) : trois questions, dans l'ordre.
* 1. Le site fonctionne ?  (voyants, puis signaux techniques repliés)
* 2. Ce qui vous attend  (lot VE-1, 15/11/2026 : une ligne par personne ou
*    par annonce, aujourd'hui puis cette semaine ; le bouton fait le geste)
* 3. Guardiens avance ?  (quatre chiffres reliés à l'objectif)
* Puis « Le système s'en charge » (relances automatiques, synthèse du lundi)
* et, replié, activité récente, animation, tendances, tâches planifiées, IA.
*/
/** Lot ADM12 : le voyant « Tâches planifiées » mène ici, bloc replié ouvert sur la carte des tâches. */
var OVERVIEW_CRONS_PARAM = "taches";
var AdminOverview = () => {
	const { model: workList, loading: workListLoading, error: workListError } = useWorkList();
	const listFirst = isListFirstOnPhone(workList?.health ?? null, workListLoading, workListError);
	const [searchParams] = useSearchParams();
	const focusCrons = searchParams.get("plus") === OVERVIEW_CRONS_PARAM;
	const [moreOpened, setMoreOpened] = (0, import_react.useState)(focusCrons);
	(0, import_react.useEffect)(() => {
		if (focusCrons) setMoreOpened(true);
	}, [focusCrons]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-[1080px] flex flex-col gap-6 md:gap-10",
		"data-list-first": listFirst ? "true" : "false",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
				title: "Vue d'ensemble",
				description: "Le site fonctionne, ce qui attend votre main, puis ce qui avance."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"data-block": "site",
				"aria-labelledby": "pilotage-site",
				className: `space-y-2 ${listFirst ? "order-1 md:order-none" : ""}`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "pilotage-site",
						className: "text-[13px] font-semibold text-muted-foreground",
						children: "Le site fonctionne ?"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteHealthStrip, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TechnicalSignalsLine, {})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				"data-block": "a-faire",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TodaySection, {})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				"data-block": "avance",
				className: listFirst ? "order-2 md:order-none" : "",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProgressSection, {})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				"data-block": "systeme",
				className: listFirst ? "order-2 md:order-none" : "",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SystemSection, {})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				"data-block": "plus",
				className: listFirst ? "order-2 md:order-none" : "",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CollapsibleSection, {
					title: "Pour aller plus loin : activité récente, animation, tendances, tâches planifiées, analyse IA",
					testId: "overview-more",
					defaultOpen: focusCrons,
					onOpenChange: (o) => o && setMoreOpened(true),
					children: moreOpened && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoreContent, { focusCrons })
				}, focusCrons ? "plus-ouvert" : "plus")
			})
		]
	});
};
//#endregion
export { OVERVIEW_CRONS_PARAM, AdminOverview as default };
