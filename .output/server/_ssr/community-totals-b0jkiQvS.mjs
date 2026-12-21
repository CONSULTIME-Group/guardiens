//#region node_modules/.nitro/vite/services/ssr/assets/community-totals-b0jkiQvS.js
var n = (v) => typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
/**
* Compteurs cumulés à partir d'une ligne de get_public_stats (ou null pendant
* le chargement : le socle seul s'affiche, jamais un chiffre inventé).
* @param {{ maisons_gardees?: number, animaux_accompagnes?: number } | null | undefined} row
* @returns {{ houses: number, animals: number }}
*/
function communityTotals(row) {
	return {
		houses: 37 + n(row?.maisons_gardees),
		animals: 234 + n(row?.animaux_accompagnes)
	};
}
//#endregion
export { communityTotals as t };
