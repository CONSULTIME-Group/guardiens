import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { i as i18n, o as useTranslation } from "./react-DN1aXhBb.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { r as useHideBottomNav } from "./ChromeVisibility-CwQs55Sr.mjs";
import { o as finishUrl } from "./owner-departure-logic-ZV-uBsJ1.mjs";
import { c as PRESENCE_EXPECTED_LABELS, l as PRESENCE_EXPECTED_OPTIONS } from "./profileMatchingOptions-CXbqum9C.mjs";
import { n as readPublishVia } from "./formPrefill-BhGaO-Ai.mjs";
import { t as arrival_default } from "./arrival-BOGcuDM-.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ArrivalUI-CzfNv9UU.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot 1, parcours d'arrivée v2 : logique pure partagée par les écrans
* C1 à C4 et P1 à P4. Aucune lecture réseau ici, tout est testable.
*/
/** Destination `next` assainie (chemin interne seulement). */
function safeNext(raw, fallback = "/dashboard") {
	return raw && /^\/(?!\/|\\)/.test(raw) ? raw : fallback;
}
function mailboxFor(email) {
	const domain = (email.split("@")[1] ?? "").trim().toLowerCase();
	if (!domain) return null;
	const root = domain.split(".")[0];
	if (domain === "gmail.com" || domain === "googlemail.com") return {
		provider: "gmail",
		label: "Ouvrir Gmail",
		url: "https://mail.google.com"
	};
	if ([
		"outlook",
		"hotmail",
		"live"
	].includes(root) || domain === "msn.com") return {
		provider: "outlook",
		label: "Ouvrir Outlook",
		url: "https://outlook.live.com/mail"
	};
	if (root === "yahoo") return {
		provider: "yahoo",
		label: "Ouvrir Yahoo Mail",
		url: "https://mail.yahoo.com"
	};
	if (domain === "orange.fr" || domain === "wanadoo.fr") return {
		provider: "orange",
		label: "Ouvrir ma messagerie Orange",
		url: "https://mail.orange.fr"
	};
	if (domain === "free.fr") return {
		provider: "free",
		label: "Ouvrir ma messagerie Free",
		url: "https://zimbra.free.fr"
	};
	if (domain === "sfr.fr" || domain === "neuf.fr") return {
		provider: "sfr",
		label: "Ouvrir ma messagerie SFR",
		url: "https://webmail.sfr.fr"
	};
	if (domain === "laposte.net") return {
		provider: "laposte",
		label: "Ouvrir ma messagerie La Poste",
		url: "https://www.laposte.net/accueil"
	};
	if (domain === "icloud.com" || domain === "me.com") return {
		provider: "icloud",
		label: "Ouvrir iCloud Mail",
		url: "https://www.icloud.com/mail"
	};
	return null;
}
/** Fin de chaque période (dernier jour utile), pour masquer celles déjà passées. */
var PERIOD_END = {
	noel: "2027-01-03",
	hiver: "2027-03-08",
	printemps: "2027-05-09",
	ete: "2027-08-31"
};
var PERIOD_LABEL = {
	noel: "Noël et jour de l'an",
	hiver: "Vacances d'hiver",
	printemps: "Printemps",
	ete: "Été"
};
/** Les trois prochaines périodes encore à venir, dans l'ordre de l'année. */
function upcomingPeriods(today) {
	return [
		"noel",
		"hiver",
		"printemps",
		"ete"
	].filter((p) => PERIOD_END[p] >= today).slice(0, 3);
}
/**
* Lot VIA1 (14/12/2026) : origine de publication (?via=) portée par la
* redirection d'origine (« Publier ma garde » d'une page ville, d'un guide, de
* /annonces ou de /recherche-gardiens, pour un visiteur qui s'inscrit).
*/
function publishViaFromNext(next) {
	if (!next) return null;
	const q = next.indexOf("?");
	if (q < 0) return null;
	return readPublishVia(new URLSearchParams(next.slice(q + 1).split("#")[0]));
}
/**
* Lien de P2 : mêmes valeurs et mêmes dates que finishUrl, plus source=signup.
* Lot VIA1 : l'origine de publication suit, sinon sit_publish_succeeded la perd
* (mesure J+28 des pages villes du 14/12/2026).
*/
function arrivalCreateUrl(period, via = null) {
	const base = period ? `${finishUrl(period)}&source=signup` : "/sits/create?express=1&source=signup";
	return via ? `${base}&via=${via}` : base;
}
var PROXIMITY_RADII = [
	20,
	30,
	50
];
/** 20 km, élargi à 30 puis 50 si moins de 5 gardiens ; null si 0 à 50 km. */
async function resolveProximity(count) {
	let last = {
		count: 0,
		radius: 50
	};
	for (const r of PROXIMITY_RADII) {
		const n = await count(r);
		last = {
			count: n,
			radius: r
		};
		if (n >= 5) return last;
	}
	return last.count > 0 ? last : null;
}
/** Libellés de la maquette → valeurs existantes de PRESENCE_EXPECTED_OPTIONS. */
var ARRIVAL_PRESENCE_OPTIONS = PRESENCE_EXPECTED_OPTIONS.map((value) => ({
	value,
	label: PRESENCE_EXPECTED_LABELS[value]
}));
var ARRIVAL_MAIN_LANGUAGES = [
	"Français",
	"Anglais",
	"Espagnol"
];
var welcomeUsesOrder = (entraideFirst) => entraideFirst ? [
	"entraide",
	"gardes",
	"projets"
] : [
	"gardes",
	"entraide",
	"projets"
];
/** P1 sautée si prénom, commune et logement existent déjà. */
var canSkipP1 = (o) => (o.firstName ?? "").trim().length >= 2 && (o.city ?? "").trim().length > 0 && o.hasProperty;
/**
* Intention écrite en C4 : entraide si choisie en C1, sinon le rôle.
* Lot INS1 étape 1 (12/11/2026) : un double rôle suit le parcours
* propriétaire d'abord (priorité aux annonces de garde), l'autre parcours lui
* est proposé ensuite. Avant, il partait sans intention droit vers /sits/create.
*/
function arrivalIntentFor(role, entraide) {
	if (entraide) return "entraide";
	return role === "owner" || role === "both" ? "owner" : role === "sitter" ? "sitter" : null;
}
var DEFAULT_NEXTS = [
	"/dashboard",
	"/sits/create?source=signup",
	"/"
];
/** Vrai si `next` est une redirection d'origine (ex. /annonces/<id>), pas une destination par défaut. */
function isExplicitNext(next) {
	if (!next) return false;
	return !DEFAULT_NEXTS.includes(next) && !/^\/(bienvenue|arrivee|onboarding)(\/|\?|$)/.test(next);
}
function arrivalUrl(path, c) {
	const q = new URLSearchParams({ flow: c.flow });
	if (c.next) q.set("next", c.next);
	if (c.sit) q.set("sit", c.sit);
	if (c.aide) q.set("aide", "1");
	return `${path}?${q.toString()}`;
}
function readCarry(p, fallbackFlow = "sitter") {
	const f = p.get("flow");
	const flow = f === "owner" || f === "entraide" || f === "sitter" ? f : fallbackFlow;
	const rawNext = p.get("next");
	return {
		flow,
		next: rawNext ? safeNext(rawNext) : null,
		sit: p.get("sit"),
		aide: p.get("aide") === "1"
	};
}
/** C4 « Faisons connaissance » : destination selon l'intention. */
function afterWelcome(intent, next) {
	if (!intent) return next;
	if (intent === "owner") return `/arrivee/vous?next=${encodeURIComponent(next)}`;
	return arrivalUrl("/arrivee/vous", {
		flow: intent,
		next: isExplicitNext(next) ? next : null
	});
}
/** G1 sautée si prénom et commune existent déjà. */
var canSkipG1 = (o) => (o.firstName ?? "").trim().length >= 2 && (o.city ?? "").trim().length > 0;
/** Après G1 : G2 pour un gardien, redirection d'origine ou E1 pour l'entraide. */
function afterG1(c) {
	if (c.flow === "entraide") return c.next ?? "/arrivee/entraide";
	return arrivalUrl("/arrivee/garder", c);
}
/** Après G3 : redirection d'origine pour un gardien, G4 sinon ; propriétaire : G4 si coup de main, sinon N1. */
function afterG3(c) {
	if (c.flow === "owner") return c.aide ? arrivalUrl("/arrivee/savoir-faire", c) : arrivalUrl("/arrivee/application", c);
	if (c.next) return c.next;
	return arrivalUrl("/arrivee/savoir-faire", c);
}
var afterG4 = (c) => arrivalUrl("/arrivee/application", c);
/** Après N1 : premier pas pour un gardien, l'annonce ou le tableau de bord pour un propriétaire. */
function afterN1(c) {
	if (c.flow === "owner") return c.sit ? `/sits/${c.sit}` : "/dashboard";
	if (c.flow === "entraide") return c.next ?? "/arrivee/entraide";
	return c.next ?? "/arrivee/premier-pas";
}
/** P4 du lot 1 : « Garder » vers G2 puis G3, « Coup de main » vers G4. */
function alsoNextSteps(o) {
	const c = {
		flow: "owner",
		sit: o.sit,
		aide: o.coupDeMain
	};
	if (o.garder) return arrivalUrl("/arrivee/garder", c);
	return arrivalUrl("/arrivee/savoir-faire", c);
}
var ARRIVAL_ANIMALS = [
	"Tous",
	"Chiens",
	"Chats",
	"Chevaux",
	"Oiseaux",
	"Animaux de ferme",
	"NAC"
];
/** « Tous » coche l'ensemble ; décocher une espèce retire « Tous ». */
function toggleAnimals(current, next) {
	const addedAll = next.includes("Tous") && !current.includes("Tous");
	const removedAll = !next.includes("Tous") && current.includes("Tous");
	if (addedAll) return [...ARRIVAL_ANIMALS];
	if (removedAll) return [];
	const species = ARRIVAL_ANIMALS.filter((a) => a !== "Tous");
	if (current.includes("Tous") && next.length < current.length) return next.filter((a) => a !== "Tous");
	return species.every((s) => next.includes(s)) ? [...ARRIVAL_ANIMALS] : next;
}
var ARRIVAL_WORK_OPTIONS = [
	{
		value: "full_remote",
		label: "Sur place, en télétravail toute la journée"
	},
	{
		value: "partial_remote",
		label: "En télétravail une partie de la journée"
	},
	{
		value: "on_site",
		label: "Sur place et disponible toute la journée"
	},
	{
		value: "out_daytime",
		label: "Dehors la journée, là le soir et la nuit"
	},
	{
		value: "flexible",
		label: "Je m'adapte au rythme de la maison"
	}
];
var ARRIVAL_SITTER_TYPE_OPTIONS = [
	{
		value: "Solo",
		label: "Seul·e"
	},
	{
		value: "Couple",
		label: "En couple"
	},
	{
		value: "Famille",
		label: "En famille"
	},
	{
		value: "Retraité",
		label: "À la retraite"
	}
];
var ARRIVAL_SITTER_LANGUAGES = [
	"Français",
	"Anglais",
	"Espagnol",
	"Italien",
	"Allemand"
];
var N1_PENDING_KEY = "guardiens_arrival_n1_pending";
function n1Mode(o) {
	if (o.support === "unsupported" || o.subscribed) return "skip";
	return o.support === "ios-install" ? "ios-install" : "activate";
}
/** Trie par distance (sans coordonnée en dernier), n'élimine jamais. */
function pickFirstSteps(sits, radiusKm = 30) {
	const sorted = [...sits].sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity));
	const near = sorted.filter((s) => s.distanceKm != null && s.distanceKm <= radiusKm);
	return {
		hasNear: near.length > 0,
		best: near[0] ?? null,
		nearCount: near.length,
		total: sits.length,
		closest: sorted.slice(0, 2)
	};
}
/** Nombre d'étapes pour atteindre le seuil de candidature (les plus lourdes d'abord). */
function stepsToReach(score, missingPoints, threshold) {
	if (score >= threshold) return 0;
	let s = score;
	let n = 0;
	for (const p of [...missingPoints].sort((a, b) => b - a)) {
		s += p;
		n++;
		if (s >= threshold) return n;
	}
	return n;
}
/** Catégories de besoin servies par chaque famille de savoir-faire du profil. */
var SKILL_TO_MISSION = {
	animaux: ["animals"],
	jardin: ["garden"],
	coups_de_main: [
		"house",
		"errand",
		"transport"
	],
	competences: ["skills", "company"]
};
function missionCategoriesFor(skillCategories) {
	return new Set(skillCategories.flatMap((k) => SKILL_TO_MISSION[k] ?? []));
}
/**
* Besoins ouverts dans le rayon : ceux qui correspondent aux choix de la
* personne d'abord, puis les plus proches. On trie, on n'élimine que la distance.
*/
function pickNearbyNeeds(needs, skillCategories, radiusKm = 30, max = 3) {
	const wanted = missionCategoriesFor(skillCategories);
	const match = (n) => n.category && wanted.has(n.category) ? 0 : 1;
	return needs.filter((n) => n.distanceKm != null && n.distanceKm <= radiusKm).sort((a, b) => match(a) - match(b) || a.distanceKm - b.distanceKm).slice(0, max);
}
/** Phrase de proposition écrite d'après les savoir-faire choisis (200 caractères au plus). */
function helpOfferPhrase(competences, max = 200) {
	const lead = "Je donne volontiers un coup de main près de chez moi";
	const items = [];
	for (const c of competences.map((x) => x.trim()).filter(Boolean)) {
		const item = c.charAt(0).toLowerCase() + c.slice(1);
		const next = [...items, item];
		if (`${lead} : ${next.length > 1 ? `${next.slice(0, -1).join(", ")} et ${next[next.length - 1]}` : next[0]}.`.length > max) break;
		items.push(item);
	}
	if (!items.length) return `${lead}.`;
	return `${lead} : ${items.length > 1 ? `${items.slice(0, -1).join(", ")} et ${items[items.length - 1]}` : items[0]}.`;
}
/**
* Lot 1, parcours d'arrivée v2 : briques communes des écrans C1 à P4.
* Chargées à la demande avec les écrans, jamais dans l'entrée.
*/
if (!i18n.exists?.("arrival.c1.title")) i18n.addResourceBundle?.("fr", "common", { arrival: arrival_default }, true, true);
var useArrivalT = () => useTranslation().t;
function trackArrival(kind, step) {
	trackEvent(kind === "viewed" ? "arrival_step_viewed" : "arrival_step_completed", {
		source: "arrival",
		metadata: { step }
	});
}
/** Émet arrival_step_viewed une seule fois au montage. */
function useArrivalViewed(step, enabled = true) {
	const done = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (!enabled || done.current) return;
		done.current = true;
		trackArrival("viewed", step);
	}, [step, enabled]);
}
function Eyebrow({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "arrival-eyebrow",
		children
	});
}
function Gouache({ src, className = "", size = 160 }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src,
		alt: "",
		"aria-hidden": "true",
		width: size,
		height: size,
		loading: "eager",
		className: `illustration-blend mx-auto object-contain ${className}`,
		style: {
			width: size,
			height: "auto"
		}
	});
}
var OWNER_STEPS = [
	"you",
	"departure",
	"listing",
	"affinities"
];
var SITTER_STEPS = [
	"you",
	"affinities",
	"skills",
	"first"
];
var ENTRAIDE_STEPS = ["you", "first"];
function StepBar({ keys, current, ns }) {
	const t = useArrivalT();
	const idx = keys.indexOf(current);
	const cols = { gridTemplateColumns: `repeat(${keys.length}, 1fr)` };
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-1.5",
		"aria-label": t(`arrival.${ns}.${current}`),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "arrival-stepbar",
			style: cols,
			children: keys.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { "data-done": i <= idx ? "true" : "false" }, s))
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
			className: "grid gap-1.5 text-[11px] text-muted-foreground",
			style: cols,
			children: keys.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
				className: i === idx ? "font-semibold text-foreground" : "",
				"aria-current": i === idx ? "step" : void 0,
				children: t(`arrival.${ns}.${s}`)
			}, s))
		})]
	});
}
var OwnerStepBar = ({ current }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StepBar, {
	keys: OWNER_STEPS,
	current,
	ns: "steps"
});
function ArrivalShell({ header, children, stepBar, sitterStep, wide = false }) {
	useHideBottomNav(true);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "arrival-root min-h-screen min-w-0",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `mx-auto w-full max-w-md px-5 pb-16 pt-6 space-y-6${wide ? " lg:max-w-[1120px]" : ""}`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-center text-sm text-muted-foreground",
					children: header
				}),
				stepBar && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerStepBar, { current: stepBar }),
				sitterStep && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: wide ? "lg:max-w-[520px]" : void 0,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StepBar, {
						keys: sitterStep.entraide ? ENTRAIDE_STEPS : SITTER_STEPS,
						current: sitterStep.current,
						ns: "steps_sitter"
					})
				}),
				children
			]
		})
	});
}
/** Envoi de l'avatar, même chemin que la modale d'accueil (bucket avatars). */
async function uploadAvatar(userId, original) {
	const { compressAvatarFile } = await import("./compressImage-BmVg-5mv.mjs").then((n) => n.o).then((n) => n.o);
	const file = await compressAvatarFile(original);
	const path = `${userId}/avatar.${(file.name.split(".").pop() || "jpg").toLowerCase()}`;
	const { error } = await supabase.storage.from("avatars").upload(path, file, {
		upsert: true,
		contentType: file.type || void 0
	});
	if (error) throw error;
	const url = `${supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl}?t=${Date.now()}`;
	const { error: e2 } = await supabase.from("profiles").update({ avatar_url: url }).eq("id", userId);
	if (e2) throw e2;
	return url;
}
/** Choix multiple : bouton type="button" avec aria-pressed. */
function MultiChoice({ options, value, onChange, label }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
		className: "space-y-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
			className: "text-sm font-medium mb-2",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex flex-wrap gap-2",
			children: options.map((o) => {
				const on = value.includes(o.value);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-pressed": on,
					className: "arrival-choice",
					onClick: () => onChange(on ? value.filter((x) => x !== o.value) : [...value, o.value]),
					children: o.label
				}, o.value);
			})
		})]
	});
}
/** Choix unique : radiogroup. */
function SingleChoice({ options, value, onChange, label, id }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			id: `${id}-label`,
			className: "text-sm font-medium",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			role: "radiogroup",
			"aria-labelledby": `${id}-label`,
			className: "flex flex-wrap gap-2",
			children: options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				role: "radio",
				"aria-checked": value === o.value,
				className: "arrival-choice",
				onClick: () => onChange(o.value),
				children: o.label
			}, o.value))
		})]
	});
}
function SaveError({ show }) {
	const t = useArrivalT();
	if (!show) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		role: "alert",
		className: "text-sm text-destructive",
		children: t("arrival.error_save")
	});
}
//#endregion
export { pickNearbyNeeds as A, useArrivalT as B, arrivalUrl as C, mailboxFor as D, helpOfferPhrase as E, stepsToReach as F, welcomeUsesOrder as H, toggleAnimals as I, trackArrival as L, readCarry as M, resolveProximity as N, n1Mode as O, safeNext as P, upcomingPeriods as R, arrivalIntentFor as S, canSkipP1 as T, useArrivalViewed as V, afterG4 as _, ARRIVAL_SITTER_TYPE_OPTIONS as a, alsoNextSteps as b, Eyebrow as c, N1_PENDING_KEY as d, PERIOD_LABEL as f, afterG3 as g, afterG1 as h, ARRIVAL_SITTER_LANGUAGES as i, publishViaFromNext as j, pickFirstSteps as k, Gouache as l, SingleChoice as m, ARRIVAL_MAIN_LANGUAGES as n, ARRIVAL_WORK_OPTIONS as o, SaveError as p, ARRIVAL_PRESENCE_OPTIONS as r, ArrivalShell as s, ARRIVAL_ANIMALS as t, MultiChoice as u, afterN1 as v, canSkipG1 as w, arrivalCreateUrl as x, afterWelcome as y, uploadAvatar as z };
