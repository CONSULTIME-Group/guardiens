/**
 * CronHealthCard : santé des crons edge, sourcée à 100 % de cron_run_log
 * via admin_cron_health (l'âge de la dernière exécution et le ratio
 * d'échecs 7 j proviennent de la même table de logs).
 *
 * Trois états calculés côté RPC :
 *  - ok : dernier passage réussi ou partiel, dans la fenêtre attendue
 *  - degraded : dernier passage en échec, deux échecs en 24 h, ou passage
 *    manqué pendant que des appels sont refusés (lot CRON3)
 *  - désactivé : toutes ses planifications cron.job inactives, hors liste (lot CRON1)
 *  - critical : aucune exécution dans la fenêtre attendue (2x la périodicité
 *    déclarée du cron, convention historique du contrôle de fraîcheur)
 *
 * Affichage : une ligne de résumé, puis uniquement les crons dégradés ou
 * critiques. Les crons sains sont repliés derrière un accordéon fermé.
 *
 * Respecte le feature flag admin_signals_active.
 */
import { adminLabel, displayText } from "@/lib/admin/labels";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useFeatureFlag } from "@/hooks/useFeatureFlag";
import { cn } from "@/lib/utils";

type CronState = "ok" | "degraded" | "critical";

interface CronHealth {
  edge_name: string;
  label: string;
  expected_interval_min: number;
  last_started_at: string | null;
  last_finished_at: string | null;
  last_status: "success" | "failed" | "partial" | null;
  last_error: string | null;
  age_minutes: number | null;
  runs_7d: number;
  failed_7d: number;
  partial_7d?: number;
  /** Lot CRON3 : appels sans clé valable, repoussés ; ce ne sont pas des passages. */
  refused_7d?: number;
  failed_in_last_3: number;
  state: CronState;
}

const STATE_STYLE: Record<CronState, string> = {
  critical: "bg-destructive/10 text-destructive border-destructive/30",
  degraded: "bg-warning/10 text-warning-foreground border-warning/30",
  ok: "bg-muted text-muted-foreground border-border",
};

const STATE_LABEL: Record<CronState, string> = {
  critical: "Critique",
  degraded: "Dégradé",
  ok: "Sain",
};

function formatAge(minutes: number | null): string {
  if (minutes == null) return "jamais exécuté";
  if (minutes < 1) return "à l'instant";
  if (minutes < 60) return `il y a ${Math.round(minutes)} min`;
  const h = Math.round(minutes / 60);
  if (h < 48) return `il y a ${h} h`;
  return `il y a ${Math.round(h / 24)} j`;
}

const pluralize = (n: number, one: string, many: string) => (n > 1 ? many : one);

/** Lot A10 : statuts d'exécution en français. */
export const RUN_STATUS_FR: Record<string, string> = {
  success: "réussi",
  failed: "échec",
  partial: "partiel",
};

export function cronSummary(ok: number, degraded: number, critical: number): string {
  return `${ok} ${pluralize(ok, "cron sain", "crons sains")}, ${degraded} ${pluralize(degraded, "dégradé", "dégradés")}, ${critical} ${pluralize(critical, "critique", "critiques")}`;
}

const CronRow = ({ r }: { r: CronHealth }) => (
  <li className="flex items-start gap-3 rounded-lg border p-3">
    <Badge
      variant="outline"
      className={cn("text-[10px] uppercase tracking-wide shrink-0", STATE_STYLE[r.state])}
    >
      {STATE_LABEL[r.state]}
      {r.state === "critical" ? (
        <AlertTriangle className="h-3 w-3 ml-1" aria-hidden />
      ) : null}
    </Badge>
    <div className="flex-1 min-w-0">
      <p className="text-sm font-medium text-foreground truncate">
        {displayText(r.label)}
      </p>
      <p className="text-xs text-muted-foreground">
        Dernière exécution : {formatAge(r.age_minutes)} ·
        {" "}Statut : {r.last_status ? RUN_STATUS_FR[r.last_status] ?? adminLabel(r.last_status) : "inconnu"} ·
        {" "}Échecs 7 j : {r.failed_7d}/{r.runs_7d}
        {" "}· Partiels 7 j : {r.partial_7d ?? 0}/{r.runs_7d}
        {r.refused_7d ? <>{" "}· Appels refusés 7 j : {r.refused_7d}</> : null}
      </p>
      {r.last_error ? (
        <details className="mt-1 text-xs">
          <summary className="cursor-pointer text-destructive">Voir l'erreur technique</summary>
          <p className="mt-1 break-words text-muted-foreground">{r.last_error}</p>
        </details>
      ) : null}
    </div>
  </li>
);

