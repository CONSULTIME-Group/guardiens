/**
 * Lot VIL4 (27/12/2026, maquette « Page ville, Lyon » du canevas
 * https://claude.ai/artifact/DLFFuT6H8igm4mZMmF6YsV) : le bouton de la page
 * ville parle à qui part ; ces trois liens ouvrent la porte aux autres (garder,
 * demander un coup de main, proposer une sortie), en un seul toucher.
 * Le serveur rend des phrases sans nombre ; les nombres arrivent après, à la
 * même hauteur, et une lecture en échec laisse la phrase en place.
 */
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { useHydrated } from "@/lib/ssr/sink";
import { useRecentPublishedSits } from "@/hooks/useRecentPublishedSits";
import { haversineDistance } from "@/lib/geocode";
import { trackEvent } from "@/lib/analytics";
import { homeCtaTarget } from "@/components/landing/homeCta";
import { currentDressing, seasonalArt, type SeasonVignette } from "@/lib/seasonDressing";
import { loadCityAnswer, otherWayTexts, type OtherWayKey } from "@/lib/cityAnswer";
import imgBalades from "@/assets/aquarelles/es-vide-promenade-384.webp";
import imgEntraide from "@/assets/aquarelles/univers-entraide-320.webp";
import imgSorties from "@/assets/missions/spot-jeux-480.webp";

const WAYS: readonly { key: OtherWayKey; title: string; season: SeasonVignette; image: string }[] = [
  { key: "garder", title: "Garder une maison", season: "balades", image: imgBalades },
  { key: "aide", title: "Trouver un coup de main", season: "entraide", image: imgEntraide },
  { key: "sortie", title: "Proposer une sortie", season: "sorties", image: imgSorties },
];

interface Props { slug: string; city: string; lat: number | null; lng: number | null; isMember: boolean }

export function otherWayTarget(key: OtherWayKey, city: string, isMember: boolean): string {
  if (key === "garder") return `/annonces?ville=${encodeURIComponent(city)}`;
  return homeCtaTarget(key === "aide" ? "/petites-missions/creer" : "/sorties/proposer", isMember);
}

/** Les trois portes, partagées avec la page département (lot DEP1). */
export function OtherWaysList({ texts, target, onOpen, row = false }: { /** Côte à côte à l'ordinateur (page ville, lot VIL8). */ row?: boolean; texts: Record<OtherWayKey, string>; target: (key: OtherWayKey) => string; onOpen: (key: OtherWayKey) => void }) {
  const hydrated = useHydrated();
  const [dressing] = useState(() => currentDressing());
  return (
    <ul className={`border-b border-border ${row ? "md:grid md:grid-cols-3 md:gap-x-7 md:border-0" : ""}`}>
      {WAYS.map((way) => (
        <li key={way.key} className={`border-t border-border ${row ? "md:border-0" : ""}`}>
          <Link
            to={target(way.key)}
            onClick={() => onOpen(way.key)}
            className="flex min-h-[90px] items-center gap-3.5 px-1.5 py-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring [@media(hover:hover)]:hover:bg-primary/5"
          >
            <img src={hydrated ? seasonalArt(way.season, way.image, dressing) : way.image} alt="" width={58} height={58} loading="lazy" className="h-[58px] w-[58px] flex-none object-contain" />
            <span className="min-w-0 flex-1">
              <span className="block font-heading text-[19px] font-bold leading-snug text-primary">{way.title}</span>
              <span className="block text-base leading-snug text-foreground">{texts[way.key]}</span>
            </span>
            <ChevronRight className="h-5 w-5 flex-none text-primary" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Ways({ slug, city, isMember, texts }: Props & { texts: Record<OtherWayKey, string> }) {
  return (
    <OtherWaysList
      row
      texts={texts}
      target={(key) => otherWayTarget(key, city, isMember)}
      onOpen={(way) => { void trackEvent("city_other_way_clicked", { source: "city_page_v2", metadata: { city: slug, way }, transport: "beacon" }); }}
    />
  );
}

function LiveWays(props: Props) {
  const { slug, city, lat, lng } = props;
  const { data: sits = [] } = useRecentPublishedSits();
  const located = lat !== null && lng !== null;
  const { data: answer = null } = useQuery({
    queryKey: ["city-other-ways", slug],
    enabled: located,
    staleTime: 5 * 60 * 1000,
    queryFn: () => loadCityAnswer(city, Number(lat!.toFixed(2)), Number(lng!.toFixed(2))),
  });
  const km = located ? sits.flatMap((s) => (s.owner?.latitude != null && s.owner.longitude != null ? [haversineDistance(lat, lng, s.owner.latitude, s.owner.longitude)] : [])) : [];
  return <Ways {...props} texts={otherWayTexts(answer, { open: sits.length, nearestKm: km.length ? Math.round(Math.min(...km)) : null })} />;
}

export default function CityOtherWays(props: Props) {
  const hydrated = useHydrated();
  return (
    <div data-testid="city-v2-other-ways">
      <h2 className="mb-3 font-heading text-[26px] font-bold leading-tight text-foreground md:text-[32px]">Vous venez pour autre chose ?</h2>
      {hydrated ? <LiveWays {...props} /> : <Ways {...props} texts={otherWayTexts(null, { open: 0, nearestKm: null })} />}
    </div>
  );
}
