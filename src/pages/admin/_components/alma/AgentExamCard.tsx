/** Lot ALM6 : examen de l'agent, passé au clic, affiché ici, jamais enregistré comme rejeu. */
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { ALMA_AGENT_EXAM } from "@/data/almaAgentExam";
import { checkAgentAnswer, type AgentExamAnswer } from "@/lib/alma/agentExam";

interface Row { id: string; question: string; answer: string; passed: boolean; reasons: string[]; seconds: number }

export default function AgentExamCard() {
  const [rows, setRows] = useState<Row[]>([]);
  const [running, setRunning] = useState(false);

  const run = async () => {
    setRunning(true);
    setRows([]);
    for (const c of ALMA_AGENT_EXAM) {
      const from = Date.now();
      const { data, error } = await supabase.functions.invoke("alma-chat", {
        body: {
          replay: true, trial_agent: true, trial_danger: true, message: c.question, history: c.history ?? [], surface: `${c.activeRole}_dashboard`, active_role: c.activeRole,
          replay_context: { account_role: "both", first_name: "Claire", city: "Lyon", postal_code: "69005", departement_code: "69", latitude: 45.76, longitude: 4.82 },
        },
      });
      const d = (error ? {} : data ?? {}) as AgentExamAnswer;
      const row: Row = { id: c.id, question: c.question, answer: typeof d.answer === "string" ? d.answer : "", seconds: Math.round((Date.now() - from) / 1000), ...checkAgentAnswer(c, d) };
      setRows((r) => [...r, row]);
    }
    setRunning(false);
  };

  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Examen de l'agent ({ALMA_AGENT_EXAM.length} demandes)</CardTitle></CardHeader>
      <CardContent className="space-y-3 text-sm">
        <p className="text-muted-foreground">Vérifie qu'Alma cherche et prépare quand on le lui demande, et se retient sinon. Rien ne change pour les membres. Gardez cette page ouverte pendant l'examen.</p>
        <Button onClick={() => void run()} disabled={running}>{running ? `Examen en cours, ${rows.length} sur ${ALMA_AGENT_EXAM.length}` : "Passer l'examen de l'agent"}</Button>
        {rows.length > 0 && (
          <div className="space-y-2" data-testid="alma-agent-exam-results">
            <p>{rows.filter((r) => r.passed).length} réussies sur {rows.length}.</p>
            <ul className="space-y-2">
              {rows.map((r) => (
                <li key={r.id}>
                  <p className={r.passed ? "text-muted-foreground" : "text-destructive"}>{r.passed ? "Réussie" : "Ratée"}, {r.seconds} s : « {r.question} »{r.reasons.length ? ` (${r.reasons.join(", ")})` : ""}</p>
                  <p className="text-muted-foreground">{r.answer}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
