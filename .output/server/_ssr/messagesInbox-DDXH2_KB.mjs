//#region node_modules/.nitro/vite/services/ssr/assets/messagesInbox-DDXH2_KB.js
/**
* Lots MSG1 et MSG3 (17/12/2026, audit claude/lots/audit-messagerie-16-decembre-2026.md).
*/
/** Pages de la messagerie : écran plein cadre, sans fil d'Ariane ni marge basse. */
var MESSAGES_FULL_HEIGHT_RE = /^\/messages(\/|$)/;
function isMessagesFullHeight(pathname) {
	return MESSAGES_FULL_HEIGHT_RE.test(pathname);
}
/**
* Lot MSG1 : amène le fil au dernier message en ne faisant défiler que lui.
* scrollIntoView faisait défiler la page entière à l'ordinateur.
*/
function scrollThreadToEnd(el, behavior = "auto") {
	if (!el) return;
	const top = el.scrollHeight;
	if (typeof el.scrollTo === "function") el.scrollTo({
		top,
		behavior
	});
	else el.scrollTop = top;
}
var DAY_MS = 864e5;
/**
* Une conversation est archivée quand le membre l'a archivée, ou quand sa
* garde est terminée ou annulée depuis plus de AUTO_ARCHIVE_DAYS jours sans
* message. Un message non lu la garde toujours dans la liste : la pastille
* Messages le compte, la liste doit le montrer.
*/
function isConversationArchived(input, now = Date.now()) {
	if (input.unreadCount > 0) return false;
	if (input.archivedBy.includes(input.userId)) return true;
	if (input.sitStatus !== "completed" && input.sitStatus !== "cancelled") return false;
	const last = input.lastActivityAt ? Date.parse(input.lastActivityAt) : NaN;
	if (!Number.isFinite(last)) return true;
	return now - last > 30 * DAY_MS;
}
//#endregion
export { scrollThreadToEnd as i, isConversationArchived as n, isMessagesFullHeight as r, MESSAGES_FULL_HEIGHT_RE as t };
