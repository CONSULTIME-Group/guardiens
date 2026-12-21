import { l as useHydrated } from "./sink-OAbZut0p.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useShellMode-DnfrtgeK.js
/**
* Source de vérité unique pour choisir la coquille d'une page de contenu.
*
* "public"  : visiteur (aucun token détecté) ou vérification terminée sans
*             session exploitable (token périmé, profil introuvable). Rendu
*             visiteur strictement inchangé, dès le premier paint.
* "app"     : session vérifiée et profil chargé, la coquille authentifiée peut
*             être montée sans nom vide ni rôle neutre.
* "pending" : un token persistant a été détecté (initialisation paresseuse),
*             la vérification est en cours. On ne monte ni l'une ni l'autre,
*             donc aucune permutation de coquille visible.
*/
var useShellMode = () => {
	const { hasSession, authChecked, loading, user, authTimeout } = useAuth();
	if (!useHydrated()) return "public";
	if (user && hasSession) return "app";
	if (authTimeout) return "public";
	if (!hasSession && !authChecked) return "public";
	if (authChecked && !hasSession) return "public";
	if (authChecked && !loading && !user) return "public";
	return "pending";
};
//#endregion
export { useShellMode as t };
