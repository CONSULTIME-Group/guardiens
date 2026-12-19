import { useState, useEffect, useRef, useLayoutEffect } from "react";
import { COOKIE_BANNER_HEIGHT_EVENT, COOKIE_BANNER_HEIGHT_VAR } from "@/lib/cookieBannerHeight";
import MapErrorBoundary from "@/components/shared/MapErrorBoundary";
import { MapContainer, TileLayer, Marker, useMap, ZoomControl } from "react-leaflet";
import L from "leaflet";
import { useIsMobile } from "@/hooks/use-mobile";
import { LeafletUnmountGuard } from "@/components/shared/LeafletUnmountGuard";
import {
  MAP_TILE_URL,
  MAP_TILE_ATTRIBUTION,
  MAP_TILE_MAX_ZOOM,
  MAP_TILE_WORLD_URL,
  MAP_TILE_WORLD_ATTRIBUTION,
  MAP_TILE_WORLD_MAX_ZOOM,
} from "@/lib/mapTiles";

import { Link } from "@/lib/router-compat";
import { MapPin, PawPrint, Cat, Bird, X } from "lucide-react";
import "leaflet/dist/leaflet.css";

const speciesIcon: Record<string, typeof PawPrint> = {
  dog: PawPrint, cat: Cat, horse: PawPrint, bird: Bird, rodent: PawPrint,
  fish: PawPrint, reptile: PawPrint, farm_animal: Bird, nac: PawPrint,
};

type PinKind = "active" | "inactive" | "demo";

const pinColors: Record<PinKind, { bg: string; ring: string }> = {
  active:   { bg: "hsl(153, 42%, 30%)", ring: "white" },           // vert (annonce active)
  inactive: { bg: "hsl(0, 0%, 55%)",    ring: "white" },           // gris (terminée / attribuée)
  demo:     { bg: "hsl(43, 96%, 56%)",  ring: "hsl(43, 80%, 30%)" }, // ambre (annonce d'exemple)
};

const createPinIcon = (kind: PinKind, isActive: boolean) => {
  const { bg, ring } = pinColors[kind];
  const scale = isActive ? 1.15 : 1;
  const dashed = kind === "demo" ? "border-style:dashed;" : "";
  return L.divIcon({
    className: "",
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    html: `<div style="width:36px;height:36px;border-radius:50%;background:${bg};border:3px solid ${ring};${dashed}box-shadow:0 2px 8px rgba(0,0,0,0.25);display:flex;align-items:center;justify-content:center;cursor:pointer;transform:scale(${scale});transition:transform 0.15s;">
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
    </div>`,
  });
};

const getPinKind = (item: any): PinKind => {
  if (item?.is_demo) return "demo";
  if (item?.isAssigned || item?.isCompleted || item?.isPast) return "inactive";
  return "active";
};

interface MapCenterProps {
  center: [number, number];
  zoom: number;
  bounds: L.LatLngBoundsExpression | null;
}

const MapCenterController = ({ center, zoom, bounds }: MapCenterProps) => {
  const map = useMap();
  useEffect(() => {
    if (bounds) {
      // Recadrage automatique sur la zone couverte par les résultats
      // (s'adapte au rayon, département, région, France entière…)
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 13, animate: true });
    } else {
      map.setView(center, zoom, { animate: true });
    }
  }, [center, zoom, bounds, map]);
  return null;
};

/**
 * Recalcule la taille interne de Leaflet quand la hauteur mesurée du
 * conteneur change, sinon la carte garde les tuiles de son ancienne taille.
 */
const MapSizeSync = ({ height }: { height: number }) => {
  const map = useMap();
  useEffect(() => {
    const id = window.setTimeout(() => map.invalidateSize(), 0);
    return () => window.clearTimeout(id);
  }, [height, map]);
  return null;
};

/** Réserve basse en pixels, sous la carte, selon la disposition. */
const cssPx = (name: string): number => {
  if (typeof window === "undefined") return 0;
  const parsed = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
  return Number.isFinite(parsed) ? parsed : 0;
};

/**
 * Réserve basse en pixels, sous la carte, selon la disposition. Lot BAS2 : la
 * hauteur du bandeau cookies ouvert s'ajoute (0 px une fois fermé).
 */
export const bottomReserve = (isMobile: boolean): number => {
  const banner = cssPx(COOKIE_BANNER_HEIGHT_VAR);
  if (!isMobile) return 16 + banner;
  // 88 px couvrent le dock d'Alma et le bouton de bascule vers la liste.
  return cssPx("--bottom-nav-h") + 88 + banner;
};

