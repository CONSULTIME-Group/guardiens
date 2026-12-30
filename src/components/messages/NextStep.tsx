/**
 * Lot MSG6 : la ligne « suite à donner » au-dessus du champ, et son panneau.
 * Le membre répond en deux mots, coche, relit le message entier, puis envoie.
 * Maquette du 30/12/2026 : https://claude.ai/artifact/M12y3wTRUaBTtFdWAbJNdA
 */
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { ChevronUp } from "lucide-react";
import { trackCowrite, type CowriteMoment } from "@/lib/alma/cowrite";
import { SHEET_HISTORY_KEY } from "@/lib/sheetBackClose";
import { stepLabel, type NextStep as Step } from "@/lib/messages/nextStep";

const NextStepPanel = lazy(() => import("@/components/messages/NextStepPanel"));

export const STEP_MOMENT: Record<Step, CowriteMoment> = { reply: "reponse_guidee", resume: "suite_echange", nudge: "relance_candidature" };

export interface NextStepProps {
  step: Step;
  name: string;
  /** Questions de l'autre personne, mot pour mot (moment « reply »). */
  asked: string[];
  startDate?: string | null;
  endDate?: string | null;
  /** Rend vrai quand le message est parti. */
  onSend: (text: string, prepared: string) => Promise<boolean>;
  onCall: () => void;
}

/**
 * Au téléphone, une feuille qui se ferme retire son entrée d'historique : ouvrir la suivante
 * trop tôt la refermait aussitôt (`useCloseOnBack`). On attend ce retour, 400 ms au plus.
 */
function afterSheet(run: () => void) {
  const state = window.history.state as Record<string, unknown> | null;
  if (!state?.[SHEET_HISTORY_KEY]) { run(); return; }
  let done = false;
  const go = () => { if (done) return; done = true; window.removeEventListener("popstate", go); window.setTimeout(run, 0); };
  window.addEventListener("popstate", go);
  window.setTimeout(go, 400);
}

export default function NextStep(props: NextStepProps) {
  const { step, name, asked } = props;
  const [open, setOpen] = useState(false);
  const [gone, setGone] = useState(false);
  const line = useRef<HTMLButtonElement | null>(null);
  const moment = STEP_MOMENT[step];
  const label = useMemo(() => stepLabel(step, name, asked.length), [step, name, asked.length]);
  useEffect(() => { trackCowrite("shown", moment); }, [moment]);
  if (gone) return null;
  const close = () => { setOpen(false); line.current?.focus({ preventScroll: true }); };
  return (
    <div data-testid="next-step">
      <button
        ref={line}
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="-mt-1 mb-1.5 flex min-h-11 w-full items-center justify-between gap-3 rounded-xl px-1.5 text-left text-[16px] font-semibold leading-snug text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="min-w-0 break-words">{label}</span>
        <ChevronUp className={`h-5 w-5 shrink-0 text-muted-foreground transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      {open && (
        <Suspense fallback={null}>
          <NextStepPanel {...props} moment={moment} onClose={close} onSent={() => { setOpen(false); setGone(true); }} onCall={() => { setOpen(false); afterSheet(props.onCall); }} />
        </Suspense>
      )}
    </div>
  );
}
