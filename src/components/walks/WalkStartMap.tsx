/**
 * Lot CLE5b1 : point de départ d'une balade sur fond Plan IGN. Chargée à la
 * demande (lazyWithRetry). En mode choix (onPick), un toucher sur la carte
 * pose ou déplace le départ.
 */
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { MapContainer, Marker, TileLayer, useMapEvents } from "react-leaflet";
import MapErrorBoundary from "@/components/shared/MapErrorBoundary";
import { LeafletUnmountGuard } from "@/components/shared/LeafletUnmountGuard";
import { MAP_TILE_ATTRIBUTION, MAP_TILE_MAX_ZOOM, MAP_TILE_URL } from "@/lib/mapTiles";

const startIcon = new L.DivIcon({
  html: '<div style="background:#8A5D3B;width:18px;height:18px;border-radius:50%;border:3px solid white;box-shadow:0 1px 4px rgba(0,0,0,0.35)"></div>',
  className: "",
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

function PickHandler({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onPick(Number(e.latlng.lat.toFixed(6)), Number(e.latlng.lng.toFixed(6)));
    },
  });
  return null;
}

interface Props {
  center: [number, number];
  point: [number, number] | null;
  onPick?: (lat: number, lng: number) => void;
  height?: number;
  label?: string;
}

export default function WalkStartMap({ center, point, onPick, height = 180, label }: Props) {
  return (
    <div
      className="overflow-hidden rounded-xl border border-border"
      style={{ height }}
      role="img"
      aria-label={label ?? "Point de départ de la balade sur fond Plan IGN"}
      data-testid="walk-start-map"
    >
      <MapErrorBoundary>
        <MapContainer
          center={point ?? center}
          zoom={point ? 15 : 14}
          className="h-full w-full"
          scrollWheelZoom={false}
        >
          <LeafletUnmountGuard />
          <TileLayer attribution={MAP_TILE_ATTRIBUTION} url={MAP_TILE_URL} maxZoom={MAP_TILE_MAX_ZOOM} />
          {point && <Marker position={point} icon={startIcon} />}
          {onPick && <PickHandler onPick={onPick} />}
        </MapContainer>
      </MapErrorBoundary>
    </div>
  );
}
