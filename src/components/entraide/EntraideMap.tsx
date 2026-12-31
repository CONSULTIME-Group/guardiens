import { useEffect, useMemo, useState } from "react";
import L from "leaflet";
import { Circle, CircleMarker, MapContainer, Marker, Popup, TileLayer, Tooltip, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import LeafletUnmountGuard, { isMapAlive } from "@/components/shared/LeafletUnmountGuard";
import MapErrorBoundary from "@/components/shared/MapErrorBoundary";
import { MAP_TILE_WORLD_ATTRIBUTION, MAP_TILE_WORLD_URL } from "@/lib/mapTiles";
import { offsetApproximatePoint } from "@/lib/entraideMap";
import { groupSectors, type HelperSector } from "@/lib/entraideHelpers";
import { Link } from "@/lib/router-compat";
import { HelperCard, NeedCard, type EntraideNeed, type PublicHelper } from "./EntraideCards";

/** Onglet actif : il décide qui est un marqueur principal, qui est en fond. */
export type EntraideMapTab = "needs" | "helpers";

interface Point {
  id: string;
  lat: number;
  lng: number;
  label: string;
  kind: "need" | "helper";
  need?: EntraideNeed;
  helper?: PublicHelper;
}

interface Cluster extends Point {
  count: number;
}

const clusterPoints = (points: Point[], zoom: number): Cluster[] => {
  const precision = zoom >= 12 ? 100 : zoom >= 9 ? 25 : 7;
  const grouped = new Map<string, Cluster>();
  for (const point of points) {
    const key = `${Math.round(point.lat * precision)}:${Math.round(point.lng * precision)}:${point.kind}`;
    const current = grouped.get(key);
    if (current) {
      current.lat = (current.lat * current.count + point.lat) / (current.count + 1);
      current.lng = (current.lng * current.count + point.lng) / (current.count + 1);
      current.count += 1;
    } else {
      grouped.set(key, { ...point, count: 1 });
    }
  }
  return [...grouped.values()];
};

/** La métropole : vue de départ sans compte, au lieu du monde entier. */
const FRANCE: [[number, number], [number, number]] = [[42.3, -4.8], [51.1, 8.2]];

const FitPoints = ({ points, focus, focusZoom, france }: { points: Point[]; focus: [number, number] | null; focusZoom: number; france: boolean }) => {
  const map = useMap();
  useEffect(() => {
    // Lot F2 : jamais de recadrage sur une carte détruite.
    if (!isMapAlive(map)) return;
    if (focus) {
      map.setView(focus, focusZoom);
      return;
    }
    if (france) {
      map.fitBounds(FRANCE);
      return;
    }
    if (points.length === 1) map.setView([points[0].lat, points[0].lng], 11);
    if (points.length > 1) map.fitBounds(points.map((point) => [point.lat, point.lng]), { padding: [28, 28], maxZoom: 11 });
  }, [focus, focusZoom, france, map, points]);
  return null;
};

const NEED_PIN = L.divIcon({
  className: "",
  iconSize: [28, 28],
  iconAnchor: [-2, 32],
  html: '<span style="display:block;width:18px;height:18px;margin:5px;border-radius:50%;border:2px solid hsl(var(--background));background:hsl(var(--secondary))"></span>',
});

/** Besoins : pastilles terracotta regroupées, cliquables. */
const NeedCircles = ({ points, pins = false }: { points: Point[]; /** Sans compte : un point fixe à l'écran, posé à côté des nombres. */ pins?: boolean }) => {
  const map = useMap();
  const [zoom, setZoom] = useState(map.getZoom());
  useMapEvents({ zoomend: () => { if (isMapAlive(map)) setZoom(map.getZoom()); } });
  const clusters = useMemo(() => clusterPoints(points, zoom), [points, zoom]);
  if (pins) {
    return (
      <>
        {clusters.map((cluster) => {
          const label = cluster.count > 1 ? `${cluster.count} besoins dans ce secteur` : `Besoin : ${cluster.label}`;
          return (
            <Marker key={`need-${cluster.id}`} position={[cluster.lat, cluster.lng]} title={label} alt={label} zIndexOffset={1000} icon={NEED_PIN}>
              <Popup minWidth={280}>
                {cluster.count === 1 && cluster.need ? <NeedCard need={cluster.need} distance={null} showDistance={false} compact /> : <p className="!m-0 text-base text-foreground">{label}</p>}
              </Popup>
            </Marker>
          );
        })}
      </>
    );
  }
  return (
    <>
      {clusters.map((cluster) => (
        <Circle
          key={`need-${cluster.id}`}
          center={[cluster.lat, cluster.lng]}
          radius={cluster.count > 1 ? 520 + cluster.count * 35 : 360}
          pathOptions={{
            color: "hsl(var(--secondary))",
            fillColor: "hsl(var(--secondary))",
            fillOpacity: 0.24,
            weight: 2,
          }}
        >
          <Tooltip>{cluster.count > 1 ? `${cluster.count} besoins dans ce secteur` : cluster.label}</Tooltip>
          {cluster.count === 1 && cluster.need && (
            <Popup minWidth={280}>
              <NeedCard need={cluster.need} distance={null} showDistance={false} compact />
            </Popup>
          )}
        </Circle>
      ))}
    </>
  );
};

/** Personnes disponibles : petits points verts, cliquables. */
const HelperDots = ({ points }: { points: Point[] }) => (
  <>
    {points.map((point) => (
      <CircleMarker
        key={`helper-${point.id}`}
        center={[point.lat, point.lng]}
        radius={5}
        pathOptions={{ color: "hsl(var(--primary))", fillColor: "hsl(var(--primary))", fillOpacity: 0.75, weight: 1 }}
      >
        <Tooltip>{point.label}</Tooltip>
        {point.helper && (
          <Popup minWidth={280}>
            <HelperCard helper={point.helper} distance={null} showDistance={false} compact />
          </Popup>
        )}
      </CircleMarker>
    ))}
  </>
);

/** Lot DATA4 : sans compte, un nombre par secteur, sans prénom ni fiche. */
const SectorCounts = ({ sectors }: { sectors: HelperSector[] }) => {
  const map = useMap();
  const [zoom, setZoom] = useState(map.getZoom());
  useMapEvents({ zoomend: () => { if (isMapAlive(map)) setZoom(map.getZoom()); } });
  const groups = useMemo(() => groupSectors(sectors, zoom), [sectors, zoom]);
  return (
    <>
      {groups.map(({ lat, lng, count }) => {
        const size = count >= 40 ? 42 : count >= 10 ? 34 : count >= 3 ? 28 : 24;
        const label = count === 1 ? "1 personne prête à aider dans ce secteur" : `${count} personnes prêtes à aider dans ce secteur`;
        return (
          <Marker
            key={`${lat}:${lng}:${count}`}
            position={[lat, lng]}
            title={label}
            alt={label}
            icon={L.divIcon({
              className: "",
              iconSize: [size, size],
              html: `<span style="display:flex;width:${size}px;height:${size}px;align-items:center;justify-content:center;border-radius:50%;border:2px solid hsl(var(--background));background:hsl(var(--primary));color:hsl(var(--primary-foreground));font-weight:600;font-size:${count >= 40 ? 16 : 14}px">${count}</span>`,
            })}
          >
            <Popup>
              <p className="!m-0 text-base font-semibold text-foreground">{label}</p>
              <Link to="/inscription?redirect=%2Fpetites-missions" className="inline-flex min-h-11 items-center text-base font-semibold !text-primary underline underline-offset-4">Créer mon compte pour les voir</Link>
            </Popup>
          </Marker>
        );
      })}
    </>
  );
};

/** Légende fixe : mêmes couleurs quelle que soit la vue. */
const MapLegend = () => (
  <ul className="flex flex-wrap items-center gap-4 border-t border-border bg-card px-3 py-2 text-xs text-muted-foreground">
    <li className="flex items-center gap-2">
      <span aria-hidden="true" className="h-3 w-3 rounded-full bg-secondary" />
      Besoins
    </li>
    <li className="flex items-center gap-2">
      <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-primary" />
      Personnes disponibles
    </li>
  </ul>
);

const EntraideMap = ({ needs, helpers, sectors, focus }: {
  needs: EntraideNeed[];
  helpers: PublicHelper[];
  /** Sans compte : des nombres par secteur à la place des personnes. */
  sectors?: HelperSector[];
  focus: [number, number] | null;
  tab?: EntraideMapTab;
}) => {
  const all = useMemo<{ needPoints: Point[]; helperPoints: Point[] }>(() => {
    const needPoints = needs.flatMap((need) => need.latitude === null || need.longitude === null ? [] : [{
      id: need.id,
      ...offsetApproximatePoint(need.id, need.latitude, need.longitude),
      label: need.title,
      kind: "need" as const,
      need,
    }]);
    const helperPoints = sectors ? [] : helpers.flatMap((helper) => helper.latitude_approx === null || helper.longitude_approx === null ? [] : [{
      id: helper.id,
      ...offsetApproximatePoint(helper.id, helper.latitude_approx, helper.longitude_approx),
      label: helper.first_name,
      kind: "helper" as const,
      helper,
    }]);
    return { needPoints, helperPoints };
  }, [helpers, needs, sectors]);

  const points = useMemo<Point[]>(() => [...all.needPoints, ...all.helperPoints], [all]);

  // Un secteur couvre environ 50 km : la carte s'ouvre plus large que pour un membre.
  const focusZoom = sectors ? 9 : 12;

  if (points.length === 0 && !sectors?.length && !focus) {
    return <div className="flex h-[360px] items-center justify-center bg-muted text-sm text-muted-foreground">La carte se remplit avec les coups de main du coin.</div>;
  }

  // Lot F2 : si la carte échoue, la page s'affiche sans elle.
  return (
    <MapErrorBoundary>
    <div className="overflow-hidden rounded-lg border border-border" aria-label="Carte des besoins et des personnes disponibles">
      <div className="h-[360px] sm:h-[520px]">
        <MapContainer center={focus || [46.6, 2.4]} zoom={focus ? focusZoom : 6} className="h-full w-full" scrollWheelZoom>
          <LeafletUnmountGuard />
          <TileLayer url={MAP_TILE_WORLD_URL} attribution={MAP_TILE_WORLD_ATTRIBUTION} />
          <FitPoints points={points} focus={focus} focusZoom={focusZoom} france={sectors !== undefined} />
          <HelperDots points={all.helperPoints} />
          {sectors && <SectorCounts sectors={sectors} />}
          <NeedCircles points={all.needPoints} pins={sectors !== undefined} />
        </MapContainer>
      </div>
      <MapLegend />
    </div>
    </MapErrorBoundary>
  );
};


export default EntraideMap;
