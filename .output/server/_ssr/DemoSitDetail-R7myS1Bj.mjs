import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { r as Navigate, s as useParams$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as ArrowLeft } from "../_libs/lucide-react5.mjs";
import { a as Bike, i as Flame, n as WashingMachine, r as Sunset, t as Waves } from "../_libs/lucide-react14.mjs";
import { t as BookOpen } from "../_libs/lucide-react17.mjs";
import { t as Building2 } from "../_libs/lucide-react20.mjs";
import { t as Calendar } from "../_libs/lucide-react25.mjs";
import { t as ChevronRight } from "../_libs/lucide-react34.mjs";
import { t as Coffee } from "../_libs/lucide-react48.mjs";
import { t as Heart } from "../_libs/lucide-react81.mjs";
import { t as House } from "../_libs/lucide-react84.mjs";
import { t as Lock } from "../_libs/lucide-react101.mjs";
import { t as MapPin } from "../_libs/lucide-react106.mjs";
import { t as Moon } from "../_libs/lucide-react117.mjs";
import { t as Mountain } from "../_libs/lucide-react118.mjs";
import { t as PawPrint } from "../_libs/lucide-react120.mjs";
import { t as ShieldCheck } from "../_libs/lucide-react139.mjs";
import { t as Sparkles } from "../_libs/lucide-react143.mjs";
import { t as Sun } from "../_libs/lucide-react149.mjs";
import { t as Trees } from "../_libs/lucide-react154.mjs";
import { t as Wifi } from "../_libs/lucide-react165.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
import { t as VerifiedBadge } from "./VerifiedBadge-BqKK3-W1.mjs";
import { a as getDemoSitBySlug } from "./demoListings-DDF0p7Zx.mjs";
import { t as BreedProfileCard } from "./BreedProfileCard-CILcsX6m.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/DemoSitDetail-R7myS1Bj.js
var import_jsx_runtime = require_jsx_runtime();
var SPECIES_EMOJI = {
	dog: "🐕",
	cat: "🐈",
	farm_animal: "🐔",
	rabbit: "🐰",
	bird: "🦜",
	fish: "🐠",
	rodent: "🐹",
	horse: "🐴",
	nac: "🦎"
};
var ENV_META = {
	city: {
		label: "Ville",
		icon: Building2
	},
	countryside: {
		label: "Campagne",
		icon: Trees
	},
	mountain: {
		label: "Montagne",
		icon: Mountain
	},
	lake: {
		label: "Lac",
		icon: Waves
	},
	garden: {
		label: "Jardin",
		icon: Trees
	}
};
var AMENITY_META = {
	wifi: {
		label: "Wifi fibre",
		icon: Wifi
	},
	garden: {
		label: "Jardin",
		icon: Trees
	},
	washing_machine: {
		label: "Lave-linge",
		icon: WashingMachine
	},
	bikes: {
		label: "Vélos",
		icon: Bike
	},
	coffee_machine: {
		label: "Machine à café",
		icon: Coffee
	},
	lake_view: {
		label: "Vue lac",
		icon: Waves
	},
	wood_stove: {
		label: "Poêle à bois",
		icon: Flame
	},
	kayak: {
		label: "Kayak",
		icon: Waves
	},
	balcony: {
		label: "Balcon",
		icon: Sun
	},
	dishwasher: {
		label: "Lave-vaisselle",
		icon: WashingMachine
	},
	elevator: {
		label: "Ascenseur",
		icon: Building2
	}
};
var DemoSitDetail = () => {
	const { slug } = useParams$1();
	const { isAuthenticated } = useAuth();
	const sit = slug ? getDemoSitBySlug(slug) : null;
	if (!sit) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
		to: "/search",
		replace: true
	});
	const photos = sit.property.photos;
	const formatDate = (d) => d ? format(new Date(d), "d MMMM yyyy", { locale: fr }) : "";
	const guideHref = `/guides/${sit.owner.citySlug}`;
	const cityHref = `/house-sitting/${sit.owner.citySlug}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Head, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("title", { children: `${sit.title}, Annonce d'exemple, Guardiens` }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
					name: "description",
					content: `Aperçu d'une annonce de garde Guardiens à ${sit.owner.city}. ${sit.description.slice(0, 120)}…`
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
					name: "robots",
					content: "noindex, follow"
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sticky top-0 z-30 bg-amber-400 text-amber-950 text-sm font-medium px-4 py-2.5 shadow-sm flex items-center justify-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Annonce d'exemple" }),
						", pour vous montrer l'expérience Guardiens.",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/search",
							className: "underline underline-offset-2 hover:no-underline",
							children: "Voir les vraies annonces"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-w-5xl mx-auto px-4 py-6 md:py-10",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/search",
						className: "inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), " Retour à la recherche"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-3xl overflow-hidden border border-amber-300 border-dashed bg-card mb-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: photos[0],
								alt: sit.title,
								className: "w-full h-[280px] md:h-[420px] object-cover"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-5 md:p-8",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 mb-2 text-white/90 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										sit.owner.city,
										" · ",
										sit.owner.department
									] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
									className: "text-2xl md:text-4xl font-bold text-white leading-tight max-w-3xl",
									children: sit.title
								})]
							})]
						}), photos.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-2 gap-1 p-1",
							children: photos.slice(1, 3).map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: p,
								alt: "",
								className: "w-full h-32 md:h-44 object-cover"
							}, i))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 md:grid-cols-4 gap-3 mb-8",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border border-border bg-card p-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "h-5 w-5 text-primary mb-2" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: "Dates"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-medium",
										children: formatDate(sit.start_date)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm font-medium",
										children: ["→ ", formatDate(sit.end_date)]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground mt-1",
										children: [sit.durationDays, " jours"]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border border-border bg-card p-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(House, { className: "h-5 w-5 text-primary mb-2" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: "Logement"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-medium",
										children: sit.property.type === "house" ? "Maison" : "Appartement"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground",
										children: [
											sit.property.surface_m2,
											" m² · ",
											sit.property.rooms,
											" pièces"
										]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border border-border bg-card p-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PawPrint, { className: "h-5 w-5 text-primary mb-2" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: "Animaux"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm font-medium",
										children: [
											sit.pets.length,
											" pensionnaire",
											sit.pets.length > 1 ? "s" : ""
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: sit.pets.map((p) => SPECIES_EMOJI[p.species] || "🐾").join(" ")
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border border-border bg-card p-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trees, { className: "h-5 w-5 text-primary mb-2" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: "Cadre"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex flex-wrap gap-1 mt-1",
										children: sit.property.environments.map((e) => {
											const meta = ENV_META[e];
											if (!meta) return null;
											const Ico = meta.icon;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1 text-xs bg-muted rounded-full px-2 py-0.5",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ico, { className: "h-3 w-3" }),
													" ",
													meta.label
												]
											}, e);
										})
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 lg:grid-cols-3 gap-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "lg:col-span-2 space-y-6",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
									className: "rounded-2xl border border-border bg-card p-5 md:p-6",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
											className: "text-lg font-semibold mb-3",
											children: "Le cadre"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-foreground/90 leading-relaxed mb-4",
											children: sit.description
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-muted-foreground leading-relaxed",
											children: sit.property.description
										}),
										sit.property.amenities.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-4 pt-4 border-t border-border flex flex-wrap gap-2",
											children: sit.property.amenities.map((a) => {
												const meta = AMENITY_META[a];
												if (!meta) return null;
												const Ico = meta.icon;
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-1.5 text-xs bg-accent text-accent-foreground rounded-full px-3 py-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ico, { className: "h-3.5 w-3.5" }),
														" ",
														meta.label
													]
												}, a);
											})
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
									className: "rounded-2xl border border-border bg-card p-5 md:p-6",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
										className: "text-lg font-semibold mb-4 flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PawPrint, { className: "h-5 w-5 text-primary" }), " Vos pensionnaires"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "space-y-5",
										children: sit.pets.map((pet, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "border-l-2 border-primary/30 pl-4",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-baseline gap-2 flex-wrap mb-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-xl",
															children: SPECIES_EMOJI[pet.species] || "🐾"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
															className: "font-semibold text-foreground",
															children: pet.name
														}),
														pet.breed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-sm text-muted-foreground",
															children: ["· ", pet.breed]
														}),
														pet.age && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-xs text-muted-foreground",
															children: ["· ", pet.age]
														})
													]
												}),
												pet.notes && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm text-muted-foreground leading-relaxed",
													children: pet.notes
												}),
												pet.breed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BreedProfileCard, {
													species: pet.species,
													breed: pet.breed,
													ownerFirstName: sit.owner.first_name
												})
											]
										}, i))
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
									className: "rounded-2xl border border-border bg-card p-5 md:p-6",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "text-lg font-semibold mb-4",
										children: "Une journée type"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-4",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex gap-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "shrink-0 w-9 h-9 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sun, { className: "h-4 w-4" })
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm font-medium",
													children: "Matin"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm text-muted-foreground",
													children: sit.schedule.morning
												})] })]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex gap-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "shrink-0 w-9 h-9 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sunset, { className: "h-4 w-4" })
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm font-medium",
													children: "Midi"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm text-muted-foreground",
													children: sit.schedule.midday
												})] })]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex gap-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "shrink-0 w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Moon, { className: "h-4 w-4" })
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm font-medium",
													children: "Soir"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm text-muted-foreground",
													children: sit.schedule.evening
												})] })]
											}),
											sit.schedule.notes && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-muted-foreground italic pt-2 border-t border-border",
												children: sit.schedule.notes
											})
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
									className: "rounded-2xl border-2 border-primary/20 bg-primary/5 p-5 md:p-6",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 mb-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: "h-4 w-4 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
											className: "text-base font-semibold",
											children: ["Un mot de ", sit.owner.first_name]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm text-foreground/90 leading-relaxed italic",
										children: [
											"« ",
											sit.ownerMessage,
											" »"
										]
									})]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
							className: "space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-2xl border border-border bg-card p-5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs uppercase tracking-wide text-muted-foreground mb-3",
											children: "Votre hôte"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3 mb-3",
											children: [sit.owner.avatar_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: avatarImageUrl(sit.owner.avatar_url, 56),
												alt: sit.owner.first_name,
												className: "w-14 h-14 rounded-full object-cover"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "w-14 h-14 rounded-full bg-muted flex items-center justify-center text-xl font-semibold text-muted-foreground",
												children: sit.owner.first_name[0]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "font-semibold",
													children: sit.owner.first_name
												}), sit.owner.identity_verified && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerifiedBadge, { size: "sm" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs text-muted-foreground flex items-center gap-1",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-3 w-3" }),
													" ",
													sit.owner.city
												]
											})] })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-muted-foreground leading-relaxed",
											children: sit.owner.bio
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-2xl border-2 border-amber-300 border-dashed bg-amber-50 p-5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 mb-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4 text-amber-700" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm font-semibold text-amber-900",
												children: "Annonce d'exemple"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-amber-900/80 mb-4 leading-relaxed",
											children: "Cette annonce est fictive, elle illustre l'expérience proposée par les vrais hôtes Guardiens : fiches précises, conseils race, vraies dates, vrais quartiers."
										}),
										!isAuthenticated ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													asChild: true,
													className: "w-full",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
														to: "/inscription?role=owner",
														onClick: () => trackEvent("cta_proprio_clicked", {
															source: "demo_sit_detail",
															metadata: {
																location: "demo_detail_primary_cta",
																slug: sit.slug
															}
														}),
														children: "Publier mon annonce"
													})
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													asChild: true,
													variant: "outline",
													className: "w-full",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
														to: "/inscription?role=sitter",
														onClick: () => trackEvent("cta_sitter_clicked", {
															source: "demo_sit_detail",
															metadata: {
																location: "demo_detail_sitter_cta",
																slug: sit.slug
															}
														}),
														children: "Devenir gardien"
													})
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													asChild: true,
													variant: "ghost",
													className: "w-full",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
														to: "/search",
														children: "Voir les vraies annonces"
													})
												})
											]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											asChild: true,
											variant: "outline",
											className: "w-full",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
												to: "/search",
												children: "Voir les vraies annonces"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-amber-800/70 mt-3 flex items-center gap-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "h-3 w-3" }), "Postuler n'est possible que sur les vraies annonces."]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: guideHref,
									className: "block rounded-2xl border border-border bg-card p-5 hover:border-primary/50 transition-colors group",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start gap-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "shrink-0 w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "h-5 w-5" })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex-1 min-w-0",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-xs uppercase tracking-wide text-muted-foreground mb-0.5",
														children: "Guide local"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "font-semibold text-sm group-hover:text-primary transition-colors",
														children: ["Découvrir ", sit.owner.city]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-xs text-muted-foreground mt-1 leading-relaxed",
														children: "Les bonnes adresses, vétérinaires, parcs à chiens et spots à connaître."
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0 mt-2" })
										]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: cityHref,
									className: "block rounded-2xl border border-border bg-card p-5 hover:border-primary/50 transition-colors group",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start gap-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "shrink-0 w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "h-5 w-5" })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex-1 min-w-0",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-xs uppercase tracking-wide text-muted-foreground mb-0.5",
														children: "Communauté locale"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "font-semibold text-sm group-hover:text-primary transition-colors",
														children: ["Gardiens à ", sit.owner.city]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-xs text-muted-foreground mt-1 leading-relaxed",
														children: "Voir les profils et l'activité du coin."
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0 mt-2" })
										]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-2xl bg-muted/50 p-5 text-xs text-muted-foreground space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "flex items-center gap-2 font-medium text-foreground",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-4 w-4 text-primary" }), "Sur Guardiens, la garde se fait entre gens du coin, et Guardiens est gratuit"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Aucun paiement entre membres. Écusson « Identité vérifiée », avis croisés, accord de garde signé. La confiance entre gens du coin." })]
								})
							]
						})]
					})
				]
			})
		]
	});
};
//#endregion
export { DemoSitDetail as default };
