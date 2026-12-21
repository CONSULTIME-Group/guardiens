import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { i as fetchMyProfile } from "./AuthContext-DiC29hUm.mjs";
import { r as useFeatureFlag } from "./useFeatureFlag-DL25ql65.mjs";
import { r as isArrivalV2Account, t as ARRIVAL_FLAG } from "./arrivalFlag-BLIb7mBX.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useArrivalV2Account-CvTQ1mAm.js
var import_react = /* @__PURE__ */ __toESM(require_react());
/**
* Lot ONB1 : vrai si le compte relève du parcours d'arrivée v2.
*
* Critère principal : compte créé après la bascule du flag arrival_v2
* (même règle que isArrivalV2Account). Critère de secours : le membre a
* cliqué « Faisons connaissance » sur /bienvenue (arrival_welcome_seen_at).
*
* Avant ONB1, seul le second critère comptait : un compte v2 qui n'avait
* pas cliqué le bouton de /bienvenue revoyait l'ancienne modale
* d'onboarding (17 finisseurs v2 sur 22 l'ont revue, 10 l'ont refaite).
*
* `ready` reste faux tant que le profil et le flag ne sont pas lus : les
* consommateurs attendent avant d'afficher l'ancienne modale, ce qui évite
* qu'elle apparaisse une fraction de seconde à un compte v2.
* Lectures : profil partagé (cache my-profile) et flag en cache module.
*/
/** Règle pure, testée à part. */
function resolveArrivalV2Account(flag, profile) {
	if (profile?.arrival_welcome_seen_at) return true;
	return isArrivalV2Account(flag, profile?.created_at ?? null);
}
function useArrivalV2Account(userId) {
	const flag = useFeatureFlag(ARRIVAL_FLAG);
	const [profile, setProfile] = (0, import_react.useState)(null);
	const [profileReady, setProfileReady] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!userId) {
			setProfile(null);
			setProfileReady(false);
			return;
		}
		let cancelled = false;
		setProfileReady(false);
		fetchMyProfile(userId).then(({ data }) => {
			if (cancelled) return;
			setProfile(data ?? null);
			setProfileReady(true);
		}).catch(() => {
			if (!cancelled) setProfileReady(true);
		});
		return () => {
			cancelled = true;
		};
	}, [userId]);
	return {
		isV2: resolveArrivalV2Account(flag, profile),
		ready: !!userId && profileReady && !flag.loading
	};
}
//#endregion
export { useArrivalV2Account as t };
