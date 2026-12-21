import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { r as useMap } from "../_libs/react-leaflet.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/mapTiles-otqgI8Rd.js
var import_react = /* @__PURE__ */ __toESM(require_react());
/**
* Garde-fou de démontage pour toute carte react-leaflet.
*
* 1. Leaflet planifie `setTimeout(_onZoomTransitionEnd, 250)` à chaque zoom
* animé (fitBounds/setView/pinch), et `map.remove()` n'annule PAS ce timer
* (`_stop` ne couvre que flyTo/pan). Si la carte est démontée pendant
* l'animation, le timer s'exécute sur une carte sans `_mapPane` :
* crash "Cannot read properties of undefined (reading '_leaflet_pos')"
* (empreinte lo413y, /search, mobile). Le cleanup React des enfants
* s'exécute AVANT celui de MapContainer (qui appelle map.remove()) :
* neutraliser `_animatingZoom` ici fait sortir le timer par son garde-fou
* interne `if (!this._animatingZoom) return;`.
*
* 2. Lot F2 : une couche ajoutée ou retirée sur une carte déjà détruite, ou
* une couche nulle, levait "Cannot use 'in' operator to search for
* '_leaflet_id' in null" et "reading '_removePath'" (/petites-missions/
* saint-etienne). addLayer et removeLayer de l'instance ne font plus rien
* si la carte n'a plus de `_mapPane` ou si la couche est absente.
*
* À placer en premier enfant de tout <MapContainer>.
*/
var isMapAlive = (map) => Boolean(map && map._mapPane);
var guardLayerCalls = (map) => {
	const flagged = map;
	if (flagged.__layerGuard) return;
	flagged.__layerGuard = true;
	const add = map.addLayer.bind(map);
	const remove = map.removeLayer.bind(map);
	map.addLayer = ((layer) => layer && isMapAlive(map) ? add(layer) : map);
	map.removeLayer = ((layer) => layer && isMapAlive(map) ? remove(layer) : map);
};
var LeafletUnmountGuard = () => {
	const map = useMap();
	guardLayerCalls(map);
	(0, import_react.useEffect)(() => {
		return () => {
			map._animatingZoom = false;
		};
	}, [map]);
	return null;
};
/**
* Lot F2 : une carte Leaflet qui échoue (couche ajoutée ou retirée sur une
* carte déjà détruite, "_leaflet_id in null", "_removePath") ne fait jamais
* tomber la page. La carte disparaît, le reste s'affiche. Rien n'est
* journalisé en erreur bloquante : c'est un repli silencieux.
*/
var MapErrorBoundary = class extends import_react.Component {
	state = { failed: false };
	static getDerivedStateFromError() {
		return { failed: true };
	}
	componentDidCatch(error) {}
	render() {
		return this.state.failed ? this.props.fallback ?? null : this.props.children;
	}
};
/**
* Fond de carte unique de l'application : Plan IGN de la Géoplateforme.
* Service public, sans clé d'accès, usage commercial autorisé sous réserve
* d'afficher l'attribution IGN, qui est donc obligatoire sur chaque carte.
*/
var MAP_TILE_URL = "https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2&STYLE=normal&TILEMATRIXSET=PM&FORMAT=image/png&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}";
var MAP_TILE_ATTRIBUTION = "&copy; <a href=\"https://www.ign.fr/\" target=\"_blank\" rel=\"noopener\">IGN</a> Géoplateforme";
/**
* Deux fonds coexistent : le Plan IGN ne couvre que la France, les tuiles y
* sont vides au-delà (vérifié sur Marrakech, Lisbonne, Tahiti). Les cartes
* affichant des annonces hors France (page internationale) utilisent donc
* OpenStreetMap standard ; toutes les autres cartes restent sur le Plan IGN.
*/
var MAP_TILE_WORLD_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
var MAP_TILE_WORLD_ATTRIBUTION = "&copy; <a href=\"https://www.openstreetmap.org/copyright\" target=\"_blank\" rel=\"noopener\">OpenStreetMap</a>";
//#endregion
export { MAP_TILE_WORLD_URL as a, MAP_TILE_WORLD_ATTRIBUTION as i, MAP_TILE_ATTRIBUTION as n, MapErrorBoundary as o, MAP_TILE_URL as r, isMapAlive as s, LeafletUnmountGuard as t };
