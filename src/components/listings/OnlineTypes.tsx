/** Lot MEN1 : trois entrées de la page Annonces. Chaque type garde sa liste et ses filtres ; la ville choisie suit. */
import { Link } from "@/lib/router-compat";
import { useOnlineNow } from "@/lib/onlineNow";
import { visibleToPublic } from "../../../supabase/functions/_shared/missionSensitivity.js";
import { trackEvent } from "@/lib/analytics";

const ENTRY = "inline-flex min-h-11 items-center rounded-full border px-2.5 text-[15px] font-medium no-underline sm:px-4 sm:text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const withCount = (label: string, n: number | undefined) => (n ? `${label}, ${n}` : label);

export default function OnlineTypes({ sits, city, member }: { sits: number; city: string | null; member: boolean }) {
  const { data } = useOnlineNow();
  const needs = data?.needs.filter((n) => visibleToPublic(n, member)).length;
  const others = [
    { key: "needs", label: withCount("Coups de main", needs), to: `/petites-missions${city ? `?ville=${encodeURIComponent(city)}` : ""}` },
    // Lot REC1 : une entrée d'annonces mène à des annonces. Sans sortie à venir, elle attend.
    ...(data?.outings.length ? [{ key: "outings", label: withCount("Sorties", data.outings.length), to: "/sorties" }] : []),
  ];
  return (
    <nav aria-label="Type d'annonces" className="mt-4 flex flex-wrap gap-1.5 sm:gap-2" data-testid="online-types">
      <Link to="/annonces" aria-current="page" className={`${ENTRY} border-transparent bg-primary/15 font-semibold text-primary`}>{withCount("Gardes", sits)}</Link>
      {others.map((o) => (
        <Link key={o.key} to={o.to} className={`${ENTRY} border-input bg-card text-foreground hover:bg-primary/10`} onClick={() => void trackEvent("listing_type_clicked", { source: "annonces", metadata: { type: o.key, city: !!city }, transport: "beacon" })}>{o.label}</Link>
      ))}
    </nav>
  );
}
