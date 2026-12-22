/**
 * Lot SORT15 : place réservée de la carte des sorties. Leaflet lit `window` à
 * son import : la carte se charge après l'hydratation, le serveur rend le cadre.
 */
import { Suspense, useEffect, useState, type ComponentProps } from "react";
import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";

const OutingMap = lazy(() => import("@/components/outings/OutingMap"), "OutingMap");

const OutingMapSlot = (props: ComponentProps<typeof OutingMap>) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const frame = <div className="rounded-2xl bg-muted" style={{ height: props.height }} data-testid="outing-map-frame" />;
  if (!mounted) return frame;
  return <Suspense fallback={frame}><OutingMap {...props} /></Suspense>;
};

export default OutingMapSlot;
