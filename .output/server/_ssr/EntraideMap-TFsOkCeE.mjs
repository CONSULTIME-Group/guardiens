import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as useMapEvents, n as MapContainer, r as useMap, t as TileLayer } from "../_libs/react-leaflet.mjs";
import { t as Circle } from "../_libs/react-leaflet2.mjs";
import { n as CircleMarker, t as Tooltip } from "../_libs/react-leaflet3.mjs";
import { t as Popup } from "../_libs/react-leaflet5.mjs";
import { a as MAP_TILE_WORLD_URL, i as MAP_TILE_WORLD_ATTRIBUTION, o as MapErrorBoundary, s as isMapAlive, t as LeafletUnmountGuard } from "./mapTiles-otqgI8Rd.mjs";
import { n as NeedCard, t as HelperCard } from "./EntraideCards-BpgWJ5e_.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/EntraideMap-TFsOkCeE.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var EARTH_RADIUS_M = 6371e3;
var hashUuid = (id) => {
	let hash = 2166136261;
	for (let index = 0; index < id.length; index += 1) {
		hash ^= id.charCodeAt(index);
		hash = Math.imul(hash, 16777619);
	}
	return hash >>> 0;
};
/** Décalage stable de 200 à 500 mètres, calculé uniquement depuis l'identifiant. */
var offsetApproximatePoint = (id, lat, lng) => {
	const hash = hashUuid(id);
	const distance = 200 + hash % 301;
	const angle = (hash >>> 9) % 360 * (Math.PI / 180);
	const latOffset = distance * Math.cos(angle) / EARTH_RADIUS_M * (180 / Math.PI);
	const cosLatitude = Math.max(.2, Math.cos(lat * Math.PI / 180));
	const lngOffset = distance * Math.sin(angle) / (EARTH_RADIUS_M * cosLatitude) * (180 / Math.PI);
	return {
		lat: lat + latOffset,
		lng: lng + lngOffset
	};
};
var clusterPoints = (points, zoom) => {
	const precision = zoom >= 12 ? 100 : zoom >= 9 ? 25 : 7;
	const grouped = /* @__PURE__ */ new Map();
	for (const point of points) {
		const key = `${Math.round(point.lat * precision)}:${Math.round(point.lng * precision)}:${point.kind}`;
		const current = grouped.get(key);
		if (current) {
			current.lat = (current.lat * current.count + point.lat) / (current.count + 1);
			current.lng = (current.lng * current.count + point.lng) / (current.count + 1);
			current.count += 1;
		} else grouped.set(key, {
			...point,
			count: 1
		});
	}
	return [...grouped.values()];
};
var FitPoints = ({ points, focus }) => {
	const map = useMap();
	(0, import_react.useEffect)(() => {
		if (!isMapAlive(map)) return;
		if (focus) {
			map.setView(focus, 12);
			return;
		}
		if (points.length === 1) map.setView([points[0].lat, points[0].lng], 11);
		if (points.length > 1) map.fitBounds(points.map((point) => [point.lat, point.lng]), {
			padding: [28, 28],
			maxZoom: 11
		});
	}, [
		focus,
		map,
		points
	]);
	return null;
};
/** Besoins : pastilles terracotta regroupées, cliquables. */
var NeedCircles = ({ points }) => {
	const map = useMap();
	const [zoom, setZoom] = (0, import_react.useState)(map.getZoom());
	useMapEvents({ zoomend: () => {
		if (isMapAlive(map)) setZoom(map.getZoom());
	} });
	const clusters = (0, import_react.useMemo)(() => clusterPoints(points, zoom), [points, zoom]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: clusters.map((cluster) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Circle, {
		center: [cluster.lat, cluster.lng],
		radius: cluster.count > 1 ? 520 + cluster.count * 35 : 360,
		pathOptions: {
			color: "hsl(var(--secondary))",
			fillColor: "hsl(var(--secondary))",
			fillOpacity: .24,
			weight: 2
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, { children: cluster.count > 1 ? `${cluster.count} besoins dans ce secteur` : cluster.label }), cluster.count === 1 && cluster.need && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Popup, {
			minWidth: 280,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NeedCard, {
				need: cluster.need,
				distance: null,
				showDistance: false,
				compact: true
			})
		})]
	}, `need-${cluster.id}`)) });
};
/** Personnes disponibles : petits points verts, cliquables. */
var HelperDots = ({ points }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: points.map((point) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CircleMarker, {
	center: [point.lat, point.lng],
	radius: 5,
	pathOptions: {
		color: "hsl(var(--primary))",
		fillColor: "hsl(var(--primary))",
		fillOpacity: .75,
		weight: 1
	},
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, { children: point.label }), point.helper && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Popup, {
		minWidth: 280,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HelperCard, {
			helper: point.helper,
			distance: null,
			showDistance: false,
			compact: true
		})
	})]
}, `helper-${point.id}`)) });
/** Légende fixe : mêmes couleurs quelle que soit la vue. */
var MapLegend = () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
	className: "flex flex-wrap items-center gap-4 border-t border-border bg-card px-3 py-2 text-xs text-muted-foreground",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: "flex items-center gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			"aria-hidden": "true",
			className: "h-3 w-3 rounded-full bg-secondary"
		}), "Besoins"]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: "flex items-center gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			"aria-hidden": "true",
			className: "h-2.5 w-2.5 rounded-full bg-primary"
		}), "Personnes disponibles"]
	})]
});
var EntraideMap = ({ needs, helpers, focus }) => {
	const all = (0, import_react.useMemo)(() => {
		return {
			needPoints: needs.flatMap((need) => need.latitude === null || need.longitude === null ? [] : [{
				id: need.id,
				...offsetApproximatePoint(need.id, need.latitude, need.longitude),
				label: need.title,
				kind: "need",
				need
			}]),
			helperPoints: helpers.flatMap((helper) => helper.latitude_approx === null || helper.longitude_approx === null ? [] : [{
				id: helper.id,
				...offsetApproximatePoint(helper.id, helper.latitude_approx, helper.longitude_approx),
				label: helper.first_name,
				kind: "helper",
				helper
			}])
		};
	}, [helpers, needs]);
	const points = (0, import_react.useMemo)(() => [...all.needPoints, ...all.helperPoints], [all]);
	if (points.length === 0 && !focus) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex h-[360px] items-center justify-center bg-muted text-sm text-muted-foreground",
		children: "La carte se remplit avec les coups de main du coin."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapErrorBoundary, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "overflow-hidden rounded-lg border border-border",
		"aria-label": "Carte des besoins et des personnes disponibles",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "h-[360px] sm:h-[520px]",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(MapContainer, {
				center: focus || [46.6, 2.4],
				zoom: focus ? 12 : 6,
				className: "h-full w-full",
				scrollWheelZoom: true,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LeafletUnmountGuard, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TileLayer, {
						url: MAP_TILE_WORLD_URL,
						attribution: MAP_TILE_WORLD_ATTRIBUTION
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FitPoints, {
						points,
						focus
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HelperDots, { points: all.helperPoints }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NeedCircles, { points: all.needPoints })
				]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapLegend, {})]
	}) });
};
//#endregion
export { EntraideMap as default };
