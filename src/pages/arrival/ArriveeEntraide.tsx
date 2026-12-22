/**
 * E1, Par quoi commence-t-on ? (lot 2, refondu par ARR1 le 22/12/2026), pour
 * une personne venue pour un coup de main ou une sortie. Mêmes trois portes
 * que le propriétaire ; l'envie cochée à l'inscription s'ouvre d'elle-même.
 * La garde passe d'abord par le logement (/arrivee/vous).
 */
import { useEffect, useState } from "react";
import { Link, useNavigate } from "@/lib/router-compat";
import Head from "@/components/seo/Head";
import { useAuth } from "@/contexts/AuthContext";
import { arrivalUrl } from "@/lib/arrival";
import { formatFirstName } from "@/lib/formatFirstName";
import { initialDoor, type ArrivalDoor } from "@/lib/arrivalDoors";
import { useArrivalNearby } from "@/hooks/useArrivalNearby";
import { ArrivalDoors, useArrivalWishes } from "@/components/arrival/ArrivalDoors";
import { ArrivalShell, trackArrival, useArrivalT, useArrivalViewed } from "@/components/arrival/ArrivalUI";
const universEnsemble = new URL("../../assets/aquarelles/univers-ensemble-320.webp", import.meta.url).href;
const universEntraide = new URL("../../assets/aquarelles/univers-entraide-320.webp", import.meta.url).href;

const ArriveeEntraide = () => {
  const t = useArrivalT();
  const { user } = useAuth();
  const navigate = useNavigate();
  const wishes = useArrivalWishes();
  const [open, setOpen] = useState<ArrivalDoor | null>(null);
  useEffect(() => { if (wishes) setOpen((o) => o ?? initialDoor("entraide", wishes)); }, [wishes]);
  const { city, nearby } = useArrivalNearby(user?.id, open);
  useArrivalViewed("E1", !!user);

  if (!user || !wishes) return null;
  const name = formatFirstName(user.firstName);
  const leave = (to: string) => { trackArrival("completed", "E1"); navigate(to); };

  return (
    <ArrivalShell header={t("arrival.doors.header")} doorStep={{ door: open, flow: "entraide" }} doors>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>
      <div className="space-y-2.5">
        <h1 className="text-[28px] font-semibold leading-tight lg:text-[42px]">{name ? t("arrival.doors.title", { name }) : t("arrival.doors.title_noname")}</h1>
        <p className="text-[17px] leading-normal text-foreground/80">{t("arrival.doors.text")}</p>
      </div>
      <ArrivalDoors flow="entraide" open={open} onOpen={setOpen} city={city} nearby={nearby}
        onGarde={() => leave("/arrivee/vous")} onLeave={leave} />
      <div className="space-y-3 lg:grid lg:grid-cols-2 lg:gap-4 lg:space-y-0">
        <Link to={arrivalUrl("/arrivee/savoir-faire", { flow: "entraide", next: "/arrivee/entraide" })} className="arrival-card flex items-center gap-[14px] p-[14px]">
          <img src={universEntraide} alt="" aria-hidden="true" width={56} height={48} className="h-12 w-14 shrink-0 object-contain" />
          <span className="min-w-0">
            <span className="block font-semibold">{t("arrival.e1.offer_title")}</span>
            <span className="block text-sm text-muted-foreground">{t("arrival.e1.offer_text")}</span>
          </span>
        </Link>
        <Link to="/projets" className="arrival-card flex items-center gap-[14px] p-[14px]">
          <img src={universEnsemble} alt="" aria-hidden="true" width={56} height={48} className="h-12 w-14 shrink-0 object-contain" />
          <span className="min-w-0">
            <span className="block font-semibold">{t("arrival.e1.projects_title")}</span>
            <span className="block text-sm text-muted-foreground">{t("arrival.e1.projects_text")}</span>
          </span>
        </Link>
      </div>
      <p className="text-center"><Link to="/dashboard" className="arrival-link text-sm">{t("arrival.e1.dashboard")}</Link></p>
    </ArrivalShell>
  );
};

export default ArriveeEntraide;
