//#region node_modules/.nitro/vite/services/ssr/assets/missionCategories-CoPyOVKo.js
var MISSION_CATEGORIES = [
	{
		key: "animals",
		label: "Animaux"
	},
	{
		key: "garden",
		label: "Jardin"
	},
	{
		key: "house",
		label: "Maison et bricolage"
	},
	{
		key: "errand",
		label: "Courses et livraisons"
	},
	{
		key: "transport",
		label: "Transport et accompagnement"
	},
	{
		key: "company",
		label: "Présence et compagnie"
	},
	{
		key: "skills",
		label: "Savoir-faire et démarches"
	},
	{
		key: "projet",
		label: "Projet participatif"
	},
	{
		key: "other",
		label: "Autre"
	}
];
var MISSION_CATEGORY_LABEL = Object.fromEntries(MISSION_CATEGORIES.map((c) => [c.key, c.label]));
/** Libellé sûr pour une valeur venue de la base, y compris inconnue. */
function missionCategoryLabel(value) {
	if (!value) return "Autre";
	return MISSION_CATEGORY_LABEL[value] || "Autre";
}
/**
* Catégories proposées en filtre dans le fil d'entraide.
* Le fil exclut les projets participatifs par construction, la catégorie
* `projet` resterait donc à zéro. L'administration, elle, continue de lire
* MISSION_CATEGORIES pour filtrer sur la valeur réelle.
*/
var ENTRAIDE_FILTER_CATEGORIES = MISSION_CATEGORIES.filter((c) => c.key !== "projet");
/**
* Lot E6 (11/10/2026) : catégorie déduite du titre et de la description, sans
* rien demander de plus dans le formulaire. Ordre de priorité : animaux,
* jardin, transport, maison, courses, compagnie, savoir-faire ; sinon « other ».
*/
var CATEGORY_RULES = [
	{
		key: "animals",
		rx: /\b(chiens?|chienne|chats?|chatons?|chevaux|cheval|poules?|lapins?|animal|animaux|litiere|veterinaire|teckel|anes?|chevres?|moutons?|nourrir (le|la|les|mon|ma|mes) (chien|chat|chevaux|poules|animaux))\b/
	},
	{
		key: "garden",
		rx: /\b(jardin|potager|arros\w*|tomates?|tondre|tonte|haies?|pelouse|semis|recolte\w*|legumes|plantations?|desherb\w*|rempot\w*|monsteras?|plantes? d.interieur)\b/
	},
	{
		key: "transport",
		rx: /\b(transport\w*|trajets?|covoiturage|gare|aeroport|conduire|emmener|vehicule|camion\w*)\b/
	},
	{
		key: "house",
		rx: /\b(meubles?|monter|bricol\w*|repar\w*|peindre|peinture|etageres?|bibliotheque|demenag\w*|cartons?|poncer|ponceuse|perceuse|menage|fuite|plomberie|coiffeuse|canape)\b/
	},
	{
		key: "errand",
		rx: /\b(courses|livraisons?|colis|pharmacie|supermarche|boulangerie)\b/
	},
	{
		key: "company",
		rx: /\b(jeux?|belote|cartes|scrabble|compagnie|discuter|promenade|balade|lecture|visite)\b/
	},
	{
		key: "skills",
		rx: /\b(informatique|ordinateur|smartphone|telephone|administrati\w*|formulaires?|impots|anglais|cours|coudre|couture|rideaux|traduction)\b/
	}
];
var fold = (value) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
/** Le titre décide d'abord ; la description ne sert que si le titre ne dit rien. */
function inferMissionCategory(title, description) {
	const texts = [fold(title ?? ""), fold(`${title ?? ""} ${description ?? ""}`)];
	for (const text of texts) for (const rule of CATEGORY_RULES) if (rule.rx.test(text)) return rule.key;
	return "other";
}
//#endregion
export { missionCategoryLabel as a, inferMissionCategory as i, MISSION_CATEGORIES as n, MISSION_CATEGORY_LABEL as r, ENTRAIDE_FILTER_CATEGORIES as t };
