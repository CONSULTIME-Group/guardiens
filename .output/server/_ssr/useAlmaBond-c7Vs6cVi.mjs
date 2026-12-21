import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { c as loadAlmaBond } from "./useAlmaEvolution-OtxKF4oC.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useAlmaBond-c7Vs6cVi.js
var import_react = /* @__PURE__ */ __toESM(require_react());
/**
* useAlmaBond, lot A7 : le lien complet avec Alma (stade, date, moments datés,
* prochain pas), lu à la demande.
*
* `enabled` faux : aucune lecture. Le dock l'active hors du tableau de bord ou
* panneau ouvert, la page /alma pour un membre connecté : le budget de
* lectures du tableau de bord (lots P1b, P3) reste intact.
*/
function useAlmaBond(enabled = true) {
	const { user, activeRole } = useAuth();
	const uid = user?.id ?? null;
	const role = activeRole === "owner" ? "owner" : "sitter";
	const completion = typeof user?.profileCompletion === "number" ? user.profileCompletion : 0;
	const [bond, setBond] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!enabled || !uid) return;
		let alive = true;
		setLoading(true);
		loadAlmaBond(uid, role, completion).then((b) => {
			if (alive) setBond(b);
		}).catch(() => {}).finally(() => {
			if (alive) setLoading(false);
		});
		return () => {
			alive = false;
		};
	}, [
		enabled,
		uid,
		role,
		completion
	]);
	return {
		bond: uid ? bond : null,
		loading
	};
}
//#endregion
export { useAlmaBond as t };
