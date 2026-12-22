/**
 * P2, Par quoi commence-t-on ? (lot 1, refondu par ARR1 le 22/12/2026).
 * Trois portes : la garde, ouverte d'elle-même, mène à l'annonce express ;
 * le coup de main et la sortie mènent à leur formulaire.
 */
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "@/lib/router-compat";
import Head from "@/components/seo/Head";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { fetchMyProfile } from "@/lib/myProfile";
import { trackEvent } from "@/lib/analytics";
import { PERIOD_LABEL, arrivalCreateUrl, publishViaFromNext, resolveProximity, safeNext, upcomingPeriods } from "@/lib/arrival";
import { formatFirstName } from "@/lib/formatFirstName";
import { initialDoor, type ArrivalDoor } from "@/lib/arrivalDoors";
import { useArrivalNearby } from "@/hooks/useArrivalNearby";
import { ArrivalDoors, type NearbyCount } from "@/components/arrival/ArrivalDoors";
import { ArrivalShell, trackArrival, useArrivalT, useArrivalViewed } from "@/components/arrival/ArrivalUI";

const ArriveeDepart = () => {
  const t = useArrivalT();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get("next"), "/sits/create?source=signup");
  const spaceHref = next.startsWith("/sits/create") ? "/dashboard" : next;
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [sitters, setSitters] = useState<NearbyCount | null>(null);
  const [open, setOpen] = useState<ArrivalDoor | null>(() => initialDoor("owner", []));
  const others = useArrivalNearby(user?.id, open);
  const today = new Date().toISOString().slice(0, 10);
  const periods = upcomingPeriods(today);
  useArrivalViewed("P2", !!user);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      // Recette du 01/11/2026 : P1 vient d'écrire la commune ; la copie en cache
      // (5 min) n'avait pas encore les coordonnées, l'encart de proximité restait vide.
      const { data } = await fetchMyProfile(user.id, { fresh: true });
      const p = (data ?? {}) as { first_name?: string; city?: string; latitude?: number | null; longitude?: number | null };
      if (cancelled) return;
      setName(formatFirstName(p.first_name || user.firstName));
      setCity(p.city || "");
      if (p.latitude != null && p.longitude != null) {
        const res = await resolveProximity(async (r) => {
          const { data: n } = await supabase.rpc("count_eligible_sitters", { p_lat: p.latitude!, p_lng: p.longitude!, p_radius_km: r });
          return typeof n === "number" ? n : 0;
        });
        if (!cancelled) setSitters(res);
      }
    })();
    return () => { cancelled = true; };
  }, [user]);

  const goGarde = (value: string | null) => {
    void trackEvent("arrival_owner_period_selected", { source: "/arrivee/depart", metadata: { periode: value } });
    trackArrival("completed", "P2");
    navigate(arrivalCreateUrl(!value || value === "custom" ? null : (value as any), publishViaFromNext(next)));
  };
  const leave = (to: string) => { trackArrival("completed", "P2"); navigate(to); };

  return (
    <ArrivalShell header={t("arrival.doors.header")} doorStep={{ door: open, flow: "owner" }} doors>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>
      <div className="space-y-2.5">
        <h1 className="text-[28px] font-semibold leading-tight lg:text-[42px]">{name ? t("arrival.doors.title", { name }) : t("arrival.doors.title_noname")}</h1>
        <p className="text-[17px] leading-normal text-foreground/80">{t("arrival.doors.text")}</p>
      </div>
      <ArrivalDoors flow="owner" open={open} onOpen={setOpen} city={city || others.city} nearby={{ ...others.nearby, garde: sitters }}
        periods={[...periods.map((p) => ({ value: p, label: PERIOD_LABEL[p] })), { value: "custom", label: t("arrival.p2.custom") }, { value: "plus_tard", label: t("arrival.p2.later") }]}
        onGarde={goGarde} onLeave={leave} />
      <p className="text-center">
        <Link to={spaceHref} className="arrival-link text-sm">{t("arrival.p2.dashboard")}</Link>
      </p>
    </ArrivalShell>
  );
};

export default ArriveeDepart;
