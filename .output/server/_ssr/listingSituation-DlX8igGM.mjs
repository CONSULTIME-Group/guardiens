import { n as unpublishReasonAdminLabel, t as UNPUBLISH_REASON_ADMIN_LABELS } from "./unpublishReason-fnedHQUi.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/listingSituation-DlX8igGM.js
/** Résultat déclaré par le propriétaire au retrait (codes connus seulement). */
var WITHDRAW_OUTCOME = {
	found_offline: "Solution trouvée ailleurs",
	found_onplatform: "Gardien trouvé via Guardiens",
	plans_changed: "Dates ou plans changés",
	no_relevant_apps: "Aucune candidature adaptée"
};
function sitBucket(s) {
	switch (s.status) {
		case "draft": return s.unpublished_at ? "withdrawn" : "preparing";
		case "published": return "seeking";
		case "confirmed": return "confirmed";
		case "in_progress": return "in_progress";
		case "completed": return "completed";
		case "expired": return "expired";
		case "archived": return "archived";
		case "cancelled": return s.hidden_by ? "hidden" : "cancelled";
		default: return "unknown";
	}
}
var ARCHIVED_REASON_LABEL = "Retrait / archivage enregistré";
/** Lot SUPPR1 : « Supprimer l'annonce » avec candidatures, candidats prévenus. */
var DELETED_BY_OWNER_LABEL = "Supprimée par le propriétaire";
/** Confirmées, en cours, terminées, archivées : HTTP 200, noindex (PublicSitDetail). */
var CONSULTABLE = {
	visible: true,
	visibility: "Fiche consultable publiquement"
};
function sitSituation(s) {
	const bucket = sitBucket(s);
	const base = {
		visible: false,
		declaredOutcome: null,
		bucket
	};
	switch (bucket) {
		case "preparing": return {
			...base,
			label: "En préparation",
			detail: "Brouillon, aucun retrait enregistré, non visible",
			tone: "outline"
		};
		case "withdrawn": {
			const r = s.last_unpublished_reason;
			const outcome = r ? WITHDRAW_OUTCOME[r] ?? (r in UNPUBLISH_REASON_ADMIN_LABELS ? null : unpublishReasonAdminLabel(r)) : null;
			return {
				...base,
				label: "Retirée par le propriétaire",
				detail: outcome ?? "Motif non renseigné",
				declaredOutcome: outcome,
				tone: "secondary"
			};
		}
		case "seeking": return {
			...base,
			visible: true,
			label: "Cherche un gardien",
			detail: "En ligne",
			tone: "default"
		};
		case "confirmed": return {
			...base,
			...CONSULTABLE,
			label: "Gardien confirmé",
			detail: "Garde à venir",
			tone: "secondary"
		};
		case "in_progress": return {
			...base,
			...CONSULTABLE,
			label: "Garde en cours",
			detail: null,
			tone: "default"
		};
		case "completed": return {
			...base,
			...CONSULTABLE,
			label: "Garde terminée",
			detail: null,
			tone: "secondary"
		};
		case "expired": return {
			...base,
			label: "Expirée",
			detail: "Dates passées, annonce close automatiquement",
			tone: "outline"
		};
		case "archived": return {
			...base,
			...CONSULTABLE,
			label: "Archivée",
			detail: "Retirée des listes",
			tone: "secondary"
		};
		case "hidden": return {
			...base,
			label: "Masquée par l'équipe",
			detail: s.hidden_at ? null : "Date de masquage non renseignée",
			tone: "destructive"
		};
		case "cancelled": {
			const reason = s.cancellation_reason?.trim() || null;
			let who = null;
			if (s.cancelled_by && s.user_id && s.cancelled_by === s.user_id) who = "par le propriétaire";
			else if (s.cancelled_by) who = "par un compte autre que le propriétaire";
			if (!who && !reason) return {
				...base,
				label: "Annulée, motif non renseigné",
				detail: null,
				tone: "outline"
			};
			const actor = who ? `Action ${who}` : "Acteur non enregistré";
			if (reason === "archived") return {
				...base,
				label: ARCHIVED_REASON_LABEL,
				detail: actor,
				tone: "outline"
			};
			if (reason === "deleted_by_owner") return {
				...base,
				label: DELETED_BY_OWNER_LABEL,
				detail: "Candidats prévenus, annonce retirée de ses listes",
				tone: "outline"
			};
			return {
				...base,
				label: who ? `Annulée ${who}` : "Annulée",
				detail: reason ? who ? `Motif : ${reason}` : `Motif : ${reason}, acteur non enregistré` : "Motif non renseigné",
				tone: "outline"
			};
		}
		default: return {
			...base,
			label: `Statut inconnu : ${s.status ?? "non renseigné"}`,
			detail: null,
			tone: "destructive"
		};
	}
}
/** Ordre et libellés de la répartition. Principaux d'abord, secondaires repliés. */
var SIT_BUCKETS_PRIMARY = [
	{
		key: "seeking",
		label: "Cherchent un gardien"
	},
	{
		key: "preparing",
		label: "En préparation"
	},
	{
		key: "withdrawn",
		label: "Retirées par le propriétaire"
	},
	{
		key: "confirmed",
		label: "Gardien confirmé"
	},
	{
		key: "in_progress",
		label: "Gardes en cours"
	}
];
var SIT_BUCKETS_SECONDARY = [
	{
		key: "completed",
		label: "Terminées"
	},
	{
		key: "expired",
		label: "Expirées"
	},
	{
		key: "archived",
		label: "Archivées"
	},
	{
		key: "hidden",
		label: "Masquées par l'équipe"
	},
	{
		key: "cancelled",
		label: "Annulées"
	},
	{
		key: "unknown",
		label: "Statut inconnu"
	}
];
function sitDistribution(rows) {
	const counts = Object.fromEntries([...SIT_BUCKETS_PRIMARY, ...SIT_BUCKETS_SECONDARY].map((b) => [b.key, 0]));
	for (const r of rows) counts[sitBucket(r)] += 1;
	return {
		total: rows.length,
		counts
	};
}
/** Ville affichée : celle de l'annonce, sinon celle du profil, signalée comme telle. */
function listingCity(l) {
	const own = l.city?.trim();
	if (own) return {
		city: own,
		fromOwner: false
	};
	const fallback = l.owner?.city?.trim();
	return fallback ? {
		city: fallback,
		fromOwner: true
	} : {
		city: null,
		fromOwner: false
	};
}
/** Filtres de la page Annonces. Les anciens identifiants restent valides. */
var LISTING_FILTERS = [
	"published",
	"recent",
	"waiting_long",
	"departure_soon",
	"to_staff",
	"awaiting_reply",
	"started_waiting",
	"owner_absent_waiting",
	"ready",
	"preparing",
	"withdrawn",
	"draft",
	"closed",
	"hidden",
	"cancelled_only",
	"cancelled",
	"no_draft",
	"all"
];
var LISTING_FILTER_LABELS = {
	published: "En ligne, cherchent un gardien",
	recent: "Publiées depuis 7 jours",
	to_staff: "Sans candidature depuis 48 h",
	waiting_long: "Candidats en attente depuis plus de 7 jours",
	departure_soon: "Départ sous 14 jours, gardien à confirmer",
	awaiting_reply: "Candidatures sans réponse, garde à venir",
	started_waiting: "Commencées, candidats en attente",
	owner_absent_waiting: "Propriétaire absent, candidats à prévenir",
	ready: "Brouillons prêts à publier",
	preparing: "En préparation",
	withdrawn: "Retirées par le propriétaire",
	draft: "En préparation et retirées",
	closed: "Confirmées, terminées, expirées, archivées",
	hidden: "Masquées par l'équipe",
	cancelled_only: "Annulées",
	cancelled: "Masquées et annulées",
	no_draft: "Tout sauf préparation et retirées",
	all: "Tous les états"
};
/**
* Lot ANN-3 (16/11/2026) : la liste déroulante propose 8 choix. Les filtres
* d'urgence passent par les compteurs en tête de page ; les autres
* identifiants restent valides dans l'adresse (?filter=).
*/
var LISTING_FILTER_MENU = [
	"published",
	"recent",
	"ready",
	"preparing",
	"withdrawn",
	"closed",
	"cancelled",
	"all"
];
/** Périmètre serveur exact de chaque filtre. */
function listingFilterScope(f) {
	switch (f) {
		case "published":
		case "to_staff":
		case "awaiting_reply":
		case "waiting_long":
		case "departure_soon":
		case "started_waiting":
		case "owner_absent_waiting": return { status: "published" };
		case "recent": return { publishedSinceDays: 7 };
		case "ready":
		case "preparing": return {
			status: "draft",
			unpublished: "null"
		};
		case "withdrawn": return {
			status: "draft",
			unpublished: "not_null"
		};
		case "draft": return { status: "draft" };
		case "closed": return { statusIn: [
			"confirmed",
			"in_progress",
			"completed",
			"expired",
			"archived"
		] };
		case "hidden": return {
			status: "cancelled",
			hiddenBy: "not_null"
		};
		case "cancelled_only": return {
			status: "cancelled",
			hiddenBy: "null"
		};
		case "cancelled": return { status: "cancelled" };
		case "no_draft": return { statusNeq: "draft" };
		case "all": return {};
	}
}
/** Fin de journée de la date, en heure locale. */
var endOfDay = (iso) => {
	const d = new Date(iso);
	d.setHours(23, 59, 59, 999);
	return d.getTime();
};
/** Date d'échéance dépassée. Une offre sans échéance n'est jamais périmée. */
function missionDatePassed(m, now = /* @__PURE__ */ new Date()) {
	const t = now.getTime();
	if (m.end_date) return endOfDay(m.end_date) < t;
	if (m.mission_type !== "offre" && m.date_needed && endOfDay(m.date_needed) < t) return true;
	return false;
}
function missionSituation(m, now = /* @__PURE__ */ new Date()) {
	const base = {
		visible: false,
		declaredOutcome: null
	};
	const isOffer = m.mission_type === "offre";
	switch (m.status) {
		case "open":
			if (missionDatePassed(m, now)) return {
				...base,
				visible: true,
				bucket: "open_past_date",
				label: "Date dépassée, toujours ouverte",
				detail: "Aucune clôture enregistrée",
				tone: "outline"
			};
			return {
				...base,
				visible: true,
				bucket: "open",
				label: isOffer ? "Aide proposée" : "Cherche de l'aide",
				detail: "En ligne",
				tone: "default"
			};
		case "in_progress": return {
			...base,
			visible: true,
			bucket: "chosen",
			label: "Personne retenue",
			detail: "En préparation avec un membre",
			tone: "secondary"
		};
		case "completed":
			if (m.close_reason === "manual_admin") return {
				...base,
				bucket: "closed_admin",
				label: "Clôturée par l'équipe",
				detail: "Résultat non renseigné",
				tone: "outline"
			};
			if (m.close_reason === "auto_completed_after_date") return {
				...base,
				bucket: "closed_auto",
				label: "Clôturée automatiquement après la date",
				detail: "Résultat non renseigné",
				tone: "outline"
			};
			if (m.close_reason === "migrated_to_profile") return {
				...base,
				bucket: "migrated",
				label: "Transférée vers le profil du membre",
				detail: null,
				tone: "outline"
			};
			if (m.close_reason === "meetup_confirmed") return {
				...base,
				bucket: "closed_member",
				label: "Échange réalisé",
				detail: "Rencontre confirmée par le membre",
				declaredOutcome: "Rencontre confirmée par le membre",
				tone: "secondary"
			};
			return {
				...base,
				bucket: "closed_unknown",
				label: "Clôturée, résultat non renseigné",
				detail: null,
				tone: "outline"
			};
		case "cancelled":
			if (m.hidden_by) return {
				...base,
				bucket: "hidden",
				label: "Masquée par l'équipe",
				detail: null,
				tone: "destructive"
			};
			if (m.close_reason === "expired") return {
				...base,
				bucket: "expired",
				label: "Expirée",
				detail: "Close automatiquement, sans suite enregistrée",
				tone: "outline"
			};
			if (m.close_reason === "moderation") return {
				...base,
				bucket: "moderated",
				label: "Retirée après signalement",
				detail: null,
				tone: "destructive"
			};
			return {
				...base,
				bucket: "cancelled",
				label: "Annulée, motif non renseigné",
				detail: null,
				tone: "outline"
			};
		default: return {
			...base,
			bucket: "unknown",
			label: `Statut inconnu : ${m.status ?? "non renseigné"}`,
			detail: null,
			tone: "destructive"
		};
	}
}
//#endregion
export { LISTING_FILTER_MENU as a, listingCity as c, sitDistribution as d, sitSituation as f, LISTING_FILTER_LABELS as i, listingFilterScope as l, DELETED_BY_OWNER_LABEL as n, SIT_BUCKETS_PRIMARY as o, LISTING_FILTERS as r, SIT_BUCKETS_SECONDARY as s, ARCHIVED_REASON_LABEL as t, missionSituation as u };
