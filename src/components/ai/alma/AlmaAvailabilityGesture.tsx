/** Lot ALM4 : sous la réponse d'Alma, le geste lui-même au lieu d'un lien vers le profil. */
import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { trackEvent } from "@/lib/analytics";
import { fetchMySitterProfile } from "@/lib/myProfile";
import { AVAILABILITY_GESTURE_COPY as COPY, setMyAvailability } from "@/lib/availabilityGesture";

type Step = "loading" | "ask" | "done" | "later";
const linkClass = "inline-flex min-h-11 items-center text-[15px] font-medium text-foreground underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring";

export default function AlmaAvailabilityGesture({ onReady }: { onReady?: () => void } = {}) {
  const { user } = useAuth();
  const userId = user?.id;
  const [step, setStep] = useState<Step>("loading");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  // L'état réel d'abord : le fil peut être rouvert après le geste, ou le membre être déjà disponible.
  useEffect(() => {
    if (!userId) return;
    let cancel = false;
    void fetchMySitterProfile(userId, { fresh: true }).then(({ data }) => {
      if (cancel) return;
      setStep(data?.is_available ? "done" : "ask");
      void trackEvent("alma_gesture_shown", { source: "alma_conversation", metadata: { gesture: "disponible", already: !!data?.is_available } });
    });
    return () => { cancel = true; };
  }, [userId]);
  useEffect(() => {
    if (step === "ask" || step === "done") onReady?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- au changement d'état seulement
  }, [step]);

  const change = async (next: boolean) => {
    if (busy || !userId) return;
    setBusy(true);
    setFailed(false);
    const ok = await setMyAvailability(userId, next, "alma_conversation");
    setBusy(false);
    if (!ok) { setFailed(true); return; }
    setStep(next ? "done" : "ask");
  };

  if (step === "loading") return null;

  return (
    <div className="mt-3" data-testid="alma-availability-gesture">
      {step === "done" && (
        <div role="status" className="flex items-start gap-3 rounded-[20px] bg-primary/10 p-5">
          <span aria-hidden="true" className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"><Check className="h-4 w-4" /></span>
          <div className="min-w-0">
            <p className="font-heading text-[19px] font-semibold leading-tight text-foreground">{COPY.doneTitle}</p>
            <p className="mt-1.5 text-[15px] leading-relaxed text-foreground/85">{COPY.done}</p>
            <button type="button" disabled={busy} onClick={() => void change(false)} className={linkClass}>{COPY.undo}</button>
          </div>
        </div>
      )}
      {step === "ask" && (
        <div className="rounded-[20px] border border-border bg-card px-5 pb-2 pt-5">
          <p className="font-heading text-[19px] font-semibold leading-tight text-foreground">{COPY.title}</p>
          <p className="mt-2 text-[15px] leading-relaxed text-foreground/85">{COPY.text}</p>
          <div className="pt-4">
            <Button type="button" disabled={busy} onClick={() => void change(true)} className="h-auto min-h-12 w-full whitespace-normal rounded-full text-[16px] font-semibold">{COPY.yes}</Button>
          </div>
          <div className="mt-3 flex justify-center">
            <button
              type="button"
              onClick={() => {
                setStep("later");
                void trackEvent("alma_gesture_later", { source: "alma_conversation", metadata: { gesture: "disponible" } });
              }}
              className={linkClass}
            >
              {COPY.later}
            </button>
          </div>
        </div>
      )}
      {step === "later" && (
        <div role="status">
          <p className="text-[15px] leading-relaxed text-foreground/85">{COPY.laterReply}</p>
          <button type="button" onClick={() => setStep("ask")} className={linkClass}>{COPY.resume}</button>
        </div>
      )}
      {failed && <p role="alert" className="mt-2 text-[15px] text-destructive-text">{COPY.error}</p>}
    </div>
  );
}
