import { r as getSitPublishBlockers$1 } from "./sit-publish-rules-BGtnv6RS.mjs";
import { t as localTodayIso } from "./localDate-CdmcDUlQ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/sitPublishRules-CvOsWrdT.js
/**
* Lot PUB3 (recette du 08/11/2026) : côté site, « aujourd'hui » est la date du
* calendrier de l'appareil, comme dans le formulaire de création (lot PUB1).
* La règle partagée retombe sur la date UTC quand l'appelant ne la donne pas :
* Mes annonces, la fiche et l'édition jugeaient alors « passée » une garde qui
* commence aujourd'hui pour un propriétaire des Amériques ou de Polynésie en
* soirée, quand le formulaire l'acceptait.
*/
var getSitPublishBlockers = (input, options = {}) => getSitPublishBlockers$1(input, {
	...options,
	today: options?.today ?? localTodayIso()
});
//#endregion
export { getSitPublishBlockers as t };
