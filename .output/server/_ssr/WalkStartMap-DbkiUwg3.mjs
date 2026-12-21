import { i as __toESM } from "../_runtime.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as require_leaflet_src } from "../_libs/leaflet.mjs";
import { i as useMapEvents, n as MapContainer, t as TileLayer } from "../_libs/react-leaflet.mjs";
import { t as Marker } from "../_libs/react-leaflet4.mjs";
import { n as MAP_TILE_ATTRIBUTION, o as MapErrorBoundary, r as MAP_TILE_URL, t as LeafletUnmountGuard } from "./mapTiles-otqgI8Rd.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/WalkStartMap-DbkiUwg3.js
var import_jsx_runtime = require_jsx_runtime();
var startIcon = new (/* @__PURE__ */ __toESM(require_leaflet_src())).default.DivIcon({
	html: "<div style=\"background:#8A5D3B;width:18px;height:18px;border-radius:50%;border:3px solid white;box-shadow:0 1px 4px rgba(0,0,0,0.35)\"></div>",
	className: "",
	iconSize: [24, 24],
	iconAnchor: [12, 12]
});
function PickHandler({ onPick }) {
	useMapEvents({ click(e) {
		onPick(Number(e.latlng.lat.toFixed(6)), Number(e.latlng.lng.toFixed(6)));
	} });
	return null;
}
function WalkStartMap({ center, point, onPick, height = 180, label }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "overflow-hidden rounded-xl border border-border",
		style: { height },
		role: "img",
		"aria-label": label ?? "Point de départ de la balade sur fond Plan IGN",
		"data-testid": "walk-start-map",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapErrorBoundary, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(MapContainer, {
			center: point ?? center,
			zoom: point ? 15 : 14,
			className: "h-full w-full",
			scrollWheelZoom: false,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LeafletUnmountGuard, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TileLayer, {
					attribution: MAP_TILE_ATTRIBUTION,
					url: MAP_TILE_URL,
					maxZoom: 19
				}),
				point && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Marker, {
					position: point,
					icon: startIcon
				}),
				onPick && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PickHandler, { onPick })
			]
		}) })
	});
}
//#endregion
export { WalkStartMap as default };
