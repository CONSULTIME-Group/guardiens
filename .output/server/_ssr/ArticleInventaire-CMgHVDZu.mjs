import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as CircleCheck } from "../_libs/lucide-react38.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { t as PageBreadcrumb } from "./PageBreadcrumb-C5YFlIe1.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { t as Checkbox } from "./checkbox-DLkrQXTn.mjs";
import { n as RadioGroupItem, t as RadioGroup } from "./radio-group-DqJbfafE.mjs";
import { n as withOrganizationGraph } from "./organizationNode-CY1ndrBI.mjs";
import { t as useInventaireCounts } from "./useInventaireCounts-B2uxLsL6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/inventaire-guardiens-france-2AXx_C5Y.js
var inventaire_guardiens_france_default = "/assets/inventaire-guardiens-france-B9YNl0dn.jpg";
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/ArticleInventaire-CMgHVDZu.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var OPTIONS = [
	{
		value: "city",
		label: "Fiche ville",
		subjectLabel: "Quelle ville ?",
		subjectPlaceholder: "Ex : Bordeaux, Rennes, Nantes…"
	},
	{
		value: "breed",
		label: "Fiche de race",
		subjectLabel: "Quelle race ?",
		subjectPlaceholder: "Ex : Cavalier King Charles, Chartreux…"
	},
	{
		value: "places",
		label: "Lieux dog-friendly",
		subjectLabel: "Quelle ville ou zone ?",
		subjectPlaceholder: "Ex : parcs à Marseille"
	},
	{
		value: "pros",
		label: "Professionnels",
		subjectLabel: "Quel besoin ?",
		subjectPlaceholder: "Ex : vétérinaires de garde à Toulouse"
	},
	{
		value: "other",
		label: "Autre demande",
		subjectLabel: "Sujet",
		subjectPlaceholder: "Décrivez brièvement"
	}
];
function AnalysisRequestForm({ contextCity }) {
	const [type, setType] = (0, import_react.useState)("city");
	const [subject, setSubject] = (0, import_react.useState)("");
	const [details, setDetails] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [website, setWebsite] = (0, import_react.useState)("");
	const [consent, setConsent] = (0, import_react.useState)(false);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [ticket, setTicket] = (0, import_react.useState)(null);
	const active = OPTIONS.find((o) => o.value === type);
	const submit = async (e) => {
		e.preventDefault();
		if (!consent) {
			toast.error("Merci d'accepter le traitement de vos données");
			return;
		}
		if (subject.trim().length < 2) {
			toast.error("Précisez votre demande");
			return;
		}
		setLoading(true);
		try {
			const { data, error } = await supabase.functions.invoke("submit-analysis-request", { body: {
				request_type: type,
				subject: subject.trim(),
				details: details.trim() || void 0,
				email: email.trim() || void 0,
				city_context: contextCity,
				website
			} });
			if (error) throw error;
			if (data?.error === "rate_limited") {
				toast.error("Trop de demandes. Réessayez dans quelques minutes.");
				return;
			}
			if (data?.ok) {
				setTicket(data.ticket || "OK");
				setSubject("");
				setDetails("");
				setEmail("");
				setConsent(false);
			} else toast.error("Envoi impossible pour l'instant");
		} catch (err) {
			console.error(err);
			toast.error("Erreur d'envoi, réessayez plus tard");
		} finally {
			setLoading(false);
		}
	};
	if (ticket) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "rounded-xl border border-border bg-card p-6 sm:p-8",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-start gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-6 w-6 text-primary shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-heading text-lg font-semibold text-foreground mb-1",
					children: "Demande bien reçue"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted-foreground",
					children: [
						"Numéro de suivi : ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-mono",
							children: ticket
						}),
						". Nous étudions chaque demande manuellement. Si votre email est renseigné, nous vous prévenons dès qu'une analyse est disponible."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					size: "sm",
					className: "mt-4",
					onClick: () => setTicket(null),
					children: "Faire une autre demande"
				})
			] })]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: submit,
		className: "rounded-xl border border-border bg-card p-6 sm:p-8 space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-heading text-lg font-semibold text-foreground mb-1",
				children: "Demandez une analyse personnalisée"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Ville, race, lieu, pro : dites-nous ce qui vous manque. C'est gratuit et lu par l'équipe."
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Type de demande" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroup, {
					value: type,
					onValueChange: (v) => setType(v),
					className: "grid grid-cols-1 sm:grid-cols-2 gap-2",
					children: OPTIONS.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						htmlFor: `req-${o.value}`,
						className: "flex items-center gap-2 rounded-lg border border-border p-3 cursor-pointer hover:border-primary/50 transition-colors",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroupItem, {
							id: `req-${o.value}`,
							value: o.value
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm font-medium",
							children: o.label
						})]
					}, o.value))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "subject",
					children: active.subjectLabel
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					id: "subject",
					value: subject,
					onChange: (e) => setSubject(e.target.value),
					placeholder: active.subjectPlaceholder,
					maxLength: 200,
					required: true
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "details",
					children: "Précisions (facultatif)"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					id: "details",
					value: details,
					onChange: (e) => setDetails(e.target.value),
					placeholder: "Contexte, contraintes, ce que vous cherchez exactement…",
					maxLength: 2e3,
					rows: 4
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "email",
					children: "Email (facultatif, pour être prévenu)"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					id: "email",
					type: "email",
					value: email,
					onChange: (e) => setEmail(e.target.value),
					placeholder: "vous@exemple.fr",
					maxLength: 255,
					autoComplete: "email"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				"aria-hidden": "true",
				className: "absolute -left-[9999px] w-px h-px overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					htmlFor: "website",
					children: "Votre site (laisser vide)"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					id: "website",
					type: "text",
					tabIndex: -1,
					autoComplete: "off",
					value: website,
					onChange: (e) => setWebsite(e.target.value)
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex items-start gap-2 text-sm text-muted-foreground cursor-pointer",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
					checked: consent,
					onCheckedChange: (v) => setConsent(v === true),
					className: "mt-0.5"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					"J'accepte que Guardiens traite ma demande. Les données sont utilisées uniquement pour vous répondre. Voir la",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/confidentialite",
						className: "text-primary underline",
						target: "_blank",
						rel: "noopener",
						children: "politique de confidentialité"
					}),
					"."
				] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "submit",
				disabled: loading || !consent,
				className: "w-full sm:w-auto gap-2",
				children: [loading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), loading ? "Envoi…" : "Envoyer ma demande"]
			})
		]
	});
}
var PAGE_URL = "https://guardiens.fr/actualites/inventaire-guardiens-france";
var TITLE = "L'inventaire vivant de Guardiens : ce que couvre la plateforme, aujourd'hui";
var DESCRIPTION = "Combien de villes, de races, de lieux dog-friendly, de professionnels sont référencés sur Guardiens. Chiffres mis à jour en direct, et un formulaire pour demander une analyse personnalisée.";
var SPECIES_LABELS = {
	dog: "chiens",
	cat: "chats",
	rodent: "rongeurs",
	bird: "oiseaux",
	horse: "chevaux",
	farm_animal: "animaux de ferme"
};
var PLACE_LABELS = {
	dog_park: "parcs canins",
	general_park: "parcs et jardins",
	dog_friendly_cafe: "cafés dog-friendly",
	walk_trail: "balades et sentiers",
	pet_shop: "animaleries",
	vet: "vétérinaires"
};
function fmt(n) {
	return new Intl.NumberFormat("fr-FR").format(n || 0);
}
function ArticleInventaire() {
	const { data: counts } = useInventaireCounts();
	const c = counts ?? {
		cities_total: 0,
		places_total: 0,
		places_by_category: {},
		breeds_total: 0,
		breeds_by_species: {},
		generated_at: (/* @__PURE__ */ new Date()).toISOString()
	};
	const speciesEntries = Object.entries(c.breeds_by_species).sort((a, b) => b[1] - a[1]);
	const placesEntries = Object.entries(c.places_by_category).sort((a, b) => b[1] - a[1]);
	const articleSchema = {
		"@context": "https://schema.org",
		"@type": "Article",
		headline: TITLE,
		description: DESCRIPTION,
		url: PAGE_URL,
		datePublished: "2026-07-05",
		dateModified: c.generated_at,
		image: `https://guardiens.fr${inventaire_guardiens_france_default}`,
		author: [{
			"@type": "Person",
			name: "Jérémie",
			url: "https://guardiens.fr/auteurs/jeremie"
		}, {
			"@type": "Person",
			name: "Elisa",
			url: "https://guardiens.fr/auteurs/elisa"
		}],
		publisher: { "@id": "https://guardiens.fr/#organization" },
		mainEntityOfPage: {
			"@type": "WebPage",
			"@id": PAGE_URL
		}
	};
	const datasetSchema = {
		"@context": "https://schema.org",
		"@type": "Dataset",
		name: "Inventaire vivant Guardiens",
		description: "Compteurs publics de la plateforme Guardiens : villes couvertes, races documentées, lieux dog-friendly, professionnels référencés.",
		url: PAGE_URL,
		creator: {
			"@type": "Organization",
			name: "Guardiens",
			url: "https://guardiens.fr"
		},
		isAccessibleForFree: true,
		inLanguage: "fr",
		dateModified: c.generated_at
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
			title: TITLE,
			description: DESCRIPTION,
			path: "/actualites/inventaire-guardiens-france",
			image: inventaire_guardiens_france_default,
			type: "article",
			publishedAt: "2026-07-05",
			author: "Jérémie et Elisa"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Head, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
				type: "application/ld+json",
				children: JSON.stringify(withOrganizationGraph(articleSchema))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
				type: "application/ld+json",
				children: JSON.stringify(datasetSchema)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
				type: "application/ld+json",
				children: JSON.stringify({
					"@context": "https://schema.org",
					"@type": "FAQPage",
					mainEntity: [
						{
							"@type": "Question",
							name: "Comment ces chiffres sont-ils calculés ?",
							acceptedAnswer: {
								"@type": "Answer",
								text: "Ils sont extraits en direct de notre base : guides de ville publiés, fiches de race, lieux dog-friendly référencés, fiches professionnelles actives. Rien n'est estimé."
							}
						},
						{
							"@type": "Question",
							name: "Puis-je demander une fiche ville ou une race qui manque ?",
							acceptedAnswer: {
								"@type": "Answer",
								text: "Oui, via le formulaire de cette page. Chaque demande est lue par l'équipe et priorisée selon le nombre de personnes qui la remontent."
							}
						},
						{
							"@type": "Question",
							name: "Combien coûte Guardiens ?",
							acceptedAnswer: {
								"@type": "Answer",
								text: "Guardiens est gratuit, pour tous les membres, et aucune commission n'est prélevée sur les gardes."
							}
						}
					]
				})
			})
		] }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-w-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageBreadcrumb, { items: [{
				label: "Le journal",
				href: "/actualites"
			}, { label: "Inventaire vivant" }] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "max-w-3xl mx-auto px-4 py-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: "mb-8",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "font-heading text-3xl md:text-4xl font-bold text-foreground leading-tight mb-3",
							children: TITLE
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-base md:text-lg text-muted-foreground leading-relaxed",
							children: DESCRIPTION
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mb-8 -mx-2 sm:-mx-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: inventaire_guardiens_france_default,
							alt: "Carte de France illustrée à la gouache, parsemée de petites maisons et d'animaux de compagnie",
							className: "block w-full h-auto rounded-xl",
							loading: "eager",
							decoding: "async",
							width: 1600,
							height: 896
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "mb-12",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-heading text-2xl font-semibold text-foreground mb-5",
								children: "Ce que couvre Guardiens, en chiffres"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-foreground leading-relaxed mb-5",
								children: "Ces compteurs sont recalculés à chaque visite. Ils reflètent ce que nous avons publié, pas des estimations. Quand une ligne monte, c'est du travail éditorial réel."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
										value: fmt(c.cities_total),
										label: "Villes couvertes",
										detail: "Guides locaux publiés."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
										value: fmt(c.breeds_total),
										label: "Races documentées",
										detail: "Fiches complètes avec conseils de garde."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
										value: fmt(c.places_total),
										label: "Lieux dog-friendly",
										detail: "Parcs, cafés, sentiers, animaleries, vétérinaires."
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-4 text-xs text-muted-foreground",
								children: [
									"Compteurs mis à jour en direct. Dernière lecture :",
									" ",
									new Date(c.generated_at).toLocaleString("fr-FR", {
										dateStyle: "long",
										timeStyle: "short"
									}),
									"."
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "mb-12",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-heading text-2xl font-semibold text-foreground mb-4",
								children: "Les villes que nous couvrons"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-foreground leading-relaxed mb-4",
								children: "Nous ne publions pas de guide pour publier. Chaque ville a été retenue parce qu'un besoin réel remonte du terrain : des propriétaires cherchent, des gardiens habitent là, des lieux dog-friendly méritent d'être documentés. Les hubs de proximité de la plateforme restent Lyon, Annecy, Grenoble et Chambéry, mais la couverture s'étend France entière."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-foreground leading-relaxed mb-4",
								children: "Une ville vous manque ? Demandez-la en bas de page. Nous priorisons celles qui reviennent le plus."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/guides",
									className: "text-primary hover:underline text-sm font-medium",
									children: "Voir tous les guides locaux →"
								})
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "mb-12",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-heading text-2xl font-semibold text-foreground mb-4",
								children: "Les races et espèces documentées"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-foreground leading-relaxed mb-5",
								children: "Une fiche de race, chez nous, ne se contente pas de citer le poids et l'espérance de vie. Elle explique comment aborder l'animal quand on le garde : tempérament, exercice, alimentation, comportement avec les inconnus, points de vigilance santé. C'est fait pour être utile aux gardiens autant qu'aux propriétaires."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-3",
								children: [speciesEntries.map(([species, n]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-lg border border-border bg-card p-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-2xl font-bold text-primary leading-none",
										children: fmt(n)
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-foreground capitalize mt-1",
										children: SPECIES_LABELS[species] || species
									})]
								}, species)), speciesEntries.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground",
									children: "Aucune fiche publiée pour le moment."
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-5",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/races",
									className: "text-primary hover:underline text-sm font-medium",
									children: "Explorer les fiches de race →"
								})
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "mb-12",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-heading text-2xl font-semibold text-foreground mb-4",
								children: "Les lieux dog-friendly recensés"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-foreground leading-relaxed mb-5",
								children: "Parcs canins, sentiers de balade, cafés qui acceptent les chiens, animaleries, vétérinaires : nous documentons les adresses qui rendent la garde plus simple, ville par ville."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-3",
								children: [placesEntries.map(([cat, n]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-lg border border-border bg-card p-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-2xl font-bold text-primary leading-none",
										children: fmt(n)
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-foreground mt-1",
										children: PLACE_LABELS[cat] || cat
									})]
								}, cat)), placesEntries.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground",
									children: "Aucun lieu recensé pour le moment."
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "mb-12",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-heading text-2xl font-semibold text-foreground mb-4",
							children: "Ce que dit le terrain"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4 text-foreground leading-relaxed",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Depuis 2021, en tant que fondateurs, nous avons accompagné 234 animaux et gardé 37 maisons. Cette période a servi à valider une intuition simple : la garde à domicile entre particuliers, gratuite, tient debout quand la confiance est bâtie en amont. Vérification d'identité, avis croisés, badges publics, Trust Score : rien de tout cela n'est cosmétique." }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Ce que nous voyons monter : la demande de proximité. Les gens du coin, ceux qu'on croise vraiment. C'est ce qui nous fait ajouter des villes une à une, plutôt que de tirer une couverture bâclée sur toute la France." }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Ce qui manque encore : plus de fiches de race pour les NAC, plus de lieux dog-friendly dans les villes moyennes, plus de vétérinaires de garde documentés. Tout ce qu'on peut ajouter grâce à vos remontées, on l'ajoute." })
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						id: "demande",
						className: "mb-12 scroll-mt-20",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-heading text-2xl font-semibold text-foreground mb-4",
								children: "Une analyse manque ? Demandez-la"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-foreground leading-relaxed mb-6",
								children: "Pas de ping automatique, pas de robot. Une personne lit chaque demande. Si vous laissez un email, on vous prévient quand l'analyse est prête."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnalysisRequestForm, {})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-10 pt-8 border-t border-border",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted-foreground italic",
							children: [
								"Article rédigé par Jérémie et Elisa, fondateurs de Guardiens. Dernière mise à jour :",
								" ",
								new Date(c.generated_at).toLocaleDateString("fr-FR", { dateStyle: "long" }),
								"."
							]
						})
					})
				]
			})]
		})
	] });
}
function StatCard({ value, label, detail }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
		className: "h-full",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "p-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-3xl font-bold text-primary leading-none mb-2",
					children: value
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-semibold text-foreground mb-1",
					children: label
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground leading-relaxed",
					children: detail
				})
			]
		})
	});
}
//#endregion
export { ArticleInventaire as default };
