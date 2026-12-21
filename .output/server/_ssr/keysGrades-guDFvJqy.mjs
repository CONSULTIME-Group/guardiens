//#region node_modules/.nitro/vite/services/ssr/assets/keysGrades-guDFvJqy.js
var GRADES = [
	{
		level: 1,
		name: "Nouvelle tête",
		short: "Nouvelle tête",
		key: "une première clé",
		withCommune: false,
		proof: "Un compte créé : le premier pas.",
		slug: "nouvelle-tete"
	},
	{
		level: 2,
		name: "Visage connu",
		short: "Visage connu",
		key: "la clé à votre nom",
		withCommune: false,
		proof: "Un premier geste confirmé par un autre membre.",
		slug: "visage-connu"
	},
	{
		level: 3,
		name: "Figure du quartier",
		short: "Figure du quartier",
		key: "le double des clés",
		withCommune: false,
		proof: "Une présence régulière et trois gestes confirmés.",
		slug: "figure-du-quartier"
	},
	{
		level: 4,
		name: "Pilier",
		short: "Pilier",
		key: "le trousseau",
		withCommune: true,
		proof: "Six gestes confirmés, dont deux gardes notées.",
		slug: "pilier"
	},
	{
		level: 5,
		name: "Légende",
		short: "Légende",
		key: "la clé d'honneur",
		withCommune: true,
		proof: "Une dizaine de gestes confirmés, et des membres qui reviennent.",
		slug: "legende"
	},
	{
		level: 6,
		name: "Maire de cœur",
		short: "Maire de cœur",
		key: "la clé de la ville",
		withCommune: true,
		proof: "Un engagement confirmé par de nombreux membres.",
		slug: "maire-de-coeur"
	}
];
var GRADE_LADDER = {
	2: {
		points: 50,
		facts: 1
	},
	3: {
		points: 150,
		facts: 3,
		weeks: 4
	},
	4: {
		points: 400,
		facts: 6,
		gardes: 2
	},
	5: {
		points: 1e3,
		facts: 12,
		gardes: 5,
		families: 2
	},
	6: {
		points: 2e3,
		facts: 25,
		gardes: 10,
		families: 3
	}
};
/** Conditions d'une clé en plus des points, avec la valeur actuelle du membre. */
function gradeConditions(g, rule) {
	const out = [];
	const add = (key, label, current, target) => {
		if (target) out.push({
			key,
			label,
			current,
			target,
			done: current >= target
		});
	};
	add("facts", "Gestes confirmés", g.facts ?? 0, rule.facts);
	add("weeks", "Semaines actives", g.active_weeks ?? 0, rule.weeks);
	add("gardes", "Dont gardes notées", g.owner_sits ?? 0, rule.gardes);
	add("families", "Familles de gestes (garde, entraide, sorties)", g.families ?? 0, rule.families);
	return out;
}
/** « + 6 gestes confirmés, dont 2 gardes » : les conditions d'une clé en une ligne. */
function gradeRuleLine(rule) {
	const parts = [`${rule.facts} ${rule.facts > 1 ? "gestes confirmés" : "geste confirmé"}`];
	if (rule.weeks) parts.push(`sur ${rule.weeks} semaines actives`);
	if (rule.gardes) parts.push(`dont ${rule.gardes} ${rule.gardes > 1 ? "gardes" : "garde"}`);
	if (rule.families) parts.push(rule.families >= 3 ? "dans les 3 familles" : `dans ${rule.families} familles`);
	return `+ ${parts.join(", ")}`;
}
function gradeDef(level) {
	return GRADES[Math.min(6, Math.max(1, Math.round(level || 1))) - 1];
}
/**
* Commune du profil telle qu'elle se lit dans un titre : casse de titre,
* arrondissement retiré (« LYON 4EME » devient « Lyon », la ville en grande ville).
*/
function communeLabel(city) {
	if (!city) return null;
	const trimmed = city.trim().replace(/\s+(\d{1,2})\s*(er|ere|e|eme|ème|è)?$/i, "").trim();
	if (!trimmed) return null;
	const small = /* @__PURE__ */ new Set([
		"de",
		"du",
		"des",
		"la",
		"le",
		"les",
		"en",
		"sur",
		"sous",
		"lès",
		"lez",
		"et",
		"aux",
		"au"
	]);
	return trimmed.toLowerCase().split(/(\s+|-)/).map((part, i) => {
		if (/^(\s+|-)$/.test(part) || !part) return part;
		if (i > 0 && small.has(part)) return part;
		if (/^[ld]'/.test(part)) return part.slice(0, 2) + part.charAt(2).toUpperCase() + part.slice(3);
		return part.charAt(0).toUpperCase() + part.slice(1);
	}).join("");
}
/** « de Caluire », « d'Écully » : préposition devant le nom de commune. */
function ofCommune(commune) {
	return /^[aeiouyàâäéèêëîïôöùûüh]/i.test(commune) ? `d'${commune}` : `de ${commune}`;
}
/** Titre complet du profil : « Pilier de Caluire » ; sans commune, « Pilier ». */
function gradeTitle(level, city) {
	const def = gradeDef(level);
	if (!def.withCommune) return def.name;
	const commune = communeLabel(city);
	return commune ? `${def.name} ${ofCommune(commune)}` : def.name;
}
/** Titre court des listes : « Pilier », « Figure du quartier ». */
function gradeShortTitle(level) {
	return gradeDef(level).short;
}
function emblemSrc(level, size = 96) {
	const def = gradeDef(level);
	return `/cles/cle-${def.level}-${def.slug}-${size}.webp`;
}
/** Texte alternatif de l'emblème : « Grade : Visage connu, la clé à votre nom ». */
function emblemAlt(level, city) {
	const def = gradeDef(level);
	return `Grade : ${gradeTitle(level, city)}, ${def.key}`;
}
/** Le grade est public à partir du niveau 2. */
function isPublicLevel(level) {
	return typeof level === "number" && level >= 2 && level <= 6;
}
var ladderFloor = (level) => level <= 1 ? 0 : GRADE_LADDER[level].points;
function conditionLeft(c) {
	const n = c.target - c.current;
	if (c.key === "facts") return `${n} geste${n > 1 ? "s" : ""} confirmé${n > 1 ? "s" : ""} de plus`;
	if (c.key === "weeks") return `${n} semaine${n > 1 ? "s" : ""} active${n > 1 ? "s" : ""} de plus`;
	if (c.key === "gardes") return `${n} garde${n > 1 ? "s" : ""} notée${n > 1 ? "s" : ""} de plus`;
	return c.target >= 3 ? "des gestes dans les trois familles : garde, entraide, sorties" : "des gestes dans une deuxième famille";
}
/**
* Palier suivant sur l'échelle unique : points qui restent et première
* condition qui manque. Rien au niveau 6.
*/
function nextGrade(g) {
	const level = Math.max(1, Math.min(6, g.level || 1));
	if (level >= 6) return null;
	const target = level + 1;
	const rule = GRADE_LADDER[target];
	const missing = gradeConditions(g, rule).find((c) => !c.done);
	return {
		level: target,
		pointsLeft: Math.max(0, rule.points - g.points),
		from: Math.min(ladderFloor(level), rule.points),
		to: rule.points,
		extra: missing ? conditionLeft(missing) : null
	};
}
var GRADES_PAGE_PATH = "/grades";
//#endregion
export { emblemAlt as a, gradeDef as c, gradeTitle as d, isPublicLevel as f, communeLabel as i, gradeRuleLine as l, GRADES_PAGE_PATH as n, emblemSrc as o, nextGrade as p, GRADE_LADDER as r, gradeConditions as s, GRADES as t, gradeShortTitle as u };
