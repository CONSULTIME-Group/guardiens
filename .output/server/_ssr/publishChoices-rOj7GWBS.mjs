//#region node_modules/.nitro/vite/services/ssr/assets/publishChoices-rOj7GWBS.js
var PUBLISH_PATH = "/publier";
var PUBLISH_COPY = {
	title: "Que souhaitez-vous publier ?",
	intro: "Quatre façons de faire appel aux gens du coin. Guardiens est gratuit.",
	introThree: "Trois façons de faire appel aux gens du coin. Guardiens est gratuit.",
	footer: "La rencontre reste toujours facultative, avant comme après."
};
var CHOICES = {
	garde: {
		kind: "garde",
		to: "/sits/create",
		eyebrow: "Vous partez",
		title: "Une annonce de garde",
		text: "Quelqu'un s'installe chez vous et veille sur la maison et les animaux."
	},
	coup_de_main: {
		kind: "coup_de_main",
		to: "/petites-missions/creer",
		eyebrow: "Un service ponctuel",
		title: "Un coup de main",
		text: "Potager, courses, trajet, bricolage : une phrase suffit."
	},
	sortie: {
		kind: "sortie",
		to: "/sorties/proposer",
		eyebrow: "À plusieurs",
		title: "Une sortie",
		text: "Belote, balade, sport, atelier : vous fixez le jour et le nombre de places."
	},
	chantier: {
		kind: "chantier",
		to: "/projets/publier",
		eyebrow: "Vous accueillez",
		title: "Un chantier",
		text: "Une haie, un abri, un verger : des volontaires viennent le mener avec vous."
	}
};
var SITTER_ONLY_GARDE_EYEBROW = "Vous partez aussi ?";
/** La garde en tête ; en dernier pour un gardien seul. La sortie suit l'ouverture de la rubrique. */
function publishChoices(_space, outingsOpen, sitterOnly = false) {
	return (sitterOnly ? [
		"coup_de_main",
		"sortie",
		"chantier",
		"garde"
	] : [
		"garde",
		"coup_de_main",
		"sortie",
		"chantier"
	]).filter((k) => k !== "sortie" || outingsOpen).map((k) => sitterOnly && k === "garde" ? {
		...CHOICES.garde,
		eyebrow: SITTER_ONLY_GARDE_EYEBROW
	} : CHOICES[k]);
}
/** Lot PUB-R2 : l'interrupteur de disponibilité en tête de /publier, côté gardien. */
var AVAILABILITY_COPY = {
	eyebrow: "Votre profil de gardien",
	title: "Je suis disponible",
	on: "Les propriétaires du coin peuvent vous inviter sur leurs gardes.",
	off: "Activez-le : les propriétaires du coin pourront vous inviter sur leurs gardes.",
	others: "Ou faire appel aux gens du coin",
	error: "Impossible de mettre à jour votre disponibilité."
};
//#endregion
export { publishChoices as i, PUBLISH_COPY as n, PUBLISH_PATH as r, AVAILABILITY_COPY as t };
