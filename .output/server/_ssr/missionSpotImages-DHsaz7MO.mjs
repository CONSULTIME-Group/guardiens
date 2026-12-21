import { i as inferMissionCategory } from "./missionCategories-CoPyOVKo.mjs";
import { a as spot_trajet_480_default, i as spot_jardin_480_default, n as spot_chien_480_default, r as spot_courses_480_default, t as spot_bienetre_480_default } from "./spot-trajet-480-CvIBkIMw.mjs";
import { n as spot_jeux_480_default, r as spot_verger_480_default, t as spot_bricolage_480_default } from "./spot-jeux-480-CprnszpP.mjs";
import { n as spot_chien_160_default, t as spot_chat_160_default } from "./spot-chien-160-CRWTvp9E.mjs";
import { i as spot_poules_160_default, n as spot_bricolage_160_default, r as spot_jardin_160_default, t as spot_bienetre_160_default } from "./spot-bienetre-160-Da7fTQfJ.mjs";
import { t as spot_verger_160_default } from "./spot-verger-160-Dr1y6s5a.mjs";
import { t as spot_courses_160_default } from "./spot-courses-160-BInAOgeP.mjs";
import { t as spot_chat_480_default } from "./spot-chat-480-PMxTg8Rh.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/missionSpotImages-DHsaz7MO.js
/**
* Lot P3 (14/10/2026) : gouache d'un besoin sans photo.
*
* Une carte de besoin sans photo montre la gouache de sa catégorie au lieu
* d'une carte vide. Logique pure : catégorie enregistrée, sinon déduite du
* texte (inferMissionCategory) ; pour les animaux, l'espèce citée choisit
* chat, poules ou chien.
* Lot E22 (25/10/2026) : gouaches courses, jeux de société et trajet peintes
* dans la même famille ; courses, trajets et parties de jeux ont la leur.
*/
var fold = (value) => value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
function missionSpotKey(category, title, description) {
	const resolved = category && category !== "other" ? category : inferMissionCategory(title, description);
	const text = fold(`${title ?? ""} ${description ?? ""}`);
	switch (resolved) {
		case "animals":
			if (/\b(chats?|chatons?|minou)\b/.test(text)) return "chat";
			if (/\b(poules?|poulettes?|poulaillers?|canards?|oies?|lapins?|chevres?|moutons?|vaches?|chevaux|cheval|anes?)\b/.test(text)) return "poules";
			return "chien";
		case "garden": return /\b(fruits?|verger|pommes?|cerises?|confitures?|legumes?|potager|recolte)\b/.test(text) ? "verger" : "jardin";
		case "errand": return "courses";
		case "transport": return "trajet";
		case "company": return /\b(jeux?|belote|cartes|scrabble|tarot|echecs|petanque)\b/.test(text) ? "jeux" : "bienetre";
		case "house": return "bricolage";
		default: return "bienetre";
	}
}
var spot_jeux_160_default = "/assets/spot-jeux-160-DR9SphTz.webp";
var spot_trajet_160_default = "/assets/spot-trajet-160-CBas4DCE.webp";
var spot_poules_480_default = "/assets/spot-poules-480-B3v6Fic1.webp";
var MISSION_SPOT_SMALL = {
	chat: spot_chat_160_default,
	chien: spot_chien_160_default,
	poules: spot_poules_160_default,
	jardin: spot_jardin_160_default,
	verger: spot_verger_160_default,
	bricolage: spot_bricolage_160_default,
	bienetre: spot_bienetre_160_default,
	courses: spot_courses_160_default,
	jeux: spot_jeux_160_default,
	trajet: spot_trajet_160_default
};
var MISSION_SPOT_LARGE = {
	chat: spot_chat_480_default,
	chien: spot_chien_480_default,
	poules: spot_poules_480_default,
	jardin: spot_jardin_480_default,
	verger: spot_verger_480_default,
	bricolage: spot_bricolage_480_default,
	bienetre: spot_bienetre_480_default,
	courses: spot_courses_480_default,
	jeux: spot_jeux_480_default,
	trajet: spot_trajet_480_default
};
//#endregion
export { spot_trajet_160_default as i, MISSION_SPOT_SMALL as n, missionSpotKey as r, MISSION_SPOT_LARGE as t };
