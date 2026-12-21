import { t as formatFirstName } from "./formatFirstName-BSQ3QQx9.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/displayName-Cn8PBXP8.js
/**
* Prénom public d'un membre.
*
* Un prénom composé est un prénom : « Jean Claude », « Marie Christine »,
* « Anne Sophie », avec ou sans trait d'union, s'affichent entiers.
*
* Certains membres saisissent en revanche leur nom de famille dans le champ
* prénom, par exemple « Heiarii FAUA » ou « A .KH.BARRO ». Quand la casse
* permet de distinguer le prénom du nom, on retire les segments qui portent
* une marque de nom de famille : capitales ou initiales collées.
* Un champ saisi entièrement en capitales reste entier car sa casse ne permet
* pas cette distinction.
* Tout le reste est conservé, dans la limite de trois mots.
*
* Les données en base ne sont jamais réécrites, seul l'affichage change.
*/
var MAX_WORDS = 3;
function looksLikeSurname(word) {
	if (word.includes(".")) return true;
	const letters = word.replace(/[^\p{L}]/gu, "");
	if (letters.length < 2) return false;
	return letters === letters.toLocaleUpperCase("fr-FR") && letters !== letters.toLocaleLowerCase("fr-FR");
}
function publicFirstName(value) {
	if (!value) return "";
	const words = value.trim().split(/\s+/).filter(Boolean);
	if (words.length === 0) return "";
	const hasNonSurnameWord = words.some((word) => !looksLikeSurname(word));
	const kept = [];
	for (const word of words) {
		if (hasNonSurnameWord && looksLikeSurname(word)) break;
		kept.push(word);
		if (kept.length === MAX_WORDS) break;
	}
	if (kept.length === 0) return words[0];
	return kept.join(" ");
}
/** Casse d'affichage d'un prénom, délègue à formatFirstName (règle unique). */
function capitalizeFirstName(value) {
	return formatFirstName(value);
}
//#endregion
export { publicFirstName as n, capitalizeFirstName as t };
