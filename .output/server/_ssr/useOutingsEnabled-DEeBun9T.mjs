import { r as useFeatureFlag } from "./useFeatureFlag-DL25ql65.mjs";
import { t as useAdmin } from "./useAdmin-Ce4K94I0.mjs";
import { t as OUTINGS_FLAG } from "./outingsFlag-p9Wh8PR7.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useOutingsEnabled-DEeBun9T.js
/**
* Lot SORT1 : les sorties sont visibles quand le drapeau est allumé. Tant
* qu'il est éteint, seuls les comptes admin les voient, pour la recette en
* production avant l'ouverture.
*/
function useOutingsEnabled() {
	const flag = useFeatureFlag(OUTINGS_FLAG);
	const admin = useAdmin();
	const flagOn = flag.enabled === true;
	const isAdmin = admin.isAdmin === true;
	return {
		enabled: flagOn || isAdmin,
		loading: flag.loading === true || admin.loading === true,
		preview: !flagOn && isAdmin
	};
}
//#endregion
export { useOutingsEnabled as t };
