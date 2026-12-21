//#region node_modules/.nitro/vite/services/ssr/assets/projets-DqC7OmqL.js
/**
* Projets participatifs : libellés et mises en forme partagés par la carte,
* la page de destination et la page de détail. Un projet est une ligne de
* small_missions avec category = 'projet', mais il se lit comme une annonce.
*/
/** Durées en paliers, lisibles par une personne qui prévoit un déplacement. */
var PROJET_DURATION_LABELS = {
	"1-2h": "1 à 2 heures",
	half_day: "Une demi-journée",
	day: "Une journée",
	weekend: "Un week-end",
	few_days: "3 à 5 jours",
	several: "Plusieurs jours",
	week: "Une semaine",
	two_weeks: "Deux semaines",
	month_plus: "Un mois et plus"
};
function projetDurationLabel(duration) {
	if (!duration) return null;
	return PROJET_DURATION_LABELS[duration] || duration;
}
/**
* Nature du projet, liste fermée. Elle qualifie le chantier en un mot,
* elle est stockée dans small_missions.nature_projet.
*/
var PROJET_NATURE_LABELS = {
	jardin: "Jardin et potager",
	construction: "Construction et bricolage",
	lowtech: "Low tech et récupération",
	renovation: "Rénovation écologique",
	animaux: "Abris et aménagements pour animaux",
	evenement: "Événement",
	autre: "Autre"
};
var PROJET_NATURE_VALUES = Object.keys(PROJET_NATURE_LABELS);
function projetNatureLabel(value) {
	if (!value) return null;
	return PROJET_NATURE_LABELS[value] || null;
}
/** Hébergement proposé sur place. */
var HEBERGEMENT_LABELS = {
	chambre: "Une chambre sur place",
	dortoir: "Un couchage en dortoir",
	camping: "Un emplacement de camping",
	aucun: "Chacun organise son couchage"
};
function hebergementLabel(value) {
	if (!value) return null;
	return HEBERGEMENT_LABELS[value] || value;
}
var MONTHS = [
	"janvier",
	"février",
	"mars",
	"avril",
	"mai",
	"juin",
	"juillet",
	"août",
	"septembre",
	"octobre",
	"novembre",
	"décembre"
];
function capitalize(s) {
	return s.charAt(0).toUpperCase() + s.slice(1);
}
/**
* Période en clair, au mois : « Octobre », « Octobre à novembre ».
* Renvoie null quand aucune date n'est renseignée.
*/
function formatProjetPeriod(start, end) {
	const toMonth = (raw) => {
		if (!raw) return null;
		const d = new Date(raw);
		if (isNaN(d.getTime())) return null;
		return MONTHS[d.getMonth()];
	};
	const a = toMonth(start);
	const b = toMonth(end);
	if (a && b && a !== b) return `${capitalize(a)} à ${b}`;
	if (a) return capitalize(a);
	if (b) return capitalize(b);
	return null;
}
/**
* Savoir-faire d'un chantier, liste fermée en cinq familles. Aucune table,
* aucune jointure : les clés sont stockées telles quelles dans
* small_missions.savoir_faire_attendus et savoir_faire_transmis.
*/
var PROJET_SAVOIR_FAIRE = [
	{
		family: "Jardin et potager",
		items: [
			{
				key: "permaculture",
				label: "Permaculture"
			},
			{
				key: "taille_greffe",
				label: "Taille et greffe"
			},
			{
				key: "haie",
				label: "Plantation de haie"
			},
			{
				key: "potager",
				label: "Potager"
			},
			{
				key: "compost",
				label: "Compost"
			}
		]
	},
	{
		family: "Construction",
		items: [
			{
				key: "pierre_seche",
				label: "Pierre sèche"
			},
			{
				key: "maconnerie",
				label: "Maçonnerie"
			},
			{
				key: "bois",
				label: "Charpente et travail du bois"
			},
			{
				key: "toiture",
				label: "Toiture"
			},
			{
				key: "enduits",
				label: "Enduits terre et chaux"
			}
		]
	},
	{
		family: "Low tech",
		items: [
			{
				key: "reemploi",
				label: "Récupération et réemploi"
			},
			{
				key: "reparation",
				label: "Réparation"
			},
			{
				key: "solaire",
				label: "Solaire et séchage"
			},
			{
				key: "electricite",
				label: "Électricité de base"
			}
		]
	},
	{
		family: "Animaux",
		items: [
			{
				key: "abri_cloture",
				label: "Abri et clôture"
			},
			{
				key: "poulailler",
				label: "Poulailler"
			},
			{
				key: "soins_animaux",
				label: "Soins de base aux animaux"
			}
		]
	},
	{
		family: "Autour du chantier",
		items: [
			{
				key: "cuisine",
				label: "Cuisine et conserves"
			},
			{
				key: "organisation",
				label: "Organiser un chantier"
			},
			{
				key: "accueil",
				label: "Accueillir du monde"
			}
		]
	}
];
var SAVOIR_FAIRE_MAP = PROJET_SAVOIR_FAIRE.reduce((acc, group) => {
	group.items.forEach((item) => {
		acc[item.key] = item.label;
	});
	return acc;
}, {});
function savoirFaireLabel(key) {
	if (!key) return null;
	return SAVOIR_FAIRE_MAP[key] || null;
}
/** Ce que le porteur met à disposition sur place. */
var PROJET_OFFRE_LABELS = {
	outils: "Outils fournis",
	protection: "Équipement de protection",
	atelier: "Accès à l'atelier",
	gare: "On vient vous chercher à la gare"
};
function offreLabel(value) {
	if (!value) return null;
	return PROJET_OFFRE_LABELS[value] || null;
}
/**
* Période d'accueil fidèle aux mois cochés, jamais fusionnée en intervalle.
* Les mois qui se suivent à partir de trois sont regroupés (« Mai à juillet
* 2027 »), les autres sont listés (« Mai et septembre 2027 »). L'année paraît
* une seule fois par année, à sa dernière occurrence.
*/
function formatProjetMonths(mois) {
	if (!Array.isArray(mois) || mois.length === 0) return null;
	const parsed = Array.from(new Set(mois.filter(Boolean))).map((raw) => {
		const [y, m] = String(raw).split("-").map(Number);
		if (!y || !m || m < 1 || m > 12) return null;
		return {
			y,
			m,
			index: y * 12 + (m - 1)
		};
	}).filter(Boolean);
	if (parsed.length === 0) return null;
	parsed.sort((a, b) => a.index - b.index);
	const items = [];
	let run = [];
	const flush = () => {
		if (run.length === 0) return;
		if (run.length >= 3) items.push({
			start: run[0],
			end: run[run.length - 1],
			range: true
		});
		else run.forEach((p) => items.push({
			start: p,
			end: p,
			range: false
		}));
		run = [];
	};
	parsed.forEach((p) => {
		if (run.length === 0 || p.index === run[run.length - 1].index + 1) run.push(p);
		else {
			flush();
			run = [p];
		}
	});
	flush();
	const parts = items.map((item, i) => {
		const lastOfYear = !items.slice(i + 1).some((next) => next.end.y === item.end.y);
		const endText = `${MONTHS[item.end.m - 1]}${lastOfYear ? ` ${item.end.y}` : ""}`;
		if (!item.range) return endText;
		const startYear = item.start.y !== item.end.y ? ` ${item.start.y}` : "";
		return `${MONTHS[item.start.m - 1]}${startYear} à ${endText}`;
	});
	return capitalize(parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(", ")} et ${parts[parts.length - 1]}`);
}
/** Ligne de méta d'une carte projet : période puis durée, séparées par un point médian. */
function projetMetaLine(start, end, duration, mois) {
	const parts = [formatProjetDay(start, end) || formatProjetMonths(mois) || formatProjetPeriod(start, end), projetDurationLabel(duration)].filter(Boolean);
	return parts.length > 0 ? parts.join(" · ") : null;
}
/**
* Lien d'inscription externe : uniquement un lien https précédé explicitement
* du mot « inscription » (ou « s'inscrire ») et d'un deux-points, par exemple
* « Inscription sur le formulaire en ligne : https://... ». Un simple lien
* informatif ne compte pas. Plusieurs liens d'inscription différents : ambigu, null.
*/
function externalRegistrationUrl(text) {
	if (!text) return null;
	const re = /(?:inscription|s['’]inscrire)[^:.!?\n]{0,60}:\s*(https:\/\/[^\s<>"')]+)/gi;
	const found = /* @__PURE__ */ new Set();
	for (const m of text.matchAll(re)) {
		const candidate = m[1].replace(/[.,;:!?]+$/, "");
		try {
			if (new URL(candidate).protocol === "https:") found.add(candidate);
		} catch {}
	}
	return found.size === 1 ? [...found][0] : null;
}
/**
* Horaires d'accueil écrits explicitement dans le texte, après le mot
* « accueil » : « accueil à 9h et à 13h30 » donne ["9h", "13h30"].
* Rien d'autre n'est extrait.
*/
function projetAccueilHours(text) {
	if (!text) return [];
	const m = text.match(/accueil\s+(?:à|a|dès|des)\s+((?:\d{1,2}\s?h(?:\s?\d{2})?)(?:\s*(?:,|et)\s*(?:à\s+)?\d{1,2}\s?h(?:\s?\d{2})?)*)/i);
	if (!m) return [];
	return (m[1].match(/\d{1,2}\s?h(?:\s?\d{2})?/gi) || []).map((h) => h.replace(/\s/g, "").toLowerCase());
}
/** Projet d'un seul jour : « Samedi 14 novembre 2026 », sinon null. */
function formatProjetDay(start, end) {
	if (!start || end && end !== start) return null;
	const d = /* @__PURE__ */ new Date(`${start.slice(0, 10)}T12:00:00`);
	if (isNaN(d.getTime())) return null;
	return capitalize(new Intl.DateTimeFormat("fr-FR", {
		weekday: "long",
		day: "numeric",
		month: "long",
		year: "numeric"
	}).format(d));
}
/**
* Le texte d'une annonce est enregistré sur une seule ligne (espaces
* fusionnés en base) : on le découpe en paragraphes de deux phrases.
*/
function projetParagraphs(text) {
	const explicit = text.split(/\n{2,}/).map((s) => s.trim()).filter(Boolean);
	if (explicit.length > 1) return explicit;
	const sentences = text.trim().replace(/([.!?…])\s+(?=[A-ZÀ-ÖØ-Þ])/g, "$1\0").split("\0");
	const out = [];
	for (let i = 0; i < sentences.length; i += 2) out.push(sentences.slice(i, i + 2).join(" "));
	return out;
}
/** Libellés reconnus dans le texte d'un projet, écrits suivis d'un deux-points. */
var PROJET_SECTION_LABELS = [
	"En bref",
	"Lieu",
	"Ce qu'on va faire",
	"Qui peut participer",
	"Informations pratiques"
];
/**
* Rubriques explicitement écrites par l'auteur (« Ce qu'on va faire : ... »).
* Le texte est stocké sur une seule ligne : seuls ces libellés exacts, en début
* de phrase, structurent la page. Sans libellé reconnu, renvoie null et la page
* garde le découpage en paragraphes.
*/
function projetSections(text) {
	if (!text) return null;
	const alt = PROJET_SECTION_LABELS.map((l) => l.replace("'", "['’]")).join("|");
	const re = new RegExp(`(^|[.!?]\\s)(${alt})\\s*:\\s*`, "g");
	const trimmed = text.trim();
	const marks = [...trimmed.matchAll(re)].map((m) => ({
		label: m[2],
		start: m.index + m[1].length,
		end: m.index + m[0].length
	}));
	if (marks.length === 0) return null;
	if (marks[0].start !== 0) return null;
	const out = {};
	for (let i = 0; i < marks.length; i++) {
		const m = marks[i];
		const label = PROJET_SECTION_LABELS.find((l) => l.replace("'", "").toLowerCase() === m.label.replace(/['\u2019]/, "").toLowerCase());
		if (label in out) return null;
		const end = i + 1 < marks.length ? marks[i + 1].start : trimmed.length;
		const body = trimmed.slice(m.end, end).trim().replace(/[.\s]+$/, "");
		if (!body) return null;
		out[label] = capitalize(body) + (/https:\/\/\S+$/.test(body) ? "" : ".");
	}
	return out;
}
//#endregion
export { projetParagraphs as _, PROJET_OFFRE_LABELS as a, formatProjetDay as c, hebergementLabel as d, offreLabel as f, projetNatureLabel as g, projetMetaLine as h, PROJET_NATURE_VALUES as i, formatProjetMonths as l, projetDurationLabel as m, PROJET_DURATION_LABELS as n, PROJET_SAVOIR_FAIRE as o, projetAccueilHours as p, PROJET_NATURE_LABELS as r, externalRegistrationUrl as s, HEBERGEMENT_LABELS as t, formatProjetPeriod as u, projetSections as v, savoirFaireLabel as y };
