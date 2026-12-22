/** Lot TRF-7 : « Google et IA ». Les inscrits d'abord, sur 28 jours, puis d'où et vers où ils arrivent. */
import { ErrorState, LoadingState } from "@/components/admin/ui";
import { useTrafficBoard } from "@/hooks/useTrafficBoard";
import { enginesLine, fmt, pagesLine, some, type TrafficArrivals } from "@/lib/admin/trafficBoard";
import { PANEL } from "./TrafficParts";

export interface GoogleFigures { clicks: number; previousClicks: number | null; impressions: number; position: number }

const Card = ({ title, a, text, note, testid }: { title: string; a: TrafficArrivals; text: string; note?: string; testid: string }) => (
  <section className={`${PANEL} px-4 py-5 sm:px-6`} data-testid={testid}>
    <h2 className="font-heading text-xl font-bold text-foreground">{title}</h2>
    <p className="mt-2 text-4xl font-semibold tabular-nums text-foreground">{some(a.signups, "inscrit", "inscrits")}</p>
    <p className="mt-1 text-lg leading-relaxed text-foreground">{text}</p>
    {note && <p className="mt-2 text-[15px] text-foreground">{note}</p>}
    {a.pages.length > 0 && <p className="mt-2 break-words text-[15px] text-muted-foreground">Pages d'arrivée : {pagesLine(a)}.</p>}
  </section>
);

export const ArrivalsCards = ({ google }: { google: GoogleFigures | null }) => {
  const board = useTrafficBoard(28);
  if (board.isLoading) return <LoadingState />;
  if (board.isError || !board.data) return <ErrorState onRetry={() => void board.refetch()} />;
  const { ia, google: g } = board.data.arrivals;
  const gap = google?.previousClicks ? Math.round(((google.clicks - google.previousClicks) / google.previousClicks) * 100) : null;
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card testid="arrivals-ia" title="Les assistants IA" a={ia} text={`en 28 jours, pour ${some(ia.visits, "visite", "visites")}. ${enginesLine(ia)}`} />
      <Card testid="arrivals-google" title="Google et les moteurs" a={g}
        text={`en 28 jours, pour ${some(g.visits, "visite", "visites")}.${google ? ` Google compte ${some(google.clicks, "clic", "clics")}${gap === null ? "" : gap === 0 ? ", comme la période d'avant" : `, ${Math.abs(gap)} % de ${gap > 0 ? "plus" : "moins"} que la période d'avant`}.` : ""}`}
        note={google ? `Affiché ${fmt(google.impressions)} fois, en position ${Math.round(google.position)} en moyenne, soit la page ${Math.max(1, Math.ceil(google.position / 10))}.` : "Search Console est en attente : les clics et les positions s'afficheront à sa prochaine réponse."} />
    </div>
  );
};

export default ArrivalsCards;
