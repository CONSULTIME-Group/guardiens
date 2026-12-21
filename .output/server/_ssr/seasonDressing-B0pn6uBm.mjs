//#region node_modules/.nitro/vite/services/ssr/assets/seasonDressing-B0pn6uBm.js
var DRESSING_PREVIEW_KEY = "guardiens_dressing_preview";
var VALUES = ["hiver", "off"];
function readDressingPreview() {
	if (typeof window === "undefined") return void 0;
	try {
		const param = new URLSearchParams(window.location.search).get("saison");
		if (param && VALUES.includes(param)) window.sessionStorage.setItem(DRESSING_PREVIEW_KEY, param);
		const stored = window.sessionStorage.getItem(DRESSING_PREVIEW_KEY);
		if (stored && VALUES.includes(stored)) return stored;
	} catch {}
}
function parisMonthDay(now) {
	const parts = new Intl.DateTimeFormat("fr-FR", {
		timeZone: "Europe/Paris",
		month: "numeric",
		day: "numeric"
	}).formatToParts(now);
	return {
		month: Number(parts.find((p) => p.type === "month")?.value),
		day: Number(parts.find((p) => p.type === "day")?.value)
	};
}
/** Vrai du 1er décembre au 21 mars inclus, heure de Paris. */
function isWinterWindow(now = /* @__PURE__ */ new Date()) {
	const { month, day } = parisMonthDay(now);
	return month === 12 || month === 1 || month === 2 || month === 3 && day <= 21;
}
/** Saison du calendrier, sans aperçu ni interrupteur. */
function dressingForDate(now = /* @__PURE__ */ new Date()) {
	return isWinterWindow(now) ? "hiver" : null;
}
function currentDressing(now = /* @__PURE__ */ new Date(), live = true) {
	const preview = readDressingPreview();
	if (preview === "off") return null;
	if (preview) return preview;
	return live ? dressingForDate(now) : null;
}
/** Pose data-season sur <html>. Appelé une fois au démarrage. */
function applySeasonDressing(doc = document, now = /* @__PURE__ */ new Date()) {
	const dressing = currentDressing(now);
	if (dressing) doc.documentElement.dataset.season = dressing;
	else delete doc.documentElement.dataset.season;
	return dressing;
}
var SEASON_GREETINGS = { hiver: "Bel hiver à vous, au chaud ou sur les pistes." };
var SEASON_SIGNATURE = "Jérémie et Elisa";
/** Aquarelles de saison (public/saison), largeur et hauteur du fichier. */
var SEASON_ART = { hiver: {
	greeting: {
		src: "/saison/hiver-sapins.webp",
		width: 520,
		height: 152
	},
	gardes: {
		src: "/saison/hiver-chalet.webp",
		width: 320,
		height: 286
	},
	entraide: {
		src: "/saison/hiver-entraide.webp",
		width: 240,
		height: 244
	},
	sorties: {
		src: "/saison/hiver-sortie.webp",
		width: 240,
		height: 195
	},
	balades: {
		src: "/saison/hiver-balade.webp",
		width: 251,
		height: 400
	},
	skis: {
		src: "/saison/hiver-skis.webp",
		width: 177,
		height: 300
	},
	arrivee: {
		src: "/saison/hiver-arrivee.webp",
		width: 340,
		height: 368
	},
	congere: {
		src: "/saison/hiver-congere.webp",
		width: 1344,
		height: 151
	},
	/** Lot SAIS4 : congère et son miroir, bord à bord, pour la répéter sans raccord à hauteur fixe. */
	congereTuile: {
		src: "/saison/hiver-congere-tuile.webp",
		width: 2e3,
		height: 112
	}
} };
/** Lot SAIS2 : gouaches de saison des cartes d'accueil de l'espace membre (480 × 480). */
var SEASON_COCKPIT_ART = { hiver: {
	sitterAvailable: "/saison/cockpit-gardien.webp",
	sitterWaiting: "/saison/cockpit-indispo.webp",
	owner: "/saison/cockpit-proprio.webp"
} };
/** Gouache d'une carte d'accueil : celle de la saison, sinon celle de toujours. */
function seasonalCockpitArt(slot, fallback, dressing = currentDressing()) {
	return dressing ? SEASON_COCKPIT_ART[dressing][slot] : fallback;
}
/** Aquarelle d'un usage ou d'un moment : celle de la saison, sinon celle de toujours. */
function seasonalArt(key, fallback, dressing = currentDressing()) {
	return dressing ? SEASON_ART[dressing][key].src : fallback;
}
/**
* Lot SAIS2 : carte « Cet hiver » de l'espace membre. Elle pousse l'action du
* rôle (priorité produit : plus d'annonces publiées, gardes d'abord).
*/
var SEASON_MEMBER_CARD = { hiver: {
	eyebrow: "Cet hiver",
	sitter: {
		title: "Des gardes à la montagne et au coin du feu",
		text: null,
		cta: {
			label: "Voir les gardes ouvertes",
			to: "/annonces"
		}
	},
	owner: {
		title: "Vous partez à la neige ?",
		text: "Publiez vos dates : les gardiens à proximité vous écrivent.",
		cta: {
			label: "Publier mon annonce",
			to: "/sits/create"
		}
	}
} };
/**
* Lot SAIS3 : aquarelles de saison des écrans vides partagés (EmptyState),
* détourées, en 384 et 640 px (public/saison/vides). Thème clair seulement.
*/
var SEASON_EMPTY_ART = { hiver: {
	sleepingCat: "chat",
	emptyMailbox: "boite",
	walkingDog: "balade",
	emptyCalendar: "calendrier",
	heartBookmark: "lettre",
	sitterReady: "depart",
	quietLeaf: "branche"
} };
function seasonalEmptyArt(key, dressing = currentDressing()) {
	if (!dressing) return null;
	const base = `/saison/vides/${dressing}-${SEASON_EMPTY_ART[dressing][key]}`;
	return {
		src: `${base}-384.webp`,
		srcSet: `${base}-384.webp 384w, ${base}-640.webp 640w`
	};
}
//#endregion
export { SEASON_SIGNATURE as a, seasonalArt as c, SEASON_MEMBER_CARD as i, seasonalCockpitArt as l, SEASON_COCKPIT_ART as n, applySeasonDressing as o, SEASON_GREETINGS as r, currentDressing as s, SEASON_ART as t, seasonalEmptyArt as u };
