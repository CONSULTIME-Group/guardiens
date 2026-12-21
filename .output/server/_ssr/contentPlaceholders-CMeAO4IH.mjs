//#region node_modules/.nitro/vite/services/ssr/assets/contentPlaceholders-CMeAO4IH.js
var KNOWN_PLACEHOLDERS = [
	{
		key: "total_inscrits",
		label: "Inscrits au total",
		scope: "global"
	},
	{
		key: "profils_gardien",
		label: "Profils gardiens",
		scope: "global"
	},
	{
		key: "profils_proprio",
		label: "Profils propriétaires",
		scope: "global"
	},
	{
		key: "inscrits_30j",
		label: "Inscriptions sur les 30 derniers jours",
		scope: "global"
	},
	{
		key: "city_guides",
		label: "Guides de ville publiés",
		scope: "global"
	},
	{
		key: "city_guide_places",
		label: "Lieux référencés dans les guides",
		scope: "global"
	},
	{
		key: "breed_profiles",
		label: "Fiches races",
		scope: "global"
	},
	{
		key: "villes_couvertes",
		label: "Villes couvertes",
		scope: "global"
	},
	{
		key: "departements_couverts",
		label: "Départements couverts",
		scope: "global"
	},
	{
		key: "avis_publies",
		label: "Avis publiés",
		scope: "global"
	},
	{
		key: "note_moyenne_avis",
		label: "Note moyenne des avis",
		scope: "global"
	},
	{
		key: "gardes_terminees",
		label: "Gardes terminées",
		scope: "global"
	},
	{
		key: "accords_acceptes",
		label: "Accords de garde acceptés",
		scope: "global"
	},
	{
		key: "gardes_avec_accord",
		label: "Gardes avec accord de garde",
		scope: "global"
	},
	{
		key: "ville_nom",
		label: "Nom de la ville",
		scope: "ville"
	},
	{
		key: "ville_departement",
		label: "Département de la ville",
		scope: "ville"
	},
	{
		key: "ville_gardiens",
		label: "Gardiens habitant la ville",
		scope: "ville"
	},
	{
		key: "ville_gardiens_proximite",
		label: "Gardiens intervenant dans le secteur",
		scope: "ville"
	},
	{
		key: "ville_gardiens_total",
		label: "Gardiens au total (ville et proximité)",
		scope: "ville"
	},
	{
		key: "ville_annonces_actives",
		label: "Annonces actives dans la ville",
		scope: "ville"
	},
	{
		key: "departement_nom",
		label: "Nom du département",
		scope: "departement"
	},
	{
		key: "departement_gardiens",
		label: "Gardiens du département",
		scope: "departement"
	},
	{
		key: "departement_annonces_actives",
		label: "Annonces actives du département",
		scope: "departement"
	}
];
var KNOWN_KEYS = new Set(KNOWN_PLACEHOLDERS.map((p) => p.key));
var PLACEHOLDER_REGEX = /\{\{\s*((?:(?:stats|ville|departement)\.)?[a-z][a-z0-9_]*)\s*\}\}/g;
var RESIDUAL_PLACEHOLDER_REGEX = /\{\{[^{}]*\}\}/g;
var RESIDUAL_PLACEHOLDER_TEST = /\{\{[^{}]*\}\}/;
var CODE_ZONE_REGEX = /(```[\s\S]*?```|`[^`\n]*`)/g;
var numberFormatter = new Intl.NumberFormat("fr-FR");
/**
* Résout une clé brute vers sa clé canonique connue.
* « stats.profils_gardien » et « profils_gardien » pointent la même valeur,
* « ville.gardiens » pointe « ville_gardiens ».
*/
var resolveKey = (raw) => {
	if (KNOWN_KEYS.has(raw)) return raw;
	const underscored = raw.replace(".", "_");
	if (KNOWN_KEYS.has(underscored)) return underscored;
	const stripped = raw.replace(/^(?:stats|ville|departement)\./, "");
	if (stripped !== raw && KNOWN_KEYS.has(stripped)) return stripped;
	return null;
};
var warnDropped = (raw, reason) => {
	console.warn(`[contentPlaceholders] Placeholder retiré : {{${raw}}} (${reason})`);
};
var warnMalformed = (raw) => {
	console.warn(`[contentPlaceholders] Placeholder malformé retiré : ${raw} (format attendu : {{cle}} en minuscules, chiffres et underscores, préfixe stats., ville. ou departement. optionnel)`);
};
/**
* Filet de sécurité : retire tout ce qui ressemble à un placeholder mais n'a
* pas été résolu par la passe stricte (majuscules, tirets, espaces internes,
* préfixes en cascade, {{}}). La boucle rattrape les formes imbriquées du
* type {{ a {{ b }} c }}. Les zones de code ne sont jamais touchées.
*/
var sweepResidualPlaceholders = (content) => {
	if (content.indexOf("{{") === -1) return content;
	return content.split(CODE_ZONE_REGEX).map((segment, index) => {
		if (index % 2 === 1) return segment;
		let out = segment;
		for (let i = 0; i < 10 && RESIDUAL_PLACEHOLDER_TEST.test(out); i++) out = out.replace(RESIDUAL_PLACEHOLDER_REGEX, (match) => {
			warnMalformed(match);
			return "";
		});
		return out;
	}).join("");
};
/**
* Remplace les placeholders par leurs valeurs formatées (nombres au format
* français avec séparateur de milliers). Tout placeholder non résolu est
* retiré du texte : la sortie ne contient jamais d'accolades résiduelles,
* jamais de « undefined » ni de « NaN ».
*/
var interpolatePlaceholders = (content, values) => {
	if (!content || content.indexOf("{{") === -1) return content;
	return sweepResidualPlaceholders(content.replace(PLACEHOLDER_REGEX, (_match, raw) => {
		const key = resolveKey(raw);
		if (!key) {
			warnDropped(raw, "clé inconnue");
			return "";
		}
		const value = values[key];
		if (value === null || value === void 0) {
			warnDropped(raw, "valeur absente ou pas encore chargée");
			return "";
		}
		if (typeof value === "number") {
			if (Number.isNaN(value)) {
				warnDropped(raw, "valeur NaN");
				return "";
			}
			return numberFormatter.format(value);
		}
		return value;
	}));
};
/**
* Liste les clés présentes dans un contenu mais absentes de
* KNOWN_PLACEHOLDERS (dédupliquées, forme brute sans les accolades). La
* détection est permissive : les formes malformées (majuscules, tirets,
* espaces, double séparateur, {{}}) sont remontées elles aussi, pour que le
* rédacteur les corrige avant publication. Les zones de code ne sont pas
* signalées. Un placeholder vide est remonté sous le libellé « (vide) ».
*/
var findUnknownPlaceholders = (content) => {
	if (!content || content.indexOf("{{") === -1) return [];
	const unknown = /* @__PURE__ */ new Set();
	const segments = content.split(CODE_ZONE_REGEX);
	for (let i = 0; i < segments.length; i++) {
		if (i % 2 === 1) continue;
		for (const match of segments[i].matchAll(RESIDUAL_PLACEHOLDER_REGEX)) {
			const raw = match[0].slice(2, -2).trim();
			if (!resolveKey(raw)) unknown.add(raw === "" ? "(vide)" : raw);
		}
	}
	return Array.from(unknown);
};
//#endregion
export { findUnknownPlaceholders as n, interpolatePlaceholders as r, KNOWN_PLACEHOLDERS as t };