interface SearchMapViewProps {
  results: any[];
  resultCoords: Map<string, { lat: number; lng: number }>;
  userCoords: { lat: number; lng: number } | null;
  hasAccess: boolean;
  /** Visiteur sans session : la carte propose de créer son profil (lot Y3). */
  isLoggedIn?: boolean;
  formatDate: (d: string | null) => string;
  tab: string;
  sitterEligible: boolean;
  renderCard: (item: any) => React.ReactNode;
}

const SearchMapView = ({
  results,
  resultCoords,
  userCoords,
  hasAccess,
  isLoggedIn = true,
  formatDate,
  tab,
  sitterEligible,
  renderCard,
}: SearchMapViewProps) => {
  const [activePin, setActivePin] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();

  // Hauteur mesurée : la hauteur fixe en calc(100dvh - 180px) ignorait tout
  // ce qui précède la carte, donc la carte débordait sous l'écran.
  const shellRef = useRef<HTMLDivElement>(null);
  const [mapHeight, setMapHeight] = useState(320);

  useLayoutEffect(() => {
    const measure = () => {
      const node = shellRef.current;
      if (!node) return;
      const top = node.getBoundingClientRect().top;
      const available = window.innerHeight - top - bottomReserve(isMobile);
      // Lot RCH10 : au bureau, la vue « Liste et carte » occupe au moins les
      // trois quarts de l'écran, même quand elle commence bas dans la page
      // (/annonces et son en-tête éditorial).
      const floor = isMobile ? 320 : Math.max(560, Math.round(window.innerHeight * 0.75));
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


  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setActivePin(null);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const getCoords = (item: any): { lat: number; lng: number } | null => {
    if (resultCoords.has(item.id)) return resultCoords.get(item.id)!;
    if (item.latitude && item.longitude) {
      return { lat: item.latitude, lng: item.longitude };
    }
    return null;
  };

  const center: [number, number] = userCoords
    ? [userCoords.lat, userCoords.lng]
    : [46.6, 2.5];

  const visibleResults = results.filter(
    (item) => showAll || (!item?.is_demo && !item?.isAssigned && !item?.isCompleted && !item?.isPast)
  );
  const visibleCoords = visibleResults
    .map((item) => getCoords(item))
    .filter((c): c is { lat: number; lng: number } => !!c);

  // Lot RCH10 : le cadrage suit les repères de métropole quand il y en a au
  // moins deux ; un repère d'outre-mer reste affiché (fond monde) sans tirer
  // la vue sur toute la planète.
  const isMetro = (c: { lat: number; lng: number }) => c.lat >= 41 && c.lat <= 51.5 && c.lng >= -5.5 && c.lng <= 10;
  const metroCoords = visibleCoords.filter(isMetro);
  const frameCoords = metroCoords.length >= 2 ? metroCoords : visibleCoords;
  let bounds: L.LatLngBoundsExpression | null = null;
  if (frameCoords.length >= 2) {
    bounds = frameCoords.map((c) => [c.lat, c.lng]) as L.LatLngBoundsExpression;
  } else if (visibleCoords.length === 1 && userCoords) {
    bounds = [
      [visibleCoords[0].lat, visibleCoords[0].lng],
      [userCoords.lat, userCoords.lng],
    ] as L.LatLngBoundsExpression;
  }

  // Le Plan IGN est blanc hors métropole : dès qu'un marqueur sort de la
  // boîte métropolitaine, on bascule sur le fond monde.
  const useWorldTiles = visibleCoords.some(
    (c) => c.lat < 41 || c.lat > 51.5 || c.lng < -5.5 || c.lng > 10,
  );

  const activeItem = results.find((r) => r.id === activePin);
  // Lot L1 : population exacte du mode affiché, aucune annonce retirée de la liste.
  const locatedCount = visibleResults.filter((it) => !!getCoords(it)).length;
  const unlocatedCount = visibleResults.length - locatedCount;


  return (
    <div ref={shellRef} className="flex flex-col md:flex-row" style={{ height: mapHeight }}>
      <div className="hidden md:block md:w-1/2 xl:w-[56%] overflow-y-auto p-4 xl:p-6 border-r border-border">
        {/* Colonne liste : les cartes gardent leur largeur de grille, sinon la
            photo s'étire sur toute la demi largeur de l'écran. */}
        {/* Lot RCH10 : deux colonnes de cartes sur grand écran (vue « Liste et carte »). */}
        <div className="mx-auto w-full max-w-sm xl:max-w-none grid grid-cols-1 xl:grid-cols-2 gap-x-5 gap-y-6">
          {/* Lot L1 : en annonces de garde, la liste suit le même mode que les
              repères (actives ou toutes). */}
          {(tab === "sits" ? visibleResults : results).map(renderCard)}
        </div>
      </div>

      {/* Attribution IGN en bas à droite, en petite police. Le zoom vit en
          haut à droite sur grand écran, et disparaît sur mobile où le
          pincement suffit et où le coin bas est déjà occupé. */}
      <div className="w-full md:w-1/2 xl:w-[44%] relative flex-1 min-h-0 [&_.leaflet-control-attribution]:text-[10px]">
        <MapErrorBoundary>
        <MapContainer
          center={center}
          zoom={userCoords ? 11 : 6}
          className="w-full h-full"
          zoomControl={false}
          attributionControl={true}
        >
          <LeafletUnmountGuard />
          <MapSizeSync height={mapHeight} />
          {!isMobile && <ZoomControl position="topright" />}
          <MapCenterController center={center} zoom={userCoords ? 11 : 6} bounds={bounds} />
          <TileLayer
            key={useWorldTiles ? "world" : "ign"}
            url={useWorldTiles ? MAP_TILE_WORLD_URL : MAP_TILE_URL}
            attribution={useWorldTiles ? MAP_TILE_WORLD_ATTRIBUTION : MAP_TILE_ATTRIBUTION}
            maxZoom={useWorldTiles ? MAP_TILE_WORLD_MAX_ZOOM : MAP_TILE_MAX_ZOOM}
          />

          {results
            .filter((item) => showAll || (!item?.is_demo && !item?.isAssigned && !item?.isCompleted && !item?.isPast))
            .map((item) => {
              const coords = getCoords(item);
              if (!coords) return null;
              return (
                <Marker
                  key={item.id}
                  position={[coords.lat, coords.lng]}
                  icon={createPinIcon(getPinKind(item), activePin === item.id)}
                  eventHandlers={{
                    click: () => setActivePin(activePin === item.id ? null : item.id),
                  }}
                />
              );
            })}
        </MapContainer>
        </MapErrorBoundary>

        {/* Sélecteur : toutes les annonces vs annonces actives uniquement */}
        <div className="absolute top-3 left-3 right-3 md:right-auto z-[400] bg-card border-2 border-border rounded-xl shadow-lg p-1 flex text-sm md:text-xs max-w-[calc(100vw-1.5rem)] md:max-w-none">
          <button
            type="button"
            onClick={() => setShowAll(false)}
            aria-pressed={!showAll}
            className={`flex-1 md:flex-none min-h-11 md:min-h-0 px-3 py-2 md:py-1.5 rounded-lg font-semibold transition-colors ${
              !showAll ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted"
            }`}
          >
            Annonces actives
          </button>
          <button
            type="button"
            onClick={() => setShowAll(true)}
            aria-pressed={showAll}
            className={`flex-1 md:flex-none min-h-11 md:min-h-0 px-3 py-2 md:py-1.5 rounded-lg font-semibold transition-colors ${
              showAll ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted"
            }`}
          >
            Toutes les annonces
          </button>
        </div>

        {tab === "sits" && (
          <div role="status" className="absolute top-16 md:top-14 left-3 z-[400] bg-card border border-border rounded-lg shadow-md px-3 py-1.5 text-xs text-foreground">
            {locatedCount} annonce{locatedCount > 1 ? "s" : ""} située{locatedCount > 1 ? "s" : ""} sur {visibleResults.length}
            {unlocatedCount > 0 && ` · ${unlocatedCount} lieu${unlocatedCount > 1 ? "x" : ""} à préciser`}
          </div>
        )}

        {/* Légende */}
        <div className="absolute bottom-20 md:bottom-3 left-3 z-[400] bg-card border border-border rounded-lg shadow-md px-3 py-2 text-sm md:text-xs font-medium text-foreground pointer-events-none space-y-1">
          <div className="flex items-center gap-2">
            <span className="inline-block w-3 h-3 rounded-full" style={{ background: pinColors.active.bg, border: `2px solid ${pinColors.active.ring}` }} />
            Annonce active
          </div>
          {showAll && (
            <>
              <div className="flex items-center gap-2">
                <span className="inline-block w-3 h-3 rounded-full" style={{ background: pinColors.inactive.bg, border: `2px solid ${pinColors.inactive.ring}` }} />
                Attribuée / terminée
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-block w-3 h-3 rounded-full border-dashed" style={{ background: pinColors.demo.bg, border: `2px dashed ${pinColors.demo.ring}` }} />
                Annonce d'exemple
              </div>
            </>
          )}
        </div>

        {activeItem && (() => {
          const coords = getCoords(activeItem);
          if (!coords) return null;
          const photos: string[] = activeItem.property?.photos || [];
          const coverPhoto = (activeItem as any).cover_photo_url || activeItem.property?.cover_photo_url || photos[0] || (activeItem as any).ownerGalleryFirstPhoto || null;
          const petGroups: Record<string, string[]> = {};
          (activeItem.pets || []).forEach((p: any) => {
            if (!petGroups[p.species]) petGroups[p.species] = [];
            petGroups[p.species].push(p.name);
          });
          const isDemo = !!activeItem.is_demo;
          const linkTo = isDemo
            ? null
            : `/sits/${activeItem.id}`;

          return (
            <div
              ref={popoverRef}
              role="dialog"
              aria-label="Aperçu de l'annonce"
              className={`absolute z-[1000] bg-card rounded-xl shadow-lg overflow-hidden w-[min(280px,calc(100vw-1.5rem))] left-3 right-3 mx-auto md:left-1/2 md:right-auto md:mx-0 bottom-24 md:bottom-auto md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 ${isDemo ? "border-2 border-dashed border-amber-400" : "border border-border"}`}
            >
              <button
                type="button"
                onClick={() => setActivePin(null)}
                aria-label="Fermer l'aperçu"
                className="absolute top-2 right-2 z-10 w-8 h-8 rounded-full bg-background/90 backdrop-blur-sm border border-border flex items-center justify-center text-foreground hover:bg-muted shadow-sm"
              >
                <X className="h-4 w-4" />
              </button>
              {isDemo && (
                <div className="bg-amber-400 text-amber-950 text-[11px] font-semibold uppercase tracking-wide px-3 py-1 text-center">
                  Annonce d'exemple
                </div>
              )}
              {coverPhoto && (
                <img src={coverPhoto} alt="Aperçu de l'annonce" loading="lazy" className={`w-full h-[120px] object-cover ${isDemo ? "saturate-[0.85]" : ""}`} />
              )}
              <div className="p-3">
                <h4 className="text-sm font-semibold text-foreground line-clamp-2 mb-1">
                  {activeItem.title || "Sans titre"}
                </h4>
                <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {tab === "sits"
                    ? ((activeItem as any).locationCity || "Lieu à préciser")
                    : (activeItem.owner?.city || "")}
                  {activeItem.distance != null && ` · ${Math.round(activeItem.distance)} km`}
                </p>
                {Object.keys(petGroups).length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 mb-2">
                    {Object.entries(petGroups).map(([species, names]) => {
                      const IconComp = speciesIcon[species] || PawPrint;
                      return (
                        <span key={species} className="flex items-center gap-0.5 text-amber-700 text-xs">
                          <IconComp className="h-3 w-3" /> ×{names.length}
                        </span>
                      );
                    })}
                  </div>
                )}
                {isDemo ? (
                  <p className="text-[11px] text-amber-700 italic text-center py-1">
                    Exemple fictif, non disponible
                  </p>
                ) : linkTo && hasAccess ? (
                  <Link
                    to={linkTo}
                    className="block w-full py-2 text-xs text-center bg-primary text-primary-foreground rounded-lg font-medium"
                  >
                    Voir l'annonce →
                  </Link>
                ) : !isLoggedIn ? (
                  <Link
                    to="/inscription?role=sitter"
                    className="block w-full py-2 text-xs text-center bg-primary text-primary-foreground rounded-lg font-medium"
                  >
                    Créer mon profil pour postuler
                  </Link>
                ) : linkTo ? (
                  <Link
                    to={linkTo}
                    className="block w-full py-2 text-xs text-center bg-primary text-primary-foreground rounded-lg font-medium"
                  >
                    Voir l'annonce →
                  </Link>
                ) : null}
              </div>
              <div className="hidden md:block absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-card border-b border-r border-border rotate-45" />
            </div>
          );
        })()}
      </div>
    </div>
  );
};

export default SearchMapView;
