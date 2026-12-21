//#region node_modules/.nitro/vite/services/ssr/assets/missionHomework-BoU0SemB.js
/**
* Lot J2d (14/10/2026) : aide aux devoirs, conditions de l'article 7.4 des
* CGU (version 9, en vigueur le 16/11/2026).
*
* Sur le modèle de src/lib/missionChildCare.ts : détection volontairement
* étroite (aide aux devoirs, soutien ou accompagnement scolaire), qui affiche
* un encadré d'information dans le formulaire de besoin, sans bloquer la
* publication. La garde d'un mineur reste refusée par isChildCareRequest.
*/
var PATTERNS = [
	/\baides?\s+aux?\s+devoirs?\b/i,
	/\b(?:soutien|accompagnement|aide)\s+scolaires?\b/i,
	/\b(?:faire|réviser|reviser|revoir)\s+(?:ses|les|mes|leurs|nos)\s+devoirs\b/i
];
function isHomeworkHelpRequest(title, description = "") {
	const text = `${title}\n${description}`;
	return PATTERNS.some((p) => p.test(text));
}
/** Savoir-faire concerné : « Aide aux devoirs », « Soutien scolaire en maths »… */
function isHomeworkSkill(label) {
	return /\bdevoirs?\b|\b(?:soutien|accompagnement|aide)\s+scolaires?\b/i.test(String(label ?? ""));
}
var HOMEWORK_CONDITIONS_TITLE = "Aide aux devoirs : les conditions";
/** CGU 7.4, en quatre puces courtes. */
var HOMEWORK_CONDITIONS = [
	"Vous publiez ce besoin en tant que parent ou représentant légal de l'enfant, et vous restez le seul interlocuteur de la personne qui aide.",
	"Vous, ou un autre adulte du foyer, êtes présent pendant toute la séance : chez vous, dans un lieu ouvert au public ou à distance depuis votre logement.",
	"Les échanges avec l'enfant ont lieu pendant les séances, et ses coordonnées restent dans votre foyer.",
	"Indiquez dans votre besoin la classe et la matière. Le prénom, la photo, l'école et l'adresse de l'enfant restent hors de Guardiens."
];
var HOMEWORK_CONDITIONS_SOURCE = "Conditions d'utilisation, article 7.4";
//#endregion
export { isHomeworkSkill as a, isHomeworkHelpRequest as i, HOMEWORK_CONDITIONS_SOURCE as n, HOMEWORK_CONDITIONS_TITLE as r, HOMEWORK_CONDITIONS as t };
