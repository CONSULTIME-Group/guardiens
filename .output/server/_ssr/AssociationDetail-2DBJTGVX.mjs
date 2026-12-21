import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as useLocation$1, s as useParams$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as SITE_URL } from "./seo-CbbSMBCV.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as Share2 } from "../_libs/lucide-react137.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as Skeleton } from "./skeleton-DiZLvPFt.mjs";
import { c as associationNeedCtaLabel, d as associationPlaceLabel, f as associationSpeciesLabel, h as isAnimalAssociationType, l as associationNeedDetailLabel, m as associationTypeLabel, o as associationInitials, s as associationNeedChipLabel, u as associationNeedLabel } from "./associationLabels-C9zw97pr.mjs";
import { r as associationLocalActions } from "./localUsefulActions-BYLbrCEU.mjs";
import { f as DropdownMenuTrigger, i as DropdownMenuItem, n as DropdownMenuContent, t as DropdownMenu } from "./dropdown-menu-3_ZBhBD4.mjs";
import { t as formatDateRangeFr } from "./formatDateRangeFr-kDhMjuBO.mjs";
import { t as PublicLoadError } from "./ErrorPage-D1Mhq6bh.mjs";
import NotFound from "./NotFound-aIkpHi4m.mjs";
import { n as buildAssociationTitle } from "./seoTitle-BrQnaD8L.mjs";
import { t as buildOgImageUrl } from "./ogImage-CQ_9zFpp.mjs";
import { n as normalizeJsonArray, t as PUBLIC_ASSOCIATION_COLUMNS } from "./types-sDY5_M_u.mjs";
import { n as associationMedia, r as isAssociationIndexable, t as AssociationFaq } from "./associationMedia-5Rp9PEpB.mjs";
import { n as faqPageJsonLd } from "./associationFaq-MQ5AbNEF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AssociationDetail-2DBJTGVX.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Compteur public des personnes déclarées disponibles pour donner un coup de
* main à une association, par département.
*
* Source : la vue `public_volunteer_counts`, lisible par tout le monde. Elle
* applique un seuil de 3 en base : un département sous ce seuil n'y figure
* simplement pas. Le composant suit la même règle et ne rend rien du tout
* quand le département est absent : pas d'état vide, pas de zéro, pas de
* message d'attente. Il s'allumera le jour où le seuil sera franchi.
*/
var useVolunteerCounts = () => {
	const { data } = useQuery({
		queryKey: ["public-volunteer-counts"],
		staleTime: 18e5,
		queryFn: async () => {
			const { data } = await supabase.from("public_volunteer_counts").select("departement_code, nb_disponibles");
			return data ?? [];
		}
	});
	return new Map((data ?? []).map((r) => [String(r.departement_code), r.nb_disponibles]));
};
var VolunteerCountByDepartment = ({ departementCode, className }) => {
	const counts = useVolunteerCounts();
	const code = (departementCode ?? "").trim();
	const n = code ? counts.get(code) : void 0;
	if (!n || n < 1) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: cn("text-sm text-muted-foreground font-body", className),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "font-heading text-base font-semibold text-foreground",
				children: n
			}),
			" ",
			"personnes se sont déclarées disponibles dans ce département pour donner un coup de main."
		]
	});
};
var MAX_PHOTOS = 5;
var MAX_KEY_FIGURES = 3;
var truncate = (text, max) => {
	const clean = text.trim().replace(/\s+/g, " ");
	if (clean.length <= max) return clean;
	const cut = clean.slice(0, max);
	const lastSpace = cut.lastIndexOf(" ");
	return `${(lastSpace > 40 ? cut.slice(0, lastSpace) : cut).replace(/[,;:.]$/, "")}…`;
};
var longFrenchDate = (value) => {
	const d = new Date(value);
	if (Number.isNaN(d.getTime())) return value;
	return new Intl.DateTimeFormat("fr-FR", {
		day: "numeric",
		month: "long",
		year: "numeric"
	}).format(d);
};
/** SIREN lisible, par groupes de 3 chiffres. */
var formatSiren = (siren) => siren.replace(/\D/g, "").replace(/(\d{3})(?=\d)/g, "$1 ").trim();
/** Questions fréquentes construites depuis les données de la fiche. */
var buildAssociationFaq = (association) => {
	const items = [];
	const details = (association.needs_details ?? []).filter((d) => d && d.need);
	let helpAnswer = "";
	if (details.length > 0) helpAnswer = details.map((d) => {
		const label = associationNeedDetailLabel(String(d.need));
		return d.detail ? `${label} : ${d.detail}` : label;
	}).join(" ");
	else if (association.needs.length > 0) {
		const labels = association.needs.map((n) => associationNeedLabel(n).toLowerCase()).join(", ");
		helpAnswer = `${association.name} recherche aujourd'hui : ${labels}.`;
		if (association.donation_url) helpAnswer += " Le don se fait directement sur sa propre page.";
	}
	if (helpAnswer) items.push({
		question: `Comment aider ${association.name} ?`,
		answer: helpAnswer
	});
	items.push({
		question: `Où se trouve ${association.name} ?`,
		answer: `${association.name} est basée à ${association.city}, dans le département ${association.departement_name}.`
	});
	if (association.species.length > 0) items.push({
		question: `Quels animaux accueille ${association.name} ?`,
		answer: `${association.name} accueille : ${association.species.map((s) => associationSpeciesLabel(s).toLowerCase()).join(", ")}.`
	});
	return items;
};
var ShareMenu = ({ onWhatsApp, onFacebook, onCopy }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenu, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuTrigger, {
	asChild: true,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
		variant: "outline",
		className: "w-full gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, {
			className: "h-4 w-4",
			"aria-hidden": "true"
		}), "Partager"]
	})
}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuContent, {
	align: "end",
	className: "w-56",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
			asChild: true,
			className: "min-h-11",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: onWhatsApp,
				target: "_blank",
				rel: "noopener",
				children: "WhatsApp"
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
			asChild: true,
			className: "min-h-11",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: onFacebook,
				target: "_blank",
				rel: "noopener",
				children: "Facebook"
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
			className: "min-h-11",
			onSelect: onCopy,
			children: "Copier le lien"
		})
	]
})] });
function AssociationDetail() {
	const { slug } = useParams$1();
	const { hash } = useLocation$1();
	const [failedPhotos, setFailedPhotos] = (0, import_react.useState)({});
	const [logoFailed, setLogoFailed] = (0, import_react.useState)(false);
	const { data, isLoading, isError } = useQuery({
		queryKey: ["public-association", slug],
		enabled: !!slug,
		queryFn: async () => {
			const { data, error } = await supabase.from("public_animal_associations").select(PUBLIC_ASSOCIATION_COLUMNS).eq("slug", slug).maybeSingle();
			if (error) throw error;
			return data ?? null;
		}
	});
	const media = (0, import_react.useMemo)(() => associationMedia(data), [data]);
	const photos = (0, import_react.useMemo)(() => media.photos.slice(0, MAX_PHOTOS), [media]);
	const logoUrl = media.logoUrl;
	(0, import_react.useEffect)(() => {
		if (data && /^#besoin-\d+$/.test(hash)) document.getElementById(hash.slice(1))?.scrollIntoView({ block: "start" });
	}, [data, hash]);
	const visiblePhotos = photos.filter((_, i) => !failedPhotos[i]);
	const allStored = photos.length > 0 && photos.every((p) => p.hosting === "storage");
	if (isError) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicLoadError, {});
	if (isLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "container mx-auto px-4 py-10 max-w-4xl min-w-0",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-64" })
	});
	if (!data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotFound, {});
	const typeLabel = associationTypeLabel(data.association_type);
	const canonical = `${SITE_URL}/associations/${data.slug}`;
	const indexable = isAssociationIndexable(data);
	const ogImage = allStored ? photos[0].url : buildOgImageUrl({
		title: data.name,
		subtitle: `${data.city}${data.departement_name ? ` (${data.departement_name})` : ""}`,
		kind: "association"
	});
	const sameAs = [data.facebook_url, data.instagram_url].filter(Boolean);
	const storedImages = photos.filter((p) => p.hosting === "storage").map((p) => p.url);
	const keyFigures = normalizeJsonArray(data.key_figures).slice(0, MAX_KEY_FIGURES);
	const press = normalizeJsonArray(data.press);
	const needsDetails = normalizeJsonArray(data.needs_details).flatMap((d, localIndex) => d && d.need ? [{
		...d,
		localIndex
	}] : []);
	const faqItems = buildAssociationFaq({
		...data,
		needs_details: needsDetails
	});
	const needsSummary = data.needs.map((n) => associationNeedLabel(n).toLowerCase()).join(", ");
	const localActions = associationLocalActions(data);
	const baseDescription = data.tagline?.trim() || data.description;
	const metaDescription = truncate(needsSummary ? `${baseDescription} Besoins : ${needsSummary}.` : baseDescription, 155);
	const ngoJsonLd = {
		"@context": "https://schema.org",
		"@type": "NGO",
		name: data.name,
		description: data.description,
		...data.website_url ? { url: data.website_url } : {},
		...sameAs.length > 0 ? { sameAs } : {},
		...logoUrl ? { logo: logoUrl } : {},
		...data.founded_year ? { foundingDate: String(data.founded_year) } : {},
		...data.siren ? { identifier: {
			"@type": "PropertyValue",
			propertyID: "SIREN",
			value: data.siren
		} } : {},
		areaServed: {
			"@type": "AdministrativeArea",
			name: data.departement_name
		},
		address: {
			"@type": "PostalAddress",
			...data.address ? { streetAddress: data.address } : {},
			addressLocality: data.city,
			...data.postal_code ? { postalCode: data.postal_code } : {},
			addressCountry: "FR"
		},
		...storedImages.length > 0 ? { image: storedImages } : {}
	};
	const breadcrumbJsonLd = {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: [
			{
				"@type": "ListItem",
				position: 1,
				name: "Accueil",
				item: `${SITE_URL}/`
			},
			{
				"@type": "ListItem",
				position: 2,
				name: "Associations",
				item: `${SITE_URL}/associations`
			},
			{
				"@type": "ListItem",
				position: 3,
				name: data.name,
				item: canonical
			}
		]
	};
	const firstSourcePage = photos.find((p) => p.source_page_url)?.source_page_url ?? null;
	const shareText = `${data.name}, ${typeLabel.toLowerCase()} à ${data.city}`;
	const copyLink = async () => {
		try {
			await navigator.clipboard.writeText(canonical);
			toast.success("Lien copié");
		} catch {
			toast.error("Copie impossible");
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background pb-16",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
			title: buildAssociationTitle(data.name, typeLabel, data.city, data.departement_name),
			description: metaDescription,
			path: `/associations/${data.slug}`,
			canonical,
			image: ogImage,
			noindex: !indexable,
			jsonLd: [
				ngoJsonLd,
				breadcrumbJsonLd,
				faqPageJsonLd(faqItems)
			],
			ready: !isLoading
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "container mx-auto px-4 py-6 md:py-10 max-w-6xl min-w-0",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
					"aria-label": "Fil d'Ariane",
					className: "mb-4 text-sm text-muted-foreground",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/associations",
							className: "hover:underline",
							children: "Associations"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: " › "
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-foreground",
							children: data.name
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "mb-8 flex flex-col gap-6 rounded-3xl border border-border bg-card p-5 md:flex-row md:items-center md:p-8",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-3xl border border-border bg-white md:h-28 md:w-28",
							children: logoUrl && !logoFailed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: logoUrl,
								alt: `Logo de ${data.name}`,
								width: 112,
								height: 112,
								decoding: "async",
								onError: () => setLogoFailed(true),
								className: "h-full w-full object-contain p-2"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-heading text-3xl font-bold text-pastel-sage-ink",
								children: associationInitials(data.name)
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mb-3 flex flex-wrap gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "rounded-full bg-pastel-sage px-3 py-1 text-[13px] font-medium text-pastel-sage-ink",
											children: typeLabel
										}),
										data.siren && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
											href: `https://annuaire-entreprises.data.gouv.fr/entreprise/${data.siren}`,
											target: "_blank",
											rel: "noopener",
											title: `SIREN ${formatSiren(data.siren)}`,
											className: "rounded-full bg-muted px-3 py-1 text-[13px] text-muted-foreground hover:bg-muted/70",
											children: "Association déclarée"
										}),
										data.photos_authorized && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "rounded-full bg-muted px-3 py-1 text-[13px] text-muted-foreground",
											children: "Fiche validée par l'association"
										}),
										data.needs?.[0] && associationNeedChipLabel(data.needs[0]) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "rounded-full bg-pastel-peach px-3 py-1 text-[13px] font-medium text-pastel-peach-ink",
											children: associationNeedChipLabel(data.needs[0])
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
									className: "text-3xl md:text-4xl font-display font-bold leading-tight",
									children: data.name
								}),
								data.tagline && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-lg leading-relaxed text-muted-foreground",
									children: data.tagline
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-[15px] text-muted-foreground",
									children: associationPlaceLabel(data.city, data.departement_name)
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex w-full flex-col gap-2.5 md:w-56",
							children: [data.donation_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								className: "min-h-11",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: data.donation_url,
									target: "_blank",
									rel: "noopener",
									children: "Faire un don"
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShareMenu, {
								onWhatsApp: `https://wa.me/?text=${encodeURIComponent(`${shareText} ${canonical}`)}`,
								onFacebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(canonical)}`,
								onCopy: copyLink
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-8 lg:flex-row lg:items-start",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [
							keyFigures.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
								className: "mb-6 grid gap-3 sm:grid-cols-3",
								children: keyFigures.map((figure, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-border bg-card p-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-display text-2xl font-bold text-foreground",
											children: figure.value
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-1 text-sm text-muted-foreground",
											children: [figure.label, figure.year ? ` (${figure.year})` : ""]
										}),
										figure.source_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
											href: figure.source_url,
											target: "_blank",
											rel: "noopener",
											className: "inline-flex min-h-11 items-center text-xs text-primary underline underline-offset-4",
											children: "source"
										})
									]
								}, `${figure.label ?? "figure"}-${i}`))
							}),
							visiblePhotos.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "mb-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid gap-2 sm:grid-cols-2",
									children: photos.map((photo, i) => failedPhotos[i] ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: `aspect-[16/10] w-full overflow-hidden rounded-xl bg-muted ${i === 0 ? "sm:col-span-2" : ""}`,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: photo.url,
											alt: photo.alt || `${data.name}, ${data.city}`,
											loading: i === 0 ? void 0 : "lazy",
											decoding: "async",
											onError: () => setFailedPhotos((prev) => ({
												...prev,
												[i]: true
											})),
											className: "h-full w-full object-cover"
										})
									}, `${photo.url}-${i}`))
								}), data.photo_credit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-xs text-muted-foreground",
									children: data.photos_authorized ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										"Photos : ",
										data.photo_credit,
										", avec l'accord de l'association."
									] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										"Photos : ",
										data.photo_credit,
										",",
										" ",
										firstSourcePage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
											href: firstSourcePage,
											target: "_blank",
											rel: "noopener",
											className: "underline",
											children: "publiées par l'association"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: "publiées par l'association" }),
										"."
									] })
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "mt-8",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-heading text-xl font-semibold text-foreground",
									children: "Leur histoire"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 whitespace-pre-line leading-relaxed text-foreground",
									children: data.description
								})]
							}),
							data.species.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "mt-8",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-heading text-xl font-semibold text-foreground",
									children: "Animaux accueillis"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "mt-2 list-disc pl-5 text-foreground",
									children: data.species.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: associationSpeciesLabel(s) }, s))
								})]
							}),
							needsDetails.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "mt-8",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-heading text-xl font-semibold text-foreground",
									children: "Ce dont elle a besoin"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-3 space-y-3",
									children: needsDetails.map((need, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										id: `besoin-${need.localIndex}`,
										className: "scroll-mt-24 rounded-xl border border-border bg-card p-4",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm font-semibold text-foreground",
												children: associationNeedDetailLabel(String(need.need))
											}),
											need.detail && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-1 text-sm leading-relaxed text-muted-foreground",
												children: need.detail
											}),
											localActions.filter((a) => a.id === `association:${data.slug}:${need.localIndex}`).map((action) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-3 rounded-lg bg-muted/40 p-3 text-sm",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "font-semibold",
													children: action.title
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "mt-1 text-muted-foreground",
													children: [
														action.city,
														" · ",
														/^\d{4}-\d{2}-\d{2}$/.test(action.when) ? formatDateRangeFr(action.when, null) : action.when,
														" · ",
														action.duration
													]
												})]
											}, action.id)),
											need.url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												asChild: true,
												size: "sm",
												variant: "outline",
												className: "mt-3",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
													href: need.url,
													target: "_blank",
													rel: "noopener",
													children: associationNeedCtaLabel(String(need.need))
												})
											})
										]
									}, `${need.need}-${i}`))
								})]
							}) : data.needs.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "mt-8",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-heading text-xl font-semibold text-foreground",
									children: "Ce dont elle a besoin"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "mt-2 list-disc pl-5 text-foreground",
									children: data.needs.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: associationNeedLabel(n) }, n))
								})]
							}),
							press.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "mt-8",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-heading text-xl font-semibold text-foreground",
									children: "Pour en savoir plus"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "mt-3 space-y-3",
									children: press.map((article, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground",
										children: [article.media, article.date ? ` · ${longFrenchDate(article.date)}` : ""]
									}), article.url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: article.url,
										target: "_blank",
										rel: "noopener",
										className: "text-sm text-primary underline underline-offset-4",
										children: article.title
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-foreground",
										children: article.title
									})] }, `${article.url ?? article.title}-${i}`))
								})]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
						className: "w-full shrink-0 space-y-4 lg:sticky lg:top-24 lg:w-[340px]",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "rounded-2xl border border-border bg-card p-5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "font-heading text-xl font-semibold text-foreground",
										children: "Infos pratiques"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
										className: "mt-3 space-y-3 text-[15px]",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
												className: "text-xs text-muted-foreground",
												children: data.address ? "Adresse" : "Où"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", {
												className: "mt-0.5 text-foreground",
												children: [
													data.address ? `${data.address}, ` : "",
													data.postal_code ? `${data.postal_code} ` : "",
													data.city,
													associationPlaceLabel(data.city, data.departement_name) !== data.city ? `, ${data.departement_name}` : ""
												]
											})] }),
											(data.website_url || data.facebook_url || data.instagram_url) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
												className: "text-xs text-muted-foreground",
												children: "Liens"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", {
												className: "mt-0.5 flex flex-wrap gap-x-4",
												children: [
													data.website_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
														href: data.website_url,
														target: "_blank",
														rel: "noopener",
														className: "inline-flex min-h-11 items-center text-primary underline",
														children: "Site de l'association"
													}),
													data.facebook_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
														href: data.facebook_url,
														target: "_blank",
														rel: "noopener",
														className: "inline-flex min-h-11 items-center text-primary underline",
														children: "Facebook"
													}),
													data.instagram_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
														href: data.instagram_url,
														target: "_blank",
														rel: "noopener",
														className: "inline-flex min-h-11 items-center text-primary underline",
														children: "Instagram"
													})
												]
											})] }),
											data.siren && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
												className: "text-xs text-muted-foreground",
												children: "SIREN"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
												className: "mt-0.5 text-foreground",
												children: formatSiren(data.siren)
											})] })
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-4 text-xs text-muted-foreground",
										children: [
											"Informations vérifiées le ",
											longFrenchDate(data.verified_at),
											"."
										]
									})
								]
							}),
							(data.donation_url || data.volunteer_url || data.adoption_url) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "rounded-2xl border border-border bg-pastel-sage/60 p-5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
										className: "font-heading text-xl font-semibold text-pastel-sage-ink",
										children: ["Soutenir ", data.name]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 text-sm text-pastel-sage-ink",
										children: "Le don se fait directement auprès de l'association, sur sa propre page."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-4 flex flex-col gap-2",
										children: [
											data.donation_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												asChild: true,
												className: "min-h-11",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
													href: data.donation_url,
													target: "_blank",
													rel: "noopener",
													children: "Faire un don"
												})
											}),
											data.volunteer_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												asChild: true,
												variant: "outline",
												className: "min-h-11 bg-background",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
													href: data.volunteer_url,
													target: "_blank",
													rel: "noopener",
													children: "Devenir bénévole"
												})
											}),
											data.adoption_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												asChild: true,
												variant: "outline",
												className: "min-h-11 bg-background",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
													href: data.adoption_url,
													target: "_blank",
													rel: "noopener",
													children: "Voir les animaux à adopter"
												})
											})
										]
									})
								]
							}),
							data.departement_slug && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "rounded-2xl border border-border bg-pastel-honey/60 p-5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "font-heading text-xl font-semibold text-foreground",
										children: isAnimalAssociationType(data.association_type) ? "Partir en laissant vos animaux entre de bonnes mains" : "Partir l'esprit tranquille"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 text-sm text-muted-foreground",
										children: isAnimalAssociationType(data.association_type) ? "Bénévoles et familles d'accueil partent aussi en vacances. Sur Guardiens, un gardien du coin veille sur votre maison et vos animaux pendant votre absence." : "Chantier, sortie ou week-end loin de chez vous : sur Guardiens, un gardien du coin veille sur votre maison et vos animaux pendant votre absence."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolunteerCountByDepartment, {
										departementCode: data.departement_code,
										className: "mt-3"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										asChild: true,
										size: "sm",
										className: "mt-4",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
											to: `/departement/${data.departement_slug}`,
											children: ["Trouver un gardien : ", data.departement_name]
										})
									})
								]
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AssociationFaq, { items: faqItems }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-8 text-xs text-muted-foreground",
					children: [
						"Fiche rédigée par Guardiens à partir des informations publiées par l'association, vérifiées le ",
						longFrenchDate(data.verified_at),
						". Une information à corriger :",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/contact",
							className: "underline",
							children: "écrivez-nous"
						}),
						"."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-xs text-muted-foreground",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: `/contact?sujet=association&association=${data.slug}`,
						className: "underline",
						children: "Vous êtes cette association ? Mettez à jour votre fiche"
					})
				})
			]
		})]
	});
}
//#endregion
export { buildAssociationFaq, AssociationDetail as default, formatSiren };
