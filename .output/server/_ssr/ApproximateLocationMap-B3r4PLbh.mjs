import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { n as MapContainer, t as TileLayer } from "../_libs/react-leaflet.mjs";
import { t as Circle } from "../_libs/react-leaflet2.mjs";
import { a as MAP_TILE_WORLD_URL, i as MAP_TILE_WORLD_ATTRIBUTION, n as MAP_TILE_ATTRIBUTION, o as MapErrorBoundary, r as MAP_TILE_URL, t as LeafletUnmountGuard } from "./mapTiles-otqgI8Rd.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ApproximateLocationMap-B3r4PLbh.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var cache = /* @__PURE__ */ new Map();
async function geocode(city, postalCode, country) {
	const isFR = !country || country === "FR" || /france/i.test(country);
	const key = `${city}|${postalCode || ""}|${country || "FR"}`.toLowerCase();
	if (cache.has(key)) return cache.get(key) ?? null;
	if (isFR && postalCode && /^\d{5}$/.test(postalCode)) try {
		const res = await fetch(`https://geo.api.gouv.fr/communes?codePostal=${postalCode}&fields=centre&format=json&geometry=centre&limit=1`);
		if (res.ok) {
			const coords = (await res.json())?.[0]?.centre?.coordinates;
			if (coords && coords.length === 2) {
				const out = {
					lat: coords[1],
					lng: coords[0]
				};
				cache.set(key, out);
				return out;
			}
		}
	} catch {}
	try {
		const { data } = await supabase.functions.invoke("geocode", { body: {
			city,
			country: country || "FR"
		} });
		if (data && typeof data.lat === "number" && typeof data.lng === "number") {
			const out = {
				lat: data.lat,
				lng: data.lng
			};
			cache.set(key, out);
			return out;
		}
	} catch {}
	try {
		const countryLabel = isFR ? "France" : country || "";
		const q = encodeURIComponent(`${city}${postalCode ? `, ${postalCode}` : ""}${countryLabel ? `, ${countryLabel}` : ""}`);
		const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${q}&format=json&limit=1`, { headers: { Accept: "application/json" } });
		if (res.ok) {
			const r = (await res.json())?.[0];
			if (r?.lat && r?.lon) {
				const out = {
					lat: parseFloat(r.lat),
					lng: parseFloat(r.lon)
				};
				cache.set(key, out);
				return out;
			}
		}
	} catch {}
	cache.set(key, null);
	return null;
}
var ApproximateLocationMap = ({ city, postalCode, country, lat, lng, radius = 1500, className = "" }) => {
	const hasExact = typeof lat === "number" && typeof lng === "number";
	const [coords, setCoords] = (0, import_react.useState)(hasExact ? {
		lat,
		lng
	} : null);
	const [loading, setLoading] = (0, import_react.useState)(!hasExact);
	(0, import_react.useEffect)(() => {
		if (hasExact) {
			setCoords({
				lat,
				lng
			});
			setLoading(false);
			return;
		}
		let cancelled = false;
		if (!city) {
			setLoading(false);
			return;
		}
		setLoading(true);
		geocode(city, postalCode, country).then((c) => {
			if (cancelled) return;
			setCoords(c);
			setLoading(false);
		});
		return () => {
			cancelled = true;
		};
	}, [
		city,
		postalCode,
		country,
		lat,
		lng,
		hasExact
	]);
	const isFrance = !country || country === "FR" || /france/i.test(country);
	if (loading || !coords) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `relative bg-muted overflow-hidden ${className}`,
		"aria-label": "Carte en cours de chargement",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-0 opacity-30",
				style: { backgroundImage: "radial-gradient(circle at 30% 40%, hsl(var(--primary) / 0.15) 0, transparent 40%), radial-gradient(circle at 70% 60%, hsl(var(--primary) / 0.1) 0, transparent 35%)" },
				"aria-hidden": true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-0 flex items-center justify-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-32 h-32 bg-primary/10 border border-primary/20 rounded-full animate-pulse" })
			}),
			city && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "absolute bottom-3 left-3 bg-card/95 backdrop-blur px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm border border-border",
				children: [city, postalCode ? ` · ${postalCode.slice(0, 2)}` : ""]
			})
		]
	});
	const primary = getComputedStyle(document.documentElement).getPropertyValue("--primary").trim() || "220 90% 50%";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `relative overflow-hidden ${className}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapErrorBoundary, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(MapContainer, {
				center: [coords.lat, coords.lng],
				zoom: 12,
				scrollWheelZoom: false,
				zoomControl: true,
				dragging: true,
				doubleClickZoom: true,
				attributionControl: true,
				className: "h-full w-full",
				style: { background: "hsl(var(--muted))" },
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LeafletUnmountGuard, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TileLayer, {
						url: isFrance ? MAP_TILE_URL : MAP_TILE_WORLD_URL,
						attribution: isFrance ? MAP_TILE_ATTRIBUTION : MAP_TILE_WORLD_ATTRIBUTION,
						maxZoom: isFrance ? 19 : 19
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Circle, {
						center: [coords.lat, coords.lng],
						radius,
						pathOptions: {
							color: `hsl(${primary})`,
							fillColor: `hsl(${primary})`,
							fillOpacity: .15,
							weight: 2,
							opacity: .5
						}
					})
				]
			}) }),
			city && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "absolute bottom-3 left-3 z-[400] bg-card/95 backdrop-blur px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm border border-border pointer-events-none",
				children: [city, postalCode ? ` · ${postalCode.slice(0, 2)}` : ""]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute bottom-1 right-1 z-[400] text-[9px] text-muted-foreground/70 pointer-events-none bg-card/70 px-1 rounded",
				children: "© OpenStreetMap"
			})
		]
	});
};
//#endregion
export { ApproximateLocationMap as default };
