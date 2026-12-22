/** Lot TRF-7 : « Où ça bloque ». Les mêmes personnes, de l'inscription à la première action. */
import { ErrorState, LoadingState } from "@/components/admin/ui";
import { useTrafficBoard } from "@/hooks/useTrafficBoard";
import { fmt, share, some } from "@/lib/admin/trafficBoard";
import type { TrafficPeriod } from "@/lib/admin/trafficPeriod";
import SignupBrakesCard from "./SignupBrakesCard";
import { PANEL } from "./TrafficParts";

const Steps = ({ title, steps }: { title: string; steps: { label: string; n: number; of: number }[] }) => (
  <section className={`${PANEL} px-4 pb-3 pt-5 sm:px-6`} data-testid="traffic-steps">
    <h2 className="font-heading text-xl font-bold text-foreground">{title}</h2>
    <ol className="mt-2">
      {steps.map((st, i) => (
        <li key={st.label} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 py-3 sm:grid-cols-[190px_minmax(0,1fr)_64px]">
          <div>
            <p className="text-[17px] font-semibold leading-snug text-foreground">{st.label}</p>
            {i > 0 && <p className="text-sm text-muted-foreground">{share(st.n, st.of)} %</p>}
          </div>
          <span aria-hidden="true" className="order-3 col-span-2 block h-6 overflow-hidden rounded-lg bg-muted sm:order-none sm:col-span-1 sm:h-8"><span className="block h-full rounded-lg bg-primary" style={{ width: `${share(st.n, st.of)}%` }} /></span>
          <span className="text-right text-2xl font-semibold tabular-nums text-foreground">{fmt(st.n)}</span>
        </li>
      ))}
    </ol>
  </section>
);

export const PeopleTab = ({ period, days, onSeeSits, onSeeForm }: { period: TrafficPeriod; days: number; onSeeSits: () => void; onSeeForm: () => void }) => {
  const board = useTrafficBoard(period);
  if (board.isLoading) return <LoadingState />;
  if (board.isError || !board.data) return <ErrorState onRetry={() => void board.refetch()} />;
  const p = board.data.people;
  return (
    <div className="space-y-8" data-testid="traffic-people">
      <div className="max-w-3xl">
        <h2 className="font-heading text-2xl font-bold leading-tight text-foreground sm:text-3xl" data-testid="people-headline">{some(p.acted, "nouvel inscrit", "nouveaux inscrits")} sur {fmt(p.created)} {p.acted > 1 ? "ont" : "a"} agi</h2>
        <p className="mt-3 text-lg leading-relaxed text-foreground">Une annonce, une candidature, un coup de main ou une sortie. Côté propriétaires : {some(p.owners, "inscrit", "inscrits")}, {fmt(p.published)} avec une annonce publiée.</p>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Steps title="Tous les inscrits" steps={[{ label: "Compte créé", n: p.created, of: p.created }, { label: "Email confirmé", n: p.confirmed, of: p.created }, { label: "Première vraie action", n: p.acted, of: p.created }]} />
        <Steps title="Les propriétaires" steps={[{ label: "Inscrits", n: p.owners, of: p.owners }, { label: "Annonce commencée", n: p.started, of: p.owners }, { label: "Annonce publiée", n: p.published, of: p.owners }]} />
      </div>
      <SignupBrakesCard days={days} board={board.data} onSeeSits={onSeeSits} onSeeForm={onSeeForm} />
    </div>
  );
};

export default PeopleTab;
