import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as Bird } from "../_libs/lucide-react15.mjs";
import { t as Cat } from "../_libs/lucide-react28.mjs";
import { t as MapPin } from "../_libs/lucide-react106.mjs";
import { t as PawPrint } from "../_libs/lucide-react120.mjs";
import { t as X } from "../_libs/lucide-react167.mjs";
import { t as useIsMobile } from "./use-mobile-BHjt32rF.mjs";
import { n as COOKIE_BANNER_HEIGHT_VAR, t as COOKIE_BANNER_HEIGHT_EVENT } from "./cookieBannerHeight-Kbhu9zh3.mjs";
import { t as require_leaflet_src } from "../_libs/leaflet.mjs";
import { n as MapContainer, r as useMap, t as TileLayer } from "../_libs/react-leaflet.mjs";
import { t as Marker } from "../_libs/react-leaflet4.mjs";
import { t as ZoomControl } from "../_libs/react-leaflet6.mjs";
import { a as MAP_TILE_WORLD_URL, i as MAP_TILE_WORLD_ATTRIBUTION, n as MAP_TILE_ATTRIBUTION, o as MapErrorBoundary, r as MAP_TILE_URL, t as LeafletUnmountGuard } from "./mapTiles-otqgI8Rd.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SearchMapView-DKBYmvTl.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var import_leaflet_src = /* @__PURE__ */ __toESM(require_leaflet_src());
var speciesIcon = {
	dog: PawPrint,
	cat: Cat,
	horse: PawPrint,
	bird: Bird,
	rodent: PawPrint,
	fish: PawPrint,
	reptile: PawPrint,
	farm_animal: Bird,
	nac: PawPrint
};
var pinColors = {
	active: {
		bg: "hsl(153, 42%, 30%)",
		ring: "white"
	},
	inactive: {
		bg: "hsl(0, 0%, 55%)",
		ring: "white"
	},
	demo: {
		bg: "hsl(43, 96%, 56%)",
		ring: "hsl(43, 80%, 30%)"
	}
};
var createPinIcon = (kind, isActive) => {
	const { bg, ring } = pinColors[kind];
	const scale = isActive ? 1.15 : 1;
	const dashed = kind === "demo" ? "border-style:dashed;" : "";
	return import_leaflet_src.default.divIcon({
		className: "",
		iconSize: [36, 36],
		iconAnchor: [18, 18],
		html: `<div style="width:36px;height:36px;border-radius:50%;background:${bg};border:3px solid ${ring};${dashed}box-shadow:0 2px 8px rgba(0,0,0,0.25);display:flex;align-items:center;justify-content:center;cursor:pointer;transform:scale(${scale});transition:transform 0.15s;">
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
    </div>`
	});
};
var getPinKind = (item) => {
	if (item?.is_demo) return "demo";
	if (item?.isAssigned || item?.isCompleted || item?.isPast) return "inactive";
	return "active";
};
var MapCenterController = ({ center, zoom, bounds }) => {
	const map = useMap();
	(0, import_react.useEffect)(() => {
		if (bounds) map.fitBounds(bounds, {
			padding: [40, 40],
			maxZoom: 13,
			animate: true
		});
		else map.setView(center, zoom, { animate: true });
	}, [
		center,
		zoom,
		bounds,
		map
	]);
	return null;
};
/**
* Recalcule la taille interne de Leaflet quand la hauteur mesurée du
* conteneur change, sinon la carte garde les tuiles de son ancienne taille.
*/
var MapSizeSync = ({ height }) => {
	const map = useMap();
	(0, import_react.useEffect)(() => {
		const id = window.setTimeout(() => map.invalidateSize(), 0);
		return () => window.clearTimeout(id);
	}, [height, map]);
	return null;
};
/** Réserve basse en pixels, sous la carte, selon la disposition. */
var cssPx = (name) => {
	if (typeof window === "undefined") return 0;
	const parsed = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
	return Number.isFinite(parsed) ? parsed : 0;
};
/**
* Réserve basse en pixels, sous la carte, selon la disposition. Lot BAS2 : la
* hauteur du bandeau cookies ouvert s'ajoute (0 px une fois fermé).
*/
var bottomReserve = (isMobile) => {
	const banner = cssPx(COOKIE_BANNER_HEIGHT_VAR);
	if (!isMobile) return 16 + banner;
	return cssPx("--bottom-nav-h") + 88 + banner;
};
var SearchMapView = ({ results, resultCoords, userCoords, hasAccess, isLoggedIn = true, formatDate, tab, sitterEligible, renderCard }) => {
	const [activePin, setActivePin] = (0, import_react.useState)(null);
	const [showAll, setShowAll] = (0, import_react.useState)(false);
	const popoverRef = (0, import_react.useRef)(null);
	const isMobile = useIsMobile();
	const shellRef = (0, import_react.useRef)(null);
	const [mapHeight, setMapHeight] = (0, import_react.useState)(320);
	(0, import_react.useLayoutEffect)(() => {
		const measure = () => {
			const node = shellRef.current;
			if (!node) return;
			const top = node.getBoundingClientRect().top;
			const available = window.innerHeight - top - bottomReserve(isMobile);
			const floor = isMobile ? 320 : Math.max(560, Math.round(window.innerHeight * .75));
			setMapHeight(Math.max(floor, Math.round(available)));
		};
		measure();
		window.addEventListener("resize", measure);
		window.addEventListener("orientationchange", measure);
		window.addEventListener(COOKIE_BANNER_HEIGHT_EVENT, measure);
		return () => {
			window.removeEventListener("resize", measure);
			window.removeEventListener("orientationchange", measure);
			window.removeEventListener(COOKIE_BANNER_HEIGHT_EVENT, measure);
		};
	}, [isMobile]);
	(0, import_react.useEffect)(() => {
		const handler = (e) => {
			if (popoverRef.current && !popoverRef.current.contains(e.target)) setActivePin(null);
		};
		document.addEventListener("mousedown", handler);
		return () => document.removeEventListener("mousedown", handler);
	}, []);
	const getCoords = (item) => {
		if (resultCoords.has(item.id)) return resultCoords.get(item.id);
		if (item.latitude && item.longitude) return {
			lat: item.latitude,
			lng: item.longitude
		};
		return null;
	};
	const center = userCoords ? [userCoords.lat, userCoords.lng] : [46.6, 2.5];
	const visibleResults = results.filter((item) => showAll || !item?.is_demo && !item?.isAssigned && !item?.isCompleted && !item?.isPast);
	const visibleCoords = visibleResults.map((item) => getCoords(item)).filter((c) => !!c);
	const isMetro = (c) => c.lat >= 41 && c.lat <= 51.5 && c.lng >= -5.5 && c.lng <= 10;
	const metroCoords = visibleCoords.filter(isMetro);
	const frameCoords = metroCoords.length >= 2 ? metroCoords : visibleCoords;
	let bounds = null;
	if (frameCoords.length >= 2) bounds = frameCoords.map((c) => [c.lat, c.lng]);
	else if (visibleCoords.length === 1 && userCoords) bounds = [[visibleCoords[0].lat, visibleCoords[0].lng], [userCoords.lat, userCoords.lng]];
	const useWorldTiles = visibleCoords.some((c) => c.lat < 41 || c.lat > 51.5 || c.lng < -5.5 || c.lng > 10);
	const activeItem = results.find((r) => r.id === activePin);
	const locatedCount = visibleResults.filter((it) => !!getCoords(it)).length;
	const unlocatedCount = visibleResults.length - locatedCount;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: shellRef,
		className: "flex flex-col md:flex-row",
		style: { height: mapHeight },
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "hidden md:block md:w-1/2 xl:w-[56%] overflow-y-auto p-4 xl:p-6 border-r border-border",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mx-auto w-full max-w-sm xl:max-w-none grid grid-cols-1 xl:grid-cols-2 gap-x-5 gap-y-6",
				children: (tab === "sits" ? visibleResults : results).map(renderCard)
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full md:w-1/2 xl:w-[44%] relative flex-1 min-h-0 [&_.leaflet-control-attribution]:text-[10px]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapErrorBoundary, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(MapContainer, {
					center,
					zoom: userCoords ? 11 : 6,
					className: "w-full h-full",
					zoomControl: false,
					attributionControl: true,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LeafletUnmountGuard, {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapSizeSync, { height: mapHeight }),
						!isMobile && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ZoomControl, { position: "topright" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapCenterController, {
							center,
							zoom: userCoords ? 11 : 6,
							bounds
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TileLayer, {
							url: useWorldTiles ? MAP_TILE_WORLD_URL : MAP_TILE_URL,
							attribution: useWorldTiles ? MAP_TILE_WORLD_ATTRIBUTION : MAP_TILE_ATTRIBUTION,
							maxZoom: useWorldTiles ? 19 : 19
						}, useWorldTiles ? "world" : "ign"),
						results.filter((item) => showAll || !item?.is_demo && !item?.isAssigned && !item?.isCompleted && !item?.isPast).map((item) => {
							const coords = getCoords(item);
							if (!coords) return null;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Marker, {
								position: [coords.lat, coords.lng],
								icon: createPinIcon(getPinKind(item), activePin === item.id),
								eventHandlers: { click: () => setActivePin(activePin === item.id ? null : item.id) }
							}, item.id);
						})
					]
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "absolute top-3 left-3 right-3 md:right-auto z-[400] bg-card border-2 border-border rounded-xl shadow-lg p-1 flex text-sm md:text-xs max-w-[calc(100vw-1.5rem)] md:max-w-none",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setShowAll(false),
						"aria-pressed": !showAll,
						className: `flex-1 md:flex-none min-h-11 md:min-h-0 px-3 py-2 md:py-1.5 rounded-lg font-semibold transition-colors ${!showAll ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted"}`,
						children: "Annonces actives"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setShowAll(true),
						"aria-pressed": showAll,
						className: `flex-1 md:flex-none min-h-11 md:min-h-0 px-3 py-2 md:py-1.5 rounded-lg font-semibold transition-colors ${showAll ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted"}`,
						children: "Toutes les annonces"
					})]
				}),
				tab === "sits" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "status",
					className: "absolute top-16 md:top-14 left-3 z-[400] bg-card border border-border rounded-lg shadow-md px-3 py-1.5 text-xs text-foreground",
					children: [
						locatedCount,
						" annonce",
						locatedCount > 1 ? "s" : "",
						" située",
						locatedCount > 1 ? "s" : "",
						" sur ",
						visibleResults.length,
						unlocatedCount > 0 && ` · ${unlocatedCount} lieu${unlocatedCount > 1 ? "x" : ""} à préciser`
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "absolute bottom-20 md:bottom-3 left-3 z-[400] bg-card border border-border rounded-lg shadow-md px-3 py-2 text-sm md:text-xs font-medium text-foreground pointer-events-none space-y-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "inline-block w-3 h-3 rounded-full",
							style: {
								background: pinColors.active.bg,
								border: `2px solid ${pinColors.active.ring}`
							}
						}), "Annonce active"]
					}), showAll && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "inline-block w-3 h-3 rounded-full",
							style: {
								background: pinColors.inactive.bg,
								border: `2px solid ${pinColors.inactive.ring}`
							}
						}), "Attribuée / terminée"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "inline-block w-3 h-3 rounded-full border-dashed",
							style: {
								background: pinColors.demo.bg,
								border: `2px dashed ${pinColors.demo.ring}`
							}
						}), "Annonce d'exemple"]
					})] })]
				}),
				activeItem && (() => {
					if (!getCoords(activeItem)) return null;
					const photos = activeItem.property?.photos || [];
					const coverPhoto = activeItem.cover_photo_url || activeItem.property?.cover_photo_url || photos[0] || activeItem.ownerGalleryFirstPhoto || null;
					const petGroups = {};
					(activeItem.pets || []).forEach((p) => {
						if (!petGroups[p.species]) petGroups[p.species] = [];
						petGroups[p.species].push(p.name);
					});
					const isDemo = !!activeItem.is_demo;
					const linkTo = isDemo ? null : `/sits/${activeItem.id}`;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						ref: popoverRef,
						role: "dialog",
						"aria-label": "Aperçu de l'annonce",
						className: `absolute z-[1000] bg-card rounded-xl shadow-lg overflow-hidden w-[min(280px,calc(100vw-1.5rem))] left-3 right-3 mx-auto md:left-1/2 md:right-auto md:mx-0 bottom-24 md:bottom-auto md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 ${isDemo ? "border-2 border-dashed border-amber-400" : "border border-border"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setActivePin(null),
								"aria-label": "Fermer l'aperçu",
								className: "absolute top-2 right-2 z-10 w-8 h-8 rounded-full bg-background/90 backdrop-blur-sm border border-border flex items-center justify-center text-foreground hover:bg-muted shadow-sm",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
							}),
							isDemo && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "bg-amber-400 text-amber-950 text-[11px] font-semibold uppercase tracking-wide px-3 py-1 text-center",
								children: "Annonce d'exemple"
							}),
							coverPhoto && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: coverPhoto,
								alt: "Aperçu de l'annonce",
								loading: "lazy",
								className: `w-full h-[120px] object-cover ${isDemo ? "saturate-[0.85]" : ""}`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
										className: "text-sm font-semibold text-foreground line-clamp-2 mb-1",
										children: activeItem.title || "Sans titre"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground mb-1 flex items-center gap-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-3 w-3" }),
											tab === "sits" ? activeItem.locationCity || "Lieu à préciser" : activeItem.owner?.city || "",
											activeItem.distance != null && ` · ${Math.round(activeItem.distance)} km`
										]
									}),
									Object.keys(petGroups).length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex flex-wrap items-center gap-1.5 mb-2",
										children: Object.entries(petGroups).map(([species, names]) => {
											const IconComp = speciesIcon[species] || PawPrint;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "flex items-center gap-0.5 text-amber-700 text-xs",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconComp, { className: "h-3 w-3" }),
													" ×",
													names.length
												]
											}, species);
										})
									}),
									isDemo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-amber-700 italic text-center py-1",
										children: "Exemple fictif, non disponible"
									}) : linkTo && hasAccess ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: linkTo,
										className: "block w-full py-2 text-xs text-center bg-primary text-primary-foreground rounded-lg font-medium",
										children: "Voir l'annonce →"
									}) : !isLoggedIn ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/inscription?role=sitter",
										className: "block w-full py-2 text-xs text-center bg-primary text-primary-foreground rounded-lg font-medium",
										children: "Créer mon profil pour postuler"
									}) : linkTo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: linkTo,
										className: "block w-full py-2 text-xs text-center bg-primary text-primary-foreground rounded-lg font-medium",
										children: "Voir l'annonce →"
									}) : null
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "hidden md:block absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-card border-b border-r border-border rotate-45" })
						]
					});
				})()
			]
		})]
	});
};
//#endregion
export { bottomReserve, SearchMapView as default };
