import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { s as currentDressing, t as SEASON_ART } from "./seasonDressing-B0pn6uBm.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/HeroSnow-C6A4b8sn.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot SAIS2 (13/12/2026, maquette Claude Design « v3 », « Go » de Jérémie) :
* neige lente sur le hero de l'accueil et congère peinte à son bord bas,
* pendant la saison d'hiver. Décor pur : aucun texte, aucune interaction,
* caché aux lecteurs d'écran. La neige ne bouge que par transform (aucun
* recalcul de mise en page) et disparaît en mouvement réduit ; la congère reste.
* La même couche (SnowLayer) et la même congère servent au pied de page public
* et à la gouache de la carte « Cet hiver ».
*/
/** Suite pseudo-aléatoire fixe : le même rendu à chaque visite, sans tirage au hasard. */
function flakes(count, seed) {
	let state = seed;
	const next = () => {
		state = (state * 1103515245 + 12345) % 2147483648;
		return state / 2147483648;
	};
	return Array.from({ length: count }, (_, index) => {
		const left = Math.round((index + next() * .8) / count * 1e3) / 10;
		const size = 3 + Math.round(next() * 4);
		const duration = 11 + Math.round(next() * 11);
		return [
			left,
			size,
			duration,
			-Math.round(next() * duration),
			Math.round((next() - .5) * 36),
			.5 + Math.round(next() * 4) / 10
		];
	});
}
/** Flocons du hero : position (%), taille (px), durée (s), retard (s), dérive (px), opacité. « Plus de neige » (Jérémie, 13/12) : 34 flocons. */
var HERO_SNOWFLAKES = flakes(34, 7);
/**
* Couche de neige qui tombe, à poser dans un bloc en position relative et
* overflow hidden, sur un fond assez sombre pour la voir (photo, gouache, pied
* de page). Les styles vivent dans src/index.css (.hero-snow, .hero-flake).
*/
function SnowLayer({ count = 12, seed = 3, fall = "110vh", className = "", testId = "snow-layer", tone = "white" }) {
	const list = count === HERO_SNOWFLAKES.length && seed === 7 ? HERO_SNOWFLAKES : flakes(count, seed);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		"aria-hidden": "true",
		"data-testid": testId,
		className: `hero-snow pointer-events-none absolute inset-0 overflow-hidden ${className}`,
		style: { ["--flake-fall"]: fall },
		children: list.map(([left, size, duration, delay, drift, opacity], index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: tone === "frost" ? "hero-flake hero-flake-frost" : "hero-flake",
			style: {
				left: `${left}%`,
				width: tone === "frost" ? Math.max(2, size - 2) : size,
				height: tone === "frost" ? Math.max(2, size - 2) : size,
				opacity: tone === "frost" ? opacity * .8 : opacity,
				animationDuration: `${duration}s`,
				animationDelay: `${delay}s`,
				["--flake-drift"]: `${drift}px`
			}
		}, index))
	});
}
function HeroSnow() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SnowLayer, {
		count: HERO_SNOWFLAKES.length,
		seed: 7,
		className: "z-[4]",
		testId: "hero-snow"
	});
}
/** Congère peinte, au bord bas du hero : elle remplace le bord droit entre la photo et la bande des chiffres. */
/**
* Lot SAIS4 (13/12/2026, « je veux que tu épaississes les congères », constat
* sur l'écran d'ordinateur de Jérémie : l'image étirée sur la largeur ne
* montrait plus que deux crêtes isolées) : la congère est une bande à hauteur
* fixe, répétée sans raccord (tuile et son miroir), collée au bord bas de son bloc.
*/
function Snowdrift({ season, className = "", testId = "snowdrift", edge = "bottom" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		"aria-hidden": "true",
		"data-testid": testId,
		className: `pointer-events-none absolute inset-x-0 select-none bg-repeat-x ${edge === "bottom" ? "-bottom-[2px]" : "top-[3px] -translate-y-full"} ${className}`,
		style: {
			backgroundImage: `url(${SEASON_ART[season].congereTuile.src})`,
			backgroundSize: "auto 100%",
			backgroundPosition: "center bottom"
		}
	});
}
/** Congère du hero de l'accueil : 60 px au téléphone, 62 px à l'ordinateur (les onglets des scènes sont à 67 px du bord sur un écran peu haut), 104 px sur un écran haut. */
function HeroSnowdrift({ season, className = "h-[60px] md:h-[62px] [@media(min-width:768px)_and_(min-height:900px)]:h-[104px]" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Snowdrift, {
		season,
		className: `z-[5] ${className}`,
		testId: "hero-snowdrift"
	});
}
/**
* Lot SAIS3 (13/12/2026, « toutes les pages doivent être habillées pour les
* saisons » de Jérémie) : habillage de l'en-tête de l'espace membre au
* téléphone, donc de toutes les pages connectées : quelques flocons givrés et
* la congère couchée sur le bord bas de la barre. Décor pur, sous le contenu
* de la barre, thème clair. Ne rend rien hors saison.
*/
function MemberTopBarSeason() {
	const [dressing] = (0, import_react.useState)(() => currentDressing());
	if (!dressing) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"aria-hidden": "true",
		"data-testid": "member-topbar-season",
		className: "pointer-events-none absolute inset-0 overflow-hidden dark:hidden",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SnowLayer, {
			count: 9,
			seed: 21,
			fall: "70px",
			tone: "frost",
			testId: "member-topbar-snow"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Snowdrift, {
			season: dressing,
			className: "h-[30px] md:h-[36px]",
			testId: "member-topbar-drift"
		})]
	});
}
/**
* Lot SAIS3 : pied de la barre latérale de l'espace membre, à l'ordinateur :
* sapins peints et congère, au-dessus du bouton de retour d'expérience, et
* flocons givrés sur toute la colonne. Thème clair. Ne rend rien hors saison.
*/
function MemberSidebarSeason() {
	const [dressing] = (0, import_react.useState)(() => currentDressing());
	if (!dressing) return null;
	const firs = SEASON_ART[dressing].greeting;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"aria-hidden": "true",
		"data-testid": "member-sidebar-season",
		className: "pointer-events-none relative h-[104px] flex-none overflow-hidden dark:hidden",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: firs.src,
			alt: "",
			width: firs.width,
			height: firs.height,
			loading: "lazy",
			decoding: "async",
			className: "absolute bottom-[22px] left-1/2 h-auto w-[210px] -translate-x-1/2 select-none"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Snowdrift, {
			season: dressing,
			className: "h-[40px]",
			testId: "member-sidebar-drift"
		})]
	});
}
function MemberSidebarSnow() {
	const [dressing] = (0, import_react.useState)(() => currentDressing());
	if (!dressing) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SnowLayer, {
		count: 10,
		seed: 29,
		fall: "100vh",
		tone: "frost",
		className: "dark:hidden",
		testId: "member-sidebar-snow"
	});
}
//#endregion
export { MemberTopBarSeason as a, MemberSidebarSnow as i, HeroSnowdrift as n, SnowLayer as o, MemberSidebarSeason as r, Snowdrift as s, HeroSnow as t };
