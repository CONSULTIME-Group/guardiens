//#region node_modules/.nitro/vite/services/ssr/assets/sitViewSource-C_DVP_Lh.js
/**
* Provenance d'une fiche d'annonce ouverte (lot RCH1, 14/11/2026).
*
* La carte de la recherche passe `{ from: "search" }` dans l'état de
* navigation ; PublicSitDetail le transmet à la redirection vers /sits/:id.
* sit_view.metadata.from rend la provenance lisible : avant ce lot, aucune
* fiche ouverte ne disait si elle venait de la recherche.
*/
var SIT_VIEW_SOURCES = ["search"];
function viewFromState(state) {
	if (!state || typeof state !== "object") return null;
	const from = state.from;
	return typeof from === "string" && SIT_VIEW_SOURCES.includes(from) ? from : null;
}
//#endregion
export { viewFromState as t };
