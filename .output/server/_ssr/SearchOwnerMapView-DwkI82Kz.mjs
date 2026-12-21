import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as MapPin } from "../_libs/lucide-react106.mjs";
import { t as Star } from "../_libs/lucide-react146.mjs";
import { t as X } from "../_libs/lucide-react167.mjs";
import { r as storageImageUrl } from "./storageImage-nyidlxFN.mjs";
import { t as require_leaflet_src } from "../_libs/leaflet.mjs";
import { n as MapContainer, r as useMap, t as TileLayer } from "../_libs/react-leaflet.mjs";
import { t as Marker } from "../_libs/react-leaflet4.mjs";
import { a as MAP_TILE_WORLD_URL, i as MAP_TILE_WORLD_ATTRIBUTION, n as MAP_TILE_ATTRIBUTION, o as MapErrorBoundary, r as MAP_TILE_URL, t as LeafletUnmountGuard } from "./mapTiles-otqgI8Rd.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SearchOwnerMapView-DwkI82Kz.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var import_leaflet_src = /* @__PURE__ */ __toESM(require_leaflet_src());
var createPinIcon = (active, avatar) => {
	const scale = active ? 1.15 : 1;
	const inner = avatar ? `<img src="${storageImageUrl(avatar, {
		width: 60,
		height: 60
	})}" alt="" style="width:30px;height:30px;border-radius:50%;object-fit:cover;object-position:top"/>` : `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>`;
	return import_leaflet_src.default.divIcon({
		className: "",
		iconSize: [40, 40],
		iconAnchor: [20, 20],
		html: `<div style="width:40px;height:40px;border-radius:50%;background:hsl(var(--primary));border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.25);display:flex;align-items:center;justify-content:center;cursor:pointer;transform:scale(${scale});transition:transform 0.15s;overflow:hidden">${inner}</div>`
	});
};
var Centerer = ({ viewport }) => {
	const map = useMap();
	const key = JSON.stringify(viewport);
	(0, import_react.useEffect)(() => {
		if (viewport.bounds && viewport.bounds.length >= 2) map.fitBounds(viewport.bounds, {
			padding: [40, 40],
			maxZoom: 12,
			animate: true
		});
		else map.setView(viewport.center, viewport.zoom, { animate: true });
	}, [key, map]);
	return null;
};
var SearchOwnerMapView = ({ sitters, viewport, onContact, contactingId }) => {
	const [activeId, setActiveId] = (0, import_react.useState)(null);
	const popRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const h = (e) => {
			if (popRef.current && !popRef.current.contains(e.target)) setActiveId(null);
		};
		document.addEventListener("mousedown", h);
		return () => document.removeEventListener("mousedown", h);
	}, []);
	const active = sitters.find((s) => s.id === activeId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "w-full h-full relative",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapErrorBoundary, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(MapContainer, {
			center: viewport.center,
			zoom: viewport.zoom,
			className: "w-full h-full",
			zoomControl: true,
			attributionControl: true,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LeafletUnmountGuard, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Centerer, { viewport }),
				viewport.tiles === "ign" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TileLayer, {
					url: MAP_TILE_URL,
					attribution: MAP_TILE_ATTRIBUTION,
					maxZoom: 19
				}, "ign") : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TileLayer, {
					url: MAP_TILE_WORLD_URL,
					attribution: MAP_TILE_WORLD_ATTRIBUTION,
					maxZoom: 19
				}, "world"),
				sitters.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Marker, {
					position: [s.coords.lat, s.coords.lng],
					icon: createPinIcon(activeId === s.id, s.avatar),
					eventHandlers: { click: () => setActiveId(activeId === s.id ? null : s.id) }
				}, s.id))
			]
		}) }), active && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: popRef,
			role: "dialog",
			"aria-label": "Aperçu du gardien",
			className: "absolute z-[1000] bg-card rounded-xl shadow-lg overflow-hidden border border-border w-[min(280px,calc(100vw-1.5rem))] left-3 right-3 mx-auto md:left-1/2 md:right-auto md:mx-0 bottom-24 md:bottom-auto md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setActiveId(null),
					"aria-label": "Fermer l'aperçu",
					className: "absolute top-2 right-2 z-10 w-8 h-8 rounded-full bg-background/90 backdrop-blur-sm border border-border flex items-center justify-center text-foreground hover:bg-muted shadow-sm",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: `/gardiens/${active.user_id}`,
					className: "block",
					children: active.avatar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: storageImageUrl(active.avatar, {
							width: 560,
							height: 240
						}),
						alt: active.firstName,
						className: "w-full h-[120px] object-cover"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-full h-[120px] bg-primary/10 flex items-center justify-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-3xl text-primary font-heading font-bold",
							children: active.firstName.charAt(0)
						})
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-semibold truncate",
							children: active.firstName
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground flex items-center gap-1 mt-0.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, {
									className: "h-3 w-3",
									"aria-hidden": "true"
								}),
								active.city || "",
								active.dist != null && ` · ${active.dist} km`
							]
						}),
						active.avgRating != null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground flex items-center gap-0.5 mt-0.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, {
								className: "h-3 w-3 text-yellow-500 fill-yellow-500",
								"aria-hidden": "true"
							}), active.avgRating.toFixed(1)]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => onContact(active.user_id),
							disabled: contactingId === active.user_id,
							className: "w-full mt-2 bg-primary text-primary-foreground text-xs font-medium rounded-lg py-1.5 hover:opacity-90 transition-opacity disabled:opacity-60",
							children: contactingId === active.user_id ? "..." : `Contacter ${active.firstName}`
						})
					]
				})
			]
		})]
	});
};
//#endregion
export { SearchOwnerMapView as default };
