import { useEffect, useState, useRef } from "react";
import MapErrorBoundary from "@/components/shared/MapErrorBoundary";
import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";
import L from "leaflet";
import { LeafletUnmountGuard } from "@/components/shared/LeafletUnmountGuard";
import { Link } from "@/lib/router-compat";
import { Star, MapPin, X } from "lucide-react";
import { storageImageUrl } from "@/lib/storageImage";
import {
  MAP_TILE_URL, MAP_TILE_ATTRIBUTION, MAP_TILE_MAX_ZOOM,
  MAP_TILE_WORLD_URL, MAP_TILE_WORLD_ATTRIBUTION, MAP_TILE_WORLD_MAX_ZOOM,
} from "@/lib/mapTiles";
import type { MapViewport } from "@/lib/sitterSearch";
import "leaflet/dist/leaflet.css";

interface SitterPin {
  id: string;
  user_id: string;
  firstName: string;
  city: string | null;
  avatar?: string | null;
  avgRating: number | null;
  dist: number | null;
  coords: { lat: number; lng: number };
}

interface Props {
  sitters: SitterPin[];
  /** Cadrage et fond calculés par computeMapViewport (src/lib/sitterSearch). */
  viewport: MapViewport;
  onContact: (sitterId: string) => void;
  contactingId: string | null;
  /** Lot RCH17 : espace gardien, le bouton ouvre la fiche. */
  opensProfile?: boolean;
}

const createPinIcon = (active: boolean, avatar?: string | null) => {
  const scale = active ? 1.15 : 1;
  const inner = avatar
    ? `<img src="${storageImageUrl(avatar, { width: 60, height: 60 })}" alt="" style="width:30px;height:30px;border-radius:50%;object-fit:cover;object-position:top"/>`
    : `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>`;
  return L.divIcon({
    className: "",
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    html: `<div style="width:40px;height:40px;border-radius:50%;background:hsl(var(--primary));border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.25);display:flex;align-items:center;justify-content:center;cursor:pointer;transform:scale(${scale});transition:transform 0.15s;overflow:hidden">${inner}</div>`,
  });
};

const Centerer = ({ viewport }: { viewport: MapViewport }) => {
  const map = useMap();
  const key = JSON.stringify(viewport);
  useEffect(() => {
    if (viewport.bounds && viewport.bounds.length >= 2) {
      map.fitBounds(viewport.bounds as L.LatLngBoundsExpression, { padding: [40, 40], maxZoom: 12, animate: true });
    } else {
      map.setView(viewport.center, viewport.zoom, { animate: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, map]);
  return null;
};

const SearchOwnerMapView = ({ sitters, viewport, onContact, contactingId, opensProfile = false }: Props) => {
  const [activeId, setActiveId] = useState<string | null>(null);
  const popRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (popRef.current && !popRef.current.contains(e.target as Node)) setActiveId(null);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const active = sitters.find((s) => s.id === activeId);

  return (
    <div className="w-full h-full relative">
      <MapErrorBoundary>
      <MapContainer
        center={viewport.center}
        zoom={viewport.zoom}
        className="w-full h-full"
        zoomControl
        attributionControl={true}
      >
        <LeafletUnmountGuard />
        <Centerer viewport={viewport} />
        {/* Plan IGN en France métropolitaine, fond mondial ailleurs (outre-mer,
            étranger, tous pays) : un fond vide ne doit jamais faire croire qu'un
            point est faux. La clé force le remplacement de la couche. */}
        {viewport.tiles === "ign" ? (
          <TileLayer key="ign" url={MAP_TILE_URL} attribution={MAP_TILE_ATTRIBUTION} maxZoom={MAP_TILE_MAX_ZOOM} />
        ) : (
          <TileLayer key="world" url={MAP_TILE_WORLD_URL} attribution={MAP_TILE_WORLD_ATTRIBUTION} maxZoom={MAP_TILE_WORLD_MAX_ZOOM} />
        )}
        {sitters.map((s) => (
          <Marker
            key={s.id}
            position={[s.coords.lat, s.coords.lng]}
            icon={createPinIcon(activeId === s.id, s.avatar)}
            eventHandlers={{ click: () => setActiveId(activeId === s.id ? null : s.id) }}
          />
        ))}
      </MapContainer>
      </MapErrorBoundary>

      {active && (
        <div
          ref={popRef}
          role="dialog"
          aria-label="Aperçu du gardien"
          className="absolute z-[1000] bg-card rounded-xl shadow-lg overflow-hidden border border-border w-[min(280px,calc(100vw-1.5rem))] left-3 right-3 mx-auto md:left-1/2 md:right-auto md:mx-0 bottom-24 md:bottom-auto md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2"
        >
          <button
            type="button"
            onClick={() => setActiveId(null)}
            aria-label="Fermer l'aperçu"
            className="absolute top-2 right-2 z-10 w-8 h-8 rounded-full bg-background/90 backdrop-blur-sm border border-border flex items-center justify-center text-foreground hover:bg-muted shadow-sm"
          >
            <X className="h-4 w-4" />
          </button>
          <Link to={`/gardiens/${active.user_id}`} className="block">
            {active.avatar ? (
              <img src={storageImageUrl(active.avatar, { width: 560, height: 240 })} alt={active.firstName} className="w-full h-[120px] object-cover" />
            ) : (
              <div className="w-full h-[120px] bg-primary/10 flex items-center justify-center">
                <span className="text-3xl text-primary font-heading font-bold">{active.firstName.charAt(0)}</span>
              </div>
            )}
          </Link>
          <div className="p-3">
            <p className="text-sm font-semibold truncate">{active.firstName}</p>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
              <MapPin className="h-3 w-3" aria-hidden="true" />
              {active.city || ""}
              {active.dist != null && ` · ${active.dist} km`}
            </p>
            {active.avgRating != null && (
              <p className="text-xs text-muted-foreground flex items-center gap-0.5 mt-0.5">
                <Star className="h-3 w-3 text-yellow-500 fill-yellow-500" aria-hidden="true" />
                {active.avgRating.toFixed(1)}
              </p>
            )}
            <button
              onClick={() => onContact(active.user_id)}
              disabled={contactingId === active.user_id}
              className="w-full mt-2 bg-primary text-primary-foreground text-xs font-medium rounded-lg py-1.5 hover:opacity-90 transition-opacity disabled:opacity-60"
            >
              {contactingId === active.user_id ? "..." : opensProfile ? "Voir le profil" : `Contacter ${active.firstName}`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchOwnerMapView;
