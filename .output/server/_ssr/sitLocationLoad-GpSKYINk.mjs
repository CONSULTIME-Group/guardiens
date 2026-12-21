import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as DEPT_NAMES } from "./departments-DVbRxmXx.mjs";
import { r as sitLocationLabel, t as deptCodeFromPostal } from "./sitLocation-BDwEzkWq.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/sitLocationLoad-GpSKYINk.js
/**
* Calcule le libellé de localisation d'une annonce depuis ses lignes brutes.
* Une seule lecture de `departements` (nom, jamais nom_region), et seulement
* quand aucune commune n'est connue.
*/
async function loadSitLocationLabel(sit, owner) {
	const base = {
		sitCity: sit?.city,
		ownerCity: owner?.city,
		postalCode: owner?.postal_code
	};
	if ((sit?.city || "").trim() || (owner?.city || "").trim()) return sitLocationLabel(base);
	const code = (sit?.departement_code || "").trim() || deptCodeFromPostal(owner?.postal_code);
	let departementName = null;
	if (code) try {
		const { data } = await supabase.from("departements").select("nom").eq("code", code).maybeSingle();
		departementName = data?.nom ?? null;
	} catch {
		departementName = null;
	}
	return sitLocationLabel({
		...base,
		departementName
	});
}
/**
* Variante synchrone, sans aucune lecture réseau : le nom du département vient
* de la table locale DEPT_NAMES. Pour les listes et blocs du tableau de bord,
* dont le budget de lectures est verrouillé.
*/
function sitLocationLabelLocal(sit, owner) {
	const code = (sit?.departement_code || "").trim() || deptCodeFromPostal(owner?.postal_code);
	const departementName = code ? DEPT_NAMES[code] ?? DEPT_NAMES[code.padStart(2, "0")] ?? null : null;
	return sitLocationLabel({
		sitCity: sit?.city,
		ownerCity: owner?.city,
		postalCode: owner?.postal_code,
		departementName
	});
}
//#endregion
export { sitLocationLabelLocal as n, loadSitLocationLabel as t };
