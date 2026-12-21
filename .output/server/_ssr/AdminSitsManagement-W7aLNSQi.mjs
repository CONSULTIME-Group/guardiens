import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as Calendar } from "../_libs/lucide-react25.mjs";
import { t as ChevronRight } from "../_libs/lucide-react34.mjs";
import { t as CircleX } from "../_libs/lucide-react43.mjs";
import { t as Eye } from "../_libs/lucide-react63.mjs";
import { t as MapPin } from "../_libs/lucide-react106.mjs";
import { t as RotateCcw } from "../_libs/lucide-react128.mjs";
import { t as Search } from "../_libs/lucide-react133.mjs";
import { t as Star } from "../_libs/lucide-react146.mjs";
import { t as TriangleAlert } from "../_libs/lucide-react156.mjs";
import { t as User } from "../_libs/lucide-react160.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { t as formatDistanceToNow } from "../_libs/date-fns19.mjs";
import { n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as fetchAllRows } from "./fetchAllRows-DXLshja5.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { i as LoadingState, n as ErrorState } from "./ui-Cbqex9Ey.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-C6V9g5Np.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { a as SheetHeader, o as SheetTitle, r as SheetContent, t as Sheet } from "./sheet-DGgMQ8EH.mjs";
import { n as getCountryName } from "./countries-C8eZLPvL.mjs";
import { t as createSeqGuard } from "./requestSeq-CQvSq5Pr.mjs";
import { t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
import { i as daysFromToday, n as compareCalendarDates, o as isPastDay, t as calendarDate } from "./calendarDate-DnA-j8WG.mjs";
import { n as AvatarFallback, r as AvatarImage, t as Avatar } from "./avatar-CNkpB1gL.mjs";
import { t as useIsMobile } from "./use-mobile-BHjt32rF.mjs";
import { t as Separator } from "./separator-CUD9g08h.mjs";
import { n as unpublishReasonAdminLabel } from "./unpublishReason-fnedHQUi.mjs";
import { a as resolveSitStatusBadge, i as listingLiveUrl, r as isSitStatus, t as SIT_STATUS_SHORT_LABELS } from "./sitStatus-DBgfw0jC.mjs";
import { c as listingCity, f as sitSituation, n as DELETED_BY_OWNER_LABEL, t as ARCHIVED_REASON_LABEL } from "./listingSituation-DlX8igGM.mjs";
import { t as WriteToMemberDialog } from "./WriteToMemberDialog-S5iPR8-R.mjs";
import { t as memberMessageDrafts } from "./memberMessageDrafts-o6tS69EA.mjs";
import { t as displayName } from "./socialProofDisplay-jP91_lb6.mjs";
import { r as FRENCH_COUNTRY_CODES } from "./memberList-D3ejayRC.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminSitsManagement-W7aLNSQi.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Garde active : confirmée ou en cours. */
function isActiveGarde(status) {
	return status === "confirmed" || status === "in_progress";
}
/** Garde active dont la date de fin est passée. */
function isOverdueGarde(sit, now = /* @__PURE__ */ new Date()) {
	if (!isActiveGarde(sit.status) || !sit.end_date) return false;
	return isPastDay(sit.end_date, now);
}
var canForceEnd = (sit, now = /* @__PURE__ */ new Date()) => isOverdueGarde(sit, now);
var canCancelGarde = (sit) => isActiveGarde(sit.status);
/** Annulations des 7 derniers jours, lues sur cancelled_at. */
function countCancelledThisWeek(sits, now = /* @__PURE__ */ new Date()) {
	const weekAgo = now.getTime() - 6048e5;
	return sits.filter((s) => s.status === "cancelled" && s.cancelled_at && new Date(s.cancelled_at).getTime() >= weekAgo).length;
}
function cancelGardeUpdate(adminId, reason, now) {
	return {
		status: "cancelled",
		cancellation_reason: reason.trim(),
		cancelled_at: now,
		cancelled_by: adminId
	};
}
function cancelRecipientsLabel(hasSitter) {
	return hasSitter ? "Le propriétaire et le gardien confirmé reçoivent chacun une notification avec le motif." : "Le propriétaire reçoit une notification avec le motif.";
}
function reviewReceivedLabel(side, received) {
	const who = side === "owner" ? "du propriétaire" : "du gardien";
	return received ? `Avis ${who} reçu` : `Avis ${who} en attente`;
}
var APPLICATION_STATUS_LABELS = {
	pending: "En attente",
	viewed: "Vue",
	discussing: "En discussion",
	accepted: "Acceptée",
	rejected: "Refusée",
	cancelled: "Annulée",
	withdrawn: "Retirée"
};
var ADMIN_ACTION_LABELS = {
	hide_listing: {
		kind: "hide",
		label: "Masquage par l'équipe"
	},
	restore_listing: {
		kind: "restore",
		label: "Remise en ligne par l'équipe"
	},
	cancel_garde: {
		kind: "cancel",
		label: "Annulation par l'équipe"
	},
	force_complete_garde: {
		kind: "complete",
		label: "Fin forcée par l'équipe"
	},
	mark_garde_in_progress: {
		kind: "in_progress",
		label: "Marquée en cours par l'équipe"
	},
	mark_garde_completed: {
		kind: "complete",
		label: "Marquée terminée par l'équipe"
	},
	small_mission_hide: {
		kind: "hide",
		label: "Masquage par l'équipe"
	},
	small_mission_restore: {
		kind: "restore",
		label: "Restauration par l'équipe"
	},
	small_mission_close: {
		kind: "complete",
		label: "Clôture par l'équipe"
	},
	release_projet: {
		kind: "release",
		label: "Diffusion validée par l'équipe"
	}
};
var sitLabel = (s) => s && isSitStatus(s) ? SIT_STATUS_SHORT_LABELS[s] : s ? `Statut ${s}` : "Aucun";
var DEDUPE_WINDOW_MS = 3e5;
var SOURCE_RANK = {
	admin_log: 0,
	status_history: 1,
	field: 2
};
/** Tri chronologique et suppression des doublons (même nature à moins de 5 min). */
function buildTimeline(events) {
	const sorted = [...events.filter((e) => e.at && !isNaN(new Date(e.at).getTime()))].sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime() || SOURCE_RANK[a.source] - SOURCE_RANK[b.source]);
	const out = [];
	for (const e of sorted) {
		const t = new Date(e.at).getTime();
		const dup = out.findIndex((o) => o.kind === e.kind && o.source !== e.source && Math.abs(new Date(o.at).getTime() - t) <= DEDUPE_WINDOW_MS && !(o.actor && e.actor && o.actor !== e.actor) && !(o.detail && e.detail && o.detail !== e.detail));
		if (dup === -1) {
			out.push(e);
			continue;
		}
		const kept = out[dup];
		if (SOURCE_RANK[e.source] < SOURCE_RANK[kept.source]) out[dup] = {
			...e,
			detail: e.detail ?? kept.detail,
			actor: e.actor ?? kept.actor
		};
		else if (!kept.detail && e.detail) out[dup] = {
			...kept,
			detail: e.detail
		};
	}
	return out.sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime() || SOURCE_RANK[a.source] - SOURCE_RANK[b.source]);
}
function sitFieldEvents(s) {
	const ev = [];
	if (s.created_at) ev.push({
		at: s.created_at,
		kind: "create",
		label: "Création",
		source: "field"
	});
	if (s.published_at) ev.push({
		at: s.published_at,
		kind: "publish",
		label: "Dernière mise en ligne",
		source: "field"
	});
	if (s.unpublished_at) ev.push({
		at: s.unpublished_at,
		kind: "unpublish",
		label: "Retrait par le propriétaire",
		source: "field",
		actor: "Propriétaire",
		detail: s.last_unpublished_reason ? unpublishReasonAdminLabel(s.last_unpublished_reason) : "Motif non renseigné"
	});
	if (s.hidden_at) ev.push({
		at: s.hidden_at,
		kind: "hide",
		label: "Masquage par l'équipe",
		source: "field",
		actor: "Équipe"
	});
	if (s.cancelled_at) ev.push({
		at: s.cancelled_at,
		kind: "cancel",
		label: s.cancellation_reason === "archived" ? ARCHIVED_REASON_LABEL : s.cancellation_reason === "deleted_by_owner" ? DELETED_BY_OWNER_LABEL : "Annulation",
		source: "field",
		actor: s.cancellation_reason === "deleted_by_owner" ? "Propriétaire" : s.cancelled_by ? s.cancelled_by === s.user_id ? "Propriétaire" : "Compte autre que le propriétaire" : "Auteur non enregistré",
		detail: s.cancellation_reason === "archived" ? ARCHIVED_REASON_LABEL : s.cancellation_reason === "deleted_by_owner" ? "Candidats prévenus" : s.cancellation_reason?.trim() || "Motif non renseigné"
	});
	return ev;
}
/**
* Lot GAR1 : passages que seules les tâches du serveur font (auto-transition-sits,
* auto_archive_past_sits, expiration). Sans auteur, ils se lisent « Automatique ».
* Relevé du 30/11/2026 : 27 expirations, 8 débuts, 7 fins et 19 archivages, tous sans auteur.
*/
function isAutomaticTransition(oldStatus, newStatus) {
	if (newStatus === "expired" || newStatus === "archived") return true;
	if (oldStatus === "confirmed" && newStatus === "in_progress") return true;
	if (oldStatus === "in_progress" && newStatus === "completed") return true;
	return false;
}
function statusHistoryEvents(rows, ownerId) {
	return rows.map((r) => ({
		at: r.changed_at,
		kind: r.new_status === "published" ? "publish" : r.new_status === "cancelled" ? "cancel" : r.new_status === "completed" ? "complete" : r.new_status === "in_progress" ? "in_progress" : `status:${r.new_status}`,
		label: `${sitLabel(r.old_status)} vers ${sitLabel(r.new_status)}`,
		detail: r.reason === "archived" ? ARCHIVED_REASON_LABEL : r.reason ? unpublishReasonAdminLabel(r.reason) || r.reason : null,
		actor: r.changed_by ? ownerId && r.changed_by === ownerId ? "Propriétaire" : "Compte autre que le propriétaire" : isAutomaticTransition(r.old_status, r.new_status) ? "Automatique" : "Auteur non enregistré",
		source: "status_history"
	}));
}
function adminLogEvents(rows) {
	return rows.map((r) => {
		const m = ADMIN_ACTION_LABELS[r.action] ?? {
			kind: `admin:${r.action}`,
			label: `Action de l'équipe (${r.action})`
		};
		return {
			at: r.created_at,
			kind: m.kind,
			label: m.label,
			detail: r.note?.trim() || null,
			actor: "Équipe",
			source: "admin_log"
		};
	});
}
var CLOSE_REASON_LABEL = {
	manual_admin: "Clôture par l'équipe",
	auto_completed_after_date: "Clôture automatique après la date",
	expired: "Expiration automatique",
	migrated_to_profile: "Transfert vers le profil",
	moderation: "Retrait après signalement",
	meetup_confirmed: "Rencontre confirmée par le membre"
};
function missionFieldEvents(m) {
	const ev = [];
	if (m.created_at) ev.push({
		at: m.created_at,
		kind: "create",
		label: "Publication",
		source: "field"
	});
	if (m.hidden_at) ev.push({
		at: m.hidden_at,
		kind: "hide",
		label: "Masquage par l'équipe",
		source: "field",
		actor: "Équipe"
	});
	if (m.closed_at) ev.push({
		at: m.closed_at,
		kind: "close",
		source: "field",
		label: m.close_reason ? CLOSE_REASON_LABEL[m.close_reason] ?? `Clôture (${m.close_reason})` : "Clôture, motif non renseigné",
		actor: m.close_reason === "manual_admin" || m.close_reason === "moderation" ? "Équipe" : m.close_reason === "auto_completed_after_date" || m.close_reason === "expired" ? "Automatique" : null
	});
	return ev;
}
var fmt = (iso, withTime = false) => iso ? format(new Date(iso), withTime ? "d MMM yyyy à HH:mm" : "d MMM yyyy", { locale: fr }) : null;
var initial = {
	loading: true,
	error: null,
	data: null
};
/** Historique réellement enregistré, chargé à l'ouverture seulement. */
function useDossierHistory(kind, item, enabled) {
	const [state, setState] = (0, import_react.useState)(initial);
	const [nonce, setNonce] = (0, import_react.useState)(0);
	const retry = (0, import_react.useCallback)(() => setNonce((n) => n + 1), []);
	(0, import_react.useEffect)(() => {
		if (!enabled || !item?.id) return;
		let stale = false;
		setState(initial);
		(async () => {
			try {
				const logsP = supabase.from("admin_action_logs").select("action, created_at, note").eq("target_id", item.id).order("created_at", { ascending: true }).limit(200);
				const histP = kind === "sit" ? supabase.from("sit_status_history").select("old_status, new_status, changed_at, changed_by, reason").eq("sit_id", item.id).order("changed_at", { ascending: true }).limit(200) : Promise.resolve({
					data: [],
					error: null
				});
				const [logs, hist] = await Promise.all([logsP, histP]);
				if (logs.error) throw logs.error;
				if (hist.error) throw hist.error;
				const events = buildTimeline([
					...kind === "sit" ? sitFieldEvents(item) : missionFieldEvents(item),
					...statusHistoryEvents(hist.data ?? [], item.user_id),
					...adminLogEvents(logs.data ?? [])
				]);
				if (!stale) setState({
					loading: false,
					error: null,
					data: events
				});
			} catch (e) {
				if (!stale) setState({
					loading: false,
					error: e?.message || "lecture refusée",
					data: null
				});
			}
		})();
		return () => {
			stale = true;
		};
	}, [
		kind,
		item,
		enabled,
		nonce
	]);
	return {
		...state,
		retry
	};
}
function DossierHistory({ kind, item, enabled = true }) {
	const h = useDossierHistory(kind, item, enabled);
	const onlyFields = !!h.data && h.data.every((e) => e.source === "field");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-2",
		"aria-label": "Historique",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "text-sm font-semibold text-muted-foreground uppercase tracking-wide",
			children: "Historique"
		}), h.loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoadingState, { label: "Lecture de l'historique…" }) : h.error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {
			detail: `Historique : ${h.error}`,
			onRetry: h.retry
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [h.data.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: "Aucun événement enregistré pour ce dossier."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
			className: "space-y-2",
			children: h.data.map((e, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-muted-foreground tabular-nums",
						children: fmt(e.at, true)
					}),
					" · ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium",
						children: e.label
					}),
					e.detail && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-muted-foreground",
						children: [", ", e.detail]
					}),
					e.actor && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-xs text-muted-foreground",
						children: [
							" (",
							e.actor,
							")"
						]
					})
				]
			}, `${e.kind}-${e.at}-${i}`))
		}), onlyFields && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground",
			children: "Aucun journal de statut ni d'action de l'équipe pour ce dossier : seules les dates enregistrées sur l'annonce sont connues."
		})] })]
	});
}
/**
* Lot GAR1 (30/11/2026, audit en ligne de /admin/sits-management du même jour,
* « ok go tout » de Jérémie) : ce qu'est une garde pour la page admin Gardes.
*
* Une garde, c'est une annonce qui a eu un gardien accepté. Le statut seul ne
* le dit pas : la tâche auto_archive_past_sits passe une garde terminée en
* « archived » 30 jours après sa fin, et « cancelled » range aussi les annonces
* retirées par leur propriétaire avant toute acceptation. Relevé du 30/11/2026 :
* 14 gardes avec un gardien accepté, la page en montrait 7, plus 8 annonces
* retirées sans gardien.
*
* Module pur : aucune lecture, aucune date implicite (now en paramètre).
*/
/** Statuts lus par la page : les gardes vivent dans ces cinq statuts. */
var GARDE_READ_STATUSES = [
	"confirmed",
	"in_progress",
	"completed",
	"cancelled",
	"archived"
];
/** Statuts qui, dans l'historique, prouvent qu'un gardien a été accepté. */
var CONFIRMED_TRAIL_STATUSES = [
	"confirmed",
	"in_progress",
	"completed"
];
/** La ligne est une garde : confirmée, en cours, terminée, ou close après une acceptation. */
function isGardeRow(sit, facts) {
	if (sit.status === "confirmed" || sit.status === "in_progress" || sit.status === "completed") return true;
	if (sit.status === "cancelled") {
		if (sit.hidden_by) return false;
		return facts.hasSitter || facts.wentConfirmed;
	}
	if (sit.status === "archived") return facts.hasSitter || facts.wentConfirmed;
	return false;
}
/** Où en est la garde dans le temps, pour le tri, le filtre et la colonne « Déroulé ». */
function gardePhase(sit, hasSitter, now = /* @__PURE__ */ new Date()) {
	if (sit.status === "cancelled") return "cancelled";
	if (sit.status === "archived") return hasSitter ? "completed" : "cancelled";
	if (sit.status === "completed") return "completed";
	if (sit.end_date && isPastDay(sit.end_date, now)) return "overdue";
	if (!sit.start_date || (daysFromToday(sit.start_date, now) ?? 0) > 0) return "upcoming";
	return "in_progress";
}
var PHASE_LABELS = {
	overdue: "Dates passées",
	in_progress: "En cours",
	upcoming: "À venir",
	completed: "Terminée",
	cancelled: "Annulée"
};
function gardeFilterMatches(filter, phase) {
	if (filter === "all") return true;
	if (filter === "confirmed") return phase === "upcoming";
	if (filter === "in_progress") return phase === "in_progress" || phase === "overdue";
	if (filter === "completed") return phase === "completed";
	if (filter === "cancelled") return phase === "cancelled";
	return true;
}
var PHASE_RANK = {
	overdue: 0,
	in_progress: 1,
	upcoming: 2,
	completed: 3,
	cancelled: 4
};
/**
* Ordre de lecture : dates passées encore ouvertes, en cours, à venir (la plus
* proche d'abord), terminées (la plus récente d'abord), annulées en dernier.
*/
function compareGardes(a, b) {
	const r = PHASE_RANK[a.phase] - PHASE_RANK[b.phase];
	if (r !== 0) return r;
	if (a.phase === "upcoming") return compareCalendarDates(a.start_date, b.start_date);
	if (a.phase === "completed" || a.phase === "in_progress" || a.phase === "overdue") return -compareCalendarDates(a.end_date, b.end_date);
	const at = new Date(a.cancelled_at || a.updated_at || 0).getTime();
	return new Date(b.cancelled_at || b.updated_at || 0).getTime() - at;
}
/** France et outre-mer (Polynésie française, Réunion…) comptent en France. */
function isFrenchCountry(code) {
	return FRENCH_COUNTRY_CODES.includes((code || "FR").toUpperCase());
}
/** Relances automatiques d'avis (send-avis-j1, j5, j10, j20), jour de fin + N. */
var REVIEW_FOLLOWUPS = [
	{
		day: 1,
		flag: "review_j1_sent"
	},
	{
		day: 5,
		flag: "review_j5_sent"
	},
	{
		day: 10,
		flag: "review_j10_sent"
	},
	{
		day: 20,
		flag: "review_j20_sent"
	}
];
var frDay = (d) => d.toLocaleDateString("fr-FR", {
	day: "numeric",
	month: "short"
});
function plusDays(day, n) {
	const d = calendarDate(day);
	d.setDate(d.getDate() + n);
	return d;
}
/**
* Phrase « Avis » d'une garde. Avant la fin : le jour de la première demande.
* Après : les relances faites et la prochaine, ou leur fin. Rien quand les deux
* avis sont là.
*/
function reviewFollowupLine(sit, phase, rev) {
	if (phase === "cancelled" || !sit.end_date) return null;
	if (phase === "upcoming" || phase === "in_progress") return `Demande d'avis le ${frDay(plusDays(sit.end_date, 1))}`;
	if (rev.owner && rev.sitter) return null;
	const sent = REVIEW_FOLLOWUPS.filter((f) => sit[f.flag] === true).map((f) => `J+${f.day}`);
	const next = REVIEW_FOLLOWUPS.find((f) => sit[f.flag] !== true);
	const done = sent.length ? `Relances ${sent.join(", ")} envoyées.` : "";
	if (!next) return `${done} Relances automatiques terminées.`.trim();
	const day = frDay(plusDays(sit.end_date, next.day));
	return `${done} Prochaine relance J+${next.day}, le ${day}${day.endsWith(".") ? "" : "."}`.trim();
}
/** Les relances automatiques sont toutes parties et un avis manque : le geste revient à l'équipe. */
function reviewNeedsTeam(sit, phase, rev) {
	if (phase !== "completed" || rev.owner && rev.sitter) return false;
	return REVIEW_FOLLOWUPS.every((f) => sit[f.flag] === true);
}
/** Avis manquant 14 jours au moins après la fin, gardes archivées comprises. */
function isReviewMissingAfter14Days(sit, phase, rev, now = /* @__PURE__ */ new Date()) {
	if (phase !== "completed" || !sit.end_date) return false;
	if (rev.owner && rev.sitter) return false;
	return -(daysFromToday(sit.end_date, now) ?? 0) >= 14;
}
var AdminSitsManagement = () => {
	const navigate = useNavigate$1();
	const isMobile = useIsMobile();
	const [sits, setSits] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [filterStatus, setFilterStatus] = (0, import_react.useState)("all");
	const [search, setSearch] = (0, import_react.useState)("");
	const [filterCountry, setFilterCountry] = (0, import_react.useState)("all");
	const [sitters, setSitters] = (0, import_react.useState)({});
	const [reviews, setReviews] = (0, import_react.useState)({});
	const [statsBySit, setStatsBySit] = (0, import_react.useState)({});
	const [cancelModal, setCancelModal] = (0, import_react.useState)({
		open: false,
		id: "",
		type: "",
		reason: ""
	});
	const [cancelling, setCancelling] = (0, import_react.useState)(false);
	const [forceCompleteModal, setForceCompleteModal] = (0, import_react.useState)({
		open: false,
		sit: null
	});
	const [forcingComplete, setForcingComplete] = (0, import_react.useState)(false);
	const [writeTarget, setWriteTarget] = (0, import_react.useState)(null);
	const [selectedSit, setSelectedSit] = (0, import_react.useState)(null);
	const [sheetOpen, setSheetOpen] = (0, import_react.useState)(false);
	const [sheetApplications, setSheetApplications] = (0, import_react.useState)([]);
	const [sheetAppsLoading, setSheetAppsLoading] = (0, import_react.useState)(false);
	const [sheetStats, setSheetStats] = (0, import_react.useState)(null);
	const [showAllApps, setShowAllApps] = (0, import_react.useState)(false);
	const [loadError, setLoadError] = (0, import_react.useState)(null);
	const [transitionConfirm, setTransitionConfirm] = (0, import_react.useState)(null);
	const sitsSeq = (0, import_react.useRef)(createSeqGuard());
	/**
	* Lot GAR1 : une garde est une annonce qui a eu un gardien accepté, quel que
	* soit son statut (gardesScope.isGardeRow). Trois lectures : les annonces des
	* cinq statuts, le gardien accepté de chacune, et l'historique des annulées
	* et archivées (passage par « confirmée »). Le filtre se fait à l'écran.
	*/
	const fetchSits = (0, import_react.useCallback)(async () => {
		const token = sitsSeq.current.next();
		setLoading(true);
		setLoadError(null);
		try {
			const { rows } = await fetchAllRows((from, to) => supabase.from("sits").select("*, owner:profiles!sits_user_id_fkey(first_name, last_name, avatar_url, city)").in("status", GARDE_READ_STATUSES).order("created_at", { ascending: false }).order("id", { ascending: true }).range(from, to));
			if (!sitsSeq.current.isCurrent(token)) return;
			const map = {};
			const ids = rows.map((r) => r.id);
			if (ids.length) {
				const { data, error } = await supabase.rpc("admin_get_accepted_sitters", { p_sit_ids: ids });
				if (error) throw error;
				(data || []).forEach((a) => {
					map[a.sit_id] = {
						name: `${a.first_name || ""} ${a.last_name || ""}`.trim(),
						firstName: (a.first_name || "").trim(),
						avatar: a.avatar_url,
						id: a.sitter_id
					};
				});
			}
			const closedIds = rows.filter((r) => r.status === "cancelled" || r.status === "archived").map((r) => r.id);
			const confirmedTrail = /* @__PURE__ */ new Set();
			if (closedIds.length) {
				const { data, error } = await supabase.from("sit_status_history").select("sit_id").in("sit_id", closedIds).in("new_status", CONFIRMED_TRAIL_STATUSES);
				if (error) throw error;
				(data || []).forEach((h) => confirmedTrail.add(h.sit_id));
			}
			if (!sitsSeq.current.isCurrent(token)) return;
			const now = /* @__PURE__ */ new Date();
			setSitters(map);
			setSits(rows.filter((d) => isGardeRow(d, {
				hasSitter: !!map[d.id],
				wentConfirmed: confirmedTrail.has(d.id)
			})).map((d) => ({
				...d,
				_type: "sit",
				phase: gardePhase(d, !!map[d.id], now)
			})));
		} catch (e) {
			if (!sitsSeq.current.isCurrent(token)) return;
			console.error("[admin-sits] chargement", e);
			setLoadError(`Les gardes n'ont pas pu être chargées : ${e?.message || "erreur serveur"}.`);
		}
		setLoading(false);
	}, []);
	(0, import_react.useEffect)(() => {
		fetchSits();
	}, [fetchSits]);
	(0, import_react.useEffect)(() => {
		if (!sits.length) return;
		const ids = sits.filter((s) => s._type === "sit").map((s) => s.id);
		if (!ids.length) return;
		supabase.from("reviews").select("sit_id, reviewer_id, reviewee_id, review_type").in("sit_id", ids).then(({ data }) => {
			const map = {};
			data?.forEach((r) => {
				if (!map[r.sit_id]) map[r.sit_id] = {
					owner: false,
					sitter: false
				};
				if (r.review_type === "garde") if (r.reviewer_id === sits.find((s) => s.id === r.sit_id)?.user_id) map[r.sit_id].owner = true;
				else map[r.sit_id].sitter = true;
			});
			setReviews(map);
		});
	}, [sits]);
	(0, import_react.useEffect)(() => {
		if (!sits.length) {
			setStatsBySit({});
			return;
		}
		const ids = sits.map((s) => s.id);
		supabase.rpc("admin_get_sits_stats", { p_sit_ids: ids }).then(({ data, error }) => {
			if (error) {
				console.error("admin_get_sits_stats:", error);
				return;
			}
			const map = {};
			(data || []).forEach((r) => {
				map[r.sit_id] = {
					views: Number(r.view_count) || 0,
					messages: Number(r.message_count) || 0
				};
			});
			setStatsBySit(map);
		});
	}, [sits]);
	/** Lot GAR1 : déroulé dans le temps, lu sur la phase calculée au chargement (gardesScope.gardePhase). */
	const getTimingStatus = (sit) => {
		const phase = sit.phase ?? gardePhase(sit, !!sitters[sit.id]);
		const variant = phase === "cancelled" || phase === "overdue" ? "destructive" : phase === "in_progress" ? "default" : phase === "completed" ? "secondary" : "outline";
		return {
			label: PHASE_LABELS[phase],
			variant,
			phase
		};
	};
	/** Lot GAR1 : écrire à la partie dont l'avis manque, lien vers le formulaire d'avis. */
	const writeForReview = (sit, role) => {
		const sitter = sitters[sit.id];
		const ownerFirst = (sit.owner?.first_name ?? "").trim();
		const userId = role === "owner" ? sit.user_id : sitter?.id;
		if (!userId) return;
		const first = role === "owner" ? ownerFirst : sitter?.firstName || "";
		const city = displayName(listingCity(sit).city) || null;
		setWriteTarget({
			userId,
			userName: first || (role === "owner" ? "le propriétaire" : "le gardien"),
			sitId: sit.id,
			channel: "email",
			link: {
				linkLabel: "Déposer mon avis",
				linkUrl: `https://guardiens.fr/review/${sit.id}`
			},
			drafts: memberMessageDrafts("review_missing", {
				name: first,
				city,
				otherName: role === "owner" ? sitter?.firstName : ownerFirst,
				reviewRole: role
			}),
			context: { lines: [`${sit.title || "Garde sans titre"}${city ? `, ${city}` : ""}.`, reviewFollowupLine(sit, "completed", reviews[sit.id] || {
				owner: false,
				sitter: false
			}) || ""].filter(Boolean) }
		});
	};
	const forceComplete = async (sit) => {
		setForcingComplete(true);
		const { error } = await supabase.from("sits").update({ status: "completed" }).eq("id", sit.id);
		if (error) {
			toast.error(error.message || "Erreur");
			setForcingComplete(false);
			return;
		}
		const { data: userData } = await supabase.auth.getUser();
		const adminId = userData.user?.id;
		if (adminId) await supabase.from("admin_action_logs").insert({
			admin_id: adminId,
			action: "force_complete_garde",
			target_type: "garde",
			target_id: sit.id,
			metadata: {
				title: sit.title ?? null,
				owner_id: sit.user_id ?? null,
				previous_status: sit.status ?? null,
				start_date: sit.start_date ?? null,
				end_date: sit.end_date ?? null
			}
		});
		toast.success("Garde marquée terminée");
		setForcingComplete(false);
		setForceCompleteModal({
			open: false,
			sit: null
		});
		fetchSits();
	};
	const handleCancel = async () => {
		const sit = sits.find((s) => s.id === cancelModal.id);
		if (!sit) return;
		setCancelling(true);
		const { data: userData } = await supabase.auth.getUser();
		const adminId = userData.user?.id;
		if (!adminId) {
			toast.error("Session admin introuvable.");
			setCancelling(false);
			return;
		}
		const { data: touched, error } = await supabase.from("sits").update(cancelGardeUpdate(adminId, cancelModal.reason, (/* @__PURE__ */ new Date()).toISOString())).eq("id", cancelModal.id).select("id");
		if (error || !touched?.length) {
			toast.error(error ? `Annulation impossible : ${error.message}` : "Annulation refusée : aucune garde modifiée.");
			setCancelling(false);
			return;
		}
		const body = `La garde "${sit.title}" a été annulée. Motif : ${cancelModal.reason.trim()}`;
		const recipients = [sit.user_id, sitters[sit.id]?.id].filter(Boolean);
		const failed = [];
		for (const uid of recipients) {
			const { error: nErr } = await supabase.from("notifications").insert({
				user_id: uid,
				type: "sit_cancelled",
				title: "Garde annulée par l'équipe",
				body,
				link: `/sits/${sit.id}`
			});
			if (nErr) failed.push(nErr.message);
		}
		await supabase.from("admin_action_logs").insert({
			admin_id: adminId,
			action: "cancel_garde",
			target_type: "garde",
			target_id: sit.id,
			note: cancelModal.reason.trim(),
			metadata: {
				previous_status: sit.status ?? null,
				notified: recipients.length - failed.length
			}
		});
		if (failed.length) toast.error(`Garde annulée, mais ${failed.length} notification${failed.length > 1 ? "s" : ""} non envoyée${failed.length > 1 ? "s" : ""}.`);
		else toast.success("Garde annulée");
		setCancelling(false);
		setCancelModal({
			open: false,
			id: "",
			type: "",
			reason: ""
		});
		fetchSits();
	};
	const openSitSheet = async (sit) => {
		setSelectedSit(sit);
		setSheetOpen(true);
		setShowAllApps(false);
		setSheetAppsLoading(true);
		setSheetStats(null);
		const [appsRes, statsRes] = await Promise.all([supabase.rpc("admin_get_sit_applications", { p_sit_id: sit.id }), supabase.rpc("admin_get_sit_stats", { p_sit_id: sit.id })]);
		const data = (appsRes.data || []).map((r) => ({
			id: r.id,
			status: r.status,
			created_at: r.created_at,
			sitter_id: r.sitter_id,
			sitter: {
				first_name: r.sitter_first_name,
				avatar_url: r.sitter_avatar_url
			}
		}));
		setSheetApplications(data);
		setSheetAppsLoading(false);
		const s = statsRes.data?.[0];
		if (s) setSheetStats({
			view_count: Number(s.view_count) || 0,
			message_count: Number(s.message_count) || 0,
			conversation_count: Number(s.conversation_count) || 0
		});
	};
	const handleSheetTransition = async (newStatus) => {
		if (!selectedSit) return;
		const { data: touched, error } = await supabase.from("sits").update({ status: newStatus }).eq("id", selectedSit.id).select("id");
		if (error || !touched?.length) {
			toast.error(error ? `Erreur : ${error.message}` : "Mise à jour refusée : aucune garde modifiée.");
			return;
		}
		const { data: userData } = await supabase.auth.getUser();
		if (userData.user?.id) {
			const { error: logErr } = await supabase.from("admin_action_logs").insert({
				admin_id: userData.user.id,
				action: newStatus === "in_progress" ? "mark_garde_in_progress" : "mark_garde_completed",
				target_type: "garde",
				target_id: selectedSit.id,
				metadata: { previous_status: selectedSit.status ?? null }
			});
			if (logErr) console.error("admin_action_logs transition", logErr);
		}
		setTransitionConfirm(null);
		toast.success(newStatus === "in_progress" ? "Garde marquée en cours" : "Garde marquée terminée");
		setSelectedSit((prev) => prev ? {
			...prev,
			status: newStatus
		} : null);
		fetchSits();
	};
	const getStatusBadge = (status) => {
		const label = APPLICATION_STATUS_LABELS[status] ?? `Statut ${status}`;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
			variant: status === "accepted" ? "default" : status === "rejected" ? "destructive" : status === "withdrawn" || status === "cancelled" ? "secondary" : "outline",
			children: label
		});
	};
	const overdueConfirmed = sits.filter((s) => isOverdueGarde(s));
	const missingReviews14d = sits.filter((s) => isReviewMissingAfter14Days(s, s.phase, reviews[s.id] || {
		owner: false,
		sitter: false
	}));
	const cancelledThisWeekCount = countCancelledThisWeek(sits);
	const filtered = sits.filter((s) => {
		if (!gardeFilterMatches(filterStatus, s.phase)) return false;
		if (filterCountry === "fr" && !isFrenchCountry(s.country)) return false;
		if (filterCountry === "intl" && isFrenchCountry(s.country)) return false;
		if (filterCountry !== "all" && filterCountry !== "fr" && filterCountry !== "intl" && (s.country || "FR") !== filterCountry) return false;
		if (!search) return true;
		const q = search.toLowerCase();
		return s.title?.toLowerCase().includes(q) || s.owner?.first_name?.toLowerCase().includes(q) || s.owner?.last_name?.toLowerCase().includes(q) || s.owner?.city?.toLowerCase().includes(q) || listingCity(s).city?.toLowerCase().includes(q) || sitters[s.id]?.name?.toLowerCase().includes(q);
	}).sort(compareGardes);
	const availableCountries = Array.from(new Set(sits.map((s) => s.country || "FR").filter(Boolean))).sort();
	const intlSitsCount = sits.filter((s) => !isFrenchCountry(s.country)).length;
	/** Lot GAR1 : état du dossier. Une annulée dit le motif sans répéter le badge du déroulé ; une archivée dit pourquoi elle a quitté les listes. */
	const dossierBlock = (sit) => {
		const dossier = resolveSitStatusBadge(sit.status);
		if (sit.status === "cancelled") {
			const precise = sitSituation(sit);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[11px] text-muted-foreground",
				children: precise.label === "Annulée, motif non renseigné" ? "Motif et auteur non renseignés" : [precise.label, precise.detail].filter(Boolean).join(", ")
			});
		}
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
			variant: dossier.variant,
			children: dossier.label
		}), sit.status === "archived" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[11px] text-muted-foreground mt-0.5",
			children: "Retirée des listes 30 jours après la fin"
		})] });
	};
	/** Lot GAR1 : avis reçus et relances, ou jour de la première demande. */
	const reviewsBlock = (sit) => {
		const rev = reviews[sit.id] || {
			owner: false,
			sitter: false
		};
		if (sit.phase === "cancelled") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-muted-foreground",
			children: "Sans objet, garde annulée"
		});
		if (sit.phase === "completed") {
			const line = reviewFollowupLine(sit, sit.phase, rev);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: reviewReceivedLabel("owner", rev.owner) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: reviewReceivedLabel("sitter", rev.sitter) }),
				line && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-muted-foreground mt-0.5",
					children: line
				})
			] });
		}
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-muted-foreground",
			children: reviewFollowupLine(sit, sit.phase, rev) ?? "·"
		});
	};
	const datesLabel = (sit) => `${sit.start_date ? format(calendarDate(sit.start_date), "d MMM", { locale: fr }) : "·"} → ${sit.end_date ? format(calendarDate(sit.end_date), "d MMM yy", { locale: fr }) : "·"}`;
	const visibleApps = showAllApps ? sheetApplications : sheetApplications.slice(0, 3);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
				title: "Gardes",
				description: "Gardes après acceptation : propriétaire et gardien, déroulé dans le temps, avis."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted-foreground mt-1",
				children: [
					"Pour les annonces publiées (en recherche de gardien), les brouillons et les statistiques de trafic, consultez l'onglet",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => navigate("/admin/listings"),
						className: "font-medium text-foreground underline hover:text-primary transition-colors",
						children: "Annonces"
					}),
					"."
				]
			})] }),
			(overdueConfirmed.length > 0 || missingReviews14d.length > 0 || cancelledThisWeekCount > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					overdueConfirmed.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						className: "border-warning-border bg-warning-soft",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "p-3 flex items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-5 w-5 text-warning shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm flex-1",
								children: [
									overdueConfirmed.length,
									" garde",
									overdueConfirmed.length > 1 ? "s" : "",
									" avec dates passées, encore confirmée",
									overdueConfirmed.length > 1 ? "s" : "",
									" ou en cours"
								]
							})]
						})
					}),
					missingReviews14d.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						className: "border-warning-border bg-warning-soft",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "p-3 flex items-center gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "h-5 w-5 text-warning shrink-0" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm flex-1",
									children: [
										missingReviews14d.length,
										" garde",
										missingReviews14d.length > 1 ? "s" : "",
										" avec un avis manquant 14 jours après la fin, gardes archivées comprises"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									size: "sm",
									"data-testid": "gardes-reviews-missing-show",
									onClick: () => setFilterStatus("completed"),
									children: "Voir les terminées"
								})
							]
						})
					}),
					cancelledThisWeekCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						className: "border-warning-border bg-warning-soft",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "p-3 flex items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-5 w-5 text-warning shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm flex-1",
								children: [
									cancelledThisWeekCount,
									" annulation",
									cancelledThisWeekCount > 1 ? "s" : "",
									" cette semaine"
								]
							})]
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row gap-3 flex-wrap",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative flex-1 min-w-[200px]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							placeholder: "Rechercher…",
							value: search,
							onChange: (e) => setSearch(e.target.value),
							className: "pl-9"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: filterStatus,
						onValueChange: setFilterStatus,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							className: "w-[200px]",
							"aria-label": "Où en est la garde",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "all",
								children: "Toutes les gardes"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "confirmed",
								children: "À venir"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "in_progress",
								children: "En cours"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "completed",
								children: "Terminées"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "cancelled",
								children: "Annulées"
							})
						] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: filterCountry,
						onValueChange: setFilterCountry,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							className: "w-[200px]",
							"aria-label": "Pays",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Pays" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
								value: "all",
								children: ["Tous pays ", intlSitsCount > 0 ? `(${intlSitsCount} hors FR)` : ""]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "fr",
								children: "France uniquement"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "intl",
								children: "Hors France"
							}),
							availableCountries.filter((c) => c !== "FR").map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: c,
								children: getCountryName(c)
							}, c))
						] })]
					})
				]
			}),
			isMobile ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				"data-testid": "garde-cards",
				children: loadError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "alert",
					className: "text-center py-8 text-destructive",
					children: loadError
				}) : loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-center py-8 text-muted-foreground",
					children: "Chargement…"
				}) : filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-center py-8 text-muted-foreground",
					children: "Aucune garde"
				}) : filtered.map((sit) => {
					const timing = getTimingStatus(sit);
					const sitter = sitters[sit.id];
					const city = displayName(listingCity(sit).city);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						"data-testid": "garde-card",
						className: canForceEnd(sit) ? "border-warning-border" : void 0,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "p-4 space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: timing.variant,
										children: timing.label
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs text-muted-foreground",
										children: datesLabel(sit)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: listingLiveUrl(sit) ?? `/sits/${sit.id}`,
									target: "_blank",
									rel: "noopener",
									className: "block font-medium line-clamp-2 underline-offset-2 hover:underline",
									children: sit.title || "Sans titre"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-muted-foreground",
									children: [
										displayName(sit.owner?.first_name) || "Propriétaire",
										sitter?.id ? ` avec ${displayName(sitter.firstName || sitter.name)}` : sit.phase === "cancelled" ? ", gardien retiré" : "",
										city ? ` · ${city}` : ""
									]
								}),
								sit.status === "cancelled" && dossierBlock(sit),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs",
									children: reviewsBlock(sit)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									className: "w-full min-h-11",
									onClick: () => openSitSheet(sit),
									children: "Voir le dossier"
								})
							]
						})
					}, sit.id);
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-lg border bg-card overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Annonce" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Propriétaire" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Gardien" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Ville" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Dates" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Activité" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-right whitespace-nowrap",
						children: "Vues · msg"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Déroulé dans le temps" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "État du dossier" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Avis" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-right sticky right-0 bg-card",
						children: "Actions"
					})
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: loadError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 11,
					role: "alert",
					className: "text-center py-8 text-destructive",
					children: loadError
				}) }) : loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 11,
					className: "text-center py-8 text-muted-foreground",
					children: "Chargement…"
				}) }) : filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 11,
					className: "text-center py-8 text-muted-foreground",
					children: "Aucune garde"
				}) }) : filtered.map((sit) => {
					const timing = getTimingStatus(sit);
					const sitter = sitters[sit.id];
					const isOverdue = canForceEnd(sit);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
						className: `transition-colors hover:bg-muted/50 ${isOverdue ? "bg-warning-soft/50" : ""}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "font-medium min-w-[180px] max-w-[220px]",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: listingLiveUrl(sit) ?? `/sits/${sit.id}`,
									target: "_blank",
									rel: "noopener",
									title: sit.title || "Sans titre",
									"data-testid": "garde-title-link",
									className: "line-clamp-2 hover:underline underline-offset-2",
									children: sit.title || "Sans titre"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "text-sm",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: `/gardiens/${sit.user_id}?tab=proprio`,
									target: "_blank",
									rel: "noopener",
									className: "flex items-center gap-2 hover:underline underline-offset-2",
									"data-testid": "garde-owner-link",
									children: [sit.owner?.avatar_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: avatarImageUrl(sit.owner.avatar_url, 20),
										alt: "",
										className: "w-5 h-5 rounded-full object-cover"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: displayName(`${sit.owner?.first_name ?? ""} ${sit.owner?.last_name ?? ""}`) || "·" })]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "text-sm",
								children: sitter?.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: `/gardiens/${sitter.id}`,
									target: "_blank",
									rel: "noopener",
									className: "flex items-center gap-2 hover:underline underline-offset-2",
									"data-testid": "garde-sitter-link",
									children: [sitter.avatar && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: avatarImageUrl(sitter.avatar, 20),
										alt: "",
										className: "w-5 h-5 rounded-full object-cover"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: displayName(sitter.name) })]
								}) : sit.phase === "cancelled" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted-foreground",
									children: "Gardien retiré"
								}) : "·"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "text-sm text-muted-foreground",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: displayName(listingCity(sit).city) || "·" }),
										listingCity(sit).fromOwner && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px]",
											title: "Ville du profil du propriétaire",
											children: "(profil)"
										}),
										sit.country && sit.country !== "FR" && !isFrenchCountry(sit.country) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
											variant: "outline",
											className: "text-[10px] px-1.5 py-0",
											children: getCountryName(sit.country)
										})
									]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "text-sm text-muted-foreground whitespace-nowrap",
								children: datesLabel(sit)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "text-sm text-muted-foreground whitespace-nowrap",
								children: sit.updated_at ? formatDistanceToNow(new Date(sit.updated_at), {
									addSuffix: true,
									locale: fr
								}) : "·"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
								className: "text-right text-sm font-medium tabular-nums whitespace-nowrap",
								children: [
									statsBySit[sit.id]?.views ?? "·",
									" · ",
									statsBySit[sit.id]?.messages ?? "·"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: timing.variant,
								children: timing.label
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: dossierBlock(sit) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "text-xs max-w-[200px]",
								"data-testid": "garde-reviews-cell",
								children: reviewsBlock(sit)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "text-right sticky right-0 bg-card",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-end gap-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											variant: "ghost",
											size: "icon",
											title: "Voir le dossier",
											"aria-label": "Voir le dossier",
											onClick: () => openSitSheet(sit),
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-4 w-4" })
										}),
										isOverdue && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											variant: "ghost",
											size: "icon",
											title: "Forcer fin",
											onClick: () => setForceCompleteModal({
												open: true,
												sit
											}),
											disabled: forcingComplete && forceCompleteModal.sit?.id === sit.id,
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "h-4 w-4 text-primary" })
										}),
										canCancelGarde(sit) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											variant: "ghost",
											size: "icon",
											title: "Annuler",
											onClick: () => setCancelModal({
												open: true,
												id: sit.id,
												type: sit._type,
												reason: ""
											}),
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-4 w-4 text-destructive" })
										})
									]
								})
							})
						]
					}, sit.id);
				}) })] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: cancelModal.open,
				onOpenChange: (o) => !o && setCancelModal({
					open: false,
					id: "",
					type: "",
					reason: ""
				}),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Annuler cette garde ?" }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: cancelRecipientsLabel(!!sitters[cancelModal.id]?.id) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						value: cancelModal.reason,
						onChange: (e) => setCancelModal((s) => ({
							...s,
							reason: e.target.value
						})),
						placeholder: "Motif d'annulation…",
						rows: 3
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => setCancelModal({
							open: false,
							id: "",
							type: "",
							reason: ""
						}),
						disabled: cancelling,
						children: "Annuler"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "destructive",
						onClick: handleCancel,
						disabled: !cancelModal.reason.trim() || cancelling,
						children: cancelling ? "Annulation…" : "Confirmer l'annulation"
					})] })
				] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
				open: sheetOpen,
				onOpenChange: setSheetOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
					side: "right",
					className: "w-full sm:max-w-md overflow-y-auto",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, {
						className: "text-lg font-semibold",
						children: selectedSit?.title || "Sans titre"
					}) }), selectedSit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 space-y-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-sm font-semibold text-muted-foreground uppercase tracking-wide",
									children: "Récapitulatif"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
												className: "h-8 w-8",
												children: [selectedSit.owner?.avatar_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, { src: selectedSit.owner.avatar_url }) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "h-4 w-4" }) })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-muted-foreground",
												children: "Propriétaire"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm font-medium",
												children: selectedSit.owner?.first_name || "·"
											})] })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
												className: "h-8 w-8",
												children: [sitters[selectedSit.id]?.avatar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, { src: sitters[selectedSit.id].avatar }) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "h-4 w-4" }) })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-muted-foreground",
												children: "Gardien assigné"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm font-medium",
												children: sitters[selectedSit.id]?.name || "·"
											})] })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex h-8 w-8 items-center justify-center rounded-full bg-muted",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "h-4 w-4 text-muted-foreground" })
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-muted-foreground",
												children: "Dates"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-sm font-medium",
												children: [
													selectedSit.start_date ? format(calendarDate(selectedSit.start_date), "d MMM yyyy", { locale: fr }) : "·",
													" → ",
													selectedSit.end_date ? format(calendarDate(selectedSit.end_date), "d MMM yyyy", { locale: fr }) : "·"
												]
											})] })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-lg border p-3 space-y-1 text-sm",
											children: [
												(() => {
													const sx = sitSituation(selectedSit);
													return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-muted-foreground",
															children: "Situation : "
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-medium",
															children: sx.label
														}),
														sx.detail ? `, ${sx.detail}` : ""
													] });
												})(),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-muted-foreground",
													children: "Gardien accepté : "
												}), sitters[selectedSit.id]?.name || "aucun actuellement. Cela ne dit pas si un gardien avait été confirmé auparavant."] }),
												selectedSit.cancelled_at && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-muted-foreground",
													children: "Annulée le : "
												}), format(new Date(selectedSit.cancelled_at), "d MMM yyyy", { locale: fr })] })
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex h-8 w-8 items-center justify-center rounded-full bg-muted",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-4 w-4 text-muted-foreground" })
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex items-center gap-2",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
													variant: getTimingStatus(selectedSit).variant,
													children: getTimingStatus(selectedSit).label
												})
											})]
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Separator, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-sm font-semibold text-muted-foreground uppercase tracking-wide",
									children: "Statistiques"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-3 gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-lg border p-3 text-center",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-2xl font-semibold",
												children: sheetStats?.view_count ?? "·"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-muted-foreground mt-1",
												children: "Vues"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-lg border p-3 text-center",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-2xl font-semibold",
												children: sheetStats?.message_count ?? "·"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-muted-foreground mt-1",
												children: "Messages"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-lg border p-3 text-center",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-2xl font-semibold",
												children: sheetStats?.conversation_count ?? "·"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-muted-foreground mt-1",
												children: "Conversations"
											})]
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Separator, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
									className: "text-sm font-semibold text-muted-foreground uppercase tracking-wide",
									children: [
										"Candidatures (",
										sheetApplications.length,
										")"
									]
								}), sheetAppsLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground py-4 text-center",
									children: "Chargement…"
								}) : sheetApplications.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground py-4 text-center",
									children: "Aucune candidature"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [visibleApps.map((app) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between rounded-lg border p-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => app.sitter_id && navigate(`/gardiens/${app.sitter_id}`),
											disabled: !app.sitter_id,
											className: "flex items-center gap-3 text-left hover:text-primary transition-colors disabled:cursor-not-allowed disabled:hover:text-foreground",
											title: app.sitter_id ? "Voir le profil du gardien" : void 0,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
												className: "h-7 w-7",
												children: [app.sitter?.avatar_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, { src: app.sitter.avatar_url }) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, {
													className: "text-xs",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "h-3 w-3" })
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-sm font-medium underline-offset-2 hover:underline",
												children: app.sitter?.first_name || "·"
											})]
										}), getStatusBadge(app.status)]
									}, app.id)), sheetApplications.length > 3 && !showAllApps && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										variant: "ghost",
										size: "sm",
										className: "w-full text-primary",
										onClick: () => setShowAllApps(true),
										children: [
											"Afficher toutes (",
											sheetApplications.length,
											")",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-4 w-4 ml-1" })
										]
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Separator, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DossierHistory, {
								kind: "sit",
								item: selectedSit,
								enabled: sheetOpen
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Separator, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-sm font-semibold text-muted-foreground uppercase tracking-wide",
										children: "Actions"
									}),
									selectedSit.status === "confirmed" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										className: "w-full",
										onClick: () => setTransitionConfirm("in_progress"),
										children: "Marquer en cours"
									}),
									selectedSit.status === "in_progress" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										className: "w-full",
										onClick: () => setTransitionConfirm("completed"),
										children: "Marquer terminée"
									}),
									(() => {
										if (selectedSit.status === "confirmed" || selectedSit.status === "in_progress") return null;
										const phase = selectedSit.phase ?? gardePhase(selectedSit, !!sitters[selectedSit.id]);
										const rev = reviews[selectedSit.id] || {
											owner: false,
											sitter: false
										};
										if (!(phase === "completed" && (!rev.owner || !rev.sitter))) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-muted-foreground text-center py-2",
											children: "Cette garde ne demande aucune action."
										});
										const team = reviewNeedsTeam(selectedSit, phase, rev);
										const sitter = sitters[selectedSit.id];
										const ownerFirst = (selectedSit.owner?.first_name ?? "").trim() || "le propriétaire";
										const sitterFirst = sitter?.firstName || "le gardien";
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-2",
											"data-testid": "garde-reviews-actions",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm",
													children: !rev.owner && !rev.sitter ? "Les deux avis restent à déposer." : !rev.owner ? `L'avis de ${ownerFirst} reste à déposer.` : `L'avis de ${sitterFirst} reste à déposer.`
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs text-muted-foreground",
													children: reviewFollowupLine(selectedSit, phase, rev)
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex flex-col gap-2",
													children: [!rev.owner && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
														variant: team ? "default" : "outline",
														className: "w-full min-h-11",
														"data-testid": "garde-write-owner-review",
														onClick: () => writeForReview(selectedSit, "owner"),
														children: ["Écrire à ", ownerFirst]
													}), !rev.sitter && sitter?.id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
														variant: team ? "default" : "outline",
														className: "w-full min-h-11",
														"data-testid": "garde-write-sitter-review",
														onClick: () => writeForReview(selectedSit, "sitter"),
														children: ["Écrire à ", sitterFirst]
													})]
												})
											]
										});
									})()
								]
							})
						]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: forceCompleteModal.open,
				onOpenChange: (v) => {
					if (!v && !forcingComplete) setForceCompleteModal({
						open: false,
						sit: null
					});
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogTitle, { children: [
					"Forcer la fin de la garde « ",
					forceCompleteModal.sit?.title ?? "sans titre",
					" » ?"
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, { children: (() => {
					const s = forceCompleteModal.sit;
					const ownerName = s?.owner ? `${s.owner.first_name ?? ""} ${s.owner.last_name ?? ""}`.trim() || null : null;
					const sitterName = s ? sitters[s.id]?.name || null : null;
					const parts = [];
					if (ownerName) parts.push(`Propriétaire : ${ownerName}`);
					if (sitterName) parts.push(`Gardien : ${sitterName}`);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [parts.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block mb-2 text-foreground",
						children: parts.join(" · ")
					}), "Cette action clôt la garde de force en la passant au statut « terminée », même si les dates ou l'accord des deux parties ne sont pas complets. Elle sera tracée dans le journal d'audit."] });
				})() })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
					disabled: forcingComplete,
					children: "Annuler"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					disabled: forcingComplete,
					onClick: (e) => {
						e.preventDefault();
						if (forceCompleteModal.sit) forceComplete(forceCompleteModal.sit);
					},
					children: forcingComplete ? "Clôture…" : "Confirmer la clôture"
				})] })] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WriteToMemberDialog, {
				target: writeTarget,
				onClose: () => setWriteTarget(null)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: !!transitionConfirm,
				onOpenChange: (v) => {
					if (!v) setTransitionConfirm(null);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: transitionConfirm === "in_progress" ? "Marquer cette garde en cours ?" : "Marquer cette garde terminée ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, { children: [
					"« ",
					selectedSit?.title ?? "Sans titre",
					" ». Le changement est enregistré dans le journal d'audit."
				] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Annuler" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					onClick: (e) => {
						e.preventDefault();
						if (transitionConfirm) handleSheetTransition(transitionConfirm);
					},
					children: "Confirmer"
				})] })] })
			})
		]
	});
};
//#endregion
export { AdminSitsManagement as default };