/**
 * Lot A13 : ligne de synthèse, en tâches, lisible d'un coup d'oeil.
 * Lot CRON1 : une tâche critique est « à l'arrêt » (aucun passage dans la
 * fenêtre attendue), une tâche dégradée a un problème présent mais
 * tourne ; les deux ne se disent plus « en échec ».
 */
export function cronOneLine(rows: CronHealth[]): string {
  const name = (r: CronHealth) => displayText(r.label) || adminLabel(r.edge_name);
  const stopped = rows.filter((r) => r.state === "critical");
  const degraded = rows.filter((r) => r.state === "degraded");
  if (stopped.length === 0 && degraded.length === 0) {
    return `${rows.length} ${pluralize(rows.length, "tâche en bonne santé", "tâches en bonne santé")}`;
  }
  const parts: string[] = [];
  if (stopped.length) {
    parts.push(`${stopped.length} ${pluralize(stopped.length, "tâche à l'arrêt", "tâches à l'arrêt")} : ${stopped.map(name).join(", ")}`);
  }
  if (degraded.length) {
    parts.push(`${degraded.length} ${pluralize(degraded.length, "tâche à surveiller", "tâches à surveiller")} : ${degraded.map(name).join(", ")}`);
  }
  return `${parts.join(". ")}.`;
}

export const CronHealthCard = ({ enabled = true }: { enabled?: boolean }) => {
  const { enabled: flagEnabled, loading: flagLoading } = useFeatureFlag("admin_signals_active");

  const { data, isLoading, error } = useQuery<CronHealth[]>({
    queryKey: ["admin_cron_health"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("admin_cron_health");
      if (error) throw error;
      return (data as unknown as CronHealth[]) ?? [];
    },
    enabled: flagEnabled && enabled,
    staleTime: 30_000,
  });

  if (flagLoading || !flagEnabled) return null;

  const rows = data ?? [];
  const attention = rows.filter((r) => r.state !== "ok").sort((a, b) => (a.state === "critical" ? 0 : 1) - (b.state === "critical" ? 0 : 1));
  const ok = rows.filter((r) => r.state === "ok");

  return (
    <Card data-testid="cron-health">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-heading flex items-center gap-2">
          <Clock className="h-4 w-4 text-muted-foreground" aria-hidden />
          Santé des crons
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {!enabled || isLoading ? (
          <Skeleton className="h-5 w-64" />
        ) : error ? (
          <p role="alert" className="text-sm text-destructive">Chiffre indisponible</p>
        ) : rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">Aucune donnée disponible.</p>
        ) : (
          <>
            <p className="flex items-center gap-2 text-sm text-muted-foreground" data-testid="cron-one-line">
              {attention.length === 0 ? (
                <CheckCircle2 className="h-4 w-4 text-success shrink-0" aria-hidden />
              ) : (
                <AlertTriangle className="h-4 w-4 text-warning-foreground shrink-0" aria-hidden />
              )}
              {cronOneLine(rows)}
            </p>
            <Accordion type="single" collapsible>
              <AccordionItem value="detail" className="border-none">
                <AccordionTrigger className="py-2 text-sm text-muted-foreground hover:no-underline">
                  Voir le détail ({cronSummary(ok.length, rows.filter((r) => r.state === "degraded").length, rows.filter((r) => r.state === "critical").length)})
                </AccordionTrigger>
                <AccordionContent>
                  <ul className="space-y-2">
                    {[...attention, ...ok].map((r) => <CronRow key={r.edge_name} r={r} />)}
                  </ul>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </>
        )}
      </CardContent>
    </Card>
  );
};
