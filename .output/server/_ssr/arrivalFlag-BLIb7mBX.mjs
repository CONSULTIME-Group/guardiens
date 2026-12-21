//#region node_modules/.nitro/vite/services/ssr/assets/arrivalFlag-BLIb7mBX.js
/** Lot 1 : module minimal (aucune dépendance) pour la coquille membre. */
/** Compte concerné par C4 et la suite : même règle que mandatory_affinity_onboarding. */
function isArrivalV2Account(flag, profileCreatedAt) {
	if (!flag.enabled || !flag.appliesSince || !profileCreatedAt) return false;
	return new Date(profileCreatedAt).getTime() >= new Date(flag.appliesSince).getTime();
}
var ARRIVAL_FLAG = "arrival_v2";
/** Une inscription en cours crée par définition un compte après la bascule. */
var arrivalAppliesToNewSignup = (flag) => flag.enabled && !!flag.appliesSince;
//#endregion
export { arrivalAppliesToNewSignup as n, isArrivalV2Account as r, ARRIVAL_FLAG as t };
