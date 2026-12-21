import { i as __toESM } from "../_runtime.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as require_leaflet_src } from "../_libs/leaflet.mjs";
import { n as MapContainer, t as TileLayer } from "../_libs/react-leaflet.mjs";
import { t as Marker } from "../_libs/react-leaflet4.mjs";
import { t as Popup } from "../_libs/react-leaflet5.mjs";
import { n as MAP_TILE_ATTRIBUTION, o as MapErrorBoundary, r as MAP_TILE_URL, t as LeafletUnmountGuard } from "./mapTiles-otqgI8Rd.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/GuideMap-CxA4A2DK.js
var import_jsx_runtime = require_jsx_runtime();
var import_leaflet_src = /* @__PURE__ */ __toESM(require_leaflet_src());
delete import_leaflet_src.default.Icon.Default.prototype._getIconUrl;
import_leaflet_src.default.Icon.Default.mergeOptions({
	iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
	iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
	shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png"
});
var CATEGORY_CONFIG = {
	dog_park: {
		label: "Parcs & espaces verts",
		color: "#4a7c59"
	},
	general_park: {
		label: "Parcs publics",
		color: "#4a7c59"
	},
	walk_trail: {
		label: "Balades & sentiers",
		color: "#b8860b"
	},
	vet: {
		label: "Vétérinaires",
		color: "#dc3545"
	},
	dog_friendly_cafe: {
		label: "Cafés dog-friendly",
		color: "#b8860b"
	},
	dog_friendly_restaurant: {
		label: "Restaurants dog-friendly",
		color: "#b8860b"
	},
	pet_shop: {
		label: "Animaleries",
		color: "#7b42bc"
	},
	water_point: {
		label: "Points d'eau",
		color: "#2196f3"
	}
};
var createColoredIcon = (color) => new import_leaflet_src.default.DivIcon({
	html: `<div style="background:${color};width:12px;height:12px;border-radius:50%;border:2px solid white;box-shadow:0 1px 3px rgba(0,0,0,0.3)"></div>`,
	className: "",
	iconSize: [16, 16],
	iconAnchor: [8, 8]
});
var GuideMap = ({ places, categories }) => {
	if (places.length === 0) return null;
	const center = [places.reduce((s, p) => s + p.latitude, 0) / places.length, places.reduce((s, p) => s + p.longitude, 0) / places.length];
	const bounds = import_leaflet_src.default.latLngBounds(places.map((p) => [p.latitude, p.longitude]));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-5xl mx-auto px-4 mb-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "rounded-xl overflow-hidden border border-border h-[300px] sm:h-[400px]",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapErrorBoundary, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(MapContainer, {
				center,
				bounds,
				boundsOptions: {
					padding: [40, 40],
					maxZoom: 14
				},
				minZoom: 10,
				className: "h-full w-full",
				scrollWheelZoom: false,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LeafletUnmountGuard, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TileLayer, {
						attribution: MAP_TILE_ATTRIBUTION,
						url: MAP_TILE_URL,
						maxZoom: 19
					}),
					places.map((place) => {
						const config = CATEGORY_CONFIG[place.category];
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Marker, {
							position: [place.latitude, place.longitude],
							icon: createColoredIcon(config?.color || "#4a7c59"),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Popup, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: place.name }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-gray-500",
										children: config?.label
									}),
									place.tips && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", {
										className: "text-xs",
										children: place.tips
									})] })
								]
							}) })
						}, place.id);
					})
				]
			}) })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex flex-wrap gap-3 mt-3",
			children: categories.map((cat) => {
				const config = CATEGORY_CONFIG[cat];
				if (!config) return null;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 text-xs text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-3 h-3 rounded-full",
						style: { backgroundColor: config.color }
					}), config.label]
				}, cat);
			})
		})]
	});
};
//#endregion
export { GuideMap as default };
