/**
 * Lot ERRFIX du 21/12/2026 : carte de /annonces/international, sortie de la page.
 * Leaflet lit `window` dès son import : importé par la page, il faisait échouer
 * le rendu serveur de /annonces/international (ReferenceError, React #419 dans le
 * navigateur, page servie vide aux robots). Ce fichier n'est chargé que dans le
 * navigateur, par IntlListingsMapLazy.
 */
import { useEffect } from "react";
import "leaflet/dist/leaflet.css";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import MapErrorBoundary from "@/components/shared/MapErrorBoundary";
import { LeafletUnmountGuard } from "@/components/shared/LeafletUnmountGuard";
import { Link } from "@/lib/router-compat";
import { computeMapViewport } from "@/lib/sitterSearch";
import {
  MAP_TILE_WORLD_URL,
  MAP_TILE_WORLD_ATTRIBUTION,
  MAP_TILE_WORLD_MAX_ZOOM,
} from "@/lib/mapTiles";
import type { IntlMapPoint, IntlPt } from "./IntlListingsMapLazy";

const pinIcon = L.divIcon({
  className: "",
  iconSize: [30, 30],
  iconAnchor: [15, 15],
  html: `<span style="display:block;width:30px;height:30px;border-radius:9999px;background:hsl(var(--primary));border:3px solid hsl(var(--background));box-shadow:0 8px 20px hsl(var(--foreground) / .22);"></span>`,
});

function FitView({
  bounds,
  center,
  zoom,
}: {
  bounds: Array<[number, number]> | null;
  center: [number, number];
  zoom: number;
}) {
  const map = useMap();
  useEffect(() => {
    if (bounds && bounds.length >= 2)
      map.fitBounds(bounds, { padding: [34, 34], maxZoom: 10 });
    else map.setView(center, zoom, { animate: false });
  }, [map, bounds, center, zoom]);
  return null;
}

export default function IntlListingsMap({
  points,
  country,
  center,
}: {
  points: IntlMapPoint[];
  country: string | null;
  center: IntlPt | null;
}) {
  const vp = computeMapViewport({ country, center, points });
  // Clé = recherche courante : la carte est recréée, aucun ancien repère ni cadrage.
  const key = `${country ?? "all"}|${center ? `${center.lat},${center.lng}` : "-"}|${points.map((p) => p.id).join(",")}`;
  return (
    <MapErrorBoundary>
      <MapContainer
        key={key}
        center={vp.center}
        zoom={vp.zoom}
        className="h-full w-full"
        scrollWheelZoom={false}
      >
        <LeafletUnmountGuard />
        <FitView bounds={vp.bounds} center={vp.center} zoom={vp.zoom} />
        <TileLayer
          url={MAP_TILE_WORLD_URL}
          attribution={MAP_TILE_WORLD_ATTRIBUTION}
          maxZoom={MAP_TILE_WORLD_MAX_ZOOM}
        />
        {points.map((p) => (
          <Marker
            key={p.id}
            position={[p.lat, p.lng]}
            icon={pinIcon}
            title={p.title}
          >
            <Popup>
              <div className="space-y-1">
                <p className="font-medium text-foreground">{p.title}</p>
                <p className="text-xs text-muted-foreground">{p.place}</p>
                <Link
                  to={p.href}
                  className="text-xs font-semibold text-primary"
                >
                  Voir l'annonce
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </MapErrorBoundary>
  );
}
