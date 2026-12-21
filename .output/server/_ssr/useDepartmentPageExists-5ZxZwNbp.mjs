import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as cityOf, t as cityAt } from "./cityGrammar-DHrE2JMj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useDepartmentPageExists-5ZxZwNbp.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot VIL1 (16/11/2026) : pilote du gabarit ville v2, liste fermée de pages
* servies par la base. Mesure à J+28 contre 5 pages témoins laissées
* intactes (Villeurbanne, Le Havre, Aix-en-Provence, Avignon, Perpignan).
*
* Chaque guide local cite ses sources primaires (Ville, Métropole,
* Département, office de tourisme). Une ville sans guide vérifié garde son
* corps éditorial en base, rendu dans le cadre v2.
*
* La FAQ visible et le JSON-LD FAQPage lisent la même liste.
*/
var CITY_PILOT_V2 = {
	poitiers: {
		cityLine: "À Poitiers, le parc de Blossac, les bords du Clain et le Jardin des Plantes offrent de belles promenades à deux pas du centre.",
		walkAnswer: "Au parc de Blossac, terrasse de 9 hectares au-dessus du Clain, et le long du Clain vers Saint-Benoît. Un arrêté municipal impose la laisse sur tout le domaine public : gardez le chien attaché, aussi au bord de l'eau.",
		guide: {
			title: "Sortir avec un chien à Poitiers",
			intro: "Les lieux et les règles ci-dessous viennent des documents de la Ville de Poitiers et de Grand Poitiers. Ils aident votre gardien à prendre ses repères dès le premier jour.",
			places: [
				{
					name: "Parc de Blossac",
					text: "Terrasse de 9 hectares dessinée au XVIIIe siècle au-dessus du Clain. Entrées place de l'Appel du 18 juin 1940, rue de la Tranchée et rue du Grand Chêne, arrêt de bus Blossac. Un petit parc animalier accueille poules, lapins et chèvres naines. Horaires saisonniers sur parcsetjardins.poitiers.fr."
				},
				{
					name: "Bords du Clain",
					text: "Une promenade au départ de Blossac vers Saint-Benoît. La Ville rappelle que le Clain est très profond et que ses berges sont abruptes : le chien reste en laisse."
				},
				{
					name: "Jardin des Plantes",
					text: "Un jardin d'1,5 hectare dans la vallée du Clain, au calme, pour une sortie courte."
				},
				{
					name: "Îlot Tison",
					text: "Une passerelle relie les deux rives. Le verger Tison fait partie du parc naturel urbain de Grand Poitiers."
				}
			],
			rules: [
				"Chiens tenus en laisse sur tout le domaine public (arrêté n° 2018-0115 du 29/01/2018).",
				"Rassemblements de chiens interdits de 8 h à 23 h dans les rues piétonnes, squares, jardins, places et parkings.",
				"Déjections ramassées : la Ville installe des distributeurs de sacs depuis 2003.",
				"Animal errant conduit à la fourrière intercommunale, site de la Folie, frais à la charge du propriétaire."
			],
			tips: ["La direction Salubrité santé publique propose des ateliers gratuits avec un éthologue.", "Le guide de l'animal en ville est téléchargeable sur poitiers.fr."],
			sources: [
				{
					label: "Arrêté animaux, Ville de Poitiers",
					url: "https://www.poitiers.fr/sites/default/files/2024-07/arrete_reglementation_salubrite_securite_publique_animaux.pdf"
				},
				{
					label: "Guide des espaces verts, Ville de Poitiers",
					url: "https://www.poitiers.fr/sites/default/files/2022-05/poitiers_guide_espaces_verts.pdf"
				},
				{
					label: "La ville, Ville de Poitiers",
					url: "https://www.poitiers.fr/sites/default/files/2024-03/03_la_ville.pdf"
				},
				{
					label: "Balade 4A, Grand Poitiers",
					url: "https://www.grandpoitiers.fr/fileadmin/medias/Balade/4A.pdf"
				}
			],
			verifiedOn: "16/11/2026"
		}
	},
	marseille: {
		cityLine: "À Marseille, chaque parc a sa règle pour les chiens : certains les accueillent en liberté, d'autres en laisse, d'autres les réservent aux promeneurs.",
		walkAnswer: "Au parc des 7 Collines (11e), où la Ville autorise les chiens en liberté, ou dans les parcs ouverts aux chiens en laisse, comme le parc de la Pelouque (16e). La Ville publie la règle parc par parc sur ses pages d'arrondissement : consultez-la avant la sortie.",
		guide: {
			title: "Sortir avec un chien à Marseille",
			intro: "La Ville de Marseille indique pour chaque parc si les chiens sont admis, en laisse ou en liberté. Voici quelques repères tirés de ces fiches, à transmettre à votre gardien.",
			places: [
				{
					name: "Parc des 7 Collines (11e)",
					text: "10 hectares, traverse de la Buzine, ouvert 24 h sur 24. La Ville y autorise les chiens en liberté."
				},
				{
					name: "Jardin de Saint-Marcel (11e)",
					text: "1,4 hectare le long du canal. Chiens en laisse pour rejoindre la partie haute boisée, où ils peuvent évoluer en liberté."
				},
				{
					name: "Parc de la Pelouque (16e)",
					text: "2,5 hectares, 16 chemin de la Pelouque, ouvert 24 h sur 24, chiens autorisés en laisse."
				},
				{
					name: "Parcs avec caniparc",
					text: "Dans plusieurs parcs du 7e et du 9e, les chiens en laisse empruntent les allées pour traverser le parc ou rejoindre le caniparc."
				}
			],
			rules: ["Chaque parc affiche sa règle : chiens en liberté, en laisse, sur les allées seulement, ou interdits.", "Dans les parcs à caniparc, la laisse reste de mise sur les allées."],
			tips: ["Repérez avec votre gardien le parc ouvert aux chiens le plus proche de chez vous, fiche de la Ville à l'appui."],
			sources: [
				{
					label: "Parcs et jardins du 11e, Ville de Marseille",
					url: "https://www.marseille.fr/environnement/parcs-et-jardins-du-11e-arrondissement"
				},
				{
					label: "Parcs et jardins du 16e, Ville de Marseille",
					url: "https://www.marseille.fr/index.php/environnement/parcs-et-jardins-du-16e-arrondissement"
				},
				{
					label: "Parcs et jardins du 7e, Ville de Marseille",
					url: "https://www.marseille.fr/index.php/environnement/parcs-et-jardins-du-7e-arrondissement"
				},
				{
					label: "Parcs et jardins du 9e, Ville de Marseille",
					url: "https://www.marseille.fr/index.php/environnement/parcs-et-jardins-du-9e-arrondissement"
				}
			],
			verifiedOn: "16/11/2026"
		}
	},
	toulouse: {
		cityLine: "À Toulouse, les bords de Garonne, le canal du Midi et les caniparcs des jardins du centre rythment les sorties avec un chien.",
		walkAnswer: "Le long de la Garonne et du canal du Midi, et dans les jardins ouverts aux chiens comme Compans-Caffarelli, le Jardin Royal ou la Prairie des Filtres, équipés de caniparcs. Dans l'espace public, le chien reste en laisse.",
		guide: {
			title: "Sortir avec un chien à Toulouse",
			intro: "La mairie de Toulouse équipe plusieurs parcs de caniparcs, des enclos où le chien se dépense en liberté sous l'œil de son maître. Voici les repères utiles à votre gardien.",
			places: [
				{
					name: "Bords de Garonne et canaux",
					text: "Les bords de Garonne, le canal du Midi et le canal de Brienne se prêtent aux longues promenades."
				},
				{
					name: "Jardins à caniparc",
					text: "Jardin Compans-Caffarelli, Jardin Raymond VI, Jardin Royal et Prairie des Filtres."
				},
				{
					name: "Île du Ramier et parc de la Maourine",
					text: "Deux grands espaces verts ouverts aux chiens, la Maourine hors jardin du Muséum."
				}
			],
			rules: [
				"Chien sous surveillance et tenu en laisse dans l'espace public.",
				"Déjections ramassées : l'amende peut atteindre 450 €.",
				"Caniparcs : enclos de 45 à 800 m², chien identifié (puce ou tatouage) et porteur d'un collier ou d'un harnais, mêmes horaires que le parc.",
				"Dans les jardins listés, chiens de 2e catégorie muselés, chiens de 1re catégorie interdits."
			],
			tips: ["Pôle Animal dans la ville : 5 chemin de Perpignan, 05 61 22 23 43, du lundi au vendredi de 8 h 30 à 16 h 30.", "La carte des caniparcs est publiée en données ouvertes par Toulouse Métropole."],
			sources: [
				{
					label: "Les animaux de compagnie, Toulouse Métropole",
					url: "https://metropole.toulouse.fr/mon-environnement/nature-et-climat/animal-dans-la-ville/les-animaux-de-compagnie"
				},
				{
					label: "Règlement des caniparcs, Toulouse Métropole",
					url: "https://metropole.toulouse.fr/sites/toulouse-fr/files/2025-12/reglement_caniparc.pdf"
				},
				{
					label: "Caniparcs de Toulouse, data.gouv.fr",
					url: "https://www.data.gouv.fr/datasets/caniparcs-toulouse"
				},
				{
					label: "Magazine À Toulouse, février 2026",
					url: "https://metropole.toulouse.fr/sites/toulouse-fr/files/2026-01/at121_fev2026.pdf"
				},
				{
					label: "Toulouse avec son chien, Toulouse Tourisme",
					url: "https://www.toulouse-tourisme.com/?p=163711"
				}
			],
			verifiedOn: "16/11/2026"
		}
	},
	dunkerque: {
		cityLine: "À Dunkerque, la digue de Malo-les-Bains, le parc du Vent et les parcs de Rosendaël composent un terrain de jeu entre mer et dunes.",
		walkAnswer: "Dans les parcs que l'Office de tourisme indique accessibles aux chiens tenus en laisse, comme le parc du Vent ou le parc du château Coquelle. Sur la plage de Malo-les-Bains, les chiens sont interdits du 1er avril au 31 octobre.",
		guide: null
	},
	montreuil: {
		cityLine: "À Montreuil, le parc des Beaumonts et sa vue sur Paris, le parc Montreau et le parc départemental Jean-Moulin Les Guilands offrent de grands espaces verts.",
		walkAnswer: "Au parc des Beaumonts, au parc Montreau ou au parc départemental Jean-Moulin Les Guilands. Dans les parcs départementaux, la laisse se détache uniquement dans les caniparcs, signalés sur les plans affichés aux entrées.",
		guide: null
	},
	lyon: {
		cityLine: "À Lyon, les berges du Rhône, le parc de la Tête d'Or et le parc Blandan rythment les sorties avec un chien.",
		walkAnswer: "La laisse est la règle en ville, berges du Rhône comprises. Des espaces canins de liberté et des aires canines accueillent les chiens, par exemple au parc de la Tête d'Or et au parc Blandan. Suivez les panneaux sur place.",
		guide: null
	},
	annecy: {
		cityLine: "À Annecy, le lac et les sentiers alentour rythment les sorties, avec des règles de laisse propres à la ville.",
		walkAnswer: "La laisse est demandée en ville et en balade, et les plages du lac sont interdites aux chiens. Un arrêté municipal ouvre quelques sites aux chiens en liberté, du 1er juillet au 14 avril. Suivez les panneaux sur place.",
		guide: null
	},
	grenoble: {
		cityLine: "À Grenoble, le parc Paul-Mistral et ses zones de liberté accueillent les sorties avec un chien.",
		walkAnswer: "Dans les zones de liberté signalées de certains parcs, comme le parc Paul-Mistral, avec un chien qui reste sous contrôle. Ailleurs, la laisse est la règle, et certains jardins sont interdits aux chiens.",
		guide: null
	},
	rennes: {
		walkAnswer: "Dans les espaces canins de la Ville, le chien se promène en liberté. Dans les autres parcs et jardins, il est admis tenu en laisse, selon la Ville et la Métropole de Rennes.",
		guide: null
	},
	bordeaux: {
		walkAnswer: "La présence des chiens suit le règlement des parcs et jardins de la Ville, et la règle change selon les lieux : lisez l'affichage à l'entrée de chaque parc avant d'y promener ou d'y lâcher un chien.",
		guide: null
	},
	"clermont-ferrand": {
		localFaq: [{
			q: "Peut-on emmener un chien dans la Chaîne des Puys ?",
			a: "Oui. Selon l'Office de tourisme, le chien reste tenu en laisse sur tout le périmètre Chaîne des Puys et faille de Limagne, et certains secteurs, comme le puy de Combegrasse, lui sont interdits même en laisse."
		}],
		guide: null
	},
	nice: {
		localFaq: [{
			q: "Où aller à la plage avec un chien à Nice ?",
			a: "Sur les plages que la Ville de Nice réserve aux chiens, la plage de la Lanterne et la plage de Lenval, aux heures les plus douces. Ailleurs, suivez la signalétique."
		}],
		guide: null
	},
	strasbourg: {
		localFaq: [{
			q: "Où promener un chien à Strasbourg ?",
			a: "Dans les aires d'ébats aménagées, le chien se promène en liberté. Sur la voie publique, la laisse est obligatoire dans toute la ville, selon la Ville et l'Eurométropole de Strasbourg."
		}, {
			q: "Le chien peut-il prendre le tram ?",
			a: "Oui : la Ville indique que les chiens, hors catégorie 1, voyagent gratuitement dans les trams. Un grand chien voyage tenu en laisse et muselé."
		}],
		guide: null
	},
	lille: {
		walkAnswer: "Dans les parcs ouverts aux chiens, dont la liste fixée par arrêté municipal est affichée sur place. Le chien y reste en laisse, et se promène en liberté dans les caniparcs, qui ont leur propre règlement.",
		guide: null
	},
	biarritz: {
		walkAnswer: "La Ville a créé un chemin d'environ 300 mètres pour chiens en liberté dans l'espace naturel de Mouriscot, entre l'allée Gabrielle Dorziat et la rue du Lavoir de Compère. Ailleurs dans les parcs, la laisse reste la règle.",
		guide: null
	}
};
/**
* Lot VIL2 : témoins du pilote VIL1, gardés sur l'ancien gabarit jusqu'à la
* mesure à J+28, puis basculés d'eux-mêmes (date de Paris).
*/
var CITY_V2_TEMOINS = /* @__PURE__ */ new Set([
	"villeurbanne",
	"le-havre",
	"aix-en-provence",
	"avignon",
	"perpignan"
]);
var CITY_V2_TEMOINS_UNTIL = "2026-12-14";
function parisDay(now) {
	return new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris" }).format(now);
}
/** Gabarit v2 pour toute page ville, témoins compris à partir du 14/12/2026. */
function isCityV2Active(slug, now = /* @__PURE__ */ new Date()) {
	if (!slug) return false;
	if (CITY_V2_TEMOINS.has(slug)) return parisDay(now) >= CITY_V2_TEMOINS_UNTIL;
	return true;
}
/** Phrases d'un texte, découpées sur un point suivi d'une majuscule. */
function sentences(text) {
	return text.replace(/\s+/g, " ").trim().replace(/([.!?])\s+(?=[«A-ZÀ-ÖØ-Þ])/g, "$1\0").split("\0").filter(Boolean);
}
/**
* Contenu v2 d'une ville : données locales sourcées quand elles existent,
* sinon première phrase de l'intro en base, sinon une phrase commune.
*/
function resolveCityV2(slug, city, dbIntro) {
	const local = CITY_PILOT_V2[slug] ?? null;
	const intro = sentences(dbIntro ?? "");
	const fallback = `Sur Guardiens, vous publiez votre garde ${cityAt(city)} et les gardiens proches de chez vous postulent.`;
	const cityLine = local?.cityLine ?? intro[0] ?? fallback;
	const rest = local?.cityLine ? intro : intro.slice(1);
	const localFaq = local?.localFaq ?? (local?.walkAnswer ? [{
		q: `Où promener un chien ${cityAt(city)} ?`,
		a: local.walkAnswer
	}] : []);
	return {
		cityLine,
		introRest: rest.length ? rest.join(" ") : null,
		localFaq,
		guide: local?.guide ?? null
	};
}
/** Ouverture commune du gabarit v2 : « home sitting » dans la première phrase. */
function pilotIntro(city, v2) {
	const line = v2.cityLine ?? `Sur Guardiens, vous publiez votre garde ${cityAt(city)} et les gardiens proches de chez vous postulent.`;
	return `Le home sitting ${cityAt(city)}, c'est confier sa maison et ses animaux à un gardien qui s'installe chez vous pendant votre absence. Vos animaux gardent leurs habitudes, votre maison reste habitée. ${line}`;
}
/** FAQ du gabarit v2 : une seule liste, visible et JSON-LD. */
function pilotFaq(city, v2) {
	const local = v2.localFaq && v2.localFaq.length ? v2.localFaq : v2.walkAnswer ? [{
		q: `Où promener un chien ${cityAt(city)} ?`,
		a: v2.walkAnswer
	}] : [{
		q: `Comment trouver un gardien ${cityAt(city)} ?`,
		a: "Publiez votre garde : l'annonce part par email aux gardiens proches de chez vous. Lisez leurs profils et leurs avis, puis échangez par la messagerie avant de choisir."
	}];
	return [
		{
			q: `Faut-il rencontrer le gardien avant la garde ${cityAt(city)} ?`,
			a: "La rencontre est facultative. Vous échangez par la messagerie et vous vous voyez avant le départ si vous le souhaitez, chez vous ou en visio."
		},
		{
			q: `Combien coûte Guardiens ${cityAt(city)} ?`,
			a: "Guardiens est gratuit. Les frais liés à la garde, nourriture des animaux ou soins par exemple, se règlent entre vous sur justificatifs."
		},
		...local,
		{
			q: "Que prévoir si un imprévu survient pendant la garde ?",
			a: "Le réseau des gardiens d'urgence ouvrira bientôt. D'ici là, convenez avec votre gardien d'une personne relais, un proche par exemple, et notez le vétérinaire habituel dans le guide de la maison."
		},
		{
			q: "Mon animal suit un traitement, comment faire ?",
			a: "Indiquez le traitement dans l'annonce, avec les horaires et le contact de votre vétérinaire. Les gardiens qui postulent savent ainsi à quoi s'engager, et vous en parlez ensemble avant de confirmer."
		}
	];
}
/**
* Sections du corps éditorial que le gabarit v2 porte déjà (étapes, prix,
* FAQ, compteur de gardiens, imprévus, histoire des fondateurs) : retirées
* à l'affichage pour garder une seule FAQ et un seul mode d'emploi. Le
* texte en base reste intact.
*/
var V2_REDUNDANT_SECTION = /^(comment (fonctionne|ça se passe|se déroule)|le déroul|ce qui se passe concrètement|questions fréquentes|combien (ça coûte|de gardiens)|tarifs guardiens|budget et frais|notre histoire|le décompte|pour aller plus loin|en cas d'imprévu|qui sont les gardiens|propriétaires (à|dans|de))/i;
function trimCityEditorial(markdown) {
	if (!markdown) return null;
	const out = markdown.split(/^(?=## )/m).filter((part) => {
		const m = part.match(/^## (.+)$/m);
		if (!m || !part.startsWith("## ")) return true;
		return !V2_REDUNDANT_SECTION.test(m[1].trim());
	}).join("").trim();
	return out.length ? out : null;
}
/**
* Ligne de preuve de l'écran 1. Jamais de zéro affiché, accords au
* singulier. residents = gardiens qui habitent la ville, nearby = gardiens
* qui interviennent dans le secteur.
*/
function pilotProofLine(city, residents, nearby) {
	const r = Math.max(0, Math.floor(residents || 0));
	const n = Math.max(0, Math.floor(nearby || 0));
	const total = r + n;
	if (total === 0) return null;
	const g = (k) => `${k} gardien${k > 1 ? "s" : ""}`;
	if (n === 0) return `${g(r)} ${cityAt(city)}`;
	if (r === 0) return `${g(n)} à proximité ${cityOf(city)}`;
	return `${g(total)} à proximité ${cityOf(city)}, dont ${r} en ville`;
}
var COMMERCIAL_TIP = "Établissement référencé dans OpenStreetMap. Appelez avant de vous déplacer : horaires et accueil non garantis.";
/** Commerces et cliniques : rien n'est affirmé au-delà du nom et de l'adresse. */
var COMMERCIAL_CATEGORIES = /* @__PURE__ */ new Set([
	"vet",
	"pet_shop",
	"dog_friendly_cafe",
	"dog_friendly_restaurant"
]);
var COMMERCIAL_DESCRIPTION = {
	vet: "Cabinet vétérinaire référencé dans OpenStreetMap, adresse indicative.",
	pet_shop: "Animalerie référencée dans OpenStreetMap, adresse indicative.",
	dog_friendly_cafe: "Établissement référencé dans OpenStreetMap, accueil des chiens non vérifié.",
	dog_friendly_restaurant: "Établissement référencé dans OpenStreetMap, accueil des chiens non vérifié."
};
var C = { tips: COMMERCIAL_TIP };
var GUIDE_OVERRIDES = {
	lyon: {
		metaTitle: "Que faire à Lyon avec son chien : parcs, aires canines, règles",
		metaDescription: "Laisse, aires canines de la Tête d'Or et de Blandan, berges du Rhône : les règles pour sortir avec un chien à Lyon, avec leurs sources.",
		h1: "Que faire à Lyon avec son chien : parcs, aires canines et règles",
		intro: "En ville, la laisse est la règle. Lyon compte des aires canines aménagées, notamment au parc de la Tête d'Or (près du vélodrome), au parc Blandan (derrière les terrains de sport) et près du Clos Layat dans le 8e, et de nombreux parcs acceptent les chiens tenus en laisse. Les panneaux à l'entrée de chaque parc font foi.",
		idealFor: "Utile pour un gardien qui découvre Lyon ou un propriétaire qui prépare les consignes de sortie de son chien.",
		leashRule: "Oui. Les chiens doivent être tenus en laisse en ville, y compris sur les berges du Rhône ; des aires canines et des espaces canins de liberté sur les quais hauts permettent de les lâcher.",
		leashRuleSource: "ONLYLYON Tourisme",
		sources: [
			{
				label: "Lyon avec un chien, ONLYLYON Tourisme",
				url: "https://www.visiterlyon.com/lyon-pratique/bons-plans/lyon-avec-un-chien"
			},
			{
				label: "Les berges du Rhône, ONLYLYON Tourisme",
				url: "https://www.visiterlyon.com/sortir/parcs-jardins-et-lieux-de-balade/les-berges-du-rhone"
			},
			{
				label: "Le parc de la Tête d'Or, Ville de Lyon",
				url: "https://www.lyon.fr/sortir-et-decouvrir/profiter-de-la-nature-en-ville/le-parc-de-la-tete-dor"
			}
		],
		keyPoints: [
			"Aires canines : parc de la Tête d'Or, parc Blandan, Clos Layat (8e) ; d'autres parcs disposent de leur propre aire.",
			"Autour de Lyon : le parc de la Feyssine (Villeurbanne) et le Grand Parc de Miribel-Jonage accueillent les chiens tenus en laisse.",
			"Transports en commun : petit chien dans un panier ; pour un grand chien, vérifiez les conditions de transport auprès du réseau TCL avant le trajet.",
			"Ramassage des déjections : sacs à prévoir, distributeurs non garantis partout."
		],
		places: {
			"0a3581bd-8dc1-4f4b-b101-efec619346e4": {
				description: "Grand parc municipal. Une aire canine se trouve près du vélodrome ; ailleurs, chien en laisse et zones interdites signalées sur place.",
				tips: "Repérez l'aire canine avant la première sortie avec le chien.",
				dogs_welcome: true,
				leash_required: true
			},
			"d1985e2e-3fc2-4eb0-b6f6-a77a7911c01b": {
				description: "Promenade aménagée qui relie le parc de la Tête d'Or au parc de Gerland, réservée aux modes doux. Chien en laisse, espaces canins de liberté sur les quais hauts.",
				tips: "Très fréquentée par les vélos et les trottinettes : laisse courte aux heures d'affluence.",
				dogs_welcome: true,
				leash_required: true
			},
			"a0f5b3d5-1659-4d6c-b0c9-34718cb76d6b": { tips: COMMERCIAL_TIP },
			"c260a477-62b9-4cfb-8aff-676dfca72159": { tips: COMMERCIAL_TIP },
			"de087479-3081-4b74-96a7-92c65eaf8494": { tips: COMMERCIAL_TIP },
			"4436695e-202d-49a9-8233-86dc00dbab04": { tips: COMMERCIAL_TIP },
			"dfb21090-06df-42ea-b610-0363a6533752": { tips: COMMERCIAL_TIP },
			"5eb9907a-2282-491b-a68d-8d06d50e6570": { tips: COMMERCIAL_TIP }
		}
	},
	annecy: {
		metaTitle: "Où promener son chien à Annecy : lac, parcs, règles",
		metaDescription: "Laisse, plages du lac interdites aux chiens, sites sans laisse hors période du 15 avril au 30 juin, parcs fermés aux animaux : les règles à Annecy, sourcées.",
		h1: "Où promener son chien à Annecy : lac, parcs et règles locales",
		intro: "À Annecy, l'Office de tourisme demande de tenir les chiens en laisse en ville comme en balade, et les plages autour du lac n'acceptent pas les chiens. Un arrêté municipal autorise la promenade sans laisse sur quatre sites précis, sauf du 15 avril au 30 juin. Certains parcs, comme le parc du Haras, sont interdits aux animaux.",
		idealFor: "Utile pour un gardien qui découvre Annecy ou un propriétaire qui prépare les consignes de sortie de son chien.",
		leashRule: "Oui en règle générale. Quatre sites listés par l'arrêté municipal CN-2025-281 admettent les chiens sans laisse, à portée de voix, sauf du 15 avril au 30 juin où la laisse est obligatoire en tout lieu.",
		leashRuleSource: "Ville d'Annecy, arrêté CN-2025-281",
		sources: [
			{
				label: "Que faire au lac d'Annecy avec un chien, Lac Annecy Tourisme",
				url: "https://www.lac-annecy.com/idees-de-sejour/que-faire-au-lac-d-annecy-avec-un-chien/"
			},
			{
				label: "Arrêté CN-2025-281 sur les espaces naturels, Ville d'Annecy",
				url: "https://www.annecy.fr/fileadmin/mediatheque_annecy/Actes_administratifs/Arretes-municipaux/2025/2025_juillet/CN_2025_281.pdf"
			},
			{
				label: "Règlement du parc du Haras CN-2026-564, Ville d'Annecy",
				url: "https://www.annecy.fr/api/fileadmin/mediatheque_annecy/Ma_ville/Grands_projets/CN_2026_564.pdf"
			}
		],
		keyPoints: [
			"Sites sans laisse (hors 15 avril au 30 juin) : une portion du parcours gymnique des Glaisins, la prairie à côté du parking de Sainte-Catherine, une portion de la promenade du Thiou, une portion de la prairie Fier Erbe.",
			"Sur ces sites, le chien reste à moins de 100 mètres, à portée de regard et de voix, et revient à l'appel.",
			"Plages du lac : chiens non admis.",
			"Parc du Haras : animaux interdits, même en laisse, sauf chiens guides.",
			"Ramassage des déjections obligatoire dans les espaces naturels."
		],
		places: {
			"7a25ad21-3133-4847-a5ec-bd144836ed32": {
				description: "Balade citadine le long du Thiou. Une portion figure parmi les sites où les chiens peuvent être promenés sans laisse.",
				tips: "Sans laisse seulement sur la portion signalée et hors période du 15 avril au 30 juin.",
				dogs_welcome: true,
				leash_required: null
			},
			"c20e304a-f01b-4b0e-93bc-0db9bfde975a": {
				description: "Massif cité par l'Office de tourisme comme idée de balade avec un chien. Les règles de laisse dépendent des communes et des espaces traversés : aucune autorisation générale sans laisse.",
				tips: "Suivez l'affichage sur place et gardez le chien près de vous, loin des troupeaux et de la faune.",
				leash_required: null
			},
			"8b27289a-b792-43f5-a49e-c152985b9c1d": { tips: COMMERCIAL_TIP },
			"7594bb90-bc3d-418e-903b-d268f27caae9": { tips: COMMERCIAL_TIP },
			"623425b5-9848-4739-83fb-d61d59c52244": { tips: COMMERCIAL_TIP },
			"8ad7e157-1cc2-432a-bdce-9a61b074a221": { tips: COMMERCIAL_TIP },
			"d56e8e12-dd77-4b94-aa8f-54f205259b61": { tips: COMMERCIAL_TIP },
			"9ca58d24-0748-450d-a1f0-7def16121898": { tips: COMMERCIAL_TIP }
		}
	},
	rennes: {
		metaTitle: "Où promener son chien à Rennes : parcs, espaces canins",
		metaDescription: "Laisse dans les parcs, trois types d'espaces canins, espace partagé des Prairies Saint-Martin : les règles pour sortir avec un chien à Rennes, sourcées.",
		h1: "Où promener son chien à Rennes : parcs, espaces canins et règles",
		intro: "À Rennes, les chiens sont admis dans tous les parcs et jardins de la Ville, tenus en laisse. Ils peuvent être lâchés dans les espaces canins, dont la carte est publiée par Rennes Métropole. Les lieux ci-dessous sont des repères, pas une liste complète : l'affichage à l'entrée fait foi.",
		idealFor: "Utile pour un gardien qui découvre Rennes ou un propriétaire qui prépare les consignes de sortie de son chien.",
		leashRule: "Oui dans les parcs et jardins, sauf dans les espaces canins où la laisse n'est pas obligatoire.",
		leashRuleSource: "Ville et Rennes Métropole",
		sources: [{
			label: "Animaux en ville : tout ce qu'il faut savoir, Rennes Métropole",
			url: "https://environnement-sante.metropole.rennes.fr/animaux-en-ville-tout-ce-qu-il-faut-savoir/"
		}],
		keyPoints: [
			"Espaces canins : petits espaces surtout pour les besoins et les petits chiens, laisse non obligatoire.",
			"Espaces canins libres : grands espaces clos pour que le chien se dépense, laisse non obligatoire.",
			"Espace canin partagé : un seul pour l'instant, aux Prairies Saint-Martin, clôturé et ouvert aux autres usagers.",
			"Déjections ramassées partout ; la personne qui promène le chien en reste responsable."
		],
		places: {
			"6d89b356-78cc-4144-adbc-ac708665b4e0": {
				description: "Grand parc de la Ville au nord-est. Chiens admis en laisse, comme dans tous les parcs rennais, sauf dans les espaces canins signalés.",
				tips: "Repérez sur la carte de Rennes Métropole l'espace canin le plus proche.",
				dogs_welcome: true,
				leash_required: true
			},
			"691b44a3-694f-4a2a-b10b-f6385cf4f5dc": {
				description: "Parc de la Ville. Chiens admis en laisse, comme dans tous les parcs rennais.",
				tips: "L'affichage à l'entrée fait foi.",
				dogs_welcome: true,
				leash_required: true
			},
			"374e7050-f0f5-4771-a557-8c3d84e1d2ab": {
				description: "Parc de la Ville au sud-ouest. Chiens admis en laisse, comme dans tous les parcs rennais.",
				tips: "L'affichage à l'entrée fait foi.",
				dogs_welcome: true,
				leash_required: true
			},
			"e46c8dbd-bf30-4dd0-825f-6cfd3546f832": {
				description: "Parc de la Ville. Chiens admis en laisse, comme dans tous les parcs rennais.",
				tips: "L'affichage à l'entrée fait foi.",
				dogs_welcome: true,
				leash_required: true
			},
			"6440a244-a5be-4c05-9971-d35c40e79de6": {
				description: "Seul espace canin partagé de Rennes à ce jour : clôturé, mais ouvert aux autres usagers. Ailleurs dans le parc, laisse obligatoire.",
				tips: "Gardez le rappel sous contrôle : l'espace est partagé.",
				dogs_welcome: true,
				leash_required: null
			},
			"1edbd60b-b853-4d59-b6c9-49715a46d6c3": C,
			"80e8bbb1-f5cf-4abd-bcb3-fd5107a66a41": C,
			"5ed380cb-5938-450d-b4cc-d8a5e564d9c0": C,
			"b0fcbf8b-9aa2-4d4c-8f0e-8f7d657149a6": C,
			"eb46d472-8172-4a93-ae34-ffe4786caaa4": C,
			"1a84ee16-c73f-4fb8-a327-6360a42d8ed7": C,
			"2442f93d-eec8-4ce4-9ba7-da6a38858d5c": C
		}
	},
	"clermont-ferrand": {
		metaTitle: "Où promener son chien à Clermont-Ferrand : volcans, laisse",
		metaDescription: "Chaîne des Puys en laisse, secteurs interdits, tour du lac d'Aydat, parcs en ville à vérifier sur place : les repères pour sortir avec un chien autour de Clermont.",
		h1: "Où promener son chien à Clermont-Ferrand : volcans, lacs et règles",
		intro: "Nous n'avons pas trouvé de règle officielle récente, parc par parc, pour les jardins de Clermont-Ferrand : en ville, l'affichage à l'entrée fait foi et nous ne présentons aucun parc comme ouvert aux chiens. Autour de la ville, l'Office de tourisme donne des règles claires pour la Chaîne des Puys et le lac d'Aydat.",
		idealFor: "Utile pour un gardien qui découvre Clermont-Ferrand ou un propriétaire qui prépare les consignes de sortie de son chien.",
		leashRule: "Oui sur tout le périmètre Chaîne des Puys et faille de Limagne, avec des secteurs interdits même en laisse. En ville, suivez l'affichage de chaque parc.",
		leashRuleSource: "Clermont Auvergne Tourisme",
		sources: [{
			label: "Volcans d'Auvergne, Clermont Auvergne Tourisme",
			url: "https://www.clermontauvergnetourisme.com/volcan-auvergne/"
		}, {
			label: "Lac d'Aydat, Clermont Auvergne Tourisme",
			url: "https://www.clermontauvergnetourisme.com/lac-aydat/"
		}],
		keyPoints: [
			"Chaîne des Puys et faille de Limagne : chien tenu en laisse sur l'ensemble du périmètre.",
			"Certains secteurs, comme le puy de Combegrasse, sont interdits aux chiens même en laisse.",
			"Lac d'Aydat : animaux interdits sur la plage et ses abords, tour du lac possible avec un chien en laisse.",
			"Parcs de Clermont-Ferrand : règles à lire à l'entrée de chaque parc."
		],
		places: {
			"29f7ed5a-ab47-4651-af58-b188b6e37db5": {
				description: "Hors de la ville. Sur le périmètre Chaîne des Puys et faille de Limagne, le chien est tenu en laisse ; certains secteurs, comme le puy de Combegrasse, lui sont interdits.",
				tips: "Vérifiez l'affichage au départ de chaque sentier.",
				dogs_welcome: true,
				leash_required: true
			},
			"0b143663-61fd-43b2-8524-c68f3376851d": C,
			"e04b3a80-c3de-4771-a67d-c51b6f5dcc2d": C,
			"05cb6b30-af60-4778-b51c-e7c1c88f904a": C,
			"f36c1d2f-ee58-41e9-9c81-42cca3794b7a": C,
			"4c5fc130-fbc9-4211-97b2-ce514242a5f5": C,
			"c4a82b3e-4336-4f98-8b51-9dc9cd185a66": C,
			"e3867a03-aabb-4010-9e26-f44fddb29e11": C
		}
	},
	nice: {
		metaTitle: "Où promener son chien à Nice : parcs à chiens, plages, règles",
		metaDescription: "14 parcs à chiens où le lâcher, 2 plages ouvertes toute l'année, laisse dans les parcs, tram et bus : les règles pour sortir avec un chien à Nice, sourcées.",
		h1: "Où promener son chien à Nice : parcs à chiens, plages et règles",
		intro: "À Nice, le chien se promène en laisse sur la voie publique et dans les parcs et jardins de la Ville, hors jardins d'enfants et parcs spéciaux. Il court librement dans les 14 aires d'ébats municipales, comme le jardin Joseph Pisano au Mont-Boron. Deux plages l'accueillent toute l'année : La Lanterne et Lenval, sur la Promenade des Anglais.",
		idealFor: "Utile pour un gardien qui découvre Nice ou un propriétaire qui prépare les consignes de sortie de son chien.",
		leashRule: "Oui sur la voie publique en zone urbaine et dans les parcs et jardins de la Ville. Le chien peut être lâché dans les aires d'ébats et les canisites municipaux.",
		leashRuleSource: "Ville de Nice",
		sources: [{
			label: "Avoir un chien en ville, Ville de Nice",
			url: "https://www.nice.fr/avoir-un-chien-en-ville/"
		}, {
			label: "Parcs et promenades pet friendly, Office de tourisme Nice Côte d'Azur",
			url: "https://www.explorenicecotedazur.com/sejourner/votre-sejour-pet-friendly/parcs-et-promenades-pet-friendly/"
		}],
		keyPoints: [
			"Aires d'ébats ouvertes jour et nuit : jardin Paul Scoffier, batterie du Cimetière russe, avenue de la Pastorelle, jardin Joseph Kessel, Saint-Lambert, jardin Joseph Pisano, Cessole (123 boulevard de Cessole).",
			"Sept autres aires, dont le parc Carol de Roumanie, le parc du Ray et la villa Ratti, ouvrent de 8 h 30 à 18 h d'octobre à mars, et jusqu'à 20 h d'avril à septembre.",
			"Plages ouvertes aux chiens toute l'année : La Lanterne (400 Promenade des Anglais, derrière le port de Carras) et Lenval (n° 137 à 147 de la Promenade).",
			"Dans les parcs, y compris le monastère de Cimiez, la villa Masséna, le jardin botanique et le parc Phoenix, chien en laisse ; pelouses, massifs, bassins et aires de jeux lui sont fermés.",
			"Tram : tous les chiens voyagent gratuitement, en laisse et muselés. Bus : petits chiens seulement, gratuitement, dans un panier ou un sac de transport.",
			"Déjections ramassées sur tout le domaine public ; sacs gratuits aux distributeurs, notamment à l'entrée des aires d'ébats."
		],
		places: {
			"39635954-fa97-4ac9-b457-55741b6637b8": {
				description: "Aire d'ébats municipale de 191 m², 236 boulevard du Mont-Boron, ouverte 7 jours sur 7 et 24 heures sur 24.",
				tips: "Le chien court librement dans l'enclos ; sacs disponibles au distributeur de l'entrée.",
				dogs_welcome: true,
				leash_required: false
			},
			"2493ef31-aec6-4a4f-96e8-739ff5c5c559": {
				description: "Jardin de la Ville. Chiens admis en laisse, comme dans tous les parcs et jardins municipaux, en dehors des pelouses, massifs et aires de jeux.",
				tips: "L'affichage à l'entrée fait foi.",
				dogs_welcome: true,
				leash_required: true
			},
			"52531027-4f8c-40c7-bc8d-cfe8ab412bc4": {
				description: "Square de la Ville. Chiens admis en laisse, comme dans tous les parcs et jardins municipaux, en dehors des pelouses, massifs et aires de jeux.",
				tips: "L'affichage à l'entrée fait foi.",
				dogs_welcome: true,
				leash_required: true
			},
			"7190da65-5b10-4d62-9700-3db4e0ea5705": {
				description: "Jardin de la Ville, 40 boulevard de Cessole. Chiens admis en laisse ; l'aire d'ébats de Cessole se trouve plus haut, au 123 du boulevard.",
				tips: "Pour une course sans laisse, rejoignez l'aire d'ébats du 123 boulevard de Cessole.",
				dogs_welcome: true,
				leash_required: true
			},
			"d4d80aa8-49b4-4fde-8970-1b0f3582af10": {
				description: "Square de la Ville. Chiens admis en laisse, comme dans tous les parcs et jardins municipaux, en dehors des pelouses, massifs et aires de jeux.",
				tips: "L'affichage à l'entrée fait foi.",
				dogs_welcome: true,
				leash_required: true
			},
			"164c2c9c-b703-49b6-b947-b866d5016479": C,
			"73b1a011-3c99-44e5-b2d4-a31b2b885b43": C,
			"af1de9fa-612f-4263-b65a-5bc5883a5fbf": C,
			"5f0130ab-83df-4246-be7a-b38f266d3bfb": C,
			"a502a05d-7222-480c-9abd-cff935b9de95": C,
			"badc052c-2c78-4552-b566-842f171c08a3": C
		}
	},
	toulon: {
		metaTitle: "Où promener son chien à Toulon : parcs à chiens, plage, règles",
		metaDescription: "Laisse sur toute la commune, 30 canisites dont 15 caniparcs, caniplage de Pipady, sentier des douaniers l'hiver : les règles à Toulon, sourcées.",
		h1: "Où promener son chien à Toulon : parcs à chiens, plage et règles",
		intro: "À Toulon, la laisse est obligatoire sur toute la commune. Le chien court ou se baigne librement dans les 30 canisites de la Ville, dont 15 caniparcs clos, comme le parc des Lices et son parcours canin. Depuis juillet 2026, la caniplage de Pipady, à droite de la Tour Royale, réserve 2 000 m² de bord de mer aux chiens.",
		idealFor: "Utile pour un gardien qui découvre Toulon ou un propriétaire qui prépare les consignes de sortie de son chien.",
		leashRule: "Oui sur l'ensemble de la commune. Dans les canisites et caniparcs, le chien peut courir ou se baigner sans laisse.",
		leashRuleSource: "Ville de Toulon",
		sources: [{
			label: "Toulon, ville amie des chiens : lieux dédiés aux chiens, Ville de Toulon",
			url: "https://toulon.fr/sites/default/files/2025-11/Lieux%20d%C3%A9di%C3%A9s%20aux%20chiens.pdf"
		}, {
			label: "Inauguration de la caniplage de Pipady, communiqué du 30 juillet 2026, Ville de Toulon",
			url: "https://toulon.fr/sites/default/files/2026-07/Communiqu%C3%A9-Presse-Inauguration-Caniplage-28072026.pdf"
		}],
		keyPoints: [
			"Espaces canins listés par la Ville : parc des Lices (zone d'agility), jardin Alexandre-Ier, square Kennedy, parc des Cèdres, parc de la Florane, jardin de Claret, parc des plages du Mourillon, entre autres.",
			"Caniplage de Pipady : 2 000 m² clos sur un bras de mer à droite de la Tour Royale, signalés depuis la plage surveillée.",
			"Sentier des douaniers et chemin de la Mitre : chiens admis en laisse du 1er octobre au 30 avril.",
			"Massif du Faron : chiens admis, téléphérique gratuit pour eux.",
			"Bus et bateaux Mistral : petits chiens gratuits en panier ; grands chiens en laisse, muselés, avec un titre payant ; chiens de 1re catégorie interdits.",
			"Déjections ramassées partout, caniparcs compris : 340 distributeurs de sacs, contravention de 135 € en cas d'oubli."
		],
		places: {
			"b84c94c8-a4fb-423f-ab4a-e4194a7264ac": C,
			"47df9d3f-3f51-4d59-90db-6adee6f79742": C,
			"a1b7b950-b0af-478b-8a0b-05415cb1466e": C
		}
	},
	rouen: {
		metaTitle: "Où promener son chien à Rouen : parcs à chiens, jardins, règles",
		metaDescription: "Laisse dans les parcs, caniparcs de l'île Lacroix, de Verrazane et de Saint-Ouen, Jardin des Plantes fermé aux chiens : les règles à Rouen, sourcées.",
		h1: "Où promener son chien à Rouen : parcs à chiens, jardins et règles",
		intro: "À Rouen, les chiens entrent en laisse dans les parcs et jardins de la Ville, sauf six sites protégés, dont le Jardin des Plantes et le parc Grammont. Pour courir librement, la Ville a ouvert des caniparcs en accès libre et gratuit : île Lacroix, jardin Jean-de-Verrazane au pied de l'avenue Pasteur, et en centre-ville au pied de l'abbatiale Saint-Ouen.",
		idealFor: "Utile pour un gardien qui découvre Rouen ou un propriétaire qui prépare les consignes de sortie de son chien.",
		leashRule: "Oui dans les parcs et jardins de la Ville. Dans les caniparcs, le chien court sans laisse.",
		leashRuleSource: "Ville de Rouen",
		sources: [
			{
				label: "Cinq parcs canins vont être aménagés dans la ville, communiqué du 9 avril 2024, Ville de Rouen",
				url: "https://rouen.fr/sites/default/files/communique/cinq_parcs_canins_vont_etre_amenages_dans_la_ville.pdf"
			},
			{
				label: "Rouen Magazine, hors-série bilan 2025, Ville de Rouen",
				url: "https://rouen.fr/sites/default/files/legacy/rm-hs-bilan-2025-web1.pdf"
			},
			{
				label: "Livret Les animaux en ville, Ville de Rouen",
				url: "https://rouen.fr/sites/default/files/2026-05/livret-animaux-ville_web1.pdf"
			}
		],
		keyPoints: [
			"Caniparcs en accès libre : île Lacroix (avenue Jacques-Chastellain), jardin Jean-de-Verrazane (au pied de l'avenue Pasteur), centre-ville au pied de l'abbatiale Saint-Ouen.",
			"Jardin des Plantes et parc Grammont : chiens exclus, ces deux jardins portant le label écojardin. La Ville compte six sites protégés fermés aux chiens.",
			"Parcs et espaces verts : chien tenu en laisse, pour la sécurité de tous les promeneurs.",
			"Déjections à ramasser partout et tout le temps : contravention de 68 € au minimum ; distributeurs de sacs sur le domaine public.",
			"Transports en commun : conditions d'accès des chiens à vérifier auprès du réseau Astuce avant le trajet."
		],
		places: {
			"bbac7784-1e95-4885-b4fc-5434298deefe": C,
			"32972de6-49d8-4b55-9f1d-f1f00780e248": C,
			"10b59313-3f55-4b8a-8fc3-81c043e7cfb0": C,
			"1e4ea60f-dda9-4d5d-a7e0-6ac8b7c07d70": C,
			"354c8c3b-5c58-43fe-9d0c-055e2c7db55e": C,
			"f95c6a50-0863-47d2-a08c-78b3c7f1a362": C
		}
	},
	"saint-etienne": {
		metaTitle: "Où promener son chien à Saint-Étienne : laisse, bus, tram",
		metaDescription: "Laisse contrôlée par la police municipale, 215 distributeurs de sacs, chiens dans les bus et trams STAS : les règles à Saint-Étienne, sourcées.",
		h1: "Où promener son chien à Saint-Étienne : laisse, parcs et transports",
		intro: "À Saint-Étienne, la police municipale verbalise les chiens non tenus en laisse et les déjections laissées sur le trottoir ; 215 distributeurs de sacs canins équipent la ville. La Ville ne publie pas de règle parc par parc : à l'entrée de chaque parc, l'affichage fait foi. Dans les bus et trams STAS, le chien voyage muselé et tenu en laisse.",
		idealFor: "Utile pour un gardien qui découvre Saint-Étienne ou un propriétaire qui prépare les consignes de sortie de son chien.",
		leashRule: "Oui sur la voie publique : la police municipale verbalise les chiens non tenus en laisse. Dans les parcs, suivez l'affichage à l'entrée.",
		leashRuleSource: "Ville de Saint-Étienne, Guide du civisme",
		sources: [{
			label: "Guide du civisme, Ville de Saint-Étienne (2019)",
			url: "https://www.saint-etienne.fr/sites/default/files/media/downloads/guide_web.pdf"
		}, {
			label: "Règles de transport : animaux dans le bus et le tram, réseau STAS",
			url: "https://www.reseau-stas.fr/en/questions/12?pageId=165"
		}],
		keyPoints: [
			"Laisse : la police municipale verbalise les chiens non tenus en laisse sur la voie publique.",
			"Déjections laissées dans la rue ou sur le trottoir : jusqu'à 180 € d'amende ; 215 distributeurs de sacs canins dans la ville.",
			"Bus et tram STAS : chien muselé et tenu en laisse par un adulte, jamais sur un siège ; petits animaux en panier fermé ; titre de transport pour l'animal, sauf en panier ou chien guide.",
			"STAS : chiens de 1re catégorie interdits, et l'accès reste à l'appréciation du personnel.",
			"Parcs et bois de la ville : règles à lire sur l'affichage à l'entrée de chaque site."
		],
		places: {
			"cb316418-0f3c-4f19-b8dc-e89b8b92163d": C,
			"3030a4ee-f0f4-45e9-9cfb-dd42b9e3f5c4": C,
			"13edf654-3498-49a8-afeb-f924a76b845c": C,
			"0659a1f8-0402-443c-8a33-c1ee61d146ff": C,
			"926f877c-7c5c-4ba8-bb97-df6ce9e7cb22": C,
			"68827904-980d-4c54-a5e2-efac5dbdb19a": C
		}
	},
	villeurbanne: {
		metaTitle: "Où promener son chien à Villeurbanne : Feyssine, TCL, règles",
		metaDescription: "Parc de la Feyssine en laisse, parcs canins de Parilly tout proches, chiens dans le métro et le tram TCL : les règles à Villeurbanne, sourcées.",
		h1: "Où promener son chien à Villeurbanne : Feyssine, Parilly et règles",
		intro: "À Villeurbanne, le parc de la Feyssine, entre le campus de la Doua et le Rhône, accueille les chiens tenus en laisse. La Ville ne publie pas de règle parc par parc : ailleurs, l'affichage à l'entrée fait foi. Tout près, le parc de Parilly offre deux parcs canins. Sur le réseau TCL, les petits chiens voyagent en panier, les grands avec une attestation, en laisse et muselés.",
		idealFor: "Utile pour un gardien qui découvre Villeurbanne ou un propriétaire qui prépare les consignes de sortie de son chien.",
		leashRule: "Oui au parc de la Feyssine et au parc de Parilly, hors parcs canins. Pour les autres parcs de Villeurbanne, suivez l'affichage à l'entrée.",
		leashRuleSource: "ONLYLYON Tourisme et Métropole de Lyon",
		sources: [
			{
				label: "Lyon with a dog, ONLYLYON Tourisme",
				url: "https://en.visiterlyon.com/practical-lyon/good-tips/lyon-with-a-dog"
			},
			{
				label: "Les chiens au parc de Parilly, Métropole de Lyon",
				url: "https://www.grandlyon.com/fileadmin/user_upload/media/pdf/environnement/parcs/20230502_parcparilly_chien.pdf"
			},
			{
				label: "Règlement des transports, réseau TCL (novembre 2025)",
				url: "https://www.tcl.fr/sites/default/files/2025-11/REGLEMENT_TCL_v251107.pdf"
			}
		],
		keyPoints: [
			"Parc de la Feyssine : chiens admis en laisse, entre le campus de la Doua et les rives du Rhône.",
			"Parc de Parilly (Bron et Vénissieux) : tout le parc accueille les chiens en laisse, avec deux parcs canins, avenue Charles-de-Gaulle côté Vénissieux et au parc Alpestre côté Bron.",
			"À Parilly, aires de jeux et plaine des sports sont réservées aux promeneurs sans chien ; déjections à ramasser.",
			"Réseau TCL : chien de moins de 6 kg dans un panier, un sac ou une cage fermés ; au-delà, attestation valant titre de transport, laisse et muselière obligatoires ; chiens classés dangereux exclus.",
			"Parcs et squares de Villeurbanne : règles à lire sur l'affichage à l'entrée."
		],
		places: {
			"c26fd358-0d30-4d68-8382-900061d7cc65": C,
			"a693abb2-c8bf-4be6-a613-9369e71b74b1": C,
			"0e1c1141-d6bd-4aff-b9b5-c9354d12ada1": C,
			"4dc0f51b-ddf2-4b9d-8de9-29f16151057b": C,
			"e99a0cf8-c0c4-45e8-b041-28573956c7bc": C
		}
	},
	pau: {
		metaTitle: "Où promener son chien à Pau : laisse, lacs et balades",
		metaDescription: "Laisse en ville et dans les parcs, stade d'eaux-vives, lacs de Laroin et des Carolins, bus Idelis : les règles pour sortir avec un chien à Pau, sourcées.",
		h1: "Où promener son chien à Pau : laisse, lacs et règles locales",
		intro: "À Pau, l'Office de tourisme demande de tenir le chien en laisse en ville et dans les parcs. Pour le détacher, il cite le stade d'eaux-vives, en restant attentif aux vélos, puis le lac de Laroin, le lac des Carolins, la forêt de Bastard et un petit bois près de la plaine des sports de Lons. L'affichage sur place fait foi.",
		idealFor: "Utile pour un gardien qui découvre Pau ou un propriétaire qui prépare les consignes de sortie de son chien.",
		leashRule: "Oui, en ville et dans les parcs de Pau. L'Office de tourisme cite le stade d'eaux-vives et quatre espaces naturels autour de Pau où le chien peut courir librement, sous la surveillance de son maître.",
		leashRuleSource: "Pau Pyrénées Tourisme",
		sources: [{
			label: "À Pau avec son chien, Pau Pyrénées Tourisme",
			url: "https://www.tourismepau.com/a-voir-a-faire/pau-selon-mes-envies/a-pau-avec-son-chien/"
		}, {
			label: "Règlement public d'usage Idelis et Libertis, article 8.1 Animaux, Pau Béarn Pyrénées Mobilités",
			url: "https://www.idelis.fr/fileadmin/Fichiers_client/RPU/RPU2019_definitif_approuve_2023_janvier_2025_IDELISMEGUIDE.pdf"
		}],
		keyPoints: [
			"Laisse obligatoire en ville et dans les parcs de Pau, selon l'Office de tourisme.",
			"Pour détacher le chien : le stade d'eaux-vives (voie verte cyclable juste à côté), le lac de Laroin, le lac des Carolins, la forêt de Bastard et le petit bois près de la plaine des sports de Lons.",
			"Bus Idelis : animaux interdits, sauf chiens guides ou d'assistance et petits animaux transportés gratuitement dans un panier, un sac ou une cage fermés.",
			"Funiculaire : chiens admis. Petit train : chien admis s'il tient sur les genoux. Halles de Pau : chiens interdits à l'intérieur.",
			"Gave de Pau : baignade trop dangereuse à cause des courants. Fontaines pour chiens près du funiculaire et au pied du kiosque du parc Beaumont."
		],
		places: {
			"0a1852c1-3648-4df2-af08-6878969034ee": {
				description: "Voie verte en ville, partagée avec les cyclistes. Chien tenu en laisse, comme partout en ville à Pau.",
				tips: "Laisse courte au passage des vélos.",
				leash_required: true
			},
			"1333812d-596f-4830-9627-a6e3b20d7423": {
				description: "Voie verte en ville, partagée avec les cyclistes. Chien tenu en laisse, comme partout en ville à Pau.",
				tips: "Laisse courte au passage des vélos.",
				leash_required: true
			},
			"0be9dd2a-d020-40b2-9627-824f781b0dd3": {
				description: "Sentier en ville, au nord-est du centre. Chien tenu en laisse, comme partout en ville à Pau.",
				tips: "L'affichage au départ du sentier fait foi.",
				leash_required: true
			},
			"0516c58c-9a61-4d36-a680-5050425e0f99": C,
			"3b52a21b-9298-412c-9802-d683dfbfc676": C,
			"2279834e-b13f-4594-99d3-bb6e8d9672e5": C,
			"a12161d2-0698-4c4b-9cb5-f4574d0e5493": C,
			"94be7b5f-e87f-4113-8eea-337b0a3d7bf9": C,
			"f7d38b67-70d5-4102-a838-c8066447f9a2": C,
			"be0dbc19-6492-4ecb-bb82-4b3fa459cd57": C,
			"e85ba277-1036-45d6-9e2c-5e61d91d3260": C,
			"94083268-8e91-4344-97b3-91fcddbfcc99": C,
			"6e58e4c9-6ea7-4bc5-9b5d-25ae27491876": C
		}
	},
	quimper: {
		metaTitle: "Où promener son chien à Quimper : laisse, coins à chiens",
		metaDescription: "Laisse obligatoire, canisites du centre-ville, sachets gratuits, ramassage : les règles pour promener un chien à Quimper, avec l'arrêté municipal cité.",
		h1: "Où promener son chien à Quimper : laisse, coins à chiens et règles",
		intro: "À Quimper, la laisse est obligatoire en ville : un arrêté municipal l'impose sur la voie publique et dans les lieux publics. Pour les besoins du chien, la Ville a installé des canisites, petits enclos sablés avec sachets gratuits, notamment au jardin du Théâtre, près de l'Office de tourisme et au square de l'Odet. Le ramassage des déjections reste obligatoire.",
		idealFor: "Utile pour un gardien qui découvre Quimper ou un propriétaire qui prépare les consignes de sortie de son chien.",
		leashRule: "Oui. Les chiens sont tenus en laisse sur la voie publique et dans les lieux publics de Quimper ; les chiens de 1re et 2e catégories portent en plus une muselière.",
		leashRuleSource: "Ville de Quimper, arrêté n° 6.24.386 DPTP",
		sources: [{
			label: "Chiens, chats, Ville de Quimper",
			url: "https://www.quimper.bzh/703-chiens-chats.htm"
		}, {
			label: "Arrêté n° 6.24.386 DPTP sur les animaux et l'espace public, Ville de Quimper",
			url: "https://www.quimper.bzh/cms_viewFile.php?idtf=55018&path=Arrete-chiens-laisse.pdf"
		}],
		keyPoints: [
			"Chien en laisse sur la voie publique et dans les lieux publics ; muselière en plus pour les chiens de 1re et 2e catégories.",
			"Canisites, enclos sablés de 15 à 20 m² nettoyés chaque jour : près de l'Office de tourisme, jardin du boulevard Dupleix, jardin du Théâtre, rue Vis près du parking de La Tour d'Auvergne, square de l'Odet (Cap Horn), rue Amiral Ronarc'h, près du théâtre de Cornouaille.",
			"Sachets biodégradables gratuits à l'entrée des canisites, et en libre-service place des Acadiens et place du Stivel.",
			"Ramassage immédiat des déjections, y compris dans les canisites.",
			"Un chien hors de portée de voix ou à plus de 100 mètres de son maître est en divagation : il peut être conduit en fourrière."
		],
		places: {
			"a725f7f1-d410-4535-b3e7-f74cb6bddb33": {
				description: "Jardin du centre-ville équipé d'un canisite de la Ville, enclos sablé réservé aux besoins des chiens. Laisse obligatoire, comme dans tous les lieux publics de Quimper.",
				tips: "Sachets gratuits à l'entrée du canisite.",
				dogs_welcome: true,
				leash_required: true
			},
			"654d432d-a19e-44ce-901b-3c57c09a32b3": {
				description: "Promenade sur le mont Frugy, au-dessus du centre-ville. Laisse obligatoire, comme dans tous les lieux publics de Quimper.",
				tips: "L'affichage à l'entrée fait foi.",
				leash_required: true
			},
			"24d9d0f0-1549-4c28-b2af-2c9d891c16ed": {
				description: "Promenade le long du Steïr. Laisse obligatoire, comme dans tous les lieux publics de Quimper.",
				tips: "L'affichage à l'entrée fait foi.",
				leash_required: true
			},
			"c09a188a-b4ad-49de-9c7f-cd95dc36de11": {
				description: "Voie verte partagée avec les cyclistes, au départ de Quimper. Laisse obligatoire sur la commune.",
				tips: "Laisse courte au passage des vélos.",
				leash_required: true
			},
			"b047d840-c267-46ff-8038-e7faf183b23f": C,
			"c7c074d1-35ed-463f-8de1-7d19c62994ef": C,
			"07c88394-c731-4c81-b0bf-07d80a3662cc": C,
			"ce08c4e0-5357-4f2d-8369-450e3fdb8d18": C,
			"424a55a6-66d2-4565-a160-cf57b00a7df2": C,
			"38fe76ad-5102-4eba-a036-d82c055de6ff": C,
			"6987cafb-d10d-48fe-aed1-3e4b7b8a3b4a": C
		}
	},
	valence: {
		metaTitle: "Où promener son chien à Valence : parcs, canaux, règles",
		metaDescription: "Parc Jouvet, balade des canaux de l'Épervière, caniparc de Bourg-lès-Valence, sacs gratuits : les repères pour promener un chien à Valence, sourcés.",
		h1: "Où promener son chien à Valence : parcs, canaux et règles",
		intro: "À Valence, la règle de laisse parc par parc n'est pas publiée par la Ville : l'affichage à l'entrée fait foi, et en ville le règlement sanitaire départemental prévoit en général la laisse. L'Office de tourisme indique que le parc Jouvet et la balade des canaux de l'Épervière accueillent les animaux. Le caniparc le plus proche se trouve à Bourg-lès-Valence, quai Maurice Barjon.",
		idealFor: "Utile pour un gardien qui découvre Valence ou un propriétaire qui prépare les consignes de sortie de son chien.",
		leashRule: "En ville, le règlement sanitaire départemental prévoit en général la laisse sur la voie publique. Dans les parcs de Valence, l'affichage à l'entrée fait foi : la Ville ne publie pas de règle parc par parc.",
		leashRuleSource: "Service-Public.fr, affichage sur place",
		sources: [
			{
				label: "Le parc Jouvet, Valence Romans Tourisme",
				url: "https://www.valence-romans-tourisme.com/en/catalog/detail/le-parc-jouvet-150032/"
			},
			{
				label: "Balade Les canaux de l'Épervière, Valence Romans Tourisme",
				url: "https://www.valence-romans-tourisme.com/en/catalog/detail/balade-les-canaux-de-l-eperviere-5604471/"
			},
			{
				label: "Guide de la propreté (juin 2022), Ville de Valence",
				url: "https://valence.fr/app/uploads/2023/06/guide-Proprete-mai-2022-BDEF.pdf"
			},
			{
				label: "Caniparc du vieux bourg, Ville de Bourg-lès-Valence",
				url: "https://www.bourg-les-valence.fr/un-caniparc-experimental-copy/"
			},
			{
				label: "Peut-on promener son chien sans laisse ?, Service-Public.fr",
				url: "https://www.service-public.gouv.fr/particuliers/vosdroits/F35062"
			}
		],
		keyPoints: [
			"Parc Jouvet : animaux acceptés selon Valence Romans Tourisme, ouvert tous les jours avec des horaires saisonniers.",
			"Balade des canaux de l'Épervière : boucle au départ de l'Office de tourisme, par quatre parcs de la ville jusqu'au port de plaisance, retour par la ViaRhôna ; animaux acceptés.",
			"Caniparc à Bourg-lès-Valence : quai Maurice Barjon, au vieux bourg, entre le city stade et le centre musical ; sacs et poubelle sur place.",
			"Ramassage : sacs gratuits dans les 228 distributeurs canins de la ville ; un oubli coûte 435 € (135 € d'amende et 300 € de frais d'intervention)."
		],
		places: {
			"a560d3d2-f1e0-4e6c-875b-295f3098a735": {
				description: "Parc du centre de Valence. Les règles pour les chiens figurent sur le panneau d'entrée.",
				tips: "Prévoyez un sac : distributeurs gratuits dans toute la ville.",
				leash_required: null
			},
			"1b9c81bf-1903-4a5a-a49f-7f43641d1812": {
				description: "Parc du centre de Valence. Les règles pour les chiens figurent sur le panneau d'entrée.",
				tips: "Prévoyez un sac : distributeurs gratuits dans toute la ville.",
				leash_required: null
			},
			"6b7ce8af-fd9f-4342-bf14-1ff9856a6fe6": {
				description: "Promenade le long des canaux de Valence. Pour une boucle ouverte aux animaux, l'Office de tourisme propose la balade des canaux de l'Épervière.",
				tips: "Suivez l'affichage sur place.",
				leash_required: null
			},
			"820a81d9-ccb2-44d7-a1f9-f294235f30fb": C,
			"02c4996f-041d-4322-8a36-5e661c82b792": C,
			"1e2815da-13ed-4014-9401-37c15c144871": C,
			"6d0cb4b5-99ed-4a74-8bf4-da817f6f9149": C,
			"0a0fcc60-a188-40e6-8b97-1f45c807e34a": C,
			"c4c0e8b0-a7d8-49ac-ad48-bc0f2302c9e3": C,
			"5acf843c-c2a1-4088-ad28-3ccdccc77643": C,
			"3c2d3eec-fb0c-499e-9630-d7af718ee21f": C,
			"fccd1e74-4c7e-45ca-9faa-a339b27b5cdb": C
		}
	},
	colmar: {
		metaTitle: "Où promener son chien à Colmar : laisse, coins à chiens",
		metaDescription: "Laisse obligatoire, 62 canisites, canipoches gratuites, cimetière interdit, bus TRACE : les règles pour promener un chien à Colmar, avec leurs sources.",
		h1: "Où promener son chien à Colmar : laisse, coins à chiens et règles",
		intro: "À Colmar, un arrêté municipal impose de tenir les chiens en laisse et de ramasser aussitôt leurs déjections. La Ville recense 62 canisites et distribue gratuitement des canipoches. L'Office de tourisme signale des espaces verts clos et des parcs ouverts, avec points d'eau, où le chien évolue sous la surveillance de son maître. Le cimetière communal est interdit aux chiens.",
		idealFor: "Utile pour un gardien qui découvre Colmar ou un propriétaire qui prépare les consignes de sortie de son chien.",
		leashRule: "Oui. L'arrêté municipal n° 2007-86 interdit de laisser circuler un chien sans laisse à Colmar et impose le ramassage immédiat des déjections.",
		leashRuleSource: "Ville de Colmar, arrêté n° 2007-86",
		sources: [
			{
				label: "Arrêté n° 2007-86 du 16 janvier 2007, Ville de Colmar",
				url: "https://www.colmar.fr/sites/colmar.fr/files/vivre/avis_-_arretes/arrete-divagation-animaux-160107.pdf"
			},
			{
				label: "Le Toutourisme, Office de tourisme de Colmar",
				url: "https://www.tourisme-colmar.com/fr/pratique/sur-ce-site/toutourisme"
			},
			{
				label: "Emplacements des canisites à Colmar, Ville de Colmar sur data.gouv.fr",
				url: "https://data.gouv.fr/en/datasets/fr-246800726-1803-3"
			}
		],
		keyPoints: [
			"Laisse obligatoire et ramassage immédiat des déjections (arrêté n° 2007-86).",
			"Cimetière communal : chiens interdits, même tenus en laisse.",
			"62 canisites recensés par la Ville et distributeurs de canipoches gratuites ; l'Office de tourisme en publie la carte.",
			"Bus TRACE : petits chiens en sac ou en panier et chiens guides. Petit train vert : petits chiens en panier et chiens d'assistance ; city train blanc selon la taille du chien et la place.",
			"Château du Hohlandsbourg : chiens admis en laisse, sauf dans l'espace muséographique."
		],
		places: {
			"28c4de20-18fe-4bb4-ac46-fdcf2cd02326": {
				description: "Parc du centre de Colmar. Laisse obligatoire, comme partout dans la commune ; règles du parc affichées à l'entrée.",
				tips: "Canipoches gratuites dans les distributeurs de la Ville.",
				leash_required: true
			},
			"49c1d429-8959-4b83-96ef-02932169f2e4": {
				description: "Square du centre de Colmar. Laisse obligatoire, comme partout dans la commune ; règles du square affichées à l'entrée.",
				tips: "Canipoches gratuites dans les distributeurs de la Ville.",
				leash_required: true
			},
			"f724d36d-4e30-4830-bc59-47d79a5fcbde": {
				description: "Square à l'ouest du centre de Colmar. Laisse obligatoire, comme partout dans la commune ; règles du square affichées à l'entrée.",
				tips: "Canipoches gratuites dans les distributeurs de la Ville.",
				leash_required: true
			},
			"228991eb-75e0-4f25-a461-389cbc0bd7d4": {
				description: "Chemin de halage à l'est du centre. Laisse obligatoire, comme partout dans la commune.",
				tips: "Emportez une gourde : l'eau potable manque sur certains parcours.",
				leash_required: true
			},
			"b1397e3f-4734-4ed2-9005-b266c4cb36a1": C,
			"90a77983-f360-4be4-abed-d3292103b61b": C,
			"3a9b880d-8995-4b51-ba0d-289a6ddd13a5": C
		}
	},
	"thonon-les-bains": {
		metaTitle: "Où promener son chien à Thonon-les-Bains : lac, règles",
		metaDescription: "Plage de la Pinède et arboretum de Ripaille interdits, delta de la Dranse fermé aux chiens, laisse en ville : les repères pour promener un chien à Thonon.",
		h1: "Où promener son chien à Thonon-les-Bains : lac, parcs et règles",
		intro: "À Thonon-les-Bains, la règle de laisse parc par parc n'est pas publiée par la Ville : l'affichage fait foi, et en ville le règlement sanitaire départemental prévoit en général la laisse. Au bord du lac, la plage de la Pinède et l'arboretum de Ripaille sont interdits aux chiens, comme la réserve naturelle du delta de la Dranse, même en laisse.",
		idealFor: "Utile pour un gardien qui découvre Thonon-les-Bains ou un propriétaire qui prépare les consignes de sortie de son chien.",
		leashRule: "En ville, le règlement sanitaire départemental prévoit en général la laisse sur la voie publique. Dans les parcs de Thonon-les-Bains, l'affichage à l'entrée fait foi : la Ville ne publie pas de règle parc par parc.",
		leashRuleSource: "Service-Public.fr, affichage sur place",
		sources: [
			{
				label: "Plage de la Pinède, Haute-Savoie Mont Blanc Tourisme",
				url: "https://hautesavoiemontblanc-tourisme.com/offres/plage-de-la-pinede-thonon-les-bains-fr-5833787/"
			},
			{
				label: "Arboretum de Ripaille, Haute-Savoie Mont Blanc Tourisme",
				url: "https://hautesavoiemontblanc-tourisme.com/offres/arboretum-de-ripaille-thonon-les-bains-fr-5887597/"
			},
			{
				label: "Réserve naturelle du delta de la Dranse, Asters CEN Haute-Savoie",
				url: "https://www.cen-haute-savoie.org/wp-content/uploads/2025/11/depliant-delta-de-la-dranse.pdf"
			},
			{
				label: "Peut-on promener son chien sans laisse ?, Service-Public.fr",
				url: "https://www.service-public.gouv.fr/particuliers/vosdroits/F35062"
			}
		],
		keyPoints: [
			"Plage de la Pinède (domaine de Ripaille) : animaux non acceptés.",
			"Arboretum de Ripaille : interdit aux chiens, même tenus en laisse.",
			"Réserve naturelle du delta de la Dranse, à Publier : chiens interdits, même tenus en laisse.",
			"En forêt, du 15 avril au 30 juin : chien en laisse hors des allées forestières (règle nationale).",
			"Parcs et jardins de la ville : règles à lire à l'entrée de chaque parc."
		],
		places: {
			"c70c9b2b-ea2a-4ebf-ad1c-f332336a08f7": {
				description: "Parc du centre-ville. Les règles pour les chiens figurent à l'entrée du parc.",
				tips: "L'affichage à l'entrée fait foi.",
				leash_required: null
			},
			"79635c0b-fa02-40e9-99a1-c85571d4d862": {
				description: "Parc du centre-ville. Les règles pour les chiens figurent à l'entrée du parc.",
				tips: "L'affichage à l'entrée fait foi.",
				leash_required: null
			},
			"49e454de-2eea-4eea-a728-89b8d70e58bc": {
				description: "Sentier au bord du lac, à l'ouest du centre. Les plages du secteur ont leurs propres règles, affichées sur place.",
				tips: "Gardez le chien près de vous : sentier partagé avec les promeneurs.",
				leash_required: null
			},
			"a5e4d608-b1dd-43cd-aa78-e0fd5ecda4af": C,
			"beaf95cf-ed8e-4b37-8930-5f4b9c530b69": C,
			"c38bb720-3f41-4cb3-8c92-e8d516d8fb86": C,
			"1083e620-d47b-4890-979c-fd644eedf388": C,
			"00b3d8fe-e08b-47a8-aab5-15e2dd627232": C
		}
	},
	paris: {
		metaTitle: "Où promener son chien à Paris : jardins, parcs à chiens, règles",
		metaDescription: "165 espaces verts ouverts aux chiens en laisse, 45 espaces canins sans laisse, espaces de liberté des bois : les règles à Paris, sourcées.",
		h1: "Où promener son chien à Paris : jardins, parcs à chiens et règles",
		intro: "À Paris, votre chien entre tenu en laisse dans 165 espaces verts, où il circule dans les allées, hors pelouses et massifs. Pour courir sans laisse, la Ville recense 45 espaces canins, et des espaces de liberté de plus d'un hectare dans les bois de Boulogne et de Vincennes.",
		idealFor: "Utile pour un gardien qui découvre Paris ou un propriétaire qui prépare les consignes de sortie de son chien.",
		leashRule: "Oui dans l'espace public et dans les espaces verts ouverts aux chiens, allées seulement. Sans laisse : les 45 espaces canins et les espaces de liberté des bois de Boulogne et de Vincennes.",
		leashRuleSource: "Ville de Paris",
		sources: [{
			label: "Les chiens à Paris, Ville de Paris (page mise à jour le 2 septembre 2026)",
			url: "https://www.paris.fr/pages/les-chiens-a-paris-33527"
		}],
		keyPoints: [
			"Espaces verts : 165 jardins accueillent les chiens tenus en laisse, dans les allées, hors pelouses et massifs.",
			"Depuis décembre 2025 : parc Monceau (8e), square de la place Pasdeloup (11e) et parc de Bercy (12e) ouverts aux chiens.",
			"Sans laisse : 45 espaces canins, et des espaces de liberté de plus d'un hectare dans les bois de Boulogne et de Vincennes.",
			"Lieux fermés aux chiens : cimetières (chiens guides et d'assistance admis) et Petite Ceinture. Dans le métro et le RER, grands chiens en laisse et muselés.",
			"Déjections : 135 € d'amende quand elles restent sur la voie publique."
		],
		places: {
			"d1654735-6700-40b0-918c-fa226cf65ddd": {
				description: "Espace canin référencé dans OpenStreetMap. La Ville de Paris compte 45 espaces canins où le chien évolue sans laisse, horaires sur l'affichage à l'entrée.",
				tips: "L'affichage à l'entrée fait foi.",
				dogs_welcome: true,
				leash_required: false
			},
			"b511eab4-efb2-4045-9703-adcc23ff7a5c": {
				description: "Espace canin référencé dans OpenStreetMap. La Ville de Paris compte 45 espaces canins où le chien évolue sans laisse, horaires sur l'affichage à l'entrée.",
				tips: "L'affichage à l'entrée fait foi.",
				dogs_welcome: true,
				leash_required: false
			},
			"c81d4fdc-0240-4378-8ffd-a2a896bb858c": {
				description: "Espace canin référencé dans OpenStreetMap. La Ville de Paris compte 45 espaces canins où le chien évolue sans laisse, horaires sur l'affichage à l'entrée.",
				tips: "L'affichage à l'entrée fait foi.",
				dogs_welcome: true,
				leash_required: false
			},
			"636dadfc-ce71-47f8-a237-5a17b71250c7": {
				description: "Jardin de la Ville de Paris. Le panneau d'entrée indique s'il fait partie des 165 espaces verts ouverts aux chiens tenus en laisse.",
				tips: "L'affichage à l'entrée fait foi.",
				leash_required: null
			},
			"e6077cbd-d526-41c9-9ee3-8b325182bfd6": {
				description: "Jardin de la Ville de Paris. Le panneau d'entrée indique s'il fait partie des 165 espaces verts ouverts aux chiens tenus en laisse.",
				tips: "L'affichage à l'entrée fait foi.",
				leash_required: null
			},
			"39afee2b-5a96-43d6-83fe-aeccdcdd8b63": {
				description: "Promenade en ville. La laisse est obligatoire dans l'espace public, selon la Ville de Paris.",
				tips: "Gardez le chien près de vous : passage partagé avec les promeneurs.",
				leash_required: true
			},
			"6746bda4-cbad-4dd7-8d1c-0377f945cfe0": {
				description: "Promenade en ville. La laisse est obligatoire dans l'espace public, selon la Ville de Paris.",
				tips: "Gardez le chien près de vous : passage partagé avec les promeneurs.",
				leash_required: true
			},
			"08c8dbe1-e3e4-40b2-8bf9-7c1c1c85bb85": {
				description: "Promenade en ville. La laisse est obligatoire dans l'espace public, selon la Ville de Paris.",
				tips: "Gardez le chien près de vous : passage partagé avec les promeneurs.",
				leash_required: true
			},
			"5978f8c6-dbdb-490d-ae70-7f210525e21c": {
				description: "Promenade en ville. La laisse est obligatoire dans l'espace public, selon la Ville de Paris.",
				tips: "Gardez le chien près de vous : passage partagé avec les promeneurs.",
				leash_required: true
			},
			"13c23254-2501-42d4-bca9-aa9d9983df0c": C,
			"7783cd9e-e992-498f-9e04-289c9dbc72b0": C,
			"e5b1b7b4-2af4-41ae-999b-8790a07436a0": C,
			"616c10fc-c371-4402-afd2-164cc9f9492f": C,
			"4aeeb2eb-7f46-4369-b16b-b3f359a79921": C,
			"32e16a38-9e8f-44fa-886a-646a328c1bb6": C,
			"88b1291d-b7c7-40de-9f69-9cc0ce62847c": C,
			"a481c81a-f2d7-4c05-864b-ad175e6e8309": C,
			"c91a3d65-f7a7-41c8-9f09-8e6328d21bb6": C,
			"ff7a14ae-89d4-4705-aaa4-13bebf81d73e": C,
			"89775ae8-6d0c-47c5-80dd-19e04cf5bfdb": C,
			"2bc68a7b-c4e6-4e24-b4f3-6a38066bd4f4": C
		}
	},
	nantes: {
		metaTitle: "Où promener son chien à Nantes : parcs à chiens, jardins, règles",
		metaDescription: "88 parcs sur 131 ouverts aux chiens en laisse, 12 caniparcs sans laisse, laisse de 1,50 m, 43 parcs réservés : les règles à Nantes, sourcées.",
		h1: "Où promener son chien à Nantes : parcs à chiens, jardins et règles",
		intro: "À Nantes, 88 des 131 parcs, squares et jardins accueillent les chiens tenus en laisse, ainsi que 8 bois et 8 vallées. Pour courir librement, la Ville compte 12 caniparcs, dont deux au Grand-Blottereau et d'autres au parc du Croissant, à la Crapaudine, à Procé et à la Beaujoire.",
		idealFor: "Utile pour un gardien qui découvre Nantes ou un propriétaire qui prépare les consignes de sortie de son chien.",
		leashRule: "Oui dans les parcs ouverts aux chiens : laisse de 1,50 m au plus dans les espaces verts clos et fréquentés, longe de 3 m et plus accrochée au harnais dans les espaces ouverts ou aux heures calmes. Sans laisse : les 12 caniparcs.",
		leashRuleSource: "Nantes Métropole",
		sources: [{
			label: "Promener son chien à Nantes, Nantes Métropole (page mise à jour le 19 novembre 2026)",
			url: "https://metropole.nantes.fr/mes-services-mon-quotidien/promener-son-chien-a-nantes"
		}],
		keyPoints: [
			"Parcs ouverts aux chiens : 88 parcs, squares et jardins sur 131, plus 8 bois et 8 vallées, chien tenu en laisse.",
			"Sans laisse : 12 caniparcs, dont deux au Grand-Blottereau, et au parc du Croissant, à la Crapaudine, à Procé et à la Beaujoire.",
			"Parcs réservés aux promeneurs : 43, dont le Jardin extraordinaire, l'île de Versailles et l'Arboretum du Cimetière-Parc (chiens-guides admis).",
			"Aires de jeux : chiens à l'extérieur des espaces verts qui ont une aire de jeux non clôturée, un jardin d'enfants ou une pataugeoire.",
			"Déjections : 248 distributeurs de sacs, 35 € d'amende pour une déjection laissée sur place."
		],
		places: {
			"12eb14fe-ae44-4220-846a-d5a8394c9a1c": {
				description: "Espace canin référencé dans OpenStreetMap. Nantes compte 12 caniparcs où le chien court sans laisse, règles sur l'affichage à l'entrée.",
				tips: "L'affichage à l'entrée fait foi.",
				dogs_welcome: true,
				leash_required: false
			},
			"ca2f5553-2631-4113-9615-62beb65ef8be": {
				description: "Espace canin référencé dans OpenStreetMap. Nantes compte 12 caniparcs où le chien court sans laisse, règles sur l'affichage à l'entrée.",
				tips: "L'affichage à l'entrée fait foi.",
				dogs_welcome: true,
				leash_required: false
			},
			"fe4d262a-3c16-4ecb-a1f8-38559e659bed": {
				description: "Espace vert de Nantes. Le panneau d'entrée indique s'il fait partie des 88 parcs, squares et jardins ouverts aux chiens tenus en laisse.",
				tips: "L'affichage à l'entrée fait foi.",
				leash_required: null
			},
			"2e35343e-7d13-47ec-ab23-ea0fe4c66606": {
				description: "Espace vert de Nantes. Le panneau d'entrée indique s'il fait partie des 88 parcs, squares et jardins ouverts aux chiens tenus en laisse.",
				tips: "L'affichage à l'entrée fait foi.",
				leash_required: null
			},
			"d1a051b7-fca2-4b18-a0bc-75c5be8d4c99": {
				description: "Chemin de promenade référencé dans OpenStreetMap. Les règles pour les chiens figurent sur place.",
				tips: "Gardez le chien près de vous : chemin partagé avec les promeneurs et les vélos.",
				leash_required: null
			},
			"e68aa670-35c4-46ab-86d4-21261380fd1d": {
				description: "Chemin de promenade référencé dans OpenStreetMap. Les règles pour les chiens figurent sur place.",
				tips: "Gardez le chien près de vous : chemin partagé avec les promeneurs et les vélos.",
				leash_required: null
			},
			"bd05a694-a2ad-44fe-9c29-b412862331ab": {
				description: "Chemin de promenade référencé dans OpenStreetMap. Les règles pour les chiens figurent sur place.",
				tips: "Gardez le chien près de vous : chemin partagé avec les promeneurs et les vélos.",
				leash_required: null
			},
			"37e1e9e4-63c2-40dc-8294-15b6f8f3e11b": {
				description: "Chemin de promenade référencé dans OpenStreetMap. Les règles pour les chiens figurent sur place.",
				tips: "Gardez le chien près de vous : chemin partagé avec les promeneurs et les vélos.",
				leash_required: null
			},
			"b2023bd1-3ee1-455e-8397-a2360d7a10d5": C,
			"1da3cb5b-5168-4f08-b030-60389df51d53": C,
			"a36f5488-e7d3-4e1b-bef1-13899c1c9ee2": C,
			"a65acdfb-443f-40a4-bdb0-ae1e18bfeb36": C,
			"fa18ec83-17e9-4cef-a410-ad0ef2d48da1": C,
			"c6991b3b-49f0-40ab-9b5e-ca2998bbd9ff": C,
			"e2b97d2b-f67b-42e8-8068-d1256609795f": C,
			"392197c7-0a21-46a9-936e-1e40a69e83dc": C,
			"011a9b7d-423d-40f2-82a7-d800d3e827a3": C,
			"247a8136-5b09-4a49-a40e-ee7933d9e952": C,
			"fbad8d6f-cd88-4d19-9721-9e195f5d52a6": C,
			"362839c4-7d71-4452-b4f0-3ddbd7764365": C,
			"50260eef-cef0-4aff-bf1d-548452dca744": C
		}
	},
	chambery: {
		metaTitle: "Où promener son chien à Chambéry : parcs, balades, règles",
		metaDescription: "Règles de chaque parc sur l'affichage à l'entrée, cadre national de la laisse, espace canin, chemins de promenade : sortir avec un chien à Chambéry.",
		h1: "Où promener son chien à Chambéry : parcs, balades et règles",
		intro: "À Chambéry, la règle de chaque parc se lit sur l'affichage à l'entrée. Partout, le cadre national s'applique : le chien reste sous la surveillance effective de son maître, à portée de voix, et le maire peut fermer certains lieux aux chiens, même tenus en laisse.",
		idealFor: "Utile pour un gardien qui découvre Chambéry ou un propriétaire qui prépare les consignes de sortie de son chien.",
		leashRule: "Selon l'affichage de chaque parc et les arrêtés de la Ville. Partout, le chien reste sous la surveillance effective de son maître (cadre national).",
		leashRuleSource: "Service-Public.fr, fiche F35062",
		sources: [{
			label: "Peut-on promener son chien sans laisse ? Service-Public.fr (fiche F35062)",
			url: "https://www.service-public.gouv.fr/particuliers/vosdroits/F35062"
		}, {
			label: "Sites de propreté canine, Ville de Chambéry (jeu de données mis à jour le 9 décembre 2022)",
			url: "https://www.data.gouv.fr/datasets/sites-de-proprete-canine-chambery"
		}],
		keyPoints: [
			"Parcs de la ville : règles pour les chiens à lire sur l'affichage à l'entrée de chaque parc.",
			"Divagation : un chien hors de portée de voix, ou à plus de 100 mètres de son maître, est considéré comme divaguant (cadre national).",
			"Catégories : chiens de 1re et de 2e catégorie tenus en laisse par une personne majeure et muselés sur la voie publique (cadre national).",
			"Propreté : la Ville recense des canisites et des distributeurs de sacs (jeu de données de décembre 2022)."
		],
		places: {
			"6a81429f-f55c-49eb-a8bd-d2403e26c745": {
				description: "Espace canin référencé dans OpenStreetMap, à 6,9 km du centre. Règles et horaires sur l'affichage à l'entrée.",
				tips: "L'affichage à l'entrée fait foi.",
				dogs_welcome: true,
				leash_required: null
			},
			"aa7911be-5857-4003-a364-f32e9ef071c7": {
				description: "Parc de la ville. Les règles pour les chiens figurent à l'entrée du parc.",
				tips: "L'affichage à l'entrée fait foi.",
				leash_required: null
			},
			"e3448f40-17d3-4cac-87f6-b9d762a0e2b9": {
				description: "Parc de la ville. Les règles pour les chiens figurent à l'entrée du parc.",
				tips: "L'affichage à l'entrée fait foi.",
				leash_required: null
			},
			"e3ea6d73-cad0-4b3e-a1aa-00b4d52bfd0d": {
				description: "Parc de la ville. Les règles pour les chiens figurent à l'entrée du parc.",
				tips: "L'affichage à l'entrée fait foi.",
				leash_required: null
			},
			"1ae5a168-f030-4f06-8095-1f4f50e4494a": {
				description: "Chemin de promenade référencé dans OpenStreetMap. Les règles pour les chiens figurent sur place.",
				tips: "Gardez le chien près de vous : chemin partagé avec les promeneurs.",
				leash_required: null
			},
			"764d6b08-0965-43b5-93e8-bf1b882c8117": {
				description: "Chemin de promenade référencé dans OpenStreetMap. Les règles pour les chiens figurent sur place.",
				tips: "Gardez le chien près de vous : chemin partagé avec les promeneurs.",
				leash_required: null
			},
			"8ab393dd-ade8-42ef-91b1-7ba4a63ac407": {
				description: "Chemin de promenade référencé dans OpenStreetMap. Les règles pour les chiens figurent sur place.",
				tips: "Gardez le chien près de vous : chemin partagé avec les promeneurs.",
				leash_required: null
			},
			"86819a1e-fb21-4756-afc6-d3a8a1038d55": {
				description: "Chemin de promenade référencé dans OpenStreetMap. Les règles pour les chiens figurent sur place.",
				tips: "Gardez le chien près de vous : chemin partagé avec les promeneurs.",
				leash_required: null
			},
			"ed392922-9158-4750-b08e-9564264b3989": C,
			"3d7afdae-3aef-4107-9523-e8c8e66c2e01": C,
			"d0aea2e1-5c58-4f66-b49d-fb53fdda4566": C,
			"46eff119-062d-4aad-99da-e510b6727b4e": C,
			"f71c4052-66cf-4956-ba0b-8858339c41c3": C,
			"114e5c1e-2e88-43ff-807f-066a3c18e8a7": C,
			"3b0f69f6-b0fe-4cf8-b448-61681c62938f": C
		}
	}
};
/**
* Encart de maillage vers le guide house sitting (lot SEO-7).
* Importé uniquement par CityPage et GuideDetail (chunks lazy), jamais par l'entrée.
*/
var HOUSE_SITTING_GUIDE_PATH = "/actualites/c-est-quoi-le-house-sitting";
function HouseSittingGuideInsert({ className = "" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
		"aria-labelledby": "house-sitting-guide-insert",
		"data-testid": "house-sitting-guide-insert",
		className: `rounded-xl border border-border bg-card p-5 md:p-6 ${className}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "house-sitting-guide-insert",
				className: "font-heading text-xl font-bold text-foreground mb-2",
				children: "Qu'est-ce qu'un home sitter ?"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-muted-foreground mb-3",
				children: "Un home sitter loge chez vous pendant votre absence et prend soin de la maison et des animaux. Sur Guardiens, c'est un échange, et l'inscription est gratuite."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: HOUSE_SITTING_GUIDE_PATH,
				className: "font-medium text-primary underline underline-offset-4 hover:no-underline",
				children: "Lire le guide du house sitting"
			})
		]
	});
}
/**
* Indique si une page département /departement/<slug> est réellement servie :
* ligne seo_department_pages existante ET publiée.
*
* Garde-fou maillage interne : tout lien vers une page département inexistante
* ou non publiée produit un 404 crawlable (régression SEO constatée sur les
* guides de Polynésie). En cas d'erreur réseau, fail-closed : le lien n'est
* pas rendu.
*/
var useDepartmentPageExists = (slug) => {
	const { data } = useQuery({
		queryKey: ["department-page-exists", slug],
		enabled: !!slug,
		staleTime: 3e5,
		queryFn: async () => {
			const { data, error } = await supabase.from("seo_department_pages").select("slug").eq("slug", slug).eq("published", true).maybeSingle();
			if (error) return null;
			return data;
		}
	});
	return Boolean(slug && data);
};
//#endregion
export { V2_REDUNDANT_SECTION as a, pilotIntro as c, trimCityEditorial as d, useDepartmentPageExists as f, HouseSittingGuideInsert as i, pilotProofLine as l, COMMERCIAL_DESCRIPTION as n, isCityV2Active as o, GUIDE_OVERRIDES as r, pilotFaq as s, COMMERCIAL_CATEGORIES as t, resolveCityV2 as u };
