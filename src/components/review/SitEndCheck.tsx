/**
 * Lot FIN4 : « La garde a bien eu lieu ? » en tête de la page d'avis.
 * Oui : le formulaire d'avis s'ouvre. Reportée : nouvelles dates, l'autre
 * membre confirme. Annulée : la garde passe en annulée, l'autre est prévenu.
 */
import { useState } from "react";
import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trackEvent } from "@/lib/analytics";
import { localTodayIso } from "@/lib/localDate";
import { pinceauProps } from "@/lib/lookPreview";
import {
  answerEndCheck,
  dayLabel,
  endCheckErrorText,
  type EndCheckResult,
  type EndGate,
} from "@/lib/sitEndCheck";

interface Props {
  sitId: string;
  gate: Exclude<EndGate, { kind: "form" }>;
  otherName: string;
  /** Réponse « oui » enregistrée : la page ouvre le formulaire d'avis. */
  onHappened: () => void;
  /** Toute autre issue : la page relit l'état. */
  onDone: (r: EndCheckResult) => void;
}

type Step = "choose" | "postpone" | "cancel";

export default function SitEndCheck({ sitId, gate, otherName, onHappened, onDone }: Props) {
  const [step, setStep] = useState<Step>("choose");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const today = localTodayIso();

  const send = async (answer: "happened" | "postponed" | "cancelled" | "postponed_confirm", s?: string, e?: string) => {
    setBusy(true);
    setError(null);
    try {
      const r = await answerEndCheck(sitId, answer, s, e);
      void trackEvent("sit_end_check_answered", { metadata: { sit_id: sitId, answer, state: r.state } });
      if (r.state === "happened") onHappened();
      else onDone(r);
    } catch (err) {
      setError(endCheckErrorText(err));
    } finally {
      setBusy(false);
    }
  };

  const shell = (children: React.ReactNode) => (
    <section className="space-y-4 rounded-[18px] border border-border bg-card p-5" data-testid="sit-end-check">
      {children}
      {error && <p className="text-[14px] text-destructive-text" data-testid="sit-end-error">{error}</p>}
    </section>
  );

  if (gate.kind === "disputed") {
    return shell(
      <>
        <h1 className="font-heading text-[24px] leading-tight">Votre signalement est chez l'équipe</h1>
        <p className="text-[16px] text-foreground/85">
          {otherName} indique que la garde a eu lieu. L'équipe Guardiens regarde avec vous deux et revient vers vous.
        </p>
        <Button variant="outline" className="h-12 w-full rounded-full" disabled={busy} onClick={() => send("happened")}>
          La garde a bien eu lieu, finalement
        </Button>
      </>,
    );
  }

  if (gate.kind === "my_postponed") {
    return shell(
      <>
        <h1 className="font-heading text-[24px] leading-tight">Report proposé à {otherName}</h1>
        <p className="text-[16px] text-foreground/85">
          Du {dayLabel(gate.start)} au {dayLabel(gate.end)}. {otherName} confirme les nouvelles dates depuis sa page.
        </p>
        <Button variant="outline" className="h-12 w-full rounded-full" disabled={busy} onClick={() => send("happened")}>
          La garde a bien eu lieu, finalement
        </Button>
      </>,
    );
  }

  if (gate.kind === "confirm_postponed") {
    return shell(
      <>
        <h1 className="font-heading text-[24px] leading-tight">{otherName} propose de reporter la garde</h1>
        <p className="text-[16px] text-foreground/85">Nouvelles dates : du {dayLabel(gate.start)} au {dayLabel(gate.end)}.</p>
        <Button className="h-[52px] w-full rounded-full text-[16px]" disabled={busy} onClick={() => send("postponed_confirm")} data-testid="sit-end-confirm-postponed" {...pinceauProps("Confirmer ces dates")}>
          Confirmer ces dates
        </Button>
        <Button variant="outline" className="h-12 w-full rounded-full" disabled={busy} onClick={() => send("happened")}>
          La garde a bien eu lieu
        </Button>
      </>,
    );
  }

  if (step === "postpone") {
    const valid = /^\d{4}-\d{2}-\d{2}$/.test(start) && start >= today && /^\d{4}-\d{2}-\d{2}$/.test(end) && end >= start;
    return shell(
      <>
        <h1 className="font-heading text-[24px] leading-tight">Les nouvelles dates</h1>
        <p className="text-[16px] text-foreground/85">{otherName} les reçoit et les confirme ; la garde repart alors avec ces dates.</p>
        <div className="grid grid-cols-2 gap-3">
          <label className="space-y-1.5"><span className="text-[15px] font-semibold">Arrivée</span>
            <Input type="date" min={today} value={start} onChange={(e) => setStart(e.target.value)} className="h-12 text-[16px]" data-testid="sit-end-start" /></label>
          <label className="space-y-1.5"><span className="text-[15px] font-semibold">Départ</span>
            <Input type="date" min={start || today} value={end} onChange={(e) => setEnd(e.target.value)} className="h-12 text-[16px]" data-testid="sit-end-end" /></label>
        </div>
        <Button className="h-[52px] w-full rounded-full text-[16px]" disabled={busy || !valid} onClick={() => send("postponed", start, end)} data-testid="sit-end-send-postponed" {...pinceauProps(`Proposer à ${otherName}`)}>
          Proposer ces dates à {otherName}
        </Button>
        <button type="button" className="min-h-11 text-[15px] text-muted-foreground underline underline-offset-4" onClick={() => setStep("choose")}>Retour</button>
      </>,
    );
  }

  if (step === "cancel") {
    return shell(
      <>
        <h1 className="font-heading text-[24px] leading-tight">Garde annulée</h1>
        <p className="text-[16px] text-foreground/85">
          La garde passe en annulée et {otherName} reçoit une notification.
        </p>
        <Button variant="outline" className="h-12 w-full rounded-full border-destructive/40" disabled={busy} onClick={() => send("cancelled")} data-testid="sit-end-send-cancelled">
          Confirmer l'annulation
        </Button>
        <button type="button" className="min-h-11 text-[15px] text-muted-foreground underline underline-offset-4" onClick={() => setStep("choose")}>Retour</button>
      </>,
    );
  }

  return shell(
    <>
      <h1 className="font-heading text-[26px] leading-tight">La garde a bien eu lieu ?</h1>
      <p className="text-[16px] text-foreground/85">Votre réponse confirme la garde et compte pour vos points.</p>
      <div className="grid gap-3">
        <Button className="h-[52px] w-full rounded-full text-[16px]" disabled={busy} onClick={() => send("happened")} data-testid="sit-end-yes" {...pinceauProps("Oui")}>
          Oui
        </Button>
        <Button variant="outline" className="h-12 w-full rounded-full text-[16px]" disabled={busy} onClick={() => setStep("postpone")} data-testid="sit-end-postpone">
          Reportée
        </Button>
        <Button variant="outline" className="h-12 w-full rounded-full text-[16px]" disabled={busy} onClick={() => setStep("cancel")} data-testid="sit-end-cancel">
          Annulée
        </Button>
      </div>
    </>,
  );
}

