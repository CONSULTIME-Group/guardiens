/**
 * Lot MEN1 : « Aussi près de chez vous ». Les gardes gardent leur moteur ; coups de main et sorties se
 * découvrent à côté, à 30 km ou moins de la ville choisie ou du profil. Rien à montrer : rien ne s'affiche.
 */
import { useQuery } from "@tanstack/react-query";
import { Link } from "@/lib/router-compat";
import { geocodeCity } from "@/lib/geocode";
import { capitalizeFirstName } from "@/lib/displayName";
import { nearbyItems, useOnlineNow } from "@/lib/onlineNow";
import { entraideMissionPath } from "@/lib/activeEntraideMission";
import { missionSpotKey } from "@/lib/missionSpot";
import { MISSION_SPOT_SMALL } from "@/components/entraide/missionSpotImages";
import { Scene } from "@/components/perrons/PerronUI";
import { familyOf, nearTown } from "@/lib/perrons";
import { outingDateLabel, outingPath } from "@/lib/outings";
import { distanceLabel } from "@/lib/outingPlace";
import { trackEvent } from "@/lib/analytics";

interface Props { city: string | null; home: { lat: number; lng: number } | null; member: boolean; /** En tête de liste : deux lignes au plus, les gardes restent en vue. */ first?: boolean }

export default function AlsoNearby({ city, home, member, first = false }: Props) {
  const { data: now } = useOnlineNow();
  const { data: chosen } = useQuery({
    queryKey: ["also-nearby-city", city],
    enabled: !!city && city.trim().length >= 2,
    staleTime: Infinity,
    queryFn: async () => { const r = await geocodeCity(city!, "FR"); return r ? { lat: r.lat, lng: r.lng } : null; },
  });
  const items = nearbyItems(now, city ? chosen ?? null : home, member, first ? 2 : 4);
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="aussi-pres" className={`w-full text-left ${first ? "pb-6 pt-1" : "py-6 md:py-8"}`} data-testid="also-nearby">
      <h2 id="aussi-pres" className="font-heading text-2xl font-semibold leading-tight text-foreground sm:text-[28px]">Aussi {city ? nearTown(capitalizeFirstName(city) || city) : "près de chez vous"}</h2>
      <ul className="mt-4 grid list-none gap-x-10 gap-y-5 p-0 md:grid-cols-2">
        {items.map((i) => {
          const need = i.kind === "need" ? i.need : null;
          const outing = i.kind === "outing" ? i.outing : null;
          const place = capitalizeFirstName(need ? need.city : outing!.city);
          const facts = [need ? "Coup de main" : outingDateLabel(outing!.starts_at), place, distanceLabel(i.km, false)].filter(Boolean).join(", ");
          return (
            <li key={need?.id ?? outing!.id}>
              <Link to={need ? entraideMissionPath(need) : outingPath(outing!.slug)} className="group flex min-h-[84px] items-center gap-4 text-foreground no-underline"
                onClick={() => void trackEvent("also_nearby_clicked", { source: "annonces", metadata: { kind: i.kind, km: Math.round(i.km) }, transport: "beacon" })}>
                {need
                  ? <img src={MISSION_SPOT_SMALL[missionSpotKey(need.category, need.title)]} alt="" width={84} height={84} loading="lazy" className="h-[84px] w-[84px] shrink-0 object-contain" />
                  : <Scene family={familyOf(outing!.activity).key} size={84} />}
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="line-clamp-2 font-heading text-xl font-semibold leading-tight group-hover:underline">{need ? need.title : outing!.title}</span>
                  <span className="text-base text-muted-foreground">{facts}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
