import { t as formatCityLabel } from "./cityLabel-Bs-LKAqI.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/depEntraide-_P37Jl5k.js
/**
* Lots DEP-E1, DEP-E2 et DEP-E3 (16/12/2026, audit
* claude/lots/audit-depot-entraide-sorties-chantiers-16-decembre-2026.md, maquettes « v12 » du
* canevas https://claude.ai/artifact/LGSuGz8vnMmcFQ4nk7guZo, « Ok go » de Jérémie).
*
* Relevé de 90 jours : 149 membres ont ouvert le formulaire de coup de main, 33 ont publié.
* Les blocages vus à l'écran : la ville du profil n'est pas reprise, la durée est exigée sans le
* dire, la description demande 60 caractères alors que l'étape 1 dit « Une phrase suffit », et
* au téléphone une pastille de sujet ne remplit pas le champ.
*/
/** Pastilles de l'étape 1 au téléphone : chacune écrit le début de la phrase. */
var NEED_CHIP_PREFIX = {
	Jardin: "Un coup de main au jardin : ",
	Courses: "Des courses à rapporter : ",
	Trajet: "Un trajet à partager : ",
	Animaux: "Un coup de main avec un animal : ",
	Bricolage: "Un coup de main en bricolage : ",
	Jeux: "Une partie de jeu : "
};
var PREFIXES = Object.values(NEED_CHIP_PREFIX);
/** Le début de phrase posé par une pastille, s'il ouvre le titre. */
function chipPrefixOf(title) {
	const t = title.trimStart();
	return PREFIXES.find((p) => t.startsWith(p.trimEnd())) ?? null;
}
/** Ce que la personne a écrit elle-même, sans le début posé par la pastille. */
function ownTitleText(title) {
	const prefix = chipPrefixOf(title);
	const t = title.trimStart();
	return (prefix ? t.slice(prefix.trimEnd().length) : t).trim();
}
/**
* Toucher une pastille : son début de phrase remplace celui d'une autre pastille (ou s'écrit
* dans un champ vide) ; un texte écrit par la personne reste, le début est seulement posé devant.
* La retirer enlève son début de phrase. Le texte de la personne n'est jamais effacé.
*/
function applyChipPrefix(title, chipLabel) {
	const own = ownTitleText(title);
	if (!chipLabel) return own;
	const prefix = NEED_CHIP_PREFIX[chipLabel];
	if (!prefix) return title;
	return own ? `${prefix}${own.charAt(0).toLowerCase()}${own.slice(1)}` : prefix;
}
/** Lieu repris du profil : une commune de France avec son code postal, sinon rien. */
function placeFromProfile(profile) {
	if (!profile) return null;
	if ((profile.country || "FR").toUpperCase() !== "FR") return null;
	const postalCode = String(profile.postal_code || "").trim();
	const city = formatCityLabel(profile.city || "").trim();
	if (!city || !/^\d{5}$/.test(postalCode)) return null;
	return {
		city,
		postalCode
	};
}
/** Titre du bloc de portée de l'étape 3 : les personnes que la vague peut prévenir. */
function needAudienceTitle(count) {
	if (count <= 0) return "Votre besoin reste visible";
	return count === 1 ? "1 personne prête à aider" : `${count} personnes prêtes à aider`;
}
/** Libellés des étapes, au téléphone et à l'ordinateur. */
var NEED_STEP_LABELS = [
	"Votre besoin",
	"Le détail",
	"Où et quand"
];
/** Le nom de la rubrique, partout : menu, page, formulaire. */
var CHANTIERS_LABEL = "Chantiers";
/** Les quatre engagements cochés d'un seul geste ; l'assurance devient une information. */
var PROJET_ENGAGEMENT_KEYS = [
	"destinataire",
	"non_commercial",
	"presence",
	"sans_argent"
];
var PROJET_ENGAGEMENT_LINES = [
	"Le chantier a lieu chez vous ou sur un lieu dont vous êtes responsable, pour votre usage.",
	"Le lieu sert à vivre, à cultiver ou à partager, hors location et hors activité commerciale.",
	"Vous êtes présent pendant tout le chantier.",
	"Tout se fait sans argent, dans un sens comme dans l'autre."
];
/** « Proposer mon aide » ouvre la carte d'entraide ; l'en-tête dit d'où l'on vient. */
var AIDE_SOURCE = "aide";
var AIDE_CARD_EYEBROW = "Proposer mon aide";
var AIDE_CARD_TITLE = "Ce que vous faites volontiers pour les autres";
var AIDE_CARD_LEAD = "Votre carte s'affiche sur la page Entraide, et les besoins publiés près de chez vous vous arrivent par email. Vous choisissez ceux qui vous parlent.";
var AIDE_HREF = `/ma-ligne?source=${AIDE_SOURCE}`;
/**
* Premier manque d'une étape du chantier : le bouton reste actif et y mène (règle de DEP2 et de
* FIN2b, un bouton pâle se lisait comme cassé). Rien ne manque : null.
*/
function projetFirstMissing(step, d, mins) {
	const hit = [
		[
			1,
			d.title.trim().length < mins.title,
			"projet-title",
			"le nom du chantier"
		],
		[
			1,
			d.description.trim().length < mins.description,
			"projet-description",
			"ce qui se fera sur place"
		],
		[
			1,
			!d.nature,
			"projet-field-nature",
			"le genre de chantier"
		],
		[
			2,
			!d.city.trim() || !d.postalCode.trim(),
			"projet-field-place",
			"la commune"
		],
		[
			2,
			d.months.length === 0,
			"projet-field-months",
			"le mois d'accueil"
		],
		[
			2,
			!d.duration,
			"projet-field-duration",
			"la durée"
		],
		[
			2,
			!(Number(d.places) >= 1),
			"projet-places",
			"le nombre de personnes"
		],
		[
			3,
			d.transmis.length === 0,
			"projet-field-transmis",
			"ce que vous transmettez"
		],
		[
			3,
			!d.hebergement,
			"projet-field-hebergement",
			"le couchage"
		],
		[
			3,
			!d.engaged,
			"projet-field-engagement",
			"votre engagement"
		]
	].find(([s, missing]) => s <= step && missing);
	return hit ? {
		id: hit[2],
		label: hit[3]
	} : null;
}
//#endregion
export { AIDE_SOURCE as a, PROJET_ENGAGEMENT_KEYS as c, chipPrefixOf as d, needAudienceTitle as f, projetFirstMissing as h, AIDE_HREF as i, PROJET_ENGAGEMENT_LINES as l, placeFromProfile as m, AIDE_CARD_LEAD as n, CHANTIERS_LABEL as o, ownTitleText as p, AIDE_CARD_TITLE as r, NEED_STEP_LABELS as s, AIDE_CARD_EYEBROW as t, applyChipPrefix as u };
