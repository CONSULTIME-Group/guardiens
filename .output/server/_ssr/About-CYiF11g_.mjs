import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { o as useNavigate$1 } from "./router-compat-DEGK96FF.mjs";
import { n as PRESS_ARTICLE_URL, r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { i as i18n, o as useTranslation } from "./react-DN1aXhBb.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { r as PublicHeader } from "./PublicHeader-LdIbaFps.mjs";
import { r as getAffinityThresholds } from "./affinityScore-BKfYB9ND.mjs";
import { t as PublicFooter } from "./PublicFooter-D6iW-Xt0.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/About-CYiF11g_.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
i18n.addResourceBundle("fr", "common", JSON.parse("{\"about\":{\"meta_title\":\"À propos de Guardiens\",\"meta_description\":\"Découvrez l'histoire de Guardiens, née d'une passion pour les animaux et le house-sitting de proximité.\",\"title\":\"À propos de Guardiens\"}}"), true, true);
var DEFAULT_QUOTE = "« Un service contre un service, pour aussi favoriser le lien social. »";
var DEFAULT_SOURCE = "Le Progrès";
var DEFAULT_DATE = "6 septembre 2026";
var DEFAULT_EYEBROW = "Dans la presse";
var DEFAULT_CITE_URL = PRESS_ARTICLE_URL;
/**
* Citation presse, traitée comme un témoignage éditorial.
*
* - Variante unique et discrète : eyebrow, citation Playfair, logo 18 px
*   en signature à côté de l'attribution.
* - Le logo source est un lettrage blanc détouré : `invert(1)` le rend
*   sombre pour cette carte claire.
* - Fallback texte propre si le logo ne se charge pas (onError).
* - Balisage sémantique figure + blockquote + figcaption.
* - Animation de fondu de 360 ms, désactivée sous prefers-reduced-motion.
*/
function PressQuote({ quote = DEFAULT_QUOTE, source = DEFAULT_SOURCE, date = DEFAULT_DATE, eyebrow = DEFAULT_EYEBROW, citeUrl = DEFAULT_CITE_URL, className }) {
	const [logoError, setLogoError] = (0, import_react.useState)(false);
	const [visible, setVisible] = (0, import_react.useState)(false);
	const mounted = (0, import_react.useRef)(false);
	const logoVisible = !logoError;
	(0, import_react.useEffect)(() => {
		mounted.current = true;
		const t = window.setTimeout(() => setVisible(true), 50);
		return () => {
			window.clearTimeout(t);
			mounted.current = false;
		};
	}, []);
	const signatureLogo = logoVisible && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src: "data:image/webp;base64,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",
		alt: `Logo ${source}`,
		width: 300,
		height: 40,
		className: "h-[18px] w-auto object-contain",
		style: {
			filter: "invert(1)",
			opacity: .72
		},
		loading: "lazy",
		decoding: "async",
		onError: () => setLogoError(true)
	});
	const attributionText = `${source}, ${date}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figure", {
		"data-testid": "press-quote",
		className: cn("py-[52px] transition-opacity duration-[360ms] ease-out not-prose", visible ? "opacity-100" : "opacity-0", className),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "max-w-3xl mx-auto px-6 md:px-12",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-card border border-border rounded-2xl p-8 md:p-10 shadow-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: cn("flex items-center gap-2 mb-6", "font-body text-[11px] uppercase tracking-[0.16em] text-terra"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "inline-block w-5 h-[2px] bg-terra",
							"aria-hidden": "true"
						}), eyebrow]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("blockquote", {
						cite: citeUrl,
						className: "border-0 m-0 p-0 bg-transparent",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: cn("font-heading italic text-foreground leading-snug", "text-xl md:text-2xl lg:text-[1.65rem]"),
							children: quote
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("figcaption", {
						className: "mt-6 flex items-center justify-center",
						children: citeUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: citeUrl,
							target: "_blank",
							rel: "noopener noreferrer",
							className: "inline-flex items-center justify-center gap-3 font-body text-xs md:text-[13px] text-muted-foreground underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-sm",
							children: [signatureLogo, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: attributionText })]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center justify-center gap-3 font-body text-xs md:text-[13px] text-muted-foreground",
							children: [signatureLogo, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: attributionText })]
						})
					})
				]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("style", { children: `
        @media (prefers-reduced-motion: reduce) {
          .duration-\\[360ms\\] {
            transition-duration: 0.01ms !important;
          }
        }
      ` })]
	});
}
var CRITERIA_WORDS = [
	"zéro",
	"un",
	"deux",
	"trois",
	"quatre",
	"cinq"
];
/**
* Seuils d'affichage du score d'affinité, pilotés en base (feature_flags).
* Repli sur les valeurs par défaut du moteur si la lecture échoue.
*/
function useAffinityThresholdsDisplay() {
	const fallback = getAffinityThresholds();
	const { data } = useQuery({
		queryKey: ["affinity-thresholds-public"],
		queryFn: async () => {
			const { data, error } = await supabase.from("feature_flags").select("key, value_int, enabled").in("key", ["affinity_min_common_criteria", "affinity_min_score_percent"]);
			if (error) throw error;
			const out = { ...fallback };
			for (const row of data ?? []) {
				if (row.enabled === false || row.value_int == null) continue;
				if (row.key === "affinity_min_common_criteria") out.minCommonCriteria = row.value_int;
				if (row.key === "affinity_min_score_percent") out.minScorePercent = row.value_int;
			}
			return out;
		},
		staleTime: 6e5
	});
	return data ?? fallback;
}
var About = () => {
	const navigate = useNavigate$1();
	const { t } = useTranslation();
	const thresholds = useAffinityThresholdsDisplay();
	const criteriaCount = thresholds.minCommonCriteria;
	const criteriaLabel = CRITERIA_WORDS[criteriaCount] ?? String(criteriaCount);
	const criteriaPhrase = criteriaCount === 1 ? "d'un critère comparable" : `de ${criteriaLabel} ${criteriaCount === 0 ? "critère comparable" : "critères comparables"}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background text-foreground",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
				title: t("about.meta_title"),
				description: t("about.meta_description"),
				path: "/a-propos"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicHeader, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				id: "main-content",
				className: "px-6 md:px-12 py-8 md:py-16 max-w-3xl mx-auto",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-heading text-2xl md:text-4xl font-bold mb-5 md:mb-8",
					children: t("about.title")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "prose prose-lg max-w-none text-muted-foreground space-y-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Guardiens est né entre deux promenades de chiens, dans un appartement lyonnais qui sentait la croquette, avec un chat sur le canapé et un border collie sous la table." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-heading text-xl md:text-2xl font-bold text-foreground pt-4",
							children: "Le retour d'Argentine"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "En 2021, nous rentrons d'Argentine. Le Covid se prolonge, les visas prennent du temps, et Elisa attend notre mariage et la régularisation de sa situation pour travailler. Elle a du temps, et elle adore les animaux." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"Elle commence par des ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-foreground",
								children: "promenades de chiens"
							}),
							" dans le quartier : une personne qui part au travail, une autre qui se remet d'une opération. Le bouche-à-oreille fait le reste."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("blockquote", {
							className: "border-l-4 border-primary bg-primary/5 rounded-r-lg py-3 px-5 not-italic text-foreground/80",
							children: "« Au début, c'était juste rendre service. Promener le chien d'une personne du quartier le matin. Puis elle en a parlé à une amie, qui en a parlé à sa sœur… », Elisa"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-heading text-xl md:text-2xl font-bold text-foreground pt-4",
							children: "Du quartier à toute la France"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"Les demandes se multiplient : des ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-foreground",
								children: "gardes à la maison"
							}),
							", puis des animaux accueillis chez nous. Un jour, une propriétaire nous propose de garder ses animaux ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-foreground",
								children: "chez elle"
							}),
							", pendant ses vacances. C'est notre premier house-sitting, et nous adorons."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"Ensuite, tout s'enchaîne : le ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-foreground",
								children: "département"
							}),
							", la ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-foreground",
								children: "région"
							}),
							", puis ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-foreground",
								children: "la France entière"
							}),
							", avec des chalets en montagne, des maisons en bord de mer, des fermes pleines de poules et de chèvres, des pavillons de banlieue et des labradors très affectueux."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-heading text-xl md:text-2xl font-bold text-foreground pt-4",
							children: "Aujourd'hui"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"Nous bougeons moins qu'avant, et nous ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-foreground",
								children: "recevons des animaux chez nous"
							}),
							" chaque semaine. C'est devenu un mode de vie, et surtout une communauté informelle qui repose sur un principe : la confiance entre gens du coin."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-heading text-xl md:text-2xl font-bold text-foreground pt-4",
							children: "Pourquoi Guardiens"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"Cette communauté restait invisible. Guardiens est né d'un souhait simple : que les gens du coin puissent se faire confiance et s'entraider, comme Elisa le fait depuis 2021. C'est un ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-foreground",
								children: "réseau local de confiance"
							}),
							", basé à Lyon et ouvert à toute la France."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PressQuote, { className: "my-2" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "affinite",
							className: "font-heading text-xl md:text-2xl font-bold text-foreground pt-4 scroll-mt-24",
							children: "Le score d'affinité, né de notre expérience"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Nos gardes nous ont appris l'essentiel : une garde réussie tient à la bonne rencontre entre un gardien et une maison, ses animaux, son rythme. C'est de là que vient le score d'affinité : à chaque candidature, Guardiens le calcule entre le propriétaire et le gardien, et publie ici comment." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Le score rapproche l'expérience du gardien et la maison : les animaux d'abord (c'est ce qui pèse le plus dans une garde réussie), puis leurs besoins particuliers (médicaments, animal senior), la présence attendue pendant la garde, le rythme de vie, les langues, les centres d'intérêt et l'ambiance." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"Chaque gardien reçoit son score et tous restent visibles : le propriétaire voit le détail et choisit. Le chiffre s'affiche à partir ",
							criteriaPhrase,
							", et dès ",
							thresholds.minScorePercent,
							" % Alma recommande le gardien. Les alertes respectent ce que le gardien a indiqué (allergie, espèces, enfants ou animaux présents dans la maison)."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-foreground/60 italic",
							children: "La règle est publique : vous voyez le détail, vous décidez."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-heading text-xl md:text-2xl font-bold text-foreground pt-4",
							children: "Rejoindre Guardiens"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Guardiens est gratuit. Publiez votre garde, ou devenez gardien près de chez vous." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-3 not-prose",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								onClick: () => navigate("/sits/create"),
								children: "Publier une annonce"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								onClick: () => navigate("/inscription"),
								children: "Devenir gardien"
							})]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicFooter, {})
		]
	});
};
//#endregion
export { About as default };
