//#region node_modules/.nitro/vite/services/ssr/assets/normalizeCity-BNU5Z2GP.js
/**
* Normalisation de nom de ville en deux temps, équivalente au total à
* public.normalize_city_name en base.
*
* 1. Pendant la frappe (onChange) : retrait des parenthèses et des codes postaux
*    isolés uniquement. Ne JAMAIS y remettre trim() ni la réduction des espaces
*    multiples, cela supprimerait l'espace en cours de frappe
*    (« New York » deviendrait « NewYork »).
* 2. À la sortie du champ (onBlur) : réduction des espaces multiples puis trim().
*/
var normalizeCityTyping = (value) => value.replace(/\([^)]*\)/g, " ").replace(/[()]/g, " ").replace(/\b\d{5}\b/g, " ");
var normalizeCityName = (value) => normalizeCityTyping(value).replace(/\s+/g, " ").trim();
//#endregion
export { normalizeCityTyping as n, normalizeCityName as t };
