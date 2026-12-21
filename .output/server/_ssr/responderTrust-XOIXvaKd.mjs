import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/responderTrust-XOIXvaKd.js
/**
* Lot E19 : ce qui rassure la personne qui ouvre sa porte, sur la carte de
* réponse (MissionResponseCard) : identité vérifiée et ancienneté, lues dans
* public_profiles (identity_verified, created_at).
*/
/** « Membre depuis octobre 2026 », ou null sans date lisible. */
function memberSinceLabel(iso) {
	if (!iso) return null;
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return null;
	return `Membre depuis ${format(d, "MMMM yyyy", { locale: fr })}`;
}
function responderTrust(responder) {
	return {
		verified: responder?.identity_verified === true,
		memberSince: memberSinceLabel(responder?.created_at ?? null)
	};
}
//#endregion
export { responderTrust as n, memberSinceLabel as t };
