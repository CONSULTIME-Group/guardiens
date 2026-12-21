/**
 * Lot ERRFIX du 21/12/2026 : enveloppe de la carte de /annonces/international.
 * Le serveur et l'hydratation rendent le cadre vide (même taille), la carte
 * (Leaflet) n'est importée qu'une fois la page hydratée. Aucun import de
 * leaflet ou react-leaflet ici : ce fichier est rendu par le serveur.
 */
import { Suspense } from "react";
import { lazyWithRetry } from "@/lib/lazyWithRetry";
import { useHydrated } from "@/lib/ssr/sink";

export type IntlPt = { lat: number; lng: number };
export type IntlMapPoint = IntlPt & {
  id: string;
  title: string;
  place: string;
  href: string;
};

const IntlListingsMap = lazyWithRetry(
  () => import("./IntlListingsMap"),
  "IntlListingsMap",
);

export default function IntlListingsMapLazy(props: {
  points: IntlMapPoint[];
  country: string | null;
  center: IntlPt | null;
}) {
  const hydrated = useHydrated();
  const waiting = (
    <div
      className="h-full w-full bg-muted animate-pulse"
      aria-label="Carte en cours de chargement"
    />
  );
  return (
    <div
      className="rounded-2xl overflow-hidden border border-border bg-card shadow-sm h-[320px] md:h-[420px]"
      data-testid="intl-map-frame"
    >
      {hydrated ? (
        <Suspense fallback={waiting}>
          <IntlListingsMap {...props} />
        </Suspense>
      ) : (
        waiting
      )}
    </div>
  );
}
