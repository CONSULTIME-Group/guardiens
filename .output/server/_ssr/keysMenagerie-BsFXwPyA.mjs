import { t as formatFirstName } from "./formatFirstName-BSQ3QQx9.mjs";
import { i as communeLabel } from "./keysGrades-guDFvJqy.mjs";
import { n as REGION_NAMES } from "./regions-BuYAf9np.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/keysMenagerie-BsFXwPyA.js
/**
* Lot CLE4c (09/12/2026) : la ménagerie de « Les clés ».
*
* Textes et calculs d'affichage de keys_my_menagerie() et de la vue
* member_menagerie_public. Les animaux d'une garde sont ceux relevés au début
* de la garde (sit_pet_snapshots), pas les animaux actuels du logement.
*/
/**
* Lot CLE11 : une aquarelle par espèce (style verrouillé du 01/11). Chiens,
* chats et ferme reprennent l'aquarelle de leur carte ; une espèce inconnue
* prend celle des NAC.
*/
var SPECIES_IMAGE = {
	dog: "/cles/cartes/chien_garde.webp",
	cat: "/cles/cartes/chat_garde.webp",
	farm_animal: "/cles/cartes/poules_gardees.webp",
	horse: "/cles/especes/horse.webp",
	bird: "/cles/especes/bird.webp",
	rodent: "/cles/especes/rodent.webp",
	fish: "/cles/especes/fish.webp",
	reptile: "/cles/especes/reptile.webp",
	nac: "/cles/especes/nac.webp"
};
function speciesImage(species) {
	return SPECIES_IMAGE[species] ?? SPECIES_IMAGE.nac;
}
/** Espèces au pluriel, pour les pastilles de la ménagerie. */
var MENAGERIE_SPECIES_PLURAL = {
	dog: "Chiens",
	cat: "Chats",
	horse: "Chevaux",
	bird: "Oiseaux",
	rodent: "Rongeurs",
	fish: "Poissons",
	reptile: "Reptiles",
	farm_animal: "Animaux de ferme",
	nac: "NAC"
};
var SPECIES_ONE = {
	dog: ["chien", "chiens"],
	cat: ["chat", "chats"],
	horse: ["cheval", "chevaux"],
	bird: ["oiseau", "oiseaux"],
	rodent: ["rongeur", "rongeurs"],
	fish: ["poisson", "poissons"],
	reptile: ["reptile", "reptiles"],
	farm_animal: ["animal de ferme", "animaux de ferme"],
	nac: ["NAC", "NAC"]
};
var NUMBERS = [
	"zéro",
	"un",
	"deux",
	"trois",
	"quatre",
	"cinq",
	"six",
	"sept",
	"huit",
	"neuf",
	"dix",
	"onze",
	"douze"
];
/** Nombre écrit en lettres jusqu'à douze, en chiffres au-delà. */
function spelled(n) {
	if (!Number.isInteger(n) || n < 0) return String(n);
	return n <= 12 ? NUMBERS[n] : String(n);
}
var cap = (s) => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
function speciesCount(species, n) {
	const [one, many] = SPECIES_ONE[species] ?? ["animal", "animaux"];
	return `${spelled(n)} ${n > 1 ? many : one}`;
}
/**
* « 14 animaux gardés · 5 races », ligne du profil public. Lot CLE13 : quand
* la première garde précède l'inscription (fondateurs), « 238 animaux gardés
* depuis 2019 · 36 races », pour que l'ancienneté sur le site et le nombre de
* gardes se lisent sans contradiction.
*/
function menagerieProfileLine(animals, breeds, since, memberSince) {
	if (!animals || animals < 1) return null;
	const sinceYear = since ? Number(String(since).slice(0, 4)) : NaN;
	const memberYear = memberSince ? new Date(memberSince).getFullYear() : NaN;
	const a = `${animals} ${animals > 1 ? "animaux gardés" : "animal gardé"}${Number.isFinite(sinceYear) && Number.isFinite(memberYear) && sinceYear < memberYear ? ` depuis ${sinceYear}` : ""}`;
	if (!breeds || breeds < 1) return a;
	return `${a} · ${breeds} ${breeds > 1 ? "races" : "race"}`;
}
/** Pastilles par espèce, triées par nombre. */
function speciesChips(by) {
	return Object.entries(by ?? {}).filter(([, n]) => typeof n === "number" && n > 0).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([species, count]) => ({
		species,
		label: MENAGERIE_SPECIES_PLURAL[species] ?? "Autres",
		count
	}));
}
/**
* La phrase pour sourire : « Huit chiens pour quatre chats : vous êtes plutôt
* team chiens. » Seulement quand chiens et chats sont là tous les deux.
*/
function teamLine(by) {
	const dogs = by?.dog ?? 0;
	const cats = by?.cat ?? 0;
	if (dogs < 1 || cats < 1) return null;
	const head = `${cap(speciesCount("dog", dogs))} pour ${speciesCount("cat", cats)}`;
	if (dogs > cats) return `${head} : vous êtes plutôt team chiens.`;
	if (cats > dogs) return `${head} : vous êtes plutôt team chats.`;
	return `${head} : un cœur partagé, à égalité parfaite.`;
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
/** « depuis mars », ou « depuis mars 2025 » pour une autre année. */
function sinceLabel(iso, today = /* @__PURE__ */ new Date()) {
	if (!iso || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return null;
	const y = Number(iso.slice(0, 4));
	const m = Number(iso.slice(5, 7));
	if (!(m >= 1 && m <= 12)) return null;
	return y === today.getFullYear() ? `depuis ${MONTHS[m - 1]}` : `depuis ${MONTHS[m - 1]} ${y}`;
}
function monthLabel(iso, today) {
	const s = sinceLabel(iso, today);
	return s ? s.replace(/^depuis /, "en ") : null;
}
function joinNames(names) {
	const n = names.filter(Boolean);
	if (n.length <= 1) return n[0] ?? "";
	return `${n.slice(0, -1).join(", ")} et ${n[n.length - 1]}`;
}
function recordLines(m, today = /* @__PURE__ */ new Date()) {
	const out = [];
	const place = (c) => communeLabel(c) ?? c ?? "";
	if (m.farthest && m.farthest.km >= 1 && m.gardes > 1) {
		const where = m.farthest.city ? `, à ${place(m.farthest.city)}` : "";
		out.push({
			key: "farthest",
			label: "La plus loin de chez vous",
			text: `${fmtKm(m.farthest.km)} km${where}.`
		});
	}
	if (m.longest && m.longest.days > 0 && m.gardes > 1) {
		const where = m.longest.city ? ` à ${place(m.longest.city)}` : "";
		const who = m.longest.names?.length ? `, avec ${joinNames(m.longest.names)}` : "";
		out.push({
			key: "longest",
			label: "La plus longue",
			text: `${m.longest.days} ${m.longest.days > 1 ? "jours" : "jour"}${where}${who}.`
		});
	}
	if (m.tribe && m.tribe.count >= 2) {
		const where = m.tribe.city ? ` à ${place(m.tribe.city)}` : "";
		const parts = speciesChips(m.tribe.by_species).map((c) => speciesCount(c.species, c.count));
		const detail = parts.length > 1 ? `, ${joinNames(parts)}` : "";
		out.push({
			key: "tribe",
			label: "La plus grande tribu",
			text: `${m.tribe.count} animaux d'un coup${where}${detail}.`
		});
	}
	if (m.species_mix && m.species_mix.count >= 2 && m.species_mix.species?.length) {
		const where = m.species_mix.city ? `, à ${place(m.species_mix.city)}` : "";
		const names = m.species_mix.species.map((sp) => (SPECIES_ONE[sp] ?? SPECIES_ONE.nac)[0]);
		out.push({
			key: "species_mix",
			label: "Le plus d'espèces",
			text: `${cap(joinNames(names))} dans la même garde${where}.`
		});
	}
	if (m.loyal && m.loyal.count >= 2) {
		const who = m.loyal.first_name ? formatFirstName(m.loyal.first_name) : null;
		const where = m.loyal.city ? `, à ${place(m.loyal.city)}` : "";
		out.push({
			key: "loyal",
			label: "La famille fidèle",
			text: who ? `${m.loyal.count} gardes chez ${who}${where}.` : `${m.loyal.count} gardes dans la même famille${where}.`
		});
	}
	if (m.first?.pet?.name) {
		const breed = m.first.pet.breed ? ` (${m.first.pet.breed.toLowerCase()})` : "";
		const when = monthLabel(m.first.date, today);
		out.push({
			key: "first",
			label: "La première",
			text: `${m.first.pet.name}${breed}${when ? `, ${when}` : ""}.`
		});
	}
	return out;
}
function fmtKm(n) {
	return new Intl.NumberFormat("fr-FR").format(Math.round(n));
}
/** Pendentif côté propriétaire : « Rio a eu 3 gardiens et 47 jours de garde. » */
function ownerPendantLine(p) {
	const name = p.name?.trim();
	if (!name || !p.sitters || p.sitters < 1) return null;
	return `${name} a eu ${`${p.sitters} ${p.sitters > 1 ? "gardiens" : "gardien"}`}${p.days && p.days > 0 ? ` et ${p.days} ${p.days > 1 ? "jours" : "jour"} de garde` : ""}.`;
}
var STAMP_REGION_LABELS = Object.fromEntries(Object.entries({
	auvergne_rhone_alpes: "ARA",
	bourgogne_franche_comte: "BFC",
	bretagne: "BRE",
	centre_val_de_loire: "CVL",
	corse: "COR",
	grand_est: "GES",
	hauts_de_france: "HDF",
	ile_de_france: "IDF",
	normandie: "NOR",
	nouvelle_aquitaine: "NAQ",
	occitanie: "OCC",
	pays_de_la_loire: "PDL",
	provence_alpes_cote_d_azur: "PAC",
	outre_mer: "DOM"
}).map(([k, code]) => [k, REGION_NAMES[code]]));
function stampRegionLabel(region) {
	return region && STAMP_REGION_LABELS[region] || "Autres lieux";
}
function stampImage(region) {
	return region && STAMP_REGION_LABELS[region] ? `/cles/timbres/${region}.webp` : null;
}
function cardImage(code) {
	return `/cles/cartes/${code}.webp`;
}
/** Timbres groupés par région, région la plus fournie d'abord (page Récompenses, profil public). */
function groupStamps(stamps) {
	const map = /* @__PURE__ */ new Map();
	for (const s of stamps) {
		const r = s.region || "inconnue";
		map.set(r, [...map.get(r) ?? [], s.commune]);
	}
	return [...map.entries()].map(([region, communes]) => ({
		region,
		label: stampRegionLabel(region),
		communes
	})).sort((a, b) => b.communes.length - a.communes.length || a.label.localeCompare(b.label, "fr"));
}
//#endregion
export { ownerPendantLine as a, speciesChips as c, teamLine as d, menagerieProfileLine as i, speciesImage as l, cardImage as n, recordLines as o, groupStamps as r, sinceLabel as s, STAMP_REGION_LABELS as t, stampImage as u };
