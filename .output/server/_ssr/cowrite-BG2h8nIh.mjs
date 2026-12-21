import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/cowrite-BG2h8nIh.js
/**
* Lot ALMA2 (10/11/2026, arène « Alma vivante », lot L2) : écrire avec Alma.
*
* Une seule mesure pour les moments où Alma écrit avec le membre :
*   alma_cowrite_shown  l'aide est à l'écran (une fois par montage)
*   alma_cowrite_used   un brouillon d'Alma est arrivé dans le champ
*   alma_cowrite_sent   le texte part (publication, candidature, message),
*                       avec edited = le membre a changé le brouillon
* « Agir avec Alma » (règle du test L5) se lit sur alma_cowrite_sent.
*/
var EVENT_OF = {
	shown: "alma_cowrite_shown",
	used: "alma_cowrite_used",
	sent: "alma_cowrite_sent"
};
/** Le membre a-t-il retouché le brouillon d'Alma avant l'envoi ? */
function cowriteEdited(draft, sent) {
	const norm = (s) => (s ?? "").replace(/\s+/g, " ").trim();
	return norm(draft) !== norm(sent);
}
function trackCowrite(step, moment, extra = {}) {
	try {
		trackEvent(EVENT_OF[step], { metadata: {
			moment,
			...extra
		} });
	} catch {}
}
//#endregion
export { trackCowrite as n, cowriteEdited as t };
