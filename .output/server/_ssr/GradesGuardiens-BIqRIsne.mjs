import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as SITE_URL } from "./seo-CbbSMBCV.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { r as useFeatureFlag } from "./useFeatureFlag-DL25ql65.mjs";
import { t as KEYS_FLAG } from "./useKeysGrades-Bz7u7-47.mjs";
import { n as GRADES_PAGE_PATH, o as emblemSrc, t as GRADES } from "./keysGrades-guDFvJqy.mjs";
import { u as GRADE_RULE } from "./keysCarnet-CUhKZgy4.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/GradesGuardiens-BIqRIsne.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot CLE2 (08/12/2026, maquette Claude Design « CLE2 Grades », page publique
* refaite après l'audit du 08/12 et validée par Jérémie) : « Les grades
* Guardiens ».
*
* Quatre blocs : réponse directe, six grades en escalier (seuils repliés),
* « Comment un geste devient confirmé », cinq questions fréquentes (JSON-LD
* FAQPage), puis l'appel à créer un compte. La page reste en noindex tant que
* le drapeau keys_enabled est fermé ; elle s'indexe à l'ouverture.
*/
var GRADES_PAGE_TITLE = "Les grades Guardiens";
var META_TITLE = "Les grades Guardiens : des points et des gestes confirmés";
var META_DESCRIPTION = "Un grade Guardiens montre ce qu'un membre a déjà fait sur le site. Chaque clé demande des points et des gestes confirmés. Six grades, de Nouvelle tête à Maire de cœur.";
var GRADES_LEDE = "Un grade Guardiens montre ce qu'un membre a déjà fait sur le site. Chaque clé demande des points et des gestes confirmés. Il s'affiche sur son profil, à côté de son prénom.";
var TAGS = {
	1: {
		label: "Visible de vous seul",
		confirmed: false
	},
	2: {
		label: "Un geste confirmé",
		confirmed: true
	},
	3: {
		label: "Gestes confirmés",
		confirmed: true
	},
	4: {
		label: "Gestes confirmés",
		confirmed: true
	},
	5: {
		label: "Gestes confirmés",
		confirmed: true
	},
	6: {
		label: "Gestes confirmés",
		confirmed: true
	}
};
/** Lot CLE11 : une seule échelle, gardien comme propriétaire (miroir de GRADE_LADDER). */
var GRADE_SEUILS = [
	{
		grade: "Visage connu",
		points: "50 points",
		required: "1 geste confirmé"
	},
	{
		grade: "Figure du quartier",
		points: "150 points",
		required: "3 gestes confirmés, sur 4 semaines actives"
	},
	{
		grade: "Pilier",
		points: "400 points",
		required: "6 gestes confirmés, dont 2 gardes notées"
	},
	{
		grade: "Légende",
		points: "1 000 points",
		required: "12 gestes confirmés, dont 5 gardes notées, dans 2 familles"
	},
	{
		grade: "Maire de cœur",
		points: "2 000 points",
		required: "25 gestes confirmés, dont 10 gardes notées, dans les 3 familles"
	}
];
var STEPS = [
	{
		title: "Une garde ou un coup de main a lieu",
		text: "Entre deux membres de Guardiens, organisé par la messagerie."
	},
	{
		title: "L'autre personne confirme",
		text: "Elle laisse un avis après la garde, ou valide le coup de main reçu."
	},
	{
		title: "Le geste compte comme confirmé",
		text: "Il fait monter le grade, et il s'ajoute au parcours visible sur le profil."
	}
];
var GRADES_FAQ = [
	{
		q: "Que prouve un grade ?",
		a: "Dès Visage connu, un grade montre des gestes confirmés par les membres concernés : une garde notée, un coup de main réalisé, une sortie tenue, une balade publiée. Les points mesurent l'activité, les gestes confirmés montrent l'expérience."
	},
	{
		q: "Qui confirme un geste ?",
		a: "L'autre personne concernée : le propriétaire ou le gardien après une garde, la personne aidée après un coup de main, les participants après une sortie. Une balade partagée est relue par l'équipe avant sa publication."
	},
	{
		q: "Et un membre qui débute ?",
		a: "Il commence avec la clé Nouvelle tête, visible de lui seul. Sa présentation, ses photos et vos échanges par la messagerie vous aident à le connaître : le grade est un repère parmi d'autres."
	},
	{
		q: "Qui voit mon grade ?",
		a: "Les membres qui consultent votre profil, à partir de Visage connu. Vos points restent visibles de vous seul, et un réglage vous permet de masquer votre grade."
	},
	{
		q: "Le grade change-t-il l'ordre des gardiens proposés ?",
		a: "Les gardiens proposés sont classés par affinité avec votre annonce. Le grade s'affiche à côté de chacun, comme repère."
	}
];
function gradesJsonLd(siteUrl) {
	return [{
		"@context": "https://schema.org",
		"@type": "FAQPage",
		mainEntity: GRADES_FAQ.map((f) => ({
			"@type": "Question",
			name: f.q,
			acceptedAnswer: {
				"@type": "Answer",
				text: f.a
			}
		}))
	}, {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: [{
			"@type": "ListItem",
			position: 1,
			name: "Accueil",
			item: `${siteUrl}/`
		}, {
			"@type": "ListItem",
			position: 2,
			name: GRADES_PAGE_TITLE,
			item: `${siteUrl}${GRADES_PAGE_PATH}`
		}]
	}];
}
function Eyebrow({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			"aria-hidden": "true",
			className: "h-px w-5 bg-[#8A5D3B]"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[11px] font-bold uppercase tracking-[0.16em] text-[#8A5D3B]",
			children
		})]
	});
}
function GradeName({ name, withCommune }) {
	if (!withCommune) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: name });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		name,
		" de ",
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", {
			className: "font-medium italic",
			children: "votre commune"
		})
	] });
}
function GradesGuardiens() {
	const open = useFeatureFlag(KEYS_FLAG).enabled === true;
	const { user } = useAuth();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
		title: META_TITLE,
		description: META_DESCRIPTION,
		path: GRADES_PAGE_PATH,
		canonical: `${SITE_URL}${GRADES_PAGE_PATH}`,
		noindex: !open,
		jsonLd: gradesJsonLd(SITE_URL)
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "container mx-auto max-w-6xl min-w-0 px-4 py-8 md:py-14",
		"data-testid": "grades-page",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col gap-[34px] md:gap-[52px]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "flex max-w-3xl flex-col gap-3.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
							"aria-label": "Fil d'Ariane",
							className: "text-sm text-muted-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/",
									className: "text-primary underline-offset-4 hover:underline",
									children: "Accueil"
								}),
								" · ",
								GRADES_PAGE_TITLE
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "font-heading text-4xl font-semibold leading-tight md:text-[52px]",
							children: GRADES_PAGE_TITLE
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[17px] leading-relaxed text-foreground/85 md:text-xl",
							"data-testid": "grades-lede",
							children: GRADES_LEDE
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-labelledby": "grades-marches",
					className: "flex flex-col gap-[22px]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "Six grades" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "grades-marches",
							className: "font-heading text-[26px] font-semibold md:text-3xl",
							children: "De la première clé à la clé de la ville"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
							className: "relative flex flex-col gap-[22px] md:flex-row md:items-stretch md:gap-3",
							"data-testid": "grades-ladder",
							children: GRADES.map((g) => {
								const tag = TAGS[g.level];
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
									className: "flex md:flex-1 md:flex-col md:justify-end",
									style: { ["--h"]: `${240 + (g.level - 1) * 34}px` },
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: `flex w-full gap-3.5 rounded-[18px] border p-4 md:min-h-[var(--h)] md:flex-col md:gap-2 md:rounded-b-md ${tag.confirmed ? "border-[#CFE1D5] bg-[#F3F8F4]" : "border-border bg-card"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: emblemSrc(g.level, 96),
											alt: "",
											width: 64,
											height: 64,
											loading: "lazy",
											className: "h-14 w-14 shrink-0 md:h-16 md:w-16"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-1 flex-col gap-1.5",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-xs font-bold text-[#8A5D3B]",
													children: ["Grade ", g.level]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
													className: "font-heading text-[19px] font-semibold leading-snug",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GradeName, {
														name: g.name,
														withCommune: g.withCommune
													})
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[14.5px] leading-relaxed",
													children: g.proof
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: `mt-auto self-start rounded-full px-2.5 py-0.5 text-xs font-semibold ${tag.confirmed ? "bg-[#E7F0EA] text-primary" : "bg-[#F1ECE4] text-muted-foreground"}`,
													children: tag.label
												})
											]
										})]
									})
								}, g.level);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Le nom de votre commune s'affiche dans les trois derniers grades."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "rounded-2xl border border-border bg-card px-[18px] py-4",
							"data-testid": "grades-thresholds",
							"aria-labelledby": "grades-thresholds-h",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									id: "grades-thresholds-h",
									className: "text-[15px] font-semibold text-foreground",
									children: "Les seuils de chaque grade"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-3 overflow-x-auto",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
										className: "w-full min-w-[520px] border-collapse text-[15px]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
											className: "text-left text-[13px] text-muted-foreground",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													scope: "col",
													className: "pb-2 pr-3.5 font-semibold",
													children: "Grade"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													scope: "col",
													className: "px-3.5 pb-2 font-semibold",
													children: "Points"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													scope: "col",
													className: "pb-2 pl-3.5 font-semibold",
													children: "Obligatoire, en plus des points"
												})
											]
										}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: GRADE_SEUILS.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
											className: "border-t border-border",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "py-3 pr-3.5 font-semibold",
													children: s.grade
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "px-3.5 py-3",
													children: s.points
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "py-3 pl-3.5",
													children: s.required
												})
											]
										}, s.grade)) })]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-2.5 text-sm text-muted-foreground",
									children: ["La même échelle pour les gardiens et les propriétaires. ", GRADE_RULE]
								})
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-labelledby": "grades-confirme",
					className: "flex flex-col gap-[22px] rounded-[20px] border border-border bg-card p-[22px] md:p-[34px]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "grades-confirme",
						className: "font-heading text-2xl font-semibold md:text-[28px]",
						children: "Comment un geste devient confirmé"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
						className: "flex flex-col gap-[22px] md:flex-row md:gap-[34px]",
						children: STEPS.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex flex-1 items-start gap-3.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary font-heading text-lg text-primary-foreground",
								"aria-hidden": "true",
								children: i + 1
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col gap-1 pt-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-base font-semibold",
									children: s.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[15px] leading-relaxed text-foreground/80",
									children: s.text
								})]
							})]
						}, s.title))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-labelledby": "grades-faq",
					className: "flex max-w-[820px] flex-col gap-3.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "grades-faq",
						className: "font-heading text-2xl font-semibold md:text-[28px]",
						children: "Questions fréquentes"
					}), GRADES_FAQ.map((f, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
						open: i === 0,
						className: "rounded-2xl border border-border bg-card px-[18px] py-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
							className: "min-h-[24px] cursor-pointer text-base font-semibold",
							children: f.q
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2.5 text-[15px] leading-relaxed",
							children: f.a
						})]
					}, f.q))]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "flex flex-col items-start justify-between gap-[22px] rounded-[20px] bg-foreground p-[26px] text-background md:flex-row md:items-center md:p-[34px]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex max-w-[620px] flex-col gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-heading text-2xl font-semibold md:text-[28px]",
							children: user ? "Votre clé, et la suivante" : "Votre première clé vous attend"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-base leading-relaxed opacity-90",
							children: user ? "Votre grade, ce qui manque pour le suivant et les gestes de la semaine sont dans votre centre de récompenses." : "Créez votre compte, puis faites un premier geste avec un autre membre : une garde, un coup de main, une sortie ou une balade. Vous devenez Visage connu."
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: user ? "/recompenses" : "/inscription",
						"data-testid": "grades-final-cta",
						className: "inline-flex min-h-12 shrink-0 items-center rounded-full bg-background px-6 text-[15px] font-bold text-foreground hover:bg-background/90",
						children: user ? "Voir mon centre de récompenses" : "Créer mon compte"
					})]
				})
			]
		})
	})] });
}
//#endregion
export { GRADES_FAQ, GRADES_LEDE, GRADES_PAGE_TITLE, GRADE_SEUILS, GradesGuardiens as default, gradesJsonLd };