/** Écran après une annulation ou un report confirmé. */
export function SitEndOutcome({ result, sitId, otherName }: { result: EndCheckResult; sitId: string; otherName: string }) {
  if (result.state === "rescheduled") {
    return (
      <section className="space-y-4 rounded-[18px] border border-border bg-card p-5" data-testid="sit-end-outcome">
        <h1 className="font-heading text-[24px] leading-tight">Nouvelles dates confirmées</h1>
        <p className="text-[16px] text-foreground/85">La garde repart du {dayLabel(result.start_date)} au {dayLabel(result.end_date)}. {otherName} reçoit une notification.</p>
        <Button asChild className="h-12 w-full rounded-full"><Link to={`/sits/${sitId}`}>Voir la garde</Link></Button>
      </section>
    );
  }
  const text =
    result.state === "cancelled"
      ? { title: "Garde annulée", body: `${otherName} reçoit une notification.` }
      : result.state === "postponed"
        ? { title: `Report proposé à ${otherName}`, body: `${otherName} confirme les nouvelles dates depuis sa page.` }
        : { title: "Votre signalement est chez l'équipe", body: "L'équipe Guardiens revient vers vous deux." };
  return (
    <section className="space-y-4 rounded-[18px] border border-border bg-card p-5" data-testid="sit-end-outcome">
      <h1 className="font-heading text-[24px] leading-tight">{text.title}</h1>
      <p className="text-[16px] text-foreground/85">{text.body}</p>
      <Button asChild variant="outline" className="h-12 w-full rounded-full"><Link to="/dashboard">Retour à mon tableau de bord</Link></Button>
    </section>
  );
}
