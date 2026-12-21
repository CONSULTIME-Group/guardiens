//#region node_modules/.nitro/vite/services/ssr/assets/pushSession-CDWD3U3Q.js
/**
* Garde légère de l'appareil push (lot P2b). Le module web-push (4 Ko) n'est
* chargé que lorsqu'il y a réellement un abonnement à nettoyer : un visiteur
* sans abonnement ne le télécharge jamais. Comportement identique à
* reconcilePushSession / cleanupPushOnLogout de src/lib/web-push.ts.
*/
var PUSH_OWNER_KEY = "guardiens_push_device_owner";
async function cleanupPushOnLogoutLazy(userId) {
	try {
		if (!localStorage.getItem("guardiens_push_device_owner")) return;
	} catch {
		return;
	}
	await (await import("./web-push-Bn_dKZg9.mjs").then((n) => n.h).then((n) => n.g)).cleanupPushOnLogout(userId);
}
/**
* Lot N1 : seul un changement de compte nettoie l'appareil. Une session
* perdue (jeton expiré, rafraîchissement échoué) laisse l'abonnement intact :
* le membre le retrouve à sa reconnexion. La déconnexion volontaire passe par
* cleanupPushOnLogoutLazy, pendant que la session est encore valide.
*/
function reconcilePushSessionLazy(userId) {
	try {
		const owner = localStorage.getItem(PUSH_OWNER_KEY);
		if (userId && owner && owner !== userId) setTimeout(() => {
			import("./web-push-Bn_dKZg9.mjs").then((n) => n.h).then((n) => n.g).then((m) => m.cleanupPushOnLogout()).catch(() => {});
		}, 0);
	} catch {}
}
//#endregion
export { cleanupPushOnLogoutLazy as n, reconcilePushSessionLazy as r, PUSH_OWNER_KEY as t };
