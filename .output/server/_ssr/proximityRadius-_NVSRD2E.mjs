import { t as fetchAllRows } from "./fetchAllRows-DXLshja5.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/proximityRadius-_NVSRD2E.js
/** Libellés lisibles, partagés par la réponse admin et le tableau de bord. */
var DRAFT_REMINDER_SKIP_LABELS = {
	draft_no_longer_relevant: "Annonce publiée, retirée, supprimée ou date de début dépassée",
	too_recent: "Brouillon de moins de 24 heures",
	owner_already_published: "Le propriétaire a déjà publié une annonce",
	no_email: "Aucune adresse email sur le compte",
	suppressed: "Adresse en liste de suppression",
	product_emails_off: "Relances désactivées par le propriétaire",
	departure_hold: "Départ annoncé plus tard, relance en attente",
	already_sent_today: "Une relance de brouillon est déjà partie aujourd’hui",
	send_in_progress: "Une relance est déjà en file d’envoi",
	reminder_cap: "Deux relances déjà envoyées",
	reminder_spacing: "Dernière relance il y a moins de 7 jours",
	owner_inactive: "Propriétaire sans visite depuis 30 jours"
};
/** Dernier état connu de chaque clé d'envoi, dans l'ordre chronologique. */
function latestByKey(logs) {
	const byKey = /* @__PURE__ */ new Map();
	for (const [index, log] of [...logs].sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at)).entries()) byKey.set(String(log.metadata?.idempotency_key ?? `legacy-${index}`), log);
	return [...byKey.values()];
}
function draftReminderStageDecision(logs, lastSeen, now = Date.now()) {
	const current = latestByKey(logs);
	if (current.some((l) => l.status === "pending" || l.status === "deferred")) return {
		stage: null,
		reason: "send_in_progress"
	};
	const sent = current.filter((l) => l.status === "sent");
	if (!sent.length) return {
		stage: 1,
		reason: null
	};
	if (sent.length >= 2 || sent.some((l) => Number(l.metadata?.reminder_stage) === 2)) return {
		stage: null,
		reason: "reminder_cap"
	};
	const latest = Math.max(...sent.map((l) => Date.parse(l.created_at)));
	const activity = lastSeen ? Date.parse(lastSeen) : NaN;
	if (!Number.isFinite(latest) || now - latest < 6048e5) return {
		stage: null,
		reason: "reminder_spacing"
	};
	if (!Number.isFinite(activity) || now - activity > 2592e6) return {
		stage: null,
		reason: "owner_inactive"
	};
	return {
		stage: 2,
		reason: null
	};
}
/** Filtre PostgREST de l'historique d'une annonce, clés anciennes comprises
* (reports sans sit_id, relances admin « stale-draft-manual-<id>-<horodatage> »). */
function draftReminderHistoryFilter(sitId) {
	if (!/^[0-9a-f-]{36}$/i.test(sitId)) throw new Error("draft_id_invalid");
	return [
		`metadata->>sit_id.eq.${sitId}`,
		`metadata->>idempotency_key.like.sit-draft-reminder-${sitId}*`,
		`metadata->>idempotency_key.like.stale-draft-manual-${sitId}*`
	].join(",");
}
function draftReminderStillRelevant(sit, today) {
	return Boolean(sit && sit.status === "draft" && !sit.published_at && !sit.unpublished_at && (!sit.start_date || sit.start_date >= today));
}
var ATTRIBUTION_WINDOW_MS = 6048e5;
var MIN_AGE_MS = 864e5;
var UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
function reminderSitId(log) {
	const meta = log.metadata ?? {};
	if (typeof meta.sit_id === "string" && UUID.test(meta.sit_id)) return meta.sit_id;
	const key = typeof meta.idempotency_key === "string" ? meta.idempotency_key : "";
	if (/^(sit-draft-reminder|stale-draft-manual)-/.test(key)) return key.match(UUID)?.[0] ?? null;
	return null;
}
function reminderStage(log) {
	const key = String(log.metadata?.idempotency_key ?? "");
	return Number(log.metadata?.reminder_stage) === 2 || /-2$/.test(key) ? 2 : 1;
}
function reminderSource(log) {
	const key = String(log.metadata?.idempotency_key ?? "");
	return log.metadata?.source === "nudge-stale-draft" || key.startsWith("stale-draft-manual-") ? "admin" : "auto";
}
var within = (at, from) => !!at && !!from && Date.parse(at) >= Date.parse(from) && Date.parse(at) < Date.parse(from) + 6048e5;
/** Calcul pur, testé à part. */
function summarizeDraftConversion(input) {
	const { logs, drafts, sits, now } = input;
	const today = new Date(now).toISOString().slice(0, 10);
	const bySit = /* @__PURE__ */ new Map();
	for (const log of logs) {
		const id = reminderSitId(log);
		if (id) bySit.set(id, [...bySit.get(id) ?? [], log]);
	}
	const reasons = /* @__PURE__ */ new Map();
	let active = 0;
	let eligible = 0;
	for (const d of drafts) {
		if (d.status !== "draft" || d.published_at || d.unpublished_at) continue;
		active++;
		let reason = null;
		if (!draftReminderStillRelevant(d, today)) reason = "draft_no_longer_relevant";
		else if (now - Date.parse(d.created_at) < MIN_AGE_MS) reason = "too_recent";
		else if (input.publishedOwners.has(d.user_id)) reason = "owner_already_published";
		else if (input.productEmails.get(d.user_id) === false) reason = "product_emails_off";
		else {
			const stage = draftReminderStageDecision(bySit.get(d.id) ?? [], input.lastSeen.get(d.user_id) ?? null, now);
			if (stage.stage === null) reason = stage.reason;
		}
		if (reason) reasons.set(reason, (reasons.get(reason) ?? 0) + 1);
		else eligible++;
	}
	const since = input.periodDays ? now - input.periodDays * 864e5 : -Infinity;
	const otherStatuses = {};
	const sentByKey = /* @__PURE__ */ new Map();
	for (const log of logs) {
		if (Date.parse(log.created_at) < since) continue;
		if (log.status !== "sent") {
			otherStatuses[log.status] = (otherStatuses[log.status] ?? 0) + 1;
			continue;
		}
		sentByKey.set(String(log.metadata?.idempotency_key ?? log.id), log);
	}
	const details = [];
	for (const log of sentByKey.values()) {
		const sitId = reminderSitId(log);
		const sit = sitId ? sits.get(sitId) : void 0;
		const publishedAt = sit?.published_at ?? null;
		const afterClick = within(publishedAt, log.first_clicked_at);
		const afterSend = within(publishedAt, log.created_at);
		details.push({
			logId: log.id,
			sitId,
			title: sit?.title ?? null,
			sentAt: log.created_at,
			stage: reminderStage(log),
			source: reminderSource(log),
			deliveredAt: log.delivered_at ?? null,
			clickedAt: log.first_clicked_at ?? null,
			bounced: !!log.bounced_at,
			publishedAt,
			sitDeleted: !!sitId && !sit,
			attributed: afterClick ? "after_click" : afterSend ? "after_send" : null,
			mature: now - Date.parse(log.created_at) >= ATTRIBUTION_WINDOW_MS
		});
	}
	details.sort((a, b) => Date.parse(b.sentAt) - Date.parse(a.sentAt));
	const mature = details.filter((d) => d.mature && d.sitId && !d.sitDeleted);
	const remindedSits = new Set(mature.map((d) => d.sitId));
	const publishedSits = new Set(mature.filter((d) => d.attributed).map((d) => d.sitId));
	const publishedAfterClickSits = new Set(mature.filter((d) => d.attributed === "after_click").map((d) => d.sitId));
	const delivered = details.filter((d) => d.deliveredAt).length;
	const clicked = details.filter((d) => d.clickedAt).length;
	const warnings = [];
	if (input.truncated) warnings.push("Lecture partielle : au moins une liste a atteint la limite de lecture, les chiffres sont incomplets.");
	const unattributed = details.filter((d) => !d.sitId).length;
	if (unattributed) warnings.push(`${unattributed} relance(s) sans annonce identifiable, hors taux.`);
	const sitDeleted = details.filter((d) => d.sitDeleted).length;
	if (sitDeleted) warnings.push(`${sitDeleted} relance(s) vers une annonce supprimée depuis, hors taux.`);
	const immature = details.filter((d) => !d.mature).length;
	if (immature) warnings.push(`${immature} relance(s) de moins de 7 jours : leur effet n'est pas encore mesurable, hors taux.`);
	return {
		stock: {
			active,
			eligible,
			reasons: [...reasons.entries()].sort((a, b) => b[1] - a[1]).map(([reason, count]) => ({
				reason,
				label: reason === "draft_no_longer_relevant" ? "Date de début dépassée" : DRAFT_REMINDER_SKIP_LABELS[reason],
				count
			}))
		},
		campaign: {
			sent: details.length,
			delivered,
			clicked,
			bounced: details.filter((d) => d.bounced).length,
			unattributed,
			sitDeleted,
			matureSent: mature.length,
			immatureSent: immature,
			remindedSits: remindedSits.size,
			publishedSits: publishedSits.size,
			publishedAfterClickSits: publishedAfterClickSits.size,
			conversionRate: remindedSits.size ? publishedSits.size / remindedSits.size : null,
			clickRate: delivered ? clicked / delivered : null,
			otherStatuses
		},
		details,
		warnings
	};
}
function chunks(items, size) {
	const out = [];
	for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
	return out;
}
/** Lectures groupées : journal, brouillons, annonces relancées, propriétaires (aucune lecture par ligne). */
async function loadDraftConversion(client, periodDays, now = Date.now()) {
	const [logs, drafts] = await Promise.all([fetchAllRows((from, to) => client.from("email_send_log").select("id, status, created_at, delivered_at, first_clicked_at, bounced_at, metadata").eq("template_name", "sit-draft-reminder").order("created_at").order("id").range(from, to)), fetchAllRows((from, to) => client.from("sits").select("id, user_id, status, created_at, start_date, published_at, unpublished_at").eq("status", "draft").order("id").range(from, to))]);
	const sitIds = [...new Set(logs.rows.map(reminderSitId).filter((id) => !!id))];
	const owners = [...new Set(drafts.rows.filter((d) => !d.published_at && !d.unpublished_at).map((d) => d.user_id))];
	const sits = /* @__PURE__ */ new Map();
	const publishedOwners = /* @__PURE__ */ new Set();
	const productEmails = /* @__PURE__ */ new Map();
	const lastSeen = /* @__PURE__ */ new Map();
	await Promise.all([
		...chunks(sitIds, 100).map(async (ids) => {
			const { data, error } = await client.from("sits").select("id, title, status, published_at").in("id", ids);
			if (error) throw error;
			for (const row of data ?? []) sits.set(row.id, row);
		}),
		...chunks(owners, 100).map(async (ids) => {
			const [pub, seen] = await Promise.all([client.from("sits").select("user_id").in("user_id", ids).not("published_at", "is", null), client.from("profiles").select("id, last_seen_at").in("id", ids)]);
			if (pub.error) throw pub.error;
			if (seen.error) throw seen.error;
			for (const row of pub.data ?? []) publishedOwners.add(row.user_id);
			for (const row of seen.data ?? []) lastSeen.set(row.id, row.last_seen_at ?? null);
		}),
		...chunks(owners, 500).map(async (ids) => {
			const { data, error } = await client.rpc("admin_draft_email_preferences", { p_owner_ids: ids });
			if (error) throw error;
			for (const row of data ?? []) productEmails.set(row.user_id, row.product_emails);
		})
	]);
	return summarizeDraftConversion({
		logs: logs.rows,
		drafts: drafts.rows,
		sits,
		publishedOwners,
		productEmails,
		lastSeen,
		now,
		periodDays,
		truncated: logs.truncated || drafts.truncated
	});
}
var DRAFT_ATTRIBUTION_LIMITS = "Une publication est rattachée à une relance si elle a lieu dans les 7 jours qui suivent l'envoi. C'est une coïncidence dans le temps, pas une preuve : il n'y a pas de groupe témoin et un propriétaire peut publier sans avoir ouvert l'email. Les clics dépendent du suivi de l'hébergeur d'emails ; « remise » signifie acceptée par la messagerie du destinataire.";
var DRAFT_STOCK_LIMITS = "Admissibles selon les règles vérifiables ici : brouillon de plus de 24 heures, début à venir, propriétaire jamais publié, relances acceptées, deux relances au plus, 7 jours entre elles, visite sous 30 jours. La liste de suppression, un autre email propriétaire dans les 48 heures et une réponse de départ ne sont vérifiés qu'au moment de l'envoi.";
/** Message de l'écran admin après « Relancer », sans adresse email. */
function manualDraftReminderMessage(payload) {
	if (payload?.sent) return payload.stage === 2 ? "Seconde relance envoyée." : "Relance envoyée.";
	const reason = payload?.error ?? "";
	if (reason in DRAFT_REMINDER_SKIP_LABELS) return `Aucun envoi : ${DRAFT_REMINDER_SKIP_LABELS[reason].toLowerCase()}.`;
	if (payload?.outcome === "deferred") return "Envoi différé : plafond de fréquence atteint, il partira plus tard.";
	if (reason === "unsubscribed_category") return "Aucun envoi : relances désactivées par le propriétaire.";
	if (reason === "email_suppressed") return "Aucun envoi : adresse en liste de suppression.";
	if (reason === "account_suspended") return "Aucun envoi : compte suspendu ou inactif.";
	if (reason === "duplicate_idempotency_key") return "Aucun envoi : cette relance est déjà partie.";
	if (reason === "verification_unavailable") return "Vérification impossible pour le moment, rien n'a été envoyé.";
	return "Envoi impossible pour le moment, rien n'a été envoyé.";
}
/**
* Lot ANN-3 (16/11/2026) : quand l'aperçu de diffusion ne cible personne,
* dire pourquoi. Le 16/11, la garde de Montcaret affichait « Aucun gardien
* dans ce rayon » alors que ses 2 gardiens à proximité avaient déjà reçu
* l'annonce (à la publication, ou par une diffusion de moins de 7 jours).
*/
function proximityEmptyText(excludedRecent, radiusKm) {
	const n = Math.max(0, Number(excludedRecent) || 0);
	if (n === 0) return `Aucun gardien dans un rayon de ${radiusKm} km. Élargissez le rayon pour toucher plus de monde.`;
	return `${n > 1 ? `Les ${n} gardiens de ce rayon ont` : "Le gardien de ce rayon a"} déjà reçu cette annonce (à sa publication ou lors d'une diffusion de moins de 7 jours). Élargissez le rayon pour en prévenir d'autres.`;
}
/**
* Rayon des diffusions de proximité, côté interface admin.
*
* Lot P2 (arène du 19/10/2026) : le rayon saisi est plafonné à
* MAX_RADIUS_KM = 1 000 km, seuil de la diffusion nationale du lot Q1
* (NATIONWIDE_RADIUS_KM, supabase/functions/_shared/far-listing.ts) : une
* garde lointaine reste diffusable à tous les gardiens actifs. Au-delà de
* 200 km, l'envoi demande une confirmation explicite du rayon
* (« Diffuser à N km ? »). La borne serveur
* (supabase/functions/_shared/proximity-radius.ts) reste une borne technique
* large ; la déduplication sur 7 jours y protège de la sur-sollicitation.
*/
var MAX_RADIUS_KM = 1e3;
function clampRadiusInput(value) {
	const n = Number(value);
	if (!Number.isFinite(n) || n <= 0) return 30;
	return Math.min(MAX_RADIUS_KM, Math.max(1, n));
}
/** Rayon au-delà de 200 km : confirmation explicite avant l'envoi. */
function needsRadiusConfirmation(radiusKm) {
	return Number(radiusKm) > 200;
}
function radiusConfirmationTitle(radiusKm) {
	return `Diffuser à ${Number(radiusKm).toLocaleString("fr-FR")} km ?`;
}
//#endregion
export { clampRadiusInput as a, loadDraftConversion as c, proximityEmptyText as d, radiusConfirmationTitle as f, MAX_RADIUS_KM as i, manualDraftReminderMessage as l, DRAFT_REMINDER_SKIP_LABELS as n, draftReminderHistoryFilter as o, DRAFT_STOCK_LIMITS as r, draftReminderStageDecision as s, DRAFT_ATTRIBUTION_LIMITS as t, needsRadiusConfirmation as u };
