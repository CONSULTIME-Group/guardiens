/** Lot ALM6 : sous la réponse d'Alma, ce qu'elle a trouvé, puis ce qu'elle a préparé. */
import { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { isGestureTask, type AlmaResult, type AlmaTask } from "@/lib/alma/agentWork";
import { trackEvent } from "@/lib/analytics";
import AlmaGesture from "./AlmaGesture";
import OutingPrepare from "./OutingPrepare";

interface Props {
  results?: AlmaResult[];
  tasks?: AlmaTask[];
  onFollow: (path: string, reason: string) => void;
  onReady?: () => void;
}

function TaskCard({ task, onFollow, onReady }: { task: AlmaTask; onFollow: Props["onFollow"]; onReady?: () => void }) {
  const follow = (path: string) => onFollow(path, `agent_${task.kind}`);
  if (isGestureTask(task.kind)) {
    return (
      <AlmaGesture kind={task.kind} path={task.path} onReady={onReady} onFollow={follow}>
        <Button type="button" onClick={() => follow(task.path)} className="mt-3 h-11 max-w-full justify-start gap-2 whitespace-normal text-left text-[13px] font-bold">
          <span>{task.title}</span><ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
        </Button>
      </AlmaGesture>
    );
  }
  if (task.kind === "sortie") return <OutingPrepare path={task.path} onFollow={follow} />;
  return (
    <div className="mt-3 rounded-[20px] border border-border bg-card p-5" data-testid={`alma-prepare-${task.kind}`}>
      <p className="font-heading text-[19px] font-semibold leading-tight text-foreground">{task.title}</p>
      {task.lines.map((l) => <p key={l} className="mt-2 text-[15px] leading-relaxed text-foreground/85">{l}</p>)}
      <div className="pt-5"><Button type="button" onClick={() => follow(task.path)} className="h-auto min-h-12 w-full whitespace-normal rounded-full text-[16px] font-semibold">
        {task.kind === "garde" ? "Continuer mon annonce" : "Relire et publier"}
      </Button></div>
      <p className="mt-3 text-center text-[14px] leading-snug text-muted-foreground">Le formulaire s'ouvre déjà rempli. Vous changez ce que vous voulez.</p>
    </div>
  );
}

export default function AlmaWork({ results, tasks, onFollow, onReady }: Props) {
  const seen = useRef(false);
  useEffect(() => {
    if (seen.current || (!results?.length && !tasks?.length)) return;
    seen.current = true;
    void trackEvent("alma_agent_shown", { source: "alma_conversation", metadata: { results: results?.map((r) => r.kind) ?? [], tasks: tasks?.map((t) => t.kind) ?? [] } });
    onReady?.();
  }, [results, tasks, onReady]);

  return (
    <>
      {!!results?.length && (
        <ul className="mt-3 divide-y divide-border border-y border-border" data-testid="alma-results">
          {results.map((r) => (
            <li key={r.path}>
              <button type="button" onClick={() => onFollow(r.path, `agent_voir_${r.kind}`)} className="flex min-h-14 w-full items-center justify-between gap-3 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span className="min-w-0">
                  <span className="block text-[15px] font-semibold leading-snug text-foreground">{r.title}</span>
                  {r.detail && <span className="mt-0.5 block text-[14px] leading-snug text-muted-foreground">{r.detail}</span>}
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-primary" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      {tasks?.map((t) => <TaskCard key={`${t.kind}-${t.path}`} task={t} onFollow={onFollow} onReady={onReady} />)}
    </>
  );
}
