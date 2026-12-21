import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as __exportAll } from "./heroBank-Cw4tEII8.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { a as useMyGrade, i as useKeysEnabled, o as useMyQuests } from "./useKeysGrades-Bz7u7-47.mjs";
import { d as gradeTitle, o as emblemSrc } from "./keysGrades-guDFvJqy.mjs";
import { E as nextGradeShort, n as CARNET_LABEL, r as CARNET_PATH, x as gradeProgress } from "./keysCarnet-CUhKZgy4.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Carnet-vthtaUPZ.js
var import_jsx_runtime = require_jsx_runtime();
var PLACEHOLDER = /\{([a-z_]+)\}/g;
/** Lien de la quête ; un repère sans valeur rend null (la quête s'affiche sans bouton). */
function questHref(quest) {
	const ctx = quest.context ?? {};
	let missing = false;
	const href = quest.cta_href.replace(PLACEHOLDER, (_m, key) => {
		const v = ctx[key];
		if (typeof v !== "string" || !v) {
			missing = true;
			return "";
		}
		return encodeURIComponent(v);
	});
	return missing ? null : href;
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
function parseDay(iso) {
	if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
	const [y, m, d] = iso.split("-").map(Number);
	const date = new Date(Date.UTC(y, m - 1, d));
	return Number.isNaN(date.getTime()) ? null : date;
}
/** « 26 décembre », « 1er janvier ». */
function dayMonth(iso) {
	const d = parseDay(iso);
	if (!d) return null;
	const n = d.getUTCDate();
	return `${n === 1 ? "1er" : n} ${MONTHS[d.getUTCMonth()]}`;
}
/** « du 26 au 30 décembre », « du 28 décembre au 3 janvier ». */
function periodLabel(start, end) {
	const s = parseDay(start);
	const e = parseDay(end);
	if (!s || !e) return null;
	if (s.getUTCMonth() === e.getUTCMonth() && s.getUTCFullYear() === e.getUTCFullYear()) {
		const n = s.getUTCDate();
		return `du ${n === 1 ? "1er" : n} au ${dayMonth(end)}`;
	}
	return `du ${dayMonth(start)} au ${dayMonth(end)}`;
}
function cityName(raw) {
	const c = (raw ?? "").trim();
	if (!c) return null;
	if (c === c.toLowerCase() || c === c.toUpperCase()) return c.toLowerCase().replace(/(^|[\s'-])(\p{L})/gu, (_m, sep, ch) => sep + ch.toUpperCase());
	return c;
}
/** Phrase de la quête : propre au contexte quand il le permet, sinon celle du catalogue. */
function questWhy(quest) {
	const ctx = quest.context ?? {};
	const city = cityName(ctx.city);
	switch (quest.code) {
		case "postuler": {
			const period = periodLabel(ctx.start_date, ctx.end_date);
			if (!city) break;
			const where = typeof ctx.distance_km === "number" && ctx.distance_km >= 1 ? `Une garde à ${city}, à ${ctx.distance_km} km de chez vous` : `Une garde à ${city}, tout près de chez vous`;
			return period ? `${where}, ${period}.` : `${where}.`;
		}
		case "repondre_candidats": {
			const n = typeof ctx.count === "number" && ctx.count > 0 ? ctx.count : null;
			if (!n) break;
			return `${n > 1 ? `${n} candidatures attendent votre réponse` : "Une candidature attend votre réponse"}. Une réponse sous 72 heures rassure les gardiens qui ont postulé.`;
		}
		case "repondre_question": {
			const title = (ctx.title ?? "").trim();
			if (!title) break;
			return city ? `« ${title} », une question posée à ${city}.` : `« ${title} », une question posée près de chez vous.`;
		}
		case "repondre_besoin": {
			const title = (ctx.title ?? "").trim();
			if (!title) break;
			return city ? `« ${title} », à ${city}.` : `« ${title} ».`;
		}
		case "repondre_invitation": {
			const who = (ctx.owner_first_name ?? "").trim();
			if (!who) break;
			return city ? `${who} vous invite à candidater pour sa garde à ${city}. Postulez, ou dites que vous n'êtes pas disponible.` : `${who} vous invite à candidater pour sa garde. Postulez, ou dites que vous n'êtes pas disponible.`;
		}
		case "mener_coup_de_main": {
			const title = (ctx.title ?? "").trim();
			if (!title) break;
			return `« ${title} » : une fois le coup de main fait, l'auteur du besoin le marque terminé et il compte pour vous deux.`;
		}
		case "partager_balade":
			if (!city) break;
			return `Le parcours que vous aimez faire avec un chien rejoint le guide de ${city}, après relecture.`;
		case "rejoindre_sortie": {
			const title = (ctx.title ?? "").trim();
			if (!title) break;
			return city ? `« ${title} », à ${city}.` : `« ${title} ».`;
		}
	}
	return quest.why;
}
/** Les quêtes sont attribuées : elles remplacent « Votre prochain geste » de « Vos clés ». */
function hasQuests(data) {
	return !!data && Array.isArray(data.quests) && data.quests.length > 0;
}
/**
* Lot CLE8 (10/12/2026, maquette « Proposition du 10/12 : annonce et carnet »,
* « ok go tout » de Jérémie) : le carnet des clés.
*
* - KeysHeaderChip : la pastille « Mes récompenses » de l'en-tête téléphone (clé du grade,
*   anneau de progression), visible partout pour un membre connecté.
* - KeysCarnetBand : le bandeau unique du tableau de bord (remplace « Vos
*   clés » et « Votre coin »).
* - KeysWeekIdea : une seule idée de la semaine sur le tableau de bord
*   (remplace « Vos quêtes de la semaine »), les autres dans le carnet.
* - Lot CLE9 (10/12/2026, maquette v2 « Mes récompenses, en trois temps ») :
*   KeysIdentityBits (grade et clé dans la carte d'identité de la barre
*   latérale) et CarnetSection (cadre des cartes). La page elle-même est dans
*   Rewards.tsx.
*
* Tout est rendu drapeau keys_enabled ouvert, ou pour un compte admin (recette).
*/
var Carnet_exports = /* @__PURE__ */ __exportAll({
	BROWN: () => BROWN,
	CarnetSection: () => CarnetSection,
	GOLD: () => GOLD,
	KeysCarnetBand: () => KeysCarnetBand,
	KeysIdentityBits: () => KeysIdentityBits,
	PAPER: () => PAPER,
	TORN_BOTTOM: () => TORN_BOTTOM,
	sortedQuests: () => sortedQuests,
	useCarnet: () => useCarnet
});
/** Bord bas déchiré d'une page de carnet. */
var TORN_BOTTOM = "polygon(0 0, 100% 0, 100% 96%, 93% 99%, 86% 96.8%, 78% 99.4%, 70% 97.2%, 61% 99.3%, 53% 96.9%, 45% 99.1%, 37% 97.2%, 28% 99.4%, 20% 97.3%, 11% 99.2%, 4% 97%, 0 98.6%)";
var PAPER = "#FBF6EC";
var GOLD = "#B8892F";
var BROWN = "#8A5D3B";
function useCarnet() {
	const { enabled } = useKeysEnabled();
	const { user } = useAuth();
	const { grade } = useMyGrade();
	return {
		enabled: enabled && !!user,
		grade,
		user
	};
}
function KeysCarnetBand({ role } = {}) {
	const { enabled, grade } = useCarnet();
	const { quests } = useMyQuests();
	if (!enabled || !grade) return null;
	const level = Math.max(1, Math.min(6, grade.level || 1));
	const pct = gradeProgress(grade);
	const short = nextGradeShort(grade);
	const idea = quests && hasQuests(quests) ? [...quests.quests].sort((x, y) => x.rank - y.rank).find((q) => q.status === "open" && questHref(q)) : void 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-label": CARNET_LABEL,
		className: "shadow-[0_6px_14px_rgba(90,60,30,0.08)]",
		style: {
			background: PAPER,
			clipPath: TORN_BOTTOM
		},
		"data-testid": "keys-carnet-block",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: CARNET_PATH,
			"data-testid": "keys-carnet-band",
			onClick: () => trackEvent("keys_band_clicked", { metadata: { level } }),
			className: `flex items-center gap-3.5 px-4 pt-4 text-foreground no-underline ${idea ? "pb-3" : "pb-6"}`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: emblemSrc(level, 96),
					alt: "",
					width: 70,
					height: 70,
					className: "h-[70px] w-[70px] shrink-0 -rotate-[8deg] object-contain"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex min-w-0 flex-1 flex-col gap-1.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[12px] font-bold uppercase tracking-[0.1em]",
							style: { color: BROWN },
							children: CARNET_LABEL
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-heading text-[21px] font-semibold leading-tight",
							"data-testid": "keys-band-title",
							children: gradeTitle(level, grade.commune)
						}),
						short && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							className: "h-1.5 overflow-hidden rounded-full bg-[#E8DCC8]",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block h-full rounded-full",
								style: {
									width: `${Math.max(4, pct)}%`,
									background: "#B8892F"
								}
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[13px] text-muted-foreground",
							"data-testid": "keys-band-next",
							children: short
						})] })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
					width: "20",
					height: "20",
					viewBox: "0 0 24 24",
					fill: "none",
					stroke: "currentColor",
					strokeWidth: "2",
					strokeLinecap: "round",
					"aria-hidden": "true",
					className: "shrink-0 text-primary",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M9 5l7 7-7 7" })
				})
			]
		}), idea && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: questHref(idea),
			onClick: () => trackEvent("keys_quest_clicked", {
				source: "/dashboard",
				metadata: {
					code: idea.code,
					rank: idea.rank,
					role
				}
			}),
			className: "mx-4 flex min-h-12 items-center gap-2.5 border-t border-dashed border-[#DCCDB6] pb-6 pt-2.5 text-foreground no-underline",
			"data-testid": "keys-week-idea",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "flex min-w-0 flex-1 flex-col",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[12px] text-muted-foreground",
					children: "Le geste de la semaine"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[14.5px] font-semibold leading-snug",
					children: idea.title
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "whitespace-nowrap font-heading text-base font-semibold",
				style: { color: "#8A5D3B" },
				children: [
					"+",
					idea.points,
					" points"
				]
			})]
		})]
	});
}
function sortedQuests(list) {
	return [...list].sort((a, b) => a.rank - b.rank);
}
/**
* Lot CLE9 : morceaux de la carte d'identité de la barre latérale.
* « badge » pose la clé du grade sur l'avatar, « line » écrit le grade sous le
* prénom, en lien vers Mes récompenses.
*/
function KeysIdentityBits({ part }) {
	const { enabled, grade } = useCarnet();
	if (!enabled || !grade) return null;
	const level = Math.max(1, Math.min(6, grade.level || 1));
	if (part === "badge") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src: emblemSrc(level, 48),
		alt: "",
		width: 24,
		height: 24,
		className: "pointer-events-none absolute -bottom-1.5 -right-2 h-6 w-6 object-contain drop-shadow-[0_2px_3px_rgba(0,0,0,0.18)]",
		"data-testid": "sidebar-identity-key"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: CARNET_PATH,
		onClick: () => trackEvent("keys_chip_clicked", { metadata: {
			level,
			place: "sidebar"
		} }),
		className: "block truncate font-heading text-[13.5px] italic leading-snug no-underline hover:underline underline-offset-2",
		style: { color: BROWN },
		"data-testid": "sidebar-identity-grade",
		children: gradeTitle(level, grade.commune)
	});
}
/** Carte de la page Mes récompenses : papier clair, titre en Playfair, repère à droite. */
function CarnetSection({ id, title, sub, tone = "paper", children, testId, className = "" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		id,
		"aria-labelledby": `${id}-titre`,
		"data-testid": testId,
		className: `scroll-mt-24 flex min-w-0 flex-col gap-4 rounded-[20px] border border-[#EADFCD] p-5 lg:p-7 ${tone === "sand" ? "bg-[#F3EADC]" : "bg-[#FFFDF9]"} ${className}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-baseline justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				id: `${id}-titre`,
				className: "font-heading text-[21px] font-semibold leading-tight text-foreground",
				children: title
			}), sub && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "shrink-0 text-right text-[13px] text-muted-foreground",
				children: sub
			})]
		}), children]
	});
}
//#endregion
export { sortedQuests as a, questHref as c, KeysCarnetBand as i, questWhy as l, CarnetSection as n, useCarnet as o, Carnet_exports as r, hasQuests as s, BROWN as t };
