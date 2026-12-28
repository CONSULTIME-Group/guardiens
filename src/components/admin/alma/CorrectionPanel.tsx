/** Lot ALM1 : écrire la bonne réponse d'Alma, l'essayer, l'enregistrer. */
import { useState } from "react";
import { ArrowLeft, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PANEL } from "@/components/admin/traffic/TrafficParts";
import { useAlmaGestures } from "@/hooks/useAlmaBoard";
import { CORRECTION_PAGES, correctionMatches, splitTriggers, type AlmaCorrectionRow, type AlmaTalk } from "@/lib/admin/almaBoard";

export interface CorrectionTarget { talk?: AlmaTalk; correction?: AlmaCorrectionRow }

export const CorrectionPanel = ({ target, onClose }: { target: CorrectionTarget; onClose: () => void }) => {
  const { talk, correction } = target;
  const { save } = useAlmaGestures();
  const [question, setQuestion] = useState(correction?.question ?? talk?.question ?? "");
  const [answer, setAnswer] = useState(correction?.answer ?? "");
  const [triggers, setTriggers] = useState((correction?.triggers ?? (talk ? [talk.question.replace(/[,;\n]+/g, " ")] : [])).join(", "));
  const [path, setPath] = useState(correction?.path ?? "");
  const [busy, setBusy] = useState<"try" | "save" | null>(null);
  const [trial, setTrial] = useState<{ answer: string; action: string | null } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const words = splitTriggers(triggers);
  const covered = words.some((t) => correctionMatches(question, t));
  const ready = question.trim().length >= 3 && answer.trim().length >= 10 && words.length > 0;

  const tryIt = async () => {
    setBusy("try"); setError(null); setTrial(null);
    const { data, error: e } = await supabase.functions.invoke("alma-chat", {
      body: {
        replay: true, message: question.trim(), history: [], surface: "listings",
        active_role: talk?.role === "propriétaire" ? "owner" : "sitter",
        replay_context: { account_role: talk?.role === "propriétaire" ? "owner" : "sitter" },
        trial_correction: { question: question.trim(), answer: answer.trim(), triggers: words, path: path || null },
      },
    });
    setBusy(null);
    const d = (data ?? {}) as { answer?: string; action?: { label?: string } | null };
    if (e || !d.answer) { setError("L'essai a échoué, réessayez dans un instant."); return; }
    setTrial({ answer: d.answer, action: d.action?.label ?? null });
  };

  const submit = async (active = true) => {
    setBusy("save"); setError(null);
    const ok = await save({ id: correction?.id ?? null, question: question.trim(), triggers: words, answer: answer.trim(), path: path || null, active, conversationId: talk?.id });
    setBusy(null);
    if (ok) onClose();
  };

  return (
    <div className="space-y-5" data-testid="alma-correction">
      <Button variant="ghost" className="-ml-3 min-h-11" onClick={onClose}><ArrowLeft className="mr-2 h-4 w-4" aria-hidden />Revenir</Button>
      <h2 className="font-heading text-2xl font-bold leading-tight text-foreground sm:text-3xl">{correction ? "Modifier une correction" : "Corriger Alma"}</h2>
      <div className="grid items-start gap-5 lg:grid-cols-[1.3fr_1fr]">
        <section className={`${PANEL} space-y-5 px-4 py-5 sm:px-6`}>
          <div className="space-y-2">
            <Label htmlFor="alma-q" className="text-base font-semibold">La question</Label>
            <Input id="alma-q" value={question} maxLength={300} onChange={(e) => setQuestion(e.target.value)} className="min-h-11 text-base" />
          </div>
          {talk?.answer && (
            <div>
              <p className="text-base font-semibold text-foreground">Ce qu'Alma a répondu</p>
              <p className="mt-1.5 whitespace-pre-line text-base leading-relaxed text-muted-foreground">{talk.answer}</p>
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="alma-a" className="text-base font-semibold">La bonne réponse</Label>
            <Textarea id="alma-a" value={answer} maxLength={1200} rows={5} onChange={(e) => setAnswer(e.target.value)} className="text-base" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="alma-t" className="text-base font-semibold">Les questions qui appellent cette réponse</Label>
            <Textarea id="alma-t" value={triggers} rows={3} onChange={(e) => setTriggers(e.target.value)} className="text-base" aria-describedby="alma-t-aide" />
            <p id="alma-t-aide" className="text-[15px] text-muted-foreground">Quelques mots par formulation, séparés par des virgules. Alma s'en sert quand tous les mots importants sont dans la question.</p>
            {words.length > 0 && question.trim() && !covered && <p className="text-[15px] font-medium text-destructive" role="status">La question ci-dessus n'est couverte par aucune formulation.</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="alma-p" className="text-base font-semibold">Le bouton sous sa réponse</Label>
            <select id="alma-p" value={path} onChange={(e) => setPath(e.target.value)} className="min-h-11 w-full rounded-md border border-input bg-background px-3 text-base text-foreground">
              <option value="">Celui qu'Alma choisit</option>
              {CORRECTION_PAGES.map((p) => <option key={p.path} value={p.path}>{p.label}</option>)}
            </select>
          </div>
          {error && <p className="text-[15px] text-destructive" role="alert">{error}</p>}
          <div className="flex flex-wrap gap-2 [&>*]:min-h-11 [&>*]:rounded-full">
            <Button disabled={!ready || busy !== null} onClick={() => void submit(true)}>{correction && !correction.active ? "Remettre en service" : "Enregistrer la correction"}</Button>
            <Button variant="outline" disabled={!ready || busy !== null} onClick={() => void tryIt()}>{busy === "try" && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden />}Essayer d'abord</Button>
            {correction?.active && <Button variant="outline" disabled={busy !== null} onClick={() => void submit(false)}>Arrêter cette correction</Button>}
          </div>
        </section>
        <section className={`${PANEL} px-4 py-5 sm:px-6`} aria-live="polite">
          <h3 className="font-heading text-xl font-bold text-foreground">Ce qu'elle répondrait</h3>
          {trial ? (
            <>
              <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-foreground" data-testid="alma-trial">{trial.answer}</p>
              {trial.action && <p className="mt-3 text-[15px] text-muted-foreground">Bouton : {trial.action}</p>}
            </>
          ) : <p className="mt-2 text-base text-muted-foreground">{busy === "try" ? "Alma répond." : "Essayez la correction : la réponse s'affiche ici, aucun membre ne la voit."}</p>}
        </section>
      </div>
    </div>
  );
};
