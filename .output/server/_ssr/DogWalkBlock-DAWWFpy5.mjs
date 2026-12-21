import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as useLocation$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { t as lazyWithRetry } from "./lazyWithRetry-B5uZHtWX.mjs";
import { t as ChevronLeft } from "../_libs/lucide-react33.mjs";
import { t as ChevronRight } from "../_libs/lucide-react34.mjs";
import { t as Grid3x3 } from "../_libs/lucide-react74.mjs";
import { t as X } from "../_libs/lucide-react167.mjs";
import { t as require_react_dom } from "../_libs/react-dom.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { s as petSpeciesLabelLower } from "./petLabels-DCdS3d38.mjs";
import { r as storageImageUrl, t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
import { D as visitorWalkSentence, O as walkDurationLabel, _ as fetchPropertyWalk, c as WALK_SHAPE_LABELS, n as WALK_DISTANCE_LABELS, o as WALK_LEASH_LABELS } from "./walks-BlicACT3.mjs";
import { f as isPublicLevel, u as gradeShortTitle } from "./keysGrades-guDFvJqy.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/DogWalkBlock-DAWWFpy5.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var import_react_dom = /* @__PURE__ */ __toESM(require_react_dom());
/**
* Constantes partagées par toutes les vues d'annonce de garde.
* Source unique pour éviter la divergence entre SitDetail, PublicSitDetail et MonAnnonceCard.
*/
var ENV_LABELS = {
	city_center: "Centre-ville",
	suburban: "Périurbain",
	countryside: "Campagne",
	mountain: "Montagne",
	seaside: "Bord de mer",
	forest: "Forêt"
};
var TYPE_LABELS = {
	apartment: "Appartement",
	house: "Maison",
	farm: "Ferme",
	chalet: "Chalet",
	other: "Autre"
};
/**
* Source UNIQUE pour les badges de statut. Couvre tous les statuts du cycle de vie.
* Utilisé par SitDetail, MonAnnonceCard, ApplicationsList, etc.
*/
var SIT_STATUS_CONFIG = {
	draft: {
		label: "Brouillon",
		className: "bg-muted text-foreground"
	},
	published: {
		label: "En ligne",
		className: "bg-primary/10 text-primary"
	},
	confirmed: {
		label: "Confirmée",
		className: "bg-primary/15 text-primary"
	},
	in_progress: {
		label: "En cours",
		className: "bg-accent text-accent-foreground"
	},
	completed: {
		label: "Terminée",
		className: "bg-muted text-foreground"
	},
	cancelled: {
		label: "Annulée",
		className: "bg-destructive/10 text-destructive-text"
	},
	expired: {
		label: "Expirée",
		className: "bg-muted text-foreground"
	},
	archived: {
		label: "Archivée",
		className: "bg-muted text-foreground"
	}
};
function getSitStatusConfig(status) {
	if (!status) return SIT_STATUS_CONFIG.draft;
	return SIT_STATUS_CONFIG[status] || SIT_STATUS_CONFIG.draft;
}
/**
* Hero photos d'une annonce, version mosaïque moderne (style Airbnb).
*
* - Desktop : mosaïque 2 colonnes (1 grande à gauche + 2x2 vignettes à droite),
*   hauteur compacte h-[320px].
* - Mobile : carrousel full-bleed h-[56vw] min-h-[240px] avec swipe + overlay chips
*   (ville · dates · animaux) → above-the-fold complet sans scroll.
* - Bouton "Voir les N photos" en bas-droite ouvre la lightbox.
* - Lightbox : navigation clavier (← / → / Esc) + swipe tactile.
*/
/**
* Lot perf 11 : la mosaïque (ordinateur) et le carrousel (téléphone) sont
* tous deux dans la page, l'un masqué par CSS. Une image masquée en chargement
* « eager » se télécharge quand même, en priorité haute : sur téléphone, la
* grande photo de la mosaïque (704 x 640) disputait le réseau à la photo
* visible. La variante masquée passe en « lazy » (jamais chargée tant
* qu'elle est masquée), la visible garde « eager » et la priorité haute.
*/
function heroIsDesktop() {
	return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(min-width: 768px)").matches;
}
var fmtDate = (d) => format(new Date(d), "d MMM", { locale: fr });
var SitHero = ({ photos, petPhotos = [], title, cityName, department, startDate, endDate, petsCount, speciesSummary, ownerAvatarUrl, ownerName, ownerVerified, ownerGradeLevel = null, ownerCompletedSitsCount }) => {
	const [index, setIndex] = (0, import_react.useState)(0);
	const [desktop] = (0, import_react.useState)(heroIsDesktop);
	const [lightboxOpen, setLightboxOpen] = (0, import_react.useState)(false);
	const [touchStartX, setTouchStartX] = (0, import_react.useState)(null);
	const slides = (0, import_react.useMemo)(() => {
		const seen = /* @__PURE__ */ new Set();
		const all = [];
		const safeProperty = Array.isArray(photos) ? photos.filter((p) => typeof p === "string" && p.trim().length > 0) : [];
		for (const p of safeProperty) {
			if (seen.has(p)) continue;
			seen.add(p);
			all.push({
				url: p,
				caption: title ? `Photo du logement, ${title}` : "Photo du logement",
				kind: "logement"
			});
		}
		for (const pet of petPhotos) {
			if (!pet?.url || typeof pet.url !== "string") continue;
			const url = pet.url.trim();
			if (!url || seen.has(url)) continue;
			seen.add(url);
			const sp = petSpeciesLabelLower(pet.species);
			const speciesLbl = sp ? ` (${sp})` : "";
			const caption = pet.name ? `${pet.name}${speciesLbl}` : `Animal de la garde${speciesLbl}`;
			all.push({
				url,
				caption,
				kind: "animal"
			});
		}
		return all;
	}, [
		photos,
		petPhotos,
		title
	]);
	const total = slides.length;
	(0, import_react.useEffect)(() => {
		if (index >= total && total > 0) setIndex(0);
	}, [total, index]);
	const next = (0, import_react.useCallback)(() => {
		setIndex((i) => (i + 1) % Math.max(1, total));
	}, [total]);
	const prev = (0, import_react.useCallback)(() => {
		setIndex((i) => (i - 1 + Math.max(1, total)) % Math.max(1, total));
	}, [total]);
	(0, import_react.useEffect)(() => {
		if (!lightboxOpen) return;
		const onKey = (e) => {
			if (e.key === "Escape") setLightboxOpen(false);
			else if (e.key === "ArrowRight") next();
			else if (e.key === "ArrowLeft") prev();
		};
		window.addEventListener("keydown", onKey);
		document.body.style.overflow = "hidden";
		return () => {
			window.removeEventListener("keydown", onKey);
			document.body.style.overflow = "";
		};
	}, [
		lightboxOpen,
		next,
		prev
	]);
	if (total === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "status",
		"aria-live": "polite",
		className: "rounded-2xl border border-dashed border-border bg-muted/30 mb-6 px-6 py-10 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-heading text-base md:text-lg text-foreground",
			children: "Galerie indisponible"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mt-1 text-sm text-muted-foreground max-w-md mx-auto",
			children: ["L'hôte n'a pas encore ajouté de photos de son logement.", cityName ? ` Annonce située à ${cityName}${department ? ` (${department})` : ""}.` : ""]
		})]
	});
	const handleTouchStart = (e) => setTouchStartX(e.touches[0].clientX);
	const handleTouchEnd = (e) => {
		if (touchStartX == null) return;
		const dx = e.changedTouches[0].clientX - touchStartX;
		if (Math.abs(dx) > 50) (dx < 0 ? next : prev)();
		setTouchStartX(null);
	};
	const openAt = (i) => {
		setIndex(i);
		setLightboxOpen(true);
	};
	const mosaic = slides.slice(0, 5);
	const main = mosaic[0];
	const sides = mosaic.slice(1, 5);
	const current = slides[index];
	const dateChip = startDate && endDate ? `${fmtDate(startDate)} → ${fmtDate(endDate)}` : startDate ? `À partir du ${fmtDate(startDate)}` : null;
	const petsChip = petsCount && petsCount > 0 ? `${petsCount} ${petsCount === 1 ? "animal" : "animaux"}${speciesSummary ? ` · ${speciesSummary}` : ""}` : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mb-6",
		"aria-label": "Galerie photos de la garde",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "md:hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative overflow-hidden bg-muted -mx-3",
					style: {
						minHeight: 240,
						height: "56vw",
						maxHeight: 340
					},
					onTouchStart: handleTouchStart,
					onTouchEnd: handleTouchEnd,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setLightboxOpen(true),
							className: "block w-full h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
							"aria-label": `Agrandir la photo ${index + 1} sur ${total}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: storageImageUrl(current.url, {
									width: 768,
									height: 480
								}),
								alt: current.caption,
								loading: desktop ? "lazy" : "eager",
								fetchPriority: desktop ? "auto" : "high",
								decoding: "async",
								className: "w-full h-full object-cover"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "absolute inset-x-0 bottom-0 h-28 pointer-events-none",
							style: { background: "linear-gradient(to top, hsl(var(--foreground)/0.72) 0%, transparent 100%)" },
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "absolute bottom-3 left-3 right-14 flex flex-col gap-1 pointer-events-none",
							children: [cityName && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs font-semibold text-primary-foreground/90 leading-none",
								children: [cityName, department ? ` · ${department}` : ""]
							}), (dateChip || petsChip) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-1.5 mt-0.5",
								children: [dateChip && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "inline-block rounded-full bg-background/25 backdrop-blur-sm border border-background/20 px-2.5 py-1 text-[11px] font-semibold text-primary-foreground leading-none",
									children: dateChip
								}), petsChip && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "inline-block rounded-full bg-background/25 backdrop-blur-sm border border-background/20 px-2.5 py-1 text-[11px] font-semibold text-primary-foreground leading-none",
									children: petsChip
								})]
							})]
						}),
						ownerName && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "absolute top-3 right-3 flex items-center gap-1.5 bg-background/30 backdrop-blur-sm rounded-full pl-0.5 pr-2.5 py-0.5 pointer-events-none",
							children: [
								ownerAvatarUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: avatarImageUrl(ownerAvatarUrl, 24),
									alt: ownerName,
									loading: "lazy",
									className: "w-6 h-6 rounded-full object-cover border border-background/40"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-6 h-6 rounded-full bg-primary/80 flex items-center justify-center text-[10px] font-bold text-primary-foreground",
									children: ownerName.charAt(0).toUpperCase()
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[10px] font-semibold text-primary-foreground leading-none",
									children: [ownerName, ownerVerified && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "ml-1 text-[9px] font-bold bg-primary/60 rounded-full px-1 py-px",
										children: "✓"
									})]
								}),
								isPublicLevel(ownerGradeLevel) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[10px] font-semibold text-primary-foreground leading-none",
									"data-testid": "sit-hero-owner-grade",
									children: ["· ", gradeShortTitle(ownerGradeLevel)]
								})
							]
						}),
						total > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: prev,
								"aria-label": "Photo précédente",
								className: "absolute left-2 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-background/80 backdrop-blur-sm shadow flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {
									className: "h-5 w-5 text-foreground",
									"aria-hidden": "true"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: next,
								"aria-label": "Photo suivante",
								className: "absolute right-2 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-background/80 backdrop-blur-sm shadow flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
									className: "h-5 w-5 text-foreground",
									"aria-hidden": "true"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "absolute bottom-3 right-3 bg-background/80 backdrop-blur-sm rounded-full px-2.5 py-1 text-xs font-medium text-foreground shadow",
								children: [
									index + 1,
									" / ",
									total
								]
							})
						] })
					]
				}), title && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-4 text-2xl font-bold text-foreground leading-tight px-0",
					children: title
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "hidden md:block",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative rounded-2xl overflow-hidden",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `grid ${mosaicGrid(sides.length)} gap-1.5 h-[320px]`,
						"data-testid": "sit-hero-mosaic",
						"data-sides": sides.length,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => openAt(0),
							className: `${mosaicMain(sides.length)} group relative overflow-hidden bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`,
							"aria-label": "Agrandir la photo principale",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: storageImageUrl(main.url, {
									width: 704,
									height: 640
								}),
								alt: main.caption,
								loading: desktop ? "eager" : "lazy",
								fetchPriority: desktop ? "high" : "auto",
								decoding: "async",
								className: "w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
							})
						}), sides.map((s, i) => {
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => openAt(i + 1),
								className: `${sides.length === 3 && i === 2 ? "col-span-2 " : ""}group relative overflow-hidden bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`,
								"aria-label": `Agrandir la photo ${i + 2} sur ${total}`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: storageImageUrl(s.url, {
										width: 352,
										height: 320
									}),
									alt: s.caption,
									loading: "lazy",
									decoding: "async",
									className: "w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
								})
							}, `${i}-${s.url}`);
						})]
					}), total > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setLightboxOpen(true),
						className: "absolute bottom-3 right-3 inline-flex items-center gap-2 bg-background/95 backdrop-blur-sm hover:bg-background border border-border rounded-full px-3.5 py-1.5 text-xs font-medium text-foreground shadow-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Grid3x3, {
								className: "h-3.5 w-3.5",
								"aria-hidden": "true"
							}),
							"Voir les ",
							total,
							" photos"
						]
					})]
				})
			}),
			(title || cityName || department) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "hidden md:block mt-4",
				children: [(cityName || department) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm font-medium text-muted-foreground",
					children: [cityName, department ? ` · ${department}` : ""]
				}), title && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-1 text-2xl md:text-3xl font-bold text-foreground leading-tight",
					children: title
				})]
			})
		]
	}), lightboxOpen && typeof document !== "undefined" && (0, import_react_dom.createPortal)(/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-[9999] bg-black/95 flex items-center justify-center animate-fade-in",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Galerie photos plein écran",
		onClick: () => setLightboxOpen(false),
		onTouchStart: handleTouchStart,
		onTouchEnd: handleTouchEnd,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: (e) => {
					e.stopPropagation();
					setLightboxOpen(false);
				},
				className: "absolute top-4 right-4 z-10 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-full p-3 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white",
				"aria-label": "Fermer la galerie",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-5 w-5" })
			}),
			total > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: (e) => {
					e.stopPropagation();
					prev();
				},
				"aria-label": "Photo précédente",
				className: "absolute left-4 top-1/2 -translate-y-1/2 z-10 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-full p-3 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "h-6 w-6" })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: (e) => {
					e.stopPropagation();
					next();
				},
				"aria-label": "Photo suivante",
				className: "absolute right-4 top-1/2 -translate-y-1/2 z-10 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-full p-3 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-6 w-6" })
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: storageImageUrl(current.url, {
					width: 1200,
					height: 1200,
					resize: "contain"
				}),
				alt: current.caption,
				onClick: (e) => e.stopPropagation(),
				className: "max-h-[90vh] max-w-[95vw] object-contain select-none",
				draggable: false
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute bottom-6 inset-x-0 flex justify-center pointer-events-none",
				onClick: (e) => e.stopPropagation(),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white/10 backdrop-blur-sm rounded-full px-4 py-1.5 text-white text-sm",
					children: [current.caption, total > 1 ? ` · ${index + 1} / ${total}` : ""]
				})
			})
		]
	}), document.body)] });
};
/**
* Lot FICHE1 (15/12/2026) : la mosaïque suit le nombre de photos, sans case
* grise vide (avant : 1 grande et 4 petites, vides quand l'annonce en a moins).
*/
function mosaicGrid(sides) {
	if (sides <= 0) return "grid-cols-1 grid-rows-1";
	if (sides === 1) return "grid-cols-3 grid-rows-1";
	if (sides === 2) return "grid-cols-3 grid-rows-2";
	return "grid-cols-4 grid-rows-2";
}
function mosaicMain(sides) {
	if (sides <= 0) return "col-span-1 row-span-1";
	if (sides === 1) return "col-span-2 row-span-1";
	return "col-span-2 row-span-2";
}
/**
* Lot CLE5b1 (09/12/2026) : « La balade préférée de {chien} » dans l'annonce.
* get_property_walk décide de ce que voit le lecteur : un membre connecté lit
* le départ (carte Plan IGN), la laisse et le texte ; un visiteur lit durée,
* forme, distance et point d'eau, puis un lien vers la connexion.
*/
var WalkStartMap = lazyWithRetry(() => import("./WalkStartMap-DbkiUwg3.mjs"), "WalkStartMap");
function Tag({ tone, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `rounded-full px-3 py-1 text-[13px] font-semibold ${tone === "green" ? "bg-primary/10 text-primary" : "bg-[#F4ECE2] text-[#8A5D3B]"}`,
		children
	});
}
function DogWalkBlock({ propertyId, dogName, className }) {
	const location = useLocation$1();
	const [walk, setWalk] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!propertyId) return;
		let alive = true;
		fetchPropertyWalk(propertyId).then((w) => {
			if (alive) setWalk(w);
		});
		return () => {
			alive = false;
		};
	}, [propertyId]);
	if (!walk || !dogName) return null;
	const title = `La balade préférée de ${dogName}`;
	const duration = walkDurationLabel(walk.duration_min);
	const tags = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-wrap gap-1.5",
		children: [
			duration && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tag, {
				tone: "green",
				children: duration
			}),
			walk.shape && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tag, {
				tone: "green",
				children: WALK_SHAPE_LABELS[walk.shape]
			}),
			walk.distance_band && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tag, {
				tone: "green",
				children: WALK_DISTANCE_LABELS[walk.distance_band]
			}),
			walk.leash && walk.leash !== "inconnu" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tag, {
				tone: "earth",
				children: WALK_LEASH_LABELS[walk.leash]
			}),
			walk.water && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tag, {
				tone: "earth",
				children: "Point d'eau"
			}),
			walk.shade && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tag, {
				tone: "earth",
				children: "Ombre"
			})
		]
	});
	if (walk.viewer === "visitor") {
		const redirect = encodeURIComponent(`${location.pathname}${location.search}`);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: `space-y-3 rounded-2xl border border-border bg-card p-4 md:p-5 ${className ?? ""}`,
			"data-testid": "dog-walk-block",
			"data-viewer": "visitor",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-heading text-xl font-semibold",
					children: title
				}),
				tags,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[15px] leading-relaxed",
					children: visitorWalkSentence(walk)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: `/login?redirect=${redirect}`,
					onClick: () => {
						try {
							trackEvent("dog_walk_login_clicked", { metadata: { property_id: propertyId } });
						} catch {}
					},
					className: "inline-flex min-h-11 items-center rounded-full border border-primary px-5 text-sm font-bold text-primary no-underline",
					"data-testid": "dog-walk-login",
					children: "Voir le départ et les conseils de la maison"
				})
			]
		});
	}
	const point = typeof walk.start_lat === "number" && typeof walk.start_lng === "number" ? [walk.start_lat, walk.start_lng] : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: `space-y-3 rounded-2xl border border-border bg-card p-4 md:p-5 ${className ?? ""}`,
		"data-testid": "dog-walk-block",
		"data-viewer": walk.viewer,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-heading text-xl font-semibold",
				children: title
			}),
			point && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
					fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-[170px] rounded-xl bg-muted" }),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WalkStartMap, {
						center: point,
						point,
						height: 170,
						label: `Départ de la balade : ${walk.start_label ?? ""}`
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "pointer-events-none absolute bottom-2 left-2 z-[400] rounded-lg bg-white px-2 py-1 text-xs text-foreground shadow-sm",
					children: ["Départ : ", walk.start_label]
				})]
			}),
			tags,
			walk.body && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "whitespace-pre-line text-[15px] leading-relaxed",
				children: walk.body
			}),
			walk.leash === "liberte" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: "En forêt, du 15 avril au 30 juin, laisse obligatoire hors des allées."
			})
		]
	});
}
//#endregion
export { getSitStatusConfig as a, TYPE_LABELS as i, ENV_LABELS as n, SitHero as r, DogWalkBlock as t };
