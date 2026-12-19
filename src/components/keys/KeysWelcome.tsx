/**
 * Lot CLE7 (10/12/2026), CLE10 (12/12), puis lot LANC1 (13/12/2026,
 * maquette « Lancement du 13/12 », « Ok go » de Jérémie) : fenêtre d'annonce
 * du centre de récompenses, montrée une fois après la connexion, sur
 * n'importe quelle page de l'espace membre (montée dans AppLayout).
 * « Faire la visite » range la fenêtre et ouvre la visite d'Alma sur
 * /recompenses ; « Plus tard » la range pour de bon (keys_mark_welcome_seen).
 * Arrivé par ?visite=1 (email), la visite passe devant et la fenêtre se range.
 */
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "@/lib/router-compat";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useKeysWelcome } from "@/hooks/useKeysWelcome";
import { useAuth } from "@/contexts/AuthContext";
import { useMyGrade } from "@/hooks/useKeysGrades";
import { trackEvent } from "@/lib/analytics";
import { emblemSrc } from "@/lib/keysGrades";
import { formatFirstName } from "@/lib/formatFirstName";
import { nextGradeLine } from "@/lib/keysCarnet";
import { LAUNCH_LEAD, WELCOME_CTA, WELCOME_EYEBROW, launchStartLine, launchTitle } from "@/lib/keysLaunch";
import { TOUR_HREF, TOUR_PARAM, TOUR_PATH } from "@/lib/keysTour";

const ALMA = "/alma.png";

/** Pages où la fenêtre attend : création d'annonce, arrivée, tunnel de paiement. */
const QUIET_PATHS = [/^\/sits\/create/, /^\/bienvenue/, /^\/arrivee\//, /^\/onboarding/];

export default function KeysWelcome({ paused = false }: { paused?: boolean }) {
  const { data, markSeen } = useKeysWelcome();
  const { user } = useAuth();
  const { grade } = useMyGrade();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(true);
  const shown = useRef(false);
  const nextRef = useRef<HTMLButtonElement | null>(null);
  const viaTour = location.pathname === TOUR_PATH && new URLSearchParams(location.search).get(TOUR_PARAM) === "1";
  const quiet = QUIET_PATHS.some((r) => r.test(location.pathname));
  const visible = !!data && !data.seen_at && open && !paused && !quiet && !viaTour;

  useEffect(() => {
    if (visible && !shown.current) {
      shown.current = true;
      void trackEvent("keys_welcome_shown", { metadata: { path: location.pathname } });
    }
  }, [visible, location.pathname]);

  // Arrivé par l'email avec ?visite=1 : la visite passe devant, l'annonce est vue.
  useEffect(() => {
    if (viaTour && data && !data.seen_at && open) {
      setOpen(false);
      markSeen();
    }
  }, [viaTour, data, open, markSeen]);

  if (!data || data.seen_at) return null;

  const close = (action: "visite" | "plus_tard") => {
    void trackEvent("keys_welcome_done", { metadata: { action, step: 1 } });
    markSeen();
    setOpen(false);
    if (action === "visite") navigate(TOUR_HREF);
  };
  const level = Math.max(1, Math.min(6, grade?.level || data.level || 1));
  const points = grade?.points ?? 0;
  const start = launchStartLine(level, points, level > 1 && grade ? nextGradeLine(grade) : null);

  return (
    <Dialog open={visible} onOpenChange={(o) => { if (!o) close("plus_tard"); }}>
      <DialogContent
        data-testid="keys-welcome"
        onOpenAutoFocus={(e) => { e.preventDefault(); nextRef.current?.focus({ preventScroll: true }); }}
        className="bottom-0 top-auto max-w-[460px] translate-y-0 gap-0 border-0 bg-transparent p-0 shadow-none sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 [&>button]:hidden"
      >
        <div className="flex flex-col items-center gap-3 rounded-t-[24px] bg-[#FBF6EC] px-6 pb-6 pt-6 text-center shadow-[0_-8px_28px_rgba(30,25,20,0.25)] sm:rounded-[24px] sm:px-8" style={{ paddingBottom: "max(24px, env(safe-area-inset-bottom))" }}>
          <span aria-hidden="true" className="-mt-2 h-1 w-10 rounded-full bg-[#DCCDB6] sm:hidden" />
          <div aria-hidden="true" className="flex items-end justify-center gap-1.5">
            <img src={emblemSrc(level <= 1 ? 2 : level, 320)} alt="" width={86} height={86} className="h-[86px] w-[86px] -rotate-[10deg] object-contain" />
            <img src="/cles/cartes/chien_garde.webp" alt="" width={70} height={70} className="mb-2 h-[70px] w-[70px] rotate-[4deg] rounded-lg bg-white object-contain p-1 shadow-[0_6px_14px_rgba(60,40,20,0.16)]" />
            <img src="/cles/timbres/auvergne_rhone_alpes.webp" alt="" width={62} height={62} className="h-[62px] w-[62px] -rotate-[4deg] object-contain" />
          </div>
          <p className="mt-1 text-[12px] font-bold uppercase tracking-[0.12em] text-[#8A5D3B]">{WELCOME_EYEBROW}</p>
          <DialogTitle className="font-heading text-[26px] font-semibold leading-tight text-foreground sm:text-[29px]" data-testid="keys-welcome-title">
            {launchTitle(formatFirstName(user?.firstName))}
          </DialogTitle>
          <DialogDescription className="text-[15.5px] leading-relaxed text-[#3D3A33]">{LAUNCH_LEAD}</DialogDescription>
          <p className="w-full rounded-[14px] bg-[#F1E6D4] px-3.5 py-2.5 text-[14.5px] leading-snug text-[#3D3A33]" data-testid="keys-welcome-start">{start}</p>
          <button
            ref={nextRef}
            type="button"
            onClick={() => close("visite")}
            className="mt-1 inline-flex min-h-[48px] w-full max-w-[340px] items-center justify-center gap-2.5 rounded-full bg-primary px-5 text-[15.5px] font-semibold text-primary-foreground shadow-[0_6px_14px_rgba(44,109,80,0.24)] hover:bg-primary/90"
            data-testid="keys-welcome-next"
          >
            <img src={ALMA} alt="" width={28} height={28} className="h-7 w-7 rounded-full" />
            {WELCOME_CTA}
          </button>
          <button type="button" onClick={() => close("plus_tard")} className="inline-flex min-h-11 items-center rounded-full px-2 text-sm font-medium text-muted-foreground underline underline-offset-4 hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40" data-testid="keys-welcome-later">
            Plus tard
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
