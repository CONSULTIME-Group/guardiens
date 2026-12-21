import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as MapPin } from "../_libs/lucide-react106.mjs";
import { r as storageImageUrl } from "./storageImage-nyidlxFN.mjs";
import { s as OUTING_COPY } from "./outings-qYWPA0yY.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/EntraideSortiesTabs-BPf1jKjr.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot SORT11 : en-tête commun aux trois onglets de la rubrique
* « Entraide & sorties » (Entraide, Sorties, Chantiers).
* Titre court, une phrase, le bouton et le chiffre côte à côte, puis les
* réglages nommés un par un.
* Lot ENT-MOB1 (16/11/2026) : sous 768 px, une phrase courte (phraseShort),
* un seul bouton, le chiffre en une ligne et les réglages en une ligne.
* Lot ES1 (16/11/2026) : même règle à l'ordinateur, la phrase longue y définit l'onglet.
*/
var HubHeader = ({ title, phrase, phraseShort, actions, stat, children }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
	className: "flex flex-col gap-3 pt-4",
	"data-testid": "hub-header",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-heading text-2xl font-bold leading-tight text-foreground [text-wrap:balance] sm:text-4xl",
			children: title
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "max-w-2xl text-[15px] leading-relaxed text-muted-foreground sm:text-lg",
			children: phraseShort ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "md:hidden",
				"data-testid": "hub-phrase-short",
				children: phraseShort
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "hidden md:inline",
				children: phrase
			})] }) : phrase
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-1 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6",
			children: [actions, stat]
		}),
		children
	]
});
/**
* Lot SORT13 : le chiffre de l'onglet. Lot ENT-MOB1 au téléphone puis lot ES1
* (16/11/2026) à toutes les largeurs : une ligne, le nombre en gras (plus grand
* à partir de 768 px), le libellé court et le geste second au bout de la ligne
* (« Proposer mon aide »). Le lieu se lit dans la ligne de réglage.
*/
var HubStat = ({ value, label, href, to, aside }) => {
	const lineBody = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
			className: "font-semibold md:font-heading md:text-xl md:font-bold md:text-primary",
			children: value
		}),
		" ",
		label
	] });
	const lineText = "inline-flex min-h-11 min-w-0 items-center gap-1 text-sm text-foreground no-underline md:text-base";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center justify-between gap-3 md:justify-start md:gap-6",
		"data-testid": "hub-stat-line",
		children: [to ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to,
			className: lineText,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: lineBody })
		}) : href ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
			href,
			className: lineText,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: lineBody })
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: lineText,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: lineBody })
		}), aside]
	});
};
/**
* Lot ENT-MOB1 (16/11/2026), étendu à toutes les largeurs par le lot ES1 :
* les réglages tiennent en une ligne (« Autour de Lyon, 30 km · Changer »),
* cible de 44 px, 448 px au plus à l'ordinateur.
*/
var HubSettingsLine = ({ summary, action, to, onClick, expanded }) => {
	const body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "flex min-w-0 items-center gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, {
			"aria-hidden": "true",
			className: "h-4 w-4 shrink-0 text-muted-foreground"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "min-w-0 truncate",
			children: summary
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "shrink-0 font-semibold text-primary",
		children: action
	})] });
	const shell = "flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border border-border bg-card px-3.5 text-left text-sm text-foreground no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:max-w-md";
	return to ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to,
		className: shell,
		"data-testid": "hub-settings-line",
		children: body
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick,
		"aria-expanded": expanded,
		className: shell,
		"data-testid": "hub-settings-line",
		children: body
	});
};
/**
* Lot SORT13 : pourquoi cette rubrique. Le chiffre vient de l'étude citée dans
* l'article du journal.
*/
var HubWhy = () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
	className: "mt-10 flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 sm:gap-4 sm:px-5 md:max-w-3xl",
	"aria-label": "Pourquoi cette rubrique",
	"data-testid": "hub-why",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "shrink-0 font-heading text-2xl font-bold leading-none text-primary sm:text-4xl",
		children: "24\xA0%"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "min-w-0 text-[13px] leading-snug text-foreground sm:text-sm sm:leading-relaxed",
		children: [
			"des personnes en France se sentent seules souvent ou presque tous les jours, et près d'un tiers (32 %) a des liens dans un seul cercle au plus : famille, amis, travail, entourage proche ou associations (CRÉDOC pour la Fondation de France, étude Solitudes 2025, enquête de juillet 2025 auprès de plus de 3 000 personnes). Un coup de main, une sortie, un chantier : trois raisons simples de se parler entre gens du coin.",
			" ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/actualites/technologie-recreer-lien-pres-de-chez-soi",
				className: "font-semibold text-primary underline underline-offset-4",
				children: "Lire l'article"
			})
		]
	})]
});
/**
* « Une idée pour commencer » : mêmes vignettes dans les trois onglets.
* Lot ES1 (16/11/2026) : une seule fois dans la page, après la liste au
* téléphone, dans la colonne de droite à partir de 1 024 px (HubBody), en
* pastilles sur deux colonnes.
*/
var HubIdeas = ({ id, ideas, onPick }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
	"aria-labelledby": id,
	"data-testid": "hub-ideas",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
		id,
		className: "text-sm font-semibold text-foreground lg:font-heading lg:text-lg",
		children: "Une idée pour commencer"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "-mx-4 mt-3 flex gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-2 lg:gap-2",
		children: ideas.map((idea) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
			className: "shrink-0 sm:h-full",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => onPick(idea),
				className: "flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border border-border bg-card py-1 pl-1 pr-3 text-left text-sm font-medium text-foreground transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-full sm:w-full sm:flex-col sm:items-start sm:whitespace-normal sm:rounded-lg sm:p-3 lg:flex-row lg:items-center lg:rounded-full lg:py-1 lg:pl-1 lg:pr-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: idea.image,
					alt: "",
					width: 80,
					height: 80,
					decoding: "async",
					className: "h-9 w-9 shrink-0 rounded-full object-cover sm:h-16 sm:w-16 sm:rounded-md lg:h-9 lg:w-9 lg:rounded-full"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "leading-snug",
					children: idea.label
				})]
			})
		}, idea.key))
	})]
});
/**
* Lot SORT13 : « Pour aller plus loin », les articles du journal propres à
* l'onglet, chacun avec sa photo de couverture.
*/
var HubArticles = ({ articles }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
	className: "mt-14",
	"aria-labelledby": "hub-articles-title",
	"data-testid": "hub-articles",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
		id: "hub-articles-title",
		className: "font-heading text-xl font-semibold text-foreground sm:text-2xl",
		children: "Pour aller plus loin"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "mt-5 grid gap-4 sm:grid-cols-3",
		children: articles.map((article) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: `/actualites/${article.slug}`,
			className: "group flex h-full flex-row gap-3 overflow-hidden rounded-2xl border border-border bg-card no-underline sm:flex-col sm:gap-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: storageImageUrl(article.cover, {
					width: 480,
					height: 300
				}),
				alt: "",
				width: 480,
				height: 300,
				loading: "lazy",
				decoding: "async",
				className: "h-24 w-28 shrink-0 object-cover sm:h-40 sm:w-full"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "flex min-w-0 items-center py-2 pr-3 font-body text-[15px] font-semibold leading-snug text-foreground group-hover:underline sm:p-4",
				children: article.title
			})]
		}) }, article.slug))
	})]
});
/**
* Lot ES1 (16/11/2026) : corps commun des trois onglets, un seul arbre de page.
* Au téléphone et jusqu'à 1 023 px : « before » (mode d'emploi du visiteur),
* la liste, puis « after » (idées). À partir de 1 024 px : la liste à gauche,
* « before » puis « after » dans une colonne de 320 px à droite.
*/
var HubBody = ({ before, list, after }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "mt-6 grid gap-8 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-x-10 lg:gap-y-6",
	"data-testid": "hub-body",
	children: [
		before ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "min-w-0 lg:col-start-2 lg:row-start-1",
			"data-testid": "hub-body-before",
			children: before
		}) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "min-w-0 lg:col-start-1 lg:row-span-2 lg:row-start-1",
			"data-testid": "hub-body-list",
			children: list
		}),
		after ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "min-w-0 lg:col-start-2 lg:row-start-2",
			"data-testid": "hub-body-after",
			children: after
		}) : null
	]
});
/** Enveloppe commune : même largeur et mêmes marges dans les trois onglets (lot ES1 : 1 152 px pour la colonne de droite). */
var HUB_SHELL = "mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8";
/** Lot QDC1 (08/12/2026) : quatre onglets, 512 px au plus. */
var HUB_TABS = "mt-3 w-full max-w-lg";
var EntraideSortiesTabs = ({ active }) => {
	const tab = (key, to) => {
		const current = active === key;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to,
			"aria-current": current ? "page" : void 0,
			className: `flex h-11 items-center justify-center rounded-xl px-1 md:h-12 text-sm sm:text-base no-underline ${current ? "bg-card font-semibold text-foreground shadow-sm" : "font-medium text-muted-foreground hover:text-foreground"}`,
			children: OUTING_COPY.tabs[key]
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
		"aria-label": OUTING_COPY.hubTitle,
		"data-testid": "entraide-sorties-tabs",
		className: "grid grid-cols-4 gap-1 rounded-2xl bg-muted p-1",
		children: [
			tab("entraide", "/petites-missions"),
			tab("sorties", "/sorties"),
			tab("projets", "/projets"),
			tab("questions", "/questions")
		]
	});
};
//#endregion
export { HubBody as a, HubSettingsLine as c, HubArticles as i, HubStat as l, HUB_SHELL as n, HubHeader as o, HUB_TABS as r, HubIdeas as s, EntraideSortiesTabs as t, HubWhy as u };
