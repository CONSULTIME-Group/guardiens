//#region node_modules/.nitro/vite/services/ssr/assets/formDraft-B7qg1WCV.js
/**
* Brouillons locaux de formulaires.
*
* Objectif : ne plus perdre une saisie quand l'onglet est quitté (copier-coller
* depuis un traitement de texte, bascule d'application sur mobile, rechargement
* accidentel). Les valeurs sont conservées dans localStorage, puis restaurées
* au retour, et effacées après enregistrement ou annulation.
*/
var PREFIX = "guardiens_draft:";
var MAX_AGE_MS = 6048e5;
function readFormDraft(key) {
	try {
		const raw = localStorage.getItem(PREFIX + key);
		if (!raw) return null;
		const parsed = JSON.parse(raw);
		if (!parsed || typeof parsed.savedAt !== "number") return null;
		if (Date.now() - parsed.savedAt > MAX_AGE_MS) {
			localStorage.removeItem(PREFIX + key);
			return null;
		}
		return parsed.value ?? null;
	} catch {
		return null;
	}
}
function writeFormDraft(key, value) {
	try {
		localStorage.setItem(PREFIX + key, JSON.stringify({
			savedAt: Date.now(),
			value
		}));
	} catch {}
}
/** Horodatage de la dernière sauvegarde locale, ou null. */
function getFormDraftSavedAt(key) {
	try {
		const raw = localStorage.getItem(PREFIX + key);
		if (!raw) return null;
		const parsed = JSON.parse(raw);
		return typeof parsed?.savedAt === "number" ? parsed.savedAt : null;
	} catch {
		return null;
	}
}
function clearFormDraft(key) {
	try {
		localStorage.removeItem(PREFIX + key);
	} catch {}
}
/** Liste les clés de brouillon existantes commençant par un préfixe donné. */
function listFormDraftKeys(prefix) {
	const out = [];
	try {
		for (let i = 0; i < localStorage.length; i++) {
			const k = localStorage.key(i);
			if (k && k.startsWith(PREFIX + prefix)) out.push(k.slice(16));
		}
	} catch {
		return out;
	}
	return out;
}
//#endregion
export { writeFormDraft as a, readFormDraft as i, getFormDraftSavedAt as n, listFormDraftKeys as r, clearFormDraft as t };
