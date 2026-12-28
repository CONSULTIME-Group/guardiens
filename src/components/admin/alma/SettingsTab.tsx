/** Lot ALM1 : les corrections de l'équipe, et l'état du test. Les outils existants suivent, repliés. */
import { Button } from "@/components/ui/button";
import { ErrorState, LoadingState } from "@/components/admin/ui";
import { PANEL, TodoRow } from "@/components/admin/traffic/TrafficParts";
import { useAlmaBoard } from "@/hooks/useAlmaBoard";
import type { AlmaCorrectionRow, AlmaPeriod } from "@/lib/admin/almaBoard";

export const CorrectionsList = ({ period, onEdit }: { period: AlmaPeriod; onEdit: (c?: AlmaCorrectionRow) => void }) => {
  const { data, isLoading, isError, refetch } = useAlmaBoard(period);
  if (isLoading) return <LoadingState />;
  if (isError || !data) return <ErrorState onRetry={() => void refetch()} />;
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-heading text-xl font-bold text-foreground">Vos corrections</h2>
        <Button variant="outline" className="min-h-11 rounded-full" onClick={() => onEdit()}>En ajouter une</Button>
      </div>
      {data.corrections.length === 0 ? <p className={`${PANEL} px-4 py-5 text-base text-foreground sm:px-6`}>Aucune correction pour l'instant.</p> : (
        <ul className={PANEL}>
          {data.corrections.map((c) => (
            <TodoRow key={c.id} testid="alma-correction-row" title={`« ${c.question} »${c.active ? "" : " (arrêtée)"}`} text={c.answer}>
              <Button variant="outline" onClick={() => onEdit(c)}>Modifier</Button>
            </TodoRow>
          ))}
        </ul>
      )}
    </section>
  );
};
