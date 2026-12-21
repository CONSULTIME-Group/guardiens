//#region node_modules/.nitro/vite/services/ssr/assets/setupState-BmaySt3f.js
/**
* Code postal validé selon le pays du profil. Règle métier posée par le
* propriétaire de la plateforme le 16/08/2026 : un inscrit hors France
* peut publier une annonce, Guardiens compte des membres dans 18 pays et
* les formats postaux nationaux diffèrent trop pour un format unique
* (4 chiffres en Belgique ou en Suisse, alphanumérique au Canada ou au
* Royaume-Uni).
*
* France, ou pays non encore renseigné : format strict à 5 chiffres.
* Tout autre pays : contrôle volontairement permissif, 2 à 12 caractères
* parmi chiffres, lettres, espaces et tirets, casse indifférente. Coder
* les formats postaux de chaque pays serait une source de bugs sans fin.
*/
var isPostalCodeValidForCountry = (postalCode, country) => {
	const clean = (postalCode ?? "").trim();
	if (!country || !country.trim() || country.trim().toUpperCase() === "FR") return /^\d{5}$/.test(clean);
	return /^[0-9A-Za-z -]{2,12}$/.test(clean);
};
/**
* Identité minimale exigée pour localiser une annonce : prénom exploitable
* (2 caractères minimum après trim) et code postal valide pour le pays du
* profil (voir isPostalCodeValidForCountry).
*/
var isIdentityComplete = (firstName, postalCode, country) => (firstName ?? "").trim().length >= 2 && isPostalCodeValidForCountry(postalCode, country);
var resolveSetupState = (input) => {
	const missing = [];
	if (!input.hasIdentity) missing.push({
		id: "identity",
		label: "Votre prénom et votre code postal",
		anchor: "setup-identity"
	});
	if (!input.hasProperty) missing.push({
		id: "property",
		label: "Votre logement",
		anchor: "housing"
	});
	if (!input.hasPhoto) missing.push({
		id: "photo",
		label: "Au moins une photo de votre logement",
		anchor: "gallery"
	});
	return {
		showSetup: !input.loading && input.entered && !input.dismissed,
		missing,
		missingIds: missing.map((m) => m.id),
		missingLabels: missing.map((m) => m.label),
		canContinue: missing.length === 0,
		canGoBack: input.voluntary,
		identityDone: input.hasIdentity,
		photoDone: input.hasPhoto,
		housingDone: input.hasProperty,
		petsDone: input.hasPets
	};
};
//#endregion
export { isPostalCodeValidForCountry as n, resolveSetupState as r, isIdentityComplete as t };
