/**
 * Lot CLE7 (10/12/2026, maquette « Lancement des clés ») : trois feuilles
 * d'accueil à la première visite du tableau de bord après l'ouverture
 * (drapeau keys_enabled, ou compte admin pendant la semaine équipe).
 * « Plus tard » et « Découvrir mon grade » les rangent pour de bon
 * (keys_mark_welcome_seen) ; le grade de départ attend sur Récompenses.
 */
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useKeysWelcome } from "@/hooks/useKeysWelcome";
import { trackEvent } from "@/lib/analytics";
import { emblemSrc } from "@/lib/keysGrades";
import { cardImage } from "@/lib/keysMenagerie";
import { WELCOME_STEPS } from "@/lib/keysLaunch";

const TOP_TORN =
  "polygon(0 3%, 6% 1.2%, 12% 2.6%, 19% 0.8%, 27% 2.2%, 34% 0.5%, 42% 2.4%, 50% 1%, 57% 2.7%, 65% 0.6%, 72% 2.3%, 80% 1.1%, 87% 2.8%, 94% 0.9%, 100% 2.2%, 100% 100%, 0 100%)";

function StepPicture({ step }: { step: number }) {
  if (step === 0) {
    return (
      <div className="relative flex h-[190px] items-center justify-center" aria-hidden="true">
        <img src={emblemSrc(3, 320)} alt="" width={150} height={150} className="h-[150px] w-[150px] object-contain" style={{ transform: "rotate(-8deg)" }} />
        <span className="absolute right-[22%] top-5 font-heading text-[15px] italic text-[#8A5D3B]" style={{ transform: "rotate(6deg)" }}>+15</span>
        <span className="absolute bottom-6 left-[24%] font-heading text-[15px] italic text-[#8A5D3B]" style={{ transform: "rotate(-5deg)" }}>+30</span>
      </div>
    );
  }
  if (step === 1) {
    return (
      <div className="flex h-[190px] items-end justify-center gap-1.5 pb-4" aria-hidden="true">
        <img src={emblemSrc(1, 96)} alt="" width={64} height={64} className="h-16 w-16 object-contain opacity-55" style={{ transform: "rotate(-6deg)" }} />
        <img src={emblemSrc(2, 320)} alt="" width={92} height={92} className="h-[92px] w-[92px] object-contain" style={{ transform: "rotate(3deg)" }} />
        <img src={emblemSrc(3, 320)} alt="" width={124} height={124} className="h-[124px] w-[124px] object-contain" style={{ transform: "rotate(-4deg)" }} />
      </div>
    );
  }
  return (
    <div className="relative h-[190px]" aria-hidden="true">
      <img src={cardImage("cle_confiee")} alt="" width={132} height={132} className="absolute left-[12%] top-4 h-[132px] w-[132px] object-contain" style={{ transform: "rotate(-7deg)" }} />
      <img src={cardImage("chien_garde")} alt="" width={118} height={118} className="absolute right-[12%] top-10 h-[118px] w-[118px] object-contain" style={{ transform: "rotate(6deg)" }} />
    </div>
  );
}

export default function KeysWelcome() {
  const { data, markSeen } = useKeysWelcome();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [open, setOpen] = useState(true);
  const shown = useRef(false);
  const nextRef = useRef<HTMLButtonElement | null>(null);
  const visible = !!data && !data.seen_at && open;

  useEffect(() => {
    if (visible && !shown.current) {
      shown.current = true;
      void trackEvent("keys_welcome_shown", {});
    }
  }, [visible]);

  if (!data || data.seen_at) return null;

  const close = (action: "grade" | "plus_tard") => {
    void trackEvent("keys_welcome_done", { metadata: { action, step: step + 1 } });
    markSeen();
    setOpen(false);
    if (action === "grade") navigate("/recompenses");
  };
  const s = WELCOME_STEPS[step];
  const last = step === WELCOME_STEPS.length - 1;

  return (
    <Dialog open={visible} onOpenChange={(o) => { if (!o) close("plus_tard"); }}>
      <DialogContent
        data-testid="keys-welcome"
        // Lot CLE9 : la sélection clavier s'ouvre sur le bouton principal (« Plus tard » s'affichait encadré).
        onOpenAutoFocus={(e) => { e.preventDefault(); nextRef.current?.focus({ preventScroll: true }); }}
        className="bottom-0 top-auto max-w-[440px] translate-y-0 gap-0 border-0 bg-transparent p-0 shadow-none sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 [&>button]:hidden"
      >
        <div style={{ filter: "drop-shadow(0 -6px 18px rgba(40, 30, 20, 0.25))" }}>
          <div className="flex min-h-[540px] flex-col gap-4 bg-[#FBF6EC] px-[26px] pb-[30px] pt-11 sm:rounded-b-[18px]" style={{ clipPath: TOP_TORN }}>
            <StepPicture step={step} />
            <DialogTitle className="font-heading text-[30px] font-semibold leading-tight text-foreground">{s.title}</DialogTitle>
            <DialogDescription className="text-base leading-relaxed text-foreground">{s.text}</DialogDescription>
            {s.whisper && <p className="m-0 font-heading text-[15.5px] italic text-muted-foreground">{s.whisper}</p>}
            <div className="mt-auto flex items-center justify-between pt-2">
              <div className="flex gap-1.5" aria-label={`Étape ${step + 1} sur ${WELCOME_STEPS.length}`} role="img">
                {WELCOME_STEPS.map((_, i) => (
                  <span key={i} className="h-2 rounded-full" style={{ width: i === step ? 22 : 8, background: i === step ? "#2C6D50" : "#D9C7B0" }} />
                ))}
              </div>
              <div className="flex items-center gap-3.5">
                <button type="button" onClick={() => close("plus_tard")} className="inline-flex min-h-11 items-center rounded-full px-1 text-sm font-semibold text-muted-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40" data-testid="keys-welcome-later">
                  Plus tard
                </button>
                <button
                  ref={nextRef}
                  type="button"
                  onClick={() => (last ? close("grade") : setStep(step + 1))}
                  className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-[15px] font-semibold text-primary-foreground shadow-[0_6px_14px_rgba(44,109,80,0.24)] hover:bg-primary/90"
                  data-testid="keys-welcome-next"
                >
                  {last ? "Découvrir mon grade" : "Suivant"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
