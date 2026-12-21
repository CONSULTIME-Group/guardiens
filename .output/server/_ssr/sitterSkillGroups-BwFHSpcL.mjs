import { t as normalizeAnimalTypes } from "./sitterDistinctLine-Bk0sLwyl.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/sitterSkillGroups-BwFHSpcL.js
/** Lot INF1 : groupes dont la gouache montre des animaux (« Animaux gardés » du profil). */
var ANIMAL_SPOT_GROUPS = /* @__PURE__ */ new Set([
	"chats",
	"chiens",
	"ferme"
]);
var GROUPS = [
	{
		key: "chats",
		label: "Chats",
		spot: "spot-chat",
		entries: [
			{
				skills: ["Soins chats"],
				label: "soins des chats"
			},
			{
				skills: ["Chat FIV / FeLV"],
				label: "chats FIV ou FeLV"
			},
			{
				skills: ["Chiot / chaton non propre"],
				label: "chatons"
			},
			{
				animals: ["Chats"],
				label: "garde de chats",
				animalOnly: true
			}
		]
	},
	{
		key: "chiens",
		label: "Chiens",
		spot: "spot-chien",
		entries: [
			{
				skills: ["Promenade chiens", "promener des chiens"],
				label: "promenades"
			},
			{
				skills: ["Chien réactif ou peureux"],
				label: "chiens réactifs ou peureux"
			},
			{
				skills: ["Éducation canine", "Éducation positive"],
				label: "éducation canine"
			},
			{
				skills: [
					"Soins chiens",
					"Repas chiens",
					"Jeux chiens"
				],
				label: "soins des chiens"
			},
			{
				skills: ["Chiot / chaton non propre"],
				label: "chiots"
			},
			{
				animals: ["Chiens"],
				label: "garde de chiens",
				animalOnly: true
			}
		]
	},
	{
		key: "ferme",
		label: "Ferme et chevaux",
		spot: "spot-poules",
		entries: [
			{
				skills: [
					"Animaux de ferme",
					"Soins animaux de ferme",
					"Soins poules"
				],
				label: "animaux de ferme"
			},
			{
				skills: ["Soins chevaux", "Cheval / poney"],
				animals: ["Chevaux"],
				label: "chevaux"
			},
			{
				skills: ["NAC (rongeurs, reptiles, oiseaux)"],
				animals: ["NAC"],
				label: "NAC"
			},
			{
				animals: ["Oiseaux"],
				label: "oiseaux"
			},
			{
				animals: ["Animaux de ferme"],
				label: "animaux de ferme"
			}
		]
	},
	{
		key: "soins",
		label: "Soins attentifs",
		spot: "spot-bienetre",
		entries: [
			{
				skills: ["Administration médicaments animaux", "Administration de médicaments"],
				label: "médicaments"
			},
			{
				skills: ["Injection insuline / diabète", "Injection sous-cutanée chat"],
				label: "insuline"
			},
			{
				skills: ["Animal âgé ou en fin de vie"],
				label: "animal âgé"
			},
			{
				skills: ["Soin post-opératoire"],
				label: "suivi post-opératoire"
			},
			{
				skills: ["Premiers secours animaux", "Soins vétérinaires de base"],
				label: "premiers secours"
			}
		]
	},
	{
		key: "jardin",
		label: "Jardin et potager",
		spot: "spot-jardin",
		entries: [
			{
				skills: ["Arrosage plantes", "Arrosage"],
				label: "arrosage des plantes"
			},
			{
				skills: [
					"Potager",
					"Soin du potager",
					"Jardinage naturel"
				],
				label: "potager"
			},
			{
				skills: [
					"Tonte et entretien jardin",
					"Taille de haies",
					"Horticulture"
				],
				prefixes: ["tonte"],
				label: "entretien du jardin"
			}
		]
	},
	{
		key: "maison",
		label: "Maison",
		spot: "spot-bricolage",
		entries: [
			{
				skills: ["Entretien piscine", "Entretien bassins"],
				label: "piscine"
			},
			{
				skills: [
					"Petites réparations",
					"Bricolage",
					"Petits travaux",
					"Montage de meubles"
				],
				label: "petites réparations"
			},
			{
				skills: ["Ménage occasionnel"],
				label: "ménage"
			},
			{
				skills: ["Réception de colis"],
				label: "colis"
			}
		]
	}
];
var norm = (s) => s.trim().toLowerCase();
var cap = (s) => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
function groupSitterSkills(input) {
	const skills = [...input.competences ?? [], ...input.specialSkills ?? []].filter((s) => typeof s === "string" && s.trim().length > 0);
	const skillSet = new Set(skills.map(norm));
	const animals = new Set(normalizeAnimalTypes(input.animalTypes).map(norm).filter((a) => a !== "tous"));
	return {
		groups: GROUPS.map((g, order) => {
			const matchedValues = /* @__PURE__ */ new Set();
			const labels = [];
			let animalOnlyLabel = null;
			for (const e of g.entries) {
				let hit = false;
				for (const s of e.skills ?? []) if (skillSet.has(norm(s))) {
					matchedValues.add(`s:${norm(s)}`);
					hit = true;
				}
				for (const p of e.prefixes ?? []) for (const v of skillSet) if (v.startsWith(p)) {
					matchedValues.add(`s:${v}`);
					hit = true;
				}
				for (const a of e.animals ?? []) if (animals.has(norm(a))) {
					matchedValues.add(`a:${norm(a)}`);
					hit = true;
				}
				if (!hit) continue;
				if (e.animalOnly) animalOnlyLabel = e.label;
				else if (!labels.includes(e.label)) labels.push(e.label);
			}
			const shown = labels.length > 0 ? labels : animalOnlyLabel ? [animalOnlyLabel] : [];
			return {
				order,
				score: matchedValues.size,
				group: {
					key: g.key,
					label: g.label,
					spot: g.spot,
					detail: cap(shown.slice(0, 3).join(", "))
				}
			};
		}).filter((s) => s.score > 0).sort((a, b) => b.score - a.score || a.order - b.order).slice(0, 4).map((s) => s.group),
		totalCount: new Set(skills.map(norm)).size
	};
}
/**
* Lot INF1 : gouaches de la ligne « Animaux gardés » du profil public. Seulement
* les groupes d'animaux (chats, chiens, ferme) ; « Tous les animaux » montre les
* trois. Le détail vient des savoir-faire déclarés, jamais inventé.
*/
function animalSpotGroups(groups, animalTypes) {
	const all = (animalTypes ?? []).some((a) => typeof a === "string" && a.trim().toLowerCase() === "tous");
	const byKey = new Map(groups.filter((g) => ANIMAL_SPOT_GROUPS.has(g.key)).map((g) => [g.key, g]));
	return GROUPS.filter((g) => ANIMAL_SPOT_GROUPS.has(g.key) && (all || byKey.has(g.key))).map((g) => ({
		key: g.key,
		label: g.label,
		spot: g.spot,
		detail: byKey.get(g.key)?.detail ?? ""
	}));
}
//#endregion
export { groupSitterSkills as n, animalSpotGroups as t };
