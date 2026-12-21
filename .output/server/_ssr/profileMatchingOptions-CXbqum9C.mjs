//#region node_modules/.nitro/vite/services/ssr/assets/profileMatchingOptions-CXbqum9C.js
/**
* Options partagées pour le matching propriétaire ↔ gardien.
* Utilisées dans les étapes d'édition de profil (gardien + propriétaire),
* l'étape d'onboarding obligatoire d'affinité, et l'affichage sur les
* profils publics. Source unique.
*/
/** Présence attendue par le propriétaire pendant la garde (single). */
var PRESENCE_EXPECTED_OPTIONS = [
	"100% sur place",
	"Télétravail OK",
	"Absences courtes OK"
];
/**
* Libellés affichés de la présence attendue (lot SC5) : mêmes mots que
* l'arrivée sur le site (/arrivee), proches de ceux du gardien. Les valeurs
* enregistrées ne changent pas.
*/
var PRESENCE_EXPECTED_LABELS = {
	"100% sur place": "Sur place toute la journée",
	"Télétravail OK": "En télétravail chez vous",
	"Absences courtes OK": "Libre de s'absenter quelques heures"
};
function presenceExpectedLabel(value) {
	if (!value) return "";
	return PRESENCE_EXPECTED_LABELS[value] ?? value;
}
/** Types d'animaux acceptés par le gardien (multi). */
var SITTER_ANIMAL_TYPES_OPTIONS = [
	"Tous",
	"Chiens",
	"Chats",
	"Chevaux",
	"Oiseaux",
	"Animaux de ferme",
	"NAC"
];
/** Type de gardien (single). */
var SITTER_TYPE_OPTIONS = [
	"Solo",
	"Couple",
	"Famille",
	"Retraité"
];
/**
* Options partagées pour le matching propriétaire ↔ gardien.
* Utilisées dans les étapes d'édition de profil (gardien + propriétaire)
* et dans l'affichage sur les profils publics.
*
* Garder ces listes synchronisées des deux côtés permet d'afficher
* des compatibilités lisibles (langues, intérêts, rythme, foyer).
*/
var LANGUAGE_OPTIONS = [
	"Français",
	"Anglais",
	"Espagnol",
	"Italien",
	"Allemand",
	"Portugais",
	"Arabe",
	"Russe",
	"Mandarin"
];
var INTEREST_OPTIONS = [
	"Randonnée",
	"Vélo",
	"Course à pied",
	"Yoga",
	"Méditation",
	"Jardinage",
	"Lecture",
	"Cuisine",
	"Photo",
	"Musique",
	"Bricolage",
	"Sports nautiques",
	"Ski",
	"Voyage",
	"Cinéma",
	"Art",
	"Bénévolat",
	"Jeux de société",
	"Potager",
	"Nature et oiseaux",
	"Pêche",
	"Équitation",
	"Couture et tricot",
	"Danse",
	"Escalade"
];
/** Rythme de vie au quotidien (single choice). Aide à matcher avec l'énergie de l'animal. */
var LIFE_PACE_OPTIONS = [
	{
		value: "calme",
		label: "Calme",
		description: "Plutôt casanier·ère, peu de sorties"
	},
	{
		value: "equilibre",
		label: "Équilibré",
		description: "Sorties régulières, vie posée"
	},
	{
		value: "actif",
		label: "Actif",
		description: "Souvent dehors, sportif·ve"
	}
];
function lifePaceLabel(value) {
	if (!value) return "";
	return LIFE_PACE_OPTIONS.find((o) => o.value === value)?.label ?? value;
}
/**
* Compétences pointues côté gardien (multi). Rassure les propriétaires
* qui ont un animal avec un besoin particulier.
*/
var SPECIAL_ANIMAL_SKILLS_OPTIONS = [
	"Administration de médicaments",
	"Injection insuline / diabète",
	"Animal âgé ou en fin de vie",
	"Chiot / chaton non propre",
	"Chien réactif ou peureux",
	"Chat FIV / FeLV",
	"Premiers secours animaux",
	"Soin post-opératoire",
	"NAC (rongeurs, reptiles, oiseaux)",
	"Cheval / poney",
	"Animaux de ferme",
	"Éducation positive"
];
/**
* Présence pendant la garde (single choice). Critère décisif pour beaucoup
* de propriétaires : un animal anxieux ne supporte pas d'être seul 8h.
*/
var WORK_DURING_SIT_OPTIONS = [
	{
		value: "full_remote",
		label: "En télétravail chez vous, présent toute la journée"
	},
	{
		value: "partial_remote",
		label: "En télétravail une partie de la journée"
	},
	{
		value: "on_site",
		label: "Présent à votre domicile toute la journée"
	},
	{
		value: "out_daytime",
		label: "En activité la journée, présent le soir et la nuit"
	},
	{
		value: "flexible",
		label: "S'adapte au rythme de votre maison"
	}
];
/**
* Sensibilités / non acceptés (multi). Évite les fausses correspondances
* en amont (allergies, espèces refusées, etc.).
*/
var SENSITIVITIES_OPTIONS = [
	"Allergie aux chats",
	"Allergie aux chiens",
	"Pas de reptiles",
	"Pas de NAC",
	"Pas de chevaux ou animaux de ferme",
	"Pas plus de 2 animaux",
	"Pas de très grands chiens",
	"Pas de chiens catégorisés",
	"Pas de garde sans jardin"
];
/**
* Libellés affichés de « Mes limites » (lot SC5), sous le titre « Je préfère
* éviter » : seul l'affichage change, les valeurs enregistrées et le calcul
* d'affinité restent les mêmes.
*/
var SENSITIVITY_LABELS = {
	"Allergie aux chats": "Allergie aux chats",
	"Allergie aux chiens": "Allergie aux chiens",
	"Pas de reptiles": "Reptiles",
	"Pas de NAC": "NAC",
	"Pas de chevaux ou animaux de ferme": "Chevaux ou animaux de ferme",
	"Pas plus de 2 animaux": "Plus de 2 animaux",
	"Pas de très grands chiens": "Très grands chiens",
	"Pas de chiens catégorisés": "Chiens catégorisés",
	"Pas de garde sans jardin": "Une maison sans jardin"
};
/**
* Profil de gardien idéal vu côté propriétaire (multi).
* Liste enrichie pour mieux nourrir le matching (présence, expérience, situation de vie).
* Stockée dans `owner_profiles.preferred_sitter_types`.
*/
/**
* RÈGLE DES DEUX CÔTÉS (20/08/2026) : les valeurs scorables ont un
* équivalent déclarable côté gardien (sitter_type, experience_years,
* work_during_sit). « Sans préférence » est une sortie explicite du
* critère. Les valeurs sans équivalent gardien sont DESCRIPTIVES :
* affichées sur la fiche, jamais présentées comme un critère de matching.
* Miroir des registres PREF_SITTER_* dans affinityVocab, verrouillé par
* `affinity-exhaustiveness.test.ts`.
*/
var IDEAL_SITTER_SCORED_OPTIONS = [
	"Sans préférence",
	"Couple",
	"Famille",
	"Retraité·e",
	"Actif·ve solo",
	"Télétravailleur·euse",
	"Gardien·ne expérimenté·e",
	"Débutant·e motivé·e"
];
/** Descriptif uniquement : aucun champ gardien correspondant, aucun score. */
var IDEAL_SITTER_DESCRIPTIVE_OPTIONS = ["Étudiant·e", "Indépendant·e"];
[...IDEAL_SITTER_SCORED_OPTIONS, ...IDEAL_SITTER_DESCRIPTIVE_OPTIONS];
/**
* Tags d'ambiance du foyer côté propriétaire (multi).
* Stockés dans `owner_profiles.home_ambiance`.
*
* RÈGLE DES DEUX CÔTÉS (20/08/2026) : deux groupes explicitement séparés
* dans les formulaires. Le premier alimente le score d'affinité, le second
* est DESCRIPTIF (affiché pour que les gardiens se projettent, sans effet
* sur le calcul). Miroir de HOME_AMBIANCE_SCORED_TAGS et
* HOME_AMBIANCE_DISPLAY_ONLY dans affinityVocab : le test
* `affinity-exhaustiveness.test.ts` casse si les listes divergent.
*/
/** Groupe 1, « Ambiance du foyer » : scoré par le moteur d'affinité. */
var HOME_AMBIANCE_SCORED_OPTIONS = [
	"Calme et posé",
	"Cocon casanier",
	"Sportif outdoor",
	"Campagne",
	"Famille animée"
];
/**
* Groupe 2, « Environnement » : descriptif uniquement. Ne JAMAIS présenter
* ces tags comme un critère de matching.
*/
var HOME_AMBIANCE_ENVIRONMENT_OPTIONS = [
	"Urbain",
	"Montagne",
	"Bord de mer",
	"Maison de vacances",
	"Invités fréquents"
];
[...HOME_AMBIANCE_SCORED_OPTIONS, ...HOME_AMBIANCE_ENVIRONMENT_OPTIONS];
/**
* Tags d'ambiance mutuellement exclusifs (décision du 23/08/2026, règle 16
* de la doctrine d'affinité). Fondé sur la sémantique du moteur :
* « Calme et posé » et « Cocon casanier » sont scorés sur un rythme calme,
* « Sportif outdoor » sur un rythme actif, les cocher ensemble produisait
* des chips contradictoires pour un même gardien. « Campagne » (accessible
* via le jardinage) et « Famille animée » (rythme équilibré accepté) ne
* contredisent ni le calme ni le sport.
* La correction vit au FORMULAIRE : le moteur continue de scorer
* fidèlement ce qui est déclaré.
*/
var HOME_AMBIANCE_CONFLICTS = {
	"Sportif outdoor": ["Calme et posé", "Cocon casanier"],
	"Calme et posé": ["Sportif outdoor"],
	"Cocon casanier": ["Sportif outdoor"]
};
/**
* Résout les contradictions d'ambiance. Règle déterministe unique, commune
* au formulaire et à la migration de nettoyage des profils existants :
* le DERNIER tag déclaré (ordre du tableau, donc choix le plus récent)
* l'emporte, les tags qui le contredisent sont retirés. Sans contradiction,
* le tableau est rendu inchangé.
*/
function resolveAmbianceConflicts(tags) {
	let winner = null;
	for (const tag of tags) if (HOME_AMBIANCE_CONFLICTS[tag]) winner = tag;
	if (!winner) return {
		value: tags,
		removed: []
	};
	const losers = new Set(HOME_AMBIANCE_CONFLICTS[winner]);
	const removed = tags.filter((t) => losers.has(t));
	if (removed.length === 0) return {
		value: tags,
		removed: []
	};
	return {
		value: tags.filter((t) => !losers.has(t)),
		removed
	};
}
//#endregion
export { presenceExpectedLabel as _, INTEREST_OPTIONS as a, PRESENCE_EXPECTED_LABELS as c, SENSITIVITY_LABELS as d, SITTER_ANIMAL_TYPES_OPTIONS as f, lifePaceLabel as g, WORK_DURING_SIT_OPTIONS as h, IDEAL_SITTER_SCORED_OPTIONS as i, PRESENCE_EXPECTED_OPTIONS as l, SPECIAL_ANIMAL_SKILLS_OPTIONS as m, HOME_AMBIANCE_SCORED_OPTIONS as n, LANGUAGE_OPTIONS as o, SITTER_TYPE_OPTIONS as p, IDEAL_SITTER_DESCRIPTIVE_OPTIONS as r, LIFE_PACE_OPTIONS as s, HOME_AMBIANCE_ENVIRONMENT_OPTIONS as t, SENSITIVITIES_OPTIONS as u, resolveAmbianceConflicts as v };
