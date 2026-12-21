import { n as ownerAbsentDays } from "./ownerAbsence-D4niwPfs.mjs";
import { o as isPastDay, t as calendarDate } from "./calendarDate-DnA-j8WG.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/listingUrgency-n6_lZXD-.js
function isListingToStaff(l, now = /* @__PURE__ */ new Date()) {
	if (l.status !== "published") return false;
	if (l.activeApplications !== 0) return false;
	if (!l.published_at) return false;
	const publishedAt = Date.parse(l.published_at);
	if (!Number.isFinite(publishedAt)) return false;
	if (now.getTime() - publishedAt < 1728e5) return false;
	if (l.start_date && isPastDay(l.start_date, now)) return false;
	return true;
}
function isListingStartedWaiting(l, now = /* @__PURE__ */ new Date()) {
	if (l.status !== "published") return false;
	if (!l.start_date || !isPastDay(l.start_date, now)) return false;
	if (l.end_date) {
		const limit = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 30);
		const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(l.end_date);
		if (m && new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) > limit) return false;
	}
	return typeof l.activeApplications === "number" && l.activeApplications > 0;
}
var DAY = 864e5;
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
/** Jours calendaires entre aujourd'hui et la date (négatif si passée). */
function daysUntil(day, now = /* @__PURE__ */ new Date()) {
	const d = calendarDate(day);
	const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
	return Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - today.getTime()) / DAY);
}
var daysSince = (iso, now) => Math.max(0, Math.floor((now.getTime() - Date.parse(iso)) / DAY));
var plural = (n, one, many) => n > 1 ? many : one;
var dayWord = (n) => `${n} ${plural(n, "jour", "jours")}`;
var frDay = (day) => {
	const d = calendarDate(day);
	return `${d.getDate() === 1 ? "1er" : d.getDate()} ${MONTHS[d.getMonth()]}`;
};
var departure = (n) => n === 0 ? "départ aujourd'hui" : n === 1 ? "départ demain" : `départ dans ${dayWord(n)}`;
var cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
var waitingPhrase = (n, days) => `${n} ${plural(n, "candidat attend", "candidats attendent")} ${days === 0 ? "depuis aujourd'hui" : `depuis ${dayWord(days)}`}`;
/** Phrase, geste et rang d'une annonce. Les annonces hors ligne n'ont pas d'urgence. */
function listingUrgency(l, now = /* @__PURE__ */ new Date()) {
	if (l.status !== "published") return null;
	const waiting = Math.max(0, Number(l.waiting) || 0);
	const waitingDays = waiting > 0 && l.oldestWaitingAt ? daysSince(l.oldestWaitingAt, now) : null;
	const toStart = l.start_date ? daysUntil(l.start_date, now) : null;
	const base = {
		daysToStart: toStart,
		waitingDays
	};
	if (isListingStartedWaiting({
		...l,
		activeApplications: waiting
	}, now) && l.start_date) return {
		...base,
		key: "started",
		rank: 0,
		tone: "urgent",
		gesture: "write_owner",
		chip: "Garde commencée",
		phrase: `Garde commencée le ${frDay(l.start_date)}, ${waitingPhrase(waiting, waitingDays ?? 0)}`
	};
	if (toStart !== null && toStart >= 0 && toStart <= 14) {
		if (waiting === 0 && (Number(l.activeApplications) || 0) === 0) return {
			...base,
			key: "departure_soon",
			rank: 1,
			tone: "urgent",
			gesture: "broadcast",
			chip: cap(departure(toStart)),
			phrase: `${cap(departure(toStart))}, aucune candidature`
		};
		if (waiting > 0) return {
			...base,
			key: "departure_soon",
			rank: 1,
			tone: "urgent",
			gesture: "write_owner",
			chip: cap(departure(toStart)),
			phrase: `${waitingPhrase(waiting, waitingDays ?? 0)}, ${departure(toStart)}`
		};
	}
	if (waiting > 0 && (waitingDays ?? 0) > 7 && (toStart === null || toStart >= 0)) return {
		...base,
		key: "waiting_long",
		rank: 2,
		tone: "late",
		gesture: "write_owner",
		chip: `Attente de ${dayWord(waitingDays ?? 0)}`,
		phrase: waitingPhrase(waiting, waitingDays ?? 0)
	};
	if (isListingToStaff(l, now)) {
		const online = l.published_at ? daysSince(l.published_at, now) : 0;
		return {
			...base,
			key: "no_application",
			rank: 3,
			tone: "late",
			gesture: "broadcast",
			chip: toStart !== null ? cap(departure(toStart)) : "Sans candidature",
			phrase: `Aucune candidature après ${dayWord(online)} en ligne`
		};
	}
	const phrase = waiting > 0 ? `${waiting} ${plural(waiting, "candidature", "candidatures")} en cours, la plus ancienne ${waitingDays ? `il y a ${dayWord(waitingDays)}` : "aujourd'hui"}` : (Number(l.activeApplications) || 0) > 0 ? "Gardien en cours de confirmation" : "Publiée récemment, premières candidatures à venir";
	return {
		...base,
		key: "ok",
		rank: 4,
		tone: "good",
		gesture: "none",
		chip: toStart !== null && toStart >= 0 ? cap(departure(toStart)) : "",
		phrase
	};
}
/** Tri par urgence : rang, puis départ le plus proche, puis attente la plus longue. */
function compareUrgency(a, b) {
	if (!a || !b) return a ? -1 : b ? 1 : 0;
	if (a.rank !== b.rank) return a.rank - b.rank;
	const da = a.daysToStart ?? 9999, db = b.daysToStart ?? 9999;
	if (da !== db) return da - db;
	return (b.waitingDays ?? 0) - (a.waitingDays ?? 0);
}
/** Filtres par compteur, en tête de la page. */
var URGENCY_COUNTERS = [
	{
		filter: "published",
		label: "Toutes les annonces en ligne, les plus urgentes d'abord"
	},
	{
		filter: "waiting_long",
		label: `Candidats en attente depuis plus de 7 jours`
	},
	{
		filter: "departure_soon",
		label: `Départ sous 14 jours, gardien à confirmer`
	},
	{
		filter: "to_staff",
		label: "Aucune candidature après 48 heures"
	},
	{
		filter: "owner_absent_waiting",
		label: "Propriétaire absent, candidats à prévenir"
	},
	{
		filter: "started_waiting",
		label: "Garde commencée, annonce encore en ligne"
	}
];
/** Une annonce compte-t-elle dans le compteur ? Mêmes règles que les phrases. */
function matchesCounter(filter, u, input, now = /* @__PURE__ */ new Date()) {
	if (!u) return false;
	switch (filter) {
		case "published": return true;
		case "waiting_long": return (Number(input.waiting) || 0) > 0 && (u.waitingDays ?? 0) > 7 && (u.daysToStart === null || u.daysToStart >= 0);
		case "departure_soon": return u.key === "departure_soon";
		case "to_staff": return isListingToStaff(input, now);
		case "started_waiting": return u.key === "started";
		case "owner_absent_waiting": return isOwnerAbsentWaiting(input, now);
		default: return false;
	}
}
/**
* Lot ANN-7 : des candidats attendent et le propriétaire ne vient plus
* (dernière visite au-delà de 14 jours, règle de ownerAbsence). Le geste
* utile est alors de prévenir les candidats, pas d'écrire au propriétaire.
*/
function isOwnerAbsentWaiting(input, now = /* @__PURE__ */ new Date()) {
	return (Number(input.waiting) || 0) > 0 && ownerAbsentDays(input.ownerLastSeenAt, now.getTime()) !== null;
}
/**
* Lot ANN-7 : couleur affichée de la phrase. Rouge pour une garde commencée
* ou un départ sous 7 jours ; un départ entre 8 et 14 jours passe en brun,
* comme une longue attente. Le rang et les compteurs ne changent pas.
*/
function urgencyDisplayTone(u) {
	if (u.key === "started") return "urgent";
	if (u.key === "departure_soon") return u.daysToStart !== null && u.daysToStart <= 7 ? "urgent" : "late";
	return u.tone;
}
/** Lot ANN-7 : le repère court ne s'affiche que s'il ajoute une information à la phrase. */
function urgencyChipShown(u) {
	const chip = u.chip.trim();
	if (!chip) return null;
	return u.phrase.toLowerCase().includes(chip.toLowerCase()) ? null : chip;
}
//#endregion
export { isListingToStaff as a, matchesCounter as c, isListingStartedWaiting as i, urgencyChipShown as l, compareUrgency as n, isOwnerAbsentWaiting as o, daysUntil as r, listingUrgency as s, URGENCY_COUNTERS as t, urgencyDisplayTone as u };
