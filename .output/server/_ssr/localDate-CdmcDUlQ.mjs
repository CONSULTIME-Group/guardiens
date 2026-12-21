//#region node_modules/.nitro/vite/services/ssr/assets/localDate-CdmcDUlQ.js
/**
* Date du jour dans le fuseau de l'appareil, au format AAAA-MM-JJ.
*
* Le sélecteur de dates du formulaire d'annonce affiche le calendrier local :
* comparer ses valeurs à la date UTC faisait passer pour « passée » la date
* du jour d'un propriétaire du Chili, de Polynésie ou des Antilles en soirée.
*/
function localTodayIso(now = /* @__PURE__ */ new Date()) {
	return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}
//#endregion
export { localTodayIso as t };
