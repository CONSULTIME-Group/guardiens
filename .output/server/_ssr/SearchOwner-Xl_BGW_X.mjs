import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as useLocation$1, c as useSearchParams, o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { r as isLookOn } from "./lookPreview-BVTqDLEb.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { o as useTranslation } from "./react-DN1aXhBb.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { i as fetchMyProfile, m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as lazyWithRetry } from "./lazyWithRetry-B5uZHtWX.mjs";
import { t as Calendar } from "../_libs/lucide-react25.mjs";
import { t as Camera } from "../_libs/lucide-react26.mjs";
import { t as ChevronLeft } from "../_libs/lucide-react33.mjs";
import { t as ChevronRight } from "../_libs/lucide-react34.mjs";
import { t as CircleAlert } from "../_libs/lucide-react36.mjs";
import { n as Crosshair, t as SlidersHorizontal } from "../_libs/lucide-react52.mjs";
import { t as LayoutGrid } from "../_libs/lucide-react96.mjs";
import { t as MapPin } from "../_libs/lucide-react106.mjs";
import { t as Map$1 } from "../_libs/lucide-react107.mjs";
import { t as RefreshCw } from "../_libs/lucide-react126.mjs";
import { t as Share2 } from "../_libs/lucide-react137.mjs";
import { t as ShieldCheck } from "../_libs/lucide-react139.mjs";
import { t as Zap } from "../_libs/lucide-react168.mjs";
import { i as speciesIntersects, n as computeAffinityResultFull } from "./affinityScore-BKfYB9ND.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as Skeleton } from "./skeleton-DiZLvPFt.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { n as deptToRefPostalCode, r as getDeptCode, t as DEPT_NAMES } from "./departments-DVbRxmXx.mjs";
import { i as SheetDescription, o as SheetTitle, r as SheetContent, s as SheetTrigger, t as Sheet } from "./sheet-DGgMQ8EH.mjs";
import { t as Switch } from "./switch-JMM3RlDN.mjs";
import { r as reportError } from "./errorLogger-Da5MGSie.mjs";
import { r as storageImageUrl, t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
import { t as useIsMobile } from "./use-mobile-BHjt32rF.mjs";
import { t as Slider } from "./slider-D4k-d2bf.mjs";
import { n as logger } from "./logger-Yp1Jdho3.mjs";
import { n as PopoverContent, r as PopoverTrigger, t as Popover } from "./popover-Bj1dH3EN.mjs";
import { n as markMilestone, s as skipMilestones } from "./perfMarks-BphGZgYC.mjs";
import { c as usePublicGrades } from "./useKeysGrades-Bz7u7-47.mjs";
import { n as publicFirstName } from "./displayName-Cn8PBXP8.mjs";
import { n as useViewerOwnerForAffinity } from "./useViewerOwnerForAffinity-DQiTOAk4.mjs";
import { t as chunkArray } from "./chunkArray-DfayOfjt.mjs";
import { i as ownerPublishHref } from "./almaVisitorSearch-CKx91u0X.mjs";
import { i as getRegionCode, n as REGION_NAMES, t as DEPT_TO_REGION } from "./regions-BuYAf9np.mjs";
import { t as geocodeCity } from "./geocode--nw7k58q.mjs";
import { i as GradeShort } from "./GradeInfo-DGQjpF2S.mjs";
import { t as AffinityRing } from "./AffinityRing-7-I2rchn.mjs";
import { n as sitterCardLine } from "./sitterDistinctLine-Bk0sLwyl.mjs";
import { n as ILLUSTRATIONS } from "./EmptyState-DUzx50N3.mjs";
import { t as FavoriteButton } from "./FavoriteButton-BgfVcpeD.mjs";
import { a as fetchSitterCountryCounts, c as fromGeoApiGouv, d as selectPlace, f as suggestionSources, i as distanceFrom, l as fromPhoton, n as changeCountry, o as fetchSitterMobilePool, p as zoneCounts, r as computeMapViewport, s as fetchSitterSearchPool, t as applyZone, u as poolRowToSitter } from "./sitterSearch-C_fFQSGt.mjs";
import { n as formatSitPeriod } from "./dateRange-XhQCxsYU.mjs";
import { t as ProBadge } from "./ProBadge-B51gBNep.mjs";
import { t as PresenceBadge } from "./PresenceBadge-ZiVF295E.mjs";
import { t as InviteToMySitButton } from "./InviteToMySitButton-CdFPZkRi.mjs";
import { s as snapToAllowedRadius, t as ALLOWED_ALERT_RADII } from "./alertRadius-BHzrjwnf.mjs";
import { t as OwnerAffinityBanner } from "./OwnerAffinityBanner-e7LR1zQs.mjs";
import { t as sanitizeBioForCard } from "./bio-text-DRVmcJDu.mjs";
import { i as canComeTo, o as destinationTokens } from "./travelZones-0zOOsyxn.mjs";
import { n as SPOTS, o as lastVisitLabel, s as responsivenessLabel } from "./skillSpots-scuVkRzN.mjs";
import { a as complementErrorMessage, c as settleComplements, i as cardSkillGroups, n as cardPlaceFacts, o as ratingSummary, r as cardQuote, t as cardAnimals } from "./complementReads-Dp4o-9Uq.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SearchOwner-Xl_BGW_X.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Carte gardien, vague 42, refonte visuelle "carnet".
*
* Comportement (vague 40) INCHANGÉ :
*  - carte = Link vers /gardiens/:id
*  - FavoriteButton en overlay (redirect encodé pour anon)
*  - clavier / focus visible
*
* Signature visuelle :
*  - photo 4:3, mini-carrousel préservé, badge lieu incrusté ("Ville · X km")
*  - prénom Playfair, chips en pin doux (bg-primary/10 text-primary), sans amber
*  - ligne meta en langage naturel (chaque segment omis si donnée absente)
*  - accroche = citation réelle de la bio, coupée sur un mot (lot L4)
*  - pied : mini ring d affinité (tri, jamais filtre), sinon faits réels seulement
*          + bouton SECONDAIRE "Faire connaissance" (menant au profil, comme la carte).
* Le bouton primaire "Contacter" DISPARAÎT (la rencontre vit sur le profil refondu).
*/
var SitterResultCard = ({ sitter, photos, affinity, hasOwnerProfile, duplicateName, city, canInvite = false, gradeLevel = null }) => {
	const [photoIdx, setPhotoIdx] = (0, import_react.useState)(0);
	const { user } = useAuth();
	const isAnon = !user;
	const profile = sitter.profile;
	const firstName = publicFirstName(profile?.first_name) || "Gardien";
	const sitterAnimalTypes = cardAnimals(sitter.animal_types);
	const initials = firstName.charAt(0).toUpperCase();
	const currentPhoto = photos.length > 0 ? photos[photoIdx % photos.length] : null;
	const signupRedirect = `/gardiens/${sitter.user_id}`;
	const distLabel = !(sitter._dist === 0 || city && profile?.city && profile.city.toLowerCase() === city.toLowerCase()) && sitter._dist != null && sitter._dist !== Infinity ? `${sitter._dist} km` : null;
	const locChunks = [profile?.city, distLabel].filter(Boolean);
	const countryChunk = cardPlaceFacts(sitter.country ?? profile?.country, null).countryLabel;
	if (countryChunk && !distLabel) locChunks.push(countryChunk);
	const locLabel = locChunks.length > 0 ? locChunks.join(" · ") : null;
	const nSits = profile?.completed_sits_count || 0;
	const ratingChunk = ratingSummary(sitter.avgRating, sitter.reviewCount || 0, nSits);
	const reply = responsivenessLabel(sitter._responsivenessTier);
	const visit = lastVisitLabel(profile?.last_seen_at);
	const metaChunks = [ratingChunk, visit ? `Vu ${visit}` : null].filter(Boolean);
	const cardLine = sitterCardLine(sitter, { omitSitsAndReviews: true });
	const quote = cardQuote(sanitizeBioForCard(profile?.bio), 120);
	const animalSet = new Set(sitterAnimalTypes.map((a) => a.toLowerCase()));
	const skillGroups = cardSkillGroups({
		animalTypes: sitter.animal_types,
		competences: sitter.competences ?? sitter._card?.competences,
		specialSkills: sitter.special_animal_skills ?? sitter._card?.special_animal_skills,
		exclude: animalSet
	});
	const place = cardPlaceFacts(sitter.country ?? profile?.country, sitter.travel_zones);
	const showAffinityRing = !isAnon && !!affinity;
	const showAffinityFallback = !isAnon && hasOwnerProfile && !showAffinityRing;
	const microFacts = [];
	if (sitter._helpOffered === true) microFacts.push("Propose aussi l'entraide");
	const stop = (e) => {
		e.preventDefault();
		e.stopPropagation();
	};
	const prev = (e) => {
		stop(e);
		setPhotoIdx((i) => (i - 1 + photos.length) % photos.length);
	};
	const next = (e) => {
		stop(e);
		setPhotoIdx((i) => (i + 1) % photos.length);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "group relative h-full flex flex-col",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute top-2 right-2 z-20 flex h-11 w-11 items-center justify-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FavoriteButton, {
					targetType: "sitter",
					targetId: sitter.user_id,
					anonRedirect: signupRedirect
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: `/gardiens/${sitter.user_id}`,
				"aria-label": `Voir le profil de ${firstName}`,
				className: "relative bg-card rounded-[20px] overflow-hidden border border-border shadow-sm hover:shadow-lg hover:-translate-y-0.5 hover:border-primary/40 transition-all flex flex-col flex-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative aspect-[4/3] w-full overflow-hidden bg-muted",
					children: [
						currentPhoto ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: storageImageUrl(currentPhoto, {
								width: 880,
								height: 660
							}),
							alt: firstName,
							loading: "lazy",
							className: "w-full h-full object-cover object-[center_top] group-hover:scale-[1.02] transition-transform duration-300"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-full h-full bg-primary/10 flex items-center justify-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-4xl text-primary font-heading font-bold",
								children: initials
							})
						}),
						photos.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: prev,
								"aria-label": "Photo précédente",
								className: "absolute left-1.5 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-background/85 text-foreground opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity flex items-center justify-center shadow-sm hover:bg-background",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "h-4 w-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: next,
								"aria-label": "Photo suivante",
								className: "absolute right-1.5 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-background/85 text-foreground opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity flex items-center justify-center shadow-sm hover:bg-background",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-4 w-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								"aria-hidden": "true",
								className: "absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1",
								children: photos.map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `h-1.5 rounded-full transition-all ${i === photoIdx ? "w-4 bg-background" : "w-1.5 bg-background/60"}` }, i))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "absolute top-2 left-1/2 -translate-x-1/2 z-[1] inline-flex items-center gap-1 rounded-full bg-background/85 px-2 py-0.5 text-[10px] font-medium text-foreground shadow-sm opacity-0 group-hover:opacity-100 transition-opacity",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, {
										className: "h-3 w-3",
										"aria-hidden": true
									}),
									photoIdx + 1,
									"/",
									photos.length
								]
							})
						] }),
						locLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "absolute left-3 bottom-3 rounded-full bg-background/90 backdrop-blur-sm px-3 py-1 text-[11px] font-semibold text-foreground shadow-sm",
							children: locLabel
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 flex flex-col flex-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-heading text-[18px] leading-tight font-semibold text-foreground",
									children: firstName
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GradeShort, { level: gradeLevel }),
								duplicateName && profile?.city && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs font-normal text-muted-foreground",
									children: ["· ", profile.city]
								}),
								profile?.identity_verified && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1 rounded-full bg-primary/10 text-primary px-2 py-0.5 text-[11px] font-semibold",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
										className: "h-3 w-3",
										"aria-hidden": true
									}), "Vérifiée"]
								}),
								sitter.isEmergency && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded-full bg-primary/10 text-primary px-2 py-0.5 text-[11px] font-semibold",
									children: "Gardien d'urgence"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProBadge, {
									status: profile?.pro_status,
									size: "sm"
								})
							]
						}),
						metaChunks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-[13px] text-muted-foreground",
							children: metaChunks.join(" · ")
						}),
						(reply || place.mobility) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-[12.5px] text-muted-foreground",
							children: [reply, place.mobility].filter(Boolean).join(" · ")
						}),
						cardLine && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							"data-testid": "sitter-card-line",
							className: "mt-1.5 text-[13px] leading-snug text-muted-foreground line-clamp-2",
							children: cardLine
						}),
						sitterAnimalTypes.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-1.5 mt-2.5",
							children: [sitterAnimalTypes.slice(0, 3).map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full bg-primary/10 text-primary px-2.5 py-0.5 text-[11.5px] font-semibold",
								children: a
							}, a)), sitterAnimalTypes.length > 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[11px] text-muted-foreground self-center",
								children: ["+", sitterAnimalTypes.length - 3]
							})]
						}),
						skillGroups.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-2.5 flex flex-wrap gap-2",
							"aria-label": "Savoir-faire",
							children: skillGroups.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "inline-flex items-center gap-1.5 text-[12px] text-foreground/80",
								children: [SPOTS[g.spot] && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: SPOTS[g.spot],
									alt: "",
									"aria-hidden": "true",
									width: 28,
									height: 28,
									loading: "lazy",
									decoding: "async",
									className: "h-7 w-7 object-contain"
								}), g.label]
							}, g.key))
						}),
						quote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-3 font-heading italic text-[13.5px] leading-snug text-foreground/80 line-clamp-2",
							children: [
								"« ",
								quote,
								" »"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-auto pt-4 flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "min-w-0 flex-1",
								children: showAffinityRing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AffinityRing, {
									score: affinity.sortScore,
									result: affinity,
									size: 54
								}) : showAffinityFallback ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "inline-flex items-center rounded-full border border-border bg-muted/60 px-2.5 py-1 text-[11px] font-medium text-muted-foreground",
									title: "Complétez votre profil propriétaire pour révéler le score d'affinité.",
									children: "Affinité à découvrir"
								}) : microFacts.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "space-y-0.5 text-[12px] leading-snug text-muted-foreground",
									children: microFacts.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: f }, f))
								}) : null
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": true,
								className: "shrink-0 inline-flex items-center justify-center rounded-full border border-border bg-card px-4 py-2 text-[13px] font-semibold text-foreground shadow-sm group-hover:border-primary/50 group-hover:text-primary transition-colors",
								children: "Faire connaissance"
							})]
						})
					]
				})]
			}),
			canInvite && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-2",
				"data-testid": "sitter-card-invite",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InviteToMySitButton, {
					sitter: {
						id: sitter.user_id,
						first_name: sitter.profile?.first_name ?? null
					},
					label: "Inviter sur ma garde",
					source: "recherche_gardiens",
					className: "w-full min-h-11"
				})
			})
		]
	});
};
/**
* Sélecteur de lieu de la recherche gardiens, monté une seule fois par
* SearchOwner (rendu conditionné en JavaScript selon isMobile). Le contenu,
* les listes et les handlers sont partagés, seul le trigger et la largeur
* du popover diffèrent selon le contexte.
*/
var OwnerLocationPicker = ({ open, onOpenChange, trigger, contentClassName, communesClassName, autoFocus, cityInput, onCityInputChange, onCityKeyDown, onGeolocate, citySuggestions, country = "FR", countryLabel, deptSuggestions, regionSuggestions, onSelectCity, onSelectDept, onSelectRegion }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Popover, {
	open,
	onOpenChange,
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopoverTrigger, {
		asChild: true,
		children: trigger
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PopoverContent, {
		align: "start",
		className: contentClassName,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					placeholder: country === "FR" ? "Ville, département (ex. 69) ou région…" : country ? `Ville (${countryLabel ?? country})…` : "Ville, dans tous les pays…",
					value: cityInput,
					onChange: (e) => onCityInputChange(e.target.value),
					onKeyDown: onCityKeyDown,
					className: "pr-10",
					"aria-label": country === "FR" ? "Ville, département ou région" : "Ville",
					autoFocus
				}), (country === "FR" || country === null) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onGeolocate,
					"aria-label": "Utiliser ma position actuelle",
					className: "absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crosshair, {
						className: "h-4 w-4",
						"aria-hidden": "true"
					})
				})]
			}),
			citySuggestions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `space-y-1${communesClassName ? ` ${communesClassName}` : ""}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "px-3 text-[10px] uppercase tracking-wide text-muted-foreground/70",
					children: "Villes"
				}), citySuggestions.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					className: "w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-muted transition-colors",
					onClick: () => onSelectCity(s),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium",
						children: s.name
					}), s.detail && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-muted-foreground ml-1",
						children: [
							"(",
							s.detail,
							s.country === "FR" && country !== "FR" ? ", France" : "",
							")"
						]
					})]
				}, i))]
			}),
			deptSuggestions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "px-3 text-[10px] uppercase tracking-wide text-muted-foreground/70",
					children: "Départements"
				}), deptSuggestions.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					className: "w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-muted transition-colors",
					onClick: () => onSelectDept(d),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium",
						children: DEPT_NAMES[d]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-muted-foreground ml-1",
						children: [
							"(",
							d,
							")"
						]
					})]
				}, d))]
			}),
			regionSuggestions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "px-3 text-[10px] uppercase tracking-wide text-muted-foreground/70",
					children: "Régions"
				}), regionSuggestions.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-muted transition-colors",
					onClick: () => onSelectRegion(r),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium",
						children: REGION_NAMES[r]
					})
				}, r))]
			})
		]
	})]
});
/**
* Lot LIS7 (14/12/2026, maquette « Gardiens · après » du canevas v5, « Ok go tout » de Jérémie) :
* au téléphone avec l'allure, un gardien tient sur une ligne : photo ronde, prénom, lieu,
* une phrase de sa présentation, grade. La fiche complète reste sur le profil.
*/
function sitterLookPlace(sitter, city) {
	const profile = sitter?.profile;
	const dist = !(sitter?._dist === 0 || !!city && !!profile?.city && String(profile.city).toLowerCase() === city.toLowerCase()) && sitter?._dist != null && sitter._dist !== Infinity ? `à ${sitter._dist} km` : null;
	return [profile?.city, dist].filter(Boolean).join(" · ");
}
function sitterLookLine(sitter) {
	return cardQuote(sanitizeBioForCard(sitter?.profile?.bio), 90) || sitterCardLine(sitter, { omitSitsAndReviews: true }) || "";
}
function SitterLookRow({ sitter, photo, city, gradeLevel, affinity, last = false }) {
	const firstName = publicFirstName(sitter?.profile?.first_name) || "Gardien";
	const place = sitterLookPlace(sitter, city);
	const line = sitterLookLine(sitter);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: `/gardiens/${sitter.user_id}`,
		"data-testid": "sitter-look-row",
		className: `flex items-start gap-3.5 py-4 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${last ? "" : "border-b border-border"}`,
		children: [
			photo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: avatarImageUrl(photo, 128),
				alt: "",
				loading: "lazy",
				decoding: "async",
				width: 64,
				height: 64,
				className: "h-16 w-16 shrink-0 rounded-full object-cover"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				"aria-hidden": "true",
				className: "flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary/10 font-heading text-2xl font-semibold text-primary",
				children: firstName.charAt(0).toUpperCase()
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "flex min-w-0 flex-1 flex-col gap-0.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-heading text-[20px] font-semibold leading-tight",
						children: firstName
					}),
					place && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[16px] text-muted-foreground",
						children: place
					}),
					line && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[17px] leading-snug",
						children: line
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GradeShort, {
						level: gradeLevel,
						className: "mt-0.5"
					})
				]
			}),
			affinity ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "shrink-0 self-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AffinityRing, {
					score: affinity.sortScore,
					result: affinity,
					size: 44
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
				className: "h-[22px] w-[22px] shrink-0 self-center text-muted-foreground",
				"aria-hidden": "true"
			})
		]
	});
}
/**
* Lot BAS1 (16/11/2026) : enrichissement de la liste des gardiens
* (/recherche-gardiens), sans jamais bloquer la liste.
*
* Les six lectures d'enrichissement (écussons, gardien d'urgence, galerie,
* avis, réactivité, entraide) ne décident pas de l'affichage : une source en
* erreur est traitée comme vide (pas de badge, pas de photo, pas de note) et
* la liste s'affiche. La galerie gardien, par exemple, n'est lisible que par
* un membre connecté : un visiteur reçoit une erreur à chaque chargement.
*/
var ENRICHMENT_SOURCES = [
	"public_badge_attributions",
	"public_emergency_sitter_profiles",
	"sitter_gallery",
	"reviews",
	"public_responsiveness",
	"public_profiles"
];
/** Rassemble les lots de chaque source ; une source dont un lot échoue reste vide. */
function settleEnrichment(results) {
	const ordered = {};
	for (const source of ENRICHMENT_SOURCES) ordered[source] = results[source] ?? [];
	return settleComplements(ordered);
}
/** Une seule trace par chargement, avec les sources en erreur en contexte, sans message à l'écran. */
function reportEnrichmentFailures(failed, report = reportError) {
	if (failed.length === 0) return;
	const sources = failed.map((f) => f.source);
	const first = failed[0];
	report(/* @__PURE__ */ new Error(`Enrichissement des gardiens indisponible (${sources.join(", ")}) : ${complementErrorMessage(first.error)}`), {
		component: "SearchOwner",
		source: first.source,
		sources,
		messages: failed.map((f) => ({
			source: f.source,
			message: complementErrorMessage(f.error)
		}))
	}, { fingerprintKey: `search-owner-enrichment:${sources.join(",")}` });
}
/**
* Lot RCH12 (12/12/2026) : lectures d'enrichissement de la recherche de
* gardiens (/recherche-gardiens) en nombre fixe de requêtes.
*
* Avant : chaque source était lue par lots de 100 identifiants pour tout le
* vivier (1 751 gardiens en France au 12/12/2026), soit environ 108 requêtes,
* plus 36 pour l'affinité, avant la première carte. Les sources sont petites
* (relevé du 12/12/2026 : 23 écussons, 0 gardien d'urgence actif, 10 avis
* publiés, 5 paliers de réactivité, 1 012 membres ouverts à l'entraide,
* 1 809 lignes d'affinité) : elles se lisent en entier, par pages de 1 000,
* et la carte ne garde que les gardiens du vivier.
*
* La galerie reste lue pour les cartes affichées seulement (voir SearchOwner).
*/
var ENRICHMENT_PAGE = 1e3;
var MAX_PAGES = 20;
/**
* Lit une source entière par pages de 1 000 (plafond serveur), deux pages à
* la fois. Une page en erreur rend la source en erreur (traitée comme vide
* par settleEnrichment, la liste s'affiche quand même).
*/
async function readAllPages(query, pageSize = ENRICHMENT_PAGE) {
	const rows = [];
	for (let page = 0; page < MAX_PAGES; page += 2) {
		const pages = await Promise.all([page, page + 1].map((p) => query(p * pageSize, p * pageSize + pageSize - 1)));
		for (const res of pages) if (res?.error) return {
			data: null,
			error: res.error
		};
		for (const res of pages) rows.push(...res.data ?? []);
		if (pages.some((res) => (res.data ?? []).length < pageSize)) return {
			data: rows,
			error: null
		};
	}
	return {
		data: rows,
		error: null
	};
}
/** Cinq sources, lues en parallèle, sans liste d'identifiants. */
async function fetchPopulationEnrichment() {
	const db = supabase;
	const [badges, emergency, reviews, tiers, help] = await Promise.all([
		readAllPages((from, to) => db.from("public_badge_attributions").select("user_id, badge_id").order("id", { ascending: true }).range(from, to)),
		readAllPages((from, to) => db.from("public_emergency_sitter_profiles").select("user_id, is_active").eq("is_active", true).order("user_id", { ascending: true }).range(from, to)),
		readAllPages((from, to) => db.from("reviews").select("reviewee_id, overall_rating").eq("published", true).order("id", { ascending: true }).range(from, to)),
		readAllPages((from, to) => db.from("public_responsiveness").select("user_id, tier").order("user_id", { ascending: true }).range(from, to)),
		readAllPages((from, to) => db.from("public_profiles").select("id").eq("available_for_help", true).order("id", { ascending: true }).range(from, to))
	]);
	return {
		public_badge_attributions: badges,
		public_emergency_sitter_profiles: emergency,
		reviews,
		public_responsiveness: tiers,
		public_profiles: help
	};
}
/** Données d'affinité de tous les gardiens visibles (vue réservée aux membres connectés). */
function fetchAffinityRows() {
	const db = supabase;
	return readAllPages((from, to) => db.from("sitter_profiles_affinity").select("user_id, experience_years, life_pace, lifestyle, availability_during, has_vehicle, has_license, languages, interests, work_during_sit, sensitivities, animal_types, sitter_type, travels_with_children, travels_with_own_animals, special_animal_skills, farm_animals_ok").order("user_id", { ascending: true }).range(from, to));
}
var animalChips = [
	"Chiens",
	"Chats",
	"Chevaux",
	"Oiseaux",
	"Animaux de ferme",
	"NAC",
	"Tous"
];
var RADIUS_SHORTCUTS = [
	5,
	15,
	30,
	50
];
/** Lot LIS7 : gardiens par 10 au téléphone, titre court qui dit la zone. */
var LOOK_SITTERS_PAGE = 10;
function lookSittersTitle(city, country, presence, name = (c) => c) {
	if (presence === "come" && country) return `Gardiens prêts à venir : ${name(country)}`;
	if (country === null) return "Des gardiens partout";
	if (country !== "FR") return `Gardiens : ${name(country)}`;
	return city ? `Gardiens près de ${city}` : "Gardiens près de chez vous";
}
function lookSittersCount(n, city, radiusKm) {
	const base = `${n} gardien${n > 1 ? "s" : ""}`;
	return city && radiusKm ? `${base} à moins de ${radiusKm} km` : base;
}
var SearchOwnerMapView = lazyWithRetry(() => import("./SearchOwnerMapView-DwkI82Kz.mjs"), "SearchOwnerMapView");
var SearchOwner = () => {
	const { user, switchRole, activeRole } = useAuth();
	const [myOpenSit, setMyOpenSit] = (0, import_react.useState)(null);
	const isOwnerMode = !!user && (user.role === "owner" || user.role === "both" && activeRole === "owner");
	(0, import_react.useEffect)(() => {
		if (!isOwnerMode || !user?.id) {
			setMyOpenSit(null);
			return;
		}
		let cancelled = false;
		(async () => {
			const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(/* @__PURE__ */ new Date());
			const { data } = await supabase.from("sits").select("id, start_date, end_date").eq("user_id", user.id).eq("status", "published").or(`end_date.is.null,end_date.gte.${today}`).order("start_date", { ascending: true }).limit(1);
			if (!cancelled) setMyOpenSit((data || [])[0] ?? null);
		})();
		return () => {
			cancelled = true;
		};
	}, [isOwnerMode, user?.id]);
	const { t } = useTranslation();
	const navigate = useNavigate$1();
	const { owner: viewerOwner, loading: viewerOwnerLoading } = useViewerOwnerForAffinity();
	const location = useLocation$1();
	const isMobile = useIsMobile();
	const lookPhone = isMobile && isLookOn();
	const pageSize = lookPhone ? 10 : 48;
	const [lookFiltersOpen, setLookFiltersOpen] = (0, import_react.useState)(false);
	const lookHide = lookPhone && !lookFiltersOpen ? " hidden" : "";
	const [searchParams] = useSearchParams();
	const [city, setCity] = (0, import_react.useState)("");
	const [cityInput, setCityInput] = (0, import_react.useState)("");
	const cityTouchedRef = (0, import_react.useRef)(false);
	const [cityPostalCode, setCityPostalCode] = (0, import_react.useState)(null);
	const [userPostalCode, setUserPostalCode] = (0, import_react.useState)(null);
	const [citySuggestions, setCitySuggestions] = (0, import_react.useState)([]);
	const [cityCountry, setCityCountry] = (0, import_react.useState)(null);
	const [cityCenter, setCityCenter] = (0, import_react.useState)(null);
	const [radius, setRadius] = (0, import_react.useState)([30]);
	const [zoneMode, setZoneMode] = (0, import_react.useState)("radius");
	const [selectedCountry, setSelectedCountry] = (0, import_react.useState)("FR");
	const [visibleCount, setVisibleCount] = (0, import_react.useState)(pageSize);
	const [animalTypes, setAnimalTypes] = (0, import_react.useState)([]);
	const [vehicled, setVehicled] = (0, import_react.useState)(false);
	const [availableOnly, setAvailableOnly] = (0, import_react.useState)(false);
	const [verifiedOnly, setVerifiedOnly] = (0, import_react.useState)(false);
	const [emergencyOnly, setEmergencyOnly] = (0, import_react.useState)(false);
	const [minSits, setMinSits] = (0, import_react.useState)("all");
	const [minRating, setMinRating] = (0, import_react.useState)("all");
	const [sort, setSort] = (0, import_react.useState)("affinity");
	const [sortUserOverride, setSortUserOverride] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!viewerOwner && !sortUserOverride && sort === "affinity") setSort("closest");
	}, [viewerOwner]);
	const [viewMode, setViewMode] = (0, import_react.useState)("list");
	const [rawResults, setRawResults] = (0, import_react.useState)([]);
	const [presence, setPresence] = (0, import_react.useState)("live");
	const [rawKey, setRawKey] = (0, import_react.useState)(null);
	const effectivePresence = selectedCountry ? presence : "live";
	const destRegion = effectivePresence === "come" && selectedCountry === "FR" && city ? getRegionCode(getDeptCode(cityPostalCode)) : null;
	const searchKey = `${selectedCountry ?? "*"}|${effectivePresence}|${destRegion ?? ""}`;
	const [searchCenter, setSearchCenter] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [searchError, setSearchError] = (0, import_react.useState)(null);
	const [contactingId, setContactingId] = (0, import_react.useState)(null);
	const [filtersOpen, setFiltersOpen] = (0, import_react.useState)(false);
	const [initialLoaded, setInitialLoaded] = (0, import_react.useState)(false);
	const [openPop, setOpenPop] = (0, import_react.useState)(null);
	const debounceRef = (0, import_react.useRef)(void 0);
	const cityDebounceRef = (0, import_react.useRef)(void 0);
	const suggestSeqRef = (0, import_react.useRef)(0);
	const fetchCitySuggestions = (0, import_react.useCallback)((q) => {
		clearTimeout(cityDebounceRef.current);
		const seq = ++suggestSeqRef.current;
		if (q.trim().length < 2) {
			setCitySuggestions([]);
			return;
		}
		cityDebounceRef.current = setTimeout(async () => {
			const src = suggestionSources(selectedCountry);
			const [gouv, photon] = await Promise.all([src.gouv ? fetch(`https://geo.api.gouv.fr/communes?nom=${encodeURIComponent(q)}&fields=nom,codesPostaux,centre&boost=population&limit=5`).then((r) => r.json()).then(fromGeoApiGouv).catch(() => []) : Promise.resolve([]), src.photon ? fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=15&lang=fr&layer=city&layer=locality&layer=district`).then((r) => r.json()).then((j) => fromPhoton(j, selectedCountry)).catch(() => []) : Promise.resolve([])]);
			if (seq !== suggestSeqRef.current) return;
			const photonOut = selectedCountry === null ? photon.filter((p) => p.country !== "FR") : photon;
			setCitySuggestions([...gouv, ...photonOut].slice(0, 8));
		}, 300);
	}, [selectedCountry]);
	const [locQuery, setLocQuery] = (0, import_react.useState)("");
	const normalizeLoc = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
	const frZonesOffered = selectedCountry === "FR" || selectedCountry === null;
	const deptSuggestions = (0, import_react.useMemo)(() => {
		const q = locQuery.trim();
		if (q.length < 2 || !frZonesOffered) return [];
		const nq = normalizeLoc(q);
		const out = [];
		if (/^\d{5}$/.test(q)) {
			const d = getDeptCode(q);
			if (d && DEPT_NAMES[d]) out.push(d);
		}
		for (const code of Object.keys(DEPT_NAMES)) {
			if (out.length >= 4) break;
			if (out.includes(code)) continue;
			if (normalizeLoc(code).startsWith(nq) || normalizeLoc(DEPT_NAMES[code]).includes(nq)) out.push(code);
		}
		return out.slice(0, 4);
	}, [locQuery, frZonesOffered]);
	const regionSuggestions = (0, import_react.useMemo)(() => {
		const q = locQuery.trim();
		if (q.length < 2 || !frZonesOffered) return [];
		const nq = normalizeLoc(q);
		return Object.keys(REGION_NAMES).filter((code) => normalizeLoc(REGION_NAMES[code]).includes(nq)).slice(0, 3);
	}, [locQuery, frZonesOffered]);
	const handleSelectDept = (0, import_react.useCallback)((deptCode) => {
		cityTouchedRef.current = true;
		setCity(`${deptCode} ${DEPT_NAMES[deptCode]}`);
		setCityInput(`${deptCode} ${DEPT_NAMES[deptCode]}`);
		setCityPostalCode(deptToRefPostalCode(deptCode));
		setCityCountry("FR");
		setCityCenter(null);
		setSelectedCountry("FR");
		setZoneMode("dept");
		setCitySuggestions([]);
		setLocQuery("");
		setOpenPop(null);
	}, []);
	const handleSelectRegion = (0, import_react.useCallback)((regionCode) => {
		cityTouchedRef.current = true;
		const firstDept = Object.keys(DEPT_TO_REGION).find((d) => DEPT_TO_REGION[d] === regionCode);
		setCity(REGION_NAMES[regionCode] ?? "");
		setCityInput(REGION_NAMES[regionCode] ?? "");
		if (firstDept) setCityPostalCode(deptToRefPostalCode(firstDept));
		setCityCountry("FR");
		setCityCenter(null);
		setSelectedCountry("FR");
		setZoneMode("region");
		setCitySuggestions([]);
		setLocQuery("");
		setOpenPop(null);
	}, []);
	const handleSelectCity = (0, import_react.useCallback)((s) => {
		cityTouchedRef.current = true;
		const next = selectPlace({
			country: selectedCountry,
			zoneMode,
			city,
			cityCountry,
			cityPostalCode
		}, s);
		setCity(next.city);
		setCityInput(next.city);
		setCityPostalCode(next.cityPostalCode);
		setCityCountry(next.cityCountry);
		setCityCenter(s.lat != null && s.lng != null ? {
			lat: s.lat,
			lng: s.lng
		} : null);
		setSelectedCountry(next.country);
		setZoneMode(next.zoneMode);
		setCitySuggestions([]);
		setLocQuery("");
		setOpenPop(null);
	}, [
		selectedCountry,
		zoneMode,
		city,
		cityCountry,
		cityPostalCode
	]);
	(0, import_react.useEffect)(() => {
		if (openPop !== "loc" && openPop !== "loc-hero") return;
		setCityInput(city);
		setCitySuggestions([]);
		setLocQuery("");
	}, [openPop]);
	const handleCityInputChange = (0, import_react.useCallback)((value) => {
		cityTouchedRef.current = true;
		setCityInput(value);
		setLocQuery(value);
		fetchCitySuggestions(value);
	}, [fetchCitySuggestions]);
	const handleCityKeyDown = (0, import_react.useCallback)((e) => {
		if (e.key !== "Enter") return;
		cityTouchedRef.current = true;
		setCity(cityInput);
		setCityPostalCode(null);
		setCityCenter(null);
		setCityCountry(selectedCountry);
		if (cityInput.trim()) setZoneMode((z) => z === "country" ? "radius" : z);
		setCitySuggestions([]);
		setOpenPop(null);
	}, [cityInput, selectedCountry]);
	const [sitterCountries, setSitterCountries] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		fetchSitterCountryCounts().then((rows) => {
			if (!cancelled) setSitterCountries(rows);
		}).catch(() => void 0);
		return () => {
			cancelled = true;
		};
	}, [user?.id]);
	const countryName = (0, import_react.useCallback)((code) => {
		try {
			return new Intl.DisplayNames(["fr"], { type: "region" }).of(code) || code;
		} catch {
			return code;
		}
	}, []);
	const handleCountryChange = (0, import_react.useCallback)((next) => {
		cityTouchedRef.current = true;
		const s = changeCountry({
			country: selectedCountry,
			zoneMode,
			city,
			cityCountry,
			cityPostalCode
		}, next);
		setSelectedCountry(s.country);
		setZoneMode(s.zoneMode);
		if (s.city !== city) {
			setCity(s.city);
			setCityInput(s.city);
			setCityCenter(null);
			setSearchCenter(null);
		}
		setCityCountry(s.cityCountry);
		setCityPostalCode(s.cityPostalCode);
		setCitySuggestions([]);
		setOpenPop(null);
	}, [
		selectedCountry,
		zoneMode,
		city,
		cityCountry,
		cityPostalCode
	]);
	const handleGeolocate = (0, import_react.useCallback)(() => {
		if (!navigator.geolocation) {
			toast.error("Géolocalisation non disponible");
			return;
		}
		navigator.geolocation.getCurrentPosition(async (pos) => {
			try {
				const data = await (await fetch(`https://geo.api.gouv.fr/communes?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&fields=nom,codesPostaux&limit=1`)).json();
				if (data?.[0]) {
					cityTouchedRef.current = true;
					setCity(data[0].nom);
					setCityInput(data[0].nom);
					setCityPostalCode(data[0].codesPostaux?.[0] ?? null);
					setCityCountry("FR");
					setCityCenter({
						lat: Math.round(pos.coords.latitude * 100) / 100,
						lng: Math.round(pos.coords.longitude * 100) / 100
					});
					if (selectedCountry !== null) setSelectedCountry("FR");
					setZoneMode((prev) => prev === "country" ? "radius" : prev);
					setCitySuggestions([]);
				} else toast.error("Position hors de France : saisissez votre ville.");
			} catch {
				toast.error("Impossible de déterminer votre ville");
			}
		}, () => toast.error("Géolocalisation refusée"));
	}, [selectedCountry]);
	(0, import_react.useEffect)(() => {
		if (city && cityCountry && selectedCountry && cityCountry !== selectedCountry) {
			setCity("");
			setCityInput("");
			setCityCountry(null);
			setCityPostalCode(null);
			setCityCenter(null);
			setSearchCenter(null);
			setZoneMode("country");
		}
	}, [
		city,
		cityCountry,
		selectedCountry
	]);
	(0, import_react.useEffect)(() => {
		const urlCity = searchParams.get("city") || searchParams.get("ville");
		const urlPostal = searchParams.get("postal_code");
		const urlZone = searchParams.get("zone");
		const urlCountry = (searchParams.get("pays") || "").trim().toUpperCase();
		const urlRadius = parseInt(searchParams.get("rayon") || "", 10);
		if (Number.isFinite(urlRadius) && urlRadius > 0 && urlRadius <= 200) setRadius([snapToAllowedRadius(urlRadius)]);
		if (urlCountry === "TOUS") setSelectedCountry(null);
		else if (/^[A-Z]{2}$/.test(urlCountry)) setSelectedCountry(urlCountry);
		if (urlCity) {
			cityTouchedRef.current = true;
			setCity(urlCity);
			setCityInput(urlCity);
			setCityCountry(/^[A-Z]{2}$/.test(urlCountry) ? urlCountry : "FR");
			if (urlPostal) {
				setCityPostalCode(urlPostal);
				setUserPostalCode(urlPostal);
			}
			if (urlZone === "dept") setZoneMode("dept");
			else if (urlZone === "region") setZoneMode("region");
			else if (urlZone === "france" || urlZone === "pays") setZoneMode("country");
			else setZoneMode("radius");
			setInitialLoaded(true);
			return;
		}
		if (urlZone === "france" || urlZone === "pays") setZoneMode("country");
		if (!user) {
			setZoneMode((z) => z === "radius" ? "country" : z);
			setInitialLoaded(true);
			return;
		}
		(async () => {
			const { data } = await fetchMyProfile(user.id);
			const profileCountry = String(data?.country || "FR").trim().toUpperCase() || "FR";
			const explicitOther = urlCountry === "TOUS" || /^[A-Z]{2}$/.test(urlCountry) && urlCountry !== profileCountry;
			if (!cityTouchedRef.current && explicitOther) setZoneMode("country");
			else if (!cityTouchedRef.current) {
				if (!/^[A-Z]{2}$/.test(urlCountry)) setSelectedCountry(profileCountry);
				if (data?.city) {
					setCity(data.city);
					setCityInput(data.city);
					setCityCountry(profileCountry);
				} else setZoneMode((z) => z === "radius" ? "country" : z);
			}
			if (data?.postal_code && profileCountry === "FR" && !explicitOther) {
				setUserPostalCode(data.postal_code);
				setCityPostalCode(data.postal_code);
			}
			setInitialLoaded(true);
		})();
	}, [user, searchParams]);
	const totalSearchable = (0, import_react.useMemo)(() => sitterCountries.reduce((a, c) => a + c.count, 0), [sitterCountries]);
	const countryCount = (0, import_react.useCallback)((code) => code === null ? totalSearchable : sitterCountries.find((c) => c.code === code)?.count ?? 0, [sitterCountries, totalSearchable]);
	const getZoneRefPostalCode = () => cityPostalCode ?? userPostalCode;
	const handleContact = async (sitterId) => {
		if (!user) {
			navigate(`/inscription?redirect=${encodeURIComponent(`/gardiens/${sitterId}`)}`);
			return;
		}
		if (sitterId === user.id) {
			toast.error("Vous ne pouvez pas vous contacter vous-même");
			return;
		}
		setContactingId(sitterId);
		try {
			const { startConversationAndNavigate } = await import("./conversation-CF0uIE-S.mjs").then((n) => n.n).then((n) => n.n);
			switchRole("owner", "recherche");
			await startConversationAndNavigate({
				otherUserId: sitterId,
				context: "sitter_inquiry"
			}, navigate);
		} catch (err) {
			logger.error("handleContact error", { err: String(err) });
			toast.error("Impossible de démarrer la conversation. Réessayez.");
		} finally {
			setContactingId(null);
		}
	};
	const handleShareInvite = async () => {
		trackEvent("search_empty_action", {
			source: "owner",
			metadata: {
				action: "share_invite",
				zone_mode: zoneMode
			}
		});
		const url = `${window.location.origin}/inscription?role=sitter`;
		const shareText = `Je cherche un gardien d'animaux près de ${city || "chez moi"} sur Guardiens. Vous pouvez vous inscrire ici :`;
		if (navigator.share) try {
			await navigator.share({
				title: "Guardiens, devenez gardien",
				text: shareText,
				url
			});
		} catch {}
		else {
			await navigator.clipboard.writeText(`${shareText} ${url}`);
			toast.success("Lien copié, partagez-le à une personne de confiance.");
		}
	};
	const searchSeqRef = (0, import_react.useRef)(0);
	const handleSearch = (0, import_react.useCallback)(async () => {
		const seq = ++searchSeqRef.current;
		const stale = () => seq !== searchSeqRef.current;
		const key = searchKey;
		setLoading(true);
		setSearchError(null);
		const centerPromise = city ? cityCenter ? Promise.resolve(cityCenter) : geocodeCity(city, cityCountry ?? selectedCountry ?? void 0).then((c) => c ? {
			lat: c.lat,
			lng: c.lng
		} : null) : Promise.resolve(null);
		const enrichmentPromise = fetchPopulationEnrichment();
		const affinityPromise = viewerOwner ? fetchAffinityRows() : Promise.resolve(null);
		let pool;
		try {
			pool = (effectivePresence === "come" && selectedCountry ? await fetchSitterMobilePool(destinationTokens({
				country: selectedCountry,
				regionFr: destRegion
			}), selectedCountry) : await fetchSitterSearchPool(selectedCountry)).map(poolRowToSitter);
		} catch (err) {
			if (stale()) return;
			console.error("[SearchOwner] Erreur chargement gardiens:", err);
			setSearchError("Impossible de charger les gardiens.");
			setLoading(false);
			return;
		}
		if (stale()) return;
		const rawSitters = pool;
		const affinityRes = await affinityPromise;
		if (stale()) return;
		if (affinityRes) if (affinityRes.error) console.error("[SearchOwner] Erreur chargement affinité:", affinityRes.error);
		else {
			const affinityMap = /* @__PURE__ */ new Map();
			(affinityRes.data ?? []).forEach((a) => affinityMap.set(a.user_id, a));
			rawSitters.forEach((s) => {
				const a = affinityMap.get(s.user_id);
				if (a) Object.assign(s, a);
			});
		}
		const items = rawSitters;
		const hasStoredCoords = (p) => typeof p?.latitude_approx === "number" && typeof p?.longitude_approx === "number";
		const noCoordSitters = items.filter((s) => !hasStoredCoords(s.profile));
		const cityKey = (c, co) => `${c}::${co ?? ""}`;
		const uniqueCities = /* @__PURE__ */ new Map();
		noCoordSitters.forEach((s) => {
			const c = s.profile?.city;
			if (c) uniqueCities.set(cityKey(c, s.country), {
				city: c,
				country: s.country ?? null
			});
		});
		const cityCoords = /* @__PURE__ */ new Map();
		const fallbackDone = Promise.all(Array.from(uniqueCities.entries()).map(async ([k, v]) => {
			const coords = await geocodeCity(v.city, v.country);
			if (coords) cityCoords.set(k, {
				lat: coords.lat,
				lng: coords.lng
			});
		})).then(() => true);
		const fallbackInTime = await Promise.race([fallbackDone, new Promise((resolve) => setTimeout(() => resolve(false), 300))]);
		if (stale()) return;
		const searchCoords = await centerPromise;
		if (stale()) return;
		const withCoords = (s) => {
			const p = s.profile;
			const coords = hasStoredCoords(p) ? {
				lat: p.latitude_approx,
				lng: p.longitude_approx
			} : p?.city ? cityCoords.get(cityKey(p.city, s.country)) ?? null : null;
			return {
				...s,
				_dist: distanceFrom(searchCoords, coords?.lat, coords?.lng),
				_lat: coords?.lat ?? null,
				_lng: coords?.lng ?? null
			};
		};
		const population = await enrichmentPromise;
		if (stale()) return;
		const { rows: enrich, failed: enrichFailed } = settleEnrichment({
			public_badge_attributions: [population.public_badge_attributions],
			public_emergency_sitter_profiles: [population.public_emergency_sitter_profiles],
			sitter_gallery: [],
			reviews: [population.reviews],
			public_responsiveness: [population.public_responsiveness],
			public_profiles: [population.public_profiles]
		});
		reportEnrichmentFailures(enrichFailed);
		const tierMap = new Map(enrich.public_responsiveness.map((t) => [t.user_id, t.tier]));
		const helpSet = new Set(enrich.public_profiles.map((h) => h.id));
		const emergencySet = new Set(enrich.public_emergency_sitter_profiles.map((e) => e.user_id));
		const reviewsAgg = /* @__PURE__ */ new Map();
		enrich.reviews.forEach((r) => {
			const cur = reviewsAgg.get(r.reviewee_id) || {
				sum: 0,
				count: 0
			};
			cur.sum += r.overall_rating || 0;
			cur.count += 1;
			reviewsAgg.set(r.reviewee_id, cur);
		});
		const badgeMap = /* @__PURE__ */ new Map();
		enrich.public_badge_attributions.forEach((b) => {
			if (!badgeMap.has(b.user_id)) badgeMap.set(b.user_id, /* @__PURE__ */ new Map());
			const m = badgeMap.get(b.user_id);
			m.set(b.badge_id, (m.get(b.badge_id) || 0) + 1);
		});
		const buildEnriched = () => items.map(withCoords).map((s) => {
			const agg = reviewsAgg.get(s.user_id);
			const avgRating = agg && agg.count > 0 ? agg.sum / agg.count : null;
			const userBadges = badgeMap.get(s.user_id);
			const topBadges = userBadges ? Array.from(userBadges.entries()).map(([badge_key, count]) => ({
				badge_key,
				count
			})).sort((a, b) => b.count - a.count).slice(0, 3) : [];
			const affinity = viewerOwner ? computeAffinityResultFull(viewerOwner, s) : null;
			return {
				...s,
				avgRating,
				reviewCount: agg?.count || 0,
				topBadges,
				isEmergency: emergencySet.has(s.user_id),
				_affinity: affinity,
				_responsivenessTier: tierMap.get(s.user_id) ?? null,
				_helpOffered: helpSet.has(s.user_id)
			};
		});
		const enrichedAll = buildEnriched();
		setRawResults(enrichedAll);
		setRawKey(key);
		setSearchCenter(searchCoords);
		setLoading(false);
		if (!fallbackInTime) fallbackDone.then(() => {
			if (stale() || cityCoords.size === 0) return;
			setRawResults(buildEnriched());
		});
	}, [
		city,
		cityCenter,
		cityCountry,
		selectedCountry,
		viewerOwner,
		user?.id,
		effectivePresence,
		destRegion,
		searchKey
	]);
	const [galleryMap, setGalleryMap] = (0, import_react.useState)(() => /* @__PURE__ */ new Map());
	const galleryRequestedRef = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	(0, import_react.useEffect)(() => {
		if (!initialLoaded || viewerOwnerLoading) return;
		clearTimeout(debounceRef.current);
		debounceRef.current = setTimeout(() => {
			handleSearch();
		}, searchSeqRef.current === 0 ? 0 : 400);
		return () => clearTimeout(debounceRef.current);
	}, [
		initialLoaded,
		viewerOwnerLoading,
		handleSearch
	]);
	const { results, densityCounts } = (0, import_react.useMemo)(() => {
		const refDept = selectedCountry === "FR" || selectedCountry === null && (cityCountry ?? "FR") === "FR" ? getDeptCode(cityPostalCode ?? userPostalCode) : null;
		if (rawKey !== searchKey) return {
			results: [],
			densityCounts: {
				radius: 0,
				dept: 0,
				region: 0,
				country: 0
			}
		};
		let filtered = rawResults;
		if (vehicled) filtered = filtered.filter((s) => s.has_vehicle);
		if (availableOnly) filtered = filtered.filter((s) => s.is_available);
		if (verifiedOnly) filtered = filtered.filter((s) => s.profile?.identity_verified);
		if (animalTypes.length > 0 && !animalTypes.includes("Tous")) filtered = filtered.filter((s) => speciesIntersects(animalTypes, s.animal_types || []) > 0);
		if (minSits !== "all") {
			const min = parseInt(minSits);
			filtered = filtered.filter((s) => (s.profile?.completed_sits_count || 0) >= min);
		}
		if (emergencyOnly) filtered = filtered.filter((s) => s.isEmergency);
		if (minRating !== "all") {
			const min = parseFloat(minRating);
			filtered = filtered.filter((s) => s.avgRating !== null && s.avgRating >= min);
		}
		const ctx = {
			zoneMode,
			country: selectedCountry,
			center: searchCenter,
			radiusKm: radius[0],
			refDept
		};
		const density = zoneCounts(filtered, ctx);
		let zoned = effectivePresence === "come" && selectedCountry ? filtered.filter((s) => canComeTo(s, {
			country: selectedCountry,
			regionFr: destRegion,
			center: city ? searchCenter : null
		})) : applyZone(filtered, ctx);
		if (effectivePresence === "live" && zoneMode === "radius" && !searchCenter && city) zoned = zoned.filter((s) => s.profile?.city?.toLowerCase().includes(city.toLowerCase()));
		let effectiveSort = sort;
		if (!sortUserOverride && sort === "affinity" && !viewerOwner) effectiveSort = "closest";
		if (effectiveSort === "closest" && !city) effectiveSort = "experience";
		const affinityRank = (s) => {
			const a = s._affinity;
			if (!a || a.displayed === false) return -1;
			return a.sortScore ?? 0;
		};
		const sorted = [...zoned];
		if (effectiveSort === "affinity") sorted.sort((a, b) => {
			if (a.isEmergency !== b.isEmergency) return a.isEmergency ? -1 : 1;
			const ra = affinityRank(a);
			const rb = affinityRank(b);
			if (rb !== ra) return rb - ra;
			return (a._dist ?? Infinity) - (b._dist ?? Infinity);
		});
		else if (effectiveSort === "closest") sorted.sort((a, b) => {
			if (a.isEmergency !== b.isEmergency) return a.isEmergency ? -1 : 1;
			return (a._dist ?? Infinity) - (b._dist ?? Infinity);
		});
		else if (effectiveSort === "rating") sorted.sort((a, b) => {
			if (a.isEmergency !== b.isEmergency) return a.isEmergency ? -1 : 1;
			return (b.avgRating || 0) - (a.avgRating || 0);
		});
		else sorted.sort((a, b) => {
			if (a.isEmergency !== b.isEmergency) return a.isEmergency ? -1 : 1;
			return (b.profile?.completed_sits_count || 0) - (a.profile?.completed_sits_count || 0);
		});
		return {
			results: sorted,
			densityCounts: density
		};
	}, [
		rawResults,
		searchCenter,
		city,
		cityCountry,
		cityPostalCode,
		userPostalCode,
		radius,
		zoneMode,
		selectedCountry,
		animalTypes,
		vehicled,
		availableOnly,
		verifiedOnly,
		emergencyOnly,
		minSits,
		minRating,
		sort,
		sortUserOverride,
		viewerOwner,
		effectivePresence,
		destRegion,
		rawKey,
		searchKey
	]);
	(0, import_react.useEffect)(() => {
		setVisibleCount(pageSize);
	}, [results, pageSize]);
	const baseSort = !sortUserOverride && sort === "affinity" && !viewerOwner ? "closest" : sort;
	const activeSort = baseSort === "closest" && !city ? "experience" : baseSort;
	const hasActiveFilters = vehicled || availableOnly || verifiedOnly || emergencyOnly || animalTypes.length > 0 || minSits !== "all" || minRating !== "all";
	const hasAnyRating = results.some((s) => s.avgRating !== null);
	const shownGrades = usePublicGrades(results.slice(0, visibleCount).map((s) => s.user_id));
	const shownIds = (0, import_react.useMemo)(() => results.slice(0, visibleCount).map((s) => s.user_id), [results, visibleCount]);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		const missing = shownIds.filter((id) => !galleryRequestedRef.current.has(id));
		if (missing.length === 0) return;
		(async () => {
			const { data: { session: viewerSession } } = await supabase.auth.getSession();
			const idChunks = chunkArray(missing, 100);
			const galleryChunks = viewerSession ? idChunks : [];
			if (galleryChunks.length === 0 || cancelled) return;
			missing.forEach((id) => galleryRequestedRef.current.add(id));
			const { rows, failed } = settleEnrichment({
				public_badge_attributions: [],
				public_emergency_sitter_profiles: [],
				sitter_gallery: await Promise.all(galleryChunks.map((ids) => supabase.from("sitter_gallery").select("user_id, photo_url, created_at").in("user_id", ids).order("created_at", { ascending: false }))),
				reviews: [],
				public_responsiveness: [],
				public_profiles: []
			});
			if (failed.length > 0) {
				missing.forEach((id) => galleryRequestedRef.current.delete(id));
				reportEnrichmentFailures(failed);
				return;
			}
			setGalleryMap((prev) => {
				const next = new Map(prev);
				missing.forEach((id) => {
					if (!next.has(id)) next.set(id, []);
				});
				rows.sitter_gallery.forEach((g) => {
					const arr = next.get(g.user_id) ?? [];
					if (arr.length < 4 && g.photo_url) arr.push(g.photo_url);
					next.set(g.user_id, arr);
				});
				return next;
			});
		})();
		return () => {
			cancelled = true;
		};
	}, [shownIds]);
	const cardPhotos = (0, import_react.useCallback)((s) => {
		const gallery = galleryMap.get(s.user_id) ?? [];
		const avatar = s.profile?.avatar_url;
		return avatar ? [avatar, ...gallery.filter((p) => p !== avatar)] : gallery;
	}, [galleryMap]);
	const isOwnerSearchPage = location.pathname.startsWith("/recherche-gardiens");
	(0, import_react.useEffect)(() => {
		if (!isOwnerSearchPage || loading || rawKey !== searchKey) return;
		if (searchError) {
			skipMilestones("error");
			return;
		}
		if (results.length === 0) {
			skipMilestones("empty");
			return;
		}
		markMilestone("FIRST_CARD", {
			sitters_loaded: rawResults.length,
			with_point: !!city,
			zone_mode: zoneMode,
			owner_affinity: !!viewerOwner
		});
	}, [
		isOwnerSearchPage,
		loading,
		rawKey,
		searchKey,
		searchError,
		results.length,
		rawResults.length,
		city,
		zoneMode,
		viewerOwner
	]);
	const isFranceSearch = selectedCountry === "FR";
	const refDept = isFranceSearch || selectedCountry === null && (cityCountry ?? "FR") === "FR" ? getDeptCode(getZoneRefPostalCode()) : null;
	const refRegion = getRegionCode(refDept);
	const deptLabel = refDept ? `${refDept} ${DEPT_NAMES[refDept] || ""}`.trim() : "Département";
	const scopeLabel = selectedCountry === null ? "Tous les pays" : countryName(selectedCountry);
	const suggestExpansion = () => {
		if (results.length > 0) return null;
		if (effectivePresence === "come") return null;
		if (zoneMode === "radius" && refDept && densityCounts.dept > 0) return {
			target: "dept",
			count: densityCounts.dept,
			label: deptLabel
		};
		if (zoneMode !== "country" && densityCounts.country > 0) return {
			target: "country",
			count: densityCounts.country,
			label: selectedCountry === null ? "tous les pays" : scopeLabel
		};
		if (selectedCountry !== null && !hasActiveFilters && totalSearchable > countryCount(selectedCountry)) return {
			target: "all",
			count: totalSearchable,
			label: "tous les pays"
		};
		return null;
	};
	const expansion = suggestExpansion();
	const isLaunchMode = sitterCountries.length > 0 && totalSearchable === 0;
	const applyExpansion = (target) => {
		if (target === "all") handleCountryChange(null);
		else setZoneMode(target);
	};
	const resetFilters = () => {
		setVehicled(false);
		setAvailableOnly(false);
		setVerifiedOnly(false);
		setEmergencyOnly(false);
		setAnimalTypes([]);
		setMinSits("all");
		setMinRating("all");
	};
	const animalLabel = animalTypes.length > 0 ? animalTypes.length <= 2 ? animalTypes.join(", ") : `${animalTypes.length} types` : "Animaux";
	const toggleAnimal = (chip) => {
		if (chip === "Tous") {
			setAnimalTypes((prev) => prev.includes("Tous") ? [] : ["Tous"]);
			return;
		}
		setAnimalTypes((prev) => {
			const filtered = prev.filter((a) => a !== "Tous");
			return filtered.includes(chip) ? filtered.filter((a) => a !== chip) : [...filtered, chip];
		});
	};
	const pillBase = "snap-start flex items-center gap-2 px-4 py-2 min-h-11 rounded-full border border-border bg-card cursor-pointer hover:border-primary transition-colors text-sm whitespace-nowrap shrink-0";
	const pillActive = "snap-start flex items-center gap-2 px-4 py-2 min-h-11 rounded-full border border-primary bg-primary/10 text-primary cursor-pointer transition-colors text-sm font-medium whitespace-nowrap shrink-0";
	const sortPillBase = "snap-start shrink-0 rounded-full px-3 py-1 min-h-9 inline-flex items-center text-xs border border-border text-muted-foreground cursor-pointer hover:border-primary transition-colors whitespace-nowrap";
	const sortPillActive = "snap-start shrink-0 rounded-full px-3 py-1 min-h-9 inline-flex items-center text-xs bg-primary/10 text-primary border border-primary/30 font-semibold cursor-pointer whitespace-nowrap";
	const zoneChips = [
		{
			key: "radius",
			label: `${radius[0]} km`,
			count: densityCounts.radius,
			disabled: !city
		},
		...refDept ? [{
			key: "dept",
			label: `Dép. ${refDept}`,
			count: densityCounts.dept
		}, ...refRegion ? [{
			key: "region",
			label: REGION_NAMES[refRegion] ?? "Ma région",
			count: densityCounts.region
		}] : []] : [],
		{
			key: "country",
			label: scopeLabel,
			count: densityCounts.country
		}
	];
	const [countryCenter, setCountryCenter] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		setCountryCenter(null);
		if (!selectedCountry || selectedCountry === "FR") return;
		geocodeCity(countryName(selectedCountry), selectedCountry).then((c) => {
			if (!cancelled && c) setCountryCenter({
				lat: c.lat,
				lng: c.lng
			});
		});
		return () => {
			cancelled = true;
		};
	}, [selectedCountry, countryName]);
	const mapPins = (0, import_react.useMemo)(() => results.filter((s) => s._lat != null && s._lng != null).map((s) => ({
		id: s.id,
		user_id: s.user_id,
		firstName: publicFirstName(s.profile?.first_name) || "Gardien",
		city: s.profile?.city ?? null,
		avatar: s.profile?.avatar_url ?? null,
		avgRating: s.avgRating ?? null,
		dist: s._dist ?? null,
		coords: {
			lat: s._lat,
			lng: s._lng
		}
	})), [results]);
	const mapViewport = (0, import_react.useMemo)(() => computeMapViewport({
		country: selectedCountry,
		center: city ? searchCenter : null,
		points: mapPins.map((p) => p.coords),
		countryCenter
	}), [
		selectedCountry,
		city,
		searchCenter,
		mapPins,
		countryCenter
	]);
	const seoTitle = "Trouver un gardien d'animaux près de chez vous · Guardiens";
	const seoDescription = "Consultez librement les profils de gardiens d'animaux en France : chats, chiens, NAC. Inscription avec une adresse email pour contacter un gardien.";
	const seoCanonical = "https://guardiens.fr/recherche-gardiens";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
		title: seoTitle,
		description: seoDescription,
		canonical: seoCanonical,
		noindex: true,
		jsonLd: [{
			"@context": "https://schema.org",
			"@type": "WebPage",
			name: seoTitle,
			description: seoDescription,
			url: seoCanonical,
			inLanguage: "fr-FR",
			isPartOf: {
				"@type": "WebSite",
				name: "Guardiens",
				url: "https://guardiens.fr"
			}
		}, {
			"@context": "https://schema.org",
			"@type": "BreadcrumbList",
			itemListElement: [{
				"@type": "ListItem",
				position: 1,
				name: "Accueil",
				item: "https://guardiens.fr/"
			}, {
				"@type": "ListItem",
				position: 2,
				name: "Trouver un gardien",
				item: seoCanonical
			}]
		}]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "animate-fade-in",
		children: [
			lookPhone ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "px-5 pt-4 pb-1",
				"data-testid": "sitters-look-head",
				children: location.pathname.startsWith("/search") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-heading text-[28px] font-semibold leading-tight text-foreground",
					children: lookSittersTitle(city, selectedCountry, effectivePresence, countryName)
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-heading text-[28px] font-semibold leading-tight text-foreground",
					children: lookSittersTitle(city, selectedCountry, effectivePresence, countryName)
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-6 pt-6 pb-3 md:pt-10 md:pb-4 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-terra",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": true,
							className: "inline-block h-[1.5px] w-5 bg-terra"
						}), "Les gardiens"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-heading text-[clamp(26px,4vw,34px)] font-semibold leading-tight text-foreground",
						children: effectivePresence === "come" && selectedCountry ? `Des gardiens prêts à venir : ${countryName(selectedCountry)}` : selectedCountry && selectedCountry !== "FR" ? `Des gardiens de confiance : ${countryName(selectedCountry)}` : selectedCountry === null ? "Des gardiens de confiance, partout" : "Quelqu'un du coin veille sur eux."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm md:text-[15px] text-muted-foreground max-w-2xl leading-relaxed",
						children: [
							effectivePresence === "come" ? "Gardiens qui peuvent se déplacer jusqu'à cette destination." : selectedCountry === "FR" ? "Des gardiens de confiance près de chez vous, que vous pouvez rencontrer avant une garde." : "Gardiens qui habitent la zone choisie.",
							" ",
							activeSort === "affinity" ? "Classés par affinité avec votre foyer." : activeSort === "rating" ? "Classés par note." : activeSort === "experience" ? "Classés par expérience." : "Classés du plus proche au plus loin."
						]
					}),
					totalSearchable > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "hidden md:flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground pt-0.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold text-foreground mr-1",
								children: totalSearchable.toLocaleString("fr-FR")
							}), "gardiens consultables"]
						}), countryCount("FR") > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted-foreground/60",
							children: "·"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center",
							children: [
								"dont",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold text-foreground mx-1",
									children: countryCount("FR").toLocaleString("fr-FR")
								}),
								"en France"
							]
						})] })]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "search-sticky-offset sticky z-[1100] bg-background border-b-2 border-border shadow-sm px-6 py-3 space-y-3",
				children: [
					lookPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5",
						"data-testid": "sitters-look-bar",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerLocationPicker, {
							open: openPop === "loc",
							onOpenChange: (o) => setOpenPop(o ? "loc" : null),
							contentClassName: "w-[min(92vw,360px)] p-3 space-y-3",
							trigger: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "flex min-h-[48px] min-w-0 flex-1 items-center justify-center gap-2 rounded-xl border-[1.5px] border-primary bg-card px-3 text-[17px] font-semibold text-foreground",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, {
									className: "h-5 w-5 shrink-0 text-primary",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate",
									children: city || "Choisir ma ville"
								})]
							}),
							cityInput,
							onCityInputChange: handleCityInputChange,
							onCityKeyDown: handleCityKeyDown,
							onGeolocate: handleGeolocate,
							citySuggestions,
							country: selectedCountry,
							countryLabel: scopeLabel,
							deptSuggestions,
							regionSuggestions,
							onSelectCity: handleSelectCity,
							onSelectDept: handleSelectDept,
							onSelectRegion: handleSelectRegion
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"aria-expanded": lookFiltersOpen,
							onClick: () => setLookFiltersOpen((o) => !o),
							"data-testid": "sitters-look-filters",
							className: "relative flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl border-[1.5px] border-border bg-card px-3 text-[17px] font-semibold text-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, {
									className: "h-5 w-5 shrink-0",
									"aria-hidden": "true"
								}),
								"Filtres",
								hasActiveFilters && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-primary",
									"aria-label": "Filtres actifs"
								})
							]
						})]
					}),
					!isMobile && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center gap-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerLocationPicker, {
							open: openPop === "loc-hero",
							onOpenChange: (o) => setOpenPop(o ? "loc-hero" : null),
							contentClassName: "w-[420px] p-3 space-y-3",
							communesClassName: "max-h-64 overflow-y-auto",
							autoFocus: true,
							trigger: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								className: "flex-1 min-w-0 flex items-center gap-3 rounded-2xl border border-border bg-card hover:border-primary transition-colors px-5 py-3.5 text-left shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary",
								"aria-label": "Choisir une ville",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-4 w-4 shrink-0 text-primary" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "flex-1 min-w-0 truncate",
										children: city ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-medium text-foreground",
											children: city
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-muted-foreground",
											children: "Où cherchez-vous un gardien\xA0?"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs text-muted-foreground shrink-0 hidden lg:inline",
										children: isFranceSearch ? "Ville, département ou région" : `Ville · ${scopeLabel}`
									})
								]
							}),
							cityInput,
							onCityInputChange: handleCityInputChange,
							onCityKeyDown: handleCityKeyDown,
							onGeolocate: handleGeolocate,
							citySuggestions,
							country: selectedCountry,
							countryLabel: scopeLabel,
							deptSuggestions,
							regionSuggestions,
							onSelectCity: handleSelectCity,
							onSelectDept: handleSelectDept,
							onSelectRegion: handleSelectRegion
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative -mr-6 sm:mr-0" + lookHide,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 overflow-x-auto no-scrollbar scroll-fade-r sm:[mask-image:none] pr-10 sm:pr-0 snap-x snap-mandatory scroll-px-6 overscroll-x-contain",
							children: [
								isMobile && !lookPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerLocationPicker, {
									open: openPop === "loc",
									onOpenChange: (o) => setOpenPop(o ? "loc" : null),
									contentClassName: "w-72 p-3 space-y-3",
									trigger: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										className: city ? pillActive : pillBase,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-3.5 w-3.5 shrink-0" }), city || "Localisation"]
									}),
									cityInput,
									onCityInputChange: handleCityInputChange,
									onCityKeyDown: handleCityKeyDown,
									onGeolocate: handleGeolocate,
									citySuggestions,
									country: selectedCountry,
									countryLabel: scopeLabel,
									deptSuggestions,
									regionSuggestions,
									onSelectCity: handleSelectCity,
									onSelectDept: handleSelectDept,
									onSelectRegion: handleSelectRegion
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Popover, {
									open: openPop === "animals",
									onOpenChange: (o) => setOpenPop(o ? "animals" : null),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopoverTrigger, {
										asChild: true,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											className: animalTypes.length > 0 ? pillActive : pillBase,
											children: animalLabel
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopoverContent, {
										align: "start",
										className: "w-56 p-3 space-y-2",
										children: animalChips.map((chip) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => toggleAnimal(chip),
											className: `block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${animalTypes.includes(chip) ? "bg-primary/10 text-primary font-medium" : "hover:bg-muted"}`,
											children: chip
										}, chip))
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sheet, {
									open: filtersOpen,
									onOpenChange: setFiltersOpen,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTrigger, {
										asChild: true,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											className: "snap-start flex items-center gap-2 px-4 py-2 min-h-11 rounded-full border border-border bg-card cursor-pointer hover:border-primary transition-colors text-sm whitespace-nowrap shrink-0 relative",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, { className: "h-3.5 w-3.5 shrink-0" }),
												lookPhone ? "Plus de filtres" : "Filtres",
												hasActiveFilters && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-primary" })
											]
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
										side: "right",
										className: "w-[88vw] sm:w-80 max-w-sm overflow-y-auto",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, {
												className: "sr-only",
												children: "Filtres de recherche"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, {
												className: "sr-only",
												children: "Affinez votre recherche avec les filtres ci-dessous."
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between mb-6",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
													className: "font-heading font-semibold text-lg",
													children: "Filtres"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													onClick: resetFilters,
													className: "text-sm text-primary hover:underline",
													children: "Réinitialiser"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-6",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "space-y-3",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
															className: "text-sm font-medium",
															children: "Disponibilité"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex items-center justify-between",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "text-sm",
																children: "Disponibles uniquement"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "text-xs text-muted-foreground",
																children: "Gardiens ayant activé leur mode disponible"
															})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
																checked: availableOnly,
																onCheckedChange: setAvailableOnly
															})]
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "space-y-3",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
																className: "text-sm font-medium",
																children: "Profil de confiance"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "flex items-center justify-between",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																	className: "text-sm",
																	children: "Identité vérifiée uniquement"
																}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
																	checked: verifiedOnly,
																	onCheckedChange: setVerifiedOnly
																})]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "flex items-center justify-between",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																	className: "text-sm flex items-center gap-1.5",
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "h-3.5 w-3.5 text-warning" }), " Gardiens d'urgence"]
																}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
																	checked: emergencyOnly,
																	onCheckedChange: setEmergencyOnly
																})]
															})
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "space-y-3",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
															className: "text-sm font-medium",
															children: "Mobilité"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex items-center justify-between",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "text-sm",
																children: "Avec véhicule"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
																checked: vehicled,
																onCheckedChange: setVehicled
															})]
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "space-y-3",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
																className: "text-sm font-medium",
																children: "Gardes validées minimum"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																className: "flex gap-2 flex-wrap",
																children: [
																	{
																		label: "Tous",
																		value: "all"
																	},
																	{
																		label: "1+",
																		value: "1"
																	},
																	{
																		label: "3+",
																		value: "3"
																	},
																	{
																		label: "5+",
																		value: "5"
																	}
																].map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																	onClick: () => setMinSits(opt.value),
																	className: `rounded-full px-3 py-1 text-xs border transition-colors ${minSits === opt.value ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary"}`,
																	children: opt.label
																}, opt.value))
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "text-xs text-muted-foreground",
																children: "Basé sur les gardes réalisées sur Guardiens"
															})
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: `space-y-3 ${!hasAnyRating ? "opacity-50 pointer-events-none" : ""}`,
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
																className: "text-sm font-medium",
																children: "Note minimum"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																className: "flex gap-2 flex-wrap",
																children: [
																	{
																		label: "Tous",
																		value: "all"
																	},
																	{
																		label: "4+",
																		value: "4"
																	},
																	{
																		label: "4.5+",
																		value: "4.5"
																	},
																	{
																		label: "4.8+",
																		value: "4.8"
																	}
																].map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																	onClick: () => setMinRating(opt.value),
																	className: `rounded-full px-3 py-1 text-xs border transition-colors ${minRating === opt.value ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary"}`,
																	children: opt.label
																}, opt.value))
															}),
															!hasAnyRating ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "text-xs text-muted-foreground italic",
																children: "Disponible une fois les premières gardes réalisées sur Guardiens"
															}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "text-xs text-muted-foreground",
																children: "Disponible une fois les premières gardes réalisées"
															})
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
														onClick: () => setFiltersOpen(false),
														className: "w-full py-3 rounded-xl",
														children: "Appliquer"
													})
												]
											})
										]
									})]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							"aria-hidden": true,
							className: "pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-background to-transparent sm:hidden"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						role: "group",
						"aria-label": "Périmètre de recherche",
						className: "flex items-center gap-1.5 flex-wrap pt-1" + lookHide,
						children: [
							effectivePresence === "live" && zoneChips.map((z) => {
								const active = zoneMode === z.key;
								const chipClass = `min-h-9 rounded-full border px-3 py-1 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40 disabled:cursor-not-allowed ${active ? "bg-primary text-primary-foreground border-primary" : "bg-card text-muted-foreground border-border hover:border-primary"}`;
								const chipInner = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [z.label, z.count > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: `ml-1 text-[10px] ${active ? "text-primary-foreground/80" : "text-muted-foreground/70"}`,
									children: [
										"(",
										z.count,
										")"
									]
								})] });
								if (z.key === "radius") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Popover, {
									open: openPop === "rad",
									onOpenChange: (o) => setOpenPop(o ? "rad" : null),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopoverTrigger, {
										asChild: true,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setZoneMode("radius"),
											disabled: z.disabled,
											"aria-pressed": active,
											className: chipClass,
											children: chipInner
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PopoverContent, {
										align: "start",
										className: "w-64 p-3 space-y-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex gap-2 flex-wrap",
											children: RADIUS_SHORTCUTS.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												onClick: () => setRadius([r]),
												className: `rounded-full px-3 py-1 text-xs border transition-colors ${radius[0] === r ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary"}`,
												children: [r, " km"]
											}, r))
										}), (() => {
											const currentIdx = Math.max(0, ALLOWED_ALERT_RADII.indexOf(radius[0]));
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
												value: [currentIdx],
												onValueChange: (v) => setRadius([ALLOWED_ALERT_RADII[v[0]]]),
												min: 0,
												max: ALLOWED_ALERT_RADII.length - 1,
												step: 1
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs text-muted-foreground text-center",
												children: [radius[0], " km"]
											})] });
										})()]
									})]
								}, z.key);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setZoneMode(z.key),
									disabled: z.disabled,
									"aria-pressed": active,
									className: chipClass,
									children: chipInner
								}, z.key);
							}),
							selectedCountry && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								role: "group",
								"aria-label": "Type de recherche",
								className: "inline-flex rounded-full border border-border bg-card p-0.5 shrink-0",
								children: [["live", "Habitent à proximité"], ["come", "Peuvent venir ici"]].map(([k, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-pressed": effectivePresence === k,
									onClick: () => setPresence(k),
									className: `min-h-9 rounded-full px-3 text-xs transition-colors ${effectivePresence === k ? "bg-primary/10 text-primary font-semibold" : "text-muted-foreground hover:text-foreground"}`,
									children: label
								}, k))
							}),
							sitterCountries.length > 1 && (() => {
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Popover, {
									open: openPop === "country",
									onOpenChange: (o) => setOpenPop(o ? "country" : null),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopoverTrigger, {
										asChild: true,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											className: "min-h-9 rounded-full border px-3 py-1 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring bg-card text-foreground border-border hover:border-primary",
											"aria-label": `Pays de recherche : ${scopeLabel}`,
											children: ["Pays : ", scopeLabel]
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PopoverContent, {
										align: "start",
										className: "w-56 p-2 space-y-1 max-h-72 overflow-y-auto",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											className: `w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${selectedCountry === null ? "bg-primary/10 text-primary font-medium" : "hover:bg-muted"}`,
											onClick: () => handleCountryChange(null),
											children: ["Tous les pays", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "ml-1 text-muted-foreground",
												children: [
													"(",
													totalSearchable,
													")"
												]
											})]
										}), sitterCountries.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											className: `w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${selectedCountry === c.code ? "bg-primary/10 text-primary font-medium" : "hover:bg-muted"}`,
											onClick: () => handleCountryChange(c.code),
											children: [countryName(c.code), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "ml-1 text-muted-foreground",
												children: [
													"(",
													c.count,
													")"
												]
											})]
										}, c.code))]
									})]
								});
							})()
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start justify-between gap-3 -mx-6 px-6 pt-3 border-t border-border/60 flex-nowrap" + lookHide,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 min-w-0 flex-1 overflow-x-auto no-scrollbar snap-x snap-mandatory",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "shrink-0 min-w-0",
									"aria-live": "polite",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-heading text-[17px] sm:text-lg font-semibold leading-tight text-foreground",
										children: loading || rawKey !== searchKey ? t("search_results.sitters_searching") : t("search_results.sitters_found", { count: results.length })
									}), !loading && rawKey === searchKey && results.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11.5px] text-muted-foreground leading-snug mt-0.5",
										children: activeSort === "affinity" ? t("search_results.sitters_hint_affinity") : activeSort === "rating" ? t("search_results.sitters_hint_rating") : activeSort === "experience" ? t("search_results.sitters_hint_experience") : t("search_results.sitters_hint_closest")
									})]
								}),
								hasActiveFilters && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: resetFilters,
									className: "text-xs text-primary hover:underline whitespace-nowrap shrink-0",
									children: t("search_results.reset_short")
								}),
								(() => {
									const sortOptions = [
										...viewerOwner ? [{
											value: "affinity",
											label: t("search_results.sort_affinity")
										}] : [],
										...city ? [{
											value: "closest",
											label: t("search_results.sort_closest")
										}] : [],
										{
											value: "rating",
											label: t("search_results.sort_rating_sitters")
										},
										{
											value: "experience",
											label: t("search_results.sort_experience")
										}
									];
									const handleSort = (v) => {
										setSort(v);
										setSortUserOverride(true);
									};
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
										value: activeSort,
										onValueChange: (v) => handleSort(v),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
											className: "sm:hidden h-8 w-auto gap-1.5 rounded-full border-border bg-card px-3 text-xs shrink-0",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, {
											align: "start",
											children: sortOptions.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
												value: o.value,
												children: o.label
											}, o.value))
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "hidden sm:flex gap-1.5 shrink-0",
										children: sortOptions.map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => handleSort(opt.value),
											className: sort === opt.value ? sortPillActive : sortPillBase,
											children: opt.label
										}, opt.value))
									})] });
								})()
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center gap-1.5 shrink-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1 border border-border rounded-lg p-0.5",
								role: "group",
								"aria-label": "Mode d'affichage des résultats",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setViewMode("list"),
									"aria-label": t("search_results.view_grid"),
									"aria-pressed": viewMode === "list",
									className: `flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors ${viewMode === "list" ? "bg-primary/10 text-primary font-medium" : "text-muted-foreground hover:bg-muted"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutGrid, {
										className: "h-3.5 w-3.5",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "hidden sm:inline",
										children: "Grille"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setViewMode("map"),
									"aria-label": t("search_results.view_map"),
									"aria-pressed": viewMode === "map",
									className: `flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors ${viewMode === "map" ? "bg-primary/10 text-primary font-medium" : "text-muted-foreground hover:bg-muted"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Map$1, {
										className: "h-3.5 w-3.5",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "hidden sm:inline",
										children: "Carte"
									})]
								})]
							})
						})]
					})
				]
			}),
			lookPhone && !searchError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-h-[48px] items-center justify-between gap-3 px-5 pt-2",
				"aria-live": "polite",
				"data-testid": "sitters-look-count",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[17px] text-muted-foreground",
					children: loading || rawKey !== searchKey ? t("search_results.sitters_searching") : lookSittersCount(results.length, city, zoneMode === "radius" ? radius[0] : null)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setViewMode(viewMode === "map" ? "list" : "map"),
					className: "flex min-h-[44px] items-center text-[17px] font-semibold text-primary underline underline-offset-4",
					children: viewMode === "map" ? "Voir la liste" : "Voir la carte"
				})]
			}),
			viewMode === "list" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: lookPhone ? "px-5 pb-6 pt-2" : "p-6",
				children: searchError ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "alert",
					className: "max-w-2xl mx-auto my-8 rounded-2xl border border-destructive/40 bg-destructive/5 p-6 text-center space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {
							className: "h-10 w-10 mx-auto text-destructive",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-heading text-lg font-semibold text-foreground",
							children: "Une erreur est survenue lors de la recherche"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted-foreground",
							children: [searchError, " Vérifiez votre connexion, puis réessayez."]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "button",
							variant: "outline",
							onClick: () => {
								handleSearch();
							},
							className: "gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, {
								className: "h-4 w-4",
								"aria-hidden": "true"
							}), "Réessayer"]
						})
					]
				}) : loading || rawKey !== searchKey ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4",
					"aria-busy": "true",
					"aria-label": "Chargement des gardiens",
					children: Array.from({ length: 6 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-card rounded-xl overflow-hidden border border-border",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "aspect-square w-full rounded-none" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-4 w-2/3" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-3 w-1/2" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-3 w-3/4" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-8 w-full mt-2" })
							]
						})]
					}, i))
				}) : results.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "max-w-2xl mx-auto py-12 md:py-16 space-y-6 md:space-y-8",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-center space-y-4",
							children: [
								(() => {
									const Illu = ILLUSTRATIONS.walkingDog;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Illu, {});
								})(),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-heading text-xl md:text-2xl font-semibold",
									children: isLaunchMode ? "Soyez parmi les premiers propriétaires" : hasActiveFilters ? "Aucun gardien ne correspond à ces filtres" : city && zoneMode === "radius" ? `Aucun gardien à moins de ${radius[0]} km de ${city} pour l'instant` : zoneMode === "dept" && refDept ? `Aucun gardien dans ${deptLabel} pour l'instant` : effectivePresence === "come" && selectedCountry ? `Aucun gardien n'a encore déclaré cette destination (${scopeLabel})` : zoneMode === "country" && selectedCountry ? `Aucun gardien consultable dans ce pays (${scopeLabel}) pour l'instant` : "Aucun gardien dans cette zone pour l'instant"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground max-w-md mx-auto leading-relaxed",
									children: isLaunchMode ? "La communauté de gardiens se construit. Créez une alerte pour recevoir un e-mail dès qu'un gardien rejoint votre zone." : expansion ? "Vous pouvez élargir la zone ci-dessous, ou activer une alerte pour être prévenu dès qu'un gardien la rejoint." : "Activez une alerte pour être prévenu dès qu'un gardien rejoint votre zone."
								}),
								hasActiveFilters && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									size: "sm",
									onClick: resetFilters,
									className: "rounded-full mt-2",
									children: "Réinitialiser les filtres"
								})
							]
						}),
						!isLaunchMode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-card rounded-xl border border-border shadow-sm p-5 space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-semibold",
								children: "Suggestions pour relancer votre recherche"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [
									hasActiveFilters && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: resetFilters,
										className: "rounded-full px-3 py-1.5 text-xs border border-border bg-background hover:border-primary hover:bg-primary/5 transition-colors",
										children: "Supprimer les filtres actifs"
									}),
									animalTypes.length > 0 && !animalTypes.includes("Tous") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => setAnimalTypes([]),
										className: "rounded-full px-3 py-1.5 text-xs border border-border bg-background hover:border-primary hover:bg-primary/5 transition-colors",
										children: "Tous les animaux"
									}),
									zoneMode === "radius" && (() => {
										const next = ALLOWED_ALERT_RADII.find((r) => r > radius[0]);
										return next ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => setRadius([next]),
											className: "rounded-full px-3 py-1.5 text-xs border border-border bg-background hover:border-primary hover:bg-primary/5 transition-colors",
											children: t("search_results.expand_zone", { zone: `${next} km` })
										}) : null;
									})(),
									zoneMode === "radius" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => setZoneMode("dept"),
										className: "rounded-full px-3 py-1.5 text-xs border border-border bg-background hover:border-primary hover:bg-primary/5 transition-colors",
										children: "Rechercher dans le département"
									}),
									(zoneMode === "dept" || zoneMode === "region") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => setZoneMode("country"),
										className: "rounded-full px-3 py-1.5 text-xs border border-border bg-background hover:border-primary hover:bg-primary/5 transition-colors",
										children: scopeLabel === "France" ? "France entière" : scopeLabel
									}),
									minRating !== "all" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => setMinRating("all"),
										className: "rounded-full px-3 py-1.5 text-xs border border-border bg-background hover:border-primary hover:bg-primary/5 transition-colors",
										children: "Toutes les notes"
									}),
									minSits !== "all" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => setMinSits("all"),
										className: "rounded-full px-3 py-1.5 text-xs border border-border bg-background hover:border-primary hover:bg-primary/5 transition-colors",
										children: "Toutes les expériences"
									}),
									animalTypes.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => toggleAnimal("Chiens"),
										className: "rounded-full px-3 py-1.5 text-xs border border-border bg-background hover:border-primary hover:bg-primary/5 transition-colors",
										children: "Essayer Chiens"
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 md:grid-cols-2 gap-4",
							children: [
								expansion && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => {
										applyExpansion(expansion.target);
										trackEvent("search_empty_action", {
											source: "owner",
											metadata: {
												action: "expand_zone",
												from: zoneMode,
												to: expansion.target
											}
										});
									},
									className: "text-left p-4 rounded-xl border border-primary bg-primary/5 hover:bg-primary/10 transition-colors",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 mb-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-4 w-4 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-medium text-sm",
											children: t("search_results.expand_zone", { zone: expansion.label })
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: t("search_results.expand_zone_count", { count: expansion.count })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: ownerPublishHref(!user, "recherche_gardiens"),
									onClick: () => {
										try {
											trackEvent("owner_publish_bar_clicked", {
												source: "recherche_gardiens_empty",
												metadata: {
													radius_km: radius[0],
													zone_mode: zoneMode
												}
											});
										} catch {}
									},
									className: "text-left p-4 rounded-xl border border-border bg-card hover:border-primary transition-colors",
									"data-testid": "owner-empty-publish",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex items-center gap-2 mb-1",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-medium text-sm",
											children: "Publier ma garde"
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: "Votre annonce part par email aux gardiens proches de chez vous, dès sa publication."
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: handleShareInvite,
									className: "text-left p-4 rounded-xl border border-border bg-card hover:border-primary transition-colors",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 mb-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "h-4 w-4 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-medium text-sm",
											children: "Inviter une personne de confiance"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: "Vous connaissez quelqu'un de fiable près de chez vous ? Invitez-le à rejoindre Guardiens."
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => {
										trackEvent("search_empty_action", {
											source: "owner",
											metadata: {
												action: "create_sit",
												zone_mode: zoneMode
											}
										});
										navigate("/sits/create");
									},
									className: "text-left p-4 rounded-xl border border-border bg-card hover:border-primary transition-colors",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 mb-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "h-4 w-4 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-medium text-sm",
											children: "Publier une annonce de garde"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: "Les gardiens reçoivent une alerte dès qu'une garde s'ouvre dans leur zone."
									})]
								})
							]
						}),
						hasActiveFilters && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-center pt-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: resetFilters,
								className: "text-xs text-primary hover:underline",
								children: "Réinitialiser les filtres avancés"
							})
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					city && zoneMode === "radius" && results.length > 0 && results.length < 8 && (() => {
						const next = ALLOWED_ALERT_RADII.find((r) => r > radius[0]);
						return next ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-5 rounded-[20px] border border-terra-border bg-terra-soft px-5 py-4 md:px-6 md:py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3",
							"data-testid": "owner-widen-radius",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-heading text-[16px] font-semibold text-foreground min-w-0",
								children: [
									"Voir aussi les gardiens à moins de ",
									next,
									" km de ",
									city,
									"."
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setRadius([next]),
								className: "shrink-0 inline-flex items-center justify-center min-h-11 rounded-full border border-primary px-5 text-[13px] font-semibold text-primary hover:bg-primary/5",
								children: t("search_results.expand_zone", { zone: `${next} km` })
							})]
						}) : null;
					})(),
					results.length > 0 && city && zoneMode === "radius" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-5 rounded-[20px] border border-primary/20 bg-primary/[0.04] px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3",
						"data-testid": "owner-publish-bar",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [!lookPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-heading text-[16px] font-semibold text-foreground",
								children: [
									results.length,
									" gardien",
									results.length > 1 ? "s" : "",
									" à proximité de ",
									city,
									", à moins de ",
									radius[0],
									" km."
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: lookPhone ? "text-[16px] leading-snug text-foreground" : "text-[13px] text-muted-foreground mt-1 leading-snug",
								children: myOpenSit ? `Votre garde${formatSitPeriod(myOpenSit.start_date, myOpenSit.end_date) ? ` du ${formatSitPeriod(myOpenSit.start_date, myOpenSit.end_date)}` : ""} est en ligne. Invitez les gardiens qui vous plaisent.` : "Votre annonce part par email aux gardiens proches de chez vous."
							})]
						}), !myOpenSit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: ownerPublishHref(!user, "recherche_gardiens"),
							onClick: () => {
								try {
									trackEvent("owner_publish_bar_clicked", {
										source: "recherche_gardiens",
										metadata: {
											count: results.length,
											radius_km: radius[0]
										}
									});
								} catch {}
							},
							className: "shrink-0 inline-flex items-center justify-center min-h-11 rounded-full bg-primary px-5 text-[14px] font-semibold text-primary-foreground hover:bg-primary/90",
							children: "Publier ma garde"
						})]
					}),
					results.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerAffinityBanner, { className: "mb-4" }),
					lookPhone ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-col",
						"data-testid": "sitters-look-list",
						children: results.slice(0, visibleCount).map((s, i, arr) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitterLookRow, {
							sitter: s,
							photo: cardPhotos(s)[0] ?? null,
							city,
							gradeLevel: shownGrades[s.user_id]?.level ?? null,
							affinity: s._affinity || null,
							last: i === arr.length - 1
						}, s.id))
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-5 pb-24",
						children: (() => {
							const nameCounts = {};
							results.forEach((s) => {
								const fn = (publicFirstName(s.profile?.first_name) || "Gardien").toLowerCase();
								nameCounts[fn] = (nameCounts[fn] || 0) + 1;
							});
							return results.slice(0, visibleCount).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitterResultCard, {
								sitter: s,
								photos: cardPhotos(s),
								affinity: s._affinity || null,
								hasOwnerProfile: !!viewerOwner,
								duplicateName: nameCounts[(publicFirstName(s.profile?.first_name) || "Gardien").toLowerCase()] > 1,
								city,
								canInvite: !!myOpenSit,
								gradeLevel: shownGrades[s.user_id]?.level ?? null
							}, s.id));
						})()
					}),
					results.length > visibleCount && lookPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setVisibleCount((n) => n + 10),
						"data-testid": "sitters-look-more",
						className: "mt-3 mb-24 flex min-h-[52px] w-full items-center justify-center rounded-xl border border-dashed border-[#CFC4B3] text-[17px] font-semibold text-foreground",
						children: [
							"Voir les ",
							Math.min(10, results.length - visibleCount),
							" suivants"
						]
					}),
					results.length > visibleCount && !lookPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 flex flex-col items-center gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: () => setVisibleCount((n) => n + 48),
							children: "Afficher plus de gardiens"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [
								visibleCount,
								" affichés sur ",
								results.length
							]
						})]
					})
				] })
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col md:flex-row h-[calc(100dvh-180px)] md:h-[calc(100dvh-220px)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "order-2 md:order-1 w-full md:w-1/2 flex-1 min-h-0 overflow-y-auto border-r border-border p-4 space-y-3",
					children: results.map((s) => {
						const profile = s.profile;
						const firstName = publicFirstName(profile?.first_name) || "Gardien";
						const nSits = profile?.completed_sits_count || 0;
						const metaBits = [s._dist === 0 ? "Dans votre ville" : s._dist != null && s._dist !== Infinity ? `${s._dist} km` : null, ratingSummary(s.avgRating, s.reviewCount || 0, nSits)].filter(Boolean);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							role: "link",
							tabIndex: 0,
							"aria-label": `Voir le profil de ${firstName}`,
							className: "flex gap-3 p-3 rounded-xl border border-border bg-card hover:shadow-sm hover:border-primary/40 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
							onClick: () => navigate(`/gardiens/${s.user_id}`),
							onKeyDown: (e) => {
								if (e.key === "Enter" || e.key === " ") {
									e.preventDefault();
									navigate(`/gardiens/${s.user_id}`);
								}
							},
							children: [
								profile?.avatar_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: avatarImageUrl(profile.avatar_url, 112),
									alt: firstName,
									className: "h-14 w-14 rounded-xl object-cover shrink-0"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-14 w-14 rounded-xl bg-primary/10 flex items-center justify-center shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-lg text-primary font-bold",
										children: firstName.charAt(0)
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1 min-w-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-heading text-[16px] font-semibold truncate text-foreground",
											children: firstName
										}),
										metaBits.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[12.5px] text-muted-foreground truncate",
											children: metaBits.join(" · ")
										}),
										(() => {
											const line = sitterCardLine(s, { omitSitsAndReviews: true });
											return line ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[13px] leading-snug text-muted-foreground line-clamp-2",
												children: line
											}) : null;
										})(),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5 flex-wrap mt-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PresenceBadge, { lastSeenAt: profile?.last_seen_at }), responsivenessLabel(s._responsivenessTier) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[11px] text-muted-foreground",
												children: responsivenessLabel(s._responsivenessTier)
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": true,
									className: "shrink-0 self-center inline-flex items-center rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground shadow-sm",
									children: "Voir le profil"
								})
							]
						}, s.id);
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "order-1 md:order-2 w-full md:w-1/2 h-[45vh] md:h-auto relative bg-muted/30",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
						fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "absolute inset-0 flex items-center justify-center text-sm text-muted-foreground",
							children: "Chargement de la carte…"
						}),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchOwnerMapView, {
							sitters: mapPins,
							viewport: mapViewport,
							onContact: handleContact,
							contactingId
						})
					})
				})]
			})
		]
	})] });
};
//#endregion
export { LOOK_SITTERS_PAGE, SearchOwner as default, lookSittersCount, lookSittersTitle };
