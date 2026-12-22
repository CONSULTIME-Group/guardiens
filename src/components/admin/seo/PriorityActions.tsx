import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { fmtInt, type SeoAction } from "@/lib/admin/seoMetrics";
import { frDay, recentActionsByPath, reviewDate, type SeoLogEntry } from "@/lib/admin/seoActionLog";
import { useLogSeoAction } from "@/hooks/useSeoActionLog";
import { TodoRow } from "@/components/admin/traffic/TrafficParts";

interface PriorityActionsProps {
  /** Lot SEO-A : actions calculées sur la liste complète des pages Google (priorityActions). */
  actions: SeoAction[];
  /** Lot TRF-5 : journal des actions SEO ; une action faite attend sa relecture. */
  log?: SeoLogEntry[];
}

const KIND_LABEL = { loin: "Loin dans Google", titre: "Un titre à revoir" } as const;

function reasonOf(a: SeoAction): string {
  const base = `Affiché ${fmtInt(a.impressions)} fois, ${a.clicks > 0 ? `${a.clicks} clic${a.clicks > 1 ? "s" : ""}` : "en attente de son premier clic"}`;
  return a.position !== null ? `${base}, en position ${Math.round(a.position)}.` : `${base}.`;
}

/** Nombre d'actions à faire montrées d'emblée ; le reste se déplie. */
const VISIBLE_TODO = 4;

/**
 * Articles indexables que Google montre souvent et sur lesquels on clique peu.
 * Lot TRF-7 (22/12/2026) : seules les actions à faire s'affichent ; une action
 * faite attend sa relecture dans « Déjà fait, à relire ».
 */
const PriorityActions = ({ actions, log = [] }: PriorityActionsProps) => {
  const [showAll, setShowAll] = useState(false);
  const logAction = useLogSeoAction();
  const recent = recentActionsByPath(log);
  const pathOf = (a: SeoAction) => `/actualites/${a.article.slug}`;
  const todo = actions.filter((a) => !recent.has(pathOf(a)));
  const shown = showAll ? todo : todo.slice(0, VISIBLE_TODO);

  const markTreated = (a: SeoAction) => {
    logAction.mutate(
      { kind: "traite", path: pathOf(a), before: { impressions: a.impressions, clicks: a.clicks, position: a.position } },
      {
        onSuccess: () => toast.success(`Traité. Relecture le ${frDay(reviewDate(new Date().toISOString()))}.`),
        onError: (e) => toast.error(e instanceof Error ? e.message : "Enregistrement impossible"),
      },
    );
  };

  if (todo.length === 0) return <TodoRow title="Chaque article bien vu par Google est cliqué, ou attend sa relecture." testid="seo-actions-empty" />;
  return (
    <>
      {shown.map((item) => (
        <TodoRow key={item.article.slug} testid="seo-action" title={`${KIND_LABEL[item.kind]} : ${item.article.title || item.article.slug}`} text={reasonOf(item)}>
          <Button asChild><a href={`/admin/articles?slug=${item.article.slug}`}>Revoir le titre</a></Button>
          <Button variant="outline" disabled={logAction.isPending} onClick={() => markTreated(item)}>C'est fait</Button>
        </TodoRow>
      ))}
      {todo.length > VISIBLE_TODO && (
        <li className="border-t border-border px-4 sm:px-6">
          <Button variant="link" className="min-h-11 px-0" aria-expanded={showAll} onClick={() => setShowAll((v) => !v)} data-testid="seo-actions-more">
            {showAll ? "Réduire la liste" : `Voir les ${todo.length - VISIBLE_TODO} autres`}
          </Button>
        </li>
      )}
    </>
  );
};

export default PriorityActions;
