//#region node_modules/.nitro/vite/services/ssr/assets/declaredSource-DFVbpfDk.js
/**
* Lot SRC4 (16/11/2026) : réponse déclarée à « Comment avez-vous connu Guardiens ? ».
*
* Complète la source mesurée du lot SRC1 (UTM, référent) : la réponse du membre
* capte ce que la mesure perd (partage privé, bouche à oreille, nom tapé après
* une vidéo, réponse d'un assistant IA). Question facultative, une seule réponse,
* posée à l'étape d'accueil après l'inscription.
*
* Les valeurs sont figées : la base les contrôle (contrainte CHECK de
* public.profile_declared_sources, migration 0176). Toute modification de cette
* liste passe par une migration.
*/
var DECLARED_SOURCE_VALUES = [
	"tiktok",
	"instagram",
	"facebook",
	"groupe_facebook",
	"youtube",
	"linkedin",
	"google",
	"assistant_ia",
	"bouche_a_oreille",
	"association",
	"presse",
	"autre"
];
var DECLARED_SOURCE_LABELS = {
	tiktok: "TikTok",
	instagram: "Instagram",
	facebook: "Page Facebook",
	groupe_facebook: "Groupe Facebook",
	youtube: "YouTube",
	linkedin: "LinkedIn",
	google: "Recherche Google",
	assistant_ia: "Un assistant IA (ChatGPT, Gemini…)",
	bouche_a_oreille: "Un proche ou un voisin",
	association: "Une association",
	presse: "Article ou média",
	autre: "Autre"
};
function isDeclaredSource(value) {
	return typeof value === "string" && DECLARED_SOURCE_VALUES.includes(value);
}
function declaredSourceLabel(value) {
	if (!value) return "Sans réponse";
	return isDeclaredSource(value) ? DECLARED_SOURCE_LABELS[value] : value;
}
/**
* Enregistre la réponse une seule fois (la base ignore une seconde réponse).
* Ne lève jamais : une mesure n'empêche pas un membre d'avancer.
*/
async function recordDeclaredSource(client, answer, context) {
	if (!answer || !isDeclaredSource(answer)) return false;
	try {
		const { data, error } = await client.rpc("record_declared_source", {
			p_answer: answer,
			p_context: context
		});
		if (error) return false;
		return data === true;
	} catch {
		return false;
	}
}
function normalizeDeclaredSourceRows(rows) {
	if (!Array.isArray(rows)) return [];
	return rows.map((r) => ({
		answer: String(r?.answer ?? "sans_reponse"),
		members: Number(r?.members ?? 0) || 0,
		with_published_sit: Number(r?.with_published_sit ?? 0) || 0
	})).sort((a, b) => b.members - a.members);
}
//#endregion
export { recordDeclaredSource as a, normalizeDeclaredSourceRows as i, DECLARED_SOURCE_VALUES as n, declaredSourceLabel as r, DECLARED_SOURCE_LABELS as t };
