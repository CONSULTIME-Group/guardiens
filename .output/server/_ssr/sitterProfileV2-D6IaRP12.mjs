//#region node_modules/.nitro/vite/services/ssr/assets/sitterProfileV2-D6IaRP12.js
/** Note affichée à la française : une décimale, virgule (ex. « 4,8 »). */
function formatRatingFr(n) {
	return (Number(n) || 0).toLocaleString("fr-FR", {
		minimumFractionDigits: 1,
		maximumFractionDigits: 1
	});
}
/**
* Fiche gardien publique v2 (lot FG1, 14/11/2026, maquettes Claude Design
* « Fiche gardien publique · avant / après » validées par Jérémie).
* Règles pures : chiffres du bandeau, libellés neutres du quotidien,
* provenance d'une ouverture de fiche (lot FG0).
*/
/** Expérience déclarée (StepExperience : Débutant, 1-3 ans, 3-5 ans, 5+ ans). */
function experienceGlance(raw) {
	const v = String(raw ?? "").trim().toLowerCase();
	if (!v || v.startsWith("débutant") || v.startsWith("debutant")) return null;
	if (v.startsWith("5+") || v.includes("plus de 5")) return {
		value: "5 ans +",
		label: "d'expérience de garde"
	};
	if (v.startsWith("3-5") || v.startsWith("3 à 5")) return {
		value: "3 à 5 ans",
		label: "d'expérience de garde"
	};
	if (v.startsWith("1-3") || v.startsWith("1 à 3")) return {
		value: "1 à 3 ans",
		label: "d'expérience de garde"
	};
	return null;
}
/**
* Chiffres du bandeau sous la gouache. Seuls les chiffres qui existent
* s'affichent : aucune garde ni note à zéro. La note ne s'affiche qu'ici et
* dans la section des avis.
*/
function glanceItems(input) {
	const out = [];
	if (input.completedSits > 0) out.push({
		value: String(input.completedSits),
		label: input.completedSits > 1 ? "gardes sur Guardiens" : "garde sur Guardiens"
	});
	if (input.reviewCount > 0 && input.avgRating > 0) out.push({
		value: `${formatRatingFr(input.avgRating)} / 5`,
		label: `d'après ${input.reviewCount} avis`,
		anchor: "avis"
	});
	const exp = experienceGlance(input.experience);
	if (exp) out.push(exp);
	const since = input.memberSince ? new Date(input.memberSince) : null;
	if (since && !Number.isNaN(since.getTime())) {
		const label = since.toLocaleDateString("fr-FR", {
			month: "long",
			year: "numeric"
		});
		out.push({
			value: label.charAt(0).toUpperCase() + label.slice(1),
			label: "membre depuis"
		});
	}
	return out;
}
/**
* Libellés du style de vie lus par un visiteur. Les valeurs enregistrées sont
* au masculin (« Sportif », « Joueur ») et aucune colonne ne porte le genre :
* la fiche les dit en mots neutres. Valeurs en base inchangées.
*/
var LIFESTYLE_PUBLIC = {
	"Sportif / grandes balades": "Sport et grandes balades",
	"Sportif outdoor": "Sport en plein air",
	Joueur: "Jeux",
	"Tranquille / casanier": "Calme, à la maison",
	"Lève-tôt": "Lève-tôt",
	"Couche-tard": "Couche-tard"
};
var lifestylePublicLabel = (v) => LIFESTYLE_PUBLIC[v] ?? v;
/** Provenance d'une ouverture de fiche (paramètre ?depuis=). */
var PROFILE_SOURCES = [
	"candidature",
	"conversation",
	"coup-de-main",
	"sortie"
];
function readProfileSource(raw) {
	const v = String(raw ?? "").trim().toLowerCase();
	return PROFILE_SOURCES.includes(v) ? v : "direct";
}
/** Adresse d'une fiche avec sa provenance ; l'adresse canonique reste /gardiens/:id. */
var sitterProfileHref = (id, source) => `/gardiens/${id}?depuis=${source}`;
/** Une ouverture mesurée par session d'onglet, fiche et provenance. */
function shouldTrackProfileOpen(storage, id, source) {
	if (!storage) return true;
	const key = `guardiens_profile_opened:${id}:${source}`;
	try {
		if (storage.getItem(key)) return false;
		storage.setItem(key, "1");
	} catch {
		return true;
	}
	return true;
}
//#endregion
export { shouldTrackProfileOpen as a, readProfileSource as i, glanceItems as n, sitterProfileHref as o, lifestylePublicLabel as r, formatRatingFr as t };
