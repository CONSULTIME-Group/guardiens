import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as SITE_URL } from "./seo-CbbSMBCV.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { n as breedFicheHref } from "./breedLinks-CIqQX_UG.mjs";
import { n as breedGuideHref, r as breedGuideList } from "./breedGuides-Bx3Js41d.mjs";
import { f as parisTodayIso } from "./sitSearchRules-BzOMCrBJ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Ressources-DrhXhVku.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot RES6 (29/11/2026) : bibliothèque des ressources à télécharger.
*
* Source unique de la page /ressources (cartes, filtres, JSON-LD
* DigitalDocument). Chaque fichier vit dans public/telechargements/ (lot RES1)
* et chaque ressource renvoie à l'article qui l'explique.
* Règle : un fichier ajouté à public/telechargements/ et lié depuis un article
* publié rejoint cette liste (verrou src/__tests__/res6/).
*/
var RESSOURCE_UNIVERS = [
	{
		key: "garde-proprietaires",
		label: "Préparer une garde",
		intro: "Pour le propriétaire qui part : tout ce que le gardien doit savoir sur la maison et les animaux."
	},
	{
		key: "garde-gardiens",
		label: "Pendant la garde",
		intro: "Pour le gardien : noter les consignes, donner des nouvelles, rendre la maison en ordre."
	},
	{
		key: "entraide",
		label: "Entraide",
		intro: "Pour proposer ou demander un coup de main près de chez soi."
	},
	{
		key: "chantiers",
		label: "Chantiers participatifs",
		intro: "Pour organiser un chantier à plusieurs, avec un cadre clair pour chacun."
	},
	{
		key: "jeux",
		label: "Soirées jeux",
		intro: "Des feuilles de score avec les règles au dos, pour jouer sans chercher sur un téléphone."
	}
];
var ALL_RESSOURCES = [
	{
		file: "livret-maison-guardiens.docx",
		title: "Livret « Ma maison, mode d'emploi »",
		description: "Contacts, accès, équipements, habitudes de la maison et conduite à tenir en cas d'imprévu.",
		format: "Word",
		pages: 3,
		univers: "garde-proprietaires",
		articleSlug: "preparer-maison-avant-garde",
		articleTitle: "Préparer sa maison avant une garde"
	},
	{
		file: "checklist-depart-guardiens.pdf",
		title: "Checklist de départ",
		description: "De l'annonce au retour, les étapes pour partir l'esprit tranquille.",
		format: "PDF",
		pages: 1,
		univers: "garde-proprietaires",
		articleSlug: "preparer-maison-avant-garde",
		articleTitle: "Préparer sa maison avant une garde"
	},
	{
		file: "fiche-animal-guardiens.docx",
		title: "Fiche santé et habitudes de l'animal",
		description: "Une fiche par animal : repas, sorties, traitements, vétérinaire et frais avancés remboursés sur facture.",
		format: "Word",
		pages: 2,
		univers: "garde-proprietaires",
		articleSlug: "checklist-partir-vacances-animaux",
		articleTitle: "Partir en vacances avec des animaux à garder"
	},
	{
		file: "accord-de-garde-guardiens.docx",
		title: "Accord de garde",
		description: "Le texte de l'accord proposé sur Guardiens, à remplir et à signer : une trace datée de vos dates, consignes et frais convenus, qui explique aussi la présence du gardien dans le logement.",
		format: "Word",
		pages: 3,
		univers: "garde-proprietaires",
		articleSlug: "commodat-garde-guardiens",
		articleTitle: "L'accord de garde sur Guardiens"
	},
	{
		file: "carnet-gardien-guardiens.docx",
		title: "Carnet du gardien",
		description: "Les consignes à l'arrivée, les nouvelles de chaque jour, les imprévus et le départ.",
		format: "Word",
		pages: 2,
		univers: "garde-gardiens",
		articleSlug: "comment-devenir-home-sitter-france-guide-debutant",
		articleTitle: "Devenir home sitter en France"
	},
	{
		file: "affichette-entraide-guardiens.pdf",
		title: "Affichette « Un coup de main ? »",
		description: "À poser dans un hall, chez un commerçant ou à la mairie : le QR code mène aux coups de main près de chez soi.",
		format: "PDF",
		pages: 1,
		univers: "entraide",
		articleSlug: "idees-coups-de-main-entraide-pres-de-chez-soi",
		articleTitle: "Idées de coups de main près de chez soi"
	},
	{
		file: "charte-chantier-guardiens.docx",
		title: "Charte de chantier participatif",
		description: "Le projet, les engagements du porteur, qui couvre quoi en cas d'accident et les tâches. Signée par chacun, elle montre que les règles et les tâches exclues étaient connues de tous.",
		format: "Word",
		pages: 2,
		univers: "chantiers",
		articleSlug: "chantier-participatif-projet-collectif-cadre-legal",
		articleTitle: "Chantier participatif : le cadre"
	},
	{
		file: "feuille-score-uno-guardiens.pdf",
		title: "Feuille de score du Uno",
		description: "6 joueurs, 18 manches, partie en 500 points, avec les règles au dos.",
		format: "PDF",
		pages: 2,
		univers: "jeux",
		articleSlug: "regles-uno-feuille-de-score",
		articleTitle: "Règles du Uno"
	},
	{
		file: "feuille-marque-belote-guardiens.pdf",
		title: "Feuille de marque de la belote",
		description: "Deux équipes, 22 donnes, points et cumul, avec les règles au dos.",
		format: "PDF",
		pages: 2,
		univers: "jeux",
		articleSlug: "regles-belote-feuille-de-score",
		articleTitle: "Règles de la belote"
	},
	{
		file: "feuille-score-rami-guardiens.pdf",
		title: "Feuille de score du rami",
		description: "5 joueurs, 18 manches, rami 51, avec les règles au dos.",
		format: "PDF",
		pages: 2,
		univers: "jeux",
		articleSlug: "regles-rami-feuille-de-score",
		articleTitle: "Règles du rami"
	},
	{
		file: "aide-de-jeu-poker-guardiens.pdf",
		title: "Aide de jeu du poker",
		description: "L'ordre des mains, les jetons pour un tapis de 1 500, dix niveaux de blinds et le suivi des joueurs, avec les règles au dos.",
		format: "PDF",
		pages: 2,
		univers: "jeux",
		articleSlug: "regles-poker-feuille-de-score",
		articleTitle: "Règles du poker",
		availableFrom: "2026-12-02"
	},
	{
		file: "feuille-score-skyjo-guardiens.pdf",
		title: "Feuille de score du Skyjo",
		description: "8 joueurs, 18 manches, partie en 100 points, avec les règles au dos.",
		format: "PDF",
		pages: 2,
		univers: "jeux",
		articleSlug: "regles-skyjo-feuille-de-score",
		articleTitle: "Règles du Skyjo",
		availableFrom: "2026-12-03"
	},
	{
		file: "grille-yams-guardiens.pdf",
		title: "Grille de yams",
		description: "6 joueurs sur une grille, avec les règles et le barème au dos.",
		format: "PDF",
		pages: 2,
		univers: "jeux",
		articleSlug: "grille-yams-a-imprimer-regles",
		articleTitle: "Grille de yams et règles du jeu"
	}
];
/** Ressources visibles un jour donné (une ressource attend la publication de sa fiche). */
function visibleRessources(today = parisTodayIso()) {
	return ALL_RESSOURCES.filter((r) => !r.availableFrom || r.availableFrom <= today);
}
visibleRessources();
var MIME = {
	PDF: "application/pdf",
	Word: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
};
function ressourceHref(r) {
	return `/telechargements/${r.file}`;
}
function ressourcesJsonLd(siteUrl, list = visibleRessources()) {
	return [{
		"@context": "https://schema.org",
		"@type": "CollectionPage",
		name: "Modèles et documents gratuits à télécharger",
		url: `${siteUrl}/ressources`,
		inLanguage: "fr-FR",
		mainEntity: {
			"@type": "ItemList",
			numberOfItems: list.length,
			itemListElement: list.map((r, i) => ({
				"@type": "ListItem",
				position: i + 1,
				item: {
					"@type": "DigitalDocument",
					name: r.title,
					description: r.description,
					url: `${siteUrl}${ressourceHref(r)}`,
					encodingFormat: MIME[r.format],
					numberOfPages: r.pages,
					inLanguage: "fr-FR",
					isAccessibleForFree: true,
					license: `${siteUrl}/cgu`,
					publisher: {
						"@type": "Organization",
						name: "Guardiens",
						url: siteUrl
					},
					subjectOf: {
						"@type": "Article",
						name: r.articleTitle,
						url: `${siteUrl}/actualites/${r.articleSlug}`
					}
				}
			}))
		}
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
			name: "Ressources",
			item: `${siteUrl}/ressources`
		}]
	}];
}
/**
* Lot RES6 (29/11/2026) : bibliothèque des modèles et documents à télécharger.
* Catalogue figé dans src/data/ressources.ts (rendu identique pour les robots),
* une section par univers, un filtre porté par l'adresse (?univers=).
*/
var RESSOURCES_TITLE = "Modèles et documents gratuits à télécharger";
var META_TITLE = "Modèles gratuits à télécharger : garde, entraide, jeux | Guardiens";
var META_DESCRIPTION = "Accord de garde, livret de la maison, fiche animal, carnet du gardien, affichette d'entraide, charte de chantier et feuilles de score : des modèles Word et PDF gratuits, sans inscription.";
function RessourceCard({ r }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: "flex flex-col rounded-2xl border border-border bg-card p-4 sm:p-5",
		"data-testid": "ressource-card",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary",
					"aria-hidden": "true",
					children: r.format
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-semibold leading-snug text-foreground",
						children: r.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-0.5 text-sm text-muted-foreground",
						children: [
							r.format,
							", ",
							r.pages,
							" ",
							r.pages > 1 ? "pages" : "page",
							" · Gratuit, sans inscription"
						]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 flex-1 text-sm leading-relaxed text-foreground/80",
				children: r.description
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex flex-wrap items-center gap-x-4 gap-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: ressourceHref(r),
					download: true,
					"data-download-file": r.file,
					onClick: () => trackEvent("download_clicked", {
						source: "ressources",
						metadata: {
							file: r.file,
							univers: r.univers
						}
					}),
					className: "inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90",
					children: "Télécharger"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: `/actualites/${r.articleSlug}`,
					className: "inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-4 hover:underline",
					children: ["Lire le guide : ", r.articleTitle]
				})]
			})
		]
	});
}
function Ressources() {
	const [params, setParams] = useSearchParams();
	const raw = params.get("univers");
	const active = RESSOURCE_UNIVERS.some((u) => u.key === raw) ? raw : null;
	const list = (0, import_react.useMemo)(() => visibleRessources(), []);
	const sections = (0, import_react.useMemo)(() => RESSOURCE_UNIVERS.filter((u) => !active || u.key === active).map((u) => ({
		...u,
		items: list.filter((r) => r.univers === u.key)
	})), [active, list]);
	const choose = (key) => {
		const next = new URLSearchParams(params);
		if (key) next.set("univers", key);
		else next.delete("univers");
		setParams(next, { replace: true });
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bg-background",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
			title: META_TITLE,
			description: META_DESCRIPTION,
			path: "/ressources",
			canonical: `${SITE_URL}/ressources`,
			jsonLd: ressourcesJsonLd(SITE_URL, list)
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "container mx-auto max-w-5xl min-w-0 px-4 py-6 md:py-10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "mb-6 md:mb-8",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-heading text-2xl font-bold md:text-4xl",
						children: RESSOURCES_TITLE
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 max-w-3xl text-base text-muted-foreground md:text-lg",
						children: "Des modèles Word à remplir et des PDF à imprimer, pour préparer une garde, la vivre, demander un coup de main, organiser un chantier ou une soirée jeux. Chaque document est gratuit, sans inscription, et s'appuie sur un guide qui explique comment s'en servir."
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mb-8 flex flex-wrap gap-2",
					role: "group",
					"aria-label": "Univers",
					children: [{
						key: null,
						label: "Tout"
					}, ...RESSOURCE_UNIVERS].map((u) => {
						const on = active === u.key;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-pressed": on,
							onClick: () => choose(u.key),
							className: `min-h-11 rounded-full border px-4 text-sm font-medium transition-colors ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-foreground hover:bg-muted/40"}`,
							children: u.label
						}, u.label);
					})
				}),
				sections.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mb-10",
					"aria-labelledby": `univers-${s.key}`,
					"data-testid": "ressources-section",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: `univers-${s.key}`,
							className: "font-heading text-xl font-bold md:text-2xl",
							children: s.label
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted-foreground md:text-base",
							children: s.intro
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-4 grid gap-4 sm:grid-cols-2",
							children: s.items.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RessourceCard, { r }, r.file))
						})
					]
				}, s.key)),
				!active && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mb-10",
					"aria-labelledby": "guides-races",
					"data-testid": "ressources-guides-races",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "guides-races",
							className: "font-heading text-xl font-bold md:text-2xl",
							children: "Guides par race"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted-foreground md:text-base",
							children: "Un PDF de 4 pages par race : des conseils pour l'adopter, le nourrir et le soigner, une fiche propriétaire à remplir et une fiche gardien avec carnet de bord."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3",
							children: breedGuideList().map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3",
								"data-testid": "guide-race-item",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: breedFicheHref({
										species: g.species,
										breed: g.breed
									}),
									className: "min-w-0 truncate text-sm font-medium text-foreground underline-offset-4 hover:underline",
									children: g.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: breedGuideHref(g.guide),
									download: true,
									"data-download-file": g.guide.file,
									"aria-label": `Télécharger le guide ${g.guide.label}`,
									onClick: () => trackEvent("download_clicked", {
										source: "ressources",
										metadata: {
											file: g.guide.file,
											univers: "races"
										}
									}),
									className: "inline-flex min-h-11 shrink-0 items-center rounded-full border border-primary px-4 text-sm font-semibold text-primary hover:bg-primary/5",
									children: "PDF"
								})]
							}, g.key))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/races",
								className: "font-medium text-primary underline-offset-4 hover:underline",
								children: "Toutes les fiches de race"
							})
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-2xl bg-primary/5 p-5 md:p-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-heading text-lg font-bold md:text-xl",
							children: "Pour la suite, sur Guardiens"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-foreground/80 md:text-base",
							children: "Guardiens est gratuit. Vous partez bientôt ? Publiez votre annonce, les gardiens proches de chez vous la reçoivent par email. Une envie de jouer ou un coup de main à donner ? Les membres près de chez vous vous attendent."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 flex flex-wrap gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/sits/create",
								className: "inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90",
								children: "Publier une annonce de garde"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/sorties/proposer",
								className: "inline-flex min-h-11 items-center rounded-full border border-primary px-5 text-sm font-semibold text-primary hover:bg-primary/5",
								children: "Proposer une soirée jeux"
							})]
						})
					]
				})
			]
		})]
	});
}
//#endregion
export { RESSOURCES_TITLE, Ressources as default };
