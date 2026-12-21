import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { i as i18n, o as useTranslation } from "./react-DN1aXhBb.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as lazyWithRetry } from "./lazyWithRetry-B5uZHtWX.mjs";
import { t as Earth } from "../_libs/lucide-react59.mjs";
import { t as MapPin } from "../_libs/lucide-react106.mjs";
import { t as PawPrint } from "../_libs/lucide-react120.mjs";
import { r as PublicHeader } from "./PublicHeader-LdIbaFps.mjs";
import { t as PublicFooter } from "./PublicFooter-D6iW-Xt0.mjs";
import { t as DEPT_NAMES } from "./departments-DVbRxmXx.mjs";
import { a as petSpeciesCountLabel } from "./petLabels-DCdS3d38.mjs";
import { r as storageImageUrl } from "./storageImage-nyidlxFN.mjs";
import { n as departementNameFromCode, r as formatCityDepartement, t as OVERSEAS_NAMES } from "./homeListingPlace-Bnl3GsTD.mjs";
import { t as pickPlaceCover } from "./coverPriority-Db9UEXY-.mjs";
import { i as applyOpenPublicSitFilter, n as PUBLIC_OPEN_SITS, o as publicSitPeriod, s as visitorPeriodFromDates } from "./publicOpenSits-BpSNlKH4.mjs";
import { a as isAbroadPlace, f as parisTodayIso, l as isOpenSit, m as resolveSitPlace, s as isFrancePlace, u as isPastSit } from "./sitSearchRules-BzOMCrBJ.mjs";
import { c as fetchIntlOpenSits, f as intlPlaceLabel } from "./intlSitSearch-OBXWC3p_.mjs";
import { n as isStartedOpenSit, t as STARTED_SIT_NOTICE } from "./sitStarted-RXJsl3HM.mjs";
import { a as itemListPlace, c as takeBootListingsCounts, i as itemListDescription, n as isListingsPrefetch, o as itemListSpecies, r as isNewlyPublished, s as publishedAgoLabel, t as endBootListings } from "./itemListFacts-C5qIaVlg.mjs";
import { n as isSitRichEnough } from "./sitIndexability-Xu2k9yXl.mjs";
import { n as SearchSeoFooter, t as SEARCH_FAQ } from "./SearchSeoFooter-DSbQWIHu.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/PublicListings-DCd_gH28.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
i18n.addResourceBundle("fr", "common", JSON.parse("{\"public_listings\":{\"meta_title\":\"Annonces de garde d'animaux à domicile en France | Guardiens\",\"meta_description\":\"Toutes les annonces de garde de chats, chiens et NAC à domicile, partout en France. Filtres par ville, département et critères, carte en direct. Consultation libre, compte nécessaire pour postuler.\",\"eyebrow\":\"Annonces ouvertes · France entière\",\"eyebrow_stats_one\":\"{{count}} annonce ouverte · {{cities}} · {{fresh}}\",\"eyebrow_stats_other\":\"{{count}} annonces ouvertes · {{cities}} · {{fresh}}\",\"week_count_one\":\"{{count}} publiée cette semaine\",\"week_count_other\":\"{{count}} publiées cette semaine\",\"fresh_daily\":\"mise à jour quotidienne\",\"h1\":\"Annonces de garde d'animaux à domicile\",\"subtitle\":\"Parcourez librement les gardes proposées par les propriétaires : chats, chiens, NAC, à la campagne ou en ville. Filtrez par localisation, dates et critères, ou visualisez la carte en direct.\",\"subtitle_short\":\"Chats, chiens, NAC, à la campagne ou en ville. Filtrez par localisation, dates et critères.\",\"see_also_missions\":\"Voir aussi : l'entraide près de chez vous\",\"local_guides\":\"Guides locaux\",\"pricing\":\"Tarifs\",\"intl_count_one\":\"{{count}} annonce hors France\",\"intl_count_other\":\"{{count}} annonces hors France\",\"become_sitter_title\":\"Vous cherchez à devenir gardien ?\",\"become_sitter_body\":\"Inscription avec un email et un mot de passe.\",\"become_sitter_cta\":\"Découvrir l'espace gardien\",\"explore_title\":\"Explorer aussi\",\"explore_missions\":\"Entraide\",\"explore_missions_desc\":\", coups de main de proximité, un service contre un service\",\"explore_guides_desc\":\", villes et conseils\",\"explore_pricing\":\"Tarifs gardien\",\"explore_pricing_desc\":\"Guardiens est gratuit pour tous.\",\"explore_intl\":\"Annonces hors France\",\"explore_intl_desc\":\", Maroc, Espagne, Belgique…\",\"become_sitter_eyebrow\":\"Devenir gardien\",\"cities_count_one\":\"{{count}} ville\",\"cities_count_other\":\"{{count}} villes\",\"all_france\":\"France entière\"}}"), true, true);
var PREFETCH_PAGE = 1e3;
/** Lectures de loadSitBase pour un visiteur sans dates (mêmes colonnes, filtres et ordres). */
var LISTINGS_PREFETCH_SPEC = {
	open: {
		table: "public_open_sits",
		select: "id, user_id, property_id, title, slug, status, city, country, departement_code, start_date:period_start, end_date:period_end, created_at, published_at, unpublished_at, environments, is_urgent, cover_photo_url, accepting_applications, max_applications, property",
		query: "status=eq.published&order=created_at.desc,id.asc"
	},
	closed: {
		table: "public_closed_sits",
		select: "id, user_id, title, slug, status, city, country, departement_code, cover_photo_url",
		query: "order=id.asc"
	},
	owners: {
		table: "public_profiles",
		select: "id, first_name, avatar_url, city, postal_code, departement_code, country, identity_verified, is_founder, latitude_approx, longitude_approx",
		key: "id",
		ids: "owner",
		query: "order=id.asc"
	},
	gallery: {
		table: "owner_gallery",
		select: "id, user_id, photo_url, position, category",
		key: "user_id",
		ids: "owner",
		query: "order=id.asc"
	},
	pets: {
		table: "public_pets",
		select: "id, species, name, special_needs, property_id",
		key: "property_id",
		ids: "property",
		query: "order=id.asc"
	},
	reviews: {
		table: "reviews",
		select: "id, overall_rating, reviewee_id",
		key: "reviewee_id",
		ids: "owner",
		query: "published=eq.true&order=id.asc"
	},
	badges: {
		table: "public_badge_attributions",
		select: "id, badge_id, user_id",
		key: "user_id",
		ids: "owner",
		query: "order=id.asc"
	},
	ownerProfs: {
		table: "public_owner_profiles",
		select: "user_id, environments, preferred_sitter_types, home_ambiance, languages, interests, life_pace, presence_expected",
		key: "user_id",
		ids: "owner",
		query: "order=user_id.asc"
	}
};
`var g=a[0]instanceof Array?a[0]:[],pr=a[1]instanceof Array?a[1][0]:null,L=[];
for(var i=0;i<g.length;i++)if(g[i]&&g[i].photo_url)L.push(g[i].photo_url);
if(!L.length&&pr&&pr.photos instanceof Array)L=pr.photos;
var u=null;for(var j=0;j<L.length;j++)if(typeof L[j]==="string"&&L[j].trim()){u=L[j];break;}
if(!u||!/^https?:\\/\\//i.test(u)||!/\\.supabase\\.co\\//i.test(u)||u.indexOf("/storage/v1/object/public/")<0||u.indexOf("?")>=0)return;
var d=window.matchMedia&&window.matchMedia("(min-width: 768px)").matches;
var h=u.replace("/storage/v1/object/public/","/storage/v1/render/image/public/")+"?width="+(d?704:768)+"&height="+(d?640:480)+"&quality=75&resize=cover";
var l=document.createElement("link");l.rel="preload";l.setAttribute("as","image");l.href=h;l.setAttribute("fetchpriority","high");document.head.appendChild(l);
window.__GUARDIENS_SIT_HERO__=h;`.replace(/\n/g, "");
/**
* Lot SSR-D (20/12/2026) : annonces de /annonces lues pendant le rendu serveur.
*
* La recherche (SearchSitter) lit ses annonces dans un effet : le serveur rendait donc la page
* sans aucune carte. Cette lecture, la même que le script de lecture anticipée du lot perf 3
* (LISTINGS_PREFETCH_SPEC, parité avec loadSitBase verrouillée par src/__tests__/perf3/), est
* faite par le serveur ; ses annonces partent dans le HTML (cartes, compteurs, ItemList), puis
* sont remises à la recherche du navigateur, qui s'épargne ses propres lectures quand elles ont
* moins d'une minute (takeListingsPrefetch).
*
* Le navigateur ne lance jamais cette lecture : il reprend celle du serveur, ou laisse la
* recherche lire comme avant (navigation dans le site, membre connecté).
*/
var SPEC = LISTINGS_PREFETCH_SPEC;
var SECOND_WAVE = [
	"owners",
	"gallery",
	"pets",
	"reviews",
	"badges",
	"ownerProfs"
];
var clean = (s) => s.replace(/\s+/g, "");
var uniq = (list) => [...new Set(list.filter((v) => typeof v === "string" && v.length > 0))];
var LISTINGS_SEED_KEY = ["annonces-seed"];
/** Mêmes lectures que le script du lot perf 3. null si une lecture échoue ou dépasse ses bornes. */
async function fetchListingsSeed(fetchImpl = fetch) {
	const base = String("https://erhccyqevdyevpyctsjj.supabase.co").replace(/\/+$/, "");
	const key = String("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVyaGNjeXFldmR5ZXZweWN0c2pqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ0MjMzMzQsImV4cCI6MjA4OTk5OTMzNH0.ltBQtcouoqd5tuv_wQXb92x5Q5YYa9mkEQvZUx0wLTY");
	if (!base || !key) return null;
	const page = `&offset=0&limit=${PREFETCH_PAGE}`;
	const headers = {
		apikey: key,
		Authorization: `Bearer ${key}`,
		Accept: "application/json"
	};
	const get = async (path) => {
		const res = await fetchImpl(`${base}/rest/v1/${path}`, { headers });
		if (!res.ok) throw new Error("http");
		const rows = await res.json();
		if (!Array.isArray(rows) || rows.length >= 1e3) throw new Error("rows");
		return rows;
	};
	const first = (k) => `${SPEC[k].table}?select=${clean(SPEC[k].select)}&${SPEC[k].query}${page}`;
	try {
		const [open, closed] = await Promise.all([get(first("open")), get(first("closed"))]);
		const items = [...open, ...closed];
		const ids = {
			owner: uniq(items.map((x) => x.user_id)),
			property: uniq(items.map((x) => x.property_id))
		};
		if (ids.owner.length > 150 || ids.property.length > 150) return null;
		const second = await Promise.all(SECOND_WAVE.map((k) => {
			const s = SPEC[k];
			const list = ids[s.ids];
			if (!list.length) return Promise.resolve([]);
			return get(`${s.table}?select=${clean(s.select)}&${s.key}=in.(${list.join(",")})&${s.query}${page}`);
		}));
		const out = {
			open,
			closed
		};
		SECOND_WAVE.forEach((k, i) => {
			out[k] = second[i];
		});
		return isListingsPrefetch(out) ? out : null;
	} catch {
		return null;
	}
}
/** Annonces lues par le serveur, reprises telles quelles par le navigateur (jamais relues ici). */
function useListingsSeed() {
	const { data, dataUpdatedAt } = useQuery({
		queryKey: LISTINGS_SEED_KEY,
		queryFn: () => fetchListingsSeed(),
		enabled: typeof window === "undefined",
		staleTime: Infinity
	});
	return {
		seed: data ?? null,
		readAt: dataUpdatedAt
	};
}
/** Remet les annonces du serveur à la recherche, une fois, si rien d'autre ne l'a déjà fait. */
function handOverListingsSeed(seed, readAt) {
	if (typeof window === "undefined" || !seed) return;
	const w = window;
	if (w.__guardiensSeedHandedOver || w.__GUARDIENS_LISTINGS__) return;
	w.__guardiensSeedHandedOver = true;
	w.__GUARDIENS_LISTINGS__ = {
		at: readAt,
		p: Promise.resolve(seed)
	};
}
function publishedThisWeekCount(rows, nowMs = Date.now()) {
	return rows.filter((r) => {
		if (!r?.published_at) return false;
		const t = new Date(r.published_at).getTime();
		return Number.isFinite(t) && t <= nowMs && nowMs - t < 6048e5;
	}).length;
}
/**
* Lot perf 4 (14/10/2026) : premier affichage de /annonces avant le code de
* la page.
*
* Pour un visiteur, les lectures lancées par le HTML (lot perf 3) arrivent
* vers 1,6 s sur mobile ralenti, le code de la page vers 5 s. Ce module pur
* construit, avec ces lectures, le haut de la page et les cartes « Annonces
* disponibles » à l'identique de PublicListings et SearchListingCard (mêmes
* classes, mêmes règles : lieu du propriétaire, France stricte, ouvertes,
* ordre de la liste, photo, libellé de lieu, dates). La vraie page prend le
* relais dès sa première recherche terminée.
*
* Aucune dépendance au code de l'application hors règles pures : il est
* empaqueté seul (scripts/vite-plugin-listings-prefetch.mjs).
*/
var NAMES = new Map([...Object.entries(DEPT_NAMES), ...Object.entries(OVERSEAS_NAMES)]);
var escapeHtml = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;",
	"'": "&#39;"
})[c]);
var ICON_ATTRS = "xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"";
var ICONS = {
	paw: "<circle cx=\"11\" cy=\"4\" r=\"2\"></circle><circle cx=\"18\" cy=\"8\" r=\"2\"></circle><circle cx=\"20\" cy=\"16\" r=\"2\"></circle><path d=\"M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z\"></path>",
	cat: "<path d=\"M12 5c.67 0 1.35.09 2 .26 1.78-2 5.03-2.84 6.42-2.26 1.4.58-.42 7-.42 7 .57 1.07 1 2.24 1 3.44C21 17.9 16.97 21 12 21s-9-3-9-7.56c0-1.25.5-2.4 1-3.44 0 0-1.89-6.42-.5-7 1.39-.58 4.72.23 6.5 2.23A9.04 9.04 0 0 1 12 5Z\"></path><path d=\"M8 14v.5\"></path><path d=\"M16 14v.5\"></path><path d=\"M11.25 16.25h1.5L12 17l-.75-.75Z\"></path>",
	bird: "<path d=\"M16 7h.01\"></path><path d=\"M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20\"></path><path d=\"m20 7 2 .5-2 .5\"></path><path d=\"M10 18v3\"></path><path d=\"M14 17.75V21\"></path><path d=\"M7 18a6 6 0 0 0 3.84-10.61\"></path>"
};
var icon = (name, cls) => `<svg ${ICON_ATTRS} class="${cls}" aria-hidden="true">${ICONS[name]}</svg>`;
/** Chemin public d'une annonce (sitPath) : slug, sinon identifiant. */
var sitHref = (s) => `/annonces/${encodeURIComponent(s.slug || s.id)}`;
/** Même population et même ordre que SearchSitter pour un visiteur sans ville. */
function buildBootModel(data, today) {
	const ownerById = new Map(data.owners.map((o) => [o.id, o]));
	const galleryByOwner = /* @__PURE__ */ new Map();
	[...data.gallery].sort((a, b) => (a.position ?? 0) - (b.position ?? 0)).forEach((g) => {
		if (!g?.user_id || !g?.photo_url) return;
		const arr = galleryByOwner.get(g.user_id) || [];
		arr.push(g);
		galleryByOwner.set(g.user_id, arr);
	});
	const petsByProperty = /* @__PURE__ */ new Map();
	data.pets.forEach((p) => {
		if (!p?.property_id) return;
		const arr = petsByProperty.get(p.property_id) || [];
		arr.push(p);
		petsByProperty.set(p.property_id, arr);
	});
	const french = [...data.open, ...data.closed].map((s) => {
		const owner = ownerById.get(s.user_id) || null;
		const gallery = galleryByOwner.get(s.user_id);
		const isCompleted = s.status === "completed";
		return {
			...s,
			owner,
			ownerGalleryFirstPhoto: gallery ? pickPlaceCover(gallery) : null,
			pets: s.property_id ? petsByProperty.get(s.property_id) || [] : [],
			isAssigned: s.status === "confirmed" || s.status === "in_progress",
			isCompleted,
			isPast: !isCompleted && isPastSit(s, today)
		};
	}).filter((s) => isFrancePlace(s));
	const active = french.filter((s) => !s.isAssigned && !s.isCompleted && !s.isPast);
	const inactiveCount = french.length - active.length;
	const openFr = data.open.filter((s) => isOpenSit(s, today) && s.country === "FR");
	const cities = new Set(openFr.map((s) => (s.city || "").trim().toLowerCase()).filter(Boolean));
	const intlCount = data.open.filter((s) => isOpenSit(s, today) && isAbroadPlace({
		...s,
		owner: ownerById.get(s.user_id) ?? null
	})).length;
	return {
		active,
		inactiveCount,
		openCount: openFr.length,
		citiesCount: cities.size,
		intlCount,
		weekCount: publishedThisWeekCount(openFr)
	};
}
/** Carte d'annonce, mêmes classes que SearchListingCard (carte « sit », visiteur). */
function bootCardHtml(item, listIndex, today) {
	const place = resolveSitPlace(item);
	const deptName = departementNameFromCode(place.dept, NAMES);
	const commune = (place.city ?? "").trim() || null;
	const locationLabel = commune ? formatCityDepartement(commune, deptName) : deptName ? `Lieu à préciser, ${deptName}` : "Lieu à préciser";
	const photos = item.property?.photos || [];
	const cover = item.cover_photo_url || item.property?.cover_photo_url || photos[0] || item.ownerGalleryFirstPhoto || null;
	const petGroups = {};
	(item.pets || []).forEach((p) => {
		petGroups[p.species] = (petGroups[p.species] || 0) + 1;
	});
	Object.entries(petGroups).slice(0, 3);
	const dateLabel = item.start_date ? visitorPeriodFromDates(item.start_date, item.end_date) : null;
	const started = isStartedOpenSit(item, today);
	const title = escapeHtml(item.title || "Sans titre");
	const imgLoad = listIndex === 0 ? "loading=\"eager\" fetchpriority=\"high\"" : "loading=\"lazy\"";
	const img = cover ? `<img src="${escapeHtml(storageImageUrl(cover, {
		width: 880,
		height: 660
	}))}" alt="" class="w-full h-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.03]" ${imgLoad}>` : `<div class="absolute inset-0 flex items-center justify-center text-muted-foreground/40">${icon("paw", "lucide lucide-paw-print h-10 w-10")}</div>`;
	const speciesText = Object.entries(petGroups).map(([species, count]) => petSpeciesCountLabel(species, count)).filter(Boolean).join(", ");
	const pets = speciesText ? `<span>${escapeHtml(speciesText)}</span>` : "";
	const dates = dateLabel ? `${speciesText ? "<span aria-hidden=\"true\" class=\"opacity-40\">·</span>" : ""}<span>${escapeHtml(dateLabel)}</span>` : "";
	const ago = publishedAgoLabel(item.published_at);
	const agoHtml = ago ? `<p class="mt-1 text-[12px] text-muted-foreground" data-testid="card-published-ago">${escapeHtml(ago)}</p>` : "";
	const newBadge = isNewlyPublished(item.published_at) ? "<span class=\"absolute top-3 left-3 bg-primary text-primary-foreground text-[11px] font-semibold px-2.5 py-1 rounded-full shadow-sm\" data-testid=\"new-sit-badge\">Nouvelle</span>" : "";
	const verified = item.owner?.identity_verified ? "<span class=\"inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/[0.06] text-primary text-[11px] font-semibold px-2 py-0.5\">Vérifié</span>" : "";
	return `<a href="${sitHref(item)}"><article class="group relative flex h-full flex-col cursor-pointer  " data-testid="search-card-boot" data-demo="false" data-list-index="${listIndex + 1}"><div class="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted border border-black/[0.06] shadow-[0_1px_3px_rgba(11,31,26,0.05),0_4px_16px_-4px_rgba(11,31,26,0.06)] transition-all duration-500 ease-out group-hover:shadow-[0_4px_12px_rgba(11,31,26,0.08),0_16px_40px_-8px_rgba(11,31,26,0.10)]">${img}<div class="absolute top-1.5 right-1.5"></div>${newBadge}</div><div class="mt-4 px-0.5 flex flex-col flex-1"><p class="text-[14px] sm:text-[15px] font-semibold text-foreground truncate" data-testid="card-distance-line"><span class="truncate">${escapeHtml(locationLabel || "France")}</span></p><div class="mt-1.5 flex items-start justify-between gap-2"><h3 class="font-sans text-[15px] sm:text-[16px] font-medium leading-snug text-foreground line-clamp-2">${title}</h3></div><div class="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-muted-foreground">${pets}${dates}</div>` + agoHtml + `<div class="mt-3 flex flex-wrap items-center gap-1.5">${verified}</div><div class="mt-auto">${started ? `<p class="mt-2 text-[11px] font-medium text-primary" data-testid="started-sit-notice">${escapeHtml(STARTED_SIT_NOTICE)}</p>` : ""}</div></div></article></a>`;
}
var InternationalShowcase = () => {
	const [sits, setSits] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		(async () => {
			let data = [];
			try {
				data = await fetchIntlOpenSits();
			} catch (e) {
				console.error("[InternationalShowcase]", e);
			}
			if (cancelled) return;
			setSits(data.slice(0, 6));
			setLoading(false);
		})();
		return () => {
			cancelled = true;
		};
	}, []);
	if (loading || sits.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-labelledby": "intl-showcase-title",
		className: "max-w-6xl mx-auto px-4 md:px-6 pt-2 pb-6 md:pb-10",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-end justify-between gap-4 mb-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[11px] uppercase tracking-[0.22em] text-muted-foreground mb-1.5",
				children: "International"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "intl-showcase-title",
				className: "font-heading text-xl md:text-2xl font-medium text-foreground",
				children: "Au-delà des frontières"
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/annonces/international",
				className: "shrink-0 text-sm text-primary font-semibold hover:underline underline-offset-4 inline-flex items-center gap-1.5",
				children: ["Tout voir ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": true,
					children: "→"
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "-mx-4 md:mx-0 overflow-x-auto md:overflow-visible pb-2 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-4 px-4 md:px-0",
				children: sits.slice(0, 3).map((s) => {
					const city = (s.place.city || "").toUpperCase();
					const isMarrakech = city.includes("MARRAKECH") || city.includes("MARRAKESH") || s.place.country === "MA";
					const cover = s.cover_photo_url || s.photos?.[0] || (isMarrakech ? "/assets/fallback-marrakech-ArQ93kRi.webp" : null);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "shrink-0 w-[78vw] sm:w-[60vw] md:w-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: `/annonces/${s.slug || s.id}`,
							className: "group block rounded-2xl overflow-hidden border border-border bg-card hover:shadow-lg transition-shadow h-full",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "aspect-[4/3] bg-muted overflow-hidden",
								children: cover ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: cover,
									alt: s.title || "Annonce de garde à l'international",
									loading: "lazy",
									className: "w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-full h-full flex items-center justify-center text-muted-foreground",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Earth, { className: "h-10 w-10 opacity-40" })
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground flex items-center gap-1.5 mb-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-3 w-3" }), intlPlaceLabel(s.place)]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-heading text-base font-medium text-foreground line-clamp-2",
									children: s.title || "Garde de maison"
								})]
							})]
						})
					}, s.id);
				})
			})
		})]
	});
};
var LIMIT = 12;
var MAX_AGE_DAYS = 90;
function PastListingsSection() {
	const [items, setItems] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		(async () => {
			const sinceIso = (/* @__PURE__ */ new Date(Date.now() - MAX_AGE_DAYS * 864e5)).toISOString().slice(0, 10);
			const { data } = await supabase.from("public_open_sits").select("id, slug, title, city, start_date:period_start, end_date:period_end, cover_photo_url").eq("has_ended", true).not("period_end", "is", null).gte("period_end", sinceIso).order("period_end", { ascending: false }).limit(LIMIT);
			if (cancelled) return;
			setItems(data || []);
		})();
		return () => {
			cancelled = true;
		};
	}, []);
	if (!items || items.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-labelledby": "past-listings-title",
		className: "max-w-6xl mx-auto px-4 md:px-6 mt-10 md:mt-16",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex items-end justify-between gap-4 mb-5 md:mb-7",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-body font-semibold tracking-widest uppercase text-primary/60 mb-2",
						children: "Historique"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "past-listings-title",
						className: "font-heading text-2xl md:text-3xl font-semibold leading-snug text-foreground",
						children: "Annonces passées"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted-foreground max-w-2xl leading-relaxed",
						children: "Ces gardes ont déjà eu lieu, elles ne sont plus réservables. Elles témoignent de l'activité de la communauté."
					})
				]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5",
			children: items.map((sit) => {
				const dateLabel = publicSitPeriod(sit.start_date, sit.end_date);
				const to = `/annonces/${sit.slug || sit.id}`;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to,
					className: "group block opacity-75 hover:opacity-100 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 rounded-2xl",
					"aria-label": `${sit.title}, annonce passée`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted border border-border",
						children: [
							sit.cover_photo_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: sit.cover_photo_url,
								alt: "",
								className: "w-full h-full object-cover object-[center_30%] grayscale-[0.15] transition-transform duration-500 group-hover:scale-[1.03]",
								loading: "lazy",
								onError: (e) => {
									e.currentTarget.src = "/placeholder.svg";
								}
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "absolute inset-0 flex items-center justify-center text-muted-foreground/40",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PawPrint, { className: "h-10 w-10" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "absolute inset-0 bg-background/30 pointer-events-none",
								"aria-hidden": true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "absolute top-3 left-3 rounded-full bg-background/95 text-foreground text-[10px] font-semibold uppercase tracking-[0.18em] px-2.5 py-1 border border-border shadow-sm",
								children: "Terminée"
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 px-0.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] uppercase tracking-[0.16em] font-medium text-primary/70 truncate",
								children: sit.city || "France"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "mt-1 font-sans text-[14px] font-medium leading-snug text-foreground line-clamp-2",
								children: sit.title || "Sans titre"
							}),
							dateLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1.5 text-[12px] text-muted-foreground",
								children: dateLabel
							})
						]
					})]
				}) }, sit.id);
			})
		})]
	});
}
var SearchSitter = lazyWithRetry(() => import("./SearchSitter-CWNa0vzK.mjs"), "SearchSitter");
var CANONICAL = "https://guardiens.fr/annonces";
function PublicListings() {
	const { t, i18n } = useTranslation();
	const [listState, setListState] = (0, import_react.useState)(null);
	const onListChange = (0, import_react.useCallback)((s) => setListState(s), []);
	const listError = listState?.status === "error";
	const { seed, readAt } = useListingsSeed();
	const seedModel = (0, import_react.useMemo)(() => seed ? buildBootModel(seed, parisTodayIso()) : null, [seed]);
	const seedPending = !listState || listState.status === "loading";
	const seedShown = (0, import_react.useMemo)(() => (seedModel?.active ?? []).slice(0, 12), [seedModel]);
	const seedCardsHtml = (0, import_react.useMemo)(() => {
		if (seedShown.length === 0) return void 0;
		const today = parisTodayIso();
		return seedShown.map((s, i) => bootCardHtml(s, i, today)).join("");
	}, [seedShown]);
	const seedItems = (0, import_react.useMemo)(() => seedShown.map((s) => ({
		id: s.id,
		path: `/annonces/${encodeURIComponent(s.slug || s.id)}`,
		title: s.title ?? null,
		place: itemListPlace(s),
		species: itemListSpecies(s)
	})), [seedShown]);
	(0, import_react.useState)(() => handOverListingsSeed(seed, readAt));
	const shownAll = listState?.status === "ready" ? listState.items : seedPending ? seedItems : [];
	const shownIdsKey = shownAll.map((s) => s.id ?? "").join(",");
	const { data: richIds } = useQuery({
		queryKey: ["annonces-rich", shownIdsKey],
		staleTime: 3e5,
		queryFn: async () => {
			const ids = shownAll.map((s) => s.id).filter((v) => !!v);
			if (ids.length === 0) return [];
			try {
				const { data, error } = await supabase.from("sits").select("id, title, owner_message, daily_routine, specific_expectations").in("id", ids);
				if (error) throw error;
				return (data || []).filter((r) => isSitRichEnough(r)).map((r) => r.id);
			} catch {
				return ids;
			}
		}
	});
	const rich = (0, import_react.useMemo)(() => richIds ? {
		key: shownIdsKey,
		ids: new Set(richIds)
	} : null, [richIds, shownIdsKey]);
	const richCurrent = rich && rich.key === shownIdsKey ? rich.ids : null;
	const shown = richCurrent ? shownAll.filter((s) => !s.id || richCurrent.has(s.id)) : [];
	const listReady = !!listState && listState.status !== "loading" && (listState.status === "error" || richCurrent !== null);
	const [bootCounts] = (0, import_react.useState)(() => takeBootListingsCounts());
	const [intlCount, setIntlCount] = (0, import_react.useState)(bootCounts?.intlCount ?? seedModel?.intlCount);
	const intlPending = intlCount === void 0;
	const [openCount, setOpenCount] = (0, import_react.useState)(bootCounts?.openCount ?? seedModel?.openCount ?? 0);
	const [citiesCount, setCitiesCount] = (0, import_react.useState)(bootCounts?.citiesCount ?? seedModel?.citiesCount ?? 0);
	const [weekCount, setWeekCount] = (0, import_react.useState)(bootCounts?.weekCount ?? seedModel?.weekCount ?? 0);
	const TITLE = t("public_listings.meta_title");
	const DESCRIPTION = t("public_listings.meta_description");
	const BREADCRUMB_HOME = t("breadcrumb.home", { defaultValue: "Accueil" });
	const BREADCRUMB_LISTINGS = t("nav.listings", { defaultValue: "Annonces de garde" });
	const BASE_JSONLD = [
		{
			"@context": "https://schema.org",
			"@type": "WebPage",
			name: TITLE,
			description: DESCRIPTION,
			url: CANONICAL,
			inLanguage: i18n.language,
			isPartOf: {
				"@type": "WebSite",
				name: "Guardiens",
				url: "https://guardiens.fr"
			}
		},
		{
			"@context": "https://schema.org",
			"@type": "BreadcrumbList",
			itemListElement: [{
				"@type": "ListItem",
				position: 1,
				name: BREADCRUMB_HOME,
				item: "https://guardiens.fr/"
			}, {
				"@type": "ListItem",
				position: 2,
				name: BREADCRUMB_LISTINGS,
				item: CANONICAL
			}]
		},
		{
			"@context": "https://schema.org",
			"@type": "FAQPage",
			mainEntity: SEARCH_FAQ.map((f) => ({
				"@type": "Question",
				name: f.q,
				acceptedAnswer: {
					"@type": "Answer",
					text: f.a
				}
			}))
		}
	];
	(0, import_react.useEffect)(() => () => endBootListings(), []);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		(async () => {
			let count = 0;
			try {
				count = (await fetchIntlOpenSits()).length;
			} catch (e) {
				console.error("[PublicListings] annonces hors France", e);
				count = null;
			}
			if (!cancelled) setIntlCount(count);
		})();
		return () => {
			cancelled = true;
		};
	}, []);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		(async () => {
			const { data, count } = await applyOpenPublicSitFilter(supabase.from(PUBLIC_OPEN_SITS).select("city, published_at", { count: "exact" })).eq("country", "FR");
			if (cancelled) return;
			setOpenCount(count || 0);
			const cities = new Set((data || []).map((r) => (r.city || "").trim().toLowerCase()).filter(Boolean));
			setCitiesCount(cities.size);
			setWeekCount(publishedThisWeekCount(data || []));
		})();
		return () => {
			cancelled = true;
		};
	}, []);
	const itemListLd = shown.length > 0 ? {
		"@context": "https://schema.org",
		"@type": "ItemList",
		name: TITLE,
		url: CANONICAL,
		numberOfItems: shown.length,
		itemListElement: shown.map((s, i) => ({
			"@type": "ListItem",
			position: i + 1,
			url: `https://guardiens.fr${s.path}`,
			name: s.title || BREADCRUMB_LISTINGS,
			...itemListDescription(s) ? { description: itemListDescription(s) } : {}
		}))
	} : null;
	const jsonld = itemListLd ? [...BASE_JSONLD, itemListLd] : BASE_JSONLD;
	const intlLabel = intlCount == null ? "Voir les annonces hors France" : t("public_listings.intl_count", {
		count: intlCount,
		defaultValue: `${intlCount} listings outside France`
	});
	const eyebrowDynamic = openCount > 0 ? t("public_listings.eyebrow_stats", {
		count: openCount,
		cities: citiesCount >= 2 ? t("public_listings.cities_count", { count: citiesCount }) : t("public_listings.all_france"),
		fresh: weekCount > 0 ? t("public_listings.week_count", { count: weekCount }) : t("public_listings.fresh_daily")
	}) : t("public_listings.eyebrow");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background text-foreground flex flex-col",
		children: [
			listError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
				title: TITLE,
				description: DESCRIPTION,
				path: "/annonces",
				noindex: true,
				statusCode: 503,
				noCanonical: true
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
				title: TITLE,
				description: DESCRIPTION,
				path: "/annonces",
				canonical: CANONICAL,
				jsonLd: jsonld,
				ready: listReady
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicHeader, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				id: "main-content",
				className: "flex-1 min-w-0 min-h-[100dvh]",
				role: "main",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "max-w-6xl mx-auto px-4 md:px-6 pt-8 md:pt-14 pb-5 md:pb-8",
						"data-look-listings-head": true,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-body font-semibold tracking-widest uppercase text-primary/60 mb-4 md:mb-5",
								"data-look-hide-phone": true,
								children: eyebrowDynamic
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col md:flex-row md:items-end md:justify-between gap-4 md:gap-8",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
									className: "font-heading text-3xl md:text-4xl lg:text-5xl font-bold leading-tight text-foreground tracking-tight max-w-3xl",
									children: t("public_listings.h1")
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
									"aria-label": "Liens annexes",
									className: "hidden md:flex flex-wrap items-center gap-x-5 gap-y-1 text-sm shrink-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
											to: "/petites-missions",
											className: "inline-flex items-center gap-1.5 text-primary font-semibold hover:underline underline-offset-4",
											children: [
												t("public_listings.see_also_missions"),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													"aria-hidden": true,
													children: "→"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/guides",
											className: "text-muted-foreground hover:text-foreground transition-colors",
											children: t("public_listings.local_guides")
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/tarifs",
											className: "text-muted-foreground hover:text-foreground transition-colors",
											children: t("public_listings.pricing")
										}),
										(intlCount === null || (intlCount ?? 0) > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
											to: "/annonces/international",
											className: "inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors",
											"aria-label": intlLabel,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "relative flex h-2 w-2 shrink-0",
												"aria-hidden": "true",
												children: [intlCount != null && intlCount >= 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute inline-flex h-full w-full rounded-full bg-primary opacity-60 animate-ping" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "relative inline-flex h-2 w-2 rounded-full bg-primary" })]
											}), intlLabel]
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-4 md:mt-5 text-sm md:text-base text-muted-foreground max-w-2xl leading-relaxed",
								children: t("public_listings.subtitle_short")
							}),
							(intlPending || intlCount === null || intlCount > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/annonces/international",
								"data-look-hide-phone": true,
								className: `md:hidden mt-4 inline-flex items-center gap-2 rounded-full bg-accent/40 hover:bg-accent/60 border border-border px-3.5 py-2 text-xs transition-colors${intlPending ? " invisible" : ""}`,
								"aria-label": intlLabel,
								"aria-hidden": intlPending || void 0,
								tabIndex: intlPending ? -1 : void 0,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "relative flex h-2 w-2 shrink-0",
										"aria-hidden": "true",
										children: [intlCount != null && intlCount >= 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute inline-flex h-full w-full rounded-full bg-primary opacity-60 animate-ping" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "relative inline-flex h-2 w-2 rounded-full bg-primary" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-foreground",
										children: intlLabel
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										"aria-hidden": true,
										children: "→"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-7 md:mt-10 h-px bg-border/60",
								"aria-hidden": true,
								"data-look-hide-phone": true
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
						fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "max-w-6xl mx-auto px-4 py-12 animate-pulse space-y-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-12 rounded-2xl bg-muted w-2/3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-64 rounded-3xl bg-muted" })]
						}),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchSitter, {
							mode: "public",
							onShownListChange: onListChange,
							seedCardsHtml
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PastListingsSection, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchSeoFooter, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InternationalShowcase, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						"aria-labelledby": "become-sitter-title",
						className: "max-w-6xl mx-auto px-4 md:px-6 mt-10 md:mt-16 mb-10 md:mb-16",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-3xl border border-border bg-accent/30 px-6 py-8 md:px-10 md:py-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 max-w-xl",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-body font-semibold tracking-widest uppercase text-primary/60 mb-3",
										children: t("public_listings.become_sitter_eyebrow")
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										id: "become-sitter-title",
										className: "font-heading text-2xl md:text-3xl font-semibold leading-snug text-foreground",
										children: t("public_listings.become_sitter_title")
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-3 text-sm md:text-base text-muted-foreground leading-relaxed",
										children: t("public_listings.become_sitter_body")
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/actualites/comment-devenir-home-sitter-france-guide-debutant",
								className: "shrink-0 inline-flex items-center justify-center gap-1.5 rounded-full bg-primary text-primary-foreground px-8 py-3.5 text-sm font-semibold tracking-wide hover:bg-primary/90 transition-all",
								children: [
									t("public_listings.become_sitter_cta"),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": true,
										children: "→"
									})
								]
							})]
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicFooter, {})
		]
	});
}
//#endregion
export { PublicListings as default };
