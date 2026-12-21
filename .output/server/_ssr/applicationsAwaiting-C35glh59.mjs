//#region node_modules/.nitro/vite/services/ssr/assets/applicationsAwaiting-C35glh59.js
/**
* Lot X3a (13/10/2026) : candidatures en attente de décision.
*
* Constat A-03 de l'audit du 13/10 : l'ouverture de la fiche passe les
* candidatures pending en viewed, et pastilles, accueil et liste « À faire »
* ne comptaient que pending. 23 candidatures vues ou en discussion sur
* 9 annonces publiées affichaient une pastille à 0. Les compteurs suivent
* désormais toute candidature qui attend une décision (pending, viewed,
* discussing), « nouvelle » désignant celles jamais ouvertes (pending).
*
* Constats A-05 et B-08 : 26 candidatures ouvertes depuis plus de 7 jours.
* Le propriétaire voit la plus ancienne et son ancienneté, le gardien voit
* depuis quand il attend et ce qu'il peut faire. Aucun email de plus (lot R1).
*
* Logique pure, testée dans src/__tests__/x3a/.
*/
var AWAITING_DECISION_STATUSES = [
	"pending",
	"viewed",
	"discussing"
];
/** Annonces dont les candidatures n'attendent plus aucune décision. */
var CLOSED_SIT_STATUSES = [
	"expired",
	"cancelled",
	"archived",
	"completed"
];
function isAwaitingDecision(status) {
	return AWAITING_DECISION_STATUSES.includes(String(status));
}
/** Jours entiers écoulés depuis une date ISO (0 si absente ou future). */
function daysSince(iso, now = /* @__PURE__ */ new Date()) {
	if (!iso) return 0;
	const t = Date.parse(iso);
	if (!Number.isFinite(t)) return 0;
	return Math.max(0, Math.floor((now.getTime() - t) / 864e5));
}
/**
* Résume les candidatures reçues. `sitStatusById` écarte celles d'annonces
* closes (expirée, annulée, archivée, terminée) ; sans table, aucune n'est
* écartée.
*/
function summarizeAwaiting(apps, sitStatusById, now = /* @__PURE__ */ new Date()) {
	let count = 0;
	let fresh = 0;
	let staleCount = 0;
	let oldest = null;
	let oldestTs = Number.POSITIVE_INFINITY;
	for (const a of apps ?? []) {
		if (!a || !isAwaitingDecision(a.status)) continue;
		if (sitStatusById) {
			const sitStatus = sitStatusById[a.sit_id];
			if (sitStatus && CLOSED_SIT_STATUSES.includes(sitStatus)) continue;
		}
		count++;
		if (a.status === "pending") fresh++;
		const days = daysSince(a.created_at, now);
		if (days >= 7) staleCount++;
		const ts = a.created_at ? Date.parse(a.created_at) : NaN;
		const sortTs = Number.isFinite(ts) ? ts : Number.POSITIVE_INFINITY;
		if (oldest === null || sortTs < oldestTs) {
			oldestTs = sortTs;
			oldest = {
				appId: a.id,
				sitId: a.sit_id,
				days
			};
		}
	}
	return {
		count,
		fresh,
		staleCount,
		oldest
	};
}
/** Table statut par annonce, à partir des annonces du membre. */
function sitStatusMap(sits) {
	const map = {};
	for (const s of sits ?? []) if (s?.id) map[s.id] = s.status;
	return map;
}
/** Lien vers les candidatures de l'annonce concernée, sinon vers la liste. */
function awaitingLink(summary) {
	return summary.oldest ? `/sits/${summary.oldest.sitId}#candidatures` : "/sits";
}
var plural = (n, one, many) => n > 1 ? many : one;
/** Phrase d'accueil propriétaire : nombre en attente, nouvelles, la plus ancienne. */
function awaitingSentence(summary) {
	const { count, fresh, oldest } = summary;
	if (count <= 0) return null;
	let s = `${count} ${plural(count, "candidature attend", "candidatures attendent")} votre réponse`;
	if (fresh > 0 && fresh < count) s += `, dont ${fresh} ${plural(fresh, "nouvelle", "nouvelles")}`;
	s += ".";
	const stale = staleSuffix(oldest?.days ?? 0);
	return stale ? `${s} ${stale}` : s;
}
/** « La plus ancienne attend depuis N jours. » au-delà de 7 jours, sinon null. */
function staleSuffix(days) {
	if (days < 7) return null;
	return `La plus ancienne attend depuis ${days} jours.`;
}
/**
* Côté gardien (B-08) : jours d'attente d'une candidature sans réponse
* (pending ou viewed) sur une annonce encore publiée, au-delà de 7 jours.
*/
function sitterWaitingDays(appStatus, sitStatus, createdAt, now = /* @__PURE__ */ new Date()) {
	if (appStatus !== "pending" && appStatus !== "viewed") return null;
	if (sitStatus !== "published") return null;
	const days = daysSince(createdAt, now);
	return days >= 7 ? days : null;
}
/** Note de la carte gardien : depuis quand, et ce qu'il peut faire. */
function sitterWaitingNote(days) {
	return `En attente de réponse depuis ${days} jours. Vous pouvez écrire au propriétaire ou retirer votre candidature pour en envoyer d'autres.`;
}
//#endregion
export { sitterWaitingDays as a, summarizeAwaiting as c, sitStatusMap as i, awaitingSentence as n, sitterWaitingNote as o, isAwaitingDecision as r, staleSuffix as s, awaitingLink as t };
