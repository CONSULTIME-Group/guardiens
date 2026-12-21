import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as setDictionaryGate } from "./dictionaryGate-NQjFPG5-.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/react-DN1aXhBb.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var isObject = (v) => !!v && typeof v === "object" && !Array.isArray(v);
function deepExtend(target, source, overwrite) {
	for (const k of Object.keys(source)) {
		if (k === "__proto__" || k === "constructor") continue;
		const s = source[k];
		const t = target[k];
		if (isObject(s) && isObject(t)) deepExtend(t, s, overwrite);
		else if (overwrite || t === void 0) target[k] = isObject(s) ? deepExtend({}, s, true) : s;
	}
	return target;
}
function getPath(obj, path) {
	let cur = obj;
	for (const part of path.split(".")) {
		if (!cur || typeof cur !== "object") return void 0;
		cur = cur[part];
	}
	return cur;
}
var VAR = /\{\{(.+?)\}\}/g;
/** Interpolation `{{x}}` au comportement d'i18next (skipOnVariables, sans échappement). */
function interpolate(str, data, options) {
	return str.replace(VAR, (whole, inner) => {
		const name = inner.trim().replace(/^-\s*/, "");
		let value = getPath(data, name);
		if (value === void 0 && name in Object(data)) value = data[name];
		if (value === void 0) return Object.prototype.hasOwnProperty.call(options, name) ? "" : whole;
		return value == null ? "" : String(value);
	});
}
var LiteI18n = class {
	language;
	languages;
	isInitialized = true;
	options;
	store = {};
	handlers = /* @__PURE__ */ new Map();
	rules = /* @__PURE__ */ new Map();
	/** Lot perf 8 : appelé quand une clé vise un espace absent du dictionnaire chargé. */
	onMissingNamespace = null;
	constructor(opts) {
		this.language = opts.lng;
		this.languages = [opts.lng];
		this.options = {
			fallbackLng: opts.lng,
			supportedLngs: opts.supportedLngs,
			defaultNS: opts.ns ?? "common"
		};
		for (const [lng, bundles] of Object.entries(opts.resources ?? {})) for (const [ns, dict] of Object.entries(bundles)) this.addResourceBundle(lng, ns, dict, true, true);
	}
	dict() {
		return this.store[this.language]?.[this.options.defaultNS] ?? this.store[this.options.fallbackLng]?.[this.options.defaultNS];
	}
	pluralSuffix(count) {
		let r = this.rules.get(this.language);
		if (!r) {
			try {
				r = new Intl.PluralRules(this.language);
			} catch {
				r = new Intl.PluralRules("fr");
			}
			this.rules.set(this.language, r);
		}
		return `_${r.select(count)}`;
	}
	lookup(key, opts) {
		const d = this.dict();
		if (!d) return void 0;
		const count = opts.count;
		const plural = count !== void 0 && typeof count !== "string";
		const candidates = [];
		if (plural) {
			if (count === 0) candidates.push(`${key}_zero`);
			candidates.push(key + this.pluralSuffix(count));
		}
		candidates.push(key);
		for (const k of candidates) {
			const v = getPath(d, k);
			if (v !== void 0 && v !== null) return v;
		}
	}
	/** Fonction de traduction, stable pendant toute la vie de l'application. */
	t = (keys, optionsOrDefault, maybeOptions) => {
		const opts = typeof optionsOrDefault === "string" ? {
			...maybeOptions ?? {},
			defaultValue: optionsOrDefault
		} : optionsOrDefault ?? {};
		const list = Array.isArray(keys) ? keys : [keys];
		let found;
		let usedKey = list[list.length - 1] ?? "";
		for (const k of list) {
			const key = String(k);
			found = this.lookup(key, opts);
			usedKey = key;
			if (found !== void 0) break;
		}
		const data = opts.replace && typeof opts.replace !== "string" ? opts.replace : opts;
		if (found === void 0 && this.onMissingNamespace) {
			const d = this.dict();
			for (const k of list) {
				const ns = String(k).split(".")[0];
				if (ns && !(d && ns in d)) this.onMissingNamespace(ns, String(k));
			}
		}
		if (found === void 0) {
			if (typeof opts.defaultValue === "string") return interpolate(opts.defaultValue, data, opts);
			return usedKey;
		}
		if (typeof found !== "string") {
			if (typeof found === "number" || typeof found === "boolean") return String(found);
			return `key '${usedKey} (${this.language})' returned an object instead of string.`;
		}
		return interpolate(found, data, opts);
	};
	exists(key, opts = {}) {
		return this.lookup(key, opts) !== void 0;
	}
	hasResourceBundle(lng, ns) {
		return !!this.store[lng]?.[ns];
	}
	getResourceBundle(lng, ns) {
		return this.store[lng]?.[ns];
	}
	addResourceBundle(lng, ns, resources, deep = false, overwrite = false) {
		const bundles = this.store[lng] ??= {};
		const current = bundles[ns];
		if (!current) bundles[ns] = deepExtend({}, resources, true);
		else if (deep) deepExtend(current, resources, overwrite);
		else bundles[ns] = overwrite ? {
			...current,
			...resources
		} : {
			...resources,
			...current
		};
		this.emit("added", lng, ns);
		return this;
	}
	/** Seules les langues proposées sont retenues ; toute autre retombe sur la langue de repli. */
	async changeLanguage(lng) {
		const target = lng && this.options.supportedLngs.includes(lng) ? lng : this.options.fallbackLng;
		this.language = target;
		this.languages = [target];
		this.emit("cacheLanguage", target);
		this.emit("languageChanged", target);
		return this.t;
	}
	getFixedT() {
		return this.t;
	}
	on(event, fn) {
		let set = this.handlers.get(event);
		if (!set) this.handlers.set(event, set = /* @__PURE__ */ new Set());
		set.add(fn);
		return this;
	}
	off(event, fn) {
		if (!fn) this.handlers.delete(event);
		else this.handlers.get(event)?.delete(fn);
		return this;
	}
	emit(event, ...args) {
		for (const fn of [...this.handlers.get(event) ?? []]) fn(...args);
	}
};
var nav = {
	"listings": "Annonces en cours",
	"listings_short": "Annonces",
	"small_missions": "Entraide & sorties",
	"associations": "Associations",
	"projets": "Projets",
	"pros": "Pros animaliers",
	"guides": "Guides locaux",
	"guides_short": "Guides",
	"pricing": "Tarifs",
	"news": "Le journal",
	"login": "Connexion",
	"register": "Créer mon compte",
	"menu": "Menu",
	"unread_items": "éléments non lus",
	"beta": "Bêta",
	"my_space": "Mon espace"
};
var footer = {
	"sections": {
		"by_city": "Garde par ville",
		"by_department": "Par département",
		"local_guides": "Guides locaux",
		"resources": "Ressources",
		"guardiens": "Guardiens",
		"mutual_aid": "Entraide & sorties",
		"walks_guides": "Balades et guides",
		"understand": "Comprendre"
	},
	"links": {
		"all_guides": "Tous les guides",
		"articles": "Le journal",
		"house_sitting_guide": "Guide du house-sitting",
		"faq": "FAQ",
		"pricing": "Tarifs : c'est gratuit",
		"observatory": "Observatoire",
		"downloads": "Modèles à télécharger",
		"breeds": "Fiches de race",
		"what_is_house_sitting": "Qu'est-ce que le house-sitting ?",
		"about": "À propos",
		"contact": "Contact",
		"register": "Créer mon compte",
		"small_missions": "Entraide",
		"emergency_sitter": "Gardien d'urgence",
		"pet_pros": "Pros animaliers",
		"all_cities": "Toutes les villes couvertes",
		"all_departments": "Garde par département",
		"become_home_sitter": "Devenir home-sitter",
		"guide_city": "Où promener son chien à {{city}}",
		"house_sitting_city": "Home sitting à {{city}}",
		"all_mutual_aid": "Toute l'entraide",
		"mutual_aid_city": "Entraide à {{city}}",
		"associations": "Associations",
		"projects": "Chantiers participatifs",
		"outings": "Sorties près de chez vous",
		"questions": "Questions du coin"
	},
	"tagline": "Près de chez vous, il y a toujours quelqu'un.",
	"definition": "Garde de maison et d'animaux, entraide, sorties et balades entre particuliers. Gratuit, partout en France.",
	"version": "Guardiens · {{year}}",
	"legal": {
		"cgu": "Conditions d'utilisation",
		"cgs": "Conditions de service",
		"privacy": "Confidentialité",
		"legal_notice": "Mentions légales",
		"contact": "Contact",
		"cookies": "Cookies",
		"manage_cookies": "Gérer mes cookies"
	}
};
var article = {
	"home": "Accueil",
	"news": "Actualités",
	"updatedOn": "Mis à jour le {{date}}",
	"publishedOn": "Publié le {{date}}",
	"categories": {
		"conseil": "Conseil",
		"guide_ville": "Guide ville",
		"race": "Races & espèces",
		"temoignage": "Témoignage",
		"astuce": "Astuce",
		"conseil_gardien": "Conseil gardien",
		"conseil_proprio": "Conseil proprio",
		"guide_race": "Guide race",
		"guide_lieu": "Guide lieu",
		"actualite": "Actualité",
		"ville": "Ville",
		"vie_locale": "Vie locale",
		"guide_local": "Guide local",
		"guide_pratique": "Guide pratique",
		"saisonnier": "Saisonnier",
		"guide_central": "Guide central",
		"thematique": "Thématique"
	}
};
var a11y = {
	"skip_to_content": "Aller au contenu principal",
	"offline": "Vous êtes hors connexion. Certaines fonctionnalités peuvent être indisponibles."
};
/**
* Unique mémoire de langue du produit.
*
* Ce module ne dépend de rien : il est importé aussi bien par l'initialisation
* i18next que par les utilitaires de langue, sans créer de cycle. Toute
* écriture de préférence de langue passe par cette constante, et par elle
* seule.
*/
var LANG_STORAGE_KEY = "guardiens.lang";
/**
* Clés héritées d'anciennes versions du détecteur i18next. Elles ne sont plus
* jamais écrites : on les lit une fois au démarrage, on reprend leur valeur si
* la clé canonique est vide, puis on les supprime définitivement.
*/
var LEGACY_STORAGE_KEYS = ["lang", "i18nextLng"];
function migrateLegacyLangStorage(supported) {
	if (typeof window === "undefined") return;
	try {
		for (const legacy of LEGACY_STORAGE_KEYS) {
			const value = window.localStorage.getItem(legacy);
			if (value === null) continue;
			if (!window.localStorage.getItem("guardiens.lang") && supported.includes(value.toLowerCase())) window.localStorage.setItem(LANG_STORAGE_KEY, value.toLowerCase());
			window.localStorage.removeItem(legacy);
		}
	} catch {}
}
var SUPPORTED_LANGS = ["fr"];
migrateLegacyLangStorage(SUPPORTED_LANGS);
var i18n = new LiteI18n({
	lng: "fr",
	supportedLngs: SUPPORTED_LANGS,
	ns: "common",
	resources: { fr: { common: globalThis.__I18N_FULL__ ?? {
		a11y,
		article,
		footer,
		nav
	} } }
});
var cacheLanguage = (lng) => {
	try {
		if (typeof window !== "undefined") window.localStorage.setItem(LANG_STORAGE_KEY, lng);
	} catch {}
};
i18n.on("cacheLanguage", cacheLanguage);
cacheLanguage(i18n.language);
var full = null;
/** Dictionnaire complet, chargé une fois (nouvelle tentative après un échec). */
function loadFullDictionary() {
	return full ??= import("./common-q54H8Tgx.mjs").then((m) => {
		i18n.addResourceBundle("fr", "common", JSON.parse(m.default), true, true);
	}).catch((e) => {
		full = null;
		throw e;
	});
}
var lazyNamespaces = [
	"landing",
	"faq",
	"pricing",
	"news",
	"guides",
	"guide_detail",
	"about",
	"contact",
	"breeds_listing",
	"public_listings",
	"pros_listing",
	"intl_listings",
	"not_found",
	"author_page",
	"unsubscribe",
	"auth_common",
	"forgot_password",
	"reset_password",
	"login_page",
	"favorites_page",
	"auth_confirm",
	"register_page",
	"emergency_page",
	"small_missions_page",
	"missions_hero",
	"mission_card",
	"helper_card",
	"offer_dialog",
	"mission_filters",
	"mission_examples",
	"missions_articles",
	"mission_categories",
	"mission_filter_pills",
	"mission_durations",
	"create_mission_page",
	"profile_page",
	"live_listings",
	"search_auto_widen",
	"application_cap",
	"application_quick_action",
	"i18n_fallback",
	"questions",
	"sit_detail",
	"mission_detail",
	"search_results",
	"entraide",
	"upload"
];
if (lazyNamespaces) {
	const reported = /* @__PURE__ */ new Set();
	i18n.onMissingNamespace = (ns, key) => {
		if (!lazyNamespaces.includes(ns) || reported.has(ns)) return;
		reported.add(ns);
		loadFullDictionary().then(() => i18n.emit("namespacesLoaded", ns)).catch(() => {
			reported.delete(ns);
		});
		import("./errorLogger-Da5MGSie.mjs").then((n) => n.t).then((n) => n.t).then((m) => m.reportError(/* @__PURE__ */ new Error(`i18n_namespace_fallback:${ns}`), {
			key,
			source: "i18n"
		})).catch(() => {});
	};
} else {
	setDictionaryGate(loadFullDictionary);
	loadFullDictionary().catch(() => {});
}
/**
* Monolingue français : il n'existe plus aucun dictionnaire à charger à la
* demande. Conservée pour son unique appelant (LangUrlSync), la fonction est
* volontairement sans effet.
*/
async function loadLanguage(_lng) {}
if (typeof document !== "undefined") {
	const apply = (lng) => {
		const code = SUPPORTED_LANGS.includes(lng) ? lng : "fr";
		document.documentElement.setAttribute("lang", code);
	};
	apply(i18n.language || "fr");
	i18n.on("languageChanged", apply);
}
Promise.resolve();
/**
* Lot perf 7 : liaison React du moteur léger (remplace react-i18next).
*
* useTranslation() rend { t, i18n, ready } (aussi lisible en tableau), et
* recharge le composant à chaque changement de langue, comme react-i18next
* (aucun rechargement à l'ajout d'un dictionnaire, même réglage par défaut).
* <Trans> lit une chaîne à balises numérotées (`<1>texte</1>`) et place
* chaque balise dans le composant fourni ; br, strong, i et p restent des
* balises HTML, toute autre balise reste du texte. Parité avec react-i18next
* vérifiée dans src/__tests__/perf7/.
*/
function useTranslation() {
	const [, rerender] = (0, import_react.useReducer)((n) => n + 1, 0);
	(0, import_react.useEffect)(() => {
		const onChange = () => rerender();
		i18n.on("languageChanged", onChange);
		i18n.on("namespacesLoaded", onChange);
		return () => {
			i18n.off("languageChanged", onChange);
			i18n.off("namespacesLoaded", onChange);
		};
	}, []);
	const lng = i18n.language;
	return (0, import_react.useMemo)(() => {
		const r = [
			i18n.t,
			i18n,
			true
		];
		r.t = i18n.t;
		r.i18n = i18n;
		r.ready = true;
		return r;
	}, [lng]);
}
var ENTITIES = {
	"&amp;": "&",
	"&#38;": "&",
	"&lt;": "<",
	"&#60;": "<",
	"&gt;": ">",
	"&#62;": ">",
	"&apos;": "'",
	"&#39;": "'",
	"&quot;": "\"",
	"&#34;": "\"",
	"&nbsp;": " ",
	"&#160;": " ",
	"&copy;": "©",
	"&#169;": "©",
	"&reg;": "®",
	"&#174;": "®",
	"&hellip;": "…",
	"&#8230;": "…",
	"&#x2F;": "/",
	"&#47;": "/"
};
var unescape = (s) => s.replace(/&(?:amp|#38|lt|#60|gt|#62|apos|#39|quot|#34|nbsp|#160|copy|#169|reg|#174|hellip|#8230|#x2F|#47);/g, (m) => ENTITIES[m] ?? m);
var KEEP_HTML = /* @__PURE__ */ new Set([
	"br",
	"strong",
	"i",
	"p"
]);
var TAG = /<(\/?)([a-zA-Z0-9]+)\s*(\/?)>/g;
function parse(str) {
	const root = {
		name: "",
		raw: "",
		self: false,
		children: []
	};
	const stack = [root];
	let last = 0;
	let m;
	TAG.lastIndex = 0;
	while (m = TAG.exec(str)) {
		if (m.index > last) stack[stack.length - 1].children.push(str.slice(last, m.index));
		last = TAG.lastIndex;
		const [raw, closing, name, selfClosing] = m;
		if (closing) {
			const top = stack[stack.length - 1];
			if (stack.length > 1 && top.name === name) stack.pop();
			else top.children.push(raw);
		} else {
			const node = {
				name,
				raw,
				self: !!selfClosing,
				children: []
			};
			stack[stack.length - 1].children.push(node);
			if (!selfClosing) stack.push(node);
		}
	}
	if (last < str.length) stack[stack.length - 1].children.push(str.slice(last));
	while (stack.length > 1) {
		const open = stack.pop();
		const parent = stack[stack.length - 1];
		const i = parent.children.indexOf(open);
		parent.children.splice(i, 1, open.raw, ...open.children);
	}
	return root.children;
}
function render(nodes, components, prefix) {
	return nodes.map((n, i) => {
		if (typeof n === "string") return unescape(n);
		const key = `${prefix}${i}`;
		const inner = render(n.children, components, `${key}-`);
		const comp = components ? components[n.name] : void 0;
		if ((0, import_react.isValidElement)(comp)) {
			const own = comp.props.children;
			return (0, import_react.cloneElement)(comp, { key }, ...inner.length ? inner : own !== void 0 ? [own] : []);
		}
		if (KEEP_HTML.has(n.name)) return (0, import_react.createElement)(n.name, { key }, ...inner.length ? inner : []);
		return (0, import_react.createElement)(import_react.Fragment, { key }, n.raw, ...inner, n.self ? null : `</${n.name}>`);
	});
}
function Trans({ i18nKey, values, components, count, defaults, t }) {
	const opts = { ...values ?? {} };
	if (count !== void 0) opts.count = count;
	if (defaults !== void 0) opts.defaultValue = defaults;
	const str = (t ?? i18n.t)(i18nKey, opts);
	return (0, import_react.createElement)(import_react.Fragment, null, ...render(parse(str), components, ""));
}
//#endregion
export { loadLanguage as a, i18n as i, SUPPORTED_LANGS as n, useTranslation as o, Trans as r, LANG_STORAGE_KEY as t };
