import { i as __toESM } from "../_runtime.mjs";
import { t as performance_default } from "../_libs/unenv.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as useLocation$1, c as useSearchParams, o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { r as isLookOn } from "./lookPreview-BVTqDLEb.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { o as useTranslation } from "./react-DN1aXhBb.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { a as fetchMySitterProfile, i as fetchMyProfile, m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as lazyWithRetry } from "./lazyWithRetry-B5uZHtWX.mjs";
import { t as BellRing } from "../_libs/lucide-react12.mjs";
import { t as Bell } from "../_libs/lucide-react13.mjs";
import { t as Calendar } from "../_libs/lucide-react25.mjs";
import { t as Cat } from "../_libs/lucide-react28.mjs";
import { t as CircleAlert } from "../_libs/lucide-react36.mjs";
import { n as Crosshair, t as SlidersHorizontal } from "../_libs/lucide-react52.mjs";
import { t as Earth } from "../_libs/lucide-react59.mjs";
import { t as GraduationCap } from "../_libs/lucide-react73.mjs";
import { t as Handshake } from "../_libs/lucide-react78.mjs";
import { t as House } from "../_libs/lucide-react84.mjs";
import { t as LayoutGrid } from "../_libs/lucide-react96.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as MapPin } from "../_libs/lucide-react106.mjs";
import { t as Map$1 } from "../_libs/lucide-react107.mjs";
import { t as PawPrint } from "../_libs/lucide-react120.mjs";
import { t as RefreshCw } from "../_libs/lucide-react126.mjs";
import { t as Search } from "../_libs/lucide-react133.mjs";
import { t as Sparkles } from "../_libs/lucide-react143.mjs";
import { t as Sprout } from "../_libs/lucide-react144.mjs";
import { t as Wrench } from "../_libs/lucide-react166.mjs";
import { t as X } from "../_libs/lucide-react167.mjs";
import { t as addDays } from "../_libs/date-fns2.mjs";
import { t as addMonths } from "../_libs/date-fns3.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { t as differenceInHours } from "../_libs/date-fns18.mjs";
import { t as endOfMonth } from "../_libs/date-fns21.mjs";
import { t as startOfMonth } from "../_libs/date-fns23.mjs";
import { t as Skeleton } from "./skeleton-DiZLvPFt.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { r as getDeptCode, t as DEPT_NAMES } from "./departments-DVbRxmXx.mjs";
import { i as SheetDescription, o as SheetTitle, r as SheetContent, s as SheetTrigger, t as Sheet } from "./sheet-DGgMQ8EH.mjs";
import { t as Checkbox } from "./checkbox-DLkrQXTn.mjs";
import { a as petSpeciesCountLabel } from "./petLabels-DCdS3d38.mjs";
import { t as normalize } from "./normalize-CXBXcD-i.mjs";
import { t as Switch } from "./switch-JMM3RlDN.mjs";
import { r as storageImageUrl, t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
import { r as daysBetween, t as calendarDate } from "./calendarDate-DnA-j8WG.mjs";
import { t as useIsMobile } from "./use-mobile-BHjt32rF.mjs";
import { t as Slider } from "./slider-D4k-d2bf.mjs";
import { n as PopoverContent, r as PopoverTrigger, t as Popover } from "./popover-Bj1dH3EN.mjs";
import { n as departementNameFromCode, r as formatCityDepartement, t as OVERSEAS_NAMES } from "./homeListingPlace-Bnl3GsTD.mjs";
import { n as useToast } from "./use-toast-KrvZ-dr_.mjs";
import { a as perfViewElapsed, n as markMilestone, o as setViewExtra, s as skipMilestones } from "./perfMarks-BphGZgYC.mjs";
import { t as useAlmaFrequency } from "./useAlmaFrequency-B7Avl2h-.mjs";
import { c as usePublicGrades } from "./useKeysGrades-Bz7u7-47.mjs";
import { t as useSubscriptionAccess } from "./useSubscriptionAccess-D-ZuhXI-.mjs";
import { n as publicFirstName } from "./displayName-Cn8PBXP8.mjs";
import { t as AffinityMissingCTA } from "./AffinityMissingCTA-DN3ZJjp5.mjs";
import { t as AffinityBadge } from "./AffinityBadge-Uvha1dsU.mjs";
import { t as useAffinityWithShadow } from "./useAffinityWithShadow-BPf54xfY.mjs";
import { t as AlmaBubble } from "./AlmaBubble-CoBQSNt3.mjs";
import { c as visitorSectorSignupUrl, i as ownerPublishHref, n as VISITOR_OWNER_PUBLISH_SIGNUP_URL, o as shouldResumeVisitorAlert, r as canExpandToRegion, s as visitorSearchRedirect, t as VISITOR_ALERT_PARAM } from "./almaVisitorSearch-CKx91u0X.mjs";
import { a as getRegionName, i as getRegionCode, n as REGION_NAMES, r as getDeptsInRegion, t as DEPT_TO_REGION } from "./regions-BuYAf9np.mjs";
import { r as haversineDistance, t as geocodeCity } from "./geocode--nw7k58q.mjs";
import { g as projetNatureLabel, h as projetMetaLine } from "./projets-DqC7OmqL.mjs";
import { t as pickPlaceCover } from "./coverPriority-Db9UEXY-.mjs";
import { i as sitEnvKeys, o as toEnvKeys, t as ENVIRONMENTS } from "./environments-DF4QaIEu.mjs";
import { i as GradeShort } from "./GradeInfo-DGQjpF2S.mjs";
import { n as sitCommune, r as sitLocationLabel } from "./sitLocation-BDwEzkWq.mjs";
import { i as auditInterleave, n as DEMO_MISSIONS, o as interleaveDemos, r as DEMO_SITS, t as DEMO_MEMBERS } from "./demoListings-DDF0p7Zx.mjs";
import { n as ILLUSTRATIONS } from "./EmptyState-DUzx50N3.mjs";
import { t as FavoriteButton } from "./FavoriteButton-BgfVcpeD.mjs";
import { n as PUBLIC_OPEN_SITS, r as VISITOR_OPEN_SIT_COLUMNS, s as visitorPeriodFromDates } from "./publicOpenSits-BpSNlKH4.mjs";
import { d as isWithinRadius, f as parisTodayIso, g as sitGeocodeKeyString, h as sitGeocodeKey, i as fetchInChunks, l as isOpenSit, m as resolveSitPlace, n as communeDeptFromCoords, o as isEndedSit, p as pointUsable, r as fetchAllPages, s as isFrancePlace, t as checkGeocodedPoint, u as isPastSit } from "./sitSearchRules-BzOMCrBJ.mjs";
import { c as fetchIntlOpenSits, d as intlCountryCounts, n as DEST_WORLD, o as carryOverParams } from "./intlSitSearch-OBXWC3p_.mjs";
import { n as isStartedOpenSit } from "./sitStarted-RXJsl3HM.mjs";
import { t as DestinationCountrySelect } from "./DestinationCountrySelect-aGdyaAg2.mjs";
import { n as ToastAction } from "./toast-B4BeOXcl.mjs";
import { t as InviteToMySitButton } from "./InviteToMySitButton-CdFPZkRi.mjs";
import { i as isRadiusDeclared } from "./search-radius-DHZ6kSIs.mjs";
import { a as searchAlertRadius, i as proposedAlertRadius, s as snapToAllowedRadius, t as ALLOWED_ALERT_RADII } from "./alertRadius-BHzrjwnf.mjs";
import { t as sanitizeBioForCard } from "./bio-text-DRVmcJDu.mjs";
import { a as itemListPlace, l as takeListingsPrefetch, o as itemListSpecies, r as isNewlyPublished, s as publishedAgoLabel, t as endBootListings } from "./itemListFacts-C5qIaVlg.mjs";
import { c as settleComplements, l as sitHasPhotos, s as reportComplementFailures } from "./complementReads-Dp4o-9Uq.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SearchSitter-CWNa0vzK.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function sitSlugOrId(sit) {
	if (!sit) return "";
	return sit.slug && sit.slug.trim().length > 0 ? sit.slug : sit.id;
}
function sitPath(sit) {
	const seg = sitSlugOrId(sit);
	return seg ? `/annonces/${seg}` : "/annonces";
}
/**
* Table de correspondance code de département vers nom lisible, DOM-TOM et
* collectivités d'outre-mer inclus (« Polynésie française », jamais
* « Outre-mer »).
*
* Lot perf 2 (14/10/2026) : table locale, aucune lecture. La lecture de la
* table departements partait à l'affichage de la première carte de
* /annonces et occupait le réseau au moment des photos.
*/
var NAMES = new Map([...Object.entries(DEPT_NAMES), ...Object.entries(OVERSEAS_NAMES)]);
var useDepartementNames = () => NAMES;
var SearchListingCard = ({ item, listIndex, tab, radius = Number.POSITIVE_INFINITY, hasAccess, testDemoMode, formatDate, viewerSitterProfile, ownerGradeLevel = null }) => {
	const departementNames = useDepartementNames();
	const isSitPlace = "locationDept" in item;
	const deptName = departementNameFromCode(isSitPlace ? item.locationDept : item.owner?.departement_code || item.departement_code, departementNames);
	const commune = isSitPlace ? (item.locationCity ?? "").trim() || null : sitCommune({
		sitCity: item.city,
		ownerCity: item.owner?.city
	});
	const locationLabel = commune ? formatCityDepartement(commune, deptName) : isSitPlace ? deptName ? `Lieu à préciser, ${deptName}` : "Lieu à préciser" : sitLocationLabel({
		postalCode: item.owner?.postal_code,
		departementName: deptName
	});
	const missionPhotos = Array.isArray(item.photos) ? item.photos.filter(Boolean) : [];
	const photos = item.property?.photos || missionPhotos;
	const coverPhoto = item.cover_photo_url || item.property?.cover_photo_url || photos[0] || item.ownerGalleryFirstPhoto || null;
	const petGroups = {};
	(item.pets || []).forEach((p) => {
		if (!petGroups[p.species]) petGroups[p.species] = [];
		petGroups[p.species].push(p.name);
	});
	const isMission = tab === "missions";
	const isProjet = item.category === "projet";
	const isDemo = !!item.is_demo;
	const isAssigned = !isMission && !!item.isAssigned;
	const isCompleted = !isMission && !!item.isCompleted;
	const isPast = !isMission && !!item.isPast;
	const isDateElapsed = (() => {
		const raw = item.end_date;
		if (!raw) return false;
		const end = new Date(raw);
		if (isNaN(end.getTime())) return false;
		const today = /* @__PURE__ */ new Date();
		today.setHours(0, 0, 0, 0);
		end.setHours(0, 0, 0, 0);
		return end.getTime() < today.getTime();
	})();
	const isInactive = isAssigned || isCompleted || isPast;
	const isStarted = !isMission && !isDemo && !isInactive && isStartedOpenSit(item);
	const isOutOfZone = !isMission && !isDemo && typeof item.distance === "number" && typeof radius === "number" && item.distance > radius;
	const speciesText = Object.entries(petGroups).map(([species, names]) => petSpeciesCountLabel(species, names.length)).filter(Boolean).join(", ");
	const publishedAgo = publishedAgoLabel(item.published_at);
	const isNewSit = isNewlyPublished(item.published_at);
	const distanceText = typeof item.distance === "number" ? `${item.distance < 1 ? "< 1" : Math.round(item.distance).toLocaleString("fr-FR").replace(/\s/g, " ")} km` : null;
	const lookPhone = useIsMobile() && isLookOn();
	const { full: affinity, displayed: affinityDisplayed } = useAffinityWithShadow(item.ownerMatch ? {
		...item.ownerMatch,
		pets: item.pets || []
	} : null, viewerSitterProfile ?? null, {
		context: "search_listing",
		targetId: item.id,
		enabled: !isMission && !isDemo && !isInactive
	});
	const location = useLocation$1();
	const isPublicContext = location.pathname.startsWith("/annonces") || location.pathname.startsWith("/petites-missions") || location.pathname.startsWith("/search");
	const { isAuthenticated, user } = useAuth();
	const isOwnerOfSit = !!user && !!item.user_id && item.user_id === user.id;
	const isAcceptedSitterOfSit = item.viewerApplicationStatus === "accepted" || item.isAcceptedSitter === true;
	const linkTo = isMission ? `/petites-missions/${item.id}` : isDemo ? `/annonces/demo/${item.slug || item.id}` : isAuthenticated && (isOwnerOfSit || isAcceptedSitterOfSit) ? `/sits/${item.id}` : sitPath(item);
	const isClickable = isDemo || hasAccess || isPublicContext || isAuthenticated;
	const endYear = typeof item.end_date === "string" ? item.end_date.slice(0, 4) : null;
	const yearSuffix = endYear && /^\d{4}$/.test(endYear) && endYear !== parisTodayIso().slice(0, 4) ? ` ${endYear}` : "";
	const dateLabel = !isMission && item.start_date ? isAuthenticated ? `${formatDate(item.start_date)} → ${formatDate(item.end_date)}${yearSuffix}` : visitorPeriodFromDates(item.start_date, item.end_date) : null;
	const photoAlt = isMission ? "" : `Photo de la garde${commune ? ` à ${commune}` : ""}${item.title?.trim() ? ` : ${item.title.trim()}` : ""}`;
	const missionCategoryLabel = {
		garden: "Jardin",
		animals: "Animaux",
		skills: "Compétences",
		house: "Maison",
		errand: "Courses",
		tech: "Technique",
		company: "Compagnie",
		home: "Maison",
		other: "Autre"
	};
	if (isProjet) {
		const projetLink = `/projets/${item.slug || item.id}`;
		const projetMeta = projetMetaLine(item.date_needed, item.end_date, item.duration_estimate, item.mois_accueil);
		const natureLabel = projetNatureLabel(item.nature_projet);
		const projetCard = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			className: `group relative flex h-full flex-col ${isClickable ? "cursor-pointer" : ""}`,
			"data-testid": "search-card-projet",
			"data-list-index": typeof listIndex === "number" ? listIndex + 1 : void 0,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted border border-black/[0.06] shadow-[0_1px_3px_rgba(11,31,26,0.05),0_4px_16px_-4px_rgba(11,31,26,0.06)] transition-all duration-500 ease-out ${isClickable ? "group-hover:shadow-[0_4px_12px_rgba(11,31,26,0.08),0_16px_40px_-8px_rgba(11,31,26,0.10)]" : ""}`,
				children: [coverPhoto ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: storageImageUrl(coverPhoto, {
						width: 880,
						height: 660
					}),
					alt: "",
					className: `w-full h-full object-cover transition-transform duration-[900ms] ease-out ${isClickable ? "group-hover:scale-[1.03]" : ""}`,
					loading: "lazy"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute inset-0 flex items-center justify-center text-muted-foreground/40",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PawPrint, { className: "h-10 w-10" })
				}), natureLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute top-3 left-3 bg-background/85 backdrop-blur-sm text-foreground border border-black/[0.06] text-[10px] font-semibold uppercase tracking-[0.16em] px-2 py-0.5 rounded-full shadow-sm",
					"data-testid": "projet-nature-badge",
					children: natureLabel
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 px-0.5 flex flex-col flex-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] uppercase tracking-[0.16em] font-medium truncate text-primary/70",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate",
							children: locationLabel
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-1.5 flex items-start justify-between gap-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-sans text-[15px] sm:text-[16px] font-medium leading-snug text-foreground line-clamp-2",
							children: item.title || "Sans titre"
						})
					}),
					projetMeta && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-muted-foreground",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: projetMeta })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mt-auto" })
				]
			})]
		});
		return isClickable ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: projetLink,
			"aria-label": `Voir le projet : ${item.title || "Sans titre"}`,
			children: projetCard
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: projetCard });
	}
	if (isMission) {
		const categoryGradient = {
			garden: "from-[hsl(95_35%_88%)] to-[hsl(95_30%_78%)]",
			animals: "from-[hsl(28_55%_88%)] to-[hsl(28_50%_78%)]",
			skills: "from-[hsl(210_45%_90%)] to-[hsl(210_40%_80%)]",
			house: "from-[hsl(35_45%_90%)] to-[hsl(35_40%_80%)]",
			home: "from-[hsl(35_45%_90%)] to-[hsl(35_40%_80%)]",
			errand: "from-[hsl(265_35%_90%)] to-[hsl(265_30%_82%)]",
			tech: "from-[hsl(200_35%_90%)] to-[hsl(200_30%_80%)]",
			company: "from-[hsl(340_40%_92%)] to-[hsl(340_35%_84%)]",
			other: "from-muted to-muted"
		};
		const catLabel = missionCategoryLabel[item.category] || "Entraide";
		const missionCard = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			className: `group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:border-primary/40 hover:shadow-lg ${isClickable ? "cursor-pointer" : ""} ${testDemoMode ? isDemo ? "card-test-demo" : "card-test-real" : ""}`,
			"data-testid": isDemo ? "search-card-demo" : "search-card-real",
			"data-demo": isDemo ? "true" : "false",
			"data-list-index": typeof listIndex === "number" ? listIndex + 1 : void 0,
			children: [
				testDemoMode && typeof listIndex === "number" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: `absolute z-20 top-2 left-2 text-[10px] font-mono font-bold px-2 py-0.5 rounded-full shadow ${isDemo ? "bg-amber-500 text-amber-50" : "bg-sky-500 text-sky-50"}`,
					"data-testid": "search-card-position",
					children: [
						"#",
						listIndex + 1,
						" ",
						isDemo ? "DEMO" : "REAL"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative aspect-square w-full overflow-hidden bg-muted",
					children: [coverPhoto ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: storageImageUrl(coverPhoto, {
							width: 512,
							height: 512
						}),
						alt: "",
						className: `h-full w-full object-cover transition-transform duration-500 ${isClickable ? "group-hover:scale-105" : ""}`,
						loading: "lazy"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `flex h-full w-full items-center justify-center bg-gradient-to-br ${categoryGradient[item.category] || categoryGradient.other}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-heading text-xs font-semibold uppercase tracking-[0.16em] text-foreground/55",
							children: catLabel
						})
					}), isDemo && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute top-1.5 left-1.5 rounded-full bg-warning px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-[0.14em] text-warning-foreground shadow-sm",
						children: "Ex."
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-1 flex-col p-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mb-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-primary",
							children: catLabel
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-heading text-[13px] font-semibold leading-snug text-foreground line-clamp-2",
							children: item.title || "Sans titre"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-1.5 flex flex-wrap items-center gap-x-1.5 text-[11px] text-muted-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate",
								children: commune || locationLabel
							}), item.distance != null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"· ",
								item.distance < 1 ? "<1" : Math.round(item.distance),
								" km"
							] })]
						}),
						item.exchange_offer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-1.5 rounded-md bg-muted/70 px-2 py-1 text-[11px] leading-snug text-foreground line-clamp-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold text-foreground",
								children: "Échange : "
							}), item.exchange_offer]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-auto flex items-center justify-end pt-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] font-semibold text-primary transition-transform group-hover:translate-x-0.5",
								children: "Voir →"
							})
						})
					]
				})
			]
		});
		return isClickable ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: linkTo,
			className: "block h-full",
			children: missionCard
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: missionCard });
	}
	if (lookPhone) {
		const row = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			className: `flex min-h-[112px] items-center gap-3 border-b border-border py-3 ${isInactive ? "opacity-70" : ""}`,
			"aria-disabled": isInactive || void 0,
			"data-testid": isDemo ? "search-card-demo" : "search-card-real",
			"data-look-row": "sit",
			"data-list-index": typeof listIndex === "number" ? listIndex + 1 : void 0,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "relative h-[84px] w-[104px] shrink-0 overflow-hidden rounded-xl bg-muted",
					children: [coverPhoto ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: storageImageUrl(coverPhoto, {
							width: 208,
							height: 168
						}),
						alt: photoAlt,
						width: 104,
						height: 84,
						className: "h-full w-full object-cover",
						loading: listIndex === 0 ? "eager" : "lazy",
						onLoad: listIndex === 0 && !isDemo ? () => markMilestone("FIRST_CARD_PHOTO") : void 0
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute inset-0 flex items-center justify-center text-muted-foreground/40",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PawPrint, { className: "h-8 w-8" })
					}), isDemo && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute left-1 top-1 rounded-full bg-warning/95 px-1.5 text-[10px] font-semibold uppercase text-warning-foreground",
						"data-testid": "demo-example-badge",
						children: "Exemple"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex min-w-0 flex-1 flex-col gap-0.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "truncate text-[15px] font-semibold text-foreground",
							"data-testid": "card-distance-line",
							children: [distanceText ? `${distanceText} · ` : "", locationLabel || "France"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "m-0 font-sans line-clamp-2 text-[17px] font-medium leading-snug text-foreground",
							children: item.title || "Sans titre"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[15px] text-muted-foreground",
							children: [speciesText, dateLabel].filter(Boolean).join(" · ")
						}),
						!isInactive && !isDemo && (affinity || isNewSit) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "mt-1 flex flex-wrap items-center gap-1.5",
							children: [isNewSit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground",
								"data-testid": "new-sit-badge",
								children: "Nouvelle"
							}), affinity && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AffinityBadge, {
								result: affinity,
								size: "sm",
								variant: "numeric",
								trackingContext: "search_listing",
								trackingId: item.id
							})]
						}),
						isInactive && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[14px] italic text-muted-foreground",
							children: isDateElapsed ? "Annonce passée" : "Gardiennage attribué"
						})
					]
				}),
				!isDemo && !isInactive && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "shrink-0",
					onClick: (e) => e.preventDefault(),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FavoriteButton, {
						targetType: "sit",
						targetId: item.id,
						size: "sm"
					})
				})
			]
		});
		return isClickable ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: linkTo,
			state: { from: "search" },
			className: "block text-foreground no-underline",
			children: row
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: row });
	}
	const cardContent = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: `group relative flex h-full flex-col ${isClickable ? "cursor-pointer" : ""} ${isInactive ? "opacity-70" : ""} ${testDemoMode ? isDemo ? "card-test-demo" : "card-test-real" : ""}`,
		"aria-disabled": isInactive || void 0,
		"data-testid": isDemo ? "search-card-demo" : "search-card-real",
		"data-demo": isDemo ? "true" : "false",
		"data-out-of-zone": isOutOfZone ? "true" : void 0,
		"data-list-index": typeof listIndex === "number" ? listIndex + 1 : void 0,
		children: [
			testDemoMode && typeof listIndex === "number" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: `absolute z-20 top-2 left-2 text-[10px] font-mono font-bold px-2 py-0.5 rounded-full shadow ${isDemo ? "bg-amber-500 text-amber-50" : "bg-sky-500 text-sky-50"}`,
				"data-testid": "search-card-position",
				children: [
					"#",
					listIndex + 1,
					" ",
					isDemo ? "DEMO" : "REAL"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted border border-black/[0.06] shadow-[0_1px_3px_rgba(11,31,26,0.05),0_4px_16px_-4px_rgba(11,31,26,0.06)] transition-all duration-500 ease-out ${isClickable ? "group-hover:shadow-[0_4px_12px_rgba(11,31,26,0.08),0_16px_40px_-8px_rgba(11,31,26,0.10)]" : ""}`,
				children: [
					coverPhoto ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: storageImageUrl(coverPhoto, {
							width: 880,
							height: 660
						}),
						alt: photoAlt,
						className: `w-full h-full object-cover transition-transform duration-[900ms] ease-out ${isClickable ? "group-hover:scale-[1.03]" : ""}`,
						loading: listIndex === 0 ? "eager" : "lazy",
						fetchpriority: listIndex === 0 ? "high" : "auto",
						onLoad: listIndex === 0 && !isDemo ? () => markMilestone("FIRST_CARD_PHOTO") : void 0
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute inset-0 flex items-center justify-center text-muted-foreground/40",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PawPrint, { className: "h-10 w-10" })
					}),
					!isDemo && !isInactive && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute top-1.5 right-1.5",
						onClick: (e) => e.preventDefault(),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FavoriteButton, {
							targetType: "sit",
							targetId: item.id,
							size: "sm",
							className: "min-h-11 min-w-11 flex items-center justify-center"
						})
					}),
					!isDemo && !isInactive && isNewSit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute top-3 left-3 bg-primary text-primary-foreground text-[11px] font-semibold px-2.5 py-1 rounded-full shadow-sm",
						"data-testid": "new-sit-badge",
						children: "Nouvelle"
					}),
					isDemo && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute top-3 left-3 bg-warning/95 text-warning-foreground text-[10px] font-semibold uppercase tracking-[0.16em] px-2 py-0.5 rounded-full shadow-sm",
						"data-testid": "demo-example-badge",
						children: "Exemple"
					}),
					(isAssigned || isCompleted || isPast) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute inset-0 bg-white/45 backdrop-blur-[1px] flex items-center justify-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "bg-white/95 text-foreground text-[10px] font-semibold uppercase tracking-[0.2em] px-4 py-1.5 rounded-full border border-black/[0.06] shadow-sm",
							children: isDateElapsed ? "Annonce passée" : "Gardiennage attribué"
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 px-0.5 flex flex-col flex-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[14px] sm:text-[15px] font-semibold text-foreground truncate",
						"data-testid": "card-distance-line",
						children: [distanceText && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [distanceText, " · "] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate",
							children: locationLabel || "France"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-1.5 flex items-start justify-between gap-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-sans text-[15px] sm:text-[16px] font-medium leading-snug text-foreground line-clamp-2",
							children: item.title || "Sans titre"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-muted-foreground",
						children: [speciesText && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: speciesText }), dateLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [speciesText && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": true,
							className: "opacity-40",
							children: "·"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: dateLabel })] })]
					}),
					publishedAgo && !isDemo && !isInactive && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-[12px] text-muted-foreground",
						"data-testid": "card-published-ago",
						children: publishedAgo
					}),
					!isInactive && !isDemo && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 flex flex-wrap items-center gap-1.5",
						children: [
							ownerGradeLevel ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GradeShort, {
								level: ownerGradeLevel,
								className: "mr-1"
							}) : null,
							item.owner?.identity_verified && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/[0.06] text-primary text-[11px] font-semibold px-2 py-0.5",
								children: "Vérifié"
							}),
							affinity && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AffinityBadge, {
								result: affinity,
								size: "sm",
								variant: "numeric",
								trackingContext: "search_listing",
								trackingId: item.id,
								className: "relative after:absolute after:-inset-x-1 after:-inset-y-3 after:content-['']"
							}),
							isOutOfZone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "ml-auto inline-flex items-center rounded-full bg-primary/95 text-primary-foreground text-[10px] font-semibold px-2 py-0.5",
								children: [Math.round(item.distance), " km"]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-auto",
						children: [
							isStarted && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-[11px] font-medium text-primary",
								"data-testid": "started-sit-notice",
								children: "Garde déjà commencée, arrivée possible en cours de séjour"
							}),
							isAssigned && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-[11px] text-muted-foreground italic",
								children: "Cette garde a déjà trouvé son gardien."
							}),
							isCompleted && isDateElapsed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-[11px] text-muted-foreground italic",
								children: "Garde déjà réalisée, aperçu de l'activité."
							}),
							isPast && !isCompleted && isDateElapsed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-[11px] text-muted-foreground italic",
								children: "Annonce passée, consultable à titre d'historique."
							}),
							isDemo && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-[11px] text-warning-foreground/80 italic",
								children: "Exemple, cliquez pour découvrir"
							})
						]
					})
				]
			})
		]
	});
	if (isClickable) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: linkTo,
		state: { from: "search" },
		children: cardContent
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: cardContent });
};
/**
* Tokenise les `custom_skills` (savoir-faire libres) saisis par les membres.
*
* En base, un même entry peut contenir :
*  - un mot-clé pur : "Couture"
*  - une liste séparée : "Couture, Bricolage / Yoga; Informatique"
*  - une phrase entière : "Je peux promener un chien et arroser les plantes."
*
* Pour générer des pastilles utiles, on découpe sur les séparateurs courants
* (virgule, point-virgule, slash, pipe, puce, tiret entouré d'espaces, retour
* ligne, « et »/« & ») puis on garde uniquement les tokens courts et propres.
*
* Règles de validité d'une pastille :
*  - 2 à 22 caractères après trim
*  - pas de ponctuation de phrase (. ! ?), restes de phrase = bruit
*  - dédupliqué insensible à la casse
*  - capitalisation cosmétique (1ʳᵉ lettre en majuscule)
*/
var SEPARATORS = /\s*(?:,|;|\/|\||·|•|\n|\r|\bet\b|&|-|-| - )\s*/gi;
var STOP_PREFIXES = [
	"je peux ",
	"je sais ",
	"je propose ",
	"je fais ",
	"je suis ",
	"je m'occupe ",
	"je m occupe "
];
var stripStopPrefix = (s) => {
	const lower = s.toLowerCase();
	for (const p of STOP_PREFIXES) if (lower.startsWith(p)) return s.slice(p.length);
	return s;
};
var cleanToken = (raw) => {
	return raw.trim().replace(/^[---•·*\s]+/, "").replace(/[.!?…]+$/, "").trim();
};
var capitalize = (s) => s.length === 0 ? s : s.charAt(0).toUpperCase() + s.slice(1);
var isValid = (s, minLen, maxLen) => {
	if (s.length < minLen || s.length > maxLen) return false;
	if (/[.!?]/.test(s)) return false;
	return true;
};
/**
* Clé canonique pour comparer deux pastilles « savoir-faire » :
*  - trim
*  - collapse espaces internes
*  - bascule en minuscules
*  - retrait des diacritiques (é→e, ç→c, etc.)
*
* Permet de dédupliquer « Couture », « couture », « COUTURE  »,
* « Cuisiné » vs « cuisine », etc.
*/
var normalizeSkillKey = (s) => {
	if (!s) return "";
	return s.trim().replace(/\s+/g, " ").toLocaleLowerCase("fr").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
};
/**
* @param raw Liste brute (peut contenir des phrases entières).
* @param options Bornes de longueur configurables.
* @returns Liste de pastilles courtes, dédupliquées, capitalisées.
*/
var tokenizeSkillPhrases = (raw, options = {}) => {
	if (!raw || raw.length === 0) return [];
	const minLen = options.minLen ?? 2;
	const maxLen = options.maxLen ?? 22;
	const seen = /* @__PURE__ */ new Set();
	const out = [];
	for (const entry of raw) {
		if (!entry || typeof entry !== "string") continue;
		const parts = stripStopPrefix(entry.trim()).split(SEPARATORS);
		for (const part of parts) {
			const cleaned = cleanToken(stripStopPrefix(part).replace(/\s+/g, " "));
			if (!isValid(cleaned, minLen, maxLen)) continue;
			const key = normalizeSkillKey(cleaned);
			if (!key || seen.has(key)) continue;
			seen.add(key);
			out.push(capitalize(cleaned));
		}
	}
	return out;
};
var AdvancedFiltersSheet = ({ open, onOpenChange, pillClass, hasActiveFilters, activeFiltersCount, resetFilters, housingTypes, toggleHousingType, envOptions, environments, toggleEnv, verifiedOnly, setVerifiedOnly, withPhotosOnly, setWithPhotosOnly, duration, setDuration, onApply, currentResultsCount, loading }) => {
	const countLabel = loading ? "Recherche…" : typeof currentResultsCount === "number" ? `Voir ${currentResultsCount} résultat${currentResultsCount > 1 ? "s" : ""}` : "Appliquer les filtres";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sheet, {
		open,
		onOpenChange,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTrigger, {
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				className: `${pillClass} relative`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, { className: "h-4 w-4" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-foreground",
						children: "Filtres"
					}),
					hasActiveFilters && (activeFiltersCount && activeFiltersCount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "ml-1 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-semibold leading-none",
						"aria-label": `${activeFiltersCount} filtre${activeFiltersCount > 1 ? "s" : ""} actif${activeFiltersCount > 1 ? "s" : ""}`,
						children: activeFiltersCount
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute top-1 right-1 w-2 h-2 rounded-full bg-primary" }))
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
					className: "flex items-center justify-between mb-6 mt-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-heading font-semibold text-lg text-foreground",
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
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "text-sm font-medium text-foreground mb-2 block",
							children: "Type de logement"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-2",
							children: [
								{
									key: "house",
									label: "Maison"
								},
								{
									key: "apartment",
									label: "Appartement"
								},
								{
									key: "farm",
									label: "Ferme"
								}
							].map(({ key, label }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => toggleHousingType(key),
								className: `rounded-full px-3 py-1.5 text-xs transition-colors ${housingTypes.includes(key) ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground hover:border-primary"}`,
								children: label
							}, key))
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "text-sm font-medium text-foreground mb-2 block",
							children: "Environnement"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-2",
							children: envOptions.map(({ key, label }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => toggleEnv(key),
								className: `rounded-full px-3 py-1.5 text-xs transition-colors ${environments.includes(key) ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground hover:border-primary"}`,
								children: label
							}, key))
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-sm text-foreground block",
								children: "Propriétaire avec ID vérifiée"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted-foreground",
								children: "Afficher uniquement les annonces de proprios dont l'identité a été vérifiée"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
								checked: verifiedOnly,
								onCheckedChange: setVerifiedOnly
							})]
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-sm text-foreground",
								children: "Annonces avec photos"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
								checked: withPhotosOnly,
								onCheckedChange: setWithPhotosOnly
							})]
						}),
						setDuration && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "text-sm font-medium text-foreground mb-2 block",
							children: "Durée du séjour"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-2",
							children: [
								{
									key: "all",
									label: "Toutes"
								},
								{
									key: "short",
									label: "Court (moins de 7 jours)"
								},
								{
									key: "medium",
									label: "Moyen (7 à 21 jours)"
								},
								{
									key: "long",
									label: "Long (plus de 21 jours)"
								}
							].map(({ key, label }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setDuration(key),
								className: `rounded-full px-3 py-1.5 text-xs transition-colors ${duration === key ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground hover:border-primary"}`,
								children: label
							}, key))
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							className: "w-full bg-primary text-primary-foreground py-3 rounded-xl font-medium",
							onClick: onApply,
							disabled: loading,
							children: countLabel
						})
					]
				})
			]
		})]
	});
};
var SearchEmptyState = ({ tab, setTab, zoneMode, setZoneMode, densityCounts, nearbyRegions, nearbyZones, launchModeCount, crossTabCount, city, alertCreated, isCreatingAlert, handleCreateAlert, sitterProfile, handleActivateAvailable, trackEvent }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-2xl mx-auto py-12 px-4 space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "text-center space-y-3",
				children: [
					(() => {
						const Illu = tab === "sits" ? ILLUSTRATIONS.emptyCalendar : ILLUSTRATIONS.walkingDog;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Illu, {});
					})(),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-heading font-semibold text-xl text-foreground",
						children: tab === "sits" ? "Pas encore d'annonce de garde dans votre zone" : "Pas encore de mission dans votre zone"
					}),
					densityCounts.france > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "inline-flex flex-wrap items-center justify-center gap-2 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-foreground/80",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold text-foreground",
									children: "0"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: "dans votre zone"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground",
								children: "·"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-primary",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold",
									children: densityCounts.france
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [tab === "sits" ? densityCounts.france > 1 ? "annonces" : "annonce" : densityCounts.france > 1 ? "missions" : "mission", " ailleurs en France"] })]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground max-w-md mx-auto",
						children: densityCounts.france > 0 ? "Élargissez la zone, explorez les régions limitrophes ou créez une alerte pour ne rien rater près de chez vous." : "La communauté grandit chaque jour. Voici comment ne rien rater et tirer profit de votre temps dès maintenant."
					})
				]
			}),
			(nearbyRegions.length > 0 || nearbyZones.length > 0) && densityCounts.france > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-xl border border-border bg-card p-4 space-y-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-5 w-5 text-foreground mt-0.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1 space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium text-sm text-foreground",
								children: "Disponible ailleurs en France"
							}),
							nearbyRegions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground mb-1.5",
								children: "Régions où il y en a le plus"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-2",
								children: nearbyRegions.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "inline-flex items-center gap-1.5 rounded-full border border-border bg-background hover:border-primary/50 hover:bg-primary/5 px-3 py-1 text-xs text-foreground transition-colors",
									onClick: () => {
										trackEvent("search_empty_action", {
											source: "search_empty",
											metadata: {
												action: "browse_region",
												region: r.regionCode,
												count: r.count,
												tab
											}
										});
										setZoneMode("france");
									},
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-medium",
											children: r.regionName
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-muted-foreground",
											children: "·"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-primary font-semibold",
											children: r.count
										})
									]
								}, r.regionCode))
							})] }),
							nearbyZones.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground mb-1.5",
								children: "Départements actifs"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-2",
								children: nearbyZones.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "inline-flex items-center gap-1.5 rounded-full border border-border bg-background hover:border-primary/50 hover:bg-primary/5 px-3 py-1 text-xs text-foreground transition-colors",
									onClick: () => {
										trackEvent("search_empty_action", {
											source: "search_empty",
											metadata: {
												action: "browse_dept",
												dept: d.deptCode,
												count: d.count,
												tab
											}
										});
										setZoneMode("france");
									},
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-medium",
											children: [
												d.deptCode,
												" · ",
												d.deptName
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-muted-foreground",
											children: "·"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-primary font-semibold",
											children: d.count
										})
									]
								}, d.deptCode))
							})] })
						]
					})]
				})
			}),
			launchModeCount === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-xl border border-primary/40 bg-gradient-to-br from-primary/10 to-primary/5 p-5 space-y-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-5 w-5 text-primary mt-0.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-heading font-semibold text-sm text-foreground",
							children: "Vous êtes parmi les premiers"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground mt-1 leading-relaxed",
							children: "Guardiens vient de lancer. Les premières annonces arrivent en ce moment. En tant que membre fondateur, vous serez notifié dès qu'une mission près de chez vous est publiée, et vous gardez votre statut de fondateur."
						})]
					})]
				})
			}),
			zoneMode !== "france" && (densityCounts.dept > densityCounts.radius || densityCounts.region > densityCounts.dept || densityCounts.france > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-xl border border-primary/30 bg-primary/5 p-4 space-y-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-5 w-5 text-primary mt-0.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium text-sm text-foreground",
								children: "Élargissez votre recherche"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground mt-1",
								children: densityCounts.france > 0 && `${densityCounts.france} ${tab === "sits" ? "annonces" : "missions"} disponibles partout en France.`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2 mt-3",
								children: [
									densityCounts.dept > densityCounts.radius && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										size: "sm",
										variant: "outline",
										onClick: () => {
											trackEvent("search_empty_action", {
												source: "search_empty",
												metadata: {
													action: "expand_zone",
													to: "dept",
													tab,
													zone_mode: zoneMode
												}
											});
											setZoneMode("dept");
										},
										children: [
											"Mon département (",
											densityCounts.dept,
											")"
										]
									}),
									densityCounts.region > densityCounts.dept && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										size: "sm",
										variant: "outline",
										onClick: () => {
											trackEvent("search_empty_action", {
												source: "search_empty",
												metadata: {
													action: "expand_zone",
													to: "region",
													tab,
													zone_mode: zoneMode
												}
											});
											setZoneMode("region");
										},
										children: [
											"Ma région (",
											densityCounts.region,
											")"
										]
									}),
									densityCounts.france > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										size: "sm",
										variant: "outline",
										onClick: () => {
											trackEvent("search_empty_action", {
												source: "search_empty",
												metadata: {
													action: "expand_zone",
													to: "france",
													tab,
													zone_mode: zoneMode
												}
											});
											setZoneMode("france");
										},
										children: [
											"Toute la France (",
											densityCounts.france,
											")"
										]
									})
								]
							})
						]
					})]
				})
			}),
			city && !alertCreated && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-xl border border-border bg-card p-4 space-y-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "h-5 w-5 text-foreground mt-0.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium text-sm text-foreground",
								children: "Soyez prévenu en premier"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground mt-1",
								children: [
									"Créez une alerte sur ",
									city,
									" et recevez un email dès qu'une annonce est publiée."
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								className: "mt-3 gap-2",
								onClick: () => {
									trackEvent("search_empty_action", {
										source: "search_empty",
										metadata: {
											action: "create_alert",
											tab,
											city
										}
									});
									handleCreateAlert();
								},
								disabled: isCreatingAlert,
								children: [isCreatingAlert ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BellRing, { className: "h-4 w-4" }), "Créer mon alerte"]
							})
						]
					})]
				})
			}),
			alertCreated && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-xl border border-primary/30 bg-primary/5 p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BellRing, { className: "h-5 w-5 text-primary shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-foreground",
						children: "Alerte créée. On vous prévient dès qu'une annonce arrive !"
					})]
				})
			}),
			crossTabCount !== null && crossTabCount > 0 && !(tab === "sits" && densityCounts.france > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-xl border border-border bg-card p-4 space-y-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Handshake, { className: "h-5 w-5 text-foreground mt-0.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium text-sm text-foreground",
								children: tab === "sits" ? `${crossTabCount} coup${crossTabCount > 1 ? "s" : ""} de main ${crossTabCount > 1 ? "disponibles" : "disponible"}` : `${crossTabCount} annonce${crossTabCount > 1 ? "s" : ""} de garde ${crossTabCount > 1 ? "disponibles" : "disponible"}`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground mt-1",
								children: tab === "sits" ? "Les coups de main entre gens du coin restent libres pour tous : promener un chien, nourrir un chat, arroser des plantes…" : "Découvrez les annonces de garde près de chez vous."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "outline",
								className: "mt-3 gap-2",
								onClick: () => {
									trackEvent("search_empty_action", {
										source: "search_empty",
										metadata: {
											action: "switch_tab",
											to: tab === "sits" ? "missions" : "sits",
											count: crossTabCount
										}
									});
									setTab(tab === "sits" ? "missions" : "sits");
								},
								children: tab === "sits" ? "Voir les coups de main" : "Voir les annonces de garde"
							})
						]
					})]
				})
			}),
			!sitterProfile?.is_available && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-xl border border-border bg-card p-4 space-y-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-5 w-5 text-foreground mt-0.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium text-sm text-foreground",
								children: "Soyez visible des propriétaires"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground mt-1",
								children: "Activez votre disponibilité pour apparaître en haut des recherches et être contacté directement."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "outline",
								className: "mt-3 gap-2",
								onClick: () => {
									trackEvent("search_empty_action", {
										source: "search_empty",
										metadata: {
											action: "activate_availability",
											tab
										}
									});
									handleActivateAvailable();
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4" }), " Activer le mode disponible"]
							})
						]
					})]
				})
			})
		]
	});
};
/**
* <AlmaEmptySearchBubble />, Alma Pass 2 Tour 3.
*
* Bulle d'aide affichée en tête de l'empty state de SearchSitter quand
* l'utilisateur a au moins un filtre actif OU un rayon restrictif (<100 km).
*
* Audience: gardien (vouvoiement, contexte "espace gardien").
* Respecte `profiles.alma_frequency === "silent"` : retourne null.
*
* Lot A6 (14/10/2026) : pour un visiteur, « Recevoir les annonces de ce
* secteur » mène à l'inscription gardien avec retour à la recherche, et
* « Vous partez ? Publiez votre annonce » à l'inscription propriétaire vers
* /sits/create. Aucune alerte n'est tentée pour un visiteur. « Élargir à la
* région » n'apparaît que pour un rayon ou un département.
*/
/**
* Détermine le filtre le plus restrictif à relâcher en priorité.
* Ordre décroissant de restrictivité observée dans le vivier.
*/
function pickRestrictiveFilter(f) {
	if (f.emergencyOnly) return "emergencyOnly";
	if (f.verifiedOnly) return "verifiedOnly";
	if (f.withPhotosOnly) return "withPhotosOnly";
	if (f.minExperience && f.minExperience !== "all") return "minExperience";
	if (f.environments && f.environments.length > 0) return "environments";
	if (f.housingTypes && f.housingTypes.length > 0) return "housingType";
	if (f.animalTypes && f.animalTypes.length > 0) return "animalTypes";
	if (f.startDate || f.endDate) return "dates";
	if (f.duration && f.duration !== "all") return "duration";
	return null;
}
var FILTER_LABEL = {
	emergencyOnly: "le filtre Urgence",
	verifiedOnly: "le filtre Vérifié uniquement",
	withPhotosOnly: "le filtre Avec photos",
	minExperience: "l'expérience minimum requise",
	environments: "les environnements sélectionnés",
	housingType: "le type de logement",
	animalTypes: "les animaux sélectionnés",
	dates: "les dates",
	duration: "la durée"
};
function AlmaEmptySearchBubble({ hasFilters, radius, zoneMode, activeFilters, onExpandToRegion, onOpenAlert, onRelaxFilter, isVisitor = false, visitorSearchPath = "/annonces" }) {
	const { frequency } = useAlmaFrequency();
	const restrictive = (0, import_react.useMemo)(() => pickRestrictiveFilter(activeFilters), [activeFilters]);
	const shouldShow = hasFilters || radius < 100 || zoneMode === "radius";
	const showExpand = canExpandToRegion(zoneMode);
	const seenTrackedRef = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (!shouldShow || frequency === "silent") return;
		if (seenTrackedRef.current) return;
		seenTrackedRef.current = true;
		trackEvent("alma_empty_search_bubble_seen", {
			source: "search_sitter",
			metadata: {
				radius_km: radius,
				zone_mode: zoneMode,
				restrictive_filter: restrictive,
				has_filters: hasFilters,
				is_visitor: isVisitor
			}
		});
	}, [
		shouldShow,
		frequency,
		radius,
		zoneMode,
		restrictive,
		hasFilters,
		isVisitor
	]);
	if (frequency === "silent" || !shouldShow) return null;
	const click = (action_id) => {
		trackEvent("alma_empty_search_action_clicked", {
			source: "search_sitter",
			metadata: {
				action_id,
				restrictive_filter: action_id === "relax_filter" ? restrictive : void 0,
				zone_mode: zoneMode,
				is_visitor: isVisitor
			}
		});
		if (action_id === "expand_region") onExpandToRegion();
		if (action_id === "activate_alert" && !isVisitor) onOpenAlert();
		if (action_id === "relax_filter" && restrictive) onRelaxFilter(restrictive);
	};
	const expandButton = showExpand ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
		size: "sm",
		variant: isVisitor ? "outline" : "default",
		onClick: () => click("expand_region"),
		children: "Élargir à la région"
	}) : null;
	const relaxButton = restrictive ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
		size: "sm",
		variant: "ghost",
		onClick: () => click("relax_filter"),
		children: ["Retirer ", FILTER_LABEL[restrictive]]
	}) : null;
	if (isVisitor) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mb-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaBubble, {
			audience: "sitter",
			variant: "inline",
			title: "Aucune annonce ne correspond à votre recherche pour le moment.",
			actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: "default",
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: visitorSectorSignupUrl(visitorSearchPath),
						onClick: () => click("signup_sector_alerts"),
						children: "Recevoir les annonces de ce secteur"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: "outline",
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: VISITOR_OWNER_PUBLISH_SIGNUP_URL,
						onClick: () => click("signup_publish"),
						children: "Vous partez ? Publiez votre annonce"
					})
				}),
				expandButton,
				relaxButton
			] }),
			children: "Avec un compte gardien, les nouvelles annonces de ce secteur vous parviennent par email. Vous partez bientôt ? Votre annonce prévient les gardiens à proximité."
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mb-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaBubble, {
			audience: "sitter",
			variant: "inline",
			title: "Aucune annonce ne correspond à votre recherche pour le moment.",
			actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				expandButton,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: showExpand ? "outline" : "default",
					onClick: () => click("activate_alert"),
					children: "Créer une alerte"
				}),
				relaxButton
			] }),
			children: showExpand ? "Je vous propose d'élargir votre zone pour voir davantage d'annonces, ou de créer une alerte pour être prévenu(e) dès qu'une annonce colle à votre profil. Vous pouvez aussi retirer un filtre restrictif." : "Je vous propose de créer une alerte pour être prévenu(e) dès qu'une annonce colle à votre profil. Vous pouvez aussi retirer un filtre restrictif."
		})
	});
}
var LOW_STOCK_THRESHOLD = 5;
var SitterDiscoveryBanner = ({ totalFrance, totalRadius, zoneMode, city, alertCreated, isCreatingAlert, onCreateAlert, isAvailable, onActivateAvailable, onExpandToFrance }) => {
	const isLowStock = totalFrance < LOW_STOCK_THRESHOLD;
	const alertScopeLabel = zoneMode === "france" ? "en France" : city ? `sur ${city}` : "près de chez vous";
	const showExpansion = zoneMode === "radius" && totalFrance > totalRadius && totalFrance - totalRadius >= 2;
	if (!isLowStock && !showExpansion) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "rounded-2xl border border-primary/20 bg-primary/5 p-4 sm:p-5 mb-5 sm:mb-6",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex-1 min-w-0 space-y-1.5",
				children: isLowStock ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4 text-primary shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-heading font-semibold text-sm text-foreground",
						children: "Vous découvrez Guardiens à ses débuts"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs sm:text-sm text-muted-foreground leading-relaxed",
					children: totalFrance > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium text-foreground",
							children: totalFrance
						}),
						" annonce",
						totalFrance > 1 ? "s" : "",
						" publiée",
						totalFrance > 1 ? "s" : "",
						" en ce moment en France. La communauté grandit chaque semaine, créez une alerte pour ne rien manquer ",
						alertScopeLabel,
						"."
					] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						"Aucune annonce active pour le moment. Soyez prévenu(e) en premier dès qu'une garde se publie ",
						alertScopeLabel,
						"."
					] })
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Earth, { className: "h-4 w-4 text-primary shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-heading font-semibold text-sm text-foreground",
						children: "Plus d'annonces ailleurs en France"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs sm:text-sm text-muted-foreground leading-relaxed",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium text-foreground",
							children: totalFrance - totalRadius
						}),
						" autre",
						totalFrance - totalRadius > 1 ? "s annonces sont disponibles" : " annonce est disponible",
						" en dehors de votre rayon. Élargissez sans perdre vos filtres."
					]
				})] })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2 shrink-0",
				children: [
					showExpansion && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						variant: "outline",
						className: "gap-1.5 h-9",
						onClick: onExpandToFrance,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Earth, { className: "h-3.5 w-3.5" }),
							"Voir toute la France (",
							totalFrance,
							")"
						]
					}),
					isLowStock && !alertCreated && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						className: "gap-1.5 h-9",
						disabled: isCreatingAlert,
						onClick: onCreateAlert,
						children: [isCreatingAlert ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-3.5 w-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BellRing, { className: "h-3.5 w-3.5" }), "Créer mon alerte"]
					}),
					isLowStock && !isAvailable && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						variant: "ghost",
						className: "gap-1.5 h-9",
						onClick: onActivateAvailable,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-3.5 w-3.5" }), "Devenir visible"]
					})
				]
			})]
		})
	});
};
var OutOfZoneBanner = ({ zoneMode, setZoneMode, densityCounts, radius, city, alertCreated, isCreatingAlert, handleCreateAlert, navigate, trackEvent }) => {
	const zoneCount = zoneMode === "dept" ? densityCounts.dept : zoneMode === "region" ? densityCounts.region : densityCounts.radius;
	const zoneText = zoneMode === "dept" ? "dans le département" : zoneMode === "region" ? "dans la région" : `dans ${radius[0]} km`;
	const elsewhere = Math.max(0, densityCounts.france - zoneCount);
	const inDeptOnly = zoneMode === "radius" ? Math.max(0, densityCounts.dept - densityCounts.radius) : 0;
	const inRegionOnly = zoneMode === "region" ? 0 : Math.max(0, densityCounts.region - Math.max(densityCounts.dept, zoneCount));
	const outsideRegion = Math.max(0, densityCounts.france - Math.max(densityCounts.region, zoneCount));
	const hasLocal = zoneCount > 0;
	const containerClass = hasLocal ? "mx-6 mt-4 w-[calc(100%-3rem)] text-left rounded-2xl border border-border bg-card shadow-sm hover:shadow-md hover:border-primary/40 transition p-4 sm:p-5 flex items-start sm:items-center gap-4 flex-col sm:flex-row cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40" : "mx-6 mt-4 w-[calc(100%-3rem)] text-left rounded-2xl border-2 border-primary/40 bg-gradient-to-br from-primary/15 via-primary/10 to-primary/5 shadow-md hover:shadow-lg hover:border-primary/60 transition p-4 sm:p-5 flex items-start sm:items-center gap-4 flex-col sm:flex-row cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40";
	const iconWrapClass = hasLocal ? "h-10 w-10 sm:h-11 sm:w-11 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0" : "h-12 w-12 sm:h-14 sm:w-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0 shadow-sm relative";
	const iconClass = hasLocal ? "h-5 w-5 sm:h-6 sm:w-6" : "h-6 w-6 sm:h-7 sm:w-7";
	const numberClass = hasLocal ? "text-primary text-lg sm:text-xl font-bold" : "text-primary text-xl sm:text-2xl font-bold";
	const titleClass = hasLocal ? "font-heading font-semibold text-sm sm:text-base text-foreground leading-tight" : "font-heading font-semibold text-base sm:text-lg text-foreground leading-tight";
	const handleBannerClick = () => {
		trackEvent("search_outofzone_click", {
			source: "search_outofzone_banner",
			metadata: {
				action: "expand_zone",
				to: "france",
				previous_mode: zoneMode,
				delta: elsewhere,
				count_radius: densityCounts.radius,
				count_region: densityCounts.region,
				count_france: densityCounts.france,
				has_local: hasLocal
			}
		});
		setZoneMode("france");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "button",
		tabIndex: 0,
		"aria-label": hasLocal ? `Voir ${elsewhere} autres annonces hors de votre rayon, passe en recherche France entière` : `${elsewhere} annonces existent ailleurs en France, passer en recherche France entière`,
		onClick: handleBannerClick,
		onKeyDown: (e) => {
			if (e.key === "Enter" || e.key === " ") {
				e.preventDefault();
				handleBannerClick();
			}
		},
		className: containerClass,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-start gap-4 flex-1 min-w-0 w-full",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: iconWrapClass,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: iconClass }), !hasLocal && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute -top-1 -right-1 h-3 w-3 rounded-full bg-primary animate-ping opacity-75" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute -top-1 -right-1 h-3 w-3 rounded-full bg-primary" })] })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: titleClass,
					children: [hasLocal ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: numberClass,
							children: ["+", elsewhere]
						}),
						" ",
						"autre",
						elsewhere > 1 ? "s" : "",
						" annonce",
						elsewhere > 1 ? "s" : "",
						" hors de votre ",
						zoneMode === "radius" ? "rayon" : "zone"
					] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: numberClass,
							children: elsewhere
						}),
						" ",
						"annonce",
						elsewhere > 1 ? "s" : "",
						" hors de votre zone"
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "ml-2 text-xs font-normal text-primary underline underline-offset-2",
						children: "Voir toute la France →"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs sm:text-sm text-muted-foreground mt-1",
					children: hasLocal ? `Vous voyez ${zoneCount} annonce${zoneCount > 1 ? "s" : ""} ${zoneText}. ${[
						inDeptOnly > 0 ? `${inDeptOnly} ailleurs dans le département` : null,
						inRegionOnly > 0 ? `${inRegionOnly} dans la région` : null,
						outsideRegion > 0 ? `${outsideRegion} ailleurs en France` : null
					].filter(Boolean).join(" · ")}.` : "Élargissez la recherche pour les voir, ou créez une alerte pour ne rien rater près de chez vous."
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap gap-2 shrink-0 w-full sm:w-auto",
			onClick: (e) => e.stopPropagation(),
			children: [
				zoneMode === "radius" && densityCounts.dept > densityCounts.radius && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					variant: "outline",
					className: "bg-card",
					onClick: () => {
						trackEvent("search_outofzone_click", {
							source: "search_outofzone",
							metadata: {
								action: "expand_zone",
								to: "dept",
								previous_mode: zoneMode,
								delta: elsewhere,
								count_radius: densityCounts.radius,
								count_region: densityCounts.region,
								count_france: densityCounts.france,
								has_local: hasLocal
							}
						});
						setZoneMode("dept");
					},
					children: [
						"Mon département (",
						densityCounts.dept,
						")"
					]
				}),
				zoneMode !== "region" && densityCounts.region > zoneCount && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					variant: "outline",
					className: "bg-card",
					onClick: () => {
						trackEvent("search_outofzone_click", {
							source: "search_outofzone",
							metadata: {
								action: "expand_zone",
								to: "region",
								previous_mode: zoneMode,
								delta: elsewhere,
								count_radius: densityCounts.radius,
								count_region: densityCounts.region,
								count_france: densityCounts.france,
								has_local: hasLocal
							}
						});
						setZoneMode("region");
					},
					children: [
						"Ma région (",
						densityCounts.region,
						")"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					variant: hasLocal ? "outline" : "default",
					className: hasLocal ? "bg-card" : "shadow-sm",
					onClick: () => {
						trackEvent("search_outofzone_click", {
							source: "search_outofzone",
							metadata: {
								action: "expand_zone",
								to: "france",
								previous_mode: zoneMode,
								delta: elsewhere,
								count_radius: densityCounts.radius,
								count_region: densityCounts.region,
								count_france: densityCounts.france,
								has_local: hasLocal
							}
						});
						setZoneMode("france");
					},
					children: [
						"Toute la France (",
						densityCounts.france,
						")"
					]
				}),
				city && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					variant: alertCreated ? "secondary" : "outline",
					className: "bg-card gap-1.5",
					disabled: isCreatingAlert || alertCreated,
					onClick: () => {
						trackEvent("search_outofzone_click", {
							source: "search_outofzone",
							metadata: {
								action: "create_alert",
								previous_mode: zoneMode,
								city,
								radius_km: radius[0],
								delta: elsewhere,
								has_local: hasLocal
							}
						});
						if (alertCreated) navigate("/settings");
						else handleCreateAlert();
					},
					children: [isCreatingAlert ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : alertCreated ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BellRing, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "h-4 w-4" }), isCreatingAlert ? "Création…" : alertCreated ? "Alerte créée" : `Alerte ${radius[0]} km`]
				})
			]
		})]
	});
};
async function settleWithin(work, ms) {
	let timer;
	const late = new Promise((resolve) => {
		timer = setTimeout(() => resolve({ done: false }), Math.max(0, ms));
	});
	try {
		return await Promise.race([work.then((value) => ({
			done: true,
			value
		})), late]);
	} finally {
		if (timer) clearTimeout(timer);
	}
}
/**
* Délai accordé au géocodage des lieux de garde avant d'afficher la liste
* d'une recherche avec un point. Un lieu en cache (navigateur ou serveur)
* répond bien avant ; un lieu à chercher arrive ensuite, par une seconde passe.
*/
var LOCATE_BUDGET_MS = 1200;
/** Vrai quand `full` porte au moins une clé absente de `shown`. */
function hasNewCoords(full, shown) {
	for (const k of full.keys()) if (!shown.has(k)) return true;
	return false;
}
/**
* Lot H4 : point d'un lieu de garde tiré du profil public du propriétaire,
* quand le lieu vient de ce profil (resolveSitPlace, source owner) et que le
* profil porte ses coordonnées approchées. Sinon null (géocodage).
*/
var profilePlacePoint = (s) => {
	if (resolveSitPlace(s).source !== "owner") return null;
	const lat = Number(s?.owner?.latitude_approx);
	const lng = Number(s?.owner?.longitude_approx);
	if (s?.owner?.latitude_approx == null || s?.owner?.longitude_approx == null) return null;
	if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat === 0 && lng === 0) return null;
	return {
		lat,
		lng
	};
};
/**
* Lot perf 19 (09/11/2026) : une recherche par changement réel.
*
* searchKey résume les dix dépendances réseau de doSearch (SearchSitter) :
* deux états de même clé donnent exactement la même recherche, la relancer ne
* changerait rien à l'écran. Le point du membre est arrondi à 4 décimales
* (environ 11 m) : un profil qui repose le même point dans un nouvel objet
* ne relance rien. La ville est comparée sans casse, accents ni espaces de
* bord, comme la saisie (normalize).
*
* diffSearchInputs nomme les clés changées entre deux états, triggerMotif les
* traduit en motif de mesure (tab, city, radius, zone, dates, user_point,
* user_city, user_postal). Module pur, sans lecture ni effet.
*/
var SEARCH_INPUT_KEYS = [
	"tab",
	"missionSubTab",
	"city",
	"radius",
	"zoneMode",
	"startDate",
	"endDate",
	"userCoords",
	"userCity",
	"userPostalCode"
];
var round4 = (n) => Math.round(n * 1e4) / 1e4;
function part(i, k) {
	switch (k) {
		case "city": return normalize((i.city ?? "").trim());
		case "userCity": return normalize((i.userCity ?? "").trim());
		case "radius": return Array.isArray(i.radius) ? i.radius[0] ?? null : i.radius;
		case "userCoords": return i.userCoords ? `${round4(i.userCoords.lat)},${round4(i.userCoords.lng)}` : null;
		case "userPostalCode": return i.userPostalCode ? i.userPostalCode.trim() : null;
		default: return i[k] ?? "";
	}
}
/** Clé d'une recherche : même clé, même recherche. */
function searchKey(i) {
	return JSON.stringify(SEARCH_INPUT_KEYS.map((k) => part(i, k)));
}
/** Noms des clés changées entre deux états, dans l'ordre de SEARCH_INPUT_KEYS. */
function diffSearchInputs(prev, next) {
	return SEARCH_INPUT_KEYS.filter((k) => part(prev, k) !== part(next, k));
}
var MOTIF_OF = {
	tab: "tab",
	missionSubTab: "tab",
	city: "city",
	radius: "radius",
	zoneMode: "zone",
	startDate: "dates",
	endDate: "dates",
	userCoords: "user_point",
	userCity: "user_city",
	userPostalCode: "user_postal"
};
/** Motif d'une recherche relancée : motifs distincts joints par « + », vide si rien n'a changé. */
function triggerMotif(changed) {
	const out = [];
	for (const k of changed) {
		const m = MOTIF_OF[k];
		if (!out.includes(m)) out.push(m);
	}
	return out.join("+");
}
/** Chaîne des motifs envoyée avec la mesure, 6 au plus. */
function formatTriggers(list) {
	return list.slice(0, 6).join(",");
}
/**
* Lot perf 19c (09/11/2026, décision de Jérémie) : sous un rayon qui compte
* moins de 3 gardes ouvertes, la recherche montre les gardes ouvertes les plus
* proches hors du rayon, dans une section à part. Ce n'est pas un
* élargissement de zone : zone, rayon, adresse, compteurs et alertes restent
* ceux du membre.
*
* Module pur : calcul sur les annonces et coordonnées déjà en mémoire, sans
* lecture ni géocodage. Une garde sans coordonnées situées est écartée.
*/
var NEAREST_TIER_LABELS = {
	dept: "Dans votre département",
	region: "Dans la même région",
	france: "Ailleurs en France"
};
/** Palier d'une garde selon le département de référence du membre. */
function nearestTierOf(dept, refDept) {
	const d = dept ?? null;
	if (refDept && d === refDept) return "dept";
	const refRegion = refDept && refDept.startsWith("97") ? null : getRegionCode(refDept);
	return refRegion && d && getRegionCode(d) === refRegion ? "region" : "france";
}
function pickNearestOutside(open, coordsOf, deptOf, point, radiusKm, refDept, limit = 6) {
	const out = [];
	for (const s of open) {
		const co = coordsOf(s);
		if (!co) continue;
		const d = haversineDistance(point.lat, point.lng, co.lat, co.lng);
		if (!Number.isFinite(d) || d <= radiusKm) continue;
		const tier = nearestTierOf(deptOf(s), refDept);
		out.push({
			sit: s,
			tier,
			distanceKm: Math.round(d),
			raw: d
		});
	}
	out.sort((a, b) => a.raw - b.raw);
	return out.slice(0, Math.max(0, limit)).map(({ raw: _raw, ...rest }) => rest);
}
/**
* Lot perf 19c (09/11/2026, décision de Jérémie) : sous un rayon qui compte
* moins de 3 gardes ouvertes, les gardes ouvertes les plus proches hors du
* rayon, dans une section à part. Le rayon reste le réglage du membre : ce
* n'est pas un élargissement de zone.
*/
var TIER_RANK = {
	dept: 0,
	region: 1,
	france: 2
};
function NearestOutsideSection({ items, radiusKm, franceCount, renderCard, onSeeFrance, trackEvent }) {
	const seenRef = (0, import_react.useRef)(false);
	const widest = items.reduce((w, it) => {
		const t = it.nearestTier ?? "france";
		return TIER_RANK[t] > TIER_RANK[w] ? t : w;
	}, "dept");
	(0, import_react.useEffect)(() => {
		if (seenRef.current || items.length === 0) return;
		seenRef.current = true;
		trackEvent("nearest_outside_seen", {
			source: "search",
			metadata: {
				cards: items.length,
				widest_tier: widest,
				radius_km: radiusKm
			}
		});
	}, [items.length]);
	if (items.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-8",
		"aria-labelledby": "nearest-outside-title",
		"data-testid": "nearest-outside-section",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "nearest-outside-title",
				className: "font-heading text-xl font-semibold text-foreground",
				children: "Les gardes ouvertes les plus proches de vous"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-sm text-muted-foreground",
				children: [
					"Votre rayon reste à ",
					radiusKm,
					" km."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-6 sm:gap-y-10",
				children: items.map((item, idx) => {
					const tier = item.nearestTier ?? "france";
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						onClickCapture: () => trackEvent("nearest_outside_card_clicked", {
							source: "search",
							metadata: {
								rank: idx + 1,
								tier,
								distance_km: typeof item.distance === "number" ? Math.round(item.distance) : null
							}
						}),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-medium text-muted-foreground",
							children: NEAREST_TIER_LABELS[tier]
						}), renderCard(item, idx)]
					}, item.id);
				})
			}),
			franceCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-8 flex justify-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					className: "rounded-full",
					onClick: onSeeFrance,
					children: franceCount === 1 ? "Voir la garde ouverte en France" : `Voir les ${franceCount} gardes ouvertes en France`
				})
			})
		]
	});
}
/**
* Lot RCH5 (14/11/2026, arène « page Recherche », plan v3 corrigé, PR 5).
*
* Ligne d'alerte de la liste des gardes. Elle ne dit que ce qui arrivera
* vraiment (décision 2 de Jérémie, « ligne d'alerte toujours vraie ») :
*  - état lu par my_alert_email_state() (migration 0163) : « off », rien ne
*    part, la ligne est masquée ; « digest », rythme espacé, la ligne renvoie
*    aux préférences email ; « immediate », un email part à la publication ;
*  - le ciblage mesure la distance depuis chez le gardien
*    (notify-sitters-on-publish), d'où « de chez vous », jamais la ville
*    cherchée ;
*  - rayon proposé selon la distance déclarée (décision 3) : 30, 50 ou 100 km.
* Visiteur : invitation à créer un compte gardien, sans promesse de rythme.
*/
var alertLineText = {
	visitor: "Recevez par email les nouvelles gardes près de chez vous.",
	visitorCta: "Créer mon compte gardien",
	offer: (r) => `Recevez par email les nouvelles gardes à moins de ${r} km de chez vous, dès leur publication.`,
	current: (r) => `Vos alertes : les nouvelles gardes à moins de ${r} km de chez vous, dès leur publication.`,
	digest: "Vos alertes partent une fois par semaine.",
	digestCta: "Préférences email",
	cta: (r) => `Recevoir jusqu'à ${r} km`,
	done: (r) => `Zone enregistrée. Les nouvelles gardes à moins de ${r} km de chez vous arrivent par email, dès leur publication.`
};
/** Rayon proposé au-delà de la zone actuelle : le proposé s'il est plus large, sinon le palier suivant. */
function nextAlertRadius(currentKm, proposedKm) {
	if (currentKm == null) return proposedKm;
	if (proposedKm > currentKm) return proposedKm;
	return ALLOWED_ALERT_RADII.find((r) => r >= 30 && r > currentKm) ?? null;
}
var lineCls = "my-8 flex flex-col sm:flex-row sm:items-center gap-3 rounded-2xl border border-primary/20 bg-primary/[0.04] px-4 py-4 sm:px-5";
var ctaCls = "inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60";
function AlertActionLine({ userId, visitorSignupHref, declaredRadiusKm, homeCity }) {
	const [state, setState] = (0, import_react.useState)(null);
	const [currentKm, setCurrentKm] = (0, import_react.useState)(null);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [done, setDone] = (0, import_react.useState)(null);
	const [failed, setFailed] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!userId) return;
		let cancelled = false;
		(async () => {
			try {
				const [stateRes, zonesRes] = await Promise.all([supabase.rpc("my_alert_email_state"), supabase.from("alert_preferences").select("radius_km").eq("user_id", userId).eq("active", true).eq("zone_type", "rayon").contains("alert_types", ["gardes"])]);
				if (cancelled) return;
				const s = stateRes?.data;
				setState(s === "immediate" || s === "digest" ? s : "off");
				const radii = (zonesRes?.data ?? []).map((z) => Number(z.radius_km)).filter((n) => Number.isFinite(n) && n > 0);
				setCurrentKm(radii.length > 0 ? Math.max(...radii) : null);
			} catch {
				if (!cancelled) setState("off");
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [userId]);
	if (!userId) {
		if (!visitorSignupHref) return null;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: lineCls,
			"data-testid": "alert-action-line",
			"data-state": "visitor",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "flex-1 text-[14px] text-foreground",
				children: alertLineText.visitor
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: visitorSignupHref,
				className: ctaCls,
				children: alertLineText.visitorCta
			})]
		});
	}
	if (state === null || state === "off") return null;
	if (state === "digest") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: lineCls,
		"data-testid": "alert-action-line",
		"data-state": "digest",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "flex-1 text-[14px] text-foreground",
			children: alertLineText.digest
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/email-preferences",
			className: ctaCls,
			children: alertLineText.digestCta
		})]
	});
	const proposed = proposedAlertRadius(declaredRadiusKm);
	const target = nextAlertRadius(currentKm, proposed);
	const save = async () => {
		if (!target || saving) return;
		setSaving(true);
		setFailed(false);
		try {
			const place = (homeCity || "").trim();
			const { error } = await supabase.rpc("create_alert_preference", {
				p_label: place ? `Gardes · ${place} · ${target} km` : `Gardes · ${target} km de chez moi`,
				p_zone_type: "rayon",
				p_city: place || null,
				p_postal_code: null,
				p_radius_km: target,
				p_departement: null,
				p_region_code: null,
				p_alert_types: ["gardes"],
				p_heure_envoi: "08:00",
				p_frequence: "quotidien"
			});
			if (error) {
				setFailed(true);
				return;
			}
			setDone(target);
			setCurrentKm(target);
			trackEvent("sitter_alert_subscribed", {
				source: "search_alert_line",
				metadata: {
					radius_km: target,
					previous_km: currentKm,
					declared_km: declaredRadiusKm
				}
			});
		} catch {
			setFailed(true);
		} finally {
			setSaving(false);
		}
	};
	if (done) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: lineCls,
		"data-testid": "alert-action-line",
		"data-state": "done",
		role: "status",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "flex-1 text-[14px] text-foreground",
			children: alertLineText.done(done)
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: lineCls,
		"data-testid": "alert-action-line",
		"data-state": currentKm ? "current" : "offer",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "flex-1 text-[14px] text-foreground",
			children: [currentKm ? alertLineText.current(currentKm) : alertLineText.offer(target ?? proposed), failed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "block mt-1 text-[13px] text-destructive",
				children: "La zone n'a pas pu être enregistrée. Réessayez depuis Mon secteur."
			})]
		}), target && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			onClick: save,
			disabled: saving,
			className: ctaCls,
			children: alertLineText.cta(target)
		})]
	});
}
function ownerLineText(city, count) {
	if (city && typeof count === "number" && count > 0) return `Vous partez bientôt ? ${count} gardien${count > 1 ? "s" : ""} inscrit${count > 1 ? "s" : ""} à moins de 30 km de ${city}. Votre annonce leur part par email.`;
	return "Vous partez bientôt ? Votre annonce part par email aux gardiens proches de chez vous.";
}
function OwnerVisitorLine({ city, href }) {
	const [count, setCount] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		setCount(null);
		const place = (city || "").trim();
		if (!place) return;
		let cancelled = false;
		(async () => {
			try {
				const pt = await geocodeCity(place);
				if (!pt || cancelled) return;
				const { data, error } = await supabase.rpc("count_eligible_sitters", {
					p_lat: pt.lat,
					p_lng: pt.lng,
					p_radius_km: 30
				});
				if (!cancelled && !error && typeof data === "number") setCount(data);
			} catch {}
		})();
		return () => {
			cancelled = true;
		};
	}, [city]);
	const label = city ? `Voir les gardiens à ${city}` : "Publier ma garde";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "my-8 flex flex-col sm:flex-row sm:items-center gap-3 rounded-2xl border border-border bg-card px-4 py-4 sm:px-5",
		"data-testid": "owner-visitor-line",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "flex-1 text-[14px] text-foreground",
			children: ownerLineText(city, count)
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: href,
			onClick: () => {
				try {
					trackEvent("owner_publish_bar_clicked", {
						source: "annonces",
						metadata: {
							with_city: !!city,
							count
						}
					});
				} catch {}
			},
			className: "inline-flex min-h-11 shrink-0 items-center justify-center rounded-full border border-primary px-5 text-sm font-semibold text-primary hover:bg-primary/5",
			children: label
		})]
	});
}
var LocationPickerPopover = ({ open, onOpenChange, triggerClassName, emptyLabel, city, cityInput, onCityInputChange, onCityConfirm, citySuggestions, deptSuggestions, regionSuggestions, primaryDeptCode, onCitySelect, onDeptSelect, onRegionSelect, onGeolocate }) => {
	const q = normalize(cityInput);
	const looksLikeDeptOrCp = /^\d{1,5}$|^2[ab]\d{0,3}$/i.test(q);
	const exactDeptOrRegion = deptSuggestions.some((d) => normalize(d.name) === q) || regionSuggestions.some((r) => normalize(r.name) === q);
	const prefixDeptOrRegion = q.length >= 3 && (deptSuggestions.some((d) => normalize(d.name).startsWith(q)) || regionSuggestions.some((r) => normalize(r.name).startsWith(q)));
	const territoryFirst = looksLikeDeptOrCp || exactDeptOrRegion || prefixDeptOrRegion;
	const isCp = /^\d{5}$/.test(q);
	const communesLimit = territoryFirst ? 3 : 5;
	const visibleCities = citySuggestions.slice(0, communesLimit);
	const hiddenCitiesCount = Math.max(0, citySuggestions.length - visibleCities.length);
	const Communes = visibleCities.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text-[11px] font-medium uppercase tracking-wide text-muted-foreground px-1 mb-1 flex items-center justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Communes" }), hiddenCitiesCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "text-[10px] normal-case tracking-normal text-muted-foreground/70",
				children: [
					"+",
					hiddenCitiesCount,
					" masquée",
					hiddenCitiesCount > 1 ? "s" : ""
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "border border-border rounded-lg overflow-hidden",
			children: visibleCities.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				onClick: () => onCitySelect(s.nom, s.codesPostaux?.[0]),
				className: "w-full text-left px-3 py-2 text-sm text-foreground hover:bg-accent transition-colors flex items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-3.5 w-3.5 text-muted-foreground shrink-0" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: s.nom }),
					s.codesPostaux?.[0] && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-muted-foreground ml-auto text-xs",
						children: s.codesPostaux[0]
					})
				]
			}, i))
		})]
	}, "communes");
	const Departements = deptSuggestions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[11px] font-medium uppercase tracking-wide text-muted-foreground px-1 mb-1",
			children: primaryDeptCode ? isCp ? "Département (depuis le code postal)" : "Département reconnu" : "Départements"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "border border-border rounded-lg overflow-hidden",
			children: deptSuggestions.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				onClick: () => onDeptSelect(d.code),
				className: `w-full text-left px-3 py-2 text-sm transition-colors flex items-center gap-2 ${d.isPrimary ? "bg-primary/10 hover:bg-primary/15 text-foreground ring-1 ring-inset ring-primary/30" : "text-foreground hover:bg-accent"}`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `inline-flex items-center justify-center min-w-[28px] h-5 rounded text-[11px] font-mono font-semibold ${d.isPrimary ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`,
						children: d.code
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: d.isPrimary ? "font-medium" : "",
						children: d.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "ml-auto text-[11px] text-muted-foreground",
						children: d.isPrimary ? isCp ? "match CP" : "correspondance" : "département"
					})
				]
			}, d.code))
		})]
	}, "depts");
	const Regions = regionSuggestions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[11px] font-medium uppercase tracking-wide text-muted-foreground px-1 mb-1",
			children: "Régions"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "border border-border rounded-lg overflow-hidden",
			children: regionSuggestions.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				onClick: () => onRegionSelect(r.code),
				className: "w-full text-left px-3 py-2 text-sm text-foreground hover:bg-accent transition-colors flex items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-4 w-4 text-muted-foreground" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: r.name }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "ml-auto text-[11px] text-muted-foreground",
						children: "région"
					})
				]
			}, r.code))
		})]
	}, "regions");
	const noResults = cityInput.length >= 2 && citySuggestions.length === 0 && deptSuggestions.length === 0 && regionSuggestions.length === 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Popover, {
		open,
		onOpenChange,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopoverTrigger, {
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				className: triggerClassName,
				"aria-label": `Ville sélectionnée : ${city || "aucune"}. Cliquer pour changer.`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-4 w-4 shrink-0 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "truncate text-foreground",
					children: city || emptyLabel || "Lieu"
				})]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PopoverContent, {
			className: "w-80 p-3",
			align: "start",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					placeholder: "Ville, département (ex. 69) ou région…",
					value: cityInput,
					onChange: (e) => onCityInputChange(e.target.value),
					onKeyDown: (e) => {
						if (e.key === "Enter") onCityConfirm();
					},
					autoFocus: true
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "max-h-[60vh] overflow-y-auto",
					children: territoryFirst ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						Departements,
						Regions,
						Communes
					] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						Communes,
						Departements,
						Regions
					] })
				}),
				noResults && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 px-1 text-xs text-muted-foreground",
					children: "Aucun résultat. Essayez un nom de ville, un numéro de département ou une région."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: onGeolocate,
					className: "flex items-center gap-2 w-full mt-2 px-3 py-2 text-sm text-primary hover:bg-accent rounded-lg transition-colors border-t border-border pt-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crosshair, { className: "h-4 w-4" }), " Utiliser ma position"]
				})
			]
		})]
	});
};
var RADIUS_SHORTCUTS = [
	5,
	10,
	15,
	30,
	50
];
function ZonePickerPopover({ pillClass, zoneMode, setZoneMode, radius, setRadius, userPostalCode, densityCounts, regionCode, regionName }) {
	const deptCode = getDeptCode(userPostalCode);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Popover, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopoverTrigger, {
		asChild: true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			className: pillClass,
			"aria-label": "Choisir la zone de recherche",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "text-foreground",
				children: [
					zoneMode === "radius" && `${radius[0]} km`,
					zoneMode === "dept" && (deptCode ? `Dépt ${deptCode}` : "Mon département"),
					zoneMode === "region" && (regionName || "Ma région"),
					zoneMode === "france" && "Toute la France"
				]
			})
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PopoverContent, {
		className: "w-72 p-3",
		align: "start",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-1 mb-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setZoneMode("radius"),
					className: `w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${zoneMode === "radius" ? "bg-primary/10 text-primary font-medium" : "hover:bg-accent text-foreground"}`,
					children: ["Autour de moi ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-xs text-muted-foreground",
						children: [
							"(",
							radius[0],
							" km · ",
							densityCounts.radius,
							" ",
							densityCounts.radius > 1 ? "résultats" : "résultat",
							")"
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setZoneMode("dept"),
					disabled: !deptCode,
					className: `w-full text-left px-3 py-2 rounded-lg text-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${zoneMode === "dept" ? "bg-primary/10 text-primary font-medium" : "hover:bg-accent text-foreground"}`,
					children: ["Mon département ", deptCode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-xs text-muted-foreground",
						children: [
							"(",
							deptCode,
							" ",
							DEPT_NAMES[deptCode],
							" · ",
							densityCounts.dept,
							")"
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setZoneMode("region"),
					disabled: !regionCode,
					className: `w-full text-left px-3 py-2 rounded-lg text-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${zoneMode === "region" ? "bg-primary/10 text-primary font-medium" : "hover:bg-accent text-foreground"}`,
					children: ["Ma région ", regionName && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-xs text-muted-foreground",
						children: [
							"(",
							regionName,
							" · ",
							densityCounts.region,
							")"
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setZoneMode("france"),
					className: `w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${zoneMode === "france" ? "bg-primary/10 text-primary font-medium" : "hover:bg-accent text-foreground"}`,
					children: ["Toute la France ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-xs text-muted-foreground",
						children: [
							"(",
							densityCounts.france,
							")"
						]
					})]
				})
			]
		}), zoneMode === "radius" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "border-t border-border pt-3 space-y-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-1.5",
				children: RADIUS_SHORTCUTS.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => setRadius([r]),
					className: `rounded-full px-3 py-1 text-xs transition-colors ${radius[0] === r ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground hover:border-primary"}`,
					children: r === 50 ? "50 km+" : `${r} km`
				}, r))
			}), (() => {
				const currentIdx = Math.max(0, ALLOWED_ALERT_RADII.indexOf(radius[0]));
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
					value: [currentIdx],
					onValueChange: (v) => setRadius([ALLOWED_ALERT_RADII[v[0]]]),
					min: 0,
					max: ALLOWED_ALERT_RADII.length - 1,
					step: 1
				});
			})()]
		})]
	})] });
}
var iso = (d) => format(d, "yyyy-MM-dd");
var flexiblePresets = [
	{
		key: "weekend",
		label: "Ce week-end",
		build: () => {
			const today = /* @__PURE__ */ new Date();
			const friOffset = (5 - today.getDay() + 7) % 7;
			const fri = addDays(today, friOffset);
			return {
				start: iso(fri),
				end: iso(addDays(fri, 2))
			};
		}
	},
	{
		key: "week",
		label: "Cette semaine",
		build: () => {
			const today = /* @__PURE__ */ new Date();
			return {
				start: iso(today),
				end: iso(addDays(today, 7))
			};
		}
	},
	{
		key: "twoweeks",
		label: "Sous 15 jours",
		build: () => {
			const today = /* @__PURE__ */ new Date();
			return {
				start: iso(today),
				end: iso(addDays(today, 15))
			};
		}
	},
	{
		key: "month",
		label: "Sous 1 mois",
		build: () => {
			const today = /* @__PURE__ */ new Date();
			return {
				start: iso(today),
				end: iso(addMonths(today, 1))
			};
		}
	}
];
var monthlyPresets = Array.from({ length: 6 }).map((_, i) => {
	const ref = addMonths(/* @__PURE__ */ new Date(), i);
	return {
		key: `m${i}`,
		label: format(ref, "MMMM yyyy", { locale: fr }),
		build: () => ({
			start: iso(startOfMonth(ref)),
			end: iso(endOfMonth(ref))
		})
	};
});
function DatesPickerPopover({ pillClass, datesLabel, startDate, endDate, setStartDate, setEndDate }) {
	const [mode, setMode] = (0, import_react.useState)("custom");
	const apply = (preset) => {
		setStartDate(preset.start);
		setEndDate(preset.end);
	};
	const reset = () => {
		setStartDate("");
		setEndDate("");
	};
	const tabBtn = (m, label) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick: () => setMode(m),
		className: `flex-1 text-xs font-medium rounded-full px-3 py-1.5 transition-colors ${mode === m ? "bg-primary text-primary-foreground shadow-sm" : "bg-muted/60 text-muted-foreground hover:bg-muted"}`,
		children: label
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Popover, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopoverTrigger, {
		asChild: true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			className: pillClass,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "h-4 w-4 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-foreground",
				children: datesLabel
			})]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PopoverContent, {
		className: "w-80 p-4",
		align: "start",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-1.5 mb-4 bg-background rounded-full p-1 border",
				children: [
					tabBtn("custom", "Précises"),
					tabBtn("flexible", "Flexible"),
					tabBtn("monthly", "Mensuel")
				]
			}),
			mode === "custom" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "text-xs text-muted-foreground block mb-1",
					children: "Du"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					type: "date",
					value: startDate,
					onChange: (e) => setStartDate(e.target.value)
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "text-xs text-muted-foreground block mb-1",
					children: "Au"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					type: "date",
					value: endDate,
					onChange: (e) => setEndDate(e.target.value)
				})] })]
			}),
			mode === "flexible" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "Je suis ouvert·e, montrez-moi les annonces…"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-2 gap-2",
					children: flexiblePresets.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => apply(p.build()),
						className: "text-sm rounded-xl border border-border bg-card px-3 py-2 text-left hover:border-primary hover:bg-primary/5 transition-colors",
						children: p.label
					}, p.key))
				})]
			}),
			mode === "monthly" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "Choisissez un mois entier"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-2 gap-2",
					children: monthlyPresets.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => apply(p.build()),
						className: "text-sm capitalize rounded-xl border border-border bg-card px-3 py-2 text-left hover:border-primary hover:bg-primary/5 transition-colors",
						children: p.label
					}, p.key))
				})]
			}),
			(startDate || endDate) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: reset,
				className: "mt-3 w-full text-xs text-muted-foreground hover:text-foreground underline underline-offset-2",
				children: "Réinitialiser les dates"
			})
		]
	})] });
}
function AnimalsPickerPopover({ pillClass, animalsLabel, animalTypes, toggleAnimalFilter }) {
	const [showMore, setShowMore] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Popover, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopoverTrigger, {
		asChild: true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			className: pillClass,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PawPrint, { className: "h-4 w-4 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-foreground",
				children: animalsLabel
			})]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopoverContent, {
		className: "w-56 p-3",
		align: "start",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2",
			children: [
				["Chiens", "Chats"].map((animal) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex items-center gap-2 text-sm text-foreground cursor-pointer",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
							checked: animalTypes.includes(animal),
							onCheckedChange: () => toggleAnimalFilter(animal)
						}),
						animal === "Chiens" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PawPrint, { className: "h-3.5 w-3.5 text-muted-foreground" }),
						animal === "Chats" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cat, { className: "h-3.5 w-3.5 text-muted-foreground" }),
						animal
					]
				}, animal)),
				!showMore && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "text-xs text-primary hover:underline",
					onClick: () => setShowMore(true),
					children: "Voir plus ▾"
				}),
				showMore && [
					"Chevaux",
					"Oiseaux",
					"Animaux de ferme",
					"NAC"
				].map((animal) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex items-center gap-2 text-sm text-foreground cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
						checked: animalTypes.includes(animal),
						onCheckedChange: () => toggleAnimalFilter(animal)
					}), animal]
				}, animal))
			]
		})
	})] });
}
/**
* Calcule les compteurs d'EmptyState (cross-tab, lancement global,
* départements/régions voisins) quand aucun résultat n'est trouvé.
*/
function useEmptyStateBreakdown({ loading, hasResults, tab, cityPostalCode, userPostalCode }) {
	const [crossTabCount, setCrossTabCount] = (0, import_react.useState)(null);
	const [launchModeCount, setLaunchModeCount] = (0, import_react.useState)(null);
	const [nearbyZones, setNearbyZones] = (0, import_react.useState)([]);
	const [nearbyRegions, setNearbyRegions] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		if (loading || hasResults) {
			setCrossTabCount(null);
			setLaunchModeCount(null);
			setNearbyZones([]);
			setNearbyRegions([]);
			return;
		}
		let cancelled = false;
		(async () => {
			try {
				const refDept = getDeptCode(cityPostalCode ?? userPostalCode);
				const refRegion = getRegionCode(refDept);
				const [otherTabRes, sitsAllRes, missionsAllRes, breakdownRes] = await Promise.all([
					tab === "sits" ? supabase.from("public_small_missions").select("id", {
						count: "exact",
						head: true
					}) : supabase.from("sits").select("id", {
						count: "exact",
						head: true
					}).eq("status", "published"),
					supabase.from("sits").select("id", {
						count: "exact",
						head: true
					}).eq("status", "published"),
					supabase.from("public_small_missions").select("id", {
						count: "exact",
						head: true
					}),
					tab === "sits" ? supabase.from("sits").select("user_id").eq("status", "published").limit(500) : supabase.from("public_small_missions").select("postal_code").limit(500)
				]);
				if (cancelled) return;
				setCrossTabCount(otherTabRes.count ?? 0);
				setLaunchModeCount((sitsAllRes.count ?? 0) + (missionsAllRes.count ?? 0));
				const breakdownRows = (breakdownRes.data || []).slice();
				if (tab === "sits") {
					const ownerIds = Array.from(new Set(breakdownRows.map((r) => r.user_id).filter(Boolean)));
					if (ownerIds.length > 0) {
						const { data: ownerProfs } = await supabase.from("public_profiles").select("id, postal_code").in("id", ownerIds);
						const ownerMap = /* @__PURE__ */ new Map();
						(ownerProfs ?? []).forEach((p) => ownerMap.set(p.id, { postal_code: p.postal_code }));
						breakdownRows.forEach((r) => {
							r.owner = r.user_id ? ownerMap.get(r.user_id) ?? null : null;
						});
					}
				}
				const deptAgg = /* @__PURE__ */ new Map();
				const regionAgg = /* @__PURE__ */ new Map();
				for (const row of breakdownRows) {
					const cp = row?.postal_code || row?.owner?.postal_code || null;
					const dept = getDeptCode(cp);
					if (!dept) continue;
					const region = getRegionCode(dept);
					if (!region) continue;
					if (refDept && dept === refDept) continue;
					deptAgg.set(dept, (deptAgg.get(dept) || 0) + 1);
					regionAgg.set(region, (regionAgg.get(region) || 0) + 1);
				}
				const topDepts = Array.from(deptAgg.entries()).map(([deptCode, count]) => {
					const regionCode = getRegionCode(deptCode) || "";
					return {
						deptCode,
						deptName: DEPT_NAMES[deptCode] || deptCode,
						regionCode,
						regionName: getRegionName(deptCode) || "",
						count
					};
				}).sort((a, b) => b.count - a.count).slice(0, 4);
				const topRegions = Array.from(regionAgg.entries()).filter(([code]) => !refRegion || code !== refRegion).map(([regionCode, count]) => ({
					regionCode,
					regionName: getRegionName(getDeptsInRegion(regionCode)[0] || null) || regionCode,
					count
				})).sort((a, b) => b.count - a.count).slice(0, 4);
				setNearbyZones(topDepts);
				setNearbyRegions(topRegions);
			} catch {
				if (!cancelled) {
					setCrossTabCount(0);
					setLaunchModeCount(0);
					setNearbyZones([]);
					setNearbyRegions([]);
				}
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [
		loading,
		hasResults,
		tab,
		cityPostalCode,
		userPostalCode
	]);
	return {
		crossTabCount,
		launchModeCount,
		nearbyZones,
		nearbyRegions
	};
}
/**
* Encapsule la création d'alerte depuis la recherche
* (state + appel RPC + toasts d'erreur, snap rayon, fallback INVALID_RADIUS).
*/
function useSearchAlert({ city, cityPostalCode, userPostalCode, radius, setRadius, zoneMode = "radius", resetKeys, visitorSignupUrl = null, homeCity = null, declaredRadiusKm = null }) {
	const [alertCreated, setAlertCreated] = (0, import_react.useState)(false);
	const [isCreatingAlert, setIsCreatingAlert] = (0, import_react.useState)(false);
	const { toast } = useToast();
	const navigate = useNavigate$1();
	(0, import_react.useEffect)(() => {
		setAlertCreated(false);
	}, resetKeys);
	const createConfiguredAlert = async () => {
		if (zoneMode === "france" || zoneMode === "radius") {
			const place = (city || homeCity || "").trim();
			const usedRadius = zoneMode === "france" ? proposedAlertRadius(declaredRadiusKm) : searchAlertRadius(radius[0]);
			const { data: existing } = await supabase.from("alert_preferences").select("id").eq("active", true).eq("zone_type", "rayon").eq("radius_km", usedRadius).contains("alert_types", ["gardes"]).limit(1);
			if (existing && existing.length > 0) return {
				error: { message: "DOUBLON" },
				usedRadius,
				label: `${usedRadius} km`
			};
			const { error } = await supabase.rpc("create_alert_preference", {
				p_label: place ? `Gardes · ${place} · ${usedRadius} km` : `Gardes · ${usedRadius} km de chez moi`,
				p_zone_type: "rayon",
				p_city: place || null,
				p_postal_code: (city ? cityPostalCode : userPostalCode) ?? null,
				p_radius_km: usedRadius,
				p_departement: null,
				p_region_code: null,
				p_alert_types: ["gardes"],
				p_heure_envoi: "08:00",
				p_frequence: "quotidien"
			});
			return {
				error,
				usedRadius,
				label: `${usedRadius} km`
			};
		}
		if (zoneMode === "dept") {
			const deptCode = getDeptCode(cityPostalCode ?? userPostalCode ?? null);
			if (!deptCode) return {
				error: { message: "INVALID_DEPARTMENT" },
				usedRadius: null,
				label: "département"
			};
			const { data: existing } = await supabase.from("alert_preferences").select("id").eq("active", true).eq("zone_type", "departement").eq("departement", deptCode).contains("alert_types", ["gardes"]).limit(1);
			if (existing && existing.length > 0) return {
				error: { message: "DOUBLON" },
				usedRadius: null,
				label: `département ${deptCode}`
			};
			const { error } = await supabase.rpc("create_alert_preference", {
				p_label: `Gardes · Département ${deptCode}`,
				p_zone_type: "departement",
				p_city: null,
				p_postal_code: null,
				p_radius_km: null,
				p_departement: deptCode,
				p_region_code: null,
				p_alert_types: ["gardes"],
				p_heure_envoi: "08:00",
				p_frequence: "quotidien"
			});
			return {
				error,
				usedRadius: null,
				label: `département ${deptCode}`
			};
		}
		if (!city) return {
			error: { message: "INVALID_CITY" },
			usedRadius: null,
			label: "ville"
		};
		const usedRadius = snapToAllowedRadius(Math.max(radius[0], 100));
		const { error } = await supabase.rpc("create_alert_from_search", {
			p_city: city,
			p_postal_code: cityPostalCode ?? null,
			p_radius_km: usedRadius
		});
		return {
			error,
			usedRadius,
			label: `${city} (${usedRadius} km)`
		};
	};
	const handleCreateAlert = async () => {
		if (visitorSignupUrl) {
			navigate(visitorSignupUrl);
			return;
		}
		if (alertCreated || isCreatingAlert) return;
		setIsCreatingAlert(true);
		const { error, usedRadius, label } = await createConfiguredAlert();
		setIsCreatingAlert(false);
		if (error) {
			const msg = error.message || "";
			if (msg.includes("DOUBLON")) {
				toast({
					title: "Vous avez déjà cette alerte",
					description: "Une alerte identique existe déjà pour cette zone."
				});
				setAlertCreated(true);
			} else if (msg.includes("MAX_ZONES") || msg.includes("Maximum 3")) toast({
				variant: "destructive",
				title: "Maximum atteint",
				description: "Vous avez déjà 3 alertes actives. Supprimez-en une dans vos paramètres.",
				action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToastAction, {
					altText: "Gérer mes alertes",
					onClick: () => navigate("/settings"),
					children: "Gérer"
				})
			});
			else if (msg.includes("INVALID_CITY")) toast({
				variant: "destructive",
				title: "Ville requise",
				description: "Sélectionnez une ville avant de créer une alerte."
			});
			else if (msg.includes("INVALID_DEPARTMENT")) toast({
				variant: "destructive",
				title: "Département indisponible",
				description: "Sélectionnez une ville avec code postal avant de créer cette alerte."
			});
			else if (msg.includes("INVALID_RADIUS")) toast({
				variant: "destructive",
				title: "Rayon non disponible",
				description: "Choisissez un rayon parmi 5, 15, 30, 50 ou 100 km, puis réessayez."
			});
			else toast({
				variant: "destructive",
				title: "Erreur",
				description: "Une erreur est survenue. Veuillez réessayer."
			});
		} else {
			toast({
				title: "Alerte créée",
				description: usedRadius ? `Zone enregistrée. Les nouvelles gardes à moins de ${usedRadius} km de chez vous arrivent par email, dès leur publication.` : `Zone enregistrée. Les nouvelles gardes sur ${label} arrivent par email, dès leur publication.`,
				action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToastAction, {
					altText: "Personnaliser",
					onClick: () => navigate("/settings"),
					children: "Personnaliser"
				})
			});
			setAlertCreated(true);
		}
	};
	return {
		alertCreated,
		isCreatingAlert,
		handleCreateAlert
	};
}
/** Point du profil (latitude, longitude), null s'il manque ou vaut 0, 0. */
function profilePoint(p) {
	const lat = typeof p?.latitude === "number" ? p.latitude : Number(p?.latitude);
	const lng = typeof p?.longitude === "number" ? p.longitude : Number(p?.longitude);
	if (p?.latitude == null || p?.longitude == null || !Number.isFinite(lat) || !Number.isFinite(lng)) return null;
	if (lat === 0 && lng === 0) return null;
	if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
	return {
		lat,
		lng
	};
}
/**
* Charge le profil utilisateur + sitter_profile pour pré-remplir
* la ville, les coordonnées et calculer l'éligibilité sitter.
*/
function useSearchUserProfile({ userId, setUserCity, setUserPostalCode, setSitterProfile, setUserCoords, setUserCompletedSits, setSitterEligible, setCity, setCityInput, canPrefillCity, onSettled }) {
	(0, import_react.useEffect)(() => {
		if (!userId) return;
		let cancelled = false;
		(async () => {
			const profileP = fetchMyProfile(userId);
			const restP = Promise.all([
				fetchMySitterProfile(userId),
				supabase.from("applications").select("id, sit:sits!inner(status)").eq("sitter_id", userId).eq("status", "accepted"),
				supabase.from("reviews").select("overall_rating").eq("reviewee_id", userId).eq("published", true)
			]);
			const profileRes = await profileP.catch(() => {
				if (!cancelled) onSettled?.();
				return { data: null };
			});
			if (cancelled) return;
			const uc = profileRes.data?.city || "";
			setUserCity(uc);
			setUserPostalCode(profileRes.data?.postal_code || null);
			if (uc) {
				if (canPrefillCity ? canPrefillCity() : true) {
					setCity(uc);
					setCityInput(uc);
				}
				const coords = profilePoint(profileRes.data) ?? await geocodeCity(uc).catch(() => null);
				if (!cancelled && coords) setUserCoords(coords);
			}
			if (!cancelled) onSettled?.();
			const [spRes, eligRes, reviewsRes] = await restP;
			if (cancelled) return;
			setSitterProfile(spRes.data);
			const completedSits = (eligRes.data || []).filter((a) => a.sit?.status === "completed").length;
			setUserCompletedSits(completedSits);
			const reviews = reviewsRes.data || [];
			const avgRating = reviews.length > 0 ? reviews.reduce((s, r) => s + r.overall_rating, 0) / reviews.length : 0;
			const verified = profileRes.data?.identity_verified || false;
			setSitterEligible(completedSits >= 3 && avgRating >= 4.7 && verified);
		})();
		return () => {
			cancelled = true;
		};
	}, [userId]);
}
var SearchMapView = lazyWithRetry(() => import("./SearchMapView-DKBYmvTl.mjs"), "SearchMapView");
/** Clé d'un lieu de garde : commune, pays et département (Montreuil 93 / 62). */
var sitCoordsKey = (s) => {
	const k0 = sitGeocodeKeyString(s);
	return k0 ? `${k0}::${resolveSitPlace(s).dept ?? ""}` : null;
};
/**
* Coordonnées vérifiées des lieux de garde (lot L1) : commune géocodée, point
* retenu seulement si son département est celui du lieu. Les appels d'un même
* instant partent groupés (geocodeCity, lot H3).
*/
async function locateSitPlaces(items, allowNetwork = true) {
	const run = startLocateSitPlaces(items, allowNetwork);
	await run.done;
	return run.coordsByKey;
}
/**
* Lot perf 9 : même règle que locateSitPlaces, sans attendre le réseau.
* coordsByKey se remplit au fil des réponses ; done se résout quand tous les
* lieux à chercher ont répondu (jamais de rejet).
*/
function startLocateSitPlaces(items, allowNetwork = true) {
	const coordsByKey = /* @__PURE__ */ new Map();
	const keys = /* @__PURE__ */ new Map();
	items.forEach((s) => {
		const g = sitGeocodeKey(s);
		const k = sitCoordsKey(s);
		if (!g || !k || coordsByKey.has(k)) return;
		const point = profilePlacePoint(s);
		if (point) {
			coordsByKey.set(k, point);
			keys.delete(k);
			return;
		}
		keys.set(k, {
			...g,
			place: resolveSitPlace(s)
		});
	});
	if (!allowNetwork || keys.size === 0) return {
		coordsByKey,
		done: Promise.resolve(),
		frenchDone: Promise.resolve()
	};
	const french = [];
	const all = [...keys.entries()].map(([k, g]) => {
		const job = (async () => {
			const c = await geocodeCity(g.city, g.country);
			if (!c) return;
			const check = g.place.country === "FR" && g.place.dept ? checkGeocodedPoint(g.place, await communeDeptFromCoords(c.lat, c.lng)) : "not_applicable";
			if (pointUsable(check)) coordsByKey.set(k, {
				lat: c.lat,
				lng: c.lng
			});
		})();
		if (!g.place.country || g.place.country === "FR") french.push(job);
		return job;
	});
	const settle = (jobs) => Promise.allSettled(jobs).then(() => void 0);
	return {
		coordsByKey,
		done: settle(all),
		frenchDone: settle(french)
	};
}
var animalChipToSpecies = {
	Chiens: "dog",
	Chats: "cat",
	Chevaux: "horse",
	Oiseaux: "bird",
	"Animaux de ferme": "farm_animal",
	NAC: "nac"
};
/**
* Lot RCH4 puis RCH10 : tranche de distance d'une garde (0 : moins de 30 km,
* 1 : de 30 à 100 km, 2 : au-delà ou distance inconnue).
*/
var distanceBandOf = (r) => typeof r.distance !== "number" ? 2 : r.distance < 30 ? 0 : r.distance <= 100 ? 1 : 2;
/** Lot RCH10 : nombre de colonnes de la grille des gardes (sm 2, lg 3, xl 4). */
function useGridColumns() {
	const read = () => {
		if (typeof window === "undefined" || !window.matchMedia) return 1;
		if (window.matchMedia("(min-width: 1280px)").matches) return 4;
		if (window.matchMedia("(min-width: 1024px)").matches) return 3;
		if (window.matchMedia("(min-width: 640px)").matches) return 2;
		return 1;
	};
	const [cols, setCols] = (0, import_react.useState)(read);
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined" || !window.matchMedia) return;
		const queries = [
			"(min-width: 1280px)",
			"(min-width: 1024px)",
			"(min-width: 640px)"
		].map((q) => window.matchMedia(q));
		const onChange = () => setCols(read());
		queries.forEach((m) => m.addEventListener?.("change", onChange));
		return () => queries.forEach((m) => m.removeEventListener?.("change", onChange));
	}, []);
	return cols;
}
var SearchSitter = ({ mode = "internal", onShownListChange, seedCardsHtml } = {}) => {
	const isPublic = mode === "public";
	const { user, loading: authLoading } = useAuth();
	const { hasAccess } = useSubscriptionAccess();
	const isMobile = useIsMobile();
	const { t } = useTranslation();
	const navigate = useNavigate$1();
	const [searchParams, setSearchParams] = useSearchParams();
	const [tab, setTab] = (0, import_react.useState)("sits");
	const [missionSubTab, setMissionSubTab] = (0, import_react.useState)("published");
	const [missionTypeFilter, setMissionTypeFilter] = (0, import_react.useState)("all");
	const [missionCategoryFilter, setMissionCategoryFilter] = (0, import_react.useState)("all");
	const [rawAvailableMembers, setRawAvailableMembers] = (0, import_react.useState)([]);
	const [city, setCity] = (0, import_react.useState)(() => searchParams.get("ville") || "");
	const [radius, setRadius] = (0, import_react.useState)(() => {
		const r = parseInt(searchParams.get("rayon") || "", 10);
		return [Number.isFinite(r) && r > 0 && r <= 200 ? r : 15];
	});
	const [zoneMode, setZoneMode] = (0, import_react.useState)(() => {
		if (typeof window === "undefined") return "radius";
		const urlZone = searchParams.get("zone");
		if (urlZone === "radius" || urlZone === "dept" || urlZone === "region" || urlZone === "france") return urlZone;
		if (searchParams.get("rayon")) return "radius";
		return "france";
	});
	const [densityCounts, setDensityCounts] = (0, import_react.useState)({
		radius: 0,
		dept: 0,
		region: 0,
		france: 0
	});
	const gestureRef = (0, import_react.useRef)(null);
	const noteGesture = (name) => {
		gestureRef.current = {
			name,
			at: typeof performance_default !== "undefined" ? performance_default.now() : 0
		};
	};
	const setZoneModeByUser = (m) => {
		noteGesture(`zone_${m}`);
		setZoneMode(m);
	};
	const setRadiusByUser = (v) => {
		noteGesture("radius");
		setRadius(v);
	};
	const [userPostalCode, setUserPostalCode] = (0, import_react.useState)(null);
	const [startDate, setStartDate] = (0, import_react.useState)(() => searchParams.get("debut") || "");
	const [endDate, setEndDate] = (0, import_react.useState)(() => searchParams.get("fin") || "");
	const [animalTypes, setAnimalTypes] = (0, import_react.useState)(() => {
		const a = searchParams.get("animaux");
		return a ? a.split(",").map((s) => s.trim()).filter(Boolean) : [];
	});
	const [housingTypes, setHousingTypes] = (0, import_react.useState)([]);
	const [duration, setDuration] = (0, import_react.useState)("all");
	const [verifiedOnly, setVerifiedOnly] = (0, import_react.useState)(false);
	const [withPhotosOnly, setWithPhotosOnly] = (0, import_react.useState)(false);
	const [visibleCount, setVisibleCount] = (0, import_react.useState)(12);
	const [emergencyOnly, setEmergencyOnly] = (0, import_react.useState)(searchParams.get("emergency") === "true");
	const testDemoMode = searchParams.get("testDemos") === "1";
	const [demoCheckHistory, setDemoCheckHistory] = (0, import_react.useState)([]);
	const [sort, setSort] = (0, import_react.useState)(() => {
		const s = searchParams.get("tri");
		return s === "recent" || s === "rating" || s === "closest" ? s : "closest";
	});
	const [viewMode, setViewMode] = (0, import_react.useState)("list");
	const [distanceBand, setDistanceBand] = (0, import_react.useState)(null);
	const gridColumns = useGridColumns();
	const [cityPostalCode, setCityPostalCode] = (0, import_react.useState)(null);
	const [rawResults, setRawResults] = (0, import_react.useState)([]);
	const rawResultsRef = (0, import_react.useRef)(rawResults);
	rawResultsRef.current = rawResults;
	const locatingMapRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (viewMode !== "map") return;
		const items = deferredMapItemsRef.current;
		if (!items || items.length === 0 || locatingMapRef.current === items) return;
		locatingMapRef.current = items;
		locateSitPlaces(items).then((coordsByKey) => {
			if (locatingMapRef.current === items) locatingMapRef.current = null;
			if (rawResultsRef.current !== items || deferredMapItemsRef.current !== items) return;
			deferredMapItemsRef.current = null;
			const coordsMap = /* @__PURE__ */ new Map();
			items.forEach((sit) => {
				const k = sitCoordsKey(sit);
				const co = k ? coordsByKey.get(k) : null;
				if (co) coordsMap.set(sit.id, co);
			});
			setResultCoords(coordsMap);
		});
	}, [viewMode, rawResults]);
	const [resultCoords, setResultCoords] = (0, import_react.useState)(/* @__PURE__ */ new Map());
	const deferredMapItemsRef = (0, import_react.useRef)(null);
	const [searching, setLoading] = (0, import_react.useState)(false);
	const [nearestPool, setNearestPool] = (0, import_react.useState)([]);
	const nearestRefDeptRef = (0, import_react.useRef)(null);
	const retierNearest = (list, dept) => list.map((s) => ({
		...s,
		nearestTier: nearestTierOf(s.locationDept, dept)
	}));
	const [searchError, setSearchError] = (0, import_react.useState)(null);
	const [resultsTruncated, setResultsTruncated] = (0, import_react.useState)(false);
	const [userCity, setUserCity] = (0, import_react.useState)("");
	const [profileSettled, setProfileSettled] = (0, import_react.useState)(false);
	const [userCoords, setUserCoords] = (0, import_react.useState)(null);
	const [sitterEligible, setSitterEligible] = (0, import_react.useState)(false);
	const [userCompletedSits, setUserCompletedSits] = (0, import_react.useState)(0);
	const [sitterProfile, setSitterProfile] = (0, import_react.useState)(null);
	const searchTimeoutRef = (0, import_react.useRef)(null);
	const initialLoadDone = (0, import_react.useRef)(false);
	const searchGenRef = (0, import_react.useRef)(0);
	const [deptCountsPending, setDeptCountsPending] = (0, import_react.useState)(false);
	const [intlCount, setIntlCount] = (0, import_react.useState)(0);
	const [intlCounts, setIntlCounts] = (0, import_react.useState)([]);
	const [geocodeFailedCity, setGeocodeFailedCity] = (0, import_react.useState)(null);
	const [unlocatedCount, setUnlocatedCount] = (0, import_react.useState)(0);
	const [zoneRefMissing, setZoneRefMissing] = (0, import_react.useState)(false);
	const [appliedZone, setAppliedZone] = (0, import_react.useState)("france");
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		(async () => {
			try {
				const rows = await fetchIntlOpenSits();
				if (!cancelled) {
					setIntlCount(rows.length);
					setIntlCounts(intlCountryCounts(rows));
				}
			} catch (e) {
				console.error("[SearchSitter] intl count", e);
				if (!cancelled) setIntlCount(null);
			}
		})();
		return () => {
			cancelled = true;
		};
	}, []);
	const [editingCity, setEditingCity] = (0, import_react.useState)(false);
	const [cityInput, setCityInput] = (0, import_react.useState)("");
	const [citySuggestions, setCitySuggestions] = (0, import_react.useState)([]);
	const cityTouchedRef = (0, import_react.useRef)(!!searchParams.get("ville"));
	const [mobileFiltersOpen, setMobileFiltersOpen] = (0, import_react.useState)(false);
	const [filterSheetOpen, setFilterSheetOpen] = (0, import_react.useState)(false);
	const [environments, setEnvironments] = (0, import_react.useState)([]);
	const envOptions = ENVIRONMENTS.map(({ key, label }) => ({
		key,
		label
	}));
	const activeFiltersCount = housingTypes.length + environments.length + (verifiedOnly ? 1 : 0) + (withPhotosOnly ? 1 : 0) + animalTypes.length + (startDate ? 1 : 0) + (endDate ? 1 : 0) + (duration !== "all" ? 1 : 0) + (emergencyOnly ? 1 : 0);
	const hasActiveFilters = activeFiltersCount > 0;
	const citySearchTimeout = (0, import_react.useRef)(null);
	const handleCityInputChange = (val) => {
		cityTouchedRef.current = true;
		setCityInput(val);
		if (citySearchTimeout.current) clearTimeout(citySearchTimeout.current);
		const q = normalize(val);
		if (q.length < 2) {
			setCitySuggestions([]);
			return;
		}
		citySearchTimeout.current = setTimeout(async () => {
			try {
				const url = /^\d{5}$/.test(q) ? `https://geo.api.gouv.fr/communes?codePostal=${encodeURIComponent(q)}&fields=nom,codesPostaux&limit=8` : `https://geo.api.gouv.fr/communes?nom=${encodeURIComponent(q)}&fields=nom,codesPostaux&boost=population&limit=8`;
				const data = await (await fetch(url)).json();
				const rank = (nom) => {
					const n = normalize(nom);
					if (n === q) return 0;
					if (n.startsWith(q)) return 1;
					if (n.includes(q)) return 2;
					return 3;
				};
				const sorted = (data || []).map((c, i) => ({
					c,
					i,
					r: rank(c.nom)
				})).sort((a, b) => a.r - b.r || a.i - b.i).map(({ c }) => c);
				setCitySuggestions(sorted);
			} catch {
				setCitySuggestions([]);
			}
		}, 250);
	};
	const handleCitySelect = (name, postalCode) => {
		noteGesture("city");
		cityTouchedRef.current = true;
		setCityInput(name);
		setCity(name);
		setCityPostalCode(postalCode ?? null);
		setCitySuggestions([]);
		setEditingCity(false);
	};
	const deptToRefPostalCode = (dept) => {
		if (dept === "2A") return "20000";
		if (dept === "2B") return "20200";
		if (dept.startsWith("97")) return `${dept}00`;
		return `${dept}000`;
	};
	const extractDeptCodeFromInput = (raw) => {
		const v = raw.trim().toUpperCase().replace(/\s+/g, "");
		if (/^2[AB]$/.test(v)) return v;
		if (/^2[AB]\d{3}$/.test(v)) return v.slice(0, 2);
		if (/^\d{5}$/.test(v)) {
			if (v.startsWith("97") || v.startsWith("98")) return v.slice(0, 3);
			if (v.startsWith("20")) return parseInt(v.slice(2), 10) < 200 ? "2A" : "2B";
			return v.slice(0, 2);
		}
		if (/^\d{1,3}$/.test(v)) {
			const n = parseInt(v, 10);
			if (n >= 1 && n <= 95 || n >= 971 && n <= 976) return v.length === 1 ? `0${v}` : v;
		}
		return null;
	};
	const primaryDeptCode = extractDeptCodeFromInput(cityInput);
	const deptSuggestions = (() => {
		const q = normalize(cityInput.trim());
		if (q.length < 2 && !primaryDeptCode) return [];
		const matches = [];
		const seen = /* @__PURE__ */ new Set();
		if (primaryDeptCode && DEPT_NAMES[primaryDeptCode]) {
			matches.push({
				code: primaryDeptCode,
				name: DEPT_NAMES[primaryDeptCode],
				isPrimary: true
			});
			seen.add(primaryDeptCode);
		}
		Object.entries(DEPT_NAMES).forEach(([code, name]) => {
			if (seen.has(code)) return;
			const nName = normalize(name);
			if (code.toLowerCase().startsWith(q) || nName.includes(q)) {
				matches.push({
					code,
					name
				});
				seen.add(code);
			}
		});
		return matches.slice(0, 4);
	})();
	const regionSuggestions = (() => {
		const q = normalize(cityInput.trim());
		if (q.length < 2) return [];
		return Object.entries(REGION_NAMES).filter(([, name]) => normalize(name).includes(q)).slice(0, 3).map(([code, name]) => ({
			code,
			name
		}));
	})();
	const handleDeptSelect = (deptCode) => {
		noteGesture("dept");
		cityTouchedRef.current = true;
		const name = DEPT_NAMES[deptCode] || deptCode;
		const refCp = deptToRefPostalCode(deptCode);
		setCityInput(`${deptCode} · ${name}`);
		setCity(name);
		setCityPostalCode(refCp);
		setCitySuggestions([]);
		setZoneMode("dept");
		setEditingCity(false);
	};
	const handleRegionSelect = (regionCode) => {
		noteGesture("region");
		cityTouchedRef.current = true;
		const name = REGION_NAMES[regionCode] || regionCode;
		const firstDept = Object.entries(DEPT_TO_REGION).find(([, r]) => r === regionCode)?.[0];
		const refCp = firstDept ? deptToRefPostalCode(firstDept) : null;
		setCityInput(name);
		setCity(name);
		setCityPostalCode(refCp);
		setCitySuggestions([]);
		setZoneMode("region");
		setEditingCity(false);
	};
	const handleGeolocation = () => {
		if (!navigator.geolocation) return;
		navigator.geolocation.getCurrentPosition(async (pos) => {
			noteGesture("geolocation");
			const coords = {
				lat: pos.coords.latitude,
				lng: pos.coords.longitude
			};
			setUserCoords(coords);
			try {
				const data = await (await fetch(`https://geo.api.gouv.fr/communes?lat=${coords.lat}&lon=${coords.lng}&fields=nom&limit=1`)).json();
				if (data?.[0]?.nom) {
					cityTouchedRef.current = true;
					setCityInput(data[0].nom);
					setCity(data[0].nom);
					setUserCity(data[0].nom);
				}
			} catch {}
			setEditingCity(false);
		});
	};
	useSearchUserProfile({
		userId: user?.id,
		setUserCity,
		setUserPostalCode,
		setSitterProfile,
		setUserCoords,
		setUserCompletedSits,
		setSitterEligible,
		setCity,
		setCityInput,
		canPrefillCity: () => !cityTouchedRef.current,
		onSettled: () => setProfileSettled(true)
	});
	(0, import_react.useEffect)(() => {
		if (!editingCity) return;
		setCityInput(city);
		setCitySuggestions([]);
	}, [editingCity]);
	const [firstSearchSettled, setFirstSearchSettled] = (0, import_react.useState)(false);
	const loading = searching || !firstSearchSettled;
	const doSearch = (0, import_react.useCallback)(async () => {
		const gen = ++searchGenRef.current;
		try {
			setLoading(true);
			setSearchError(null);
			setResultsTruncated(false);
			setDeptCountsPending(false);
			const sitBase = tab === "sits" ? takeOrLoadSitBase() : null;
			let searchCoords = userCoords;
			setGeocodeFailedCity(null);
			if (city && city !== userCity) {
				const coords = await geocodeCity(city);
				if (coords) searchCoords = coords;
				else {
					searchCoords = null;
					setGeocodeFailedCity(city);
				}
			}
			if (tab === "sits" && sitBase) await searchSits(searchCoords, sitBase, startRefDept(searchCoords), gen);
			else if (missionSubTab === "members") await searchAvailableMembers(searchCoords);
			else await searchMissions(searchCoords);
		} catch {
			setSearchError("La recherche n'a pas abouti.");
		} finally {
			if (searchGenRef.current === gen) settledGenRef.current = gen;
			setLoading(false);
			setFirstSearchSettled(true);
		}
	}, [
		tab,
		missionSubTab,
		city,
		radius,
		zoneMode,
		startDate,
		endDate,
		userCoords,
		userCity,
		userPostalCode
	]);
	(0, import_react.useEffect)(() => {
		if (!initialLoadDone.current) return;
		if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
		searchTimeoutRef.current = setTimeout(() => {
			const inputs = currentSearchInputs();
			const key = searchKey(inputs);
			const gesture = gestureRef.current;
			gestureRef.current = null;
			if (key === lastSearchKeyRef.current) {
				sameKeyRef.current += 1;
				setViewExtra({ same_key: sameKeyRef.current });
				return;
			}
			const prev = lastSearchInputsRef.current;
			let motif = prev ? triggerMotif(diffSearchInputs(prev, inputs)) : "";
			if (firstSearchAsVisitorRef.current && user) {
				firstSearchAsVisitorRef.current = false;
				motif = motif ? `auth+${motif}` : "auth";
			}
			recordSearchLaunch(inputs, motif || "other");
			if (gesture) {
				pendingGestureRef.current = {
					name: gesture.name,
					at: gesture.at,
					gen: searchGenRef.current + 1
				};
				setViewExtra({ gesture: gesture.name });
			}
			doSearch();
		}, 400);
		return () => {
			if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
		};
	}, [doSearch]);
	const sortResults = (items, sortBy) => {
		const sorted = [...items];
		if (sortBy === "closest") sorted.sort((a, b) => (a.distance ?? 9999) - (b.distance ?? 9999));
		else if (sortBy === "recent") sorted.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
		else if (sortBy === "rating") sorted.sort((a, b) => parseFloat(b.avgRating || "0") - parseFloat(a.avgRating || "0"));
		sorted.sort((a, b) => Number(!!a.isAssigned || !!a.isCompleted || !!a.isPast) - Number(!!b.isAssigned || !!b.isCompleted || !!b.isPast));
		sorted.sort((a, b) => Number(!!a.isCompleted || !!a.isPast) - Number(!!b.isCompleted || !!b.isPast));
		return sorted;
	};
	const handleSortChange = (newSort) => {
		setSort(newSort);
	};
	const applySitClientFilters = (list) => {
		let final = list.slice();
		if (housingTypes.length > 0) final = final.filter((s) => housingTypes.includes(s.property?.type));
		if (withPhotosOnly) final = final.filter((s) => sitHasPhotos(s));
		if (duration !== "all") final = final.filter((s) => {
			if (!s.start_date || !s.end_date) return true;
			const days = daysBetween(s.start_date, s.end_date) ?? 0;
			switch (duration) {
				case "short": return days < 7;
				case "medium": return days >= 7 && days <= 21;
				case "long": return days > 21;
				default: return true;
			}
		});
		if (emergencyOnly) final = final.filter((s) => s.is_urgent === true);
		if (verifiedOnly) final = final.filter((s) => s.owner?.identity_verified);
		if (animalTypes.length > 0) {
			const wantedSpecies = animalTypes.map((a) => animalChipToSpecies[a]).filter(Boolean);
			final = final.filter((s) => (s.pets || []).some((p) => wantedSpecies.includes(p.species)));
		}
		if (environments.length > 0) final = final.filter((item) => {
			return toEnvKeys(item.environments || []).some((e) => environments.includes(e));
		});
		return final;
	};
	const isInactiveSit = (r) => !!(r.isAssigned || r.isCompleted || r.isPast);
	const nearestFiltered = (0, import_react.useMemo)(() => tab === "sits" && appliedZone === "radius" ? applySitClientFilters(nearestPool).filter((s) => !isInactiveSit(s)) : [], [
		tab,
		appliedZone,
		nearestPool,
		housingTypes,
		withPhotosOnly,
		duration,
		emergencyOnly,
		verifiedOnly,
		animalTypes,
		environments
	]);
	const results = (0, import_react.useMemo)(() => {
		if (tab === "sits") {
			let final = applySitClientFilters(rawResults).filter((s) => !isInactiveSit(s));
			final = sortResults(final, sort);
			const realCount = final.length;
			final.filter((s) => !isInactiveSit(s)).length < 3 && nearestFiltered.length;
			const demoCadence = realCount === 0 ? 3 : realCount <= 3 ? 99 : 6;
			return interleaveDemos(final, DEMO_SITS.slice(0, 0), demoCadence);
		}
		if (missionSubTab === "members") return [];
		let final = rawResults.slice();
		if (missionTypeFilter !== "all") final = final.filter((m) => (m.mission_type ?? "besoin") === missionTypeFilter);
		if (missionCategoryFilter !== "all") final = final.filter((m) => m.category === missionCategoryFilter);
		if (verifiedOnly) final = final.filter((m) => m.owner?.identity_verified);
		if (sort === "closest") final.sort((a, b) => (a.distance ?? 9999) - (b.distance ?? 9999));
		else if (sort === "recent") final.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
		return interleaveDemos(final, DEMO_MISSIONS, 3);
	}, [
		tab,
		missionSubTab,
		rawResults,
		housingTypes,
		withPhotosOnly,
		duration,
		emergencyOnly,
		verifiedOnly,
		animalTypes,
		isPublic,
		environments,
		sort,
		missionTypeFilter,
		missionCategoryFilter,
		nearestFiltered
	]);
	const ownerGrades = usePublicGrades(tab === "sits" ? results.map((r) => r?.user_id) : []);
	const nearestShown = (0, import_react.useMemo)(() => {
		if (nearestFiltered.length === 0) return [];
		return results.filter((r) => !r.is_demo && !isInactiveSit(r)).length < 3 ? nearestFiltered.slice(0, 6) : [];
	}, [nearestFiltered, results]);
	const bandsAvailable = tab === "sits" && appliedZone === "france" && results.some((r) => !r.is_demo && typeof r.distance === "number");
	const bandLabels = [
		t("search_results.band_near"),
		t("search_results.band_mid"),
		t("search_results.band_far")
	];
	(0, import_react.useEffect)(() => {
		if (!bandsAvailable && distanceBand !== null) setDistanceBand(null);
	}, [bandsAvailable, distanceBand]);
	const mapResults = (0, import_react.useMemo)(() => bandsAvailable && distanceBand !== null ? results.filter((r) => distanceBandOf(r) === distanceBand) : results, [
		bandsAvailable,
		distanceBand,
		results
	]);
	const lastListKeyRef = (0, import_react.useRef)("");
	(0, import_react.useEffect)(() => {
		if (!onShownListChange) return;
		let state;
		if (!firstSearchSettled || loading) state = {
			status: "loading",
			items: []
		};
		else if (searchError) state = {
			status: "error",
			items: []
		};
		else {
			const real = tab === "sits" ? mapResults.filter((r) => !r.is_demo) : [];
			const isInactive = (r) => r.isAssigned || r.isCompleted || r.isPast;
			state = {
				status: "ready",
				items: [...real.filter((r) => !isInactive(r)).slice(0, visibleCount), ...real.filter(isInactive)].map((r) => ({
					id: r.id,
					path: sitPath(r),
					title: r.title ?? null,
					place: itemListPlace(r),
					species: itemListSpecies(r)
				}))
			};
		}
		const key = state.status + JSON.stringify(state.items);
		if (key === lastListKeyRef.current) return;
		lastListKeyRef.current = key;
		onShownListChange(state);
	}, [
		firstSearchSettled,
		loading,
		searchError,
		tab,
		results,
		mapResults,
		visibleCount,
		onShownListChange
	]);
	(0, import_react.useEffect)(() => {
		if (!firstSearchSettled || loading) return;
		endBootListings();
		if (searchError) {
			skipMilestones("error");
			return;
		}
		if (tab !== "sits") {
			skipMilestones("other_tab");
			return;
		}
		const radiusCount = results.filter((r) => !r.is_demo).length;
		const realCount = radiusCount > 0 ? radiusCount : nearestShown.length;
		const at = typeof performance_default !== "undefined" ? performance_default.now() : 0;
		const extra = {
			with_point: !!(city || userCoords),
			sits_loaded: rawResults.length,
			searches: searchGenRef.current,
			card_source: radiusCount > 0 ? "radius" : "nearest",
			...searchPhasesRef.current
		};
		markMilestone("FIRST_RESULT", extra, at, { attr: { outcome: realCount > 0 ? "cards" : "empty" } });
		const pending = pendingGestureRef.current;
		if (pending && settledGenRef.current >= pending.gen) {
			pendingGestureRef.current = null;
			if (realCount > 0) markMilestone("GESTURE_CARD", {
				gesture: pending.name,
				sits_loaded: rawResults.length
			}, at, { since: pending.at });
		}
		if (realCount === 0) {
			skipMilestones("empty");
			return;
		}
		markMilestone("FIRST_CARD", extra, at);
	}, [
		tab,
		firstSearchSettled,
		loading,
		searchError,
		results,
		rawResults.length,
		city,
		userCoords,
		nearestShown
	]);
	const availableMembers = (0, import_react.useMemo)(() => {
		if (!(tab === "missions" && missionSubTab === "members")) return [];
		let items = rawAvailableMembers.slice();
		const catToSkill = {
			garden: "jardin",
			animals: "animaux",
			skills: "competences",
			house: "coups_de_main"
		};
		if (missionCategoryFilter !== "all") {
			const skillKey = catToSkill[missionCategoryFilter];
			items = items.filter((m) => m.skill_categories?.includes(skillKey));
		}
		if (sort === "closest") items.sort((a, b) => (a.distance ?? 9999) - (b.distance ?? 9999));
		else if (sort === "rating") items.sort((a, b) => parseFloat(b.avgRating || "0") - parseFloat(a.avgRating || "0"));
		const skillRank = (m) => {
			const hasSpecificSkills = tokenizeSkillPhrases(m.custom_skills || []).length > 0 || tokenizeSkillPhrases(m.competences || []).length > 0 || !!m.specialty_label;
			const hasAvatar = !!m.avatar_url;
			if (hasSpecificSkills && hasAvatar) return 0;
			if (hasSpecificSkills) return 1;
			if (hasAvatar) return 2;
			return 3;
		};
		items.sort((a, b) => skillRank(a) - skillRank(b));
		if (missionCategoryFilter === "all" || missionCategoryFilter === "skills") items = interleaveDemos(items, DEMO_MEMBERS, 3);
		return items;
	}, [
		tab,
		missionSubTab,
		rawAvailableMembers,
		missionCategoryFilter,
		sort
	]);
	const hasShownList = firstSearchSettled && !searchError && (tab === "missions" && missionSubTab === "members" ? availableMembers.length > 0 : results.length > 0);
	const [keptList, setKeptList] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!loading) setKeptList(hasShownList);
	}, [loading, hasShownList]);
	const refreshing = loading && keptList;
	const listTopRef = (0, import_react.useRef)(null);
	const scrollOnResultRef = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (loading || !scrollOnResultRef.current) return;
		scrollOnResultRef.current = false;
		const el = listTopRef.current;
		if (el && typeof el.getBoundingClientRect === "function" && el.getBoundingClientRect().top < 0) el.scrollIntoView?.({ block: "start" });
	}, [loading]);
	const earlyBaseRef = (0, import_react.useRef)(null);
	const searchPhasesRef = (0, import_react.useRef)({});
	const lastSearchKeyRef = (0, import_react.useRef)(null);
	const lastSearchInputsRef = (0, import_react.useRef)(null);
	const triggersRef = (0, import_react.useRef)([]);
	const sameKeyRef = (0, import_react.useRef)(0);
	const firstSearchAsVisitorRef = (0, import_react.useRef)(false);
	const settledGenRef = (0, import_react.useRef)(0);
	const pendingGestureRef = (0, import_react.useRef)(null);
	const currentSearchInputs = () => ({
		tab,
		missionSubTab,
		city,
		radius,
		zoneMode,
		startDate,
		endDate,
		userCoords,
		userCity,
		userPostalCode
	});
	const recordSearchLaunch = (inputs, motif) => {
		lastSearchKeyRef.current = searchKey(inputs);
		lastSearchInputsRef.current = inputs;
		triggersRef.current = [...triggersRef.current, `${triggersRef.current.length + 1}:${motif}`];
		scrollOnResultRef.current = /(^|\+)(city|radius|zone)(\+|$)/.test(motif);
		setViewExtra({ triggers: formatTriggers(triggersRef.current) });
	};
	const sitBaseKey = () => `${isPublic}|${startDate}|${endDate}`;
	const takeOrLoadSitBase = () => {
		const early = earlyBaseRef.current;
		if (early && early.key === sitBaseKey() && Date.now() - early.at < 2e4) return early.p;
		earlyBaseRef.current = null;
		return loadSitBase();
	};
	(0, import_react.useEffect)(() => {
		if (tab !== "sits" || initialLoadDone.current) return;
		searchPhasesRef.current.mount_ms = perfViewElapsed();
		const p = loadSitBase();
		p.then(() => {
			searchPhasesRef.current.base_ms = perfViewElapsed();
		});
		earlyBaseRef.current = {
			key: sitBaseKey(),
			at: Date.now(),
			p
		};
		p.then((b) => {
			if (b.error && earlyBaseRef.current?.p === p) earlyBaseRef.current = null;
		});
	}, []);
	(0, import_react.useEffect)(() => {
		if (initialLoadDone.current) return;
		if (authLoading) return;
		if (!user || userCoords || profileSettled) {
			initialLoadDone.current = true;
			searchPhasesRef.current.search_start_ms = perfViewElapsed();
			firstSearchAsVisitorRef.current = !user;
			recordSearchLaunch(currentSearchInputs(), "init");
			doSearch();
		}
	}, [
		userCoords,
		user,
		profileSettled,
		authLoading
	]);
	(0, import_react.useEffect)(() => {
		if (!initialLoadDone.current) return;
		const next = new URLSearchParams(searchParams);
		const setOrDel = (key, value) => {
			if (value) next.set(key, value);
			else next.delete(key);
		};
		setOrDel("ville", city || null);
		setOrDel("rayon", radius[0] !== 15 ? String(radius[0]) : null);
		setOrDel("debut", startDate || null);
		setOrDel("fin", endDate || null);
		setOrDel("animaux", animalTypes.length ? animalTypes.join(",") : null);
		setOrDel("emergency", emergencyOnly ? "true" : null);
		setOrDel("tri", sort !== "closest" ? sort : null);
		if (next.toString() !== searchParams.toString()) setSearchParams(next, { replace: true });
	}, [
		city,
		radius,
		startDate,
		endDate,
		animalTypes,
		emergencyOnly,
		sort
	]);
	const lastDemoFiltersRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (!testDemoMode) return;
		if (loading) return;
		const inMembersTab = tab === "missions" && missionSubTab === "members";
		const list = inMembersTab ? availableMembers : results;
		const tabKey = inMembersTab ? "members" : tab;
		const prev = lastDemoFiltersRef.current;
		let trigger = null;
		if (!prev) trigger = "tab";
		else if (prev.tab !== tabKey) trigger = "tab";
		else if (prev.city !== city) trigger = "city";
		else if (prev.startDate !== startDate) trigger = "startDate";
		else if (prev.endDate !== endDate) trigger = "endDate";
		else if (prev.sort !== sort) trigger = "sort";
		if (!trigger) return;
		lastDemoFiltersRef.current = {
			city,
			startDate,
			endDate,
			sort,
			tab: tabKey
		};
		const positions = list.map((it, i) => it?.is_demo ? i + 1 : -1).filter((i) => i !== -1);
		const real = list.length - positions.length;
		const interleaveOk = inMembersTab ? true : positions.length === 0 ? real === 0 : positions.every((pos) => {
			const idx = pos - 1;
			if (real >= 3) return (idx + 1) % 4 === 0 || idx >= real;
			return idx >= real;
		});
		setDemoCheckHistory((h) => [{
			ts: Date.now(),
			trigger,
			tab: tabKey,
			city,
			startDate,
			endDate,
			sort,
			real,
			demo: positions.length,
			positions,
			interleaveOk
		}, ...h].slice(0, 15));
	}, [
		testDemoMode,
		loading,
		results,
		availableMembers,
		tab,
		missionSubTab,
		city,
		startDate,
		endDate,
		sort
	]);
	const outOfZoneShown = nearestShown.length === 0 && !searchError && viewMode !== "map" && tab === "sits" && !loading && zoneMode !== "france" && appliedZone !== "france" && densityCounts.france > (zoneMode === "dept" ? densityCounts.dept : zoneMode === "region" ? densityCounts.region : densityCounts.radius);
	const outOfZoneTrackedRef = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	(0, import_react.useEffect)(() => {
		if (!outOfZoneShown || deptCountsPending) return;
		const delta = densityCounts.france - densityCounts.radius;
		if (delta <= 0) return;
		const key = `${tab}|${zoneMode}|${delta}`;
		if (outOfZoneTrackedRef.current.has(key)) return;
		outOfZoneTrackedRef.current.add(key);
		trackEvent("search_outofzone_impression", {
			source: "search_outofzone",
			metadata: {
				tab,
				zone_mode: zoneMode,
				radius_km: radius[0],
				count_radius: densityCounts.radius,
				count_dept: densityCounts.dept,
				count_region: densityCounts.region,
				count_france: densityCounts.france,
				delta,
				has_local: densityCounts.radius > 0,
				city: city || null
			}
		});
	}, [
		outOfZoneShown,
		loading,
		deptCountsPending,
		tab,
		zoneMode,
		userPostalCode,
		densityCounts,
		radius,
		city
	]);
	const { crossTabCount, launchModeCount, nearbyZones, nearbyRegions } = useEmptyStateBreakdown({
		loading,
		hasResults: results.length > 0,
		tab,
		cityPostalCode,
		userPostalCode
	});
	const location = useLocation$1();
	const isVisitor = !user && !authLoading;
	const visitorSearchPath = visitorSearchRedirect(location.pathname, location.search, zoneMode);
	const declaredRadiusKm = isRadiusDeclared(sitterProfile?.geographic_radius) ? Number(sitterProfile.geographic_radius) : null;
	const { alertCreated, isCreatingAlert, handleCreateAlert } = useSearchAlert({
		city,
		cityPostalCode,
		userPostalCode,
		radius,
		setRadius,
		zoneMode,
		resetKeys: [
			city,
			radius,
			zoneMode
		],
		visitorSignupUrl: isVisitor ? visitorSectorSignupUrl(visitorSearchPath) : null,
		homeCity: userCity || null,
		declaredRadiusKm
	});
	const visitorAlertResumedRef = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (visitorAlertResumedRef.current) return;
		const alertParam = searchParams.get(VISITOR_ALERT_PARAM);
		if (alertParam !== "1" || !user) return;
		visitorAlertResumedRef.current = true;
		const next = new URLSearchParams(searchParams);
		next.delete(VISITOR_ALERT_PARAM);
		setSearchParams(next, { replace: true });
		if (shouldResumeVisitorAlert({
			isMember: true,
			alertParam,
			zoneMode,
			city
		})) handleCreateAlert();
	}, [user, searchParams]);
	const getZoneRefPostalCode = () => cityPostalCode ?? userPostalCode;
	const normalizeRefDept = (d) => d ? /^\d$/.test(d) ? `0${d}` : d.toUpperCase() : null;
	/**
	* Lot L1 (décision du 10/10/2026) : zone calculée sur la localisation du
	* PROPRIÉTAIRE (profil public : ville, pays, département), repli sur
	* l'annonce seulement si elle manque (resolveSitPlace). France = FR strict.
	*/
	/**
	* Département de référence de la recherche : code postal de la ville
	* choisie ; sinon, pour une ville saisie ou reçue par lien sans code postal,
	* département de sa position géocodée ; sinon code postal du profil.
	* Lot perf 2 : lancé dès que le point est connu, pendant les lectures.
	*/
	const startRefDept = (searchCoords) => {
		const cityGiven = !!city && city !== userCity;
		if (cityPostalCode) return Promise.resolve(getDeptCode(cityPostalCode));
		if (cityGiven) return searchCoords ? communeDeptFromCoords(searchCoords.lat, searchCoords.lng).then(normalizeRefDept, () => null) : Promise.resolve(null);
		return Promise.resolve(getDeptCode(userPostalCode));
	};
	const filterSitsByLocation = async (items, searchCoords, today, refDeptPromise, gen, preLocated) => {
		let coordsByKey;
		let late = null;
		if (preLocated) coordsByKey = preLocated;
		else {
			const run = startLocateSitPlaces(items, !!searchCoords);
			await settleWithin(run.frenchDone, LOCATE_BUDGET_MS);
			coordsByKey = new Map(run.coordsByKey);
			late = run.done.then(() => new Map(run.coordsByKey));
		}
		const placeOf = (s) => resolveSitPlace(s);
		const coordsOf = (s) => {
			const k = sitCoordsKey(s);
			return k ? coordsByKey.get(k) ?? null : null;
		};
		const french = items.filter((s) => isFrancePlace(s));
		const frenchOpen = french.filter((s) => isOpenSit(s, today));
		const PENDING = Symbol("pending");
		const refDeptOrPending = zoneMode === "radius" ? await Promise.race([refDeptPromise, Promise.resolve(PENDING)]) : await refDeptPromise;
		const refDept = refDeptOrPending === PENDING ? null : refDeptOrPending;
		if (searchGenRef.current !== gen) return null;
		const refRegion = getRegionCode(refDept);
		const hasReference = !!(city || userCity);
		const inRadius = (s) => {
			const co = coordsOf(s);
			if (!co || !searchCoords) return false;
			return isWithinRadius(haversineDistance(searchCoords.lat, searchCoords.lng, co.lat, co.lng), radius[0]);
		};
		const inDept = (s) => !!refDept && placeOf(s).dept === refDept;
		const inRegion = (s) => !!refRegion && getRegionCode(placeOf(s).dept) === refRegion;
		const radiusCount = searchCoords ? frenchOpen.filter(inRadius).length : 0;
		const applyDeptCounts = (rd, applied) => {
			const rr = getRegionCode(rd);
			setDensityCounts({
				radius: radiusCount,
				dept: rd ? frenchOpen.filter((s) => placeOf(s).dept === rd).length : 0,
				region: rr ? frenchOpen.filter((s) => getRegionCode(placeOf(s).dept) === rr).length : 0,
				france: frenchOpen.length
			});
			setUnlocatedCount(applied === "radius" && rd ? frenchOpen.filter((s) => !coordsOf(s) && placeOf(s).dept === rd).length : 0);
		};
		let filtered = french;
		let applied = "france";
		if (zoneMode === "radius") {
			if (searchCoords) {
				filtered = french.filter(inRadius);
				applied = "radius";
			} else if (hasReference) {
				filtered = [];
				applied = "radius";
			}
		} else if (zoneMode === "dept") {
			if (refDept) {
				filtered = french.filter(inDept);
				applied = "dept";
			} else if (hasReference) {
				filtered = [];
				applied = "dept";
			}
		} else if (zoneMode === "region") {
			if (refRegion) {
				filtered = french.filter(inRegion);
				applied = "region";
			} else if (hasReference) {
				filtered = [];
				applied = "region";
			}
		}
		setZoneRefMissing(hasReference && (zoneMode === "radius" ? !searchCoords : zoneMode === "dept" ? !refDept : zoneMode === "region" ? !refRegion : false));
		applyDeptCounts(refDept, applied);
		if (refDeptOrPending === PENDING) {
			setDeptCountsPending(true);
			refDeptPromise.then((rd) => {
				if (searchGenRef.current !== gen) return;
				applyDeptCounts(rd, applied);
				setDeptCountsPending(false);
				nearestRefDeptRef.current = {
					gen,
					dept: rd
				};
				setNearestPool((prev) => retierNearest(prev, rd));
			});
		} else setDeptCountsPending(false);
		setAppliedZone(applied);
		const decorate = (s) => {
			const pl = placeOf(s);
			return {
				...s,
				locationCity: pl.city,
				locationCountry: pl.country,
				locationDept: pl.dept,
				locationSource: pl.source
			};
		};
		const nearest = applied === "radius" && searchCoords ? pickNearestOutside(frenchOpen, coordsOf, (s) => placeOf(s).dept, searchCoords, radius[0], refDept, 30).map((n) => ({
			...decorate(n.sit),
			nearestTier: n.tier
		})) : [];
		return {
			items: filtered.map(decorate),
			coordsOf,
			coordsByKey,
			late,
			nearest
		};
	};
	const loadSitBase = async () => {
		const empty = {
			error: null,
			items: [],
			truncated: false,
			petsRows: [],
			reviewsRows: [],
			badgesRows: [],
			ownerProfRows: []
		};
		try {
			const SIT_COLUMNS = "id, user_id, property_id, title, slug, status, city, country, departement_code, start_date, end_date, created_at, published_at, unpublished_at, environments, is_urgent, cover_photo_url, accepting_applications, max_applications, property:properties!sits_property_id_fkey(type, environment, photos, cover_photo_url)";
			const visitorRead = !user;
			const openPage = (from, to) => {
				if (visitorRead) {
					let v = supabase.from(PUBLIC_OPEN_SITS).select(VISITOR_OPEN_SIT_COLUMNS).eq("status", "published");
					if (startDate) v = v.gte("period_end", startDate);
					if (endDate) v = v.lte("period_start", endDate);
					return v.order("created_at", { ascending: false }).order("id", { ascending: true }).range(from, to);
				}
				let q = supabase.from("sits").select(SIT_COLUMNS).or(isPublic ? "status.eq.published" : "status.eq.published,and(status.eq.draft,unpublished_at.not.is.null)");
				if (startDate) q = q.gte("end_date", startDate);
				if (endDate) q = q.lte("start_date", endDate);
				return q.order("created_at", { ascending: false }).order("id", { ascending: true }).range(from, to);
			};
			const closedPage = (from, to) => supabase.from("public_closed_sits").select("id, user_id, title, slug, status, city, country, departement_code, cover_photo_url").order("id", { ascending: true }).range(from, to);
			const pre = await takeListingsPrefetch(isPublic && !user && !startDate && !endDate);
			const asPage = (rows) => ({
				rows,
				error: null,
				truncated: false
			});
			const asChunk = (data) => ({
				data,
				error: null,
				truncated: false
			});
			const [openRes, closedRes] = pre ? [asPage(pre.open), asPage(pre.closed)] : await Promise.all([fetchAllPages(openPage), fetchAllPages(closedPage)]);
			if (openRes.error) {
				console.error("[SearchSitter] Erreur chargement annonces:", openRes.error);
				return {
					...empty,
					error: "Impossible de charger les annonces."
				};
			}
			if (closedRes.error) console.error("[SearchSitter] Erreur chargement annonces fermées:", closedRes.error);
			let items = [...openRes.rows, ...closedRes.rows].filter((s) => !user?.id || s.user_id !== user.id);
			const truncated = openRes.truncated || closedRes.truncated;
			const ownerIds = Array.from(new Set(items.map((s) => s.user_id).filter(Boolean)));
			const propertyIds = Array.from(new Set(items.map((s) => s.property_id).filter(Boolean)));
			const [ownersRes, galleryRes, petsRes, reviewsRes, badgesRes, ownerProfRes] = pre ? [
				asChunk(pre.owners),
				asChunk(pre.gallery),
				asChunk(pre.pets),
				asChunk(pre.reviews),
				asChunk(pre.badges),
				asChunk(pre.ownerProfs)
			] : await Promise.all([
				fetchInChunks(ownerIds, (chunk, from, to) => supabase.from("public_profiles").select("id, first_name, avatar_url, city, postal_code, departement_code, country, identity_verified, is_founder, latitude_approx, longitude_approx").in("id", chunk).order("id", { ascending: true }).range(from, to)),
				fetchInChunks(ownerIds, (chunk, from, to) => supabase.from("owner_gallery").select("id, user_id, photo_url, position, category").in("user_id", chunk).order("id", { ascending: true }).range(from, to)),
				fetchInChunks(propertyIds, (chunk, from, to) => supabase.from("public_pets").select("id, species, name, special_needs, property_id").in("property_id", chunk).order("id", { ascending: true }).range(from, to)),
				fetchInChunks(ownerIds, (chunk, from, to) => supabase.from("reviews").select("id, overall_rating, reviewee_id").in("reviewee_id", chunk).eq("published", true).order("id", { ascending: true }).range(from, to)),
				fetchInChunks(ownerIds, (chunk, from, to) => supabase.from("public_badge_attributions").select("id, badge_id, user_id").in("user_id", chunk).order("id", { ascending: true }).range(from, to)),
				fetchInChunks(ownerIds, (chunk, from, to) => supabase.from("public_owner_profiles").select("user_id, environments, preferred_sitter_types, home_ambiance, languages, interests, life_pace, presence_expected").in("user_id", chunk).order("user_id", { ascending: true }).range(from, to))
			]);
			const { rows: comp, failed: compFailed } = settleComplements({
				public_profiles: ownersRes,
				owner_gallery: galleryRes,
				public_pets: petsRes,
				reviews: reviewsRes,
				public_badge_attributions: badgesRes,
				public_owner_profiles: ownerProfRes
			});
			reportComplementFailures("SearchSitter", compFailed);
			const galleryRows = [...comp.owner_gallery].sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
			const ownerMap = new Map(comp.public_profiles.map((o) => [o.id, o]));
			const galleryByOwner = /* @__PURE__ */ new Map();
			galleryRows.forEach((g) => {
				if (!g?.user_id || !g?.photo_url) return;
				const arr = galleryByOwner.get(g.user_id) || [];
				arr.push(g);
				galleryByOwner.set(g.user_id, arr);
			});
			const galleryFirstMap = /* @__PURE__ */ new Map();
			galleryByOwner.forEach((rows, ownerId) => {
				const best = pickPlaceCover(rows);
				if (best) galleryFirstMap.set(ownerId, best);
			});
			if (ownerIds.length > 0) items = items.map((s) => ({
				...s,
				owner: ownerMap.get(s.user_id) || null,
				ownerGalleryFirstPhoto: galleryFirstMap.get(s.user_id) || null
			}));
			return {
				error: null,
				items,
				truncated,
				petsRows: comp.public_pets,
				reviewsRows: comp.reviews,
				badgesRows: comp.public_badge_attributions,
				ownerProfRows: comp.public_owner_profiles
			};
		} catch (e) {
			console.error("[SearchSitter] Erreur chargement annonces:", e);
			return {
				...empty,
				error: "Impossible de charger les annonces."
			};
		}
	};
	const searchSits = async (searchCoords, basePromise, refDeptPromise, gen, preLocated) => {
		const base = await basePromise;
		if (searchGenRef.current !== gen) return;
		if (base.error) {
			setSearchError(base.error);
			return;
		}
		setResultsTruncated(base.truncated);
		let items = base.items;
		const todayIso = parisTodayIso();
		items = items.map((s) => {
			const isCompleted = s.status === "completed";
			s.status;
			const isArchived = s.status === "archived";
			const isUnpublished = s.status === "draft" && !!s.unpublished_at;
			const isExpired = s.status === "published" && isEndedSit(s, todayIso);
			return {
				...s,
				isAssigned: s.status === "confirmed" || s.status === "in_progress",
				isCompleted,
				isArchived,
				isUnpublished,
				isExpired,
				isPast: !isCompleted && isPastSit(s, todayIso)
			};
		});
		const located = await filterSitsByLocation(items, searchCoords, todayIso, refDeptPromise, gen, preLocated);
		if (!located) return;
		const { items: locFiltered, coordsOf } = located;
		if (located.late) {
			const shown = located.coordsByKey;
			located.late.then((full) => {
				if (searchGenRef.current !== gen || !hasNewCoords(full, shown)) return;
				searchSits(searchCoords, basePromise, refDeptPromise, gen, full);
			});
		}
		items = locFiltered;
		const petsByProperty = /* @__PURE__ */ new Map();
		base.petsRows.forEach((p) => {
			if (!p?.property_id) return;
			const arr = petsByProperty.get(p.property_id) || [];
			arr.push(p);
			petsByProperty.set(p.property_id, arr);
		});
		const reviewAggByUser = /* @__PURE__ */ new Map();
		base.reviewsRows.forEach((r) => {
			if (!r?.reviewee_id) return;
			const cur = reviewAggByUser.get(r.reviewee_id) || {
				sum: 0,
				count: 0
			};
			cur.sum += r.overall_rating || 0;
			cur.count += 1;
			reviewAggByUser.set(r.reviewee_id, cur);
		});
		const badgesByUser = /* @__PURE__ */ new Map();
		base.badgesRows.forEach((b) => {
			if (!b?.user_id) return;
			const arr = badgesByUser.get(b.user_id) || [];
			arr.push(b);
			badgesByUser.set(b.user_id, arr);
		});
		const ownerProfByUser = /* @__PURE__ */ new Map();
		base.ownerProfRows.forEach((o) => {
			if (o?.user_id) ownerProfByUser.set(o.user_id, o);
		});
		const coordsMap = /* @__PURE__ */ new Map();
		const enrichSit = (sit) => {
			const pets = petsByProperty.get(sit.property_id) || [];
			const agg = reviewAggByUser.get(sit.user_id);
			const avgRating = agg && agg.count > 0 ? (agg.sum / agg.count).toFixed(1) : null;
			const ownerBadges = badgesByUser.get(sit.user_id) || [];
			const ownerProf = ownerProfByUser.get(sit.user_id) || null;
			const badgeCounts = /* @__PURE__ */ new Map();
			ownerBadges.forEach((b) => badgeCounts.set(b.badge_id, (badgeCounts.get(b.badge_id) || 0) + 1));
			const topBadges = Array.from(badgeCounts.entries()).map(([badge_id, count]) => ({
				badge_key: badge_id,
				count
			})).sort((a, b) => b.count - a.count).slice(0, 2);
			const placeCoords = coordsOf(sit);
			const dist = searchCoords && placeCoords ? haversineDistance(searchCoords.lat, searchCoords.lng, placeCoords.lat, placeCoords.lng) : null;
			const isNew = !!sit.published_at && differenceInHours(/* @__PURE__ */ new Date(), new Date(sit.published_at)) < 48;
			const days = sit.start_date && sit.end_date ? daysBetween(sit.start_date, sit.end_date) ?? 0 : 0;
			const sitEnvs = sit.environments || [];
			const ownerEnvs = ownerProf?.environments || [];
			const resolvedEnvs = sitEnvKeys(sitEnvs, ownerEnvs, sit.property?.environment ?? null);
			return {
				...sit,
				pets,
				avgRating,
				reviewCount: agg?.count || 0,
				topBadges,
				distance: dist,
				isNew,
				durationDays: days,
				environments: resolvedEnvs,
				ownerEnvironments: ownerEnvs,
				ownerMatch: ownerProf
			};
		};
		const enriched = items.map((sit) => {
			const placeCoords = coordsOf(sit);
			if (placeCoords) coordsMap.set(sit.id, placeCoords);
			return enrichSit(sit);
		});
		const nearestEnriched = located.nearest.map((sit) => enrichSit(sit));
		if (searchGenRef.current !== gen) return;
		setResultCoords(coordsMap);
		deferredMapItemsRef.current = !searchCoords && enriched.some((sit) => !coordsMap.has(sit.id) && sitCoordsKey(sit)) ? enriched : null;
		setRawResults(enriched);
		const knownRef = nearestRefDeptRef.current;
		setNearestPool(knownRef && knownRef.gen === gen ? retierNearest(nearestEnriched, knownRef.dept) : nearestEnriched);
		setRawAvailableMembers([]);
		if (!preLocated) setVisibleCount(12);
	};
	const searchMissions = async (searchCoords) => {
		const query = supabase.from("public_small_missions").select("*").order("created_at", { ascending: false });
		const countQuery = supabase.from("public_small_missions").select("*", {
			count: "exact",
			head: true
		});
		const [{ data, error: missionsError }, { count: missionsFranceCount, error: missionsCountError }] = await Promise.all([query, countQuery]);
		if (missionsError) {
			console.error("[SearchSitter] Erreur chargement missions:", missionsError);
			setSearchError("Impossible de charger les coups de main.");
			return;
		}
		if (missionsCountError) console.error("[SearchSitter] Erreur comptage missions:", missionsCountError);
		let items = data || [];
		items = items.filter((m) => (m.mission_type ?? "besoin") !== "offre");
		const ownerIds = Array.from(new Set(items.map((m) => m.user_id).filter(Boolean)));
		if (ownerIds.length > 0) {
			const { data: owners, error: ownersError } = await supabase.from("public_profiles").select("id, first_name, avatar_url, city, postal_code, identity_verified, is_founder").in("id", ownerIds);
			const { rows: missionComp, failed: missionCompFailed } = settleComplements({ public_profiles: {
				data: owners,
				error: ownersError
			} });
			reportComplementFailures("SearchSitter missions", missionCompFailed);
			const ownerMap = new Map(missionComp.public_profiles.map((o) => [o.id, o]));
			items = items.map((m) => ({
				...m,
				owner: ownerMap.get(m.user_id) || null
			}));
		}
		const getMissionCity = (m) => m.city || m.owner?.city;
		const getMissionPostalCode = (m) => m.postal_code || m.owner?.postal_code;
		const cityCoords = /* @__PURE__ */ new Map();
		const uniqueCities = [...new Set(items.filter((m) => !(m.latitude && m.longitude)).map(getMissionCity).filter(Boolean))];
		await Promise.all(uniqueCities.map(async (c) => {
			const coords = await geocodeCity(c);
			if (coords) cityCoords.set(c, {
				lat: coords.lat,
				lng: coords.lng
			});
		}));
		const getMissionCoords = (m) => {
			if (m.latitude && m.longitude) return {
				lat: m.latitude,
				lng: m.longitude
			};
			const cityName = getMissionCity(m);
			return cityName ? cityCoords.get(cityName) || null : null;
		};
		const refDept = getDeptCode(getZoneRefPostalCode());
		const refRegion = getRegionCode(refDept);
		const radiusCount = searchCoords ? items.filter((m) => {
			const coords = getMissionCoords(m);
			return coords ? haversineDistance(searchCoords.lat, searchCoords.lng, coords.lat, coords.lng) <= radius[0] : false;
		}).length : items.length;
		const deptCount = refDept ? items.filter((m) => getDeptCode(getMissionPostalCode(m)) === refDept).length : 0;
		const regionCount = refRegion ? items.filter((m) => getRegionCode(getDeptCode(getMissionPostalCode(m))) === refRegion).length : 0;
		setDensityCounts({
			radius: radiusCount,
			dept: deptCount,
			region: regionCount,
			france: missionsFranceCount ?? items.length
		});
		if (zoneMode === "radius" && searchCoords) items = items.filter((m) => {
			const coords = getMissionCoords(m);
			return coords ? haversineDistance(searchCoords.lat, searchCoords.lng, coords.lat, coords.lng) <= radius[0] : false;
		});
		else if (zoneMode === "dept" && refDept) items = items.filter((m) => getDeptCode(getMissionPostalCode(m)) === refDept);
		else if (zoneMode === "region" && refRegion) items = items.filter((m) => getRegionCode(getDeptCode(getMissionPostalCode(m))) === refRegion);
		items = items.map((m) => {
			const coords = searchCoords ? getMissionCoords(m) : null;
			const dist = searchCoords && coords ? haversineDistance(searchCoords.lat, searchCoords.lng, coords.lat, coords.lng) : null;
			return {
				...m,
				distance: dist,
				isNew: differenceInHours(/* @__PURE__ */ new Date(), new Date(m.created_at)) < 48
			};
		});
		setRawResults(items);
		setRawAvailableMembers([]);
		setVisibleCount(12);
	};
	const searchAvailableMembers = async (searchCoords) => {
		const { data: optInData, error: optInError } = await supabase.from("public_profiles").select("id, first_name, avatar_url, city, postal_code, bio, skill_categories, custom_skills, available_for_help, is_founder").eq("available_for_help", true).not("skill_categories", "eq", "{}");
		if (optInError) {
			console.error("[SearchSitter] Erreur chargement membres opt-in:", optInError);
			setSearchError("Impossible de charger les membres disponibles.");
			return;
		}
		const { data: offreMissions, error: offreError } = await supabase.from("public_small_missions").select("id, user_id, title, category, city, postal_code, created_at").eq("mission_type", "offre");
		if (offreError) {
			console.error("[SearchSitter] Erreur chargement offres:", offreError);
			setSearchError("Impossible de charger les offres de coup de main.");
			return;
		}
		const offreAuthorIds = Array.from(new Set((offreMissions || []).map((m) => m.user_id))).filter(Boolean);
		const offreCatsByUser = /* @__PURE__ */ new Map();
		const offresByUser = /* @__PURE__ */ new Map();
		(offreMissions || []).forEach((m) => {
			if (!m.user_id) return;
			const set = offreCatsByUser.get(m.user_id) || /* @__PURE__ */ new Set();
			if (m.category) set.add(m.category);
			offreCatsByUser.set(m.user_id, set);
			const rows = offresByUser.get(m.user_id) || [];
			rows.push(m);
			rows.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
			offresByUser.set(m.user_id, rows);
		});
		let offreProfiles = [];
		if (offreAuthorIds.length > 0) {
			const { data, error: offreProfilesError } = await supabase.from("public_profiles").select("id, first_name, avatar_url, city, postal_code, bio, skill_categories, custom_skills, available_for_help, is_founder").in("id", offreAuthorIds);
			if (offreProfilesError) {
				console.error("[SearchSitter] Erreur hydratation auteurs d'offres:", offreProfilesError);
				setSearchError("Impossible de charger les auteurs d'offres.");
				return;
			}
			const catToSkillKey = {
				garden: "jardin",
				animals: "animaux",
				skills: "competences",
				house: "coups_de_main"
			};
			offreProfiles = (data || []).map((p) => {
				const cats = offreCatsByUser.get(p.id);
				const publishedOffres = offresByUser.get(p.id) || [];
				const primaryOffre = publishedOffres[0] || null;
				const mergedCats = new Set(p.skill_categories || []);
				cats?.forEach((c) => {
					const k = catToSkillKey[c];
					if (k) mergedCats.add(k);
				});
				return {
					...p,
					city: p.city || primaryOffre?.city,
					postal_code: p.postal_code || primaryOffre?.postal_code,
					skill_categories: Array.from(mergedCats),
					has_published_offre: true,
					primary_offre: primaryOffre,
					published_offres: publishedOffres
				};
			});
		}
		const mergedMap = /* @__PURE__ */ new Map();
		[...optInData || [], ...offreProfiles].forEach((p) => {
			if (!p?.id || p.id === user?.id) return;
			const existing = mergedMap.get(p.id);
			mergedMap.set(p.id, existing ? {
				...existing,
				...p,
				has_published_offre: existing.has_published_offre || p.has_published_offre
			} : p);
		});
		let items = Array.from(mergedMap.values());
		const catToSkill = {
			garden: "jardin",
			animals: "animaux",
			skills: "competences",
			house: "coups_de_main"
		};
		if (missionCategoryFilter !== "all") {
			const skillKey = catToSkill[missionCategoryFilter];
			items = items.filter((m) => m.skill_categories?.includes(skillKey));
		}
		const getMemberCity = (m) => m.city || m.primary_offre?.city;
		const getMemberPostalCode = (m) => m.postal_code || m.primary_offre?.postal_code;
		const refDept = getDeptCode(getZoneRefPostalCode());
		const refRegion = getRegionCode(refDept);
		let cityCoords = /* @__PURE__ */ new Map();
		let radiusCount = items.length;
		if (zoneMode !== "france" && (zoneMode === "radius" || sort === "closest") && searchCoords) {
			const uniqueCities = [...new Set(items.map(getMemberCity).filter(Boolean))];
			await Promise.all(uniqueCities.map(async (c) => {
				const coords = await geocodeCity(c);
				if (coords) cityCoords.set(c, {
					lat: coords.lat,
					lng: coords.lng
				});
			}));
			radiusCount = items.filter((m) => {
				const cityName = getMemberCity(m);
				const coords = cityName ? cityCoords.get(cityName) : null;
				return coords ? haversineDistance(searchCoords.lat, searchCoords.lng, coords.lat, coords.lng) <= radius[0] : false;
			}).length;
		}
		const deptCount = refDept ? items.filter((m) => getDeptCode(getMemberPostalCode(m)) === refDept).length : 0;
		const regionCount = refRegion ? items.filter((m) => getRegionCode(getDeptCode(getMemberPostalCode(m))) === refRegion).length : 0;
		setDensityCounts({
			radius: radiusCount,
			dept: deptCount,
			region: regionCount,
			france: items.length
		});
		if (zoneMode === "radius" && searchCoords) items = items.filter((m) => {
			const cityName = getMemberCity(m);
			const coords = cityName ? cityCoords.get(cityName) : null;
			return coords ? haversineDistance(searchCoords.lat, searchCoords.lng, coords.lat, coords.lng) <= radius[0] : false;
		});
		else if (zoneMode === "dept" && refDept) items = items.filter((m) => getDeptCode(getMemberPostalCode(m)) === refDept);
		else if (zoneMode === "region" && refRegion) items = items.filter((m) => getRegionCode(getDeptCode(getMemberPostalCode(m))) === refRegion);
		items = items.map((m) => {
			const cityName = getMemberCity(m);
			const coords = cityName ? cityCoords.get(cityName) : null;
			const dist = searchCoords && coords ? haversineDistance(searchCoords.lat, searchCoords.lng, coords.lat, coords.lng) : null;
			return {
				...m,
				distance: dist
			};
		});
		const memberIds = items.map((m) => m.id);
		if (memberIds.length > 0) {
			const { data: sitterProfiles, error: sitterProfilesError } = await supabase.from("public_sitter_profiles").select("user_id, competences").in("user_id", memberIds);
			if (sitterProfilesError) {
				console.error("[SearchSitter] Erreur chargement profils gardiens (membres):", sitterProfilesError);
				setSearchError("Impossible de charger les compétences des membres.");
				return;
			}
			const competenceMap = /* @__PURE__ */ new Map();
			(sitterProfiles || []).forEach((sp) => {
				if (sp.competences?.length) competenceMap.set(sp.user_id, sp.competences);
			});
			const { data: reviews, error: reviewsError } = await supabase.from("reviews").select("reviewee_id, overall_rating").in("reviewee_id", memberIds).eq("published", true);
			if (reviewsError) {
				console.error("[SearchSitter] Erreur chargement avis (membres):", reviewsError);
				setSearchError("Impossible de charger les avis des membres.");
				return;
			}
			const reviewMap = /* @__PURE__ */ new Map();
			(reviews || []).forEach((r) => {
				const cur = reviewMap.get(r.reviewee_id) || {
					count: 0,
					total: 0
				};
				reviewMap.set(r.reviewee_id, {
					count: cur.count + 1,
					total: cur.total + r.overall_rating
				});
			});
			const { data: apps, error: appsError } = await supabase.from("applications").select("sitter_id").in("sitter_id", memberIds).eq("status", "accepted");
			if (appsError) {
				console.error("[SearchSitter] Erreur chargement candidatures (membres):", appsError);
				setSearchError("Impossible de charger l'historique des membres.");
				return;
			}
			const sitsMap = /* @__PURE__ */ new Map();
			(apps || []).forEach((a) => {
				sitsMap.set(a.sitter_id, (sitsMap.get(a.sitter_id) || 0) + 1);
			});
			items = items.map((m) => {
				const rev = reviewMap.get(m.id);
				return {
					...m,
					competences: competenceMap.get(m.id) || [],
					avgRating: rev ? (rev.total / rev.count).toFixed(1) : null,
					reviewCount: rev?.count || 0,
					sitsCount: sitsMap.get(m.id) || 0
				};
			});
		}
		setRawAvailableMembers(items);
		setRawResults([]);
	};
	const formatDate = (d) => d ? format(new Date(d), "d MMM", { locale: fr }) : "";
	const handleActivateAvailable = async () => {
		if (!user) return;
		await supabase.from("sitter_profiles").update({ is_available: true }).eq("user_id", user.id);
		window.location.reload();
	};
	const handleCityConfirm = () => {
		cityTouchedRef.current = true;
		setCity(cityInput);
		setEditingCity(false);
		setCitySuggestions([]);
	};
	const toggleAnimalFilter = (animal) => {
		setAnimalTypes((prev) => prev.includes(animal) ? prev.filter((a) => a !== animal) : [...prev, animal]);
	};
	const toggleHousingType = (t) => {
		setHousingTypes((prev) => prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]);
	};
	const toggleEnv = (e) => {
		setEnvironments((prev) => {
			const next = prev.includes(e) ? prev.filter((x) => x !== e) : prev.length < 3 ? [...prev, e] : prev;
			if (next !== prev) try {
				trackEvent("search_environment_filter", {
					source: "search_list",
					metadata: {
						env: e,
						on: next.includes(e),
						selected: next
					}
				});
			} catch {}
			return next;
		});
	};
	const resetFilters = () => {
		noteGesture("reset_filters");
		setHousingTypes([]);
		setVerifiedOnly(false);
		setWithPhotosOnly(false);
		setEnvironments([]);
		setAnimalTypes([]);
		setStartDate("");
		setEndDate("");
		setDuration("all");
		setEmergencyOnly(false);
		setRadius([15]);
		setZoneMode("france");
	};
	const animalsLabel = animalTypes.length > 0 ? animalTypes.join(" · ") : "Animaux";
	const datesLabel = startDate && endDate ? `${format(calendarDate(startDate), "d MMM", { locale: fr })} → ${format(calendarDate(endDate), "d MMM", { locale: fr })}` : "Dates";
	const availableSitsCount = results.filter((r) => !r.isAssigned && !r.isCompleted && !r.isPast && !r.is_demo).length;
	const availableSitsCountForDrawer = tab === "sits" ? availableSitsCount : results.filter((r) => !r.is_demo).length;
	const demoCount = results.filter((r) => r.is_demo).length;
	const resultCount = tab === "missions" && missionSubTab === "members" ? availableMembers.length : availableSitsCount;
	const nearestFranceKm = (() => {
		if (tab !== "sits" || appliedZone !== "france") return null;
		const ds = results.filter((r) => !r.is_demo && !isInactiveSit(r) && typeof r.distance === "number").map((r) => r.distance);
		return ds.length > 0 ? Math.max(1, Math.round(Math.min(...ds))) : null;
	})();
	const countLabel = searchError ? "Recherche indisponible" : tab === "missions" && missionSubTab === "members" ? t("search_results.count_members", { count: resultCount }) : resultCount === 0 && demoCount > 0 ? t("search_results.count_demo", { count: demoCount }) : resultCount === 0 && tab === "sits" && appliedZone === "radius" && nearestShown.length > 0 && typeof nearestShown[0]?.distance === "number" ? t("search_results.count_calm_radius", {
		radius: radius[0],
		km: Math.max(1, Math.round(nearestShown[0].distance))
	}) : resultCount === 0 ? city ? t("search_results.count_none_city", { city }) : t("search_results.count_none") : tab !== "sits" ? city ? t("search_results.count_available_near", { count: resultCount }) : t("search_results.count_available_fr", { count: resultCount }) : appliedZone === "radius" ? t("search_results.count_available_near", { count: resultCount }) : appliedZone === "dept" ? t("search_results.count_available_dept", { count: resultCount }) : appliedZone === "region" ? t("search_results.count_available_region", { count: resultCount }) : nearestFranceKm !== null ? t("search_results.count_france_nearest", {
		count: resultCount,
		km: nearestFranceKm
	}) : t("search_results.count_available_fr", { count: resultCount });
	const onDestinationChange = (v) => {
		if (v === "FR") return;
		const carry = carryOverParams(new URLSearchParams({
			debut: startDate,
			fin: endDate,
			animaux: animalTypes.join(",")
		}), "intl");
		if (v !== "etranger") carry.set("pays", v === "monde" ? DEST_WORLD : v);
		const q = carry.toString();
		navigate(`/annonces/international${q ? `?${q}` : ""}`);
	};
	const destinationSelect = (cls) => tab === "sits" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DestinationCountrySelect, {
		value: "FR",
		onChange: onDestinationChange,
		counts: intlCounts,
		triggerClassName: cls
	}) : null;
	const lookBar = isMobile && tab === "sits" && isLookOn();
	const pillClass = "snap-start flex items-center gap-2 px-4 py-2 min-h-11 rounded-full border border-border bg-card cursor-pointer hover:border-primary transition-colors text-sm whitespace-nowrap shrink-0";
	const renderCard = (item, listIndex) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchListingCard, {
		item,
		listIndex,
		tab,
		radius: appliedZone === "radius" ? radius[0] : void 0,
		hasAccess,
		testDemoMode,
		formatDate,
		viewerSitterProfile: sitterProfile,
		ownerGradeLevel: tab === "sits" ? ownerGrades[item?.user_id]?.level ?? null : null
	}, item.id);
	const activeAllForBands = results.filter((r) => !r.is_demo && !r.isAssigned && !r.isCompleted && !r.isPast);
	const bandFilterBar = !bandsAvailable ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mb-5 flex gap-2 overflow-x-auto no-scrollbar",
		role: "group",
		"aria-label": t("search_results.band_filter_label"),
		"data-testid": "distance-band-filter",
		children: [
			null,
			0,
			1,
			2
		].map((b) => {
			const count = b === null ? activeAllForBands.length : activeAllForBands.filter((r) => distanceBandOf(r) === b).length;
			if (b !== null && count === 0) return null;
			const on = distanceBand === b;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				"aria-pressed": on,
				onClick: () => {
					setDistanceBand(b);
					setVisibleCount(12);
					try {
						trackEvent("search_distance_band_changed", {
							source: "search_list",
							metadata: {
								band: b,
								count
							}
						});
					} catch {}
				},
				className: `inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 text-sm whitespace-nowrap transition-colors ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:border-primary"}`,
				"data-testid": `distance-band-${b === null ? "all" : b}`,
				children: b === null ? t("search_results.band_all", { count }) : `${bandLabels[b]} (${count})`
			}, String(b));
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "animate-fade-in relative pb-24 sm:pb-0",
		children: [
			false,
			!isPublic && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-4 sm:px-6 pt-3 sm:pt-4 border-b border-border flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-sm font-semibold text-foreground pb-2",
					children: "Annonces de garde"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/petites-missions",
					className: "text-xs text-primary hover:underline pb-2 shrink-0",
					children: "Coup de main & entraide →"
				})]
			}),
			!isPublic && tab === "missions" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "px-6 pt-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setMissionSubTab("published"),
						className: `px-4 py-2 text-sm font-medium rounded-lg transition-colors ${missionSubTab === "published" ? "bg-foreground text-background" : "bg-card text-muted-foreground border border-border hover:bg-accent"}`,
						children: "Missions publiées"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setMissionSubTab("members"),
						className: `px-4 py-2 text-sm font-medium rounded-lg transition-colors ${missionSubTab === "members" ? "bg-foreground text-background" : "bg-card text-muted-foreground border border-border hover:bg-accent"}`,
						children: "Membres disponibles"
					})]
				})
			}),
			tab === "missions" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "px-6 pt-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: [
						{
							key: "all",
							label: "Tout",
							icon: null
						},
						{
							key: "house",
							label: "Maison",
							icon: House
						},
						{
							key: "garden",
							label: "Jardins",
							icon: Sprout
						},
						{
							key: "skills",
							label: "Bricolage",
							icon: Wrench
						},
						{
							key: "animals",
							label: "Animaux",
							icon: PawPrint
						}
					].map(({ key, label, icon: Icon }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setMissionCategoryFilter(key),
						className: `flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors ${missionCategoryFilter === key ? "bg-foreground text-background border-foreground" : "bg-card text-muted-foreground border-border"}`,
						children: [Icon && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-3 w-3" }), label]
					}, key))
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "search-sticky-offset sticky z-[1100] bg-background border-b-2 border-border shadow-sm",
				children: [
					isMobile && viewMode === "map" && !lookBar && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setMobileFiltersOpen((o) => !o),
						"aria-expanded": mobileFiltersOpen,
						"aria-controls": "search-filter-pills",
						className: "w-full flex items-center justify-between gap-2 px-4 py-2.5 text-left border-b border-border/60",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-2 text-sm font-medium text-foreground min-w-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-4 w-4 text-primary shrink-0" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "truncate",
									children: [
										city || "Lieu",
										" · ",
										datesLabel
									]
								}),
								hasActiveFilters && !mobileFiltersOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "ml-1 inline-flex items-center rounded-full bg-accent text-accent-foreground px-2 py-0.5 text-[11px] font-semibold shrink-0",
									children: [
										activeFiltersCount,
										" filtre",
										activeFiltersCount > 1 ? "s" : "",
										" actif",
										activeFiltersCount > 1 ? "s" : ""
									]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "ml-2 inline-flex items-center gap-1.5 rounded-full bg-primary text-primary-foreground px-3 py-1.5 text-xs font-semibold shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, { className: "h-3.5 w-3.5" }), mobileFiltersOpen ? "Fermer" : "Filtres"]
						})]
					}),
					!isMobile && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3 px-6 pt-4 pb-2",
						children: [
							destinationSelect("h-auto w-56 rounded-2xl border border-border bg-card px-5 py-4 text-left shadow-sm"),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex-1 min-w-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocationPickerPopover, {
									open: editingCity,
									onOpenChange: setEditingCity,
									triggerClassName: "w-full flex items-center gap-3 rounded-2xl border border-border bg-card hover:border-primary transition-colors px-5 py-4 text-left shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary",
									city,
									cityInput,
									onCityInputChange: handleCityInputChange,
									onCityConfirm: handleCityConfirm,
									citySuggestions,
									deptSuggestions,
									regionSuggestions,
									primaryDeptCode,
									onCitySelect: handleCitySelect,
									onDeptSelect: handleDeptSelect,
									onRegionSelect: handleRegionSelect,
									onGeolocate: handleGeolocation
								})
							}),
							loading && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "shrink-0 flex items-center gap-2 text-sm text-muted-foreground px-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), "Recherche…"]
							})
						]
					}),
					lookBar && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 px-4 pt-3 pb-2",
						"data-testid": "look-search-bar",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "min-w-0 flex-1",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocationPickerPopover, {
								open: editingCity,
								onOpenChange: setEditingCity,
								triggerClassName: "flex w-full min-h-12 items-center gap-2 rounded-xl border border-border bg-card px-4 text-left text-[16px] font-semibold",
								emptyLabel: "Choisir ma ville",
								city,
								cityInput,
								onCityInputChange: handleCityInputChange,
								onCityConfirm: handleCityConfirm,
								citySuggestions,
								deptSuggestions,
								regionSuggestions,
								primaryDeptCode,
								onCitySelect: handleCitySelect,
								onDeptSelect: handleDeptSelect,
								onRegionSelect: handleRegionSelect,
								onGeolocate: handleGeolocation
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setMobileFiltersOpen((o) => !o),
							"aria-expanded": mobileFiltersOpen,
							"aria-controls": "search-filter-pills",
							"data-testid": "look-filters-toggle",
							className: "inline-flex min-h-12 shrink-0 items-center gap-2 rounded-xl border border-border bg-card px-4 text-[16px] font-semibold text-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, {
									className: "h-4 w-4 text-primary",
									"aria-hidden": "true"
								}),
								mobileFiltersOpen ? "Fermer" : "Filtres",
								hasActiveFilters && !mobileFiltersOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded-full bg-primary px-[7px] text-[12px] leading-[20px] text-primary-foreground",
									children: activeFiltersCount
								})
							]
						})]
					}),
					isMobile && tab === "sits" && (!lookBar || mobileFiltersOpen) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "px-6 pt-3",
						children: destinationSelect("w-full h-11 rounded-full border border-border bg-card px-4 text-sm")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						id: "search-filter-pills",
						className: `relative -mr-6 sm:mr-0 ${isMobile && viewMode === "map" && !mobileFiltersOpen || lookBar && !mobileFiltersOpen ? "hidden" : ""}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-row items-center gap-2 px-6 py-3 overflow-x-auto no-scrollbar scroll-fade-r sm:[mask-image:none] pr-10 sm:pr-6 snap-x snap-mandatory scroll-px-6 overscroll-x-contain",
							children: [
								isMobile && !lookBar && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocationPickerPopover, {
									open: editingCity,
									onOpenChange: setEditingCity,
									triggerClassName: pillClass,
									city,
									cityInput,
									onCityInputChange: handleCityInputChange,
									onCityConfirm: handleCityConfirm,
									citySuggestions,
									deptSuggestions,
									regionSuggestions,
									primaryDeptCode,
									onCitySelect: handleCitySelect,
									onDeptSelect: handleDeptSelect,
									onRegionSelect: handleRegionSelect,
									onGeolocate: handleGeolocation
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ZonePickerPopover, {
									pillClass,
									zoneMode,
									setZoneMode: setZoneModeByUser,
									radius,
									setRadius: setRadiusByUser,
									userPostalCode: getZoneRefPostalCode(),
									densityCounts,
									regionCode: getRegionCode(getDeptCode(getZoneRefPostalCode())),
									regionName: (() => {
										const rc = getRegionCode(getDeptCode(getZoneRefPostalCode()));
										return rc ? REGION_NAMES[rc] ?? null : null;
									})()
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DatesPickerPopover, {
									pillClass,
									datesLabel,
									startDate,
									endDate,
									setStartDate,
									setEndDate
								}),
								tab === "sits" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimalsPickerPopover, {
									pillClass,
									animalsLabel,
									animalTypes,
									toggleAnimalFilter
								}),
								tab === "sits" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setEmergencyOnly((v) => !v),
									"aria-pressed": emergencyOnly,
									className: `${pillClass} ${emergencyOnly ? "!bg-primary/10 !border-primary !text-primary" : ""}`,
									title: "Afficher uniquement les gardes signalées comme urgentes",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Urgent" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: `max-sm:order-first ${!user ? "opacity-60 pointer-events-none" : ""}`,
									"aria-disabled": !user,
									title: !user ? "Connectez-vous pour affiner par type de logement et environnement" : void 0,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdvancedFiltersSheet, {
										open: filterSheetOpen,
										onOpenChange: setFilterSheetOpen,
										pillClass,
										hasActiveFilters,
										activeFiltersCount,
										resetFilters,
										housingTypes,
										toggleHousingType,
										envOptions,
										environments,
										toggleEnv,
										verifiedOnly,
										setVerifiedOnly,
										withPhotosOnly,
										setWithPhotosOnly,
										duration,
										setDuration,
										currentResultsCount: searchError ? void 0 : availableSitsCountForDrawer,
										loading,
										onApply: () => {
											doSearch();
											setFilterSheetOpen(false);
										}
									})
								}),
								animalTypes.map((animal) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "snap-start inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full bg-primary/10 border border-primary text-primary text-xs font-semibold shrink-0 whitespace-nowrap",
									children: [animal, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										"aria-label": `Retirer ${animal}`,
										onClick: () => toggleAnimalFilter(animal),
										className: "rounded-full hover:bg-primary/20 p-0.5",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-3 w-3" })
									})]
								}, animal)),
								verifiedOnly && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "snap-start inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full bg-primary/10 border border-primary text-primary text-xs font-semibold shrink-0 whitespace-nowrap",
									children: ["Vérifié", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										"aria-label": "Retirer filtre Vérifié",
										onClick: () => setVerifiedOnly(false),
										className: "rounded-full hover:bg-primary/20 p-0.5",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-3 w-3" })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									"aria-hidden": true,
									className: "pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-background to-transparent sm:hidden"
								})
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between items-center gap-2 px-4 sm:px-6 py-2 border-t border-border/60 bg-background flex-nowrap",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									role: "status",
									"aria-live": "polite",
									className: "text-sm text-foreground/80 line-clamp-2 flex-1 min-w-0",
									title: countLabel,
									children: refreshing ? t("search_results.refreshing") : loading ? t("search_results.searching") : countLabel
								}), (!lookBar || mobileFiltersOpen) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
									value: sort,
									onValueChange: (v) => handleSortChange(v),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectTrigger, {
										className: "h-11 sm:h-8 w-auto gap-1.5 rounded-full border-border bg-card px-3 text-xs shrink-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-muted-foreground hidden sm:inline",
											children: [t("search_results.sort_label"), "\xA0"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, {
										align: "start",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
												value: "closest",
												children: t("search_results.sort_closest")
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
												value: "recent",
												children: t("search_results.sort_recent")
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
												value: "rating",
												children: t("search_results.sort_rating")
											})
										]
									})]
								})]
							}),
							lookBar && availableSitsCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setViewMode(viewMode === "list" ? "map" : "list"),
								"data-testid": "look-view-toggle",
								className: "inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-[15px] font-semibold text-foreground",
								"aria-label": viewMode === "list" ? "Voir la carte" : "Voir la liste",
								children: viewMode === "list" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Map$1, {
									className: "h-4 w-4 text-primary",
									"aria-hidden": "true"
								}), "Carte"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutGrid, {
									className: "h-4 w-4 text-primary",
									"aria-hidden": "true"
								}), "Liste"] })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "hidden sm:flex border border-border rounded-lg overflow-hidden shrink-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => setViewMode("list"),
									"aria-pressed": viewMode === "list",
									"data-testid": "view-toggle-grid",
									className: `inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors ${viewMode === "list" ? "bg-primary text-primary-foreground" : "bg-card text-foreground hover:bg-accent"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutGrid, {
										className: "h-4 w-4",
										"aria-hidden": "true"
									}), t("search_results.view_grid_label")]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => setViewMode("map"),
									"aria-pressed": viewMode === "map",
									"data-testid": "view-toggle-split",
									className: `inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors ${viewMode === "map" ? "bg-primary text-primary-foreground" : "bg-card text-foreground hover:bg-accent"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Map$1, {
										className: "h-4 w-4",
										"aria-hidden": "true"
									}), t("search_results.view_split_label")]
								})]
							})
						]
					})
				]
			}),
			(() => {
				return outOfZoneShown ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OutOfZoneBanner, {
					zoneMode,
					setZoneMode: (m) => {
						noteGesture(`outofzone_${m}`);
						setZoneMode(m);
					},
					densityCounts,
					radius,
					city,
					alertCreated,
					isCreatingAlert,
					handleCreateAlert,
					navigate,
					trackEvent
				}) : null;
			})(),
			resultsTruncated && !loading && !searchError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mx-6 mt-4 bg-muted/60 border border-border rounded-lg p-3 text-sm text-muted-foreground",
				children: "Beaucoup de résultats dans cette zone. Affinez votre recherche (ville, rayon) pour un classement par distance plus fiable."
			}),
			tab === "sits" && !loading && !searchError && geocodeFailedCity && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "status",
				className: "mx-6 mt-4 bg-muted/60 border border-border rounded-lg p-3 text-sm text-muted-foreground flex flex-col sm:flex-row sm:items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "flex-1 min-w-0",
					children: [
						"Nous n'avons pas pu situer « ",
						geocodeFailedCity,
						" ». ",
						zoneRefMissing ? appliedZone === "radius" ? "Aucune annonce ne peut être confirmée dans ce rayon, aucune distance n'est calculée." : "Aucune annonce locale ne peut être confirmée, aucune distance n'est calculée." : appliedZone === "dept" ? "Les distances ne sont pas calculées, les annonces sont cherchées dans le département choisi." : appliedZone === "region" ? "Les distances ne sont pas calculées, les annonces sont cherchées dans la région choisie." : "Les distances ne sont pas calculées."
					]
				}), zoneRefMissing && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: "outline",
					className: "shrink-0 bg-card",
					onClick: () => setZoneModeByUser("france"),
					children: "Voir toute la France"
				})]
			}),
			tab === "sits" && !loading && !searchError && !geocodeFailedCity && zoneRefMissing && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "status",
				className: "mx-6 mt-4 bg-muted/60 border border-border rounded-lg p-3 text-sm text-muted-foreground flex flex-col sm:flex-row sm:items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "flex-1 min-w-0",
					children: [
						"Nous n'avons pas pu déterminer ",
						appliedZone === "region" ? "la région" : appliedZone === "dept" ? "le département" : "la position",
						" de « ",
						city || userCity,
						" ». Aucune annonce locale ne peut être confirmée."
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: "outline",
					className: "shrink-0 bg-card",
					onClick: () => setZoneModeByUser("france"),
					children: "Voir toute la France"
				})]
			}),
			tab === "sits" && !loading && !searchError && !geocodeFailedCity && appliedZone === "radius" && unlocatedCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "status",
				className: "mx-6 mt-4 bg-muted/60 border border-border rounded-lg p-3 text-sm text-muted-foreground flex flex-col sm:flex-row sm:items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "flex-1 min-w-0",
					children: unlocatedCount === 1 ? "1 annonce de votre département n'a pas de commune situable : elle n'est pas comptée dans le rayon." : `${unlocatedCount} annonces de votre département n'ont pas de commune situable : elles ne sont pas comptées dans le rayon.`
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: "outline",
					className: "shrink-0 bg-card",
					onClick: () => setZoneModeByUser("dept"),
					children: "Voir le département"
				})]
			}),
			!userCity && !(tab === "sits" && !loading && zoneMode !== "france" && densityCounts.france > densityCounts.radius) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-6 mt-4 bg-accent border border-border rounded-lg p-3 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "inline h-4 w-4 mr-1.5 text-primary" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/profile",
						className: "text-primary underline",
						children: "Renseignez votre ville"
					}),
					" pour voir les gardes près de chez vous."
				]
			}),
			testDemoMode && (() => {
				const inMembersTab = tab === "missions" && missionSubTab === "members";
				const list = inMembersTab ? availableMembers : results;
				const demoIndices = list.map((it, i) => it?.is_demo ? i : -1).filter((i) => i !== -1);
				const realCount = list.length - demoIndices.length;
				const allHaveBadge = demoIndices.every((i) => !!list[i]?.is_demo);
				const audit = auditInterleave(list, 3);
				const observedPositions = audit.observedPositions;
				const expectedPositions = audit.expectedPositions;
				const missingPositions = audit.missingPositions;
				const unexpectedPositions = audit.unexpectedPositions;
				const strictInterleaveOk = inMembersTab ? true : audit.ok;
				const interleaveOk = strictInterleaveOk;
				const slotsByRule = realCount >= 3 ? Math.floor(realCount / 3) : 0;
				const interleavedExpectedCount = Math.min(slotsByRule, demoIndices.length);
				const trailingDemosCount = Math.max(0, demoIndices.length - interleavedExpectedCount);
				const expectedInterleavedPositions = expectedPositions.slice(0, interleavedExpectedCount);
				const tabLabel = tab === "sits" ? "Gardes" : inMembersTab ? "Membres dispo" : "Missions";
				const availableDemos = tab === "sits" ? DEMO_SITS.length : !inMembersTab ? DEMO_MISSIONS.length : 0;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `mx-6 mt-4 rounded-lg border-2 border-dashed p-4 text-sm space-y-2 ${!inMembersTab && !strictInterleaveOk ? "border-red-500 bg-red-50" : "border-amber-400 bg-amber-50"}`,
					"data-testid": "demo-test-panel",
					"data-demo-count": demoIndices.length,
					"data-real-count": realCount,
					"data-interleave-ok": interleaveOk ? "true" : "false",
					"data-strict-interleave-ok": strictInterleaveOk ? "true" : "false",
					"data-expected-positions": expectedPositions.join(","),
					"data-observed-positions": observedPositions.join(","),
					"data-missing-positions": missingPositions.join(","),
					"data-unexpected-positions": unexpectedPositions.join(","),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-mono font-bold text-amber-900 flex items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4" }),
									" MODE TEST DÉMOS, Onglet\xA0: ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "bg-amber-200 px-2 py-0.5 rounded",
										children: tabLabel
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: window.location.pathname,
								className: "text-xs text-amber-800 underline hover:no-underline",
								children: "Désactiver"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-4 text-[11px] text-amber-900/90 bg-white/60 rounded px-3 py-2 border border-amber-200",
							"data-testid": "demo-test-legend",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-mono font-semibold uppercase tracking-wide",
									children: "Légende\xA0:"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "test-legend-swatch test-legend-swatch--demo",
										"aria-hidden": "true"
									}), "Carte démo (anneau ambré + pastille « DEMO »)"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "test-legend-swatch test-legend-swatch--real",
										"aria-hidden": "true"
									}), "Carte réelle (anneau bleu + pastille « REAL »)"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: "La pastille en haut à gauche affiche la position dans la liste (#1, #2, …)."
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 md:grid-cols-4 gap-3 text-xs font-mono",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-white rounded p-2 border border-amber-200",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-muted-foreground",
										children: "Total liste"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-lg font-bold text-foreground",
										children: list.length
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-white rounded p-2 border border-amber-200",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-muted-foreground",
										children: "Vraies annonces"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-lg font-bold text-sky-700",
										children: realCount
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-white rounded p-2 border border-amber-200",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-muted-foreground",
										children: "Démos affichées"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-lg font-bold text-amber-700",
										children: demoIndices.length
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-white rounded p-2 border border-amber-200",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-muted-foreground",
										children: "Démos disponibles"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-lg font-bold text-foreground",
										children: availableDemos
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "text-xs space-y-1 pt-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: inMembersTab ? "text-sky-600" : demoIndices.length > 0 ? "text-emerald-600" : "text-red-600",
										children: inMembersTab ? "ℹ️" : demoIndices.length > 0 ? "✅" : "❌"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: inMembersTab ? "Onglet membres : aucune démo attendue (profils réels uniquement)." : demoIndices.length > 0 ? `Démos visibles aux positions : ${demoIndices.map((i) => `#${i + 1}`).join(", ")}` : "Aucune démo détectée, vérifier interleaveDemos()" })]
								}),
								!inMembersTab && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: allHaveBadge ? "text-emerald-600" : "text-red-600",
										children: allHaveBadge ? "✅" : "❌"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Badge « Annonce d'exemple » présent sur toutes les démos" })]
								}),
								!inMembersTab && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex items-center gap-2",
									"data-testid": "demo-test-assertion-interleave",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: strictInterleaveOk ? "text-emerald-600" : "text-red-600 font-bold",
										children: strictInterleaveOk ? "✅" : "❌"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: strictInterleaveOk ? "" : "text-red-700 font-semibold",
										children: [
											"Intercalation stricte\xA0:",
											" ",
											strictInterleaveOk ? realCount >= 3 ? "1 démo toutes les 3 vraies annonces (positions 4, 8, 12…)" : "trop peu de vraies annonces, démos placées en fin de liste" : `règle violée, ${missingPositions.length} manquante(s), ${unexpectedPositions.length} hors-règle (voir détails ci-dessous)`
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex items-center gap-2 text-muted-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "🎨" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										"Chaque carte est encadrée et numérotée\xA0: ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-amber-700 font-semibold",
											children: "DEMO"
										}),
										" en jaune, ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-sky-700 font-semibold",
											children: "REAL"
										}),
										" en bleu."
									] })]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-2 border-t border-amber-200",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between mb-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs font-mono font-bold text-amber-900",
									children: [
										"📊 Historique vérification (",
										demoCheckHistory.length,
										")"
									]
								}), demoCheckHistory.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setDemoCheckHistory([]),
									className: "text-[11px] text-amber-800 underline hover:no-underline",
									children: "Réinitialiser"
								})]
							}), demoCheckHistory.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-amber-800/70 italic",
								children: "Changez la ville, les dates, le tri ou l'onglet pour voir l'historique des vérifications s'enrichir ici."
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "overflow-x-auto rounded border border-amber-200 bg-white",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
									className: "w-full text-[11px] font-mono",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
										className: "bg-amber-100/70 text-amber-900",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "text-left px-2 py-1",
												children: "Heure"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "text-left px-2 py-1",
												children: "Trigger"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "text-left px-2 py-1",
												children: "Onglet"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "text-left px-2 py-1",
												children: "Ville"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "text-left px-2 py-1",
												children: "Dates"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "text-left px-2 py-1",
												children: "Tri"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "text-right px-2 py-1",
												children: "Réelles"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "text-right px-2 py-1",
												children: "Démos"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "text-left px-2 py-1",
												children: "Positions"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "text-center px-2 py-1",
												children: "OK ?"
											})
										] })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: demoCheckHistory.map((row, idx) => {
										const time = new Date(row.ts).toLocaleTimeString("fr-FR", {
											hour: "2-digit",
											minute: "2-digit",
											second: "2-digit"
										});
										const dates = row.startDate || row.endDate ? `${row.startDate || "…"} → ${row.endDate || "…"}` : ",";
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
											className: idx === 0 ? "bg-amber-50/80 border-b border-amber-100" : "border-b border-amber-50",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "px-2 py-1 text-muted-foreground whitespace-nowrap",
													children: time
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "px-2 py-1",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "bg-amber-200/70 px-1.5 py-0.5 rounded",
														children: row.trigger
													})
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "px-2 py-1",
													children: row.tab
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "px-2 py-1 max-w-[120px] truncate",
													title: row.city || ",",
													children: row.city || ","
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "px-2 py-1 whitespace-nowrap",
													children: dates
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "px-2 py-1",
													children: row.sort
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "px-2 py-1 text-right text-sky-700 font-semibold",
													children: row.real
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "px-2 py-1 text-right text-amber-700 font-semibold",
													children: row.demo
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "px-2 py-1 text-muted-foreground",
													children: row.positions.length > 0 ? row.positions.map((p) => `#${p}`).join(", ") : ","
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "px-2 py-1 text-center",
													children: row.tab === "members" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-sky-600",
														title: "Onglet membres : aucune démo attendue",
														children: "ℹ️"
													}) : row.interleaveOk ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-emerald-600",
														children: "✅"
													}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-red-600",
														title: "Intercalation cassée",
														children: "❌"
													})
												})
											]
										}, `${row.ts}-${idx}`);
									}) })]
								})
							})]
						}),
						!inMembersTab && !strictInterleaveOk && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-md border-2 border-red-500 bg-white p-3 text-xs space-y-2 shadow-sm",
							"data-testid": "demo-test-failure",
							role: "alert",
							"aria-live": "polite",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-mono font-bold text-red-700 flex items-center gap-2 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: "❌"
									}), "ÉCHEC INTERCALATION, la règle « 1 démo toutes les 3 vraies annonces » n'est pas respectée"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-red-900/80",
									children: [
										"Cause possible\xA0: changement de filtre, pagination ou tri qui réordonne la liste après",
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
											className: "bg-red-100 px-1 rounded",
											children: "interleaveDemos()"
										}),
										"."
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-red-50 rounded p-2 border border-red-200",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-red-700/70 text-[10px] uppercase tracking-wide",
												children: "Positions attendues"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-red-900 font-semibold",
												children: expectedPositions.length > 0 ? expectedPositions.map((p) => `#${p}`).join(", ") : ","
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-red-50 rounded p-2 border border-red-200",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-red-700/70 text-[10px] uppercase tracking-wide",
												children: "Positions observées"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-red-900 font-semibold",
												children: observedPositions.length > 0 ? observedPositions.map((p) => `#${p}`).join(", ") : ","
											})]
										}),
										missingPositions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-red-50 rounded p-2 border border-red-200",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-red-700/70 text-[10px] uppercase tracking-wide",
												children: "Démos manquantes"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-red-900 font-semibold",
												"data-testid": "demo-test-missing",
												children: missingPositions.map((p) => `#${p}`).join(", ")
											})]
										}),
										unexpectedPositions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-red-50 rounded p-2 border border-red-200",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-red-700/70 text-[10px] uppercase tracking-wide",
												children: "Démos hors-règle"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-red-900 font-semibold",
												"data-testid": "demo-test-unexpected",
												children: unexpectedPositions.map((p) => `#${p}`).join(", ")
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-red-900/70 text-[11px] pt-1 border-t border-red-200",
									children: [
										"Règle\xA0: pour ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: realCount }),
										" vraies annonces, on attend",
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: expectedInterleavedPositions.length }),
										" démo(s) intercalée(s) aux positions",
										" ",
										expectedInterleavedPositions.length > 0 ? expectedInterleavedPositions.map((p) => `#${p}`).join(", ") : ",",
										trailingDemosCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
											" + ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: trailingDemosCount }),
											" démo(s) en fin de liste."
										] })
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] text-amber-800/80 pt-1 border-t border-amber-200",
							children: [
								"Astuce\xA0: changez d'onglet (Gardes / Missions / Membres) et de filtres pour vérifier que les démos restent visibles partout. Ajoutez ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
									className: "bg-white px-1 rounded",
									children: "?testDemos=1"
								}),
								" à n'importe quelle URL de recherche pour réactiver ce mode."
							]
						})
					]
				});
			})(),
			viewMode === "list" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				ref: listTopRef,
				className: refreshing ? "p-6 opacity-60 transition-opacity" : "p-6",
				"aria-busy": refreshing ? true : void 0,
				"data-testid": "search-list",
				children: [searchError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchErrorAlert, {
					message: searchError,
					onRetry: () => {
						doSearch();
					}
				}) : loading && !refreshing && !firstSearchSettled && seedCardsHtml && tab === "sits" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 lg:gap-x-8 gap-y-8 sm:gap-y-10",
					"data-testid": "search-seed-cards",
					suppressHydrationWarning: true,
					dangerouslySetInnerHTML: { __html: seedCardsHtml }
				}) : loading && !refreshing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-6 sm:gap-y-10",
					children: Array.from({ length: 6 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "aspect-[4/3] w-full rounded-xl" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-4 w-3/4 rounded" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-3 w-1/2 rounded" })
						]
					}, i))
				}) : tab === "missions" && missionSubTab === "members" ? availableMembers.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-center py-16 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-12 w-12 mx-auto text-primary/30" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-heading font-semibold text-lg text-foreground",
							children: "Aucun membre disponible dans ce rayon"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Élargissez votre rayon de recherche."
						})
					]
				}) : (() => {
					const activePublishers = availableMembers.filter((m) => m.has_published_offre && !m.is_demo);
					const complementary = availableMembers.filter((m) => !m.has_published_offre || m.is_demo);
					const renderCard = (member) => {
						const memberFirstName = publicFirstName(member.first_name) || "Membre";
						const skillMeta = {
							jardin: {
								label: "Jardin",
								icon: Sprout
							},
							animaux: {
								label: "Animaux",
								icon: PawPrint
							},
							competences: {
								label: "Compétences",
								icon: GraduationCap
							},
							coups_de_main: {
								label: "Coups de main",
								icon: Handshake
							}
						};
						const skills = member.skill_categories || [];
						const visibleSkills = skills.slice(0, 2);
						const extraCount = skills.length - 2;
						const activeOfferTitle = member.primary_offre?.title;
						const seenSpecialSkills = /* @__PURE__ */ new Set();
						const specialSkills = [
							...member.specialty_label ? [member.specialty_label] : [],
							...tokenizeSkillPhrases(member.custom_skills || []),
							...tokenizeSkillPhrases(member.competences || [])
						].filter((label) => {
							const key = normalizeSkillKey(label);
							if (!key || seenSpecialSkills.has(key)) return false;
							seenSpecialSkills.add(key);
							return true;
						});
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `bg-card rounded-2xl border p-4 flex items-center gap-4 ${member.is_demo ? "border-amber-300/70 border-dashed" : member.has_published_offre ? "border-primary/40 ring-1 ring-primary/20" : "border-border"}`,
							children: [
								member.avatar_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: avatarImageUrl(member.avatar_url, 96),
									alt: "",
									className: "w-12 h-12 rounded-full object-cover shrink-0",
									loading: "lazy"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-12 h-12 rounded-full bg-accent flex items-center justify-center text-sm font-bold shrink-0 text-foreground",
									children: memberFirstName.charAt(0) || "?"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1 min-w-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 flex-wrap",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-base font-heading font-semibold text-foreground",
												children: memberFirstName
											}), member.has_published_offre && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] font-semibold uppercase tracking-wider bg-primary/15 text-primary rounded-full px-2 py-0.5",
												children: "Offre active"
											})]
										}),
										member.city && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-muted-foreground",
											children: [member.city, member.distance != null ? ` · à ${Math.round(member.distance)} km` : ""]
										}),
										activeOfferTitle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[13px] font-semibold text-foreground mt-1 line-clamp-2",
											children: activeOfferTitle
										}),
										member.specialty_label && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[13px] font-semibold text-amber-700 mt-1",
											children: member.specialty_label
										}),
										member.specialty_description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground italic line-clamp-2 mt-0.5",
											children: member.specialty_description
										}),
										!member.specialty_description && member.bio && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground line-clamp-2 mt-1",
											children: sanitizeBioForCard(member.bio)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap gap-1.5 mt-1.5",
											children: [visibleSkills.map((s) => {
												const meta = skillMeta[s];
												if (!meta) return null;
												const Icon = meta.icon;
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "flex items-center gap-1 bg-primary/10 text-primary rounded-full text-xs px-3 py-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-3 w-3" }), meta.label]
												}, s);
											}), extraCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-xs text-muted-foreground self-center",
												children: ["+", extraCount]
											})]
										}),
										specialSkills.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap gap-1.5 mt-1.5",
											children: [specialSkills.slice(0, 3).map((skill) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "rounded-full border border-accent bg-accent/50 text-accent-foreground text-xs px-2.5 py-0.5",
												children: skill
											}, skill)), specialSkills.length > 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-xs text-muted-foreground self-center",
												children: ["+", specialSkills.length - 3]
											})]
										}),
										(member.avgRating || member.sitsCount > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-muted-foreground mt-1",
											children: [member.avgRating && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: ["★ ", member.avgRating] }), member.sitsCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
												" · ",
												member.sitsCount,
												" garde",
												member.sitsCount > 1 ? "s" : ""
											] })]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex flex-col items-end gap-2 shrink-0",
									children: member.is_demo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-semibold uppercase tracking-wider bg-amber-100 text-amber-800 rounded-full px-2 py-1",
										children: "Exemple"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											onClick: (e) => e.stopPropagation(),
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FavoriteButton, {
												targetType: "sitter",
												targetId: member.id,
												size: "sm"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											onClick: (e) => e.stopPropagation(),
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InviteToMySitButton, { sitter: {
												id: member.id,
												first_name: memberFirstName
											} })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: `/gardiens/${member.id}`,
											className: "text-sm text-primary font-semibold hover:underline",
											children: "Voir le profil →"
										})
									] })
								})
							]
						}, member.id);
					};
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-6",
						children: [activePublishers.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-baseline justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
									className: "font-heading font-semibold text-foreground text-base",
									children: ["Membres avec une offre publiée", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "ml-2 text-xs font-normal text-muted-foreground",
										children: [
											"(",
											activePublishers.length,
											")"
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground italic",
									children: "Annonces actives de coup de main"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-1 md:grid-cols-2 gap-4",
								children: activePublishers.map(renderCard)
							})]
						}), complementary.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
							className: "group rounded-2xl border border-border bg-muted/30 open:bg-transparent",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
								className: "cursor-pointer list-none px-4 py-3 flex items-center justify-between gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "font-heading font-semibold text-foreground text-sm",
										children: [activePublishers.length > 0 ? "Autres membres déclarés disponibles" : "Membres déclarés disponibles", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "ml-2 text-xs font-normal text-muted-foreground",
											children: [
												"(",
												complementary.length,
												")"
											]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: "Pas d'annonce active, mais ouverts à être contactés."
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs text-primary font-semibold group-open:hidden",
										children: "Afficher ▾"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs text-primary font-semibold hidden group-open:inline",
										children: "Masquer ▴"
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-1 md:grid-cols-2 gap-4 p-4 pt-2",
								children: complementary.map(renderCard)
							})]
						})]
					});
				})() : results.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [nearestShown.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaEmptySearchBubble, {
					hasFilters: hasActiveFilters,
					radius: radius[0],
					zoneMode,
					activeFilters: {
						emergencyOnly,
						verifiedOnly,
						withPhotosOnly,
						environments,
						housingTypes,
						animalTypes,
						startDate,
						endDate,
						duration
					},
					onExpandToRegion: () => {
						noteGesture("alma_region");
						setZoneMode("region");
						setRadius([100]);
					},
					onOpenAlert: () => {
						handleCreateAlert();
					},
					isVisitor,
					visitorSearchPath,
					onRelaxFilter: (filter) => {
						if (filter === "emergencyOnly") setEmergencyOnly(false);
						else if (filter === "verifiedOnly") setVerifiedOnly(false);
						else if (filter === "withPhotosOnly") setWithPhotosOnly(false);
						else if (filter === "environments") setEnvironments([]);
						else if (filter === "housingType") setHousingTypes([]);
						else if (filter === "animalTypes") setAnimalTypes([]);
						else if (filter === "dates") {
							setStartDate("");
							setEndDate("");
						} else if (filter === "duration") setDuration("all");
					}
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchEmptyState, {
					tab,
					setTab,
					zoneMode,
					setZoneMode: (m) => {
						noteGesture(`empty_${m}`);
						setZoneMode(m);
					},
					densityCounts,
					nearbyRegions,
					nearbyZones,
					launchModeCount,
					crossTabCount,
					city,
					alertCreated,
					isCreatingAlert,
					handleCreateAlert,
					sitterProfile,
					handleActivateAvailable,
					trackEvent
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					(() => {
						const outOfZoneVisible = tab === "sits" && !loading && zoneMode !== "france" && densityCounts.france > densityCounts.radius;
						const showDiscovery = !isPublic && tab === "sits" && !outOfZoneVisible;
						const showAffinity = tab === "sits" && !!user && !!sitterProfile && !outOfZoneVisible && !showDiscovery;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [showDiscovery && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitterDiscoveryBanner, {
							totalFrance: densityCounts.france,
							totalRadius: densityCounts.radius,
							zoneMode,
							city,
							alertCreated,
							isCreatingAlert,
							onCreateAlert: handleCreateAlert,
							isAvailable: !!sitterProfile?.is_available,
							onActivateAvailable: handleActivateAvailable,
							onExpandToFrance: () => {
								trackEvent("search_empty_action", {
									source: "discovery_banner",
									metadata: {
										action: "expand_to_france",
										from: zoneMode,
										radius_count: densityCounts.radius,
										france_count: densityCounts.france
									}
								});
								noteGesture("discovery_france");
								setZoneMode("france");
							}
						}), showAffinity && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mb-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AffinityMissingCTA, {
								side: "sitter",
								profile: sitterProfile,
								context: "search_listing",
								scope: "list"
							})
						})] });
					})(),
					tab === "missions" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4",
						children: results.map((item, idx) => renderCard(item, idx))
					}) : (() => {
						const activeAllReal = results.filter((r) => !r.is_demo && !r.isAssigned && !r.isCompleted && !r.isPast);
						const activeReal = bandsAvailable && distanceBand !== null ? activeAllReal.filter((r) => distanceBandOf(r) === distanceBand) : activeAllReal;
						const visibleActive = activeReal.slice(0, visibleCount);
						const hasMore = visibleActive.length < activeReal.length;
						const gridCls = lookBar ? "grid grid-cols-1" : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 lg:gap-x-8 gap-y-8 sm:gap-y-10";
						let globalIdx = 0;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: visibleActive.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "mb-10",
							children: [(() => {
								const grouped = bandsAvailable;
								const alertLine = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertActionLine, {
									userId: user?.id ?? null,
									visitorSignupHref: isVisitor ? visitorSectorSignupUrl(visitorSearchPath) : null,
									declaredRadiusKm,
									homeCity: userCity || null
								}, "alert-line");
								const ownerLine = isVisitor ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerVisitorLine, {
									city: city || null,
									href: city ? `/recherche-gardiens?ville=${encodeURIComponent(city)}` : ownerPublishHref(true, "annonces")
								}, "owner-line") : null;
								if (!grouped) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: gridCls,
										children: visibleActive.map((item) => renderCard(item, globalIdx++))
									}),
									alertLine,
									ownerLine
								] });
								const cells = [];
								const shownCards = visibleActive;
								let alertPlaced = false;
								let ownerPlaced = false;
								shownCards.forEach((item, i) => {
									cells.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Fragment, { children: renderCard(item, globalIdx++) }, `card-${item.id}`));
									if (!alertPlaced && i + 1 === gridColumns) {
										alertPlaced = true;
										cells.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "col-span-full -my-2 [&>*]:my-0",
											children: alertLine
										}, "alert-cell"));
									}
									if (ownerLine && !ownerPlaced && i + 1 === gridColumns * 2) {
										ownerPlaced = true;
										cells.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "col-span-full -my-2 [&>*]:my-0",
											children: ownerLine
										}, "owner-cell"));
									}
								});
								if (!alertPlaced) cells.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "col-span-full -my-2 [&>*]:my-0",
									children: alertLine
								}, "alert-cell"));
								if (ownerLine && !ownerPlaced) cells.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "col-span-full -my-2 [&>*]:my-0",
									children: ownerLine
								}, "owner-cell"));
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [bandFilterBar, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: gridCls,
									"data-testid": "distance-grid",
									children: cells
								})] });
							})(), hasMore && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-8 flex justify-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setVisibleCount((c) => c + 12),
									className: "rounded-full border border-border bg-card hover:bg-accent hover:border-primary/40 px-6 py-2.5 text-sm font-medium text-foreground transition-colors",
									children: t("search_results.load_more", { count: activeReal.length - visibleActive.length })
								})
							})]
						}) });
					})(),
					tab === "sits" && (intlCount === null || intlCount > 0) && !loading && results.length > 0 && !(nearestShown.length > 0 && !results.some((r) => !r.is_demo && !r.isAssigned && !r.isCompleted && !r.isPast)) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-8 flex justify-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/annonces/international",
							className: "inline-flex items-center gap-2 rounded-full border border-border bg-card hover:bg-accent hover:border-primary/40 text-sm text-foreground px-4 py-2 transition-colors",
							"aria-label": intlCount === null ? t("search_results.intl_link_nocount") : t("search_results.intl_link_aria", { count: intlCount }),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Earth, { className: "h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: intlCount === null ? t("search_results.intl_link_nocount") : t("search_results.intl_link", { count: intlCount }) })]
						})
					})
				] }), tab === "sits" && !searchError && !(loading && !refreshing) && nearestShown.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NearestOutsideSection, {
					items: nearestShown,
					radiusKm: radius[0],
					franceCount: densityCounts.france,
					renderCard: (item, idx) => renderCard(item, idx === 0 && results.filter((r) => !r.is_demo && !r.isAssigned && !r.isCompleted && !r.isPast).length === 0 ? 0 : void 0),
					onSeeFrance: () => {
						trackEvent("search_outofzone_click", {
							source: "nearest_outside",
							metadata: {
								action: "expand_zone",
								to: "france",
								previous_mode: zoneMode,
								count_radius: densityCounts.radius,
								count_france: densityCounts.france
							}
						});
						setZoneModeByUser("france");
					},
					trackEvent
				})]
			}) : searchError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchErrorAlert, {
					message: searchError,
					onRetry: () => {
						doSearch();
					}
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [bandFilterBar && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "px-4 sm:px-6 pt-4 [&>*]:mb-3",
				children: bandFilterBar
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
				fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-center justify-center h-[calc(100vh-200px)]",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground",
						children: t("search_results.map_loading")
					})
				}),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchMapView, {
					results: mapResults,
					resultCoords,
					userCoords,
					hasAccess,
					isLoggedIn: !!user,
					formatDate,
					tab,
					sitterEligible,
					renderCard
				})
			})] })
		]
	}), isMobile && tab === "sits" && availableSitsCount > 0 && !lookBar && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: `fixed left-1/2 -translate-x-1/2 z-[1200] sm:hidden ${viewMode === "map" ? "bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px)+var(--fb-card-h,0px)+9.5rem+env(safe-area-inset-bottom))]" : "bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px)+var(--fb-card-h,0px)+14px+env(safe-area-inset-bottom))]"}`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			onClick: () => setViewMode(viewMode === "list" ? "map" : "list"),
			className: "inline-flex items-center gap-2 rounded-full bg-foreground text-background shadow-xl px-5 py-3 text-sm font-semibold transition-transform active:scale-95",
			"aria-label": viewMode === "list" ? "Voir la carte" : "Voir la liste",
			children: viewMode === "list" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Map$1, { className: "h-4 w-4" }), "Carte"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutGrid, { className: "h-4 w-4" }), "Liste"] })
		})
	})] });
};
/** Panne de recherche : même encart en liste et en carte, jamais un faux état vide. Réessayer relance avec les critères courants. */
function SearchErrorAlert({ message, onRetry }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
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
				children: [message, " Vérifiez votre connexion, puis réessayez."]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "button",
				variant: "outline",
				onClick: onRetry,
				className: "gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, {
					className: "h-4 w-4",
					"aria-hidden": "true"
				}), "Réessayer"]
			})
		]
	});
}
//#endregion
export { SearchSitter as default, distanceBandOf };
