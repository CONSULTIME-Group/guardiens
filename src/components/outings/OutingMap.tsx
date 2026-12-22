/**
 * Lot SORT15 (22/12/2026) : carte des sorties sur fond Plan IGN, chargée à la
 * demande. Un point exact se montre par un repère, un quartier par un cercle.
 * Avec onPick, un toucher pose le lieu du rendez-vous.
 */
import { useEffect } from "react";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { Circle, MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import MapErrorBoundary from "@/components/shared/MapErrorBoundary";
import { LeafletUnmountGuard } from "@/components/shared/LeafletUnmountGuard";
import { MAP_TILE_ATTRIBUTION, MAP_TILE_MAX_ZOOM, MAP_TILE_URL } from "@/lib/mapTiles";

export interface OutingMapPoint {
  id: string;
  lat: number;
  lng: number;
  exact: boolean;
  /** Numéro repris sur la carte de la liste. */
  number?: number;
  label: string;
}

const AREA_RADIUS_M = 900;

const icon = (n?: number) =>
  new L.DivIcon({
    html: `<div style="display:flex;align-items:center;justify-content:center;background:#2C6D50;color:#fff;width:${n ? 28 : 22}px;height:${n ? 28 : 22}px;border-radius:50%;border:3px solid #fff;box-shadow:0 1px 5px rgba(0,0,0,.4);font:700 13px/1 Outfit,Arial,sans-serif">${n ?? ""}</div>`,
    className: "",
    iconSize: n ? [28, 28] : [22, 22],
    iconAnchor: n ? [14, 14] : [11, 11],
  });

function View({ points, center, zoom }: { points: OutingMapPoint[]; center: [number, number]; zoom: number }) {
  const map = useMap();
  const key = points.map((p) => `${p.lat},${p.lng}`).join("|") || center.join(",");
  useEffect(() => {
    if (points.length > 1) map.fitBounds(L.latLngBounds(points.map((p) => [p.lat, p.lng])), { padding: [36, 36], maxZoom: 14 });
    else if (points.length === 1) map.setView([points[0].lat, points[0].lng], Math.max(map.getZoom(), points[0].exact ? 15 : 13));
    else map.setView(center, zoom);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, map]);
  return null;
}

function PickHandler({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({ click: (e) => onPick(Number(e.latlng.lat.toFixed(6)), Number(e.latlng.lng.toFixed(6))) });
  return null;
}

interface Props {
  points: OutingMapPoint[];
  center?: [number, number];
  label: string;
  height: number | string;
  onPick?: (lat: number, lng: number) => void;
  onSelect?: (id: string) => void;
  /** Aperçu : la page défile sous le doigt, la carte agrandie se déplace. */
  still?: boolean;
}

const FRANCE: [number, number] = [46.6, 2.4];

export default function OutingMap({ points, center, label, height, onPick, onSelect, still = false }: Props) {
  const start = points[0] ? ([points[0].lat, points[0].lng] as [number, number]) : center ?? FRANCE;
  const zoom = points[0] ? (points[0].exact ? 15 : 13) : center ? 13 : 5;
  return (
    <div className="relative isolate overflow-hidden rounded-2xl border border-border" style={{ height }} role="group" aria-label={label} data-testid="outing-map">
      <MapErrorBoundary>
        <MapContainer center={start} zoom={zoom} className={`h-full w-full ${onPick ? "[&.leaflet-container]:cursor-crosshair" : ""}`}
          scrollWheelZoom={false} dragging={!still} touchZoom={!still} doubleClickZoom={!still && !onPick} zoomControl={!still} keyboard={!still}>
          <LeafletUnmountGuard />
          <TileLayer attribution={MAP_TILE_ATTRIBUTION} url={MAP_TILE_URL} maxZoom={MAP_TILE_MAX_ZOOM} />
          <View points={points} center={start} zoom={zoom} />
          {points.map((p) => (
            p.exact || p.number
              ? <Marker key={p.id} position={[p.lat, p.lng]} icon={icon(p.number)} title={p.label} alt={p.label} keyboard={!!onSelect} interactive={!!onSelect}
                  eventHandlers={onSelect ? { click: () => onSelect(p.id) } : undefined} />
              : <Circle key={p.id} center={[p.lat, p.lng]} radius={AREA_RADIUS_M} interactive={false} pathOptions={{ color: "#2C6D50", weight: 2, fillColor: "#2C6D50", fillOpacity: 0.16 }} />
          ))}
          {onPick && <PickHandler onPick={onPick} />}
        </MapContainer>
      </MapErrorBoundary>
    </div>
  );
}
