/** Lot ALM4 : sous le récit du téléphone, Alma propose de se rendre disponible, en un toucher. */
import { useEffect, useRef, useState } from "react";
import AlmaAvatar from "@/components/ai/alma/AlmaAvatar";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/analytics";
import { AVAILABILITY_GESTURE_COPY as COPY, setMyAvailability, snoozeAvailability } from "@/lib/availabilityGesture";

interface Props {
  userId: string;
  /** L'accueil met son propre état à jour. */
  onChange?: (available: boolean) => void;
  onLater?: () => void;
}

const linkClass = "inline-flex min-h-[44px] items-center text-[15px] font-medium text-foreground underline underline-offset-4";

export default function AlmaAvailabilityInvite({ userId, onChange, onLater }: Props) {
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const seen = useRef(false);

  useEffect(() => {
    if (seen.current) return;
    seen.current = true;
    void trackEvent("alma_gesture_shown", { source: "alma_accueil", metadata: { gesture: "disponible" } });
  }, []);

  const change = async (next: boolean) => {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    const ok = await setMyAvailability(userId, next, "alma_accueil");
    setBusy(false);
    if (!ok) { setFailed(true); return; }
    setDone(next);
    onChange?.(next);
  };

  const later = () => {
    snoozeAvailability(userId);
    void trackEvent("alma_gesture_later", { source: "alma_accueil", metadata: { gesture: "disponible" } });
    onLater?.();
  };

  return (
    <section aria-label="Alma, votre disponibilité" data-testid="alma-availability-invite" className="flex items-start gap-[14px] border-b border-border py-[14px]">
      <span className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-full border border-border bg-primary/10">
        <AlmaAvatar size={40} mood="gentle" aria-hidden={true} />
      </span>
      <div className="min-w-0 flex-1">
        <div role="status">
          {done && (
            <span className="mb-[8px] inline-flex items-center gap-[8px] rounded-full bg-primary/10 px-[12px] py-[4px] text-[14px] font-semibold text-primary">
              <span aria-hidden="true" className="inline-block h-[8px] w-[8px] rounded-full bg-primary" />
              Disponible
            </span>
          )}
          <p className="font-heading text-[18px] italic leading-[1.4] text-foreground">{done ? COPY.done : COPY.invite}</p>
          {failed && <p className="mt-[8px] text-[15px] text-destructive-text">{COPY.error}</p>}
        </div>
        {done ? (
          <button type="button" disabled={busy} onClick={() => void change(false)} className={linkClass}>{COPY.undo}</button>
        ) : (
          <div className="mt-[12px] flex flex-wrap items-center gap-x-[18px] gap-y-[4px]">
            <Button type="button" variant="outline" disabled={busy} onClick={() => void change(true)} className="h-auto min-h-[48px] rounded-full border-primary px-[20px] text-[16px] font-semibold text-primary">
              {COPY.yes}
            </Button>
            <button type="button" onClick={later} className={linkClass}>{COPY.later}</button>
          </div>
        )}
      </div>
    </section>
  );
}
