//#region node_modules/.nitro/vite/services/ssr/assets/sit-publish-rules-BGtnv6RS.js
/** Blocages qui interdisent réellement la publication. */
var getBlockingBlockers = (blockers) => blockers.filter((b) => !b.advisory);
/** Message exact du refus de publication sans commune, partagé avec la base. */
var SIT_CITY_REQUIRED_MESSAGE = "Indiquez la commune de votre logement pour que les gardiens sachent où se trouve la garde.";
/**
* Recompose un texte concaténé depuis deux sous-champs de saisie.
* Utilitaire de formulaire uniquement : les règles ne l'utilisent jamais.
*/
var joinExpectations = (a, b) => [a.trim(), b.trim()].filter(Boolean).join("\n\n");
var len = (v) => (v || "").trim().length;
/**
* Date du jour au format ISO court, en temps universel.
*
* Les formulaires comparent des chaînes de dates produites en UTC : utiliser
* l'heure locale ici faisait diverger les deux entre minuit et deux heures du
* matin à Paris, les règles déclarant passée une date que le formulaire
* acceptait encore.
*/
var todayIso = () => (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
/** Bloquants de description en mode deux champs, les deux étant obligatoires. */
var getTwoFieldsDescriptionBlockers = (reason, expectations) => {
	const out = [];
	if (len(reason) < 15) out.push({
		id: "desc-reason",
		label: `Raison de votre besoin de garde (15 caractères minimum, actuellement ${len(reason)})`,
		anchor: "description-field"
	});
	if (len(expectations) < 15) out.push({
		id: "desc-expectations",
		label: `Attentes envers le gardien (15 caractères minimum, actuellement ${len(expectations)})`,
		anchor: "description-field"
	});
	return out;
};
/** Bloquant de description en mode bloc unique, sans jamais découper le texte. */
var getSingleBlockDescriptionBlockers = (text) => len(text) < 30 ? [{
	id: "desc-reason",
	label: `Description de la garde (30 caractères minimum, actuellement ${len(text)})`,
	anchor: "description-field"
}] : [];
/** Bloquants de description selon le mode déclaré. */
var getDescriptionBlockers = (input, options = {}) => {
	if (input.descriptionMode === "two-fields") return getTwoFieldsDescriptionBlockers(input.absenceReason, input.sitterExpectations);
	const single = getSingleBlockDescriptionBlockers(input.specificExpectations);
	if (!options.viaCreateForm) return single;
	/**
	* Publication déléguée au formulaire de création : celui-ci ne découpe jamais
	* le texte, il place tout dans la première question et laisse la seconde
	* vide. Toute prédiction de découpe serait un faux positif : la ligne annonce
	* donc toujours l'étape restante, sans jamais se déclarer satisfaite, et sans
	* bloquer la publication puisque le formulaire est le seul écran capable de
	* la résoudre.
	*/
	return [...single, {
		id: "desc-two-fields",
		label: `Répartir la description en deux questions dans le formulaire : raison de la garde et attentes envers le gardien, 15 caractères minimum chacune`,
		anchor: "description-field",
		action: options.resumeHref,
		advisory: true
	}];
};
/**
* Renvoie la liste ordonnée des éléments manquants pour publier.
* Liste vide, la publication est possible.
*/
var getSitPublishBlockers = (input, options = {}) => {
	/**
	* Une date de début et une date de fin sont toujours exigées. La case dates
	* flexibles enrichit l'annonce, elle ne dispense jamais de dates : sans elles
	* la publication envoie une chaîne vide sur une colonne de type date et
	* l'annonce diffusée affiche « Dates non renseignées ».
	*/
	const hasDates = Boolean(len(input.startDate) && len(input.endDate));
	const photoCount = (input.galleryPhotoCount || 0) + (input.propertyPhotoCount || 0) + (input.hasCoverPhoto ? 1 : 0);
	/**
	* Cohérence des dates, calculée ici pour que les trois écrans l'appliquent :
	* une date de début déjà passée, ou une date de fin antérieure ou égale à la
	* date de début, interdisent la publication. L'erreur transmise par un
	* formulaire ne sert que de repli quand aucune incohérence n'est détectée.
	*/
	const start = (input.startDate || "").trim();
	const end = (input.endDate || "").trim();
	/**
	* Deux identifiants distincts : une garde déjà commencée (date-past) n'est
	* pas la même chose qu'un intervalle incohérent (date-error). Les écrans qui
	* neutralisent l'un doivent pouvoir le faire sans comparer un libellé.
	*/
	const startIsPast = hasDates && start < (options.today ?? todayIso());
	const rangeIsInvalid = hasDates && end <= start;
	const fallbackDateError = !startIsPast && !rangeIsInvalid ? input.dateError || null : null;
	return [
		!input.hasProperty ? {
			id: "property",
			label: "Logement décrit sur votre profil",
			action: "/owner-profile",
			advisory: true
		} : null,
		!len(input.title) ? {
			id: "title",
			label: "Titre de l'annonce",
			anchor: "title-field"
		} : null,
		len(input.title) > 120 ? {
			id: "title-long",
			label: `Titre trop long de ${len(input.title) - 120} caractères (120 maximum)`,
			anchor: "title-field"
		} : null,
		!hasDates ? {
			id: "dates",
			label: "Date de début et date de fin de la garde",
			anchor: "dates-field"
		} : null,
		startIsPast ? {
			id: "date-past",
			label: "La date de début ne peut pas être dans le passé.",
			anchor: "dates-field",
			action: options.pastDatesAction
		} : null,
		rangeIsInvalid ? {
			id: "date-error",
			label: "La date de fin doit être après la date de début.",
			anchor: "dates-field"
		} : null,
		fallbackDateError ? {
			id: "date-error",
			label: fallbackDateError,
			anchor: "dates-field"
		} : null,
		!len(input.locationCity) ? {
			id: "city",
			label: SIT_CITY_REQUIRED_MESSAGE,
			anchor: "sit-city-field"
		} : null,
		...getDescriptionBlockers(input, options),
		photoCount === 0 ? {
			id: "photo",
			label: "Au moins une photo de votre logement ou de votre galerie",
			action: "/owner-profile"
		} : null,
		(input.petCount || 0) === 0 ? {
			id: "pets",
			label: "Vos animaux, si vous en avez",
			anchor: "pets-field",
			action: "/owner-profile?section=animals",
			advisory: true
		} : null
	].filter(Boolean);
};
/**
* Libellés affichables de tous les prérequis, dans l'ordre de la checklist.
* Règle générale : aucun bloquant possible ne doit exister sans ligne ici,
* sans quoi la checklist affiche « tout est prêt » avec un bouton désactivé.
* Les lignes de description suivent le mode déclaré : une annonce en bloc
* unique n'affiche pas de ligne « Attentes envers le gardien » qu'elle n'a pas.
*/
var getSitPublishRequirements = (mode, options = {}) => [
	{
		id: "property",
		label: "Logement décrit sur votre profil"
	},
	{
		id: "title",
		label: "Titre de l'annonce"
	},
	{
		id: "title-long",
		label: `Titre de 120 caractères maximum`
	},
	{
		id: "dates",
		label: "Date de début et date de fin de la garde"
	},
	{
		id: "date-past",
		label: "Date de début à venir, pas dans le passé"
	},
	{
		id: "date-error",
		label: "Date de fin postérieure à la date de début"
	},
	{
		id: "city",
		label: "Commune de votre logement"
	},
	...mode === "two-fields" || options.viaCreateForm ? mode === "two-fields" ? [{
		id: "desc-reason",
		label: `Raison de votre besoin de garde (15 caractères minimum)`
	}, {
		id: "desc-expectations",
		label: `Attentes envers le gardien (15 caractères minimum)`
	}] : [{
		id: "desc-reason",
		label: `Description de la garde (30 caractères minimum)`
	}, {
		id: "desc-two-fields",
		label: `Répartir la description en deux questions dans le formulaire : raison de la garde et attentes envers le gardien, 15 caractères minimum chacune`
	}] : [{
		id: "desc-reason",
		label: `Description de la garde (30 caractères minimum)`
	}],
	{
		id: "photo",
		label: "Au moins une photo de votre logement ou de votre galerie"
	},
	{
		id: "pets",
		label: "Vos animaux, si vous en avez"
	}
];
var count = (v) => Array.isArray(v) ? v.length : 0;
/**
* Adaptateur unique : construit l'entrée des règles depuis une annonce et son
* propriétaire. Aucun écran ne compose cette entrée à la main, sans quoi les
* écarts entre le formulaire de création et la fiche annonce réapparaissent.
*/
var buildSitPublishInput = (o) => {
	const ov = o.overrides || {};
	const base = {
		title: o.sit.title,
		startDate: o.sit.start_date,
		endDate: o.sit.end_date,
		flexibleDates: o.sit.flexible_dates,
		dateError: o.dateError,
		hasProperty: ov.hasProperty ?? !!o.property,
		galleryPhotoCount: ov.galleryPhotoCount ?? count(o.galleryPhotos),
		propertyPhotoCount: ov.propertyPhotoCount ?? count(o.property?.photos),
		hasCoverPhoto: !!o.sit.cover_photo_url,
		petCount: ov.petCount ?? count(o.pets),
		locationCity: ov.locationCity !== void 0 ? ov.locationCity : (o.sit.city || "").trim() || (o.ownerCity || "").trim() || null
	};
	if (o.twoFields) return {
		...base,
		descriptionMode: "two-fields",
		absenceReason: o.twoFields.absenceReason,
		sitterExpectations: o.twoFields.sitterExpectations
	};
	return {
		...base,
		descriptionMode: "single-block",
		specificExpectations: ov.specificExpectations ?? o.sit.specific_expectations
	};
};
/**
* Une annonce déjà publiée une fois a été validée par le formulaire de
* création. Un brouillon qui ne l'a jamais été doit repasser par le formulaire
* en deux champs plutôt que d'être publié directement depuis la fiche.
*/
var wasValidatedByCreateForm = (sit) => !!sit.published_at;
/**
* Un brouillon doit-il repasser par le formulaire de création pour être publié ?
*
* Oui uniquement quand il n'a jamais été publié ET que sa description en bloc
* unique n'atteint pas le seuil minimum. Un propriétaire qui a déjà écrit une
* description suffisante publie depuis sa fiche : lui imposer de redécouper son
* texte en deux questions est le point d'abandon mesuré sur les brouillons
* (décision du 10/08/2026).
*/
var needsCreateFormToPublish = (sit) => !wasValidatedByCreateForm(sit) && len(sit.specific_expectations) < 30;
//#endregion
export { joinExpectations as a, getSitPublishRequirements as i, getBlockingBlockers as n, needsCreateFormToPublish as o, getSitPublishBlockers as r, buildSitPublishInput as t };
