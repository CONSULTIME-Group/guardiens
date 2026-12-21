import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { a as emblemAlt, c as gradeDef, d as gradeTitle, f as isPublicLevel, n as GRADES_PAGE_PATH, o as emblemSrc, u as gradeShortTitle } from "./keysGrades-guDFvJqy.mjs";
import { r as InfoBubble } from "./InfoBubble-BXCzKoyg.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/GradeInfo-DGQjpF2S.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot CLE2 (08/12/2026) : pièces d'affichage du grade.
*
* - GradeEmblem : la clé du grade, image WebP en trois tailles, texte
*   alternatif complet (titre et nom de la clé).
* - GradeInfoButton : le « i » à côté du titre, bulle qui dit ce que montre le
*   grade et renvoie vers la page publique « Les grades Guardiens ».
* - GradeBadgeOnPhoto : la pastille de la photo ouvre la même bulle (lot INF1).
* - GradeLine : titre du grade et « i », sous le prénom d'un profil.
* - GradeShort : clé de 22 px et titre court, dans les listes.
*/
function GradeEmblem({ level, city, size, srcSize, decorative = false, className = "" }) {
	const file = srcSize ?? (size * 2 <= 48 ? 48 : size * 2 <= 96 ? 96 : 320);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src: emblemSrc(level, file),
		alt: decorative ? "" : emblemAlt(level, city),
		width: size,
		height: size,
		loading: "lazy",
		decoding: "async",
		className,
		style: {
			width: size,
			height: size
		},
		"data-testid": "grade-emblem"
	});
}
/** Phrase de la bulle « i » vue par un autre membre. */
function gradeInfoText(level, firstName) {
	const def = gradeDef(level);
	const who = firstName?.trim() || "Ce membre";
	if (def.level <= 2) return `${who} a un profil complet et une identité vérifiée. Le grade est un repère : la présentation, les avis et vos échanges vous en disent plus.`;
	if (def.level === 3) return `${who} a un profil complet, une identité vérifiée et une présence régulière sur Guardiens. Le grade est un repère : la présentation, les avis et vos échanges vous en disent plus.`;
	return `${who} a des gardes et des coups de main confirmés par les membres concernés. Le grade est un repère : la présentation, les avis et vos échanges vous en disent plus.`;
}
/** Contenu de la bulle du grade, partagé par le « i » et la pastille de la photo (lot INF1). */
function GradeBubbleBody({ level, city, firstName }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[12px] font-bold uppercase tracking-[0.08em] opacity-80",
			children: gradeTitle(level, city)
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-[14px] leading-relaxed",
			children: gradeInfoText(level, firstName)
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: GRADES_PAGE_PATH,
			className: "mt-2 inline-flex min-h-[44px] items-center text-[14px] font-semibold underline underline-offset-4",
			children: "Les grades Guardiens"
		})
	] });
}
/** Libellé lu par un lecteur d'écran sur la pastille de la photo. */
function gradeBadgeLabel(level, city) {
	return `Grade : ${gradeTitle(level, city)}, voir ce qu'il montre`;
}
function GradeInfoButton({ level, city, firstName, label = "Ce que montre le grade" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InfoBubble, {
		testId: "grade-info-bubble",
		trigger: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			"aria-label": label,
			className: "-my-2.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
			"data-testid": "grade-info-button",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				width: "18",
				height: "18",
				viewBox: "0 0 24 24",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "2",
				"aria-hidden": "true",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "12",
					cy: "12",
					r: "9"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 11v6M12 7.5v.5" })]
			})
		}),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GradeBubbleBody, {
			level,
			city,
			firstName
		})
	});
}
function GradeLine({ level, city, firstName }) {
	if (!isPublicLevel(level)) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-1 flex items-center gap-0.5",
		"data-testid": "grade-line",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[16px] font-semibold text-primary font-body",
			children: gradeTitle(level, city)
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GradeInfoButton, {
			level,
			city,
			firstName
		})]
	});
}
function GradeShort({ level, className = "" }) {
	if (!isPublicLevel(level)) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: `inline-flex items-center gap-1.5 text-[13px] font-semibold text-primary ${className}`,
		"data-testid": "grade-short",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GradeEmblem, {
			level,
			size: 22,
			decorative: true
		}), gradeShortTitle(level)]
	});
}
/**
* Pastille posée sur la photo de profil. Lot INF1 : elle ouvre la bulle du
* grade au survol, au toucher et au clavier (elle laissait passer les clics à
* la photo et ne disait rien). Un toucher sur le reste de la photo l'agrandit
* toujours.
*/
function GradeBadgeOnPhoto({ level, city, firstName, size = 44 }) {
	if (!isPublicLevel(level)) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "absolute -bottom-1 -right-2",
		"data-testid": "grade-photo-badge",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InfoBubble, {
			testId: "grade-photo-bubble",
			trigger: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				"aria-label": gradeBadgeLabel(level, city),
				className: "block cursor-help rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
				style: {
					minWidth: 44,
					minHeight: 44
				},
				"data-testid": "grade-photo-badge-button",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GradeEmblem, {
					level,
					city,
					size,
					decorative: true,
					className: "drop-shadow-[0_2px_4px_rgba(29,27,22,0.18)]"
				})
			}),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GradeBubbleBody, {
				level,
				city,
				firstName
			})
		})
	});
}
//#endregion
export { GradeShort as i, GradeEmblem as n, GradeLine as r, GradeBadgeOnPhoto as t };
