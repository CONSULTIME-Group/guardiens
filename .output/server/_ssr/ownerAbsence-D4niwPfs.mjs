//#region node_modules/.nitro/vite/services/ssr/assets/ownerAbsence-D4niwPfs.js
var DAY_MS = 864e5;
/**
* Nombre de jours pleins d'absence quand il dépasse 14, sinon null
* (présent, ou date inconnue).
*/
function ownerAbsentDays(lastSeenAt, now = Date.now()) {
	if (!lastSeenAt) return null;
	const t = new Date(lastSeenAt).getTime();
	if (!Number.isFinite(t)) return null;
	const days = Math.floor((now - t) / DAY_MS);
	return days > 14 ? days : null;
}
function ownerAbsenceLabel(days) {
	return `Propriétaire absent depuis ${days} jours`;
}
//#endregion
export { ownerAbsentDays as n, ownerAbsenceLabel as t };
