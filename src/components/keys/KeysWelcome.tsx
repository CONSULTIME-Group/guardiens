/**
 * Lot CLE7 (10/12/2026) puis lot CLE10 (12/12/2026, maquette « Accueil du jeu,
 * une seule feuille », « go » de Jérémie) : à la première visite du tableau de
 * bord après l'ouverture (drapeau keys_enabled, ou compte admin), une feuille
 * personnelle : le grade de départ du membre, sa raison, ce qui reste avant le
 * grade suivant, un bouton. « Plus tard » et le bouton la rangent pour de bon
 * (keys_mark_welcome_seen).
 */
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useKeysWelcome } from "@/hooks/useKeysWelcome";
import { useAuth } from "@/contexts/AuthContext";
import { useMyGrade } from "@/hooks/useKeysGrades";
import { trackEvent } from "@/lib/analytics";
import { emblemSrc } from "@/lib/keysGrades";
import { formatFirstName } from "@/lib/formatFirstName";
import { gradeCriteria, gradeProgress, nextGradeShort } from "@/lib/keysCarnet";
import { WELCOME_CTA, WELCOME_CTA_FIRST, WELCOME_EYEBROW, firstKeyLine, startBecause, welcomeTitle } from "@/lib/keysLaunch";

const TOP_TORN =
  "polygon(0 3%, 6% 1.2%, 12% 2.6%, 19% 0.8%, 27% 2.2%, 34% 0.5%, 42% 2.4%, 50% 1%, 57% 2.7%, 65% 0.6%, 72% 2.3%, 80% 1.1%, 87% 2.8%, 94% 0.9%, 100% 2.2%, 100% 100%, 0 100%)";

export default function KeysWelcome() {
  const { data, markSeen } = useKeysWelcome();
  const { user } = useAuth();
  const { grade } = useMyGrade();
  const navigate = useNavigate();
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
    void trackEvent("keys_welcome_done", { metadata: { action, step: 1 } });
    markSeen();
    setOpen(false);
    if (action === "grade") navigate(first ? "/recompenses#grade" : "/recompenses");
  };
  const level = Math.max(1, Math.min(6, data.level || 1));
  // Lot CLE12 : au grade 1, la feuille regarde la première clé à gagner.
  const first = level <= 1;
  const because = first && grade ? firstKeyLine(data, grade.points) : startBecause(data);
  const criteria = first && grade ? gradeCriteria(grade) : [];
  const next = grade ? nextGradeShort(grade) : null;
  const pct = grade ? gradeProgress(grade) : 0;

  return (
    <Dialog open={visible} onOpenChange={(o) => { if (!o) close("plus_tard"); }}>
      <DialogContent
        data-testid="keys-welcome"
        onOpenAutoFocus={(e) => { e.preventDefault(); nextRef.current?.focus({ preventScroll: true }); }}
        className="bottom-0 top-auto max-w-[460px] translate-y-0 gap-0 border-0 bg-transparent p-0 shadow-none sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 [&>button]:hidden"
      >
        <div style={{ filter: "drop-shadow(0 -6px 18px rgba(40, 30, 20, 0.25))" }}>
          <div className="flex flex-col items-center gap-3.5 bg-[#FBF6EC] px-6 pb-7 pt-12 text-center sm:rounded-b-[18px] sm:px-9" style={{ clipPath: TOP_TORN }}>
            <img src={emblemSrc(first ? 2 : level, 320)} alt="" width={120} height={120} className="h-[108px] w-[108px] -rotate-[8deg] object-contain sm:h-[120px] sm:w-[120px]" />
            <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#8A5D3B]">{WELCOME_EYEBROW}</p>
            <DialogTitle className="font-heading text-[26px] font-semibold leading-tight text-foreground sm:text-[30px]" data-testid="keys-welcome-title">
              {welcomeTitle(formatFirstName(user?.firstName), level)}
            </DialogTitle>
            <DialogDescription className="text-[15.5px] leading-relaxed text-[#3D3A33]">
              {because ?? "Chaque garde, coup de main ou avis vous rapporte des points et fait monter votre grade."}
            </DialogDescription>
            {criteria.length > 0 && (
              <ul className="m-0 flex w-full max-w-[320px] list-none flex-col gap-2.5 p-0 text-left" data-testid="keys-welcome-criteria">
                {criteria.map((c) => (
                  <li key={c.key} className="flex flex-col gap-1">
                    <span className="flex justify-between text-[13.5px] text-[#524E47]">
                      <span>{c.label}</span>
                      <strong className="text-foreground">{c.current} / {c.target}</strong>
                    </span>
                    <span aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-[#E8DCC8]">
                      <span className={`block h-full rounded-full ${c.current >= c.target ? "bg-primary" : "bg-[#B8892F]"}`} style={{ width: `${Math.min(100, Math.max(4, Math.round((c.current / c.target) * 100)))}%` }} />
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {next && criteria.length === 0 && (
              <div className="flex w-full max-w-[320px] flex-col gap-1.5">
                <span aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-[#E8DCC8]">
                  <span className="block h-full rounded-full bg-[#B8892F]" style={{ width: `${Math.max(4, pct)}%` }} />
                </span>
                <span className="text-[13.5px] text-[#524E47]" data-testid="keys-welcome-next-line">{next}</span>
              </div>
            )}
            <button
              ref={nextRef}
              type="button"
              onClick={() => close("grade")}
              className="mt-1.5 inline-flex min-h-[46px] w-full max-w-[320px] items-center justify-center rounded-full bg-primary px-5 text-[15px] font-semibold text-primary-foreground shadow-[0_6px_14px_rgba(44,109,80,0.24)] hover:bg-primary/90"
              data-testid="keys-welcome-next"
            >
              {first ? WELCOME_CTA_FIRST : WELCOME_CTA}
            </button>
            <button type="button" onClick={() => close("plus_tard")} className="inline-flex min-h-11 items-center rounded-full px-2 text-sm font-medium text-muted-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40" data-testid="keys-welcome-later">
              Plus tard
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
