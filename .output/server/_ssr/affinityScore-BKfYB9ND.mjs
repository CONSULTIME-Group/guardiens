import { r as __exportAll } from "../_runtime.mjs";
import { i as __exportAll$1 } from "./heroBank-Cw4tEII8.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/affinityScore-BKfYB9ND.js
var affinityScore_BKfYB9ND_exports = /* @__PURE__ */ __exportAll({
	i: () => speciesIntersects,
	n: () => computeAffinityResultFull,
	r: () => getAffinityThresholds,
	t: () => affinityScore_exports
});
/**
* Vocabulaire d'affinité — SOURCE UNIQUE PARTAGÉE.
*
* Ce module vit dans `supabase/functions/_shared/affinity/` parce qu'il est
* exécuté par DEUX runtimes : le client (Vite) et les fonctions edge (Deno).
* `src/lib/affinityVocab.ts` n'est qu'une ré-exportation de ce fichier.
* Il ne doit importer AUCUNE API navigateur ou Node.
*
* Toutes les chaînes magiques utilisées par le moteur de score
* (`./score.ts`) sont déclarées ici, une seule fois.
* Objectif : casser le couplage implicite entre le scoring et les
* formulaires (onboarding, édition de profil) qui utilisent les mêmes
* libellés. Si un jour une valeur de formulaire dérive, le test
* `src/lib/__tests__/affinityVocab.test.ts` casse au lieu que le score
* se dégrade en silence.
*
* RÈGLE : ne JAMAIS renommer ces valeurs sans mettre à jour à la fois
* les formulaires (`src/lib/profileMatchingOptions.ts`) et la donnée
* déjà persistée en base.
*/
var PACE_CALME = "calme";
var PACE_EQUILIBRE = "equilibre";
var PACE_ACTIF = "actif";
/** Ordre canonique du rythme de vie (utilisé pour détecter l'adjacence). */
var PACE_ORDER = [
	PACE_CALME,
	PACE_EQUILIBRE,
	PACE_ACTIF
];
var PRESENCE_REMOTE_OK = "Télétravail OK";
var PRESENCE_SHORT_ABSENCES = "Absences courtes OK";
/**
* Valeurs persistées qui signifient « aucune exigence » : le critère
* présence n'est alors pas évalué du tout (ni bonus, ni pénalité).
* La chaîne vide est un résidu historique (132 lignes en base au 20/08/2026).
*/
var PRESENCE_NO_REQUIREMENT = /* @__PURE__ */ new Set([
	"",
	"absent",
	"none",
	"null"
]);
var WORK_FULL_REMOTE = "full_remote";
var WORK_PARTIAL_REMOTE = "partial_remote";
var WORK_ON_SITE = "on_site";
var WORK_OUT_DAYTIME = "out_daytime";
var WORK_FLEXIBLE = "flexible";
var AMBIANCE_COCON = "Cocon casanier";
var AMBIANCE_CALME_POSE = "Calme et posé";
var AMBIANCE_SPORTIF = "Sportif outdoor";
var AMBIANCE_CAMPAGNE = "Campagne";
var AMBIANCE_FAMILLE = "Famille animée";
/** Tags d'ambiance dont le scoring sait tirer de l'information. */
var HOME_AMBIANCE_SCORED_TAGS = [
	AMBIANCE_COCON,
	AMBIANCE_CALME_POSE,
	AMBIANCE_SPORTIF,
	AMBIANCE_CAMPAGNE,
	AMBIANCE_FAMILLE
];
/**
* Alias orthographiques persistés en base (mesurés le 20/08/2026 : Familial,
* Calme, Cosy, 1 déclaration chacun). Clés normalisées via normalizeFreeText.
* Même mécanisme que les alias de races.
*/
var HOME_AMBIANCE_ALIASES = {
	familial: AMBIANCE_FAMILLE,
	calme: AMBIANCE_CALME_POSE,
	cosy: AMBIANCE_COCON
};
/** Ramène un tag d'ambiance persisté à sa forme canonique (alias résolus). */
function canonicalAmbianceTag(tag) {
	return HOME_AMBIANCE_ALIASES[normalizeFreeText(tag)] ?? tag;
}
/** Satisfait via `experience_years` déclaré, hors « Débutant ». */
var PREF_SITTER_EXP_EXPERIENCED = "Gardien·ne expérimenté·e";
/** Satisfait UNIQUEMENT via `experience_years` = « Débutant » explicite. */
var PREF_SITTER_EXP_BEGINNER = "Débutant·e motivé·e";
/** Satisfait via `work_during_sit` full_remote / partial_remote. */
var PREF_SITTER_WORK_REMOTE = "Télétravailleur·euse";
/**
* RÈGLE DES DEUX CÔTÉS : ces préférences n'ont aucun équivalent côté gardien
* (`sitter_type` ne connaît que Solo, Couple, Famille, Retraité). Elles sont
* DESCRIPTIVES : visibles sur la fiche publique du propriétaire, jamais
* scorées, et on ne crée PAS de champ gardien pour les rendre bilatérales
* (45 déclarations en base au 20/08/2026, conservées).
*/
var PREF_SITTER_DESCRIPTIVE = ["Étudiant·e", "Indépendant·e"];
/**
* « Sans préférence » (55 propriétaires) et le résidu technique
* « no_preference » (1) : le propriétaire n'exprime rien, le critère profil
* idéal sort du dénominateur ET de maxPossibleWeight. Clés normalisées.
*/
var PREF_SITTER_NO_PREFERENCE = /* @__PURE__ */ new Set(["sans preference", "no preference"]);
/** Intérêts "sportif outdoor" utilisés par le matching d'ambiance. */
var OUTDOOR_SPORT_INTERESTS = [
	"Randonnée",
	"Course à pied",
	"Vélo",
	"Ski",
	"Sports nautiques",
	"Escalade"
];
/** Intérêts "campagne" utilisés par le matching d'ambiance. */
var RURAL_INTERESTS = [
	"Randonnée",
	"Jardinage",
	"Potager",
	"Nature et oiseaux",
	"Pêche",
	"Équitation"
];
/**
* Normalisation des libellés d'espèce vers un code canonique EN.
* `pets.species` utilise des codes EN (dog, cat…) ; `sitter_profiles.animal_types`
* utilise des libellés FR pluriels ("Chiens", "NAC"…). On ramène tout au
* code EN pour intersecter.
*/
var SPECIES_NORMALIZE = {
	dog: "dog",
	chien: "dog",
	chiens: "dog",
	cat: "cat",
	chat: "cat",
	chats: "cat",
	bird: "bird",
	oiseau: "bird",
	oiseaux: "bird",
	rodent: "rodent",
	rongeur: "rodent",
	rongeurs: "rodent",
	fish: "fish",
	poisson: "fish",
	poissons: "fish",
	reptile: "reptile",
	reptiles: "reptile",
	nac: "nac",
	horse: "horse",
	cheval: "horse",
	chevaux: "horse",
	farm_animal: "farm_animal",
	"farm animal": "farm_animal",
	"animal de ferme": "farm_animal",
	"animaux de ferme": "farm_animal",
	tous: "all",
	all: "all"
};
/**
* Repli de `work_during_sit` (480 profils remplis) : `availability_during`
* (155 profils, union réelle 492 au 20/08/2026). Clés normalisées via
* normalizeFreeText (minuscules, sans accents, signes retirés).
*/
var AVAILABILITY_TO_WORK = {
	"100 en conges": WORK_FULL_REMOTE,
	"en teletravail": WORK_FULL_REMOTE,
	flexible: WORK_FLEXIBLE
};
/** Tags lifestyle qui signalent un rythme actif. */
var LIFESTYLE_ACTIF_TAGS = ["Sportif / grandes balades", "Joueur"];
/** Tags lifestyle qui signalent un rythme calme. */
var LIFESTYLE_CALME_TAGS = ["Tranquille / casanier"];
/** Ombrelle NAC : un gardien "NAC" couvre toutes ces espèces owner. */
var NAC_UMBRELLA = [
	"rodent",
	"reptile",
	"bird",
	"nac"
];
/**
* Pondération par espèce, fondée sur la rareté de l'offre et le niveau de
* contrainte de la garde (lot affinité, août 2026) :
*  - chien, chat (1) : socle, gestes universels ;
*  - oiseau, rongeur, poisson (1,5) : contraintes réelles, protocoles simples ;
*  - reptile, nac (2) : offre rare, matériel spécifique ;
*  - cheval, animal de ferme (3) : manipulation, offre la plus rare.
* Ces poids pondèrent le ratio de couverture du critère Animaux, pas le
* poids du critère lui-même (qui reste 2).
*/
var SPECIES_MATCH_WEIGHT = {
	dog: 1,
	cat: 1,
	bird: 1.5,
	rodent: 1.5,
	fish: 1.5,
	reptile: 2,
	nac: 2,
	horse: 3,
	farm_animal: 3
};
/**
* Libellés FR pluriels des espèces canoniques. RÈGLE DES LIBELLÉS
* (21/08/2026) : chaque phrase du moteur nomme la chose concrète, ces
* libellés servent à construire « A déjà gardé des chiens et des chats ».
*/
var SPECIES_LABEL_PLURAL = {
	dog: "chiens",
	cat: "chats",
	bird: "oiseaux",
	rodent: "rongeurs",
	fish: "poissons",
	reptile: "reptiles",
	nac: "NAC",
	horse: "chevaux",
	farm_animal: "animaux de ferme"
};
var SENS_ALLERGIE_CHAT = "Allergie aux chats";
var SENS_ALLERGIE_CHIEN = "Allergie aux chiens";
var SENS_GRANDS_CHIENS = "Pas de très grands chiens";
var SENS_CHIENS_CATEGORISES = "Pas de chiens catégorisés";
var SENS_REPTILES = "Pas de reptiles";
var SENS_NAC = "Pas de NAC";
var SENS_CHEVAUX_FERME = "Pas de chevaux ou animaux de ferme";
/**
* Libellés neutres servis par la vue sitter_profiles_affinity (lot Y2) à la
* place d'une allergie, donnée de santé : seuls le titulaire et les parties
* d'une garde engagée lisent le libellé d'origine. Le moteur les traite
* comme l'allergie correspondante.
*/
var SENS_PAS_DE_CHATS = "Pas de chats";
var SENS_PAS_DE_CHIENS = "Pas de chiens";
/** Libellés neutres bloquants par espèce (code canonique EN), lot Y2. */
var NEUTRAL_SENSITIVITY_BY_SPECIES = {
	cat: [SENS_PAS_DE_CHATS],
	dog: [SENS_PAS_DE_CHIENS]
};
/**
* Libellés de sensibilités bloquantes par espèce (code canonique EN).
* Si le gardien coche l'un des libellés listés pour une espèce présente
* chez l'owner, c'est une incompatibilité DÉCLARÉE : jamais masquante en
* liste (on trie, on n'élimine pas), toujours respectée en distribution.
* Pour le chien, le croisement par race est fait dans le moteur :
* SENS_GRANDS_CHIENS et SENS_CHIENS_CATEGORISES ne bloquent que si la
* race déclarée de l'animal appartient à la liste correspondante.
*/
var SENSITIVITY_BY_SPECIES = {
	cat: [SENS_ALLERGIE_CHAT],
	dog: [
		SENS_ALLERGIE_CHIEN,
		SENS_GRANDS_CHIENS,
		SENS_CHIENS_CATEGORISES
	],
	reptile: [SENS_REPTILES, SENS_NAC],
	rodent: [SENS_NAC],
	bird: [SENS_NAC],
	fish: [SENS_NAC],
	nac: [SENS_NAC],
	horse: [SENS_CHEVAUX_FERME],
	farm_animal: [SENS_CHEVAUX_FERME]
};
Array.from(new Set(Object.values(SENSITIVITY_BY_SPECIES).flat()));
/**
* Traduction produit de chaque sensibilité, lisible par un propriétaire.
* JAMAIS d'identifiant technique à l'écran.
*/
var SENSITIVITY_EXPLANATION = {
	[SENS_ALLERGIE_CHAT]: "Préfère éviter les chats",
	[SENS_ALLERGIE_CHIEN]: "Préfère éviter les chiens",
	[SENS_PAS_DE_CHATS]: "Préfère éviter les chats",
	[SENS_PAS_DE_CHIENS]: "Préfère éviter les chiens",
	[SENS_GRANDS_CHIENS]: "Préfère éviter les très grands chiens",
	[SENS_CHIENS_CATEGORISES]: "Préfère éviter les chiens catégorisés",
	[SENS_REPTILES]: "Préfère éviter les reptiles",
	[SENS_NAC]: "Préfère éviter les NAC",
	[SENS_CHEVAUX_FERME]: "Préfère éviter les chevaux et les animaux de ferme"
};
/** Normalise un texte libre (race) : minuscules, sans accents, espaces simples. */
function normalizeFreeText(value) {
	if (!value) return "";
	return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
}
/**
* Un mot-clé de besoin particulier se cherche en début de mot, et en mot
* entier (pluriel ou féminin admis) quand il fait 3 lettres ou moins
* (lot SC3, 10/11/2026). Avant, « age » s'allumait sur « cage », « garage »,
* « image » : 11 faux positifs sur 13 textes en base. Le mot-clé passe par
* la même normalisation que le texte (« piqûre », « post-op »).
*/
function matchesNeedKeyword(text, keyword) {
	const k = normalizeFreeText(keyword);
	if (!text || !k) return false;
	const escaped = k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
	const tail = k.length <= 3 ? "(?:e|s|es)?(?![a-z0-9])" : "";
	return new RegExp(`(?:^|[^a-z0-9])${escaped}${tail}`).test(text);
}
/**
* Races géantes / très grandes (« Pas de très grands chiens »).
* Liste curée, normalisée (minuscules, sans accents). Le croisement se fait
* par inclusion de sous-chaîne sur la race normalisée déclarée par l'owner.
*/
var LARGE_DOG_BREEDS = [
	"dogue allemand",
	"grand danois",
	"saint-bernard",
	"saint bernard",
	"terre-neuve",
	"terre neuve",
	"leonberg",
	"mastiff",
	"bullmastiff",
	"dogue de bordeaux",
	"cane corso",
	"montagne des pyrenees",
	"patou",
	"berger du caucase",
	"kangal",
	"levrier irlandais",
	"irish wolfhound",
	"dogo argentin",
	"dogue du tibet"
];
/**
* Races catégorisées au sens de la loi française (catégories 1 et 2).
* Inclut les variantes orthographiques courantes constatées en base
* (ex : "American stafford terrier").
*/
var CATEGORIZED_DOG_BREEDS = [
	"american stafford",
	"amstaff",
	"staffordshire terrier",
	"pitbull",
	"pit bull",
	"staffie",
	"mastiff",
	"boerbull",
	"tosa",
	"rottweiler"
];
/** Vrai si la race déclarée appartient à la liste (inclusion normalisée). */
function breedMatches(breed, list) {
	const b = normalizeFreeText(breed);
	if (!b) return false;
	return list.some((key) => b.includes(key));
}
/**
* Signaux textuels reliant `pets.special_needs` (texte libre owner) aux
* compétences déclarées du gardien (`special_animal_skills`, libellés fixes).
* 8e critère du moteur (poids 1) : évalué seulement si les deux côtés ont
* de la matière. Une compétence sans mot-clé fiable (ex : premiers secours)
* n'entre pas dans cette table et reste neutre.
*/
var SPECIAL_NEED_SIGNALS = [
	{
		skill: "Administration de médicaments",
		keywords: [
			"medicament",
			"traitement",
			"comprime",
			"cachet",
			"piqûre",
			"insuline",
			"diabete"
		]
	},
	{
		skill: "Injection insuline / diabète",
		keywords: ["insuline", "diabete"]
	},
	{
		skill: "Animal âgé ou en fin de vie",
		keywords: [
			"age",
			"senior",
			"fin de vie",
			"vieux",
			"arthrose"
		]
	},
	{
		skill: "Chiot / chaton non propre",
		keywords: [
			"pas propre",
			"pas encore propre",
			"non propre",
			"proprete",
			"chiot",
			"chaton"
		]
	},
	{
		skill: "Chien réactif ou peureux",
		keywords: [
			"reactif",
			"reactive",
			"peureux",
			"craintif",
			"anxieux",
			"peur",
			"agressif",
			"stress"
		]
	},
	{
		skill: "Chat FIV / FeLV",
		keywords: ["fiv", "felv"]
	},
	{
		skill: "Soin post-opératoire",
		keywords: [
			"post-op",
			"post op",
			"operation",
			"opere",
			"convalescence",
			"suture"
		]
	}
];
/**
* Moteur d'affinité owner ↔ gardien — MOTEUR UNIQUE PARTAGÉ.
*
* Ce module vit dans `supabase/functions/_shared/affinity/` parce qu'il est
* exécuté par DEUX runtimes : le client (Vite) et les fonctions edge (Deno).
* `src/lib/affinityScore.ts` n'est qu'une ré-exportation de ce fichier.
* Il ne doit importer AUCUNE API navigateur ou Node.
*
* DOCTRINE (lot affinité, août 2026) : ON TRIE PAR PERTINENCE, ON N'ÉLIMINE JAMAIS.
* Le score n'exclut personne d'une liste de résultats. La seule exception est
* la DISTRIBUTION (notifications, emails) : on respecte les refus déclarés du
* gardien (sensibilités) et de l'annonce (animaux / enfants accompagnants),
* et seulement ça.
*
* SEUILS : les seuils `minCommonCriteria` / `minScorePercent` servent à
* décider si le CHIFFRE est fiable (scoreReliable) et si un CONTEXTE
* l'affiche (displayed). Ils ne retirent jamais un gardien d'une liste.
* Les seuils de MISE EN AVANT (Alma, Star) vivent chez leurs consommateurs
* sous des constantes nommées AFFINITY_HIGHLIGHT_*.
*
* Côté edge, ce module remplace l'ancien moteur SQL `calculate_affinity_score_pg`,
* DÉPRÉCIÉ mais CONSERVÉ en base (commentaire SQL posé sur la fonction, aucun
* DROP de fonction ni de colonne). Un même couple produit le même score dans
* l'app et dans les emails. La parité des ENTRÉES (16 champs gardien, 11
* champs propriétaire, sur chaque surface) est verrouillée par
* `src/lib/__tests__/affinity-input-parity.test.ts`.
*
* RÈGLE DES DEUX CÔTÉS (décision de Jérémie, 20/08/2026) : un critère n'est
* SCORABLE que s'il existe des DEUX côtés. Ce qui n'existe que d'un côté
* (préférences « Étudiant·e » / « Indépendant·e », tags d'environnement) est
* DESCRIPTIF : affiché tel quel, jamais présenté comme un critère de
* matching, et on n'ajoute PAS un champ au formulaire gardien pour le rendre
* bilatéral. La classification de chaque valeur (scorable par un chemin
* identifié, ou explicitement descriptive) est verrouillée par
* `src/lib/__tests__/affinity-exhaustiveness.test.ts` : aucune valeur
* persistée ne doit tomber en silence.
*
* RÈGLE DES LIBELLÉS (décision de Jérémie, 21/08/2026) : chaque phrase
* produite par le moteur NOMME LA CHOSE CONCRÈTE issue des données du
* couple. « Expérience avec vos animaux » est interdit, on écrit « A déjà
* gardé des chiens et des chats ». « Même rythme de vie » est interdit, on
* écrit « Rythme calme, comme vous ». Jamais de libellé générique qui
* pourrait s'appliquer à n'importe quel couple. Verrouillé par
* `src/lib/__tests__/affinity-labels-concrete.test.ts`, qui injecte des
* valeurs sentinelles et exige de les retrouver dans les phrases.
*
* RÈGLE DE LA DEMI-PORTION (décision de Jérémie, 21/08/2026) : une chip
* positive n'apparaît que si le critère rapporte au moins la moitié de
* son poids. En dessous, la phrase passe dans les freins, elle reste
* affichée mais dite pour ce qu'elle est. Pour la distance, règle plus
* stricte : au-delà de 60 km, toujours un frein, même au palier 0,5.
*
* UNE CHIP PAR CRITÈRE (décision de Jérémie, 21/08/2026) : chaque critère
* produit au maximum une phrase positive. Ambiance, intérêts et espèces
* agrègent leurs correspondances en une seule phrase (« Campagne, calme
* et cocooning, comme vous »). Un critère qui pèse 1 sur 11 n'occupe pas
* la moitié de l'infobulle.
*/
var runtimeThresholds = {
	minCommonCriteria: 3,
	minScorePercent: 35
};
/** Bootstrap client (navigateur mono-utilisateur). Les edge functions doivent
* passer les seuils explicitement dans `options.thresholds`. */
function setAffinityThresholds(patch) {
	runtimeThresholds = {
		...runtimeThresholds,
		...patch
	};
}
function getAffinityThresholds() {
	return { ...runtimeThresholds };
}
function toArray(v) {
	return Array.isArray(v) ? v.filter((x) => x != null && x !== "") : [];
}
/** « a et b » / « a, b et c » (règle des libellés : listes lisibles). */
function joinFr(items) {
	if (items.length <= 1) return items[0] ?? "";
	return `${items.slice(0, -1).join(", ")} et ${items[items.length - 1]}`;
}
/** Libellés FR pluriels des espèces, dans l'ordre donné. */
function speciesLabels(species) {
	return Array.from(species).map((s) => SPECIES_LABEL_PLURAL[s] ?? s);
}
/** Première lettre en capitale, le reste inchangé. */
function capitalizeFirst(s) {
	return s.length === 0 ? s : s[0].toUpperCase() + s.slice(1);
}
function normalizeSpeciesList(list) {
	const out = /* @__PURE__ */ new Set();
	for (const raw of toArray(list)) {
		const canon = SPECIES_NORMALIZE[normalizeFreeText(raw)];
		if (canon) out.add(canon);
	}
	return out;
}
/** Espèces couvertes par le gardien, ombrelle NAC expansée. */
function expandSitterCoverage(set) {
	const out = new Set(set);
	if (out.has("nac")) for (const s of NAC_UMBRELLA) out.add(s);
	return out;
}
/**
* Espèces owner effectivement couvertes par le gardien, en tenant compte des
* sensibilités déclarées (ex : allergie aux chats ⇒ chat non couvert même si
* « Chats » est coché) et du croisement par race pour les chiens.
*/
function coveredSpecies(owner, sitter) {
	const pets = toArray(owner.pets);
	const sitterSens = new Set(toArray(sitter.sensitivities));
	const coverage = expandSitterCoverage(normalizeSpeciesList(sitter.animal_types));
	const all = coverage.has("all");
	const covered = /* @__PURE__ */ new Set();
	const blocked = /* @__PURE__ */ new Set();
	for (const pet of pets) {
		const canon = SPECIES_NORMALIZE[normalizeFreeText(pet.species)];
		if (!canon) continue;
		const breedUnknown = pet.breed == null || normalizeFreeText(pet.breed) === "";
		const applicable = [...SENSITIVITY_BY_SPECIES[canon] ?? [], ...NEUTRAL_SENSITIVITY_BY_SPECIES[canon] ?? []].filter((sens) => {
			if (!sitterSens.has(sens)) return false;
			if (canon === "dog" && sens === "Pas de très grands chiens") return breedUnknown || breedMatches(pet.breed, LARGE_DOG_BREEDS);
			if (canon === "dog" && sens === "Pas de chiens catégorisés") return breedUnknown || breedMatches(pet.breed, CATEGORIZED_DOG_BREEDS);
			return true;
		});
		if (applicable.length > 0) {
			applicable.forEach((s) => blocked.add(s));
			continue;
		}
		if (all || coverage.has(canon)) covered.add(canon);
	}
	return {
		covered,
		blockedSensitivities: Array.from(blocked)
	};
}
/**
* Utilitaire historique (SearchOwner, tests) : nombre d'espèces de l'owner
* couvertes par les types déclarés du gardien, ombrelle NAC expansée.
* Ne tient PAS compte des sensibilités : c'est un comptage brut.
*/
function speciesIntersects(ownerSpecies, sitterTypes) {
	const owners = Array.from(normalizeSpeciesList(ownerSpecies));
	if (sitterTypes.map((t) => normalizeFreeText(t)).some((t) => t === "tous" || t === "all")) return owners.length;
	const coverage = expandSitterCoverage(normalizeSpeciesList(sitterTypes));
	if (coverage.has("all")) return owners.length;
	return owners.reduce((acc, s) => acc + (coverage.has(s) ? 1 : 0), 0);
}
function evalAnimals(owner, sitter) {
	const pets = toArray(owner.pets);
	const ownerSpecies = /* @__PURE__ */ new Set();
	for (const p of pets) {
		const canon = SPECIES_NORMALIZE[normalizeFreeText(p.species)];
		if (canon) ownerSpecies.add(canon);
	}
	if (ownerSpecies.size === 0) return {
		crit: null,
		blockedSensitivities: []
	};
	const { covered, blockedSensitivities } = coveredSpecies(owner, sitter);
	if (!(toArray(sitter.animal_types).length > 0)) return {
		crit: null,
		blockedSensitivities
	};
	let wMatch = 0;
	let wTotal = 0;
	for (const s of ownerSpecies) {
		const w = SPECIES_MATCH_WEIGHT[s] ?? 1;
		wTotal += w;
		if (covered.has(s)) wMatch += w;
	}
	const points = 2 * (wTotal > 0 ? wMatch / wTotal : 0);
	const coveredOwner = new Set([...ownerSpecies].filter((s) => covered.has(s)));
	const missingOwner = new Set([...ownerSpecies].filter((s) => !covered.has(s)));
	const crit = {
		weight: 2,
		points,
		matched: [],
		explanation: []
	};
	if (wMatch >= wTotal && wTotal > 0) crit.matched.push(`A déjà gardé ${joinFr(speciesLabels(coveredOwner).map((l) => `des ${l}`))}`);
	else if (wMatch > 0) crit.matched.push(`A déjà gardé ${joinFr(speciesLabels(coveredOwner).map((l) => `vos ${l}`))}, pas ${joinFr(speciesLabels(missingOwner).map((l) => `vos ${l}`))}`);
	else crit.explanation.push(`Ne déclare pas d'expérience avec ${joinFr(speciesLabels(ownerSpecies).map((l) => `les ${l}`))}`);
	return {
		crit,
		blockedSensitivities
	};
}
/**
* Classement par DISPONIBILITÉ RÉELLE, lue dans le libellé français de
* `WORK_DURING_SIT_OPTIONS`, jamais dans le nom de variable. Piège corrigé
* le 23/08/2026 : « on_site » se lit en anglais comme « travaille sur site »
* (absent), alors que son libellé est « Sur place, congés ou retraite », le
* profil le PLUS présent de la plateforme (191 gardiens, 2e groupe le plus
* nombreux). L'inversion lui donnait 0/2 là où un gardien absent en journée
* obtenait 1/2. Verrou : src/lib/__tests__/presence-work-rank.test.ts, qui
* compare ce rang à la disponibilité décrite par chaque libellé.
*/
var WORK_RANK = {
	[WORK_OUT_DAYTIME]: 1,
	[WORK_PARTIAL_REMOTE]: 2,
	[WORK_FLEXIBLE]: 3,
	[WORK_FULL_REMOTE]: 4,
	[WORK_ON_SITE]: 4
};
/**
* Critère véhicule (dur, opérationnel) : `properties.car_required` vaut true
* sur 42 % des logements (39/92) et décide réellement de la faisabilité
* d'une garde en zone isolée. Règle des booléens : true est une déclaration,
* false est non renseigné (neutre).
* Barème (décision de Jérémie, 23/08/2026) : véhicule déclaré = 2/2 avec la
* chip ; permis SEUL sans véhicule = 1/2 avec une phrase honnête en frein
* (17 gardiens mesurés, la chip « Véhiculé » était factuellement fausse pour
* eux puisque la voiture est nécessaire SUR PLACE) ; rien de déclaré = critère
* hors dénominateur (silence neutre), l'explication porte l'information.
* `vehicle_type` est volontairement ignoré : renseigné sur 0 profil sur 1 029.
*/
function evalVehicle(owner, sitter) {
	if (owner.car_required !== true) return {
		crit: null,
		explanation: []
	};
	if (sitter.has_vehicle === true) return {
		crit: {
			weight: 2,
			points: 2,
			matched: ["Véhiculé, comme vous le souhaitez"],
			explanation: []
		},
		explanation: []
	};
	if (sitter.has_license === true) return {
		crit: {
			weight: 2,
			points: 1,
			matched: [],
			explanation: [sitter.has_vehicle === false ? "A le permis, sans véhicule" : "A le permis, sans véhicule déclaré"]
		},
		explanation: []
	};
	if (sitter.has_vehicle === false) return {
		crit: null,
		explanation: ["Se déplace sans voiture, alors qu'une voiture est nécessaire sur place"]
	};
	return {
		crit: null,
		explanation: ["N'a pas déclaré de véhicule, alors qu'une voiture est nécessaire sur place"]
	};
}
function evalPresence(owner, sitter) {
	const need = owner.presence_expected;
	const work = sitter.work_during_sit ?? AVAILABILITY_TO_WORK[normalizeFreeText(sitter.availability_during)] ?? null;
	if (!need || !work) return null;
	if (PRESENCE_NO_REQUIREMENT.has(normalizeFreeText(need))) return null;
	if (need === "100% sur place") return null;
	const rank = WORK_RANK[work];
	if (rank == null) return null;
	const presenceFact = {
		[WORK_FULL_REMOTE]: "Télétravaille, donc présent en journée",
		[WORK_ON_SITE]: "Sur place toute la journée, en congés ou à la retraite",
		[WORK_PARTIAL_REMOTE]: "Télétravaille une partie de la semaine",
		[WORK_FLEXIBLE]: "En congés ou horaires flexibles pendant la garde"
	};
	const absenceFact = { [WORK_OUT_DAYTIME]: "Absent en journée, présent matin et soir" };
	let points = 0;
	let matched = null;
	let explanation = null;
	switch (need) {
		case PRESENCE_REMOTE_OK:
			if (rank >= WORK_RANK["partial_remote"]) {
				points = 2;
				matched = presenceFact[work];
			} else if (work === "out_daytime") {
				points = 1;
				explanation = absenceFact[work];
			} else {
				points = 0;
				explanation = absenceFact[work] ?? "Absent en journée";
			}
			break;
		case PRESENCE_SHORT_ABSENCES:
			if (work === "full_remote" || work === "on_site") {
				points = 2;
				matched = presenceFact[work];
			} else if (work === "partial_remote" || work === "flexible") {
				points = 1.5;
				matched = presenceFact[work];
			} else if (work === "out_daytime") {
				points = 1;
				explanation = absenceFact[work];
			} else {
				points = .5;
				explanation = absenceFact[work] ?? "Absent en journée";
			}
			break;
		default: return null;
	}
	return {
		weight: 2,
		points,
		matched: matched ? [matched] : [],
		explanation: explanation ? [explanation] : []
	};
}
/**
* Critère profil idéal. RÈGLE DES DEUX CÔTÉS : seules les préférences qui
* ont un équivalent déclarable côté gardien sont scorables. Quatre chemins :
*  - correspondance souple avec `sitter_type` (Couple, Famille, Retraité·e…) ;
*  - « Gardien·ne expérimenté·e » via `experience_years` déclaré, hors
*    « Débutant » (toute autre valeur déclarée qualifie) ;
*  - « Débutant·e motivé·e » via `experience_years` = « Débutant » EXPLICITE :
*    le silence n'est pas débutant, on ne récompense pas le vide ;
*  - « Télétravailleur·euse » via `work_during_sit` (même repli sur
*    `availability_during` que le critère présence).
* « Sans préférence » / « no_preference » : le propriétaire n'exprime rien,
* le critère sort du dénominateur. « Étudiant·e » et « Indépendant·e » sont
* descriptives (affichées sur la fiche, jamais scorées).
* Le critère n'entre au dénominateur que si au moins une préférence
* scorable dispose de son champ gardien renseigné.
*/
function evalIdealProfile(owner, sitter) {
	const norm = (s) => normalizeFreeText(s);
	const descriptive = new Set(PREF_SITTER_DESCRIPTIVE.map(norm));
	const scorable = toArray(owner.preferred_sitter_types).filter((t) => !PREF_SITTER_NO_PREFERENCE.has(norm(t)) && !descriptive.has(norm(t)));
	if (scorable.length === 0) return null;
	const actual = typeof sitter.sitter_type === "string" ? toArray([sitter.sitter_type]) : toArray(sitter.sitter_type);
	const experience = sitter.experience_years == null ? "" : norm(String(sitter.experience_years));
	const work = sitter.work_during_sit ?? (sitter.availability_during == null ? null : AVAILABILITY_TO_WORK[norm(String(sitter.availability_during))]) ?? null;
	const npExperienced = norm(PREF_SITTER_EXP_EXPERIENCED);
	const npBeginner = norm(PREF_SITTER_EXP_BEGINNER);
	const npRemote = norm(PREF_SITTER_WORK_REMOTE);
	let anyMaterial = false;
	let satisfied = false;
	let matchedPhrase = null;
	for (const pref of scorable) {
		const np = norm(pref);
		if (np === npExperienced) {
			if (!experience) continue;
			anyMaterial = true;
			if (experience !== "debutant") {
				satisfied = true;
				matchedPhrase = matchedPhrase ?? "Gardien expérimenté, comme vous le demandez";
			}
		} else if (np === npBeginner) {
			if (!experience) continue;
			anyMaterial = true;
			if (experience === "debutant") {
				satisfied = true;
				matchedPhrase = matchedPhrase ?? "Débutant motivé, comme vous le demandez";
			}
		} else if (np === npRemote) {
			if (!work) continue;
			anyMaterial = true;
			if (work === "full_remote" || work === "partial_remote") {
				satisfied = true;
				matchedPhrase = matchedPhrase ?? "Télétravailleur, comme vous le souhaitez";
			}
		} else {
			if (actual.length === 0) continue;
			anyMaterial = true;
			const hit = actual.find((a) => {
				const na = norm(a);
				return na === np || na.includes(np) || np.includes(na);
			});
			if (hit) {
				satisfied = true;
				matchedPhrase = matchedPhrase ?? `${hit}, comme vous le souhaitez`;
			}
		}
	}
	if (!anyMaterial) return null;
	return {
		weight: 1,
		points: satisfied ? 1 : 0,
		matched: satisfied && matchedPhrase ? [matchedPhrase] : [],
		explanation: []
	};
}
/**
* Rythme de vie du gardien. Colonne principale : `lifestyle` (tags, 506
* profils) ; repli sur `life_pace` (385 profils). Union réelle : 618.
* Tags actifs sans tags calmes ⇒ actif ; l'inverse ⇒ calme ; mixte ou autre
* combinaison non vide ⇒ équilibré.
*/
function resolveSitterPace(sitter) {
	const tags = toArray(sitter.lifestyle);
	if (tags.length > 0) {
		const hasActif = tags.some((t) => LIFESTYLE_ACTIF_TAGS.includes(t));
		const hasCalme = tags.some((t) => LIFESTYLE_CALME_TAGS.includes(t));
		if (hasActif && !hasCalme) return PACE_ACTIF;
		if (hasCalme && !hasActif) return PACE_CALME;
		return PACE_EQUILIBRE;
	}
	return sitter.life_pace ?? null;
}
function evalPace(owner, sitter) {
	const o = owner.life_pace;
	const s = resolveSitterPace(sitter);
	if (!o || !s) return null;
	const oi = PACE_ORDER.indexOf(o);
	const si = PACE_ORDER.indexOf(s);
	if (oi < 0 || si < 0) return null;
	const same = oi === si;
	const adjacent = Math.abs(oi - si) === 1;
	return {
		weight: 1,
		points: same ? 1 : adjacent ? .5 : 0,
		matched: same ? [`Rythme ${{
			["calme"]: "calme",
			["equilibre"]: "équilibré",
			["actif"]: "actif"
		}[o] ?? o}, comme vous`] : [],
		explanation: []
	};
}
/**
* Critère langues. Décision de Jérémie (23/08/2026) : le français ne
* rapporte plus de points (déclaré par 99,5 % des gardiens et 100 % des
* propriétaires, il ne discriminiait rien et gonflait tous les scores).
* Seule une langue SECONDAIRE partagée est valorisée. Si l'intersection
* hors français est vide, le critère sort du dénominateur (null, neutre,
* jamais pénalisant) : deux francophones ne sont pas incompatibles, ils
* sont simplement non discriminés sur ce critère.
*/
function evalLanguages(owner, sitter) {
	const o = toArray(owner.languages);
	const s = toArray(sitter.languages);
	if (o.length === 0 || s.length === 0) return null;
	const inter = o.filter((l) => s.includes(l) && normalizeFreeText(l) !== "francais");
	if (inter.length === 0) return null;
	return {
		weight: 1,
		points: 1,
		matched: [`Parle ${joinFr(inter.map((l) => l.toLowerCase()))}, comme vous`],
		explanation: []
	};
}
function evalInterests(owner, sitter) {
	const o = toArray(owner.interests);
	const s = toArray(sitter.interests);
	if (o.length === 0 || s.length === 0) return null;
	const inter = o.filter((i) => s.includes(i));
	const points = inter.length >= 2 ? 1 : inter.length === 1 ? .5 : 0;
	const named = inter.map((x, i) => i === 0 ? capitalizeFirst(x) : x.toLowerCase());
	return {
		weight: 1,
		points,
		matched: points > 0 ? [`${joinFr(named)} en commun`] : [],
		explanation: []
	};
}
/**
* Libellés courts des tags d'ambiance pour la chip agrégée. UNE CHIP PAR
* CRITÈRE (défaut d'affichage 2, décision du 21/08/2026) : plusieurs tags
* qui matchent fondent en une seule phrase, jamais une chip par tag.
*/
var AMBIANCE_CHIP_LABEL = {
	[AMBIANCE_COCON]: "cocooning",
	[AMBIANCE_CALME_POSE]: "calme",
	[AMBIANCE_SPORTIF]: "sport",
	[AMBIANCE_CAMPAGNE]: "campagne",
	[AMBIANCE_FAMILLE]: "foyer animé"
};
function evalAmbiance(owner, sitter) {
	const tags = Array.from(new Set(toArray(owner.home_ambiance).map(canonicalAmbianceTag).filter((t) => HOME_AMBIANCE_SCORED_TAGS.includes(t))));
	if (tags.length === 0) return null;
	const sitterPace = resolveSitterPace(sitter);
	const lifestyleTags = new Set(toArray(sitter.lifestyle));
	const sitterInterests = new Set(toArray(sitter.interests));
	if (!sitterPace && sitterInterests.size === 0 && lifestyleTags.size === 0) return null;
	const hasOutdoorSport = OUTDOOR_SPORT_INTERESTS.some((i) => sitterInterests.has(i)) || lifestyleTags.has("Sportif / grandes balades");
	const hasRuralInterest = RURAL_INTERESTS.some((i) => sitterInterests.has(i));
	let points = 0;
	let anyGood = false;
	let anyBad = false;
	const chipLabels = [];
	for (const tag of tags) switch (tag) {
		case AMBIANCE_COCON:
			if (sitterPace === "calme") {
				points += 1;
				anyGood = true;
				chipLabels.push(AMBIANCE_CHIP_LABEL[tag]);
			} else if (sitterPace === "actif") anyBad = true;
			else points += .5;
			break;
		case AMBIANCE_CALME_POSE:
			if (sitterPace === "calme") {
				points += 1;
				anyGood = true;
				chipLabels.push(AMBIANCE_CHIP_LABEL[tag]);
			} else if (sitterPace === "actif") anyBad = true;
			else points += .5;
			break;
		case AMBIANCE_SPORTIF:
			if (sitterPace === "actif" || hasOutdoorSport) {
				points += 1;
				anyGood = true;
				chipLabels.push(AMBIANCE_CHIP_LABEL[tag]);
			} else if (sitterPace === "calme") anyBad = true;
			else points += .5;
			break;
		case AMBIANCE_CAMPAGNE:
			if (sitterPace === "actif" || hasRuralInterest) {
				points += 1;
				anyGood = true;
				chipLabels.push(AMBIANCE_CHIP_LABEL[tag]);
			} else points += .5;
			break;
		case AMBIANCE_FAMILLE: if (sitterPace === "equilibre" || sitterPace === "actif") {
			points += 1;
			anyGood = true;
			chipLabels.push(AMBIANCE_CHIP_LABEL[tag]);
		} else points += .5;
	}
	const matched = anyGood && !anyBad && chipLabels.length > 0 ? [`${capitalizeFirst(joinFr(chipLabels))}, comme vous`] : [];
	return {
		weight: 1,
		points: points / tags.length,
		matched,
		explanation: []
	};
}
function evalSpecialNeeds(owner, sitter) {
	const needsText = toArray(owner.pets).map((p) => p.special_needs).filter(Boolean).join(" ; ");
	const skills = toArray(sitter.special_animal_skills);
	if (!needsText || skills.length === 0) return null;
	const text = normalizeFreeText(needsText);
	const skillSet = new Set(skills);
	const needed = [];
	for (const sig of SPECIAL_NEED_SIGNALS) if (sig.keywords.some((k) => matchesNeedKeyword(text, k))) needed.push(sig);
	if (needed.length === 0) return null;
	const covered = needed.filter((n) => skillSet.has(n.skill));
	const ratio = covered.length / needed.length;
	const points = ratio === 1 ? 1 : ratio > 0 ? .5 : 0;
	const lowerFirst = (s) => s.length === 0 ? s : s[0].toLowerCase() + s.slice(1);
	return {
		weight: 1,
		points,
		matched: points > 0 ? [`Compétent pour : ${joinFr(covered.map((n) => lowerFirst(n.skill)))}`] : [],
		explanation: points === 0 ? [`Ne déclare pas la compétence attendue : ${joinFr(needed.map((n) => lowerFirst(n.skill)))}`] : []
	};
}
/**
* 9e critère, distance réelle du couple (décision de Jérémie, 21/08/2026).
* « Près de chez vous » est la promesse du produit : 12 km et 90 km ne sont
* pas le même service. Poids 1, jamais plus. Jamais 0 point : un gardien
* qui apparaît à 120 km a déclaré un rayon qui le couvre, il ne triche pas.
* null (hors dénominateur) si la distance n'est pas connue.
*/
function evalDistance(owner) {
	const km = owner.distance_km;
	if (km == null || !Number.isFinite(km) || km < 0) return null;
	const points = km <= 30 ? 1 : km <= 60 ? .75 : km <= 100 ? .5 : .25;
	const label = `À ${Math.round(km)} km de chez vous`;
	if (km > 60) return {
		weight: 1,
		points,
		matched: [],
		explanation: [`${label}, le trajet est long`]
	};
	return {
		weight: 1,
		points,
		matched: [label],
		explanation: []
	};
}
/**
* Poids maximal atteignable pour CE couple, déterminé par les seules
* données du propriétaire : chaque critère compte s'il POURRAIT être évalué
* avec un gardien qui aurait tout déclaré. Sert au dénominateur de la
* confiance (défaut 1b, décision du 20/08/2026). Miroir strict des
* conditions d'entrée de chaque critère, côté propriétaire uniquement.
*/
function maxPossibleWeight(owner) {
	let w = 0;
	const species = /* @__PURE__ */ new Set();
	for (const p of toArray(owner.pets)) {
		const canon = SPECIES_NORMALIZE[normalizeFreeText(p.species)];
		if (canon) species.add(canon);
	}
	if (species.size > 0) w += 2;
	const need = owner.presence_expected;
	if (need === "Télétravail OK" || need === "Absences courtes OK") w += 2;
	if (owner.car_required === true) w += 2;
	const descriptivePrefs = new Set(PREF_SITTER_DESCRIPTIVE.map((d) => normalizeFreeText(d)));
	if (toArray(owner.preferred_sitter_types).filter((t) => !PREF_SITTER_NO_PREFERENCE.has(normalizeFreeText(t)) && !descriptivePrefs.has(normalizeFreeText(t))).length > 0) w += 1;
	if (owner.life_pace && PACE_ORDER.includes(owner.life_pace)) w += 1;
	if (toArray(owner.languages).some((l) => normalizeFreeText(l) !== "francais")) w += 1;
	if (toArray(owner.interests).length > 0) w += 1;
	if (toArray(owner.home_ambiance).map(canonicalAmbianceTag).some((t) => HOME_AMBIANCE_SCORED_TAGS.includes(t))) w += 1;
	const needsText = toArray(owner.pets).map((p) => p.special_needs).filter(Boolean).join(" ; ");
	if (needsText) {
		const text = normalizeFreeText(needsText);
		if (SPECIAL_NEED_SIGNALS.some((sig) => sig.keywords.some((k) => matchesNeedKeyword(text, k)))) w += 1;
	}
	const km = owner.distance_km;
	if (km != null && Number.isFinite(km) && km >= 0) w += 1;
	return w;
}
/**
* Évaluation unique des 10 critères, factorisée entre le score complet et le
* diagnostic de dispersion. Toute modification de la liste des critères se
* fait ICI, jamais en dupliquant.
*/
function evaluateCriteria(owner, sitter) {
	const animals = evalAnimals(owner, sitter);
	const presence = evalPresence(owner, sitter);
	const vehicle = evalVehicle(owner, sitter);
	return {
		criteria: [
			{
				key: "animals",
				crit: animals.crit
			},
			{
				key: "presence",
				crit: presence
			},
			{
				key: "vehicle",
				crit: vehicle.crit
			},
			{
				key: "ideal_profile",
				crit: evalIdealProfile(owner, sitter)
			},
			{
				key: "pace",
				crit: evalPace(owner, sitter)
			},
			{
				key: "languages",
				crit: evalLanguages(owner, sitter)
			},
			{
				key: "interests",
				crit: evalInterests(owner, sitter)
			},
			{
				key: "ambiance",
				crit: evalAmbiance(owner, sitter)
			},
			{
				key: "special_needs",
				crit: evalSpecialNeeds(owner, sitter)
			},
			{
				key: "distance",
				crit: evalDistance(owner)
			}
		].filter((r) => r.crit != null).map((r) => ({
			...r.crit,
			key: r.key
		})),
		blockedSensitivities: animals.blockedSensitivities,
		vehicleExplanation: vehicle.explanation
	};
}
/**
* Score d'affinité complet. Retourne TOUJOURS un résultat (jamais null) :
* l'élimination n'existe pas ; `scoreReliable` et `displayed` informent
* l'affichage du chiffre et du contexte, pas la présence dans une liste.
*/
function computeAffinityResultFull(owner, sitter, options) {
	const thresholds = {
		...runtimeThresholds,
		...options?.thresholds ?? {}
	};
	const mode = options?.mode ?? "list";
	const { criteria, blockedSensitivities, vehicleExplanation } = evaluateCriteria(owner, sitter);
	const matched = [];
	const matchedDetailed = [];
	const explanation = [];
	for (const c of criteria) {
		const positive = c.points * 2 >= c.weight;
		const phrase = c.matched[0];
		if (phrase) if (positive) {
			matched.push(phrase);
			matchedDetailed.push({
				key: c.key,
				weight: c.weight,
				points: c.points,
				phrase
			});
		} else explanation.push(phrase);
		explanation.push(...c.explanation);
	}
	explanation.push(...vehicleExplanation);
	for (const sens of blockedSensitivities) {
		const phrase = SENSITIVITY_EXPLANATION[sens];
		if (phrase) explanation.push(phrase);
	}
	const notes = [];
	const acceptsPets = owner.accepts_sitter_pets;
	const acceptsChildren = owner.accepts_sitter_children;
	const petsRefused = acceptsPets === "no" && sitter.travels_with_own_animals === true;
	const childrenRefused = acceptsChildren === "no" && sitter.travels_with_children === true;
	if (petsRefused) explanation.push("Voyage avec ses animaux, que vous n'acceptez pas");
	if (childrenRefused) explanation.push("Voyage avec ses enfants, que vous n'acceptez pas");
	if (acceptsPets === "discuss" && sitter.travels_with_own_animals) notes.push("Voyage avec ses animaux : à discuter");
	if (acceptsChildren === "discuss" && sitter.travels_with_children) notes.push("Voyage avec ses enfants : à discuter");
	const hasDeclaredIncompatibility = blockedSensitivities.length > 0 || petsRefused || childrenRefused;
	let points = 0;
	let maxPoints = 0;
	for (const c of criteria) {
		points += c.points;
		maxPoints += c.weight;
	}
	const evaluated = criteria.length;
	const score = maxPoints > 0 ? Math.round(points / maxPoints * 100) : 0;
	const maxWeight = maxPossibleWeight(owner);
	const confidence = maxWeight > 0 ? Math.min(1, maxPoints / maxWeight) : 0;
	const sortScore = Math.round(score * confidence);
	const hardEvaluated = criteria.some((c) => c.key === "animals" || c.key === "presence" || c.key === "vehicle");
	const scoreReliable = evaluated >= thresholds.minCommonCriteria && hardEvaluated;
	const displayed = scoreReliable && !hasDeclaredIncompatibility && score >= thresholds.minScorePercent;
	let hiddenReason = null;
	if (!displayed) if (hasDeclaredIncompatibility) hiddenReason = blockedSensitivities.length > 0 ? "disqualified" : petsRefused ? "sitter_pets_not_accepted" : "sitter_children_not_accepted";
	else if (!scoreReliable) hiddenReason = hardEvaluated ? "too_few_criteria" : "no_hard_criterion";
	else hiddenReason = "below_threshold";
	return {
		score,
		total: evaluated,
		matched,
		matchedDetailed,
		explanation,
		notes,
		displayed,
		hiddenReason,
		scoreReliable,
		hasDeclaredIncompatibility,
		distributable: mode === "list" ? true : !hasDeclaredIncompatibility,
		confidence,
		sortScore
	};
}
var affinityScore_exports = /* @__PURE__ */ __exportAll$1({
	AFFINITY_HIGHLIGHT_SCORE_PERCENT: () => 60,
	AFFINITY_HIGHLIGHT_STRONG_SCORE_PERCENT: () => 80,
	WORK_RANK: () => WORK_RANK,
	computeAffinityResultFull: () => computeAffinityResultFull,
	getAffinityThresholds: () => getAffinityThresholds,
	maxPossibleWeight: () => maxPossibleWeight,
	resolveSitterPace: () => resolveSitterPace,
	setAffinityThresholds: () => setAffinityThresholds,
	speciesIntersects: () => speciesIntersects
});
//#endregion
export { speciesIntersects as i, computeAffinityResultFull as n, getAffinityThresholds as r, affinityScore_BKfYB9ND_exports as t };
