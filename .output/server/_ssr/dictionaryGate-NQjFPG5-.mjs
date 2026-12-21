//#region node_modules/.nitro/vite/services/ssr/assets/dictionaryGate-NQjFPG5-.js
/**
* Lot P5 : point de rendez-vous entre les pages paresseuses et le
* dictionnaire complet, sans faire dépendre lazyWithRetry de i18next.
* Sans dictionnaire enregistré (tests unitaires), aucune attente.
*/
var gate = null;
var setDictionaryGate = (g) => {
	gate = g;
};
var waitDictionary = () => gate ? gate() : Promise.resolve();
//#endregion
export { waitDictionary as n, setDictionaryGate as t };
