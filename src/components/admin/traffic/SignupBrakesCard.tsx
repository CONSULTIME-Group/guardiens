/**
 * Lot TRF-5, repris par TRF-7 (22/12/2026) : ce qui arrête les gens, chaque
 * ligne avec son geste. Les comptes viennent d'admin_traffic_board (personnes),
 * les envois arrêtés du formulaire de get_signup_funnel_metrics.
 */
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { reportAdminReadError, UNAVAILABLE_LABEL } from "@/lib/admin/readError";
import { buildBrakes, type BrakeInput } from "@/lib/admin/signupBrakes";
import { fmt, some, type TrafficBoard } from "@/lib/admin/trafficBoard";
import { PANEL, TodoRow } from "./TrafficParts";

export function SignupBrakesCard({ days, board, onSeeSits, onSeeForm }: { days: number; board: TrafficBoard; onSeeSits: () => void; onSeeForm: () => void }) {
  const form = useQuery({
    queryKey: ["admin-signup-brakes", days],
    staleTime: 5 * 60_000,
    queryFn: async (): Promise<BrakeInput> => {
      const { data, error } = await (supabase.rpc as any)("get_signup_funnel_metrics", { p_period_days: days });
      if (error) { reportAdminReadError("Freins de l'inscription", error); throw error; }
      const m = (data ?? {}) as { blocked_reasons?: { reason: string; volume: number }[]; failed_by_code?: { code: string; volume: number }[] };
      return { blocked: m.blocked_reasons ?? [], failed: m.failed_by_code ?? [] };
    },
  });
  const [first, ...others] = form.data ? buildBrakes(form.data) : [];
  const toStart = Math.max(0, board.people.owners - board.people.started);

  return (
    <section className="space-y-3" data-testid="signup-brakes">
      <h2 className="font-heading text-xl font-bold text-foreground">Ce qui arrête les gens</h2>
      <ul className={PANEL}>
        {toStart > 0 && (
          <TodoRow title={`${some(toStart, "propriétaire inscrit a", "propriétaires inscrits ont")} encore leur annonce à commencer`.replace(" a encore leur", " a encore son")}
            text="Ceux venus ces 14 derniers jours vous attendent dans Utilisateurs, avec un message prêt.">
            <Button asChild><Link to="/admin/users">Les voir et leur écrire</Link></Button>
          </TodoRow>
        )}
        {board.leftSits > 0 && (
          <TodoRow title={`${some(board.leftSits, "membre a", "membres ont")} quitté la création d'annonce avant de publier`} text="Anciens et nouveaux inscrits. Le dernier champ touché est relevé.">
            <Button variant="outline" onClick={onSeeSits}>Voir où ils partent</Button>
          </TodoRow>
        )}
        {form.isError ? <TodoRow title={`Formulaire d'inscription : ${UNAVAILABLE_LABEL.toLowerCase()}`} /> : first && (
          <TodoRow title={`Formulaire d'inscription, ${some(first.volume, "envoi arrêté", "envois arrêtés")}\u00a0: ${first.title.charAt(0).toLowerCase()}${first.title.slice(1)}`}
            text={others.length > 0 ? `Puis : ${others.slice(0, 3).map((o) => `${o.title.charAt(0).toLowerCase()}${o.title.slice(1)} (${fmt(o.volume)})`).join(", ")}.` : first.detail}>
            <Button variant="outline" onClick={onSeeForm}>Voir le détail</Button>
          </TodoRow>
        )}
        {toStart === 0 && board.leftSits === 0 && !form.isLoading && !form.isError && !first && <TodoRow title="Aucun frein relevé sur la période." />}
      </ul>
    </section>
  );
}

export default SignupBrakesCard;
