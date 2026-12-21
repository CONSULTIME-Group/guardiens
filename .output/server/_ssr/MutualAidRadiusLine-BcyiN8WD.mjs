import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { i as fetchMyProfile, m as useAuth } from "./AuthContext-DiC29hUm.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/MutualAidRadiusLine-BcyiN8WD.js
var import_react = /* @__PURE__ */ __toESM(require_react());
require_jsx_runtime();
var radiusLineText = (km) => `Vous recevez les besoins dans un rayon de ${km} km.`;
/**
* Une ligne pour la personne disponible pour un coup de main : son rayon
* actuel et le lien vers le réglage existant.
*/
/** Rayon d'entraide du membre disponible pour aider, sinon null (partagé, lot D1). */
/**
* availableForHelp : undefined = non fourni (lecture du profil habituelle),
* null = le parent charge encore le profil (on attend), true/false = valeur
* déjà lue par le parent (aucune relecture du profil).
*/
function useMutualAidRadiusKm(availableForHelp) {
	const { user } = useAuth();
	const [km, setKm] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!user?.id || availableForHelp === null) return;
		if (availableForHelp === false) {
			setKm(null);
			return;
		}
		let active = true;
		(async () => {
			try {
				if (availableForHelp === void 0) {
					const { data: profile } = await fetchMyProfile(user.id);
					if (!profile?.available_for_help) return;
				}
				const { data } = await supabase.rpc("my_mutual_aid_radius_km");
				if (active && typeof data === "number") setKm(data);
			} catch {}
		})();
		return () => {
			active = false;
		};
	}, [user?.id, availableForHelp]);
	return km;
}
//#endregion
export { useMutualAidRadiusKm as n, radiusLineText as t };
