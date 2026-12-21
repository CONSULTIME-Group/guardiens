import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as SITE_URL } from "./seo-CbbSMBCV.mjs";
import { i as SECTION_OG_IMAGES, r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { r as isLookOn } from "./lookPreview-BVTqDLEb.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as Card } from "./card-uiWJze1z.mjs";
import { t as Skeleton } from "./skeleton-DiZLvPFt.mjs";
import { a as ASSOCIATION_TYPE_VALUES, d as associationPlaceLabel, f as associationSpeciesLabel, i as ASSOCIATION_THEMES, m as associationTypeLabel, o as associationInitials, p as associationThemeRank, r as ASSOCIATION_SPECIES_VALUES, s as associationNeedChipLabel, t as ASSOCIATION_NEEDS_VALUES, u as associationNeedLabel } from "./associationLabels-C9zw97pr.mjs";
import { t as useIsMobile } from "./use-mobile-BHjt32rF.mjs";
import { t as LookFold } from "./LookFold-CeoG7Uzf.mjs";
import { t as PUBLIC_ASSOCIATION_COLUMNS } from "./types-sDY5_M_u.mjs";
import { n as associationMedia, r as isAssociationIndexable, t as AssociationFaq } from "./associationMedia-5Rp9PEpB.mjs";
import { n as faqPageJsonLd, t as ASSOCIATIONS_FAQ } from "./associationFaq-MQ5AbNEF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AssociationsListing-DltSchJp.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Invitation à se déclarer disponible pour une association animalière.
*
* C'est aujourd'hui le seul chemin visible vers le formulaire, qui vit dans la
* section compétences du profil. La destination suit l'état de la personne :
* gardien, propriétaire, ou visiteur qui doit d'abord créer son compte.
*/
var VolunteerInviteBlock = () => {
	const { isAuthenticated, activeRole } = useAuth();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-10 rounded-2xl border border-border bg-card p-5 md:p-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					className: "inline-block h-[2px] w-5 bg-terra"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] font-bold uppercase text-terra [letter-spacing:.16em]",
					children: "Donner un coup de main"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mt-2 font-heading text-lg md:text-xl font-semibold text-foreground",
				children: "Vous avez du temps pour les associations près de chez vous ?"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted-foreground",
				children: "Dites ce que vous savez faire et dans quels départements vous pouvez vous déplacer. On s'en sert pour rapprocher les associations des personnes disponibles."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				size: "sm",
				className: "mt-4 rounded-full",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: !isAuthenticated ? "/inscription" : activeRole === "owner" ? "/owner-profile?section=skills" : "/profile?section=competences",
					children: isAuthenticated ? "Me déclarer disponible" : "Créer mon compte pour me déclarer"
				})
			})
		]
	});
};
var META_TITLE = "Associations à soutenir : animaux, nature, solidarité | Guardiens";
var META_DESCRIPTION = "Refuges pour animaux, chantiers participatifs, nature, jardins partagés, solidarité et randonnées : des associations à soutenir, leurs besoins du moment et comment les aider.";
var NEED_CHIP_CLASS = {
	benevoles: "bg-pastel-peach text-pastel-peach-ink",
	familles_accueil: "bg-pastel-sage text-pastel-sage-ink",
	dons: "bg-pastel-honey text-pastel-honey-ink",
	participants: "bg-pastel-sage text-pastel-sage-ink"
};
/** Rang d'affichage : le thème (animaux en premier), puis le besoin de bénévoles, le type de structure, le nom. */
var TYPE_RANK = {
	faune_sauvage: 0,
	refuge: 1,
	sanctuaire: 2,
	familles_accueil: 3,
	autre: 4
};
var sortAssociations = (a, b) => {
	const themeA = associationThemeRank(a.association_type);
	const themeB = associationThemeRank(b.association_type);
	if (themeA !== themeB) return themeA - themeB;
	const needA = a.needs?.includes("benevoles") ? 0 : 1;
	const needB = b.needs?.includes("benevoles") ? 0 : 1;
	if (needA !== needB) return needA - needB;
	const typeA = TYPE_RANK[a.association_type] ?? 4;
	const typeB = TYPE_RANK[b.association_type] ?? 4;
	if (typeA !== typeB) return typeA - typeB;
	return a.name.localeCompare(b.name, "fr");
};
var AssociationCard = ({ association }) => {
	const [logoFailed, setLogoFailed] = (0, import_react.useState)(false);
	const media = associationMedia(association);
	const firstNeed = association.needs?.[0];
	const needChip = firstNeed ? associationNeedChipLabel(firstNeed) : "";
	const summary = association.tagline || association.description;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: `/associations/${association.slug}`,
		className: "group block",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "flex h-full flex-col gap-3 rounded-2xl p-5 transition-shadow group-hover:shadow-md",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-white",
						children: media.logoUrl && !logoFailed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: media.logoUrl,
							alt: `Logo de ${association.name}`,
							width: 64,
							height: 64,
							loading: "lazy",
							decoding: "async",
							onError: () => setLogoFailed(true),
							className: "h-full w-full object-contain p-1.5"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-heading text-xl font-bold text-pastel-sage-ink",
							children: associationInitials(association.name)
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-heading text-lg font-semibold leading-tight text-foreground",
							children: association.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted-foreground",
							children: associationPlaceLabel(association.city, association.departement_name)
						})]
					})]
				}),
				summary && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "line-clamp-3 text-[15px] leading-relaxed text-foreground",
					children: summary
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-auto flex flex-wrap gap-2",
					children: [needChip && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `rounded-full px-2.5 py-1 text-[13px] font-medium ${NEED_CHIP_CLASS[firstNeed] ?? "bg-muted text-muted-foreground"}`,
						children: needChip
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-full bg-muted px-2.5 py-1 text-[13px] text-muted-foreground",
						children: associationTypeLabel(association.association_type)
					})]
				}),
				association.species.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[13px] text-muted-foreground",
					children: association.species.map((sp) => associationSpeciesLabel(sp)).join(" · ")
				})
			]
		})
	});
};
/** Lot LIS13 : au téléphone, fiches d'associations par huit. */
var LOOK_ASSOS_PAGE = 8;
function AssociationsListing() {
	const [searchParams, setSearchParams] = useSearchParams();
	const lookPhone = useIsMobile() && isLookOn();
	const [lookShown, setLookShown] = (0, import_react.useState)(LOOK_ASSOS_PAGE);
	const themeParam = searchParams.get("theme");
	const theme = ASSOCIATION_THEMES.some((t) => t.key === themeParam) ? themeParam : "all";
	const themeTypes = ASSOCIATION_THEMES.find((t) => t.key === theme)?.types ?? ASSOCIATION_TYPE_VALUES;
	const showSpecies = theme === "all" || theme === "animaux";
	const [departement, setDepartement] = (0, import_react.useState)("all");
	const [type, setType] = (0, import_react.useState)("all");
	const [species, setSpecies] = (0, import_react.useState)("all");
	const [need, setNeed] = (0, import_react.useState)("all");
	const { data: associations = [], isLoading } = useQuery({
		queryKey: ["public-associations"],
		staleTime: 6e5,
		queryFn: async () => {
			const { data } = await supabase.from("public_animal_associations").select(PUBLIC_ASSOCIATION_COLUMNS).order("name");
			return data ?? [];
		}
	});
	const departements = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		associations.forEach((a) => map.set(a.departement_code, a.departement_name));
		return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0], "fr"));
	}, [associations]);
	const chooseTheme = (key) => {
		const next = new URLSearchParams(searchParams);
		if (key === "all") next.delete("theme");
		else next.set("theme", key);
		setSearchParams(next, { replace: true });
		setType("all");
		setSpecies("all");
	};
	const filtered = (0, import_react.useMemo)(() => associations.filter((a) => {
		if (theme !== "all" && !themeTypes.includes(a.association_type)) return false;
		if (departement !== "all" && a.departement_code !== departement) return false;
		if (type !== "all" && a.association_type !== type) return false;
		if (species !== "all" && !a.species.includes(species)) return false;
		if (need !== "all" && !(a.needs ?? []).includes(need)) return false;
		return true;
	}).sort(sortAssociations), [
		associations,
		theme,
		departement,
		type,
		species,
		need
	]);
	const indexable = associations.filter((a) => isAssociationIndexable(a));
	const departementCount = new Set(filtered.map((a) => a.departement_code)).size;
	const jsonLd = [
		{
			"@context": "https://schema.org",
			"@type": "CollectionPage",
			name: "Associations à soutenir",
			description: META_DESCRIPTION,
			url: `${SITE_URL}/associations`,
			inLanguage: "fr",
			mainEntity: {
				"@type": "ItemList",
				name: "Associations présentées par Guardiens",
				numberOfItems: indexable.length,
				itemListOrder: "https://schema.org/ItemListOrderAscending",
				itemListElement: indexable.slice(0, 100).map((a, i) => ({
					"@type": "ListItem",
					position: i + 1,
					url: `${SITE_URL}/associations/${a.slug}`,
					item: {
						"@type": "NGO",
						name: a.name,
						url: `${SITE_URL}/associations/${a.slug}`,
						address: {
							"@type": "PostalAddress",
							addressLocality: a.city,
							...a.postal_code ? { postalCode: a.postal_code } : {},
							addressCountry: "FR"
						}
					}
				}))
			}
		},
		faqPageJsonLd(ASSOCIATIONS_FAQ),
		{
			"@context": "https://schema.org",
			"@type": "BreadcrumbList",
			itemListElement: [{
				"@type": "ListItem",
				position: 1,
				name: "Accueil",
				item: `${SITE_URL}/`
			}, {
				"@type": "ListItem",
				position: 2,
				name: "Associations",
				item: `${SITE_URL}/associations`
			}]
		}
	];
	const selectClass = "h-10 rounded-md border border-input bg-background px-3 text-sm md:max-w-[240px]";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bg-background",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
			title: META_TITLE,
			description: META_DESCRIPTION,
			path: "/associations",
			canonical: `${SITE_URL}/associations`,
			image: SECTION_OG_IMAGES.associations.url,
			imageAlt: SECTION_OG_IMAGES.associations.alt,
			jsonLd,
			ready: !isLoading
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "container mx-auto px-4 py-6 md:py-10 max-w-6xl min-w-0",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "mb-6 md:mb-8",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-2xl md:text-4xl font-display font-bold",
							children: "Associations à soutenir près de chez vous"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-base md:text-lg text-muted-foreground max-w-3xl",
							children: "Cet espace fait connaître des associations auprès des membres de Guardiens : protection animale, chantiers participatifs, nature, jardins partagés, solidarité et randonnées. Pour chacune, vous trouvez son activité et ce dont elle a besoin aujourd'hui : des bénévoles, des dons, des familles d'accueil, des participants. Vous êtes une association ? Présentez la vôtre, l'espace est ouvert à toutes."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							size: "sm",
							className: "mt-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/contact?sujet=association",
								children: "Présenter mon association"
							})
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mb-4 flex flex-wrap gap-2",
					role: "group",
					"aria-label": "Thème",
					children: [{
						key: "all",
						label: "Toutes"
					}, ...ASSOCIATION_THEMES].map((t) => {
						const active = theme === t.key;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-pressed": active,
							onClick: () => chooseTheme(t.key),
							className: `min-h-10 rounded-full border px-4 text-sm font-medium transition-colors ${active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-foreground hover:bg-muted/40"}`,
							children: t.label
						}, t.key);
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-6 flex flex-col gap-2 md:flex-row",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: departement,
							onChange: (e) => setDepartement(e.target.value),
							className: selectClass,
							"aria-label": "Département",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "all",
								children: "Tous les départements"
							}), departements.map(([code, nom]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: code,
								children: [
									code,
									" ",
									nom
								]
							}, code))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: type,
							onChange: (e) => setType(e.target.value),
							className: selectClass,
							"aria-label": "Type d'association",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "all",
								children: "Tous les types"
							}), ASSOCIATION_TYPE_VALUES.filter((v) => themeTypes.includes(v)).map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: v,
								children: associationTypeLabel(v)
							}, v))]
						}),
						showSpecies && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: species,
							onChange: (e) => setSpecies(e.target.value),
							className: selectClass,
							"aria-label": "Espèce accueillie",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "all",
								children: "Toutes les espèces"
							}), ASSOCIATION_SPECIES_VALUES.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: v,
								children: associationSpeciesLabel(v)
							}, v))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: need,
							onChange: (e) => setNeed(e.target.value),
							className: selectClass,
							"aria-label": "Besoin de l'association",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "all",
								children: "Tous les besoins"
							}), ASSOCIATION_NEEDS_VALUES.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: v,
								children: associationNeedLabel(v)
							}, v))]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-4 text-sm text-muted-foreground",
					"aria-live": "polite",
					children: isLoading ? "Chargement des associations" : `${filtered.length} ${filtered.length > 1 ? "associations" : "association"}, ${departementCount} ${departementCount > 1 ? "départements" : "département"}`
				}),
				isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-5 sm:grid-cols-2 lg:grid-cols-3",
					children: [
						0,
						1,
						2
					].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-56 rounded-2xl" }, i))
				}) : filtered.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-5 sm:grid-cols-2 lg:grid-cols-3",
					children: (lookPhone ? filtered.slice(0, lookShown) : filtered).map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AssociationCard, { association: a }, a.id))
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground",
					children: "Aucune association ne correspond à ces filtres. Les premières fiches arrivent, revenez bientôt pour découvrir les associations présentées ici."
				}),
				lookPhone && !isLoading && filtered.length > lookShown && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setLookShown((n) => n + LOOK_ASSOS_PAGE),
					className: "mt-4 flex min-h-[54px] w-full items-center justify-center rounded-2xl border border-border bg-card text-[17px] font-semibold text-primary",
					"data-testid": "assos-look-more",
					children: `Voir les ${Math.min(filtered.length - lookShown, LOOK_ASSOS_PAGE)} suivantes`
				}),
				lookPhone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookFold, {
							id: "faq",
							title: "Questions fréquentes",
							sub: `${ASSOCIATIONS_FAQ.length} questions`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AssociationFaq, { items: ASSOCIATIONS_FAQ })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookFold, {
							id: "benevole",
							title: "Donner un coup de main",
							sub: "Devenir bénévole près de chez vous",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolunteerInviteBlock, {})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookFold, {
							id: "presenter",
							title: "Vous connaissez une association ?",
							sub: "Nous prenons contact avec elle",
							last: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								size: "sm",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/contact?sujet=association",
									children: "Présenter mon association"
								})
							})
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AssociationFaq, { items: ASSOCIATIONS_FAQ }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolunteerInviteBlock, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "mt-10 rounded-2xl border border-border bg-card p-5 md:p-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-heading text-lg md:text-xl font-semibold text-foreground",
								children: "Vous connaissez une association à présenter ?"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-muted-foreground",
								children: "Écrivez-nous : nous prenons contact avec elle et rédigeons sa fiche."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								size: "sm",
								className: "mt-4",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/contact?sujet=association",
									children: "Présenter mon association"
								})
							})
						]
					})
				] })
			]
		})]
	});
}
//#endregion
export { AssociationsListing as default };
