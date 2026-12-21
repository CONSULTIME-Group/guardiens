//#region node_modules/.nitro/vite/services/ssr/assets/sitterDistinctLine-Bk0sLwyl.js
/**
* Ligne distinctive d'un gardien dans « Près de chez vous » (lots D1, D1b).
*
* Logique pure. Chaque ligne dit ce qui distingue CE gardien des autres
* gardiens affichés dans la même liste :
*  - les savoir-faire et centres d'intérêt partagés par TOUS les gardiens
*    affichés sont retirés (ils ne distinguent personne : chiens, chats,
*    lecture...) ;
*  - un savoir-faire ou un centre d'intérêt déjà cité sur une ligne
*    précédente n'est pas répété ;
*  - la simple garde de chiens ou de chats n'est jamais citée ;
*  - au plus 3 fragments et 80 caractères ;
*  - deux lignes identiques sont impossibles : une ligne qui répéterait
*    une ligne précédente est complétée, sinon laissée vide (le composant
*    n'affiche alors rien sous le prénom).
*/
var ANIMAL_CODE = {
	dog: "Chiens",
	cat: "Chats",
	bird: "Oiseaux",
	horse: "Chevaux",
	nac: "NAC",
	farm: "Animaux de ferme",
	rodent: "NAC",
	reptile: "NAC",
	rabbit: "NAC",
	fish: "NAC"
};
/** Codes d'espèces anglais ramenés aux libellés français (partagé avec sitterSkillGroups). */
function normalizeAnimalTypes(animalTypes) {
	return (animalTypes ?? []).filter((a) => typeof a === "string" && a.trim().length > 0).map((a) => ANIMAL_CODE[a.trim()] ?? a.trim());
}
var MAX_ITEMS_PER_FRAGMENT = 3;
var SEP = " · ";
var COMPOSITION = {
	famille: "en famille",
	couple: "en couple",
	solo: "en solo"
};
/**
* Savoir-faire citables, du plus distinctif au plus courant.
* Volontairement absents : garde de chiens, garde de chats, ménage, colis.
*/
var SKILL_ITEMS = [
	{
		label: "animaux de ferme",
		skills: [
			"Animaux de ferme",
			"Soins animaux de ferme",
			"Soins poules"
		],
		animals: ["Animaux de ferme"]
	},
	{
		label: "chevaux",
		skills: ["Soins chevaux", "Cheval / poney"],
		animals: ["Chevaux"]
	},
	{
		label: "NAC",
		skills: ["NAC (rongeurs, reptiles, oiseaux)"],
		animals: ["NAC"]
	},
	{
		label: "oiseaux",
		animals: ["Oiseaux"]
	},
	{
		label: "médicaments",
		skills: ["Administration médicaments animaux", "Administration de médicaments"]
	},
	{
		label: "insuline",
		skills: ["Injection insuline / diabète", "Injection sous-cutanée chat"]
	},
	{
		label: "animal âgé",
		skills: ["Animal âgé ou en fin de vie"]
	},
	{
		label: "suivi post-opératoire",
		skills: ["Soin post-opératoire"]
	},
	{
		label: "premiers secours",
		skills: ["Premiers secours animaux", "Soins vétérinaires de base"]
	},
	{
		label: "potager",
		skills: [
			"Potager",
			"Soin du potager",
			"Jardinage naturel"
		]
	},
	{
		label: "arrosage des plantes",
		skills: ["Arrosage plantes", "Arrosage"]
	},
	{
		label: "entretien du jardin",
		skills: [
			"Tonte et entretien jardin",
			"Taille de haies",
			"Horticulture"
		],
		prefixes: ["tonte"]
	},
	{
		label: "promenades",
		skills: ["Promenade chiens", "promener des chiens"]
	},
	{
		label: "éducation canine",
		skills: ["Éducation canine", "Éducation positive"]
	},
	{
		label: "chiens réactifs ou peureux",
		skills: ["Chien réactif ou peureux"]
	},
	{
		label: "soins des chats",
		skills: ["Soins chats"]
	},
	{
		label: "chats FIV ou FeLV",
		skills: ["Chat FIV / FeLV"]
	},
	{
		label: "chiots et chatons",
		skills: ["Chiot / chaton non propre"]
	},
	{
		label: "piscine",
		skills: ["Entretien piscine", "Entretien bassins"]
	},
	{
		label: "petites réparations",
		skills: [
			"Petites réparations",
			"Bricolage",
			"Petits travaux",
			"Montage de meubles"
		]
	}
];
var norm = (s) => s.trim().toLowerCase();
var capFirst = (t) => t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
var fmtAvg = (n) => (Math.round(n * 10) / 10).toFixed(1).replace(".", ",");
function experienceFragment(raw) {
	const v = norm(String(raw ?? ""));
	if (!v || v.startsWith("débutant") || v.startsWith("debutant")) return null;
	if (v.startsWith("5+") || v.includes("plus de 5")) return "plus de 5 ans d'expérience";
	if (v.startsWith("3-5") || v.startsWith("2-5") || v.includes("2 à 5") || v.includes("3 à 5")) return "de 2 à 5 ans d'expérience";
	return null;
}
/** Savoir-faire citables d'un gardien, dans l'ordre de SKILL_ITEMS. */
function sitterSkillItems(s) {
	const skillSet = new Set([...s.competences ?? [], ...s.special_animal_skills ?? []].filter((x) => typeof x === "string" && x.trim().length > 0).map(norm));
	const animals = new Set(normalizeAnimalTypes(s.animal_types).map(norm));
	return SKILL_ITEMS.filter((it) => (it.skills ?? []).some((k) => skillSet.has(norm(k))) || (it.prefixes ?? []).some((p) => [...skillSet].some((v) => v.startsWith(p))) || (it.animals ?? []).some((a) => animals.has(norm(a)))).map((it) => it.label);
}
function sitterInterests(s) {
	const out = [];
	for (const i of s.interests ?? []) {
		if (typeof i !== "string" || !i.trim()) continue;
		const v = norm(i);
		if (!out.includes(v)) out.push(v);
	}
	return out;
}
var fragText = (f, maxItems = MAX_ITEMS_PER_FRAGMENT) => f.kind === "fact" ? f.text : `${f.prefix}${f.items.slice(0, maxItems).join(", ")}`;
/** Fragments candidats d'un gardien, par priorité, avant tout filtrage de liste. */
function candidateFragments(s, skills, interests, order = "dashboard") {
	const out = [];
	const sits = s.completed_sits_count ?? 0;
	if (sits > 0) out.push({
		kind: "fact",
		text: `${sits} garde${sits > 1 ? "s" : ""} réalisée${sits > 1 ? "s" : ""}`
	});
	const nrev = s.reviews_count ?? 0;
	if (nrev > 0 && typeof s.reviews_avg === "number" && s.reviews_avg > 0) out.push({
		kind: "fact",
		text: `${nrev} avis, moyenne ${fmtAvg(s.reviews_avg)}`
	});
	const comp = COMPOSITION[norm(String(s.sitter_type ?? ""))];
	if (comp) out.push({
		kind: "fact",
		text: comp
	});
	const skillFrag = skills.length > 0 ? {
		kind: "list",
		prefix: "",
		items: skills
	} : null;
	if (order === "card" && skillFrag) out.push(skillFrag);
	if (s.has_vehicle === true) out.push({
		kind: "fact",
		text: "véhiculé"
	});
	const exp = experienceFragment(s.experience_years);
	if (exp) out.push({
		kind: "fact",
		text: exp
	});
	if (order === "dashboard" && skillFrag) out.push(skillFrag);
	if (interests.length > 0 && !(order === "card" && skillFrag)) out.push({
		kind: "list",
		prefix: "centres d'intérêt : ",
		items: interests
	});
	return out;
}
function buildLine(frags) {
	const picked = frags.slice(0, 3).map((f) => ({
		f,
		max: MAX_ITEMS_PER_FRAGMENT
	}));
	const render = () => picked.map((p) => fragText(p.f, p.max)).join(SEP);
	while (picked.length > 1 && render().length > 80) {
		const last = picked[picked.length - 1];
		if (last.f.kind === "list" && last.max > 1) last.max -= 1;
		else picked.pop();
	}
	const used = picked.map((p) => p.f.kind === "list" ? {
		...p.f,
		items: p.f.items.slice(0, p.max)
	} : p.f);
	return {
		line: capFirst(render()),
		used,
		count: picked.length
	};
}
/** Lignes d'une liste entière, dans l'ordre d'affichage. */
function sitterDistinctLines(sitters) {
	const skillsBy = sitters.map(sitterSkillItems);
	const interestsBy = sitters.map(sitterInterests);
	const commonTo = (lists) => lists.length < 2 ? /* @__PURE__ */ new Set() : new Set(lists[0].filter((x) => lists.every((l) => l.includes(x))));
	const commonSkills = commonTo(skillsBy);
	const commonInterests = commonTo(interestsBy);
	const shownItems = /* @__PURE__ */ new Set();
	const shownLines = /* @__PURE__ */ new Set();
	return sitters.map((s, i) => {
		const frags = candidateFragments(s, skillsBy[i].filter((x) => !commonSkills.has(x) && !shownItems.has(x)), interestsBy[i].filter((x) => !commonInterests.has(x) && !shownItems.has(x)));
		let { line, used, count } = buildLine(frags);
		if (line && shownLines.has(line.toLowerCase())) {
			const next = frags[count];
			const retry = next ? buildLine([...frags.slice(0, Math.min(count, 2)), next]) : null;
			if (retry && retry.line && !shownLines.has(retry.line.toLowerCase())) ({line, used, count} = retry);
			else return "";
		}
		used.forEach((f) => {
			if (f.kind === "list") f.items.forEach((x) => shownItems.add(x));
		});
		if (line) shownLines.add(line.toLowerCase());
		return line;
	});
}
/**
* Lot R1 : ligne propre à UNE carte de recherche. Aucun retrait des éléments
* communs à la liste ni de non-répétition entre cartes. Avec
* omitSitsAndReviews, gardes et note (déjà dans la ligne meta) sont exclues.
*/
function sitterCardLine(sitter, opts = {}) {
	const c = sitter._card ?? {};
	const pick = (v, f) => (Array.isArray(v) ? v.length > 0 : v != null && v !== "") ? v : f;
	const merged = {
		...sitter,
		competences: pick(sitter.competences, c.competences),
		special_animal_skills: pick(sitter.special_animal_skills, c.special_animal_skills),
		interests: pick(sitter.interests, c.interests),
		experience_years: pick(sitter.experience_years, c.experience_years)
	};
	const s = opts.omitSitsAndReviews ? {
		...merged,
		completed_sits_count: 0,
		reviews_count: 0,
		reviews_avg: null
	} : merged;
	return buildLine(candidateFragments(s, sitterSkillItems(s), sitterInterests(s), "card")).line;
}
//#endregion
export { sitterCardLine as n, sitterDistinctLines as r, normalizeAnimalTypes as t };
