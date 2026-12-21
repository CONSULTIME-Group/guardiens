//#region node_modules/.nitro/vite/services/ssr/assets/mobilityOptions-CVvEBlFw.js
var CERTIFICATION_DOMAINS = [
	{
		key: "animaux",
		label: "Animaux",
		options: [
			{
				value: "acaced_chien",
				label: "ACACED, chien"
			},
			{
				value: "acaced_chat",
				label: "ACACED, chat"
			},
			{
				value: "acaced_autres",
				label: "ACACED, autres animaux de compagnie"
			},
			{
				value: "certificat_capacite",
				label: "Certificat de capacité, animaux domestiques"
			},
			{
				value: "veterinaire",
				label: "Vétérinaire"
			},
			{
				value: "asv",
				label: "Auxiliaire spécialisé vétérinaire"
			},
			{
				value: "educateur_canin",
				label: "Éducateur canin, titre RNCP"
			},
			{
				value: "educateur_comportementaliste",
				label: "Éducateur comportementaliste canin, félin et NAC, titre RNCP"
			},
			{
				value: "toiletteur",
				label: "Toiletteur, CAP ou BP"
			},
			{
				value: "elevage_canin_felin",
				label: "Élevage canin et félin, diplôme agricole"
			},
			{
				value: "osteopathe_animalier",
				label: "Ostéopathe animalier"
			},
			{
				value: "secours_animaliers",
				label: "Premiers secours animaliers"
			}
		]
	},
	{
		key: "secours_sante",
		label: "Secours et santé",
		options: [
			{
				value: "psc1",
				label: "PSC1, prévention et secours civiques"
			},
			{
				value: "sst",
				label: "SST, sauveteur secouriste du travail"
			},
			{
				value: "profession_sante",
				label: "Profession de santé en exercice"
			}
		]
	},
	{
		key: "jardin_nature",
		label: "Jardin, nature et agriculture",
		options: [
			{
				value: "paysagiste",
				label: "Aménagements paysagers, CAP, BP ou Bac pro"
			},
			{
				value: "bprea",
				label: "BPREA, responsable d'entreprise agricole"
			},
			{
				value: "arboriste",
				label: "Arboriste grimpeur"
			},
			{
				value: "apiculture",
				label: "Apiculture"
			}
		]
	},
	{
		key: "construction",
		label: "Construction et artisanat",
		options: [
			{
				value: "maconnerie",
				label: "Maçonnerie, CAP ou BP"
			},
			{
				value: "charpente_menuiserie",
				label: "Charpente ou menuiserie, CAP ou BP"
			},
			{
				value: "couverture",
				label: "Couverture, CAP ou BP"
			},
			{
				value: "pierre_seche",
				label: "CQP pierre sèche"
			},
			{
				value: "compagnon_devoir",
				label: "Compagnon du Devoir"
			}
		]
	}
];
Object.fromEntries(CERTIFICATION_DOMAINS.flatMap((d) => d.options.map((o) => [o.value, o.label])));
/** Intitulés des clés connues, dans l'ordre de la liste fermée, plafonnés. */
function certificationLabels(values) {
	if (!values?.length) return [];
	const set = new Set(values);
	return CERTIFICATION_DOMAINS.flatMap((d) => d.options).filter((o) => set.has(o.value)).slice(0, 3).map((o) => o.label);
}
var MIN_STAY_DURATION_OPTIONS = [
	{
		value: "1_3_days",
		label: "1-3 jours",
		publicLabel: "1 à 3 jours minimum"
	},
	{
		value: "1_week",
		label: "1 semaine",
		publicLabel: "1 semaine minimum"
	},
	{
		value: "2_weeks",
		label: "2 semaines",
		publicLabel: "2 semaines minimum"
	},
	{
		value: "1_month",
		label: "1 mois",
		publicLabel: "1 mois minimum"
	},
	{
		value: "flexible",
		label: "Flexible",
		publicLabel: ""
	}
];
var FREQUENCY_OPTIONS = [
	{
		value: "occasional",
		label: "Occasionnel",
		publicLabel: "Gardes occasionnelles"
	},
	{
		value: "regular",
		label: "Régulier",
		publicLabel: "Gardes régulières"
	},
	{
		value: "flexible",
		label: "Flexible",
		publicLabel: ""
	}
];
var NOTICE_OPTIONS = [
	{
		value: "asap",
		label: "Dès que possible",
		publicLabel: ""
	},
	{
		value: "1_week",
		label: "1 semaine",
		publicLabel: "Préavis : 1 semaine"
	},
	{
		value: "2_weeks",
		label: "2 semaines",
		publicLabel: "Préavis : 2 semaines"
	},
	{
		value: "1_month",
		label: "1 mois",
		publicLabel: "Préavis : 1 mois"
	}
];
/** Libellé public d'une valeur stockée. Chaîne vide si valeur inconnue ou absente. */
function mobilityPublicLabel(options, value) {
	if (!value) return "";
	return options.find((o) => o.value === value)?.publicLabel ?? "";
}
//#endregion
export { certificationLabels as a, NOTICE_OPTIONS as i, FREQUENCY_OPTIONS as n, mobilityPublicLabel as o, MIN_STAY_DURATION_OPTIONS as r, CERTIFICATION_DOMAINS as t };
