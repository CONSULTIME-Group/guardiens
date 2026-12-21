//#region node_modules/.nitro/vite/services/ssr/assets/fiche1-CUnFDSUc.js
var FICHE1_PREVIEW_KEY = "guardiens_fiche1_preview";
function readFiche1Preview() {
	if (typeof window === "undefined") return void 0;
	try {
		const param = new URLSearchParams(window.location.search).get("fiche");
		if (param !== null) {
			const value = param === "off" || param === "0" ? "off" : "on";
			window.sessionStorage.setItem(FICHE1_PREVIEW_KEY, value);
		}
		const stored = window.sessionStorage.getItem(FICHE1_PREVIEW_KEY);
		if (stored === "on" || stored === "off") return stored;
	} catch {}
}
function fiche1Active(isAdmin, live = true, preview = readFiche1Preview()) {
	if (preview === "on") return true;
	if (preview === "off") return false;
	return live || isAdmin;
}
/** Paramètres d'adresse qui demandent un geste propre à l'ancienne fiche. */
var FICHE1_KEEP_PARAMS = [
	"postuler",
	"invitation",
	"view"
];
function hasFiche1KeepParam(search) {
	try {
		const params = new URLSearchParams(search);
		return FICHE1_KEEP_PARAMS.some((p) => params.has(p));
	} catch {
		return false;
	}
}
/** Vrai quand ce membre lit la fiche unique plutôt que l'ancienne fiche. */
function fiche1UsesPublicSheet(s) {
	return s.active && !s.isOwner && s.sitStatus === "published" && !s.hasApplication && !s.hasInvitation && s.canApply && !s.keepParam;
}
var PLURAL = {
	dog: "chiens",
	cat: "chats",
	horse: "chevaux",
	bird: "oiseaux",
	rodent: "rongeurs",
	fish: "poissons",
	reptile: "reptiles",
	farm_animal: "animaux de ferme",
	nac: "animaux"
};
var SINGULAR = {
	dog: "chien",
	cat: "chat",
	horse: "cheval",
	bird: "oiseau",
	rodent: "rongeur",
	fish: "poisson",
	reptile: "reptile",
	farm_animal: "animal",
	nac: "animal"
};
/** « chats », « chien », « animaux » : le mot des animaux de l'annonce. */
function petsWord(species) {
	const list = species.filter((s) => !!s);
	if (list.length === 0) return "animaux";
	const kinds = Array.from(new Set(list));
	if (kinds.length > 1) return "animaux";
	return list.length > 1 ? PLURAL[kinds[0]] ?? "animaux" : SINGULAR[kinds[0]] ?? "animal";
}
/**
* Ce que le gardien gagne à demander au propriétaire, d'après ce que l'annonce
* ne dit pas encore. Rien quand l'annonce décrit déjà le quotidien et le
* logement : le bloc ne s'affiche pas.
*/
/** Logements au féminin (FICHE1b : « Le maison en détail » vu en ligne le 15/12). */
var FEMININE_HOUSES = /* @__PURE__ */ new Set([
	"maison",
	"ferme",
	"villa",
	"péniche",
	"longère",
	"cabane",
	"roulotte"
]);
/** Le nom du logement en minuscules ; « Autre » ou vide donne « logement ». */
function houseNoun(word) {
	const w = (word ?? "").trim().toLocaleLowerCase("fr");
	return !w || w === "autre" ? "logement" : w;
}
function sitAsks(input) {
	if (input.hasRoutine && input.hasHouseDescription) return [];
	const asks = [];
	if (!input.hasRoutine && input.petSpecies.length > 0) {
		const word = petsWord(input.petSpecies);
		const single = input.petSpecies.length === 1;
		const of = single ? `du ${word}` : `des ${word}`;
		asks.push({
			label: `Le quotidien ${of} : repas, soins, habitudes`,
			phrase: `le quotidien ${single ? "de votre " : "de vos "}${word} (repas, soins, habitudes)`
		});
	}
	asks.push({
		label: "L'arrivée et la remise des clés",
		phrase: "la remise des clés à l'arrivée"
	});
	if (!input.hasHouseDescription) {
		const house = houseNoun(input.houseWord);
		const article = /^[aeiouyhéè]/i.test(house) ? "L'" : FEMININE_HOUSES.has(house) ? "La " : "Le ";
		asks.push({
			label: `${article}${house} en détail`,
			phrase: `${article.toLocaleLowerCase("fr")}${house}`
		});
	}
	return asks;
}
/** « J'aimerais aussi en savoir plus sur a, b et c. » */
function asksSentence(phrases) {
	const list = phrases.map((p) => p.trim()).filter(Boolean);
	if (list.length === 0) return "";
	return `J'aimerais aussi en savoir plus sur ${list.length === 1 ? list[0] : `${list.slice(0, -1).join(", ")} et ${list[list.length - 1]}`}.`;
}
/** Coupe un texte vers `max` signes, en fin de phrase (sinon en fin de mot) ; rest vide = rien à déplier. */
function clipAtSentence(text, max = 400, minRest = 120) {
	const t = text.trim();
	if (t.length <= max + minRest) return {
		head: t,
		rest: ""
	};
	const window = t.slice(0, max + 1);
	let cut = -1;
	const re = /[.!?…»)](?=\s)|\n/g;
	let m;
	while (m = re.exec(window)) if (m.index >= max * .5) cut = m.index + 1;
	if (cut < 0) {
		const comma = Math.max(window.lastIndexOf(", "), window.lastIndexOf("; "));
		const sp = window.lastIndexOf(" ");
		cut = comma > max * .5 ? comma + 1 : sp > max * .5 ? sp : max;
	}
	const head = t.slice(0, cut).trimEnd();
	const rest = t.slice(cut).trimStart();
	if (rest.length < minRest) return {
		head: t,
		rest: ""
	};
	return {
		head,
		rest
	};
}
/** Animaux affichés et nombre replié derrière « +N ». */
function petsShown(pets, expanded, visible = 5) {
	if (expanded || pets.length <= visible + 1) return {
		shown: pets,
		hidden: 0
	};
	return {
		shown: pets.slice(0, visible),
		hidden: pets.length - visible
	};
}
/** Sous ce nombre de signes restants, les consignes ne commencent pas : elles attendent « Lire la suite ». */
var EXPECTATIONS_MIN_HEAD = 120;
function clipOwnerTexts(ownerText, expectationsText, budget = 500, minRest = 120) {
	const o = ownerText.trim();
	const e = expectationsText.trim();
	if (o.length + e.length <= budget + minRest) return {
		owner: o,
		ownerCut: false,
		expectations: e,
		expectationsCut: false,
		hasMore: false
	};
	if (o.length >= budget - EXPECTATIONS_MIN_HEAD) {
		const { head, rest } = clipAtSentence(o, budget, minRest);
		const ownerCut = rest.length > 0;
		return {
			owner: head,
			ownerCut,
			expectations: "",
			expectationsCut: e.length > 0,
			hasMore: ownerCut || e.length > 0
		};
	}
	const { head, rest } = clipAtSentence(e, budget - o.length, minRest);
	return {
		owner: o,
		ownerCut: false,
		expectations: head,
		expectationsCut: rest.length > 0,
		hasMore: rest.length > 0
	};
}
//#endregion
export { hasFiche1KeepParam as a, sitAsks as c, fiche1UsesPublicSheet as i, clipOwnerTexts as n, petsShown as o, fiche1Active as r, readFiche1Preview as s, asksSentence as t };
