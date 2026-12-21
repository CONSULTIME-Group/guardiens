import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as PageBreadcrumb } from "./PageBreadcrumb-C5YFlIe1.mjs";
import { a as fetchSitterCountryCounts } from "./sitterSearch-C_fFQSGt.mjs";
import { o as publicSitPeriod } from "./publicOpenSits-BpSNlKH4.mjs";
import { c as fetchIntlOpenSits, f as intlPlaceLabel } from "./intlSitSearch-OBXWC3p_.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/GardiennageQuebec-BYV5Fegh.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Page « Gardiennage de maison au Québec » (lot QC1, 14/10/2026).
*
* Décision de Jérémie du 14/10/2026 : parler aux Québécois, propriétaires et
* gardiens, autant qu'aux gardiens de France qui veulent garder au Québec.
* Vocabulaire du Québec (« gardiennage de maison », « gardien de maison »,
* « garde d'animaux à domicile »). Textes réunis ici pour être vérifiés par
* les tests (doctrine Y3, ponctuation, sources officielles).
*
* Sources officielles citées (relues le 14/10/2026) :
* - AVE : https://www.canada.ca/fr/immigration-refugies-citoyennete/services/visiter-canada/ave.html
*   (mise à jour du 05/06/2026, « L'AVE ne coûte que 7 $ CA », voyage en avion).
* - Dispense de visa : https://www.diplomatie.gouv.fr/fr/conseils-aux-voyageurs/conseils-par-pays-destination/canada/
*   (« il n'y a pas d'obligation de visa pour les ressortissants français »,
*   séjours touristiques de moins de six mois ; AVE pour un vol vers le Canada).
* - Règles de séjour : site d'Immigration, Réfugiés et Citoyenneté Canada.
*/
var QUEBEC_PATH = "/gardiennage-maison-quebec";
var QUEBEC_URL = `https://guardiens.fr${QUEBEC_PATH}`;
var QUEBEC_TITLE = "Gardiennage de maison au Québec, gardiens de confiance";
var QUEBEC_DESCRIPTION = "Faites garder votre maison et vos animaux au Québec par un gardien de confiance, ou gardez une maison au Québec. Guardiens est gratuit, pour les propriétaires comme pour les gardiens.";
var QUEBEC_H1 = "Gardiennage de maison et d'animaux au Québec";
var QUEBEC_INTRO = "Vous partez quelques jours ou quelques semaines et vous cherchez quelqu'un de confiance pour veiller sur votre maison, votre chat ou votre chien ? Sur Guardiens, un gardien de maison s'installe chez vous pendant votre absence, en échange du logement. Vos animaux gardent leurs habitudes et votre maison reste habitée. Guardiens est gratuit, pour les propriétaires comme pour les gardiens.";
var AVE_URL = "https://www.canada.ca/fr/immigration-refugies-citoyennete/services/visiter-canada/ave.html";
var IRCC_URL = "https://www.canada.ca/fr/immigration-refugies-citoyennete.html";
var DIPLOMATIE_URL = "https://www.diplomatie.gouv.fr/fr/conseils-aux-voyageurs/conseils-par-pays-destination/canada/";
var QUEBEC_SECTIONS = [
	{
		id: "proprietaires",
		title: "Propriétaires au Québec : faire garder votre maison",
		paragraphs: ["Vous décrivez votre maison, vos animaux et vos dates. Les gardiens intéressés vous écrivent, vous consultez leur profil, leurs avis et leur vérification d'identité, puis vous choisissez la personne qui vous convient.", "Votre annonce paraît aussi dans les annonces internationales de Guardiens, consultées par les gardiens inscrits au Canada comme en France. La communauté québécoise de Guardiens démarre : publier tôt laisse aux gardiens qui viennent de loin le temps d'organiser leur séjour autour de votre garde."],
		steps: [
			"Publiez votre annonce : dates, animaux, maison, attentes.",
			"Lisez les messages des gardiens et leurs profils.",
			"Échangez dans la messagerie, et proposez une rencontre ou un appel vidéo si vous le souhaitez tous les deux.",
			"Choisissez votre gardien et préparez son arrivée avec le guide de la maison."
		]
	},
	{
		id: "gardiens-quebec",
		title: "Gardiens au Québec : rejoindre la communauté",
		paragraphs: ["Vous aimez les animaux et vous aimez découvrir de nouveaux coins ? Créez votre profil de gardien, indiquez votre ville et vos disponibilités : les annonces publiées près de chez vous vous arrivent en premier.", "Les premiers gardiens inscrits dans une région sont aussi les premiers que voient les propriétaires qui la rejoignent. Chaque garde réussie vous apporte un avis qui compte pour la suivante."]
	},
	{
		id: "gardiens-france",
		title: "Gardiens de France : garder une maison au Québec",
		paragraphs: [
			"Garder une maison au Québec, c'est vivre quelques semaines au rythme d'une ville ou d'un village, avec un chien à promener ou un chat qui vous attend le soir. Les annonces publiées au Canada figurent dans les annonces internationales de Guardiens.",
			"Pour un séjour touristique de moins de six mois, les citoyens français sont dispensés de visa. En avion, ils demandent une autorisation de voyage électronique (AVE), au prix de 7 $ CA, sur le site officiel du gouvernement du Canada.",
			"Une garde sur Guardiens est un échange entre particuliers : le logement contre une présence attentive et les soins aux animaux. Les règles qui encadrent votre séjour sont publiées par Immigration, Réfugiés et Citoyenneté Canada et par le ministère français des Affaires étrangères : consultez-les avant de confirmer une garde."
		]
	},
	{
		id: "vivre-la-garde",
		title: "Une garde au Québec, en pratique",
		paragraphs: [
			"De décembre à mars, l'hiver québécois est long et enneigé. Parlez ensemble du déneigement, du chauffage, des sorties du chien par grand froid et des contacts utiles en cas de tempête.",
			"Hors des grandes villes, les distances se comptent souvent en voiture : précisez dans l'annonce si un véhicule est disponible et où se trouvent l'épicerie et la clinique vétérinaire les plus proches.",
			"Au Québec, on parle de gardiennage de maison, de gardien ou de gardienne de maison et de garde d'animaux à domicile : autant de mots pour la même confiance."
		]
	}
];
var QUEBEC_FAQ = [
	{
		question: "Comment faire garder sa maison au Québec ?",
		answer: "Publiez une annonce sur Guardiens avec vos dates, vos animaux et votre maison. Les gardiens intéressés vous écrivent, vous échangez dans la messagerie et vous choisissez la personne qui vous convient."
	},
	{
		question: "Combien coûte le gardiennage de maison sur Guardiens ?",
		answer: "Guardiens est gratuit, pour les propriétaires comme pour les gardiens. La garde est un échange : le gardien est logé, le propriétaire part l'esprit tranquille."
	},
	{
		question: "Faut-il rencontrer le gardien avant la garde ?",
		answer: "La rencontre est proposée si vous le souhaitez tous les deux, en personne ou par appel vidéo quand le gardien arrive de loin."
	},
	{
		question: "Un gardien qui vient de France a-t-il besoin d'un visa ?",
		answer: "Pour un séjour touristique de moins de six mois, les citoyens français sont dispensés de visa. En avion, ils demandent une autorisation de voyage électronique (AVE) sur le site officiel du gouvernement du Canada, au prix de 7 $ CA."
	},
	{
		question: "Qui peut garder ma maison au Québec ?",
		answer: "Des gardiens inscrits sur Guardiens, au Québec comme en France. Chaque profil présente une présentation, des avis de gardes passées et, pour beaucoup, une identité vérifiée."
	}
];
function quebecJsonLd() {
	return [{
		"@context": "https://schema.org",
		"@type": "WebPage",
		"@id": `${QUEBEC_URL}#page`,
		url: QUEBEC_URL,
		name: QUEBEC_H1,
		description: QUEBEC_DESCRIPTION,
		inLanguage: "fr",
		about: {
			"@type": "Place",
			name: "Québec",
			address: {
				"@type": "PostalAddress",
				addressRegion: "QC",
				addressCountry: "CA"
			}
		},
		isPartOf: {
			"@type": "WebSite",
			name: "Guardiens",
			url: "https://guardiens.fr"
		}
	}, {
		"@context": "https://schema.org",
		"@type": "FAQPage",
		mainEntity: QUEBEC_FAQ.map((f) => ({
			"@type": "Question",
			name: f.question,
			acceptedAnswer: {
				"@type": "Answer",
				text: f.answer
			}
		}))
	}];
}
/**
* /gardiennage-maison-quebec (lot QC1, 14/10/2026) : page d'entrée pour les
* propriétaires et gardiens du Québec, et pour les gardiens de France qui
* veulent garder au Québec. Textes et FAQ : src/lib/quebecPage.ts.
* Blocs vivants : annonces ouvertes au Canada (fetchIntlOpenSits), gardiens
* inscrits au Canada (search_sitter_country_counts), guides locaux du Canada.
*/
var OWNER_SIGNUP = `/inscription?role=owner&redirect=${encodeURIComponent("/sits/create")}`;
var SITTER_SIGNUP = "/inscription?role=sitter";
var CANADA_LISTINGS = "/annonces/international?pays=CA";
function GardiennageQuebec() {
	const { data: sits = [] } = useQuery({
		queryKey: ["quebec-page-sits"],
		queryFn: async () => (await fetchIntlOpenSits()).filter((s) => s.place.country === "CA").slice(0, 6),
		staleTime: 3e5
	});
	const { data: sitterCount = 0 } = useQuery({
		queryKey: ["quebec-page-sitters"],
		queryFn: async () => (await fetchSitterCountryCounts()).find((r) => r.code === "CA")?.count ?? 0,
		staleTime: 3e5
	});
	const { data: guides = [] } = useQuery({
		queryKey: ["quebec-page-guides"],
		queryFn: async () => {
			const { data, error } = await supabase.from("city_guides").select("slug, city").eq("country", "CA").eq("published", true).order("city");
			if (error) throw error;
			return data ?? [];
		},
		staleTime: 3e5
	});
	const [owners, sittersQc, sittersFr, practical] = QUEBEC_SECTIONS;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
		title: QUEBEC_TITLE,
		description: QUEBEC_DESCRIPTION,
		path: QUEBEC_PATH,
		canonical: QUEBEC_URL,
		jsonLd: quebecJsonLd()
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl px-4 py-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageBreadcrumb, { items: [{ label: "Gardiennage de maison au Québec" }] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			className: "prose prose-stone max-w-none font-body",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-heading text-2xl md:text-4xl font-bold text-foreground",
					children: QUEBEC_H1
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-lg text-muted-foreground",
					children: QUEBEC_INTRO
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "not-prose my-6 flex flex-wrap gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: OWNER_SIGNUP,
							children: "Publier mon annonce"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: SITTER_SIGNUP,
							children: "Devenir gardien"
						})
					})]
				}),
				[owners, sittersQc].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					id: s.id,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-heading text-2xl font-semibold mt-8",
							children: s.title
						}),
						s.paragraphs.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: p }, p)),
						s.steps ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", { children: s.steps.map((step) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: step }, step)) }) : null
					]
				}, s.id)),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					id: "annonces",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-heading text-2xl font-semibold mt-8",
							children: "Annonces de garde au Canada"
						}),
						sits.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: sits.map((s) => {
							const period = publicSitPeriod(s.start_date, s.end_date);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: `/annonces/${s.slug || s.id}`,
									className: "underline",
									children: s.title || "Garde de maison"
								}),
								", ",
								intlPlaceLabel(s.place),
								period ? ` (${period.charAt(0).toLowerCase()}${period.slice(1)})` : ""
							] }, s.id);
						}) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Les prochaines annonces publiées au Canada apparaîtront ici dès leur mise en ligne." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: CANADA_LISTINGS,
							className: "underline",
							children: "Toutes les annonces au Canada"
						}), sitterCount > 0 ? ` · ${sitterCount} gardien${sitterCount > 1 ? "s" : ""} inscrit${sitterCount > 1 ? "s" : ""} au Canada` : ""] })
					]
				}),
				[sittersFr, practical].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					id: s.id,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-heading text-2xl font-semibold mt-8",
							children: s.title
						}),
						s.paragraphs.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: p }, p)),
						s.id === "gardiens-france" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted-foreground",
							children: [
								"Sources officielles :",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: AVE_URL,
									target: "_blank",
									rel: "noopener",
									className: "underline",
									children: "autorisation de voyage électronique (Canada)"
								}),
								",",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: IRCC_URL,
									target: "_blank",
									rel: "noopener",
									className: "underline",
									children: "Immigration, Réfugiés et Citoyenneté Canada"
								}),
								",",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: DIPLOMATIE_URL,
									target: "_blank",
									rel: "noopener",
									className: "underline",
									children: "conseils aux voyageurs (France)"
								}),
								"."
							]
						}) : null
					]
				}, s.id)),
				guides.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					id: "guides",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-heading text-2xl font-semibold mt-8",
							children: "Guides locaux au Canada"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Parcs, balades, vétérinaires et animaleries vérifiés dans OpenStreetMap, avec l'itinéraire pour chaque lieu." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: guides.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: `/guides/${g.slug}`,
							className: "underline",
							children: ["Guide de ", g.city]
						}) }, g.slug)) })
					]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					id: "faq",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-heading text-2xl font-semibold mt-8",
						children: "Questions fréquentes"
					}), QUEBEC_FAQ.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-heading text-lg font-semibold mt-4",
						children: f.question
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: f.answer })] }, f.question))]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
					className: "not-prose mt-10 border-primary/20 bg-primary/5",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "p-6 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-heading text-xl font-semibold text-foreground m-0",
								children: "Votre maison, vos animaux, une personne de confiance"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-muted-foreground m-0",
								children: "Publiez votre annonce, ou créez votre profil de gardien. Guardiens est gratuit."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: OWNER_SIGNUP,
										children: "Publier mon annonce"
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									variant: "outline",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: SITTER_SIGNUP,
										children: "Devenir gardien"
									})
								})]
							})
						]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
					className: "mt-10 text-sm text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold text-foreground mb-2",
						children: "À lire ensuite"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "space-y-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: CANADA_LISTINGS,
								className: "underline",
								children: "Annonces de garde au Canada"
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/actualites/comment-devenir-home-sitter-france-guide-debutant",
								className: "underline",
								children: "Devenir gardien, le guide"
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/guides",
								className: "underline",
								children: "Tous les guides locaux"
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/faq",
								className: "underline",
								children: "FAQ complète"
							}) })
						]
					})]
				})
			]
		})]
	})] });
}
//#endregion
export { GardiennageQuebec as default };
