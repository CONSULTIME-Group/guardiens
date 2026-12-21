import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as ChevronLeft } from "../_libs/lucide-react33.mjs";
import { t as ChevronRight } from "../_libs/lucide-react34.mjs";
import { t as CirclePlay } from "../_libs/lucide-react39.mjs";
import { t as CircleQuestionMark } from "../_libs/lucide-react40.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as Skeleton } from "./skeleton-DiZLvPFt.mjs";
import { n as reportAdminReadError, t as UNAVAILABLE_LABEL } from "./readError-XAr8jo_E.mjs";
import { S as displayText, T as profileFieldLabel, g as adminLabel } from "./labels-C8lv1-8x.mjs";
import { t as fetchAllRows } from "./fetchAllRows-DXLshja5.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-C6V9g5Np.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-Bj_w_qst.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { A as Tooltip, M as Legend, d as Bar, k as ResponsiveContainer } from "../_libs/recharts~AdminTraffic-BQljQp_F~AdminAnalytics-C2kIDWw6~TrendsPanel-CUSBIfN-~AdminNurt~fx2of9uq+[...].mjs";
import { i as CartesianGrid, n as YAxis, r as XAxis, t as BarChart } from "../_libs/recharts2.mjs";
import { n as Line, t as LineChart } from "../_libs/recharts3.mjs";
import { n as openRatePct, t as formatOpenRate } from "./openRate-BA571dUz.mjs";
import { n as PopoverContent, r as PopoverTrigger, t as Popover } from "./popover-Bj1dH3EN.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminNurturing-Dvr2qu_R.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Écarts voulus : jamais comptés en échec. */
var VOLUNTARY_SKIP_REASONS = /* @__PURE__ */ new Set([
	"frequency_capped",
	"skip_condition_met",
	"skipped_unsubscribed_category",
	"skipped_email_suppressed",
	"skipped_account_suspended",
	"skipped_ttl_exceeded",
	"user_unsubscribed",
	"already_sent_other_path",
	"owner_never_published"
]);
function nurturingOutcome(l) {
	if (l.sent) return "sent";
	if (l.reason === "exit_condition_met") return "exited";
	if (l.reason && (VOLUNTARY_SKIP_REASONS.has(l.reason) || l.reason.startsWith("skipped_"))) return "skipped";
	return "failed";
}
function isNurturingFailure(l) {
	return nurturingOutcome(l) === "failed";
}
/** Libellés français des motifs (affichés à la place de l'identifiant). */
var NURTURING_REASON_LABELS = {
	exit_condition_met: "Objectif atteint (sortie normale)",
	frequency_capped: "Reporté par le plafond de fréquence",
	skip_condition_met: "Étape sautée (condition remplie)",
	skipped_unsubscribed_category: "Catégorie désactivée par le membre",
	skipped_email_suppressed: "Adresse bloquée",
	skipped_account_suspended: "Compte suspendu",
	skipped_ttl_exceeded: "Envoi trop tardif, annulé",
	eval_error: "Erreur d'évaluation",
	no_email: "Pas d'adresse email",
	send_failed_400: "Erreur 400 à l'envoi",
	send_failed_500: "Erreur 500 à l'envoi",
	send_failed: "Échec d'envoi",
	template_not_found: "Modèle introuvable",
	user_unsubscribed: "Désinscrit",
	user_not_found: "Utilisateur introuvable",
	already_sent_other_path: "Déjà envoyé par une autre voie",
	owner_never_published: "Propriétaire sans annonce publiée",
	unknown: "Raison inconnue"
};
function nurturingReasonLabel(reason) {
	if (!reason) return NURTURING_REASON_LABELS.unknown;
	if (NURTURING_REASON_LABELS[reason]) return NURTURING_REASON_LABELS[reason];
	if (reason.startsWith("send_transient_failure")) return "Échec passager à l'envoi";
	if (reason.startsWith("send_failed")) return "Échec d'envoi";
	if (reason.startsWith("skipped_")) return "Étape sautée";
	return "Autre motif";
}
/** Sortie par objectif : motif « step_{n}_{type} » écrit par evaluate-journeys. */
function isGoalExit(j) {
	return j.status === "exited" && typeof j.exit_reason === "string" && /^step_\d+_/.test(j.exit_reason);
}
/**
* Pour chaque parcours sorti par objectif, l'email crédité est le dernier
* email parti avant la sortie. Rend l'ensemble des identifiants de ligne
* d'envoi crédités.
*/
function creditGoalExits(sent, journeys) {
	const goal = /* @__PURE__ */ new Map();
	for (const j of journeys) {
		if (!isGoalExit(j) || !j.completed_at) continue;
		goal.set(j.id, new Date(j.completed_at).getTime());
	}
	const best = /* @__PURE__ */ new Map();
	for (const s of sent) {
		if (!s.sent) continue;
		const exitAt = goal.get(s.journey_id);
		if (exitAt === void 0) continue;
		const at = new Date(s.created_at).getTime();
		if (at >= exitAt) continue;
		const cur = best.get(s.journey_id);
		if (!cur || at > cur.at) best.set(s.journey_id, {
			id: s.id,
			at
		});
	}
	return new Set(Array.from(best.values()).map((b) => b.id));
}
/** Un email a créé de l'action : clic, ou objectif atteint après lui. */
function actedOnSend(s, clickedMessageIds, credited) {
	if (!s.sent) return false;
	if (s.message_id && clickedMessageIds.has(s.message_id)) return true;
	return credited.has(s.id);
}
/** Lignes non parties, une seule par (parcours, étape, motif). */
function distinctNotSent(rows) {
	const seen = /* @__PURE__ */ new Set();
	const out = [];
	for (const r of rows) {
		if (r.sent) continue;
		const k = `${r.journey_id}::${r.step_order}::${r.reason ?? ""}`;
		if (seen.has(k)) continue;
		seen.add(k);
		out.push(r);
	}
	return out;
}
function pct(n, d) {
	return d > 0 ? Math.round(n / d * 1e3) / 10 : 0;
}
var STATUS_TONE = {
	active: "default",
	exited: "secondary",
	dropped: "outline",
	failed: "destructive"
};
var STATUS_LABEL = {
	active: "En cours",
	exited: "Sorti (objectif)",
	dropped: "Abandonné",
	failed: "Échec"
};
var PAGE_SIZE = 25;
var SequenceRecipientsDialog = ({ open, onOpenChange, sequenceKey, sequenceLabel, sinceIso }) => {
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [journeys, setJourneys] = (0, import_react.useState)([]);
	const [stepLogs, setStepLogs] = (0, import_react.useState)([]);
	const [events, setEvents] = (0, import_react.useState)([]);
	const [page, setPage] = (0, import_react.useState)(0);
	const [totalCount, setTotalCount] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		if (open) setPage(0);
	}, [
		open,
		sequenceKey,
		sinceIso
	]);
	(0, import_react.useEffect)(() => {
		if (!open) return;
		let cancelled = false;
		(async () => {
			setLoading(true);
			const from = page * PAGE_SIZE;
			const to = from + PAGE_SIZE - 1;
			const jr = await supabase.from("user_journeys").select("id, user_id, status, current_step, exit_reason, started_at, completed_at", { count: "exact" }).eq("sequence_key", sequenceKey).gte("started_at", sinceIso).order("started_at", { ascending: false }).range(from, to);
			const journeyRowsRaw = jr.data ?? [];
			const count = jr.count ?? 0;
			const userIds = Array.from(new Set(journeyRowsRaw.map((j) => j.user_id)));
			let profilesByUser = /* @__PURE__ */ new Map();
			if (userIds.length > 0) {
				const pr = await supabase.from("profiles").select("id, first_name, last_name, email").in("id", userIds);
				for (const p of pr.data ?? []) profilesByUser.set(p.id, {
					first_name: p.first_name,
					last_name: p.last_name,
					email: p.email
				});
			}
			const journeyRows = journeyRowsRaw.map((j) => ({
				...j,
				profiles: profilesByUser.get(j.user_id) ?? null
			}));
			const journeyIds = journeyRows.map((j) => j.id);
			let logsRows = [];
			let evRows = [];
			if (journeyIds.length > 0) {
				logsRows = (await supabase.from("journey_step_log").select("journey_id, step_order, template_name, sent, reason, message_id, created_at").in("journey_id", journeyIds).order("created_at", { ascending: true })).data ?? [];
				const mids = Array.from(new Set(logsRows.map((l) => l.message_id).filter(Boolean)));
				if (mids.length > 0) evRows = (await supabase.from("email_engagement_events").select("message_id, event_type").in("message_id", mids)).data ?? [];
			}
			if (!cancelled) {
				setJourneys(journeyRows);
				setStepLogs(logsRows);
				setEvents(evRows);
				setTotalCount(count);
				setLoading(false);
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [
		open,
		sequenceKey,
		sinceIso,
		page
	]);
	const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
	const eventsByMid = /* @__PURE__ */ new Map();
	for (const e of events) {
		const r = eventsByMid.get(e.message_id) ?? {
			open: false,
			click: false
		};
		if (e.event_type === "open") r.open = true;
		if (e.event_type === "click") r.click = true;
		eventsByMid.set(e.message_id, r);
	}
	const logsByJourney = /* @__PURE__ */ new Map();
	for (const l of stepLogs) {
		const arr = logsByJourney.get(l.journey_id) ?? [];
		arr.push(l);
		logsByJourney.set(l.journey_id, arr);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-5xl max-h-[85vh] overflow-y-auto",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: [sequenceLabel, ", destinataires"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Liste des utilisateurs entrés dans le parcours sur la période, avec leur progression et engagement." })] }),
				loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-2",
					children: Array.from({ length: 6 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-12 w-full" }, i))
				}) : journeys.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground py-8 text-center",
					children: "Aucun destinataire sur la période sélectionnée."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Utilisateur" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Statut" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Étape" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Timeline (envoyé / ouvert / cliqué)" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Démarrage" })
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: journeys.map((j) => {
					const name = [j.profiles?.first_name, j.profiles?.last_name].filter(Boolean).join(" ") || j.profiles?.email || "·";
					const logs = logsByJourney.get(j.id) ?? [];
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: `/gardiens/${j.user_id}`,
							className: "text-foreground hover:underline",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium",
								children: name
							})
						}), j.profiles?.email && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-muted-foreground",
							children: j.profiles.email
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: STATUS_TONE[j.status] ?? "outline",
							children: STATUS_LABEL[j.status] ?? adminLabel(j.status)
						}), j.exit_reason && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-muted-foreground mt-1",
							children: nurturingReasonLabel(j.exit_reason)
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "text-sm text-muted-foreground",
							children: j.current_step ?? "·"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-1.5",
							children: [logs.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted-foreground",
								children: "aucun envoi"
							}), logs.map((l, idx) => {
								const ev = l.message_id ? eventsByMid.get(l.message_id) : void 0;
								const open = !!ev?.open;
								const click = !!ev?.click;
								const tone = !l.sent ? "bg-muted text-muted-foreground" : click ? "bg-success/15 text-success border border-success/30" : open ? "bg-primary/10 text-primary border border-primary/25" : "bg-muted/50 text-foreground border border-border";
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: `inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-mono ${tone}`,
									title: `Étape ${l.step_order} · ${l.template_name} · ${l.sent ? "envoyé" : `écarté : ${nurturingReasonLabel(l.reason).toLowerCase()}`}${open ? " · ouvert" : ""}${click ? " · cliqué" : ""}`,
									children: [l.step_order, l.sent && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										"·",
										open ? "O" : "·",
										click ? "C" : ""
									] })]
								}, idx);
							})]
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "text-xs text-muted-foreground whitespace-nowrap",
							children: format(new Date(j.started_at), "dd/MM HH:mm", { locale: fr })
						})
					] }, j.id);
				}) })] }),
				!loading && totalCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between pt-3 border-t mt-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground",
						children: [
							page * PAGE_SIZE + 1,
							" à ",
							Math.min((page + 1) * PAGE_SIZE, totalCount),
							" sur ",
							totalCount
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "outline",
								size: "sm",
								onClick: () => setPage((p) => Math.max(0, p - 1)),
								disabled: page === 0,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "h-4 w-4" }), "Précédent"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs text-muted-foreground",
								children: [
									"Page ",
									page + 1,
									" / ",
									totalPages
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "outline",
								size: "sm",
								onClick: () => setPage((p) => Math.min(totalPages - 1, p + 1)),
								disabled: page >= totalPages - 1,
								children: ["Suivant", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-4 w-4" })]
							})
						]
					})]
				})
			]
		})
	});
};
/**
* Carte admin : suivi de la complétude des critères durs d'affinité, côté
* gardiens et propriétaires. Alimentée par la RPC
* public.get_affinity_completeness_stats (accès admin uniquement).
*
* Objectif : suivre la progression après la campagne complete-affinity.
*/
var AffinityCompletenessCard = () => {
	const [stats, setStats] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [error, setError] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		(async () => {
			const { data, error } = await supabase.rpc("get_affinity_completeness_stats");
			if (cancelled) return;
			if (error) {
				setError(error.message);
				setLoading(false);
				return;
			}
			setStats(data);
			setLoading(false);
		})();
		return () => {
			cancelled = true;
		};
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
		className: "text-base",
		children: "Complétude des critères d'affinité"
	}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-24 w-full" }) : error ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "text-sm text-muted-foreground",
		children: [
			"Impossible de charger les statistiques (",
			error,
			")."
		]
	}) : stats ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid grid-cols-1 md:grid-cols-2 gap-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
			label: "Gardiens avec critères durs remplis",
			pct: stats.sitter_pct,
			ready: stats.sitter_ready,
			total: stats.sitter_total,
			hint: `${profileFieldLabel("animal_types")} et ${profileFieldLabel("work_during_sit").toLocaleLowerCase("fr-FR")}`
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
			label: "Propriétaires avec présence attendue",
			pct: stats.owner_pct,
			ready: stats.owner_ready,
			total: stats.owner_total,
			hint: profileFieldLabel("presence_expected")
		})]
	}) : null })] });
};
var Metric = ({ label, pct, ready, total, hint }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "rounded-xl border border-border bg-card p-4",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground",
			children: label
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text-2xl font-semibold mt-1 tabular-nums",
			children: [pct.toFixed(1), "%"]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text-xs text-muted-foreground mt-1 tabular-nums",
			children: [
				ready.toLocaleString("fr-FR"),
				" sur ",
				total.toLocaleString("fr-FR")
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[11px] text-muted-foreground mt-1 italic",
			children: hint
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-3 h-2 bg-muted rounded-full overflow-hidden",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-full bg-primary transition-all",
				style: { width: `${Math.min(100, Math.max(0, pct))}%` }
			})
		})
	]
});
var RANGE_HOURS = {
	"24h": 24,
	"7d": 168,
	"30d": 720
};
var SEQUENCE_LABELS = {
	"onboarding-owner": "Onboarding Propriétaire",
	"onboarding-sitter": "Onboarding Gardien",
	"reactivation-d30": "Réactivation des inactifs (J+30 et J+60)",
	"sitter-encourage-candidature": "Gardiens sans candidature (J+14)",
	"complete-affinity-owner": "Affinité à compléter, propriétaires",
	"complete-affinity-sitter": "Affinité à compléter, gardiens",
	"referral-boost-monthly": "Parrainage, rappel mensuel",
	"discover-mutual-aid": "Découverte de l'entraide",
	"entraide-sorties": "Entraide et sorties",
	"owner-no-sit-relance": "Propriétaires sans annonce",
	"helper-to-guard": "De l'entraide à la garde"
};
var TEMPLATE_LABELS = {
	"onboarding-j1": "Bienvenue (J+1)",
	"conseils-publication-annonce": "Conseils pour publier l'annonce",
	"conseils-annonce-personnalises": "Conseils personnalisés sur l'annonce",
	"relance-profil-incomplet": "Relance profil incomplet",
	"availability-nudge": "Rappel disponibilités",
	"reactivation-d30": "Réactivation après inactivité (J+30)",
	"reactivation-d60": "Réactivation, une question des fondateurs (J+60)",
	"discover-entraide": "Entraide et sorties : un coup de main près de chez vous",
	"discover-sorties": "Entraide et sorties : une sortie près de chez vous",
	"sitter-encourage-candidature": "Encouragement à candidater",
	"owner-no-sit-j3": "Propriétaire sans annonce (J+3)",
	"owner-no-sit-j10": "Propriétaire sans annonce (J+10, retiré le 08/11/2026)",
	"owner-no-sit-j21": "Propriétaire sans annonce (J+21)",
	"helper-to-guard": "De l'entraide à la garde",
	"discover-mutual-aid-0": "Découverte de l'entraide, premier email",
	"discover-mutual-aid-1": "Découverte de l'entraide, deuxième email",
	"discover-mutual-aid-2": "Découverte de l'entraide, troisième email",
	"affinity-completion-owner": "Affinité à compléter, propriétaire",
	"affinity-completion-sitter": "Affinité à compléter, gardien",
	"referral-boost-monthly": "Parrainage, rappel mensuel"
};
var AUDIENCE_LABELS = {
	owner: "Propriétaires",
	sitter: "Gardiens",
	all: "Tous"
};
var RULE_TYPE_LABELS = {
	signup: "À l'inscription",
	inactivity: "Inactivité prolongée",
	sitter_no_application: "Gardien sans candidature",
	owner_no_sit: "Propriétaire sans annonce"
};
var formatDelay = (hours) => {
	if (hours === 0) return "immédiat";
	if (hours < 24) return `${hours} h`;
	return `J+${Math.round(hours / 24)}`;
};
var labelSequence = (key) => SEQUENCE_LABELS[key] ?? adminLabel(key);
var labelTemplate = (key) => TEMPLATE_LABELS[key] ?? adminLabel(key);
var labelReason = (key) => nurturingReasonLabel(key);
var StatCard = ({ label, value, hint, tone }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs uppercase tracking-wider text-muted-foreground",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: `mt-1 text-3xl font-heading font-bold ${tone === "err" ? "text-destructive" : tone === "warn" ? "text-warning" : tone === "ok" ? "text-success" : "text-foreground"}`,
				children: value
			}),
			hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs text-muted-foreground",
				children: hint
			})
		]
	}) });
};
var AdminNurturing = () => {
	const [range, setRange] = (0, import_react.useState)("7d");
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [triggering, setTriggering] = (0, import_react.useState)(false);
	const [previewing, setPreviewing] = (0, import_react.useState)(false);
	const [preview, setPreview] = (0, import_react.useState)(null);
	const [logs, setLogs] = (0, import_react.useState)([]);
	const [journeys, setJourneys] = (0, import_react.useState)([]);
	const [queue, setQueue] = (0, import_react.useState)([]);
	const [engagement, setEngagement] = (0, import_react.useState)([]);
	const [logsTruncated, setLogsTruncated] = (0, import_react.useState)(false);
	const [nurturingTemplates, setNurturingTemplates] = (0, import_react.useState)([]);
	const [lastRunAt, setLastRunAt] = (0, import_react.useState)(null);
	const [lastRunSent, setLastRunSent] = (0, import_react.useState)(false);
	const [sequences, setSequences] = (0, import_react.useState)([]);
	const [sequenceSteps, setSequenceSteps] = (0, import_react.useState)([]);
	const [engagementError, setEngagementError] = (0, import_react.useState)(false);
	const [delivered, setDelivered] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const [recipientsDialog, setRecipientsDialog] = (0, import_react.useState)(null);
	const [activeBySeq, setActiveBySeq] = (0, import_react.useState)(null);
	const [journeyOutcomes, setJourneyOutcomes] = (0, import_react.useState)([]);
	const [emailPreview, setEmailPreview] = (0, import_react.useState)(null);
	const sinceIso = (0, import_react.useMemo)(() => (/* @__PURE__ */ new Date(Date.now() - RANGE_HOURS[range] * 36e5)).toISOString(), [range]);
	const fetchData = async () => {
		setLoading(true);
		const since = (/* @__PURE__ */ new Date(Date.now() - RANGE_HOURS[range] * 36e5)).toISOString();
		const tplRes = await supabase.from("nurturing_steps").select("template_name");
		const templates = Array.from(new Set((tplRes.data ?? []).map((r) => r.template_name).filter(Boolean)));
		setNurturingTemplates(templates);
		const wrap = async (p) => {
			try {
				const r = await p;
				return {
					data: r.rows,
					truncated: r.truncated,
					error: null
				};
			} catch (e) {
				return {
					data: [],
					truncated: false,
					error: e
				};
			}
		};
		const [logsRes, journeysRes, queueRes] = await Promise.all([
			wrap(fetchAllRows((from, to) => supabase.from("journey_step_log").select("id, journey_id, step_order, template_name, sent, reason, error_detail, created_at, message_id, user_journeys!inner(sequence_key)").gte("created_at", since).order("created_at", { ascending: false }).order("id", { ascending: true }).range(from, to))),
			wrap(fetchAllRows((from, to) => supabase.from("user_journeys").select("id, status, sequence_key, exit_reason, started_at").gte("started_at", since).order("started_at", { ascending: false }).order("id", { ascending: true }).range(from, to))),
			templates.length > 0 ? wrap(fetchAllRows((from, to) => supabase.from("email_send_log").select("id, message_id, status, created_at, metadata").gte("created_at", since).in("template_name", templates).order("created_at", { ascending: false }).order("id", { ascending: true }).range(from, to))) : Promise.resolve({
				data: [],
				truncated: false,
				error: null
			})
		]);
		setLogsTruncated(logsRes.truncated || journeysRes.truncated || queueRes.truncated);
		if (!logsRes.error) setLogs(logsRes.data ?? []);
		if (!journeysRes.error) setJourneys(journeysRes.data ?? []);
		if (!queueRes.error) {
			const rows = queueRes.data ?? [];
			const latest = /* @__PURE__ */ new Map();
			for (const r of rows) {
				const key = r.message_id ?? `${r.status}-${r.created_at}-${Math.random()}`;
				if (!latest.has(key)) latest.set(key, {
					status: r.status,
					metadata: r.metadata
				});
			}
			setQueue(Array.from(latest.values()));
		}
		const messageIds = Array.from(new Set((logsRes.data ?? []).map((l) => l.message_id).filter(Boolean)));
		if (messageIds.length > 0) {
			const chunks = [];
			for (let i = 0; i < messageIds.length; i += 150) chunks.push(messageIds.slice(i, i + 150));
			const all = [];
			const deliveredIds = /* @__PURE__ */ new Set();
			let failed = false;
			for (const c of chunks) {
				const [r, d] = await Promise.all([supabase.from("email_engagement_events").select("message_id, event_type, target_url").in("message_id", c), supabase.from("email_send_log").select("message_id").in("message_id", c).not("delivered_at", "is", null)]);
				if (r.error || d.error) {
					failed = true;
					reportAdminReadError("Nurturing : engagement", r.error ?? d.error);
					break;
				}
				all.push(...r.data ?? []);
				for (const x of d.data ?? []) deliveredIds.add(x.message_id);
			}
			setEngagementError(failed);
			setEngagement(failed ? [] : all);
			setDelivered(deliveredIds);
		} else {
			setEngagementError(false);
			setEngagement([]);
			setDelivered(/* @__PURE__ */ new Set());
		}
		try {
			const rows = await fetchAllRows((from, to) => supabase.from("user_journeys").select("id, sequence_key").eq("status", "active").order("id", { ascending: true }).range(from, to));
			const m = /* @__PURE__ */ new Map();
			for (const r of rows.rows) m.set(r.sequence_key, (m.get(r.sequence_key) ?? 0) + 1);
			setActiveBySeq(m);
		} catch (e) {
			reportAdminReadError("Nurturing : parcours actifs", e);
			setActiveBySeq(null);
		}
		{
			const sentJourneyIds = Array.from(new Set((logsRes.data ?? []).filter((l) => l.sent).map((l) => l.journey_id)));
			const outcomes = [];
			let outcomesFailed = false;
			for (let i = 0; i < sentJourneyIds.length; i += 150) {
				const { data, error } = await supabase.from("user_journeys").select("id, status, exit_reason, completed_at").in("id", sentJourneyIds.slice(i, i + 150));
				if (error) {
					outcomesFailed = true;
					reportAdminReadError("Nurturing : issue des parcours", error);
					break;
				}
				outcomes.push(...data ?? []);
			}
			setJourneyOutcomes(outcomesFailed ? [] : outcomes);
			if (outcomesFailed) setEngagementError(true);
		}
		const cronRun = await supabase.from("cron_run_log").select("started_at, finished_at, status").eq("edge_name", "evaluate-journeys").order("started_at", { ascending: false }).limit(1).maybeSingle();
		if (!cronRun.error && cronRun.data) {
			setLastRunAt(cronRun.data.finished_at ?? cronRun.data.started_at);
			setLastRunSent(cronRun.data.status === "success" || cronRun.data.status === "partial");
		} else {
			const lastRunRes = await supabase.from("journey_step_log").select("created_at, sent").order("created_at", { ascending: false }).limit(1).maybeSingle();
			if (!lastRunRes.error && lastRunRes.data) {
				setLastRunAt(lastRunRes.data.created_at);
				setLastRunSent(lastRunRes.data.sent);
			} else {
				setLastRunAt(null);
				setLastRunSent(false);
			}
		}
		const [seqRes, stepsRes] = await Promise.all([supabase.from("nurturing_sequences").select("key, audience, description, active, anchor_field, enrollment_rule").order("key"), supabase.from("nurturing_steps").select("step_order, template_name, delay_hours, exit_condition, nurturing_sequences!inner(key)").order("step_order")]);
		if (!seqRes.error) setSequences(seqRes.data ?? []);
		if (!stepsRes.error) {
			const rows = stepsRes.data ?? [];
			setSequenceSteps(rows.map((r) => ({
				sequence_key: r.nurturing_sequences.key,
				step_order: r.step_order,
				template_name: r.template_name,
				delay_hours: r.delay_hours,
				exit_condition: r.exit_condition
			})));
		}
		setLoading(false);
	};
	const openEmailPreview = async (template) => {
		setEmailPreview({
			template,
			html: "",
			subject: "",
			loading: true
		});
		const { data, error } = await supabase.functions.invoke("admin-preview-email", { body: { templateName: template } });
		if (error || !data?.html) {
			setEmailPreview({
				template,
				html: "<p style='padding:20px;color:#999;'>Aperçu impossible pour ce gabarit.</p>",
				subject: "",
				loading: false
			});
			return;
		}
		setEmailPreview({
			template,
			html: data.html,
			subject: data.subject ?? "",
			loading: false
		});
	};
	const runPreview = async () => {
		setPreviewing(true);
		try {
			const { data, error } = await supabase.functions.invoke("evaluate-journeys", { body: {
				manual: true,
				dryRun: true
			} });
			if (error) throw error;
			const stats = data?.stats;
			setPreview({
				sent: stats?.sent ?? 0,
				enrolled: stats?.enrolled ?? 0,
				exited: stats?.exited ?? 0,
				skipped: stats?.skipped ?? 0,
				bySequence: stats?.bySequence
			});
		} catch (e) {
			toast.error("Échec de l'aperçu", { description: e instanceof Error ? e.message : String(e) });
		} finally {
			setPreviewing(false);
		}
	};
	const confirmEvaluate = async () => {
		setTriggering(true);
		try {
			const { data, error } = await supabase.functions.invoke("evaluate-journeys", { body: { manual: true } });
			if (error) throw error;
			const stats = data?.stats;
			if (stats) toast.success(`Envoyés ${stats.sent ?? 0} · sautés ${stats.skipped ?? 0} · sortis ${stats.exited ?? 0} · enrôlés ${stats.enrolled ?? 0}${stats.capped ? " (plafond atteint)" : ""}`);
			else toast.success("Évaluation terminée");
			setPreview(null);
			await fetchData();
		} catch (e) {
			toast.error("Échec du déclenchement", { description: e instanceof Error ? e.message : String(e) });
		} finally {
			setTriggering(false);
		}
	};
	(0, import_react.useEffect)(() => {
		fetchData();
	}, [range]);
	const stats = (0, import_react.useMemo)(() => {
		const notSent = distinctNotSent(logs);
		const sent = logs.filter((l) => l.sent).length;
		const total = sent + notSent.length;
		const exited = notSent.filter((l) => l.reason === "exit_condition_met").length;
		const failed = notSent.filter((l) => isNurturingFailure(l)).length;
		const skipped = notSent.filter((l) => nurturingOutcome(l) === "skipped").length;
		const sendable = sent + failed;
		return {
			total,
			sent,
			failed,
			exited,
			skipped,
			successRate: sendable > 0 ? Math.round(sent / sendable * 1e3) / 10 : 0,
			failureRate: sendable > 0 ? Math.round(failed / sendable * 1e3) / 10 : 0,
			sendable
		};
	}, [logs]);
	const queueStats = (0, import_react.useMemo)(() => {
		return {
			total: queue.length,
			sent: queue.filter((q) => q.status === "sent").length,
			pending: queue.filter((q) => q.status === "pending").length,
			failed: queue.filter((q) => [
				"failed",
				"dlq",
				"bounced"
			].includes(q.status)).length,
			suppressed: queue.filter((q) => q.status === "suppressed").length
		};
	}, [queue]);
	const reasonBreakdown = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const l of distinctNotSent(logs)) {
			const key = l.reason ?? "unknown";
			map.set(key, (map.get(key) ?? 0) + 1);
		}
		return Array.from(map.entries()).map(([reason, count]) => ({
			reason,
			count
		})).sort((a, b) => b.count - a.count);
	}, [logs]);
	const bySequence = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const l of logs) {
			const key = l.user_journeys?.sequence_key ?? "unknown";
			const r = map.get(key) ?? {
				sequence: labelSequence(key),
				sent: 0,
				failed: 0,
				exited: 0
			};
			if (l.sent) r.sent++;
			else if (l.reason === "exit_condition_met") r.exited++;
			else if (isNurturingFailure(l)) r.failed++;
			map.set(key, r);
		}
		return Array.from(map.values()).sort((a, b) => b.sent + b.failed - (a.sent + a.failed));
	}, [logs]);
	const byStep = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const l of logs) {
			const key = `${l.template_name} · step ${l.step_order}`;
			const display = `${labelTemplate(l.template_name)} (étape ${l.step_order})`;
			const r = map.get(key) ?? {
				template: display,
				sent: 0,
				failed: 0,
				exited: 0
			};
			if (l.sent) r.sent++;
			else if (l.reason === "exit_condition_met") r.exited++;
			else if (isNurturingFailure(l)) r.failed++;
			map.set(key, r);
		}
		return Array.from(map.values()).sort((a, b) => b.failed - a.failed || b.sent - a.sent);
	}, [logs]);
	const timeSeries = (0, import_react.useMemo)(() => {
		const days = range === "24h" ? 1 : range === "7d" ? 7 : 30;
		const buckets = /* @__PURE__ */ new Map();
		for (let i = days - 1; i >= 0; i--) {
			const d = /* @__PURE__ */ new Date(Date.now() - i * 864e5);
			const key = format(d, "yyyy-MM-dd");
			buckets.set(key, {
				date: key,
				sent: 0,
				failed: 0,
				exited: 0
			});
		}
		for (const l of logs) {
			const key = format(new Date(l.created_at), "yyyy-MM-dd");
			const b = buckets.get(key);
			if (!b) continue;
			if (l.sent) b.sent++;
			else if (l.reason === "exit_condition_met") b.exited++;
			else if (isNurturingFailure(l)) b.failed++;
		}
		return Array.from(buckets.values()).map((b) => ({
			...b,
			label: format(new Date(b.date), days <= 7 ? "EEE dd" : "dd/MM", { locale: fr })
		}));
	}, [logs, range]);
	const journeyStats = (0, import_react.useMemo)(() => {
		return {
			total: journeys.length,
			active: activeBySeq ? Array.from(activeBySeq.values()).reduce((a, b) => a + b, 0) : null,
			exited: new Set(logs.filter((l) => !l.sent && l.reason === "exit_condition_met").map((l) => l.journey_id)).size
		};
	}, [
		journeys,
		activeBySeq,
		logs
	]);
	const cronHealth = (0, import_react.useMemo)(() => {
		if (!lastRunAt) return {
			label: "Jamais exécuté",
			tone: "err",
			ageMin: null
		};
		const ageMin = Math.round((Date.now() - new Date(lastRunAt).getTime()) / 6e4);
		let tone = "ok";
		if (ageMin > 1440) tone = "err";
		else if (ageMin > 60) tone = "warn";
		return {
			label: ageMin < 60 ? `il y a ${ageMin} min` : `il y a ${Math.round(ageMin / 60)} h`,
			tone,
			ageMin
		};
	}, [lastRunAt]);
	const failureBurst = (0, import_react.useMemo)(() => {
		const failures = logs.filter((l) => isNurturingFailure(l));
		if (failures.length === 0) return null;
		const days = new Set(failures.map((f) => f.created_at.slice(0, 10)));
		if (days.size > 1) return null;
		const onlyDay = Array.from(days)[0];
		const ageDays = Math.floor((Date.now() - new Date(onlyDay).getTime()) / 864e5);
		if (ageDays < 1) return null;
		const lastRunOk = !!lastRunAt && Date.now() - new Date(lastRunAt).getTime() < 216e5 && lastRunSent;
		return {
			count: failures.length,
			day: onlyDay,
			ageDays,
			lastRunOk
		};
	}, [
		logs,
		lastRunAt,
		lastRunSent
	]);
	const recentFailures = (0, import_react.useMemo)(() => logs.filter((l) => isNurturingFailure(l)).slice(0, 30), [logs]);
	const eventsByMid = (0, import_react.useMemo)(() => {
		const m = /* @__PURE__ */ new Map();
		for (const e of engagement) {
			const r = m.get(e.message_id) ?? {
				open: false,
				click: false
			};
			if (e.event_type === "open") r.open = true;
			if (e.event_type === "click") r.click = true;
			m.set(e.message_id, r);
		}
		return m;
	}, [engagement]);
	const clickedMids = (0, import_react.useMemo)(() => {
		const s = /* @__PURE__ */ new Set();
		for (const e of engagement) if (e.event_type === "click") s.add(e.message_id);
		return s;
	}, [engagement]);
	const creditedSends = (0, import_react.useMemo)(() => creditGoalExits(logs, journeyOutcomes), [logs, journeyOutcomes]);
	const sequenceMetrics = (0, import_react.useMemo)(() => {
		const def = () => ({
			sent: 0,
			delivered: 0,
			failed: 0,
			exited: 0,
			activeJourneys: 0,
			totalJourneys: 0,
			opens: 0,
			clicks: 0,
			actions: 0
		});
		const m = /* @__PURE__ */ new Map();
		for (const l of logs) {
			const k = l.user_journeys?.sequence_key;
			if (!k) continue;
			const r = m.get(k) ?? def();
			if (l.sent) {
				r.sent++;
				if (l.message_id && delivered.has(l.message_id)) r.delivered++;
				const ev = l.message_id ? eventsByMid.get(l.message_id) : void 0;
				if (ev?.open) r.opens++;
				if (ev?.click) r.clicks++;
				if (actedOnSend(l, clickedMids, creditedSends)) r.actions++;
			} else if (l.reason === "exit_condition_met") r.exited++;
			else if (isNurturingFailure(l)) r.failed++;
			m.set(k, r);
		}
		for (const j of journeys) {
			const r = m.get(j.sequence_key) ?? def();
			r.totalJourneys++;
			m.set(j.sequence_key, r);
		}
		for (const [k, n] of activeBySeq ?? []) {
			const r = m.get(k) ?? def();
			r.activeJourneys = n;
			m.set(k, r);
		}
		return m;
	}, [
		logs,
		journeys,
		eventsByMid,
		activeBySeq,
		clickedMids,
		creditedSends,
		delivered
	]);
	const measurementHealth = (0, import_react.useMemo)(() => {
		const sentLogs = logs.filter((l) => l.sent);
		const sent = sentLogs.length;
		const missing = sentLogs.filter((l) => !l.message_id).length;
		const missingRate = sent > 0 ? Math.round(missing / sent * 1e3) / 10 : 0;
		let tone = "ok";
		let label = "Mesure fiable";
		let hint = "Tous les envois sont corrélés aux ouvertures et clics.";
		if (sent === 0) {
			tone = "ok";
			label = "Aucun envoi";
			hint = "Pas d'envoi sur la période, rien à corréler.";
		} else if (missingRate >= 20) {
			tone = "err";
			label = "Mesure dégradée";
			hint = `${missing} envoi(s) sans message_id (${missingRate}%), taux d'ouverture/clic sous-estimés.`;
		} else if (missing > 0) {
			tone = "warn";
			label = "Mesure partielle";
			hint = `${missing} envoi(s) sans message_id (${missingRate}%), légère sous-estimation possible.`;
		}
		return {
			sent,
			missing,
			missingRate,
			tone,
			label,
			hint
		};
	}, [logs]);
	const engagementStats = (0, import_react.useMemo)(() => {
		let sent = 0, deliveredN = 0, opens = 0, clicks = 0, actions = 0;
		for (const m of sequenceMetrics.values()) {
			sent += m.sent;
			deliveredN += m.delivered;
			opens += m.opens;
			clicks += m.clicks;
			actions += m.actions;
		}
		const pctOf = (n) => pct(n, sent);
		return {
			sent,
			delivered: deliveredN,
			opens,
			clicks,
			actions,
			openRate: openRatePct(opens, deliveredN) ?? 0,
			clickRate: pctOf(clicks),
			actionRate: pctOf(actions)
		};
	}, [sequenceMetrics]);
	const topSteps = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const l of logs) {
			const seqKey = l.user_journeys?.sequence_key ?? "·";
			const k = `${seqKey}::${l.step_order}::${l.template_name}`;
			const r = map.get(k) ?? {
				sequenceKey: seqKey,
				stepOrder: l.step_order,
				templateName: l.template_name,
				sent: 0,
				delivered: 0,
				opens: 0,
				clicks: 0,
				exited: 0,
				actions: 0,
				openRate: 0,
				clickRate: 0,
				actionRate: 0
			};
			if (l.sent) {
				r.sent++;
				if (l.message_id && delivered.has(l.message_id)) r.delivered++;
				const ev = l.message_id ? eventsByMid.get(l.message_id) : void 0;
				if (ev?.open) r.opens++;
				if (ev?.click) r.clicks++;
				if (actedOnSend(l, clickedMids, creditedSends)) r.actions++;
			} else if (l.reason === "exit_condition_met") r.exited++;
			map.set(k, r);
		}
		const arr = Array.from(map.values());
		for (const r of arr) {
			r.openRate = openRatePct(r.opens, r.delivered) ?? 0;
			r.clickRate = r.sent > 0 ? Math.round(r.clicks / r.sent * 1e3) / 10 : 0;
			r.actionRate = pct(r.actions, r.sent);
		}
		return arr.filter((r) => r.sent > 0).sort((a, b) => b.actionRate - a.actionRate || b.sent - a.sent);
	}, [
		logs,
		eventsByMid,
		delivered,
		clickedMids,
		creditedSends
	]);
	const topCtas = (0, import_react.useMemo)(() => {
		const tplByMid = /* @__PURE__ */ new Map();
		for (const l of logs) if (l.message_id) tplByMid.set(l.message_id, l.template_name);
		const map = /* @__PURE__ */ new Map();
		const sendsByUrl = /* @__PURE__ */ new Map();
		for (const e of engagement) {
			if (e.event_type !== "click" || !e.target_url) continue;
			const r = map.get(e.target_url) ?? {
				url: e.target_url,
				clicks: 0,
				uniqueSends: 0,
				templates: /* @__PURE__ */ new Set()
			};
			r.clicks++;
			const tpl = tplByMid.get(e.message_id);
			if (tpl) r.templates.add(tpl);
			map.set(e.target_url, r);
			const s = sendsByUrl.get(e.target_url) ?? /* @__PURE__ */ new Set();
			s.add(e.message_id);
			sendsByUrl.set(e.target_url, s);
		}
		for (const [url, set] of sendsByUrl) {
			const r = map.get(url);
			if (r) r.uniqueSends = set.size;
		}
		return Array.from(map.values()).sort((a, b) => b.clicks - a.clicks);
	}, [engagement, logs]);
	const stepsBySequence = (0, import_react.useMemo)(() => {
		const m = /* @__PURE__ */ new Map();
		for (const s of sequenceSteps) {
			const arr = m.get(s.sequence_key) ?? [];
			arr.push(s);
			m.set(s.sequence_key, arr);
		}
		for (const arr of m.values()) arr.sort((a, b) => a.step_order - b.step_order);
		return m;
	}, [sequenceSteps]);
	const reliableSteps = topSteps.filter((s) => s.sent >= 10);
	const winners = [...reliableSteps.length >= 1 ? reliableSteps : topSteps.filter((s) => s.sent > 0)].sort((a, b) => b.actionRate - a.actionRate || b.sent - a.sent).slice(0, 3);
	const losers = [...reliableSteps.length >= 1 ? reliableSteps.filter((s) => s.actionRate < 10) : topSteps.filter((s) => s.sent > 0 && s.actionRate < 10)].sort((a, b) => a.actionRate - b.actionRate || b.sent - a.sent).slice(0, 3);
	const todayKey = format(/* @__PURE__ */ new Date(), "yyyy-MM-dd");
	const today = timeSeries.find((b) => b.date === todayKey) ?? {
		sent: 0,
		failed: 0,
		exited: 0
	};
	const recentSends = logs.filter((l) => l.sent).slice(0, 10);
	const queueHealthy = queueStats.failed === 0 && queueStats.pending < 20;
	const deliveryRate = stats.successRate;
	const deliveryTone = stats.sendable === 0 ? "ok" : deliveryRate >= 95 ? "ok" : deliveryRate >= 85 ? "warn" : "err";
	const dotClass = (tone) => tone === "ok" ? "bg-success" : tone === "warn" ? "bg-warning" : "bg-destructive";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
				title: "Nurturing",
				description: "Quels emails automatiques partent, à qui, et lesquels créent de l'action."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-start justify-end gap-4 flex-wrap",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 flex-wrap",
					children: [
						[
							"24h",
							"7d",
							"30d"
						].map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: range === r ? "default" : "outline",
							onClick: () => setRange(r),
							children: r === "24h" ? "24 h" : r === "7d" ? "7 jours" : "30 jours"
						}, r)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "ghost",
							onClick: fetchData,
							disabled: loading,
							children: "Rafraîchir"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							variant: "default",
							onClick: runPreview,
							disabled: previewing || triggering,
							children: [previewing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 mr-1 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CirclePlay, { className: "h-4 w-4 mr-1" }), "Lancer une évaluation"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Popover, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopoverTrigger, {
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "ghost",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleQuestionMark, { className: "h-4 w-4 mr-1" }), "Comment lire ?"]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PopoverContent, {
							className: "w-96 text-sm space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Séquence" }), " : campagne d'emails automatiques (ex. « Onboarding Propriétaire »). Chaque séquence cible une audience et déclenche selon une règle."] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Étape" }), " : un email donné dans une séquence, envoyé après un délai (J+1, J+3…)."] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Parcours" }), " : un utilisateur inscrit dans une séquence. Il avance d'étape en étape, ou « sort » si l'objectif est atteint."] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Action" }), " : un clic sur l'email, ou l'objectif de la séquence atteint après lui (publication, candidature, retour sur le site). Le taux se calcule sur les emails partis ; un objectif atteint avant tout email compte dans « Objectif atteint », pour aucun email."] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Évaluateur" }),
									" : tâche planifiée qui décide d'envoyer ou non chaque étape (toutes les heures). ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "File" }),
									" : file d'attente d'envoi des emails."
								] })
							]
						})] })
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "p-4 flex flex-wrap gap-6 items-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `inline-block h-2.5 w-2.5 rounded-full ${dotClass(cronHealth.tone)}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Cron evaluate-journeys"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium",
							children: cronHealth.label
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `inline-block h-2.5 w-2.5 rounded-full ${dotClass(queueHealthy ? "ok" : queueStats.failed > 0 ? "err" : "warn")}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "File d'envoi"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm font-medium",
							children: [
								queueStats.pending,
								" en attente · ",
								queueStats.failed,
								" échec(s)"
							]
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `inline-block h-2.5 w-2.5 rounded-full ${dotClass(deliveryTone)}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Envois réussis"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium",
							children: stats.sendable === 0 ? "·" : `${stats.successRate}% (${stats.sent}/${stats.sendable})`
						})] })]
					})
				]
			}) }),
			logsTruncated && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				className: "border-warning bg-warning-soft",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "p-4 text-sm text-warning-foreground",
					children: ["Données partielles, plus de 50 000 lignes sur la période", ". Réduisez la fenêtre."]
				})
			}),
			failureBurst && failureBurst.lastRunOk && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				className: "border-success/40 bg-success/5",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "p-4 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Bonne nouvelle :" }),
						" les ",
						failureBurst.count,
						" échecs de la période sont tous concentrés sur le ",
						format(new Date(failureBurst.day), "dd MMMM yyyy", { locale: fr }),
						" (il y a ",
						failureBurst.ageDays,
						" j). Le dernier passage du cron, ",
						cronHealth.label,
						", s'est terminé par un envoi réussi : l'incident est résolu."
					]
				})
			}),
			loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 md:grid-cols-4",
				children: Array.from({ length: 4 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-28" }, i))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
				defaultValue: "overview",
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
							value: "overview",
							children: "Vue d'ensemble"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
							value: "performance",
							children: "Performance"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
							value: "diagnostic",
							children: "Diagnostic"
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
						value: "overview",
						className: "space-y-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-4 md:grid-cols-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
										label: "Aujourd'hui, envoyés",
										value: today.sent,
										tone: "ok",
										hint: today.sent > 0 ? "Le nurturing tourne" : "Pas encore d'envoi aujourd'hui"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
										label: "Aujourd'hui, échecs",
										value: today.failed,
										tone: today.failed > 0 ? "err" : "ok"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
										label: "Parcours actifs",
										value: journeyStats.active ?? "Chiffre indisponible",
										hint: `Toutes séquences, ${journeyStats.total} nouveaux sur la période`
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
										label: "Objectif atteint",
										value: journeyStats.exited,
										hint: "Parcours terminés sur la période par l'action attendue, avec ou sans email reçu"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Engagement global, l'email a-t-il déclenché de l'action ?" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-4 md:grid-cols-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
										label: "Emails envoyés",
										value: engagementStats.sent,
										hint: `Sur ${range === "24h" ? "24 h" : range === "7d" ? "7 jours" : "30 jours"}`
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
										label: "Taux d'ouverture",
										value: engagementError ? UNAVAILABLE_LABEL : formatOpenRate(engagementStats.opens, engagementStats.delivered),
										hint: `${engagementStats.opens} ouvertures, chiffre surestimé : Apple Mail ouvre les images à la réception`
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
										label: "Taux de clic sur le bouton",
										value: engagementStats.sent > 0 ? `${engagementStats.clickRate}%` : "·",
										hint: `${engagementStats.clicks} clics`
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
										label: "Taux d'action",
										value: engagementStats.sent > 0 ? `${engagementStats.actionRate}%` : "·",
										tone: "ok",
										hint: `${engagementStats.actions} emails suivis d'un clic ou de l'objectif atteint`
									})
								]
							}) })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-4 lg:grid-cols-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
									className: "pb-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
										className: "text-base",
										children: "Ce qui marche le mieux"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground",
										children: ["Top 3 par taux d'action ", reliableSteps.length === 0 ? "(petit volume, indicatif)" : "(≥ 10 envois)"]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: winners.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground py-4 text-center",
									children: "Aucun envoi encore enregistré sur la période."
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "space-y-3",
									children: winners.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex items-center justify-between gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-medium",
											children: labelTemplate(s.templateName)
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[11px] text-muted-foreground",
											children: [
												labelSequence(s.sequenceKey),
												" · étape ",
												s.stepOrder,
												" · ",
												s.sent,
												" envois"
											]
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
											variant: "default",
											className: "bg-success text-success-foreground",
											children: [s.actionRate, "%"]
										})]
									}, `w-${s.sequenceKey}-${s.stepOrder}-${s.templateName}`))
								}) })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
									className: "pb-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
										className: "text-base",
										children: "Ce qu'il faudrait retravailler"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground",
										children: ["Taux d'action < 10 % ", reliableSteps.length === 0 ? "(petit volume, indicatif)" : "(≥ 10 envois)"]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: losers.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground py-4 text-center",
									children: "Aucun contenu sous-performant, bravo."
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "space-y-3",
									children: losers.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex items-center justify-between gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-medium",
											children: labelTemplate(s.templateName)
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[11px] text-muted-foreground",
											children: [
												labelSequence(s.sequenceKey),
												" · étape ",
												s.stepOrder,
												" · ",
												s.sent,
												" envois"
											]
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
											variant: "destructive",
											children: [s.actionRate, "%"]
										})]
									}, `l-${s.sequenceKey}-${s.stepOrder}-${s.templateName}`))
								}) })] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Séquences actives" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground mt-1",
								children: "Détail complet dans l'onglet Performance."
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: sequences.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground py-4 text-center",
								children: "Aucune séquence configurée."
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [sequences.filter((s) => s.active).map((s) => {
									const m = sequenceMetrics.get(s.key) ?? {
										sent: 0,
										delivered: 0,
										failed: 0,
										exited: 0,
										activeJourneys: 0,
										totalJourneys: 0,
										opens: 0,
										clicks: 0,
										actions: 0
									};
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										"data-testid": "nurturing-active-sequence",
										className: "flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border border-border rounded-md px-3 py-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 flex-wrap",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-medium text-sm",
												children: labelSequence(s.key)
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs text-muted-foreground",
												children: AUDIENCE_LABELS[s.audience] ?? adminLabel(s.audience)
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center gap-x-4 gap-y-1 text-xs",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-muted-foreground",
													children: "Actifs : "
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-semibold",
													children: activeBySeq ? m.activeJourneys : UNAVAILABLE_LABEL
												})] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-muted-foreground",
													children: "Envoyés : "
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-semibold text-success",
													children: m.sent
												})] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-muted-foreground",
													children: "Action : "
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-semibold",
													children: m.sent > 0 ? `${pct(m.actions, m.sent)}%` : "·"
												})] })
											]
										})]
									}, s.key);
								}), sequences.some((s) => !s.active) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									"data-testid": "nurturing-stopped-sequences",
									className: "text-xs text-muted-foreground pt-1",
									children: [
										"Séquences arrêtées : ",
										sequences.filter((s) => !s.active).map((s) => labelSequence(s.key)).join(", "),
										"."
									]
								})]
							}) })] })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
						value: "performance",
						className: "space-y-6",
						children: [
							measurementHealth.tone !== "ok" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
								className: measurementHealth.tone === "err" ? "border-destructive/50 bg-destructive/5" : "border-warning/50 bg-warning/5",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "py-3 flex items-start gap-3 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `inline-block h-2 w-2 rounded-full mt-1.5 ${measurementHealth.tone === "err" ? "bg-destructive" : "bg-warning"}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-medium",
										children: ["Santé de la mesure d'engagement : ", measurementHealth.label]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-muted-foreground text-xs mt-0.5",
										children: [measurementHealth.hint, " Les taux d'ouverture et de clic ci-dessous sont calculés uniquement sur les envois corrélés à un message_id."]
									})] })]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-4 lg:grid-cols-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Top contenus, quelles étapes créent de l'action ?" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [topSteps.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground py-6 text-center",
									children: "Aucun envoi sur la période."
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Étape" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
										className: "text-right",
										children: "Envoyés"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
										className: "text-right",
										children: "Ouverture"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
										className: "text-right",
										children: "Clic"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
										className: "text-right",
										children: "Action"
									})
								] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: topSteps.slice(0, 15).map((s) => {
									const reliable = s.sent >= 10;
									const tone = !reliable ? "text-muted-foreground" : s.actionRate >= 30 ? "text-success font-semibold" : s.actionRate < 10 ? "text-destructive" : "text-foreground";
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-sm font-medium",
											children: labelTemplate(s.templateName)
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[11px] text-muted-foreground",
											children: [
												labelSequence(s.sequenceKey),
												" · étape ",
												s.stepOrder
											]
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
											className: "text-right text-sm",
											children: s.sent
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
											className: "text-right text-sm",
											children: engagementError ? UNAVAILABLE_LABEL : formatOpenRate(s.opens, s.delivered)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
											className: "text-right text-sm",
											children: s.sent > 0 ? `${s.clickRate}%` : "·"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
											className: `text-right text-sm ${tone}`,
											children: [s.sent > 0 ? `${s.actionRate}%` : "·", !reliable && s.sent > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[9px] text-muted-foreground ml-1",
												children: "(n<10)"
											})]
										})
									] }, `${s.sequenceKey}-${s.stepOrder}-${s.templateName}`);
								}) })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10px] text-muted-foreground mt-2",
									children: "Action = clic sur l'email ou objectif atteint après lui, sur les emails partis. Surlignage à partir de 10 envois."
								})] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Liens les plus cliqués" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: topCtas.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground py-6 text-center",
									children: "Aucun clic sur la période."
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "URL cliquée" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Modèles" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
										className: "text-right",
										children: "Clics"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
										className: "text-right",
										children: "Uniques"
									})
								] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: topCtas.slice(0, 15).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: c.url,
										target: "_blank",
										rel: "noreferrer",
										className: "text-sm text-primary hover:underline break-all",
										children: c.url.replace(/^https?:\/\/[^/]+/, "")
									}) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
										className: "text-[11px] text-muted-foreground",
										children: Array.from(c.templates).map(labelTemplate).join(", ") || "·"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
										className: "text-right text-sm font-semibold",
										children: c.clicks
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
										className: "text-right text-sm text-muted-foreground",
										children: c.uniqueSends
									})
								] }, c.url)) })] }) })] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Détail par séquence" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground mt-1",
								children: "Métriques + étapes configurées + accès aux destinataires."
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
								className: "space-y-4",
								children: sequences.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground py-4 text-center",
									children: "Aucune séquence configurée."
								}) : [...sequences].sort((a, b) => Number(b.active) - Number(a.active)).map((s) => {
									const m = sequenceMetrics.get(s.key) ?? {
										sent: 0,
										delivered: 0,
										failed: 0,
										exited: 0,
										activeJourneys: 0,
										totalJourneys: 0,
										opens: 0,
										clicks: 0,
										actions: 0
									};
									const steps = stepsBySequence.get(s.key) ?? [];
									const ruleType = s.enrollment_rule?.type ?? "·";
									const ruleLabel = RULE_TYPE_LABELS[ruleType] ?? adminLabel(ruleType);
									const ruleDetail = ruleType === "inactivity" && s.enrollment_rule?.days ? ` (après ${s.enrollment_rule.days} j d'inactivité)` : ruleType === "sitter_no_application" && s.enrollment_rule?.min_age_days ? ` (après ${s.enrollment_rule.min_age_days} j sans candidature)` : "";
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "border border-border rounded-lg p-4 space-y-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-start justify-between gap-3 flex-wrap",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
													className: "font-semibold text-foreground",
													children: labelSequence(s.key)
												}), s.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs text-muted-foreground mt-1 max-w-2xl",
													children: displayText(s.description)
												})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex gap-1.5 flex-wrap items-center",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
															variant: s.active ? "default" : "outline",
															children: s.active ? "Active" : "Inactive"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
															variant: "secondary",
															children: AUDIENCE_LABELS[s.audience] ?? adminLabel(s.audience)
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
															variant: "outline",
															children: [ruleLabel, ruleDetail]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
															size: "sm",
															variant: "outline",
															className: "h-6 text-xs",
															onClick: () => setRecipientsDialog({
																key: s.key,
																label: labelSequence(s.key)
															}),
															children: "Voir destinataires"
														})
													]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "grid grid-cols-2 md:grid-cols-5 gap-2 text-xs",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "bg-muted/40 rounded px-2 py-1.5",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "text-muted-foreground",
															children: "Parcours actifs"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "font-semibold text-foreground text-base",
															children: activeBySeq ? m.activeJourneys : UNAVAILABLE_LABEL
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "bg-muted/40 rounded px-2 py-1.5",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "text-muted-foreground",
															children: "Nouveaux (période)"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "font-semibold text-foreground text-base",
															children: m.totalJourneys
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "bg-muted/40 rounded px-2 py-1.5",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "text-muted-foreground",
															children: "Emails envoyés"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "font-semibold text-success text-base",
															children: m.sent
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "bg-muted/40 rounded px-2 py-1.5",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "text-muted-foreground",
															children: "Échecs"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: `font-semibold text-base ${m.failed > 0 ? "text-destructive" : "text-foreground"}`,
															children: m.failed
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "bg-muted/40 rounded px-2 py-1.5",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "text-muted-foreground",
															children: "Objectif atteint"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "font-semibold text-foreground text-base",
															children: m.exited
														})]
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "grid grid-cols-3 gap-2 text-xs",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "bg-primary/5 border border-primary/15 rounded px-2 py-1.5",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "text-muted-foreground",
																children: "Taux d'ouverture"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "font-semibold text-foreground text-base",
																children: engagementError ? UNAVAILABLE_LABEL : formatOpenRate(m.opens, m.delivered)
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																className: "text-[10px] text-muted-foreground",
																children: [
																	m.opens,
																	" ouverts sur ",
																	m.delivered,
																	" livrés"
																]
															})
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "bg-primary/5 border border-primary/15 rounded px-2 py-1.5",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "text-muted-foreground",
																children: "Taux de clic sur le bouton"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "font-semibold text-foreground text-base",
																children: m.sent > 0 ? `${pct(m.clicks, m.sent)}%` : "·"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																className: "text-[10px] text-muted-foreground",
																children: [
																	m.clicks,
																	" / ",
																	m.sent
																]
															})
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "bg-success/10 border border-success/25 rounded px-2 py-1.5",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "text-muted-foreground",
																children: "Taux d'action"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "font-semibold text-success text-base",
																children: m.sent > 0 ? `${pct(m.actions, m.sent)}%` : "·"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "text-[10px] text-muted-foreground",
																children: "clic ou objectif après l'email"
															})
														]
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-xs",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-muted-foreground mb-1.5",
													children: [
														"Étapes (",
														steps.length,
														") :"
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "flex flex-wrap gap-1.5",
													children: steps.map((st) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														"data-testid": "nurturing-step-preview",
														onClick: () => openEmailPreview(st.template_name),
														className: "inline-flex min-h-9 items-center gap-1.5 bg-background border border-border rounded px-2 py-1 hover:border-primary text-left",
														title: `Voir l'email (${st.template_name})`,
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "font-mono text-muted-foreground",
																children: formatDelay(st.delay_hours)
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: labelTemplate(st.template_name) }),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-primary underline",
																children: "Voir"
															})
														]
													}, st.step_order))
												})]
											})
										]
									}, s.key);
								})
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Derniers envois" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground mt-1",
								children: "10 emails de nurturing les plus récents (avec engagement)."
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
								className: "overflow-x-auto",
								children: recentSends.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground py-6 text-center",
									children: "Aucun envoi sur la période."
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Date" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Séquence" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Étape" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Engagement" })
								] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: recentSends.map((l) => {
									const ev = l.message_id ? eventsByMid.get(l.message_id) : void 0;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
											className: "text-xs whitespace-nowrap",
											children: format(new Date(l.created_at), "dd MMM HH:mm", { locale: fr })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
											className: "text-sm",
											children: labelSequence(l.user_journeys?.sequence_key ?? "·")
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
											className: "text-sm",
											children: [
												labelTemplate(l.template_name),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[10px] text-muted-foreground",
													children: ["· étape ", l.step_order]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex gap-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												variant: ev?.open ? "default" : "outline",
												className: "text-[10px]",
												children: ev?.open ? "Ouvert" : "Non ouvert"
											}), ev?.click && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												variant: "default",
												className: "bg-success text-success-foreground text-[10px]",
												children: "Cliqué"
											})]
										}) })
									] }, l.id);
								}) })] })
							})] })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
						value: "diagnostic",
						className: "space-y-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `inline-block h-2.5 w-2.5 rounded-full ${measurementHealth.tone === "err" ? "bg-destructive" : measurementHealth.tone === "warn" ? "bg-warning" : "bg-success"}` }), "Santé de la mesure d'engagement"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground mt-1",
								children: [
									"Un envoi sans ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
										className: "text-[11px]",
										children: "message_id"
									}),
									" ne peut pas être corrélé aux ouvertures et clics : les taux d'engagement sont alors sous-estimés."
								]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-4 md:grid-cols-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
										label: "Envois sur la période",
										value: measurementHealth.sent
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
										label: "Sans message_id",
										value: measurementHealth.missing,
										tone: measurementHealth.missing === 0 ? "ok" : measurementHealth.tone === "err" ? "err" : "warn"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
										label: "Part non corrélée",
										value: `${measurementHealth.missingRate}%`,
										tone: measurementHealth.missingRate === 0 ? "ok" : measurementHealth.missingRate >= 20 ? "err" : "warn",
										hint: "Seuil d'alerte : ≥ 20%"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
										label: "État",
										value: measurementHealth.label,
										tone: measurementHealth.tone,
										hint: measurementHealth.hint
									})
								]
							}), measurementHealth.missing > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground mt-3",
								children: [
									"Vérifier que ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
										className: "text-[11px]",
										children: "send-transactional-email"
									}),
									" ",
									"renvoie bien ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
										className: "text-[11px]",
										children: "messageId"
									}),
									", et qu'à défaut le fallback via ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
										className: "text-[11px]",
										children: "email_send_log.metadata.idempotency_key"
									}),
									" ",
									"fonctionne dans ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
										className: "text-[11px]",
										children: "evaluate-journeys"
									}),
									"."
								]
							})] })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-4 md:grid-cols-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
										label: "Étapes évaluées",
										value: stats.total,
										hint: `Dont ${stats.exited} objectifs atteints avant l'envoi`
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
										label: "Étapes envoyées",
										value: stats.sent,
										tone: "ok",
										hint: `${stats.successRate}% de réussite`
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
										label: "Vrais échecs",
										value: stats.failed,
										tone: stats.failed > 0 ? "err" : "ok",
										hint: `${stats.failureRate}% des tentatives · ${stats.skipped} étapes écartées volontairement (plafond, désinscription, adresse bloquée), une fois par étape`
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
										label: "Parcours créés",
										value: journeyStats.total,
										hint: `${journeyStats.active} actifs · ${journeyStats.exited} sortis`
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-4 md:grid-cols-5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
										label: "File, total",
										value: queueStats.total,
										hint: nurturingTemplates.length > 0 ? `${nurturingTemplates.length} templates suivis` : "Aucun template configuré"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
										label: "File, envoyés",
										value: queueStats.sent,
										tone: "ok"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
										label: "File, en attente",
										value: queueStats.pending,
										tone: queueStats.pending > 0 ? "warn" : "ok"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
										label: "File, échoués ou abandonnés",
										value: queueStats.failed,
										tone: queueStats.failed > 0 ? "err" : "ok"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
										label: "File, bloqués",
										value: queueStats.suppressed
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Évolution dans le temps" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
								width: "100%",
								height: 260,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(LineChart, {
									data: timeSeries,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, { strokeDasharray: "3 3" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
											dataKey: "label",
											tick: { fontSize: 12 }
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, { allowDecimals: false }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Legend, {}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
											type: "monotone",
											dataKey: "sent",
											name: "Envoyés",
											stroke: "hsl(var(--success))",
											strokeWidth: 2
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
											type: "monotone",
											dataKey: "failed",
											name: "Échecs",
											stroke: "hsl(var(--destructive))",
											strokeWidth: 2
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
											type: "monotone",
											dataKey: "exited",
											name: "Sorties",
											stroke: "hsl(var(--muted-foreground))",
											strokeWidth: 1.5,
											strokeDasharray: "4 4"
										})
									]
								})
							}) })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-4 md:grid-cols-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Étapes écartées ou en échec, par motif" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: reasonBreakdown.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground py-8 text-center",
									children: "Toutes les étapes de la période sont parties."
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Raison" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
									className: "text-right",
									children: "Occurrences"
								})] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: reasonBreakdown.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
									className: "text-sm",
									title: r.reason,
									children: labelReason(r.reason)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
									className: "text-right",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: isNurturingFailure({
											sent: false,
											reason: r.reason
										}) ? "destructive" : "outline",
										children: r.count
									})
								})] }, r.reason)) })] }) })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Répartition par séquence" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: bySequence.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground py-8 text-center",
									children: "Aucune donnée sur la période."
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
									width: "100%",
									height: Math.max(220, bySequence.length * 56),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BarChart, {
										data: bySequence,
										layout: "vertical",
										margin: {
											left: 40,
											right: 16
										},
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, { strokeDasharray: "3 3" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
												type: "number",
												allowDecimals: false
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
												type: "category",
												dataKey: "sequence",
												width: 160,
												tick: { fontSize: 12 }
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Legend, {}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
												dataKey: "sent",
												name: "Envoyés",
												stackId: "a",
												fill: "hsl(var(--success))"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
												dataKey: "failed",
												name: "Échecs",
												stackId: "a",
												fill: "hsl(var(--destructive))"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
												dataKey: "exited",
												name: "Sorties",
												stackId: "a",
												fill: "hsl(var(--muted-foreground))"
											})
										]
									})
								}) })] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Répartition par étape (template)" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
								className: "overflow-x-auto",
								children: byStep.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground py-8 text-center",
									children: "Aucune donnée sur la période."
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Étape" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
										className: "text-right",
										children: "Envoyés"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
										className: "text-right",
										children: "Échecs"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
										className: "text-right",
										children: "Sorties"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
										className: "text-right",
										children: "Taux d'échec"
									})
								] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: byStep.map((s) => {
									const sendable = s.sent + s.failed;
									const rate = sendable > 0 ? s.failed / sendable * 100 : 0;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
											className: "text-sm",
											children: s.template
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
											className: "text-right",
											children: s.sent
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
											className: "text-right",
											children: s.failed > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-destructive font-medium",
												children: s.failed
											}) : 0
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
											className: "text-right text-muted-foreground",
											children: s.exited
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
											className: "text-right",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
												variant: rate > 5 ? "destructive" : rate > 0 ? "secondary" : "outline",
												children: [rate.toFixed(1), "%"]
											})
										})
									] }, s.template);
								}) })] })
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Échecs récents" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground mt-1",
								children: "Le détail HTTP (status + extrait de body) est capturé pour chaque échec."
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
								className: "overflow-x-auto",
								children: recentFailures.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground py-8 text-center",
									children: "Tous les envois de la période ont abouti ou ont été écartés volontairement."
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Date" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Séquence" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Step" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Modèle" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Raison" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Détail HTTP" })
								] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: recentFailures.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
										className: "text-xs whitespace-nowrap",
										children: format(new Date(l.created_at), "dd MMM HH:mm", { locale: fr })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
										className: "text-sm",
										title: l.user_journeys?.sequence_key ?? "",
										children: labelSequence(l.user_journeys?.sequence_key ?? "·")
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: l.step_order }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
										className: "text-sm",
										title: l.template_name,
										children: labelTemplate(l.template_name)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: "destructive",
										title: l.reason ?? "",
										children: labelReason(l.reason)
									}) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
										className: "font-mono text-[11px] max-w-md truncate",
										title: l.error_detail?.body_excerpt ?? "",
										children: l.error_detail?.status ? `${l.error_detail.status} · ${l.error_detail.body_excerpt?.slice(0, 80) ?? ""}` : "·"
									})
								] }, l.id)) })] })
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AffinityCompletenessCard, {})
						]
					})
				]
			}),
			recipientsDialog && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SequenceRecipientsDialog, {
				open: !!recipientsDialog,
				onOpenChange: (v) => !v && setRecipientsDialog(null),
				sequenceKey: recipientsDialog.key,
				sequenceLabel: recipientsDialog.label,
				sinceIso
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: emailPreview !== null,
				onOpenChange: (v) => {
					if (!v) setEmailPreview(null);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-2xl",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
							className: "text-base",
							children: emailPreview ? labelTemplate(emailPreview.template) : ""
						}),
						emailPreview?.subject && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted-foreground",
							children: ["Objet : ", emailPreview.subject]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Aperçu avec les données d'exemple du gabarit."
						})
					] }), emailPreview?.loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-[500px]" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
						srcDoc: emailPreview?.html ?? "",
						className: "w-full h-[500px] border-0",
						sandbox: "",
						title: "Aperçu de l'email"
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: preview !== null,
				onOpenChange: (v) => {
					if (!v && !triggering) setPreview(null);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Confirmer l'envoi réel" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
									preview?.sent ?? 0,
									" email",
									(preview?.sent ?? 0) > 1 ? "s" : ""
								] }),
								" ",
								" ",
								"ser",
								(preview?.sent ?? 0) > 1 ? "ont" : "a",
								" envoyé",
								(preview?.sent ?? 0) > 1 ? "s" : "",
								" ",
								" ",
								"maintenant à de vrais utilisateurs."
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-muted-foreground",
								children: [
									"Enrôlés : ",
									preview?.enrolled ?? 0,
									" · Sortis : ",
									preview?.exited ?? 0,
									" · Sautés : ",
									preview?.skipped ?? 0
								]
							}),
							preview?.bySequence && Object.keys(preview.bySequence).length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border border-border rounded-md p-3 space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-medium text-muted-foreground uppercase tracking-wider",
									children: "Détail par séquence"
								}), Object.entries(preview.bySequence).map(([key, s]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: labelSequence(key) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-muted-foreground",
										children: [
											"envoyés ",
											s.sent,
											" · enrôlés ",
											s.enrolled,
											" · sortis ",
											s.exited,
											" · sautés ",
											s.skipped
										]
									})]
								}, key))]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-destructive font-medium",
								children: "Ce sont de vrais envois, immédiats et non annulables."
							})
						]
					})
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
					disabled: triggering,
					children: "Annuler"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					disabled: triggering,
					onClick: (e) => {
						e.preventDefault();
						confirmEvaluate();
					},
					children: triggering ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 mr-1 animate-spin" }), "Envoi en cours…"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						"Envoyer ",
						preview?.sent ?? 0,
						" email",
						(preview?.sent ?? 0) > 1 ? "s" : ""
					] })
				})] })] })
			})
		]
	});
};
//#endregion
export { AdminNurturing as default };
