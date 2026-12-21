import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { r as isLookOn } from "./lookPreview-BVTqDLEb.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as ArrowRight } from "../_libs/lucide-react6.mjs";
import { n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as PageBreadcrumb } from "./PageBreadcrumb-C5YFlIe1.mjs";
import { t as useIsMobile } from "./use-mobile-BHjt32rF.mjs";
import { t as LookMaybeFold } from "./LookMaybeFold-DVFgf43M.mjs";
import { t as ORGANIZATION_NODE } from "./organizationNode-CY1ndrBI.mjs";
import { t as useInventaireCounts } from "./useInventaireCounts-B2uxLsL6.mjs";
import { t as communityTotals } from "./community-totals-b0jkiQvS.mjs";
import { t as usePublicStats } from "./usePublicStats-B3o7eOIp.mjs";
import { t as BADGE_DEFINITIONS } from "./badge-definitions-qqf3Jq7o.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Observatoire-BF8R8aAN.js
var import_jsx_runtime = require_jsx_runtime();
var EMPTY = {
	total_membres: 0,
	departements_couverts: 0,
	total_animaux: 0,
	total_logements: 0,
	par_espece: [],
	par_autonomie: [],
	par_niveau_activite: [],
	par_type_logement: [],
	par_environnement: [],
	calcule_le: null
};
function useSpeciesBreakdown() {
	return useQuery({
		queryKey: ["species-breakdown"],
		staleTime: 3e5,
		queryFn: async () => {
			const { data, error } = await supabase.rpc("get_species_breakdown");
			if (error) throw error;
			if (!data) throw new Error("get_species_breakdown: réponse vide");
			return {
				...EMPTY,
				...data
			};
		}
	});
}
/** Nombre de badges dérivé du catalogue, jamais recopié à la main. */
var BADGE_COUNT = Object.keys(BADGE_DEFINITIONS).length;
var buildKeyStats = (totals) => [
	{
		label: "Animaux accompagnés",
		value: new Intl.NumberFormat("fr-FR").format(totals.animals),
		detail: "Animaux gardés depuis 2021. Chiens, chats, NAC, en France entière."
	},
	{
		label: "Maisons gardées",
		value: new Intl.NumberFormat("fr-FR").format(totals.houses),
		detail: "Foyers gardés depuis 2021. Du studio urbain à la maison de campagne avec dépendances."
	},
	{
		label: "Espace propriétaire",
		value: "Gratuit",
		detail: "Guardiens est gratuit : aucune commission sur les gardes, aucun prélèvement entre membres. Modèle inchangé depuis la création."
	},
	{
		label: "Espace gardien",
		value: "Gratuit",
		detail: "Guardiens est gratuit : accès complet aux fonctionnalités."
	},
	{
		label: "Vérification d'identité",
		value: "Ouverte à tous",
		detail: "La vérification d'identité est ouverte à tous les membres. Vous envoyez une pièce d'identité, elle est analysée automatiquement, et les dossiers qui ne passent pas ce premier contrôle sont revus par l'équipe. Les profils validés affichent l'écusson « Identité vérifiée »."
	},
	{
		label: "Badges de reconnaissance",
		value: String(BADGE_COUNT),
		detail: "Système de badges couvrant la fiabilité, l'expérience, la spécialisation animale et l'engagement communautaire."
	},
	{
		label: "Trust Score",
		value: "0-100",
		detail: "Score de confiance public calculé sur l'identité vérifiée, les avis croisés, le nombre de gardes réalisées et l'ancienneté."
	},
	{
		label: "Hubs de proximité",
		value: "4",
		detail: "Lyon, Annecy, Grenoble, Chambéry : les zones où la densité de gardiens est la plus forte. La couverture, elle, s'étend à l'ensemble du territoire (voir la section de données ci-dessous)."
	}
];
var PAGE_URL = "https://guardiens.fr/observatoire-garde-animaux";
var SPECIES_LABELS = {
	cat: "Chats",
	dog: "Chiens",
	farm_animal: "Animaux de ferme",
	rodent: "Rongeurs",
	horse: "Chevaux",
	nac: "NAC",
	bird: "Oiseaux",
	fish: "Poissons",
	reptile: "Reptiles"
};
var AUTONOMY_LABELS = {
	all_day: "Toute la journée",
	"6h": "Jusqu'à six heures",
	"2h": "Deux heures maximum",
	never: "Jamais seul"
};
var ACTIVITY_LABELS = {
	calm: "Calme",
	moderate: "Modéré",
	sportive: "Sportif"
};
var HOUSING_LABELS = {
	house: "Maison",
	apartment: "Appartement",
	farm: "Ferme",
	other: "Autre"
};
var ENVIRONMENT_LABELS = {
	countryside: "Campagne",
	city_center: "Centre-ville",
	suburban: "Périurbain",
	seaside: "Bord de mer",
	mountain: "Montagne",
	forest: "Forêt"
};
var formatFrDate = (iso) => {
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return iso;
	return d.toLocaleDateString("fr-FR", {
		day: "numeric",
		month: "long",
		year: "numeric"
	});
};
var formatPct = (n) => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 }).format(n || 0);
/** Lot ANI1 : « Sur les 158 animaux dont le propriétaire l'a précisé. » */
var renseignesNote = (n) => typeof n === "number" && n > 0 ? `Sur les ${new Intl.NumberFormat("fr-FR").format(n)} animaux dont le propriétaire l'a précisé.` : null;
var BreakdownList = ({ title, rows, labels, note }) => {
	if (!rows?.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: `font-heading text-lg font-semibold text-foreground ${note ? "mb-1" : "mb-4"}`,
			children: title
		}),
		note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground mb-4",
			children: note
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-y-3",
			children: rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-baseline justify-between gap-3 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-medium text-foreground",
					children: labels[row.cle] ?? row.cle
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-muted-foreground tabular-nums",
					children: [
						new Intl.NumberFormat("fr-FR").format(row.nombre),
						" (",
						formatPct(row.part_pourcent),
						" %)"
					]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-1 h-1.5 rounded-full bg-muted overflow-hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-full rounded-full bg-primary",
					style: { width: `${Math.min(100, Math.max(0, row.part_pourcent || 0))}%` }
				})
			})] }, row.cle))
		})
	] });
};
var Observatoire = () => {
	const lookPhone = useIsMobile() && isLookOn();
	const { data: counts } = useInventaireCounts();
	const { data: species, isError: speciesError } = useSpeciesBreakdown();
	const fmt = (n) => new Intl.NumberFormat("fr-FR").format(n || 0);
	const { data: publicStats } = usePublicStats();
	const KEY_STATS = buildKeyStats(communityTotals(publicStats));
	const datasetSchema = {
		"@context": "https://schema.org",
		"@type": "Dataset",
		name: "Observatoire de la garde d'animaux à domicile en France, Guardiens",
		description: "Chiffres-clés sur la garde d'animaux à domicile (house-sitting, pet-sitting) en France : volumes, modèle économique, dispositif de confiance. Le jeu de données décrit également les membres de la plateforme Guardiens, leurs animaux (espèces, autonomie, niveau d'activité) et leurs logements (type, environnement), ainsi que les gardes réalisées depuis 2021.",
		url: PAGE_URL,
		variableMeasured: [
			"Répartition des animaux par espèce",
			"Répartition des animaux par durée de solitude supportée",
			"Répartition des animaux par niveau d'activité",
			"Répartition des logements par type",
			"Répartition des logements par environnement"
		],
		keywords: [
			"garde d'animaux à domicile",
			"garde de maison et de jardin",
			"house-sitting France",
			"pet-sitting France",
			"statistiques garde animaux"
		],
		creator: {
			"@type": "Organization",
			name: "Guardiens",
			url: "https://guardiens.fr"
		},
		license: "https://guardiens.fr/mentions-legales",
		isAccessibleForFree: true,
		datePublished: "2026-06-08",
		...species?.calcule_le ? { dateModified: species.calcule_le.slice(0, 10) } : {},
		inLanguage: "fr"
	};
	const orgSchema = {
		"@context": "https://schema.org",
		...ORGANIZATION_NODE
	};
	const articleSchema = {
		"@context": "https://schema.org",
		"@type": "Article",
		headline: "Observatoire de la garde d'animaux à domicile en France",
		description: "Chiffres-clés sur la garde d'animaux à domicile en France : volumes, modèle économique, dispositif de confiance, répartitions par espèce, autonomie, activité, type de logement et environnement.",
		mainEntityOfPage: PAGE_URL,
		url: PAGE_URL,
		inLanguage: "fr",
		datePublished: "2026-06-08",
		...species?.calcule_le ? { dateModified: species.calcule_le.slice(0, 10) } : {},
		author: {
			"@type": "Person",
			name: "Jérémie Martinot"
		},
		publisher: { "@id": "https://guardiens.fr/#organization" },
		isAccessibleForFree: true
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
		title: "Observatoire de la garde d'animaux à domicile en France | Guardiens",
		description: "Chiffres-clés sur la garde d'animaux à domicile en France : nombre d'animaux accompagnés, modèle économique, vérifications, badges. Datapoints sourcés Guardiens.",
		path: "/observatoire-garde-animaux",
		jsonLd: [
			datasetSchema,
			orgSchema,
			articleSchema,
			{
				"@context": "https://schema.org",
				"@type": "FAQPage",
				mainEntity: [
					{
						"@type": "Question",
						name: "D'où viennent les chiffres de cet observatoire ?",
						acceptedAnswer: {
							"@type": "Answer",
							text: "Les répartitions (espèces, autonomie, activité, logements) sont calculées directement sur les profils, animaux et logements déclarés par les membres de Guardiens. Les repères historiques proviennent de l'expérience des fondateurs entre 2021 et 2026."
						}
					},
					{
						"@type": "Question",
						name: "À quelle fréquence les données sont-elles mises à jour ?",
						acceptedAnswer: {
							"@type": "Answer",
							text: "Les répartitions sont recalculées automatiquement à partir de la base de la plateforme. La date de dernier calcul est affichée sur la page lorsqu'elle est disponible."
						}
					},
					{
						"@type": "Question",
						name: "La garde à domicile implique-t-elle un paiement entre particuliers ?",
						acceptedAnswer: {
							"@type": "Answer",
							text: "Non. Sur Guardiens, la garde repose sur un échange : le gardien loge sur place et veille sur les animaux et le logement, sans transaction financière directe entre membres, et aucune commission prélevée par la plateforme."
						}
					},
					{
						"@type": "Question",
						name: "Comment fonctionne la vérification d'identité ?",
						acceptedAnswer: {
							"@type": "Answer",
							text: "La vérification d'identité est ouverte à tous les membres, sans être obligatoire. La pièce envoyée est analysée automatiquement, et seuls les dossiers qui ne passent pas ce contrôle sont relus par l'équipe. Les profils validés affichent l'écusson « Identité vérifiée » ; les avis croisés et les indicateurs de fiabilité complètent le dispositif."
						}
					}
				]
			}
		],
		ready: Boolean(species) || speciesError
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-w-0",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageBreadcrumb, { items: [{ label: "Observatoire" }] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "max-w-4xl mx-auto px-4 pt-8 pb-10",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-heading text-3xl md:text-4xl font-bold text-foreground leading-tight mb-4",
						children: "Observatoire de la garde d'animaux à domicile en France"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-base md:text-lg text-muted-foreground leading-relaxed max-w-3xl",
						children: "Chiffres-clés, modèle économique, dispositif de confiance. Données issues de la plateforme Guardiens et de l'expérience terrain des fondateurs entre 2021 et 2026. Mises à jour régulières."
					}),
					species?.calcule_le ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-3 text-sm text-muted-foreground",
						children: [
							"Dernière mise à jour : ",
							formatFrDate(species.calcule_le),
							". Source : Guardiens, Jérémie Martinot, SIRET 894 864 040 00015."
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-sm text-muted-foreground",
						children: "Source : Guardiens, Jérémie Martinot, SIRET 894 864 040 00015."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				id: "datapoints",
				className: "max-w-5xl mx-auto px-4 pb-12 scroll-mt-24",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-heading text-2xl font-semibold text-foreground mb-6",
					children: "Volumes et activité"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
					children: KEY_STATS.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						className: "h-full",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "p-5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-3xl font-bold text-primary leading-none mb-2",
									children: s.value
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-semibold text-foreground mb-2",
									children: s.label
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground leading-relaxed",
									children: s.detail
								})
							]
						})
					}, s.label))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookMaybeFold, {
				on: lookPhone,
				id: "inventaire",
				title: "Notre inventaire vivant",
				sub: "Villes, races et lieux recensés",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "max-w-5xl mx-auto px-4 py-12 border-t border-border",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-heading text-2xl font-semibold text-foreground mb-2",
							children: "Notre inventaire vivant"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted-foreground mb-6",
							children: "Compteurs recalculés à chaque visite : ce que nous avons publié, pas des estimations."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-3xl font-bold text-primary leading-none mb-2",
											children: fmt(counts?.cities_total || 0)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-semibold text-foreground mb-1",
											children: "Villes couvertes"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground",
											children: "Guides locaux publiés."
										})
									]
								}) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-3xl font-bold text-primary leading-none mb-2",
											children: fmt(counts?.breeds_total || 0)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-semibold text-foreground mb-1",
											children: "Races documentées"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground",
											children: "Fiches complètes avec conseils de garde."
										})
									]
								}) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-3xl font-bold text-primary leading-none mb-2",
											children: fmt(counts?.places_total || 0)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-semibold text-foreground mb-1",
											children: "Lieux dog-friendly"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground",
											children: "Parcs, cafés, sentiers, vétérinaires…"
										})
									]
								}) })
							]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookMaybeFold, {
				on: lookPhone,
				id: "profils",
				title: "Que disent les profils de nos membres ?",
				sub: "Espèces, expérience, attentes",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "max-w-5xl mx-auto px-4 py-12 border-t border-border",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-heading text-2xl font-semibold text-foreground mb-2",
							children: "Que disent les profils de nos membres ?"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted-foreground mb-6 max-w-3xl leading-relaxed",
							children: "Ces chiffres viennent des profils créés sur Guardiens et se recalculent à chaque visite. Ils décrivent nos membres, leurs animaux et leurs logements, pas les gardes réalisées."
						}),
						speciesError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Les données de la plateforme ne sont pas disponibles pour le moment."
						}) : !species ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Chargement des données en cours."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-10",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
										className: "p-5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-3xl font-bold text-primary leading-none mb-2",
												children: fmt(species.total_membres)
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm font-semibold text-foreground mb-1",
												children: "Membres inscrits"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-muted-foreground",
												children: "Propriétaires et gardiens confondus."
											})
										]
									}) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
										className: "p-5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-3xl font-bold text-primary leading-none mb-2",
												children: fmt(species.departements_couverts)
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm font-semibold text-foreground mb-1",
												children: "Départements couverts"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-muted-foreground",
												children: "Départements où au moins un membre est inscrit."
											})
										]
									}) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
										className: "p-5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-3xl font-bold text-primary leading-none mb-2",
												children: fmt(species.total_animaux)
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm font-semibold text-foreground mb-1",
												children: "Animaux déclarés"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-muted-foreground",
												children: "Renseignés par les membres sur leur profil."
											})
										]
									}) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
										className: "p-5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-3xl font-bold text-primary leading-none mb-2",
												children: fmt(species.total_logements)
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm font-semibold text-foreground mb-1",
												children: "Logements référencés"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-muted-foreground",
												children: "Logements décrits par les membres."
											})
										]
									}) })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-10 md:grid-cols-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BreakdownList, {
										title: "Quelles espèces vivent chez nos membres ?",
										rows: species.par_espece,
										labels: SPECIES_LABELS
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BreakdownList, {
										title: "Combien de temps ces animaux peuvent-ils rester seuls ?",
										rows: species.par_autonomie,
										labels: AUTONOMY_LABELS,
										note: renseignesNote(species.animaux_autonomie_renseignee)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BreakdownList, {
										title: "Quel est leur niveau d'activité ?",
										rows: species.par_niveau_activite,
										labels: ACTIVITY_LABELS,
										note: renseignesNote(species.animaux_activite_renseignee)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BreakdownList, {
										title: "Dans quels logements vivent-ils ?",
										rows: species.par_type_logement,
										labels: HOUSING_LABELS
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BreakdownList, {
										title: "Dans quel environnement ?",
										rows: species.par_environnement,
										labels: ENVIRONMENT_LABELS
									})
								]
							}),
							species.calcule_le ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-8 text-sm text-muted-foreground",
								children: [
									"Calculé le ",
									formatFrDate(species.calcule_le),
									"."
								]
							}) : null
						] })
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookMaybeFold, {
				on: lookPhone,
				id: "modele",
				title: "Le modèle économique en clair",
				sub: "Comment Guardiens fonctionne",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "max-w-4xl mx-auto px-4 py-12 border-t border-border",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-heading text-2xl font-semibold text-foreground mb-6",
						children: "Le modèle économique en clair"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4 text-foreground leading-relaxed",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"Guardiens fonctionne sur un modèle volontairement déséquilibré : ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "les propriétaires d'animaux n'ont jamais rien à payer" }),
							". Pas d'inscription, pas de frais de mise en relation, pas de commission sur les gardes. C'est un choix structurel qui distingue la plateforme depuis sa création."
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Guardiens est gratuit. Vous accédez à l'ensemble des fonctionnalités, et vous restez libre à tout moment." }), " Aucune commission n'est prélevée sur les échanges, parce qu'il n'y a pas de transaction financière entre membres : l'échange repose sur la garde du logement contre la garde des animaux."] })]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookMaybeFold, {
				on: lookPhone,
				id: "confiance",
				title: "Dispositif de confiance",
				sub: "Comment la confiance se construit",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "max-w-4xl mx-auto px-4 py-12 border-t border-border",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-heading text-2xl font-semibold text-foreground mb-6",
						children: "Dispositif de confiance"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4 text-foreground leading-relaxed",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								"La ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "vérification d'identité" }),
								" est ouverte à tous les membres. Vous envoyez une pièce d'identité, elle est analysée automatiquement, et les dossiers qui ne passent pas ce premier contrôle sont revus par l'équipe. Les profils validés affichent l'écusson « Identité vérifiée ». Regardez cet écusson avant de choisir."
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								"À l'issue de chaque garde, propriétaires et gardiens laissent un ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "avis croisé détaillé" }),
								". Ces avis alimentent le ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Trust Score (0 à 100)" }),
								", calculé sur l'identité vérifiée, le volume d'avis, la note moyenne, le nombre de gardes réalisées et l'ancienneté du compte."
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								"Un système de ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [BADGE_COUNT, " badges de reconnaissance"] }),
								" distingue les profils particulièrement fiables, expérimentés ou engagés (Super Sitter, Identité vérifiée, Spécialiste NAC, Sceau de cire fondateur, etc.). Les badges sont attribués automatiquement selon des règles publiques."
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								"Le réseau ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Gardien d'Urgence" }),
								" est à venir : il ouvrira dès que chaque secteur comptera assez de gardiens expérimentés. Une alerte prioritaire pourra alors être envoyée à ses membres éligibles, en complément du gardien titulaire."
							] })
						]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookMaybeFold, {
				on: lookPhone,
				id: "couverture",
				title: "Couverture géographique",
				sub: "Où se trouvent les membres",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "max-w-4xl mx-auto px-4 py-12 border-t border-border",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-heading text-2xl font-semibold text-foreground mb-6",
							children: "Couverture géographique"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-foreground leading-relaxed mb-4",
							children: [
								"Guardiens est une plateforme française à ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "couverture nationale" }),
								". Les hubs de proximité (densité de gardiens la plus élevée) sont :"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "space-y-2 mb-6",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/house-sitting/lyon",
									className: "text-primary hover:underline font-medium",
									children: "Lyon, Rhône"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: " : maillage urbain dense, gardiens à toute heure."
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/house-sitting/annecy",
									className: "text-primary hover:underline font-medium",
									children: "Annecy, Haute-Savoie"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: " : gardiens habitués à la montagne, gestion hivernale, affluence estivale."
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/house-sitting/grenoble",
									className: "text-primary hover:underline font-medium",
									children: "Grenoble, Isère"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: " : bassin grenoblois, communes alentours, gardiens randonneurs."
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/house-sitting/chambery",
									className: "text-primary hover:underline font-medium",
									children: "Chambéry, Savoie"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: " : gardiens savoyards, gestion saisonnière, gardes longues."
								})] })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Hors hubs, la plateforme est utilisable partout en France métropolitaine. La densité de gardiens varie selon les zones ; nous publions un signal de proximité directement dans chaque annonce."
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookMaybeFold, {
				on: lookPhone,
				id: "methode",
				title: "Méthodologie et sources",
				sub: "D'où viennent les chiffres",
				last: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "max-w-4xl mx-auto px-4 py-12 border-t border-border",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-heading text-2xl font-semibold text-foreground mb-6",
						children: "Méthodologie et sources"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 text-sm text-muted-foreground leading-relaxed",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Les chiffres « maisons gardées » et « animaux accompagnés » cumulent les gardes réalisées depuis 2021. Ils se mettent à jour à chaque garde terminée, comme sur la page d'accueil." }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								"Guardiens est gratuit, nos engagements sont publiés sur ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/tarifs",
									className: "text-primary hover:underline",
									children: "la page Nos engagements"
								}),
								"."
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								"Les éléments structurels (vérification d'identité, badges, Trust Score, futur réseau Gardien d'Urgence) sont décrits sur ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/a-propos",
									className: "text-primary hover:underline",
									children: "la page À propos"
								}),
								" et dans la ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/faq",
									className: "text-primary hover:underline",
									children: "FAQ"
								}),
								"."
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Données librement réutilisables avec attribution à Guardiens (https://guardiens.fr) et indication de la date de consultation." })
						]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "max-w-4xl mx-auto px-4 py-16 text-center border-t border-border",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-heading text-2xl md:text-3xl font-bold text-foreground mb-4",
						children: "Vous voulez tester ?"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground mb-6",
						children: "Publication d'annonce gratuite, candidatures sous quelques jours."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col sm:flex-row items-center justify-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/inscription?role=owner",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "lg",
								className: "gap-2",
								children: ["Créer mon annonce", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/tarifs",
							className: "text-sm text-primary hover:underline",
							children: "Voir le détail des tarifs →"
						})]
					})
				]
			})
		]
	})] });
};
//#endregion
export { Observatoire as default, renseignesNote };
