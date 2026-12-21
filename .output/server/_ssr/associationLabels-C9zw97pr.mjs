//#region node_modules/.nitro/vite/services/ssr/assets/associationLabels-C9zw97pr.js
/**
* Libellés uniques des associations présentées par Guardiens : protection
* animale d'abord, puis chantiers, nature, partage, solidarité et randonnées.
* Source de vérité partagée par les pages publiques, l'admin et les tests.
* Chaque clé correspond exactement à une valeur autorisée en base
* (contraintes CHECK de la table `animal_associations`).
*/
var ASSOCIATION_TYPE_VALUES = [
	"refuge",
	"sanctuaire",
	"familles_accueil",
	"faune_sauvage",
	"autre",
	"chantier",
	"nature",
	"partage",
	"solidarite",
	"randonnee"
];
var ASSOCIATION_SPECIES_VALUES = [
	"chiens",
	"chats",
	"equides",
	"animaux_de_ferme",
	"nac",
	"oiseaux",
	"faune_sauvage"
];
var ASSOCIATION_NEEDS_VALUES = [
	"benevoles",
	"familles_accueil",
	"dons",
	"materiel",
	"participants"
];
var ASSOCIATION_TYPE_LABELS = {
	refuge: "Refuge",
	sanctuaire: "Sanctuaire",
	familles_accueil: "Réseau de familles d'accueil",
	faune_sauvage: "Centre de soins faune sauvage",
	autre: "Association",
	chantier: "Chantiers participatifs",
	nature: "Nature et environnement",
	partage: "Partage, réemploi et jardins",
	solidarite: "Solidarité",
	randonnee: "Randonnées et sorties"
};
/**
* Thèmes du filtre de la page /associations. Les animaux restent en premier ;
* chaque thème regroupe les types de structure qui lui appartiennent.
*/
var ASSOCIATION_THEMES = [
	{
		key: "animaux",
		label: "Animaux",
		types: [
			"refuge",
			"sanctuaire",
			"familles_accueil",
			"faune_sauvage",
			"autre"
		]
	},
	{
		key: "chantiers-nature",
		label: "Chantiers et nature",
		types: ["chantier", "nature"]
	},
	{
		key: "partage-solidarite",
		label: "Partage et solidarité",
		types: ["partage", "solidarite"]
	},
	{
		key: "randonnees",
		label: "Randonnées et sorties",
		types: ["randonnee"]
	}
];
/** Rang du thème d'un type (0 = animaux) ; un type inconnu rejoint les animaux. */
var associationThemeRank = (type) => {
	const i = ASSOCIATION_THEMES.findIndex((t) => t.types.includes(type));
	return i === -1 ? 0 : i;
};
/** Vrai pour les structures de protection animale (espèces, adoption, familles d'accueil). */
var isAnimalAssociationType = (type) => associationThemeRank(type) === 0;
var ASSOCIATION_SPECIES_LABELS = {
	chiens: "Chiens",
	chats: "Chats",
	equides: "Équidés",
	animaux_de_ferme: "Animaux de ferme",
	nac: "NAC",
	oiseaux: "Oiseaux",
	faune_sauvage: "Faune sauvage"
};
var ASSOCIATION_NEEDS_LABELS = {
	benevoles: "Bénévoles",
	familles_accueil: "Familles d'accueil",
	dons: "Dons",
	materiel: "Matériel et nourriture",
	participants: "Participants"
};
/**
* Valeurs autorisées dans `needs_details[].need`. Ce jeu ajoute « autre » aux
* besoins cochables, la contrainte CHECK de la colonne `needs` restant limitée
* aux quatre besoins historiques.
*/
var ASSOCIATION_NEED_DETAIL_VALUES = [...ASSOCIATION_NEEDS_VALUES, "autre"];
var associationNeedDetailLabel = (value) => value === "autre" ? "Autre besoin" : associationNeedLabel(value);
var associationTypeLabel = (value) => ASSOCIATION_TYPE_LABELS[value] ?? ASSOCIATION_TYPE_LABELS.autre;
var associationSpeciesLabel = (value) => ASSOCIATION_SPECIES_LABELS[value] ?? value;
var associationNeedLabel = (value) => ASSOCIATION_NEEDS_LABELS[value] ?? value;
/** Initiales affichées quand aucune photo ne charge. */
var associationInitials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("");
/** Puce affichée sur la carte de liste, à partir du premier besoin déclaré. */
var ASSOCIATION_NEED_CHIP_LABELS = {
	familles_accueil: "Cherche des familles d'accueil",
	benevoles: "Cherche des bénévoles",
	dons: "Accepte vos dons",
	materiel: "Cherche du matériel",
	participants: "Accueille de nouveaux participants"
};
var associationNeedChipLabel = (value) => ASSOCIATION_NEED_CHIP_LABELS[value] ?? "";
/** Libellé du bouton d'action pour un besoin détaillé de la fiche. */
var ASSOCIATION_NEED_CTA_LABELS = {
	familles_accueil: "Devenir famille d'accueil",
	benevoles: "Devenir bénévole",
	dons: "Faire un don",
	materiel: "Voir ce qui manque",
	participants: "Rejoindre une sortie",
	autre: "En savoir plus"
};
var associationNeedCtaLabel = (value) => ASSOCIATION_NEED_CTA_LABELS[value] ?? ASSOCIATION_NEED_CTA_LABELS.autre;
/** Lieu affiché : la ville seule quand elle porte le nom du département (Paris). */
var associationPlaceLabel = (city, departementName) => !departementName || city.trim().toLowerCase() === departementName.trim().toLowerCase() ? city : `${city}, ${departementName}`;
//#endregion
export { ASSOCIATION_TYPE_VALUES as a, associationNeedCtaLabel as c, associationPlaceLabel as d, associationSpeciesLabel as f, isAnimalAssociationType as h, ASSOCIATION_THEMES as i, associationNeedDetailLabel as l, associationTypeLabel as m, ASSOCIATION_NEED_DETAIL_VALUES as n, associationInitials as o, associationThemeRank as p, ASSOCIATION_SPECIES_VALUES as r, associationNeedChipLabel as s, ASSOCIATION_NEEDS_VALUES as t, associationNeedLabel as u };
