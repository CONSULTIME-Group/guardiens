import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { o as useNavigate$1, s as useParams$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { i as i18n, o as useTranslation } from "./react-DN1aXhBb.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as lazyWithRetry } from "./lazyWithRetry-B5uZHtWX.mjs";
import { t as ArrowRight } from "../_libs/lucide-react6.mjs";
import { t as Coffee } from "../_libs/lucide-react48.mjs";
import { i as Droplets, n as Store, r as Navigation, t as TreePine } from "../_libs/lucide-react58.mjs";
import { t as ExternalLink } from "../_libs/lucide-react61.mjs";
import { t as Footprints } from "../_libs/lucide-react68.mjs";
import { t as MapPin } from "../_libs/lucide-react106.mjs";
import { t as Stethoscope } from "../_libs/lucide-react147.mjs";
import { t as Trees } from "../_libs/lucide-react154.mjs";
import { n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as PageBreadcrumb } from "./PageBreadcrumb-C5YFlIe1.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { r as slugify } from "./normalize-CXBXcD-i.mjs";
import { t as cityAt } from "./cityGrammar-DHrE2JMj.mjs";
import { i as useKeysEnabled } from "./useKeysGrades-Bz7u7-47.mjs";
import { t as PublicLoadError } from "./ErrorPage-D1Mhq6bh.mjs";
import { a as walksPending, i as useCityWalks, t as GuideWalksBlock } from "./GuideWalksBlock-D2OW2kKm.mjs";
import NotFound from "./NotFound-aIkpHi4m.mjs";
import { t as buildOgImageUrl } from "./ogImage-CQ_9zFpp.mjs";
import { s as coinShown } from "./keysCoin-siIOJva-.mjs";
import { i as ownerPublishHref } from "./almaVisitorSearch-CKx91u0X.mjs";
import { f as useDepartmentPageExists, i as HouseSittingGuideInsert, l as pilotProofLine, n as COMMERCIAL_DESCRIPTION, r as GUIDE_OVERRIDES, t as COMMERCIAL_CATEGORIES } from "./useDepartmentPageExists-5ZxZwNbp.mjs";
import { a as coinPending, o as useCoinStats, t as CoinCarnet } from "./useKeysCoin-BD8G4Yix.mjs";
import { t as useCityPageExists } from "./useCityPageExists-B3dQPjMz.mjs";
import { a as googlePlaceUrl, i as formatDistance, n as countryLabel, o as haversineM, r as directionsUrl, s as normName, t as CATEGORY_RULES } from "./source-CVoJP8vm.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/GuideDetail-CWiPEAbR.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
i18n.addResourceBundle("fr", "common", JSON.parse("{\"guide_detail\":{\"loading\":\"Chargement...\",\"not_found\":\"Guide introuvable.\",\"back_to_guides\":\"← Retour aux guides\",\"back\":\"Retour\",\"meta_title\":\"Où promener son chien à {{city}} : parcs, balades, adresses\",\"meta_description\":\"Parcs, aires canines et balades à {{city}} pour sortir votre chien, avec les règles de laisse, les vétérinaires et les adresses qui l'accueillent. {{ideal}}\",\"meta_title_places\":\"Guide chien à {{city}} : parcs, balades et adresses dog-friendly | Guardiens\",\"title_places\":\"Guide chien à {{city}} : parcs, balades et adresses dog-friendly\",\"meta_title_nature\":\"Où promener son chien à {{city}} : parcs et balades\",\"title_nature\":\"Où promener son chien à {{city}} : parcs et balades\",\"meta_description_nature\":\"Parcs, espaces verts et balades à {{city}} pour sortir votre chien, avec les règles de laisse à connaître. {{ideal}}\",\"breadcrumb\":\"Guides locaux\",\"header_alt\":\"Guide chien {{city}}\",\"title\":\"Où promener son chien à {{city}} : parcs, balades et adresses utiles\",\"search_placeholder\":\"Rechercher un lieu, un parc, un véto...\",\"places_count\":\"{{count}} lieux référencés\",\"see_sits\":\"Voir les gardes à {{city}}\",\"see_department\":\"Voir {{department}}\",\"small_missions\":\"Entraide\",\"dogs_welcome\":\"Chiens bienvenus\",\"leash\":\"En laisse\",\"leash_free\":\"Chiens libres\",\"good_to_know\":\"Bon à savoir : {{tips}}\",\"nearby_title\":\"Autres guides locaux : {{department}}\",\"nearby_title_city\":\"Guides locaux autour de {{city}}\",\"related_title\":\"Articles sur {{city}}\",\"read\":\"Lire\",\"cta_question\":\"Vous allez garder à {{city}} ?\",\"categories\":{\"dog_park\":\"Espaces pour chiens\",\"general_park\":\"Parcs et forêts\",\"walk_trail\":\"Balades & sentiers\",\"vet\":\"Vétérinaires\",\"dog_friendly_cafe\":\"Cafés & restos dog-friendly\",\"dog_friendly_restaurant\":\"Restaurants dog-friendly\",\"pet_shop\":\"Animaleries\",\"water_point\":\"Points d'eau\"},\"questions\":{\"dog_park\":\"Où promener son chien à {{city}} ?\",\"general_park\":\"Quels parcs et forêts autour de {{city}} ?\",\"walk_trail\":\"Quelles balades faire avec un chien autour de {{city}} ?\",\"vet\":\"Quel vétérinaire appeler à {{city}} ?\",\"dog_friendly_cafe\":\"Peut-on entrer au café ou au restaurant avec son chien à {{city}} ?\",\"dog_friendly_restaurant\":\"Quels restaurants acceptent les chiens à {{city}} ?\",\"pet_shop\":\"Où acheter des croquettes à {{city}} ?\",\"water_point\":\"Où trouver un point d'eau pour son chien à {{city}} ?\"},\"essentials\":{\"title\":\"L'essentiel pour garder un chien à {{city}}\",\"leash_q\":\"Faut-il tenir son chien en laisse à {{city}} ?\",\"source_prefix\":\"Source : {{source}}\",\"places_answer\":\"{{count}} lieux référencés, dont {{names}}\",\"and_more\":\"et {{count}} autres\"},\"links\":{\"directions\":\"Itinéraire\",\"google_reviews\":\"Avis sur Google Maps\",\"source_osm\":\"Source : OpenStreetMap\"}}}"), true, true);
var cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
function guideFiche(keyPoints, leashRule) {
	if (keyPoints && keyPoints.length > 0) return keyPoints.slice(0, 5).map((k) => {
		const cut = k.indexOf(" : ");
		if (cut > 0 && cut <= 34) return {
			label: k.slice(0, cut),
			text: cap(k.slice(cut + 3))
		};
		return {
			label: "À retenir",
			text: k
		};
	});
	return leashRule ? [{
		label: "Laisse",
		text: leashRule
	}] : [];
}
/** « parcs, aires canines et règles » devient « Parcs, aires canines et règles ». */
function guideSubtitle(rest) {
	return cap(rest.trim());
}
/** Distance maximale affichée pour une catégorie : son rayon maximal plus 2 km, au moins 52 km. */
function guideMaxKmFor(category) {
	const rule = CATEGORY_RULES[category];
	return Math.max(52, rule ? rule.maxRadius / 1e3 + 2 : 52);
}
function visibleGuidePlaces(places, guide, curatedIds) {
	const abroad = Boolean(guide?.country) && guide.country.toUpperCase() !== "FR";
	const sourcedMode = Boolean(guide?.places_sourced_at) || abroad;
	const isCurated = (p) => Boolean(curatedIds?.has(p.id));
	const curatedNames = new Set(places.filter(isCurated).map((p) => normName(p.name)));
	let kept = sourcedMode ? places.filter((p) => isCurated(p) || Boolean(p.source_url) && !curatedNames.has(normName(p.name))) : curatedIds ? places.filter(isCurated) : places;
	const cLat = guide?.latitude;
	const cLon = guide?.longitude;
	if (cLat != null && cLon != null) kept = kept.filter((p) => p.latitude == null || p.longitude == null || haversineM(cLat, cLon, p.latitude, p.longitude) <= guideMaxKmFor(p.category) * 1e3);
	if (!sourcedMode) return kept;
	const dist = (p) => {
		if (p.distance_km === null || p.distance_km === void 0 || p.distance_km === "") return Number.POSITIVE_INFINITY;
		const d = Number(p.distance_km);
		return Number.isFinite(d) ? d : Number.POSITIVE_INFINITY;
	};
	const order = /* @__PURE__ */ new Map();
	for (const p of kept) if (!order.has(p.category)) order.set(p.category, order.size);
	return [...kept].sort((a, b) => order.get(a.category) - order.get(b.category) || dist(a) - dist(b) || a.name.localeCompare(b.name));
}
/**
* Guides locaux : maillage et faits citables (lot GL4, 14/10/2026).
*
* - Guides voisins par distance réelle (coordonnées vérifiées à l'étape 1 du
*   protocole), au lieu du seul département : utile aux frontières de
*   départements et indispensable à l'étranger, où le département est vide.
* - Faits citables par les moteurs (vétérinaire le plus proche, balades à
*   moins de 15 km, date de vérification), tirés des seuls lieux sourcés.
*/
/** Guides voisins : les plus proches dans `maxKm`, sinon ceux du même département. */
function nearestGuides(current, all, max = 6, maxKm = 150) {
	const others = (Array.isArray(all) ? all : []).filter((g) => g.id !== current.id);
	if (current.latitude != null && current.longitude != null) {
		const near = others.filter((g) => g.latitude != null && g.longitude != null).map((g) => ({
			...g,
			distanceKm: Math.round(haversineM(current.latitude, current.longitude, g.latitude, g.longitude) / 1e3)
		})).filter((g) => g.distanceKm <= maxKm).sort((a, b) => a.distanceKm - b.distanceKm).slice(0, max);
		if (near.length) return near;
	}
	if (!current.department) return [];
	return others.filter((g) => g.department && g.department === current.department).slice(0, max).map((g) => ({
		...g,
		distanceKm: null
	}));
}
/** Nom affiché : la ville seule en France, avec le pays ailleurs (« Saint Ludger, Canada »). */
function guidePlaceName(g) {
	const c = (g.country || "FR").toUpperCase();
	return c === "FR" ? g.city : `${g.city}, ${countryLabel(c)}`;
}
var dist = (p) => {
	if (p.distance_km === null || p.distance_km === void 0 || p.distance_km === "") return null;
	const d = Number(p.distance_km);
	return Number.isFinite(d) ? d : null;
};
/** Faits courts et vérifiables, chacun avec sa question (FAQ affichée et balisée). */
function guideFacts(city, places, verifiedAt) {
	const sourced = places.filter((p) => p.source_url);
	const out = [];
	const vets = sourced.filter((p) => p.category === "vet" && dist(p) != null).sort((a, b) => dist(a) - dist(b));
	if (vets[0]) out.push({
		question: `Où est le vétérinaire le plus proche de ${city} ?`,
		answer: `${vets[0].name}, à ${formatDistance(dist(vets[0]) * 1e3)} du centre de ${city}.`
	});
	const nature = sourced.filter((p) => [
		"general_park",
		"walk_trail",
		"dog_park"
	].includes(p.category) && dist(p) != null && dist(p) <= 15);
	if (nature.length) out.push({
		question: `Combien de lieux de promenade pour chien à moins de 15 km de ${city} ?`,
		answer: `${nature.length} lieu${nature.length > 1 ? "x" : ""} de promenade référencé${nature.length > 1 ? "s" : ""} à moins de 15 km, dont ${nature.slice(0, 3).map((p) => p.name).join(", ")}.`
	});
	if (verifiedAt && sourced.length) {
		const d = new Date(verifiedAt);
		if (!Number.isNaN(d.getTime())) out.push({
			question: `D'où viennent les adresses de ce guide ?`,
			answer: `Des données OpenStreetMap, vérifiées le ${d.toLocaleDateString("fr-FR", {
				day: "numeric",
				month: "long",
				year: "numeric"
			})} : chaque lieu renvoie à sa fiche source.`
		});
	}
	return out;
}
/**
* Lot GFMT1 : titre du bloc propriétaire des guides refondus. Même phrase que
* la preuve des pages villes v2 ; sans gardien connu, une invitation à publier.
*/
function guideOwnerTitle(city, residents, nearby) {
	return pilotProofLine(city, residents, nearby) ?? `Publiez votre garde ${cityAt(city)}`;
}
var GuideOwnerBlock = ({ slug, city }) => {
	const { user } = useAuth();
	const { data: counts } = useQuery({
		queryKey: ["guide-owner-counts", slug],
		staleTime: 3e5,
		queryFn: async () => {
			const { data } = await supabase.from("seo_city_pages").select("sitter_count, nearby_sitter_count").eq("slug", slug).eq("published", true).maybeSingle();
			return data ?? null;
		}
	});
	const title = guideOwnerTitle(city, counts?.sitter_count ?? 0, counts?.nearby_sitter_count ?? 0);
	const href = ownerPublishHref(!user, "guide");
	const onPublish = () => {
		try {
			trackEvent("owner_publish_bar_clicked", {
				source: "city_guide",
				metadata: { guide: slug }
			});
		} catch {}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "max-w-5xl mx-auto px-4 pt-8",
		"data-testid": "guide-owner-block",
		"aria-labelledby": "guide-owner-title",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative overflow-hidden rounded-[22px] p-6 text-[#FAF8F5] md:p-8 flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-8",
			style: { background: "linear-gradient(140deg, #1E4635 0%, #2C6D50 100%)" },
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex max-w-xl flex-col gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs font-semibold uppercase tracking-[0.12em] text-[#E9D9B8]",
						children: ["Vous partez, votre chien reste ", cityAt(city)]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "guide-owner-title",
						className: "font-heading text-2xl font-semibold leading-tight",
						children: title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[15px] leading-relaxed text-[#FAF8F5]/85",
						children: "Publiez vos dates : les gardiens à proximité vous écrivent et vous choisissez. Guardiens est gratuit."
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: href,
				onClick: onPublish,
				"data-testid": "guide-owner-publish",
				className: "inline-flex min-h-12 shrink-0 items-center justify-center self-start rounded-full bg-[#FAF8F5] px-6 py-3 text-[15px] font-bold text-[#1E4635] hover:bg-white transition-colors md:self-center",
				children: ["Publier une annonce ", cityAt(city)]
			})]
		})
	});
};
var GuideMapLazy = lazyWithRetry(() => import("./GuideMapLazy-BUbHh4Mp.mjs"), "GuideMapLazy");
var CATEGORY_CONFIG = {
	dog_park: {
		key: "dog_park",
		icon: TreePine,
		color: "hsl(var(--primary))"
	},
	general_park: {
		key: "general_park",
		icon: Trees,
		color: "hsl(var(--primary))"
	},
	walk_trail: {
		key: "walk_trail",
		icon: Footprints,
		color: "hsl(27, 35%, 59%)"
	},
	vet: {
		key: "vet",
		icon: Stethoscope,
		color: "hsl(0, 84%, 60%)"
	},
	dog_friendly_cafe: {
		key: "dog_friendly_cafe",
		icon: Coffee,
		color: "hsl(27, 35%, 59%)"
	},
	dog_friendly_restaurant: {
		key: "dog_friendly_restaurant",
		icon: Coffee,
		color: "hsl(27, 35%, 59%)"
	},
	pet_shop: {
		key: "pet_shop",
		icon: Store,
		color: "hsl(270, 50%, 60%)"
	},
	water_point: {
		key: "water_point",
		icon: Droplets,
		color: "hsl(200, 70%, 50%)"
	}
};
var SCHEMA_TYPE_MAP = {
	dog_park: "Park",
	general_park: "Park",
	walk_trail: "Place",
	vet: "VeterinaryCare",
	dog_friendly_cafe: "FoodEstablishment",
	dog_friendly_restaurant: "Restaurant",
	pet_shop: "PetStore",
	water_point: "Place"
};
/**
* Liens d'un lieu (lots GL) : itinéraire et fiche Google Maps (avis et note,
* lus chez Google), source OpenStreetMap. Aucune note Google n'est recopiée
* ici : les conditions de Google ne permettent de conserver que l'identifiant
* du lieu, et la carte de la page est une carte OpenStreetMap.
*/
var PlaceLinks = ({ place }) => {
	const { t } = useTranslation();
	const route = directionsUrl(place);
	const google = googlePlaceUrl(place);
	if (!route && !google && !place.source_url) return null;
	const linkClass = "inline-flex min-h-11 items-center gap-1 text-xs text-primary hover:underline underline-offset-4";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-wrap items-center gap-x-4 mt-1",
		children: [
			route && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				href: route,
				target: "_blank",
				rel: "noopener noreferrer",
				className: linkClass,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigation, {
					className: "h-3.5 w-3.5",
					"aria-hidden": "true"
				}), t("guide_detail.links.directions")]
			}),
			google && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				href: google,
				target: "_blank",
				rel: "noopener noreferrer",
				className: linkClass,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, {
					className: "h-3.5 w-3.5",
					"aria-hidden": "true"
				}), t("guide_detail.links.google_reviews")]
			}),
			place.source_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: place.source_url,
				target: "_blank",
				rel: "noopener noreferrer",
				className: "inline-flex min-h-11 items-center text-xs text-muted-foreground hover:underline underline-offset-4",
				children: t("guide_detail.links.source_osm")
			})
		]
	});
};
var GuideDetail = () => {
	const { t } = useTranslation();
	const { slug } = useParams$1();
	useNavigate$1();
	const [activeCat, setActiveCat] = (0, import_react.useState)(null);
	const [showAllPlaces, setShowAllPlaces] = (0, import_react.useState)(false);
	const { data: rawGuide, isLoading: guideLoading, isError: guideFailed } = useQuery({
		queryKey: ["city-guide", slug],
		queryFn: async () => {
			const { data, error } = await supabase.from("city_guides").select("*").eq("slug", slug).eq("published", true).maybeSingle();
			if (error) throw error;
			return data;
		},
		enabled: !!slug
	});
	const override = rawGuide ? GUIDE_OVERRIDES[rawGuide.slug] : void 0;
	const guide = (0, import_react.useMemo)(() => rawGuide && override ? {
		...rawGuide,
		intro: override.intro,
		ideal_for: override.idealFor,
		leash_rule: override.leashRule,
		leash_rule_source: override.leashRuleSource
	} : rawGuide, [rawGuide, override]);
	const hasCityPage = useCityPageExists(guide?.slug ?? null);
	const hasDepartmentPage = useDepartmentPageExists(guide?.department ? slugify(guide.department) : null);
	const { data: rawPlaces = [], isSuccess: placesLoaded, isError: placesFailed } = useQuery({
		queryKey: ["guide-places", guide?.id],
		queryFn: async () => {
			const { data, error } = await supabase.from("city_guide_places").select("*").eq("city_guide_id", guide.id).order("category").order("name");
			if (error) throw error;
			return data || [];
		},
		enabled: !!guide?.id
	});
	const places = (0, import_react.useMemo)(() => {
		const curated = override ? new Set(Object.keys(override.places)) : null;
		return visibleGuidePlaces(rawPlaces, rawGuide, curated).map((p) => {
			const o = override?.places[p.id];
			if (!o) return p;
			const commercial = COMMERCIAL_CATEGORIES.has(p.category);
			return {
				...p,
				...o,
				description: commercial ? COMMERCIAL_DESCRIPTION[p.category] : o.description ?? p.description,
				dogs_welcome: !commercial && o.dogs_welcome === true,
				leash_required: commercial ? null : o.leash_required ?? null
			};
		});
	}, [
		rawPlaces,
		rawGuide,
		override
	]);
	const guideWalks = useCityWalks(guide?.slug, 6);
	const guideCoin = useCoinStats(guide?.slug);
	const { enabled: keysOpen } = useKeysEnabled();
	const coinHasShare = !guideCoin.isPending && (!coinShown(guideCoin.data) || keysOpen);
	const contentReady = !guideLoading && (!guide ? true : placesLoaded && !walksPending(guide.slug, guideWalks) && !coinPending(guide.slug, guideCoin));
	(0, import_react.useEffect)(() => {
		if (contentReady) window.prerenderReady = true;
	}, [contentReady]);
	const { data: meshGuides = [] } = useQuery({
		queryKey: ["guides-mesh"],
		queryFn: async () => {
			const { data, error } = await supabase.from("city_guides").select("id, city, slug, department, country, latitude, longitude").eq("published", true);
			if (error) throw error;
			return data || [];
		},
		enabled: !!guide?.id,
		staleTime: 6e5
	});
	const nearbyGuides = (0, import_react.useMemo)(() => guide ? nearestGuides(guide, meshGuides) : [], [guide, meshGuides]);
	const { data: relatedArticles = [] } = useQuery({
		queryKey: ["guide-articles", guide?.city],
		queryFn: async () => {
			const { data } = await supabase.from("articles").select("slug, title, excerpt").eq("published", true).or(`city.ilike.%${guide.city}%,tags.cs.{${guide.city.toLowerCase()}}`).limit(3);
			return data || [];
		},
		enabled: !!guide?.city
	});
	const allCategories = (0, import_react.useMemo)(() => [...new Set(places.map((p) => p.category))], [places]);
	const filteredPlaces = (0, import_react.useMemo)(() => activeCat && allCategories.includes(activeCat) ? places.filter((p) => p.category === activeCat) : places, [
		places,
		activeCat,
		allCategories
	]);
	const categories = [...new Set(filteredPlaces.map((p) => p.category))];
	const allWithCoords = places.filter((p) => p.latitude && p.longitude);
	const filteredWithCoords = filteredPlaces.filter((p) => p.latitude && p.longitude);
	const placesWithCoords = filteredWithCoords.length > 0 ? filteredWithCoords : allWithCoords;
	const catWithoutPins = !!activeCat && filteredWithCoords.length === 0 && allWithCoords.length > 0;
	const hasCommercialPlaces = places.some((p) => [
		"vet",
		"pet_shop",
		"dog_friendly_cafe",
		"dog_friendly_restaurant"
	].includes(p.category));
	const placesSchema = (0, import_react.useMemo)(() => {
		if (!guide || places.length === 0) return null;
		const list = {
			"@type": "ItemList",
			name: `Lieux utiles pour garder un chien à ${guide.city}`,
			numberOfItems: places.length,
			itemListElement: places.map((place, index) => {
				const item = {
					"@type": SCHEMA_TYPE_MAP[place.category] || "Place",
					name: place.name,
					description: place.description,
					address: {
						"@type": "PostalAddress",
						streetAddress: place.address,
						addressLocality: guide.city,
						addressRegion: guide.department,
						addressCountry: guide.country || "FR"
					}
				};
				if (place.source_url) item.sameAs = place.source_url;
				if (place.latitude != null && place.longitude != null) item.geo = {
					"@type": "GeoCoordinates",
					latitude: place.latitude,
					longitude: place.longitude
				};
				return {
					"@type": "ListItem",
					position: index + 1,
					item
				};
			})
		};
		return {
			"@context": "https://schema.org",
			"@type": "WebPage",
			url: `https://guardiens.fr/guides/${guide.slug}`,
			name: `Guide local de ${guidePlaceName(guide)}`,
			...guide.places_sourced_at ? { dateModified: guide.places_sourced_at } : {},
			...guide.latitude != null && guide.longitude != null ? { about: {
				"@type": "Place",
				name: guidePlaceName(guide),
				geo: {
					"@type": "GeoCoordinates",
					latitude: guide.latitude,
					longitude: guide.longitude
				},
				address: {
					"@type": "PostalAddress",
					addressLocality: guide.city,
					addressCountry: guide.country || "FR"
				}
			} } : {},
			mainEntity: list
		};
	}, [places, guide]);
	const essentials = (0, import_react.useMemo)(() => {
		if (!guide) return [];
		const entries = [];
		const city = guide.city;
		if (guide.leash_rule) entries.push({
			question: t("guide_detail.essentials.leash_q", { city }),
			answer: guide.leash_rule,
			source: guide.leash_rule_source || void 0
		});
		const walkPlaces = places.filter((p) => [
			"dog_park",
			"general_park",
			"walk_trail"
		].includes(p.category));
		if (walkPlaces.length > 0) {
			const names = walkPlaces.slice(0, 6).map((p) => p.name);
			let list = names.join(", ");
			const rest = walkPlaces.length - names.length;
			if (rest > 0) list = `${list}, ${t("guide_detail.essentials.and_more", { count: rest })}`;
			entries.push({
				question: t("guide_detail.questions.dog_park", { city }),
				answer: t("guide_detail.essentials.places_answer", {
					count: walkPlaces.length,
					names: list
				})
			});
		}
		const vets = places.filter((p) => p.category === "vet").slice(0, 4);
		if (vets.length > 0) entries.push({
			question: t("guide_detail.questions.vet", { city }),
			answer: vets.map((p) => `${p.name} (${p.address})`).join("; ")
		});
		const cafes = places.filter((p) => ["dog_friendly_cafe", "dog_friendly_restaurant"].includes(p.category)).slice(0, 5);
		if (cafes.length > 0) entries.push({
			question: t("guide_detail.questions.dog_friendly_cafe", { city }),
			answer: cafes.map((p) => p.name).join(", ")
		});
		for (const f of guideFacts(city, places, guide.places_sourced_at)) entries.push(f);
		const shops = places.filter((p) => p.category === "pet_shop").slice(0, 4);
		if (shops.length > 0) entries.push({
			question: t("guide_detail.questions.pet_shop", { city }),
			answer: shops.map((p) => p.name).join(", ")
		});
		return entries;
	}, [
		guide,
		places,
		t
	]);
	const faqSchema = (0, import_react.useMemo)(() => {
		if (essentials.length === 0) return null;
		return {
			"@context": "https://schema.org",
			"@type": "FAQPage",
			mainEntity: essentials.map((e) => ({
				"@type": "Question",
				name: e.question,
				acceptedAnswer: {
					"@type": "Answer",
					text: e.source ? `${e.answer} ${t("guide_detail.essentials.source_prefix", { source: e.source })}` : e.answer
				}
			}))
		};
	}, [essentials, t]);
	if (guideFailed || placesFailed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicLoadError, {});
	if (guideLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-background flex items-center justify-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "animate-pulse text-muted-foreground",
			children: t("guide_detail.loading")
		})
	});
	if (!guide) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotFound, {});
	const cityLabel = guidePlaceName(guide);
	const metaTitle = override ? override.metaTitle : hasCommercialPlaces ? t("guide_detail.meta_title", { city: cityLabel }) : t("guide_detail.meta_title_nature", { city: cityLabel });
	const h1Title = override ? override.h1 : hasCommercialPlaces ? t("guide_detail.title", { city: cityLabel }) : t("guide_detail.title_nature", { city: cityLabel });
	const metaDescription = override ? override.metaDescription : hasCommercialPlaces ? t("guide_detail.meta_description", {
		city: cityLabel,
		ideal: guide.ideal_for
	}) : t("guide_detail.meta_description_nature", {
		city: cityLabel,
		ideal: guide.ideal_for
	});
	const h1Cut = h1Title.indexOf(" : ");
	const h1Main = h1Cut > 0 ? h1Title.slice(0, h1Cut) : h1Title;
	const h1Rest = h1Cut > 0 ? guideSubtitle(h1Title.slice(h1Cut + 3)) : null;
	const fiche = guideFiche(override?.keyPoints, guide.leash_rule);
	const updatedLabel = guide.places_sourced_at ? new Date(guide.places_sourced_at).toLocaleDateString("fr-FR", {
		day: "numeric",
		month: "long",
		year: "numeric",
		timeZone: "Europe/Paris"
	}) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
		title: metaTitle,
		description: metaDescription,
		path: `/guides/${guide.slug}`,
		image: buildOgImageUrl({
			title: guide.city,
			subtitle: "Parcs, vétérinaires et adresses utiles pour les gardiens",
			kind: "guide"
		}),
		ready: contentReady
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageBreadcrumb, { items: [{
				label: t("guide_detail.breadcrumb"),
				href: "/guides"
			}, { label: guide.city }] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "max-w-5xl mx-auto px-4 pt-4 pb-2 md:pt-8",
				"data-testid": "guide-header",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid items-end gap-6 md:grid-cols-[1.35fr_1fr] md:gap-12",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex min-w-0 flex-col gap-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
								className: "font-heading text-[30px] font-bold leading-[1.08] text-foreground md:text-[44px]",
								children: [h1Main, h1Rest && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-2 block font-heading text-[18px] font-normal italic leading-snug text-[#8A5D3B] md:text-[22px]",
									children: h1Rest
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "max-w-3xl text-base leading-relaxed text-foreground/80 md:text-[17px]",
								children: guide.intro
							}),
							fiche.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
								className: "m-0 border-b border-[#E6D9C4]",
								"data-testid": "guide-fiche",
								children: fiche.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-0.5 border-t border-[#E6D9C4] py-2.5 md:grid-cols-[170px_1fr] md:gap-5 md:py-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
										className: "pt-0.5 text-[12.5px] font-bold uppercase tracking-[0.1em] text-[#8A5D3B]",
										children: f.label
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
										className: "m-0 text-[15.5px] leading-snug text-foreground md:text-base",
										children: f.text
									})]
								}, f.label + f.text))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[13px] text-muted-foreground",
								children: [updatedLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									"Mis à jour le ",
									updatedLabel,
									" · "
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "italic",
									children: guide.ideal_for
								})]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: "/cles/cartes/laisse_et_chemin.webp",
						alt: "",
						width: 400,
						height: 400,
						className: "mx-auto hidden w-full max-w-[340px] object-contain md:block"
					})]
				})
			}),
			!placesLoaded ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-w-5xl mx-auto px-4 pt-8 min-h-[120vh]",
				"aria-busy": "true",
				"data-testid": "guide-places-placeholder",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-6 w-64 max-w-full animate-pulse rounded bg-muted" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-4 w-full animate-pulse rounded bg-muted" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-4 w-5/6 animate-pulse rounded bg-muted" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-4 w-2/3 animate-pulse rounded bg-muted" })
					]
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "max-w-5xl mx-auto px-4 pt-8 md:pt-12",
					"aria-labelledby": "guide-adresses",
					"data-testid": "guide-places",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "guide-adresses",
						className: "font-heading text-[25px] font-semibold text-foreground md:text-[32px]",
						children: "Les adresses"
					}), allCategories.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						role: "tablist",
						"aria-label": "Catégories",
						className: "-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0 [&::-webkit-scrollbar]:hidden",
						"data-testid": "guide-cats",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							role: "tab",
							"aria-selected": !activeCat,
							onClick: () => setActiveCat(null),
							className: `inline-flex min-h-11 flex-none items-center gap-1.5 rounded-full px-4 text-sm font-semibold ${!activeCat ? "bg-foreground text-background" : "border border-[#D6C5AC] bg-card text-foreground"}`,
							children: ["Tout ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-normal opacity-70",
								children: places.length
							})]
						}), allCategories.map((cat) => {
							const config = CATEGORY_CONFIG[cat] || {
								key: cat,
								icon: MapPin,
								color: "gray"
							};
							const on = activeCat === cat;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								role: "tab",
								"aria-selected": on,
								onClick: () => setActiveCat(on ? null : cat),
								className: `inline-flex min-h-11 flex-none items-center gap-1.5 rounded-full px-4 text-sm font-semibold ${on ? "bg-foreground text-background" : "border border-[#D6C5AC] bg-card text-foreground"}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										className: "h-2 w-2 rounded-full",
										style: { background: config.color }
									}),
									t(`guide_detail.categories.${config.key}`, cat),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-normal opacity-70",
										children: places.filter((p) => p.category === cat).length
									})
								]
							}, cat);
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "max-w-5xl mx-auto mt-4 grid gap-6 px-4 lg:grid-cols-[1.1fr_1fr] lg:items-start lg:gap-8",
					children: [placesWithCoords.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lg:sticky lg:top-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
								fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-[300px] sm:h-[400px] bg-muted animate-pulse rounded-xl" }),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuideMapLazy, {
									places: placesWithCoords.map((p) => ({
										id: p.id,
										name: p.name,
										category: p.category,
										latitude: p.latitude,
										longitude: p.longitude,
										tips: p.tips
									})),
									categories: catWithoutPins ? allCategories : categories,
									bare: true
								})
							}),
							catWithoutPins && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-[13.5px] font-medium text-foreground",
								"data-testid": "guide-map-note",
								children: "Ces adresses se lisent dans la liste. La carte montre les autres lieux du guide."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-3 text-[13.5px] leading-relaxed text-muted-foreground",
								"data-testid": "guide-places-rule",
								children: [
									t("guide_detail.places_count", { count: places.length }),
									", les plus proches du centre de ",
									guide.city,
									", issus d'OpenStreetMap",
									updatedLabel ? ` et vérifiés le ${updatedLabel}` : "",
									". Une adresse manque ?",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/contact",
										className: "font-semibold text-primary underline underline-offset-4",
										children: "Proposez-la"
									})
								]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `relative space-y-6 ${showAllPlaces || activeCat ? "" : "max-lg:max-h-[640px] max-lg:overflow-hidden"}`,
							"data-testid": "guide-places-list",
							children: [categories.map((cat) => {
								const config = CATEGORY_CONFIG[cat] || {
									key: cat,
									icon: MapPin,
									color: "gray"
								};
								const Icon = config.icon;
								const catPlaces = filteredPlaces.filter((p) => p.category === cat);
								const catLabel = t(`guide_detail.questions.${config.key}`, {
									city: guide.city,
									defaultValue: t(`guide_detail.categories.${config.key}`, cat)
								});
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-[12.5px] font-bold uppercase tracking-[0.1em] text-[#8A5D3B]",
									children: catLabel
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "m-0 mt-1 list-none p-0",
									children: catPlaces.map((place) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex gap-3 border-b border-[#EFE6D8] py-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#F3EADC]",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
												className: "h-[18px] w-[18px]",
												style: { color: config.color },
												"aria-hidden": "true"
											})
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0 flex-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
													className: "text-[15px] font-semibold leading-snug text-foreground",
													children: place.name
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[13px] text-muted-foreground",
													children: place.address
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "mt-1 text-sm leading-snug text-foreground/80",
													children: place.description
												}),
												(place.dogs_welcome || place.leash_required !== null) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "mt-1.5 flex flex-wrap items-center gap-1.5",
													children: [place.dogs_welcome && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
														variant: "outline",
														className: "text-xs",
														children: t("guide_detail.dogs_welcome")
													}), place.leash_required !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
														variant: "outline",
														className: "text-xs",
														children: place.leash_required ? t("guide_detail.leash") : t("guide_detail.leash_free")
													})]
												}),
												place.tips && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "mt-1.5 text-[13px] italic leading-snug text-muted-foreground",
													children: t("guide_detail.good_to_know", { tips: place.tips })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlaceLinks, { place })
											]
										})]
									}, place.id))
								})] }, cat);
							}), !showAllPlaces && !activeCat && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								className: "pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-background to-transparent lg:hidden"
							})]
						}), !showAllPlaces && !activeCat && places.length > 5 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setShowAllPlaces(true),
							className: "mx-auto mt-2 flex min-h-11 items-center text-sm font-semibold text-primary underline-offset-4 hover:underline lg:hidden",
							"data-testid": "guide-places-more",
							children: [
								"Voir les ",
								places.length,
								" adresses"
							]
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-10",
					children: override && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuideOwnerBlock, {
						slug: guide.slug,
						city: guide.city
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "max-w-5xl mx-auto px-4 pb-16",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuideWalksBlock, {
							guideSlug: guide.slug,
							city: guide.city,
							hideInvite: coinHasShare
						}),
						!guideCoin.isPending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-14",
							"data-testid": "guide-coin",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoinCarnet, {
								stats: guideCoin.data,
								guideSlug: guide.slug,
								city: guide.city,
								variant: "guide"
							})
						}),
						essentials.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "mt-14 border-t border-border pt-10",
							"data-testid": "guide-essentials",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-heading text-xl font-semibold text-foreground mb-2",
								children: t("guide_detail.essentials.title", { city: guide.city })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
								className: "m-0",
								children: essentials.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
									className: "group border-b border-[#E6D9C4]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
										className: "flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
											className: "text-[15.5px] font-semibold text-foreground",
											children: entry.question
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {
											className: "h-4 w-4 shrink-0 rotate-90 text-muted-foreground transition-transform group-open:-rotate-90",
											"aria-hidden": "true"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", {
										className: "m-0 pb-3 text-foreground/80",
										children: [entry.answer, entry.source && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block text-xs text-muted-foreground mt-1",
											children: t("guide_detail.essentials.source_prefix", { source: entry.source })
										})]
									})]
								}, entry.question))
							})]
						}),
						override && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "mt-10",
							"data-testid": "guide-sources",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-heading text-xl font-semibold text-foreground mb-3",
									children: "Règles et sources"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-foreground/80",
									children: "Les règles de promenade s'appuient sur les sources citées. Les vétérinaires et commerces sont des adresses indicatives : appelez pour confirmer l'accueil et les horaires. Vérifiez aussi la signalétique sur place."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "mt-2 space-y-1 text-sm",
									children: override.sources.map((src) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: src.url,
										target: "_blank",
										rel: "noopener noreferrer",
										className: "text-primary underline underline-offset-4 break-words",
										children: src.label
									}) }, src.url))
								}),
								hasCityPage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-4 text-sm",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
										to: `/house-sitting/${guide.slug}`,
										className: "text-primary underline underline-offset-4",
										children: ["Organiser une garde de maison et d'animaux à ", guide.city]
									})
								}),
								guide.department && hasDepartmentPage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: `/departement/${slugify(guide.department)}`,
										className: "text-primary underline underline-offset-4",
										children: t("guide_detail.see_department", { department: guide.department })
									})
								})
							]
						}),
						nearbyGuides.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-14 border-t border-border pt-10",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-heading text-xl font-semibold text-foreground mb-4",
								children: t("guide_detail.nearby_title_city", { city: guide.city })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3",
								children: nearbyGuides.map((ng) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: `/guides/${ng.slug}`,
									className: "flex items-center gap-2 p-3 rounded-lg border border-border hover:bg-accent/50 transition-colors",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-4 w-4 text-primary shrink-0" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-sm font-medium text-foreground",
											children: ng.city
										}),
										ng.distanceKm != null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs text-muted-foreground ml-auto",
											children: [ng.distanceKm, " km"]
										})
									]
								}, ng.id))
							})]
						}),
						relatedArticles.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-14 border-t border-border pt-10",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-heading text-xl font-semibold text-foreground mb-4",
								children: t("guide_detail.related_title", { city: guide.city })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
								children: relatedArticles.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: `/actualites/${a.slug}`,
									className: "group",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
										className: "h-full hover:shadow-md transition-shadow",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
											className: "p-4",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
													className: "font-heading font-semibold text-sm text-foreground group-hover:text-primary transition-colors line-clamp-2 mb-1",
													children: a.title
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs text-muted-foreground line-clamp-2",
													children: a.excerpt
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary",
													children: [
														t("guide_detail.read"),
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-3 w-3" })
													]
												})
											]
										})
									})
								}, a.slug))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HouseSittingGuideInsert, { className: "mt-14" }),
						hasCityPage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-14 text-center border-t border-border pt-10",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-muted-foreground mb-4",
								children: t("guide_detail.cta_question", { city: guide.city })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: `/house-sitting/${guide.slug}`,
								className: "inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors",
								children: t("guide_detail.see_sits", { city: guide.city })
							})]
						})
					]
				})
			] }),
			placesSchema && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
				type: "application/ld+json",
				dangerouslySetInnerHTML: { __html: JSON.stringify(placesSchema) }
			}),
			faqSchema && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
				type: "application/ld+json",
				dangerouslySetInnerHTML: { __html: JSON.stringify(faqSchema) }
			})
		]
	})] });
};
//#endregion
export { GuideDetail as default };
