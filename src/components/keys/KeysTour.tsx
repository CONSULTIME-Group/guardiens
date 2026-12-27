/**
 * Lot LANC1 (13/12/2026, maquettes « Lancement du 13/12 », « Ok go » de
 * Jérémie) : visite guidée du centre de récompenses, commentée par Alma.
 * Chaque bloc est mis en lumière tour à tour, le reste de la page assombri.
 * Au téléphone la bulle se pose en bas, à l'ordinateur à côté du bloc.
 * Lancée par ?visite=1 (fenêtre d'annonce, email) ou par « Revoir la visite ».
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useSearchParams } from "@/lib/router-compat";
import { trackEvent } from "@/lib/analytics";
import {
  TOUR_BACK, TOUR_DONE, TOUR_END_STAY, TOUR_END_TEXT, TOUR_END_TITLE, TOUR_EYEBROW, TOUR_NEXT, TOUR_PARAM, TOUR_SKIP,
  bubblePlacement, presentSteps, spotlightRect, tourEndAction, tourSteps,
} from "@/lib/keysTour";

const ALMA = "/alma.png";
const MOBILE_QUERY = "(max-width: 767px)";
export const TOUR_START_EVENT = "guardiens:keys-tour";

const NO_STEPS: ReturnType<typeof presentSteps> = [];

type Rect = { top: number; left: number; width: number; height: number };

function prefersReducedMotion(): boolean {
  try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch { return false; }
}

/** Relance depuis un bouton de la page. */
export function startKeysTour() {
  window.dispatchEvent(new CustomEvent(TOUR_START_EVENT));
}

/** onStart : la page déplie ses blocs avant que la visite ne cherche ses étapes. */
export default function KeysTour({ level, ready, onStart }: { level: number; ready: boolean; onStart?: () => void }) {
  const [params, setParams] = useSearchParams();
  const [active, setActive] = useState(false);
  const [index, setIndex] = useState(0);
  const [ended, setEnded] = useState(false);
  const [rect, setRect] = useState<Rect | null>(null);
  const [viewport, setViewport] = useState({ w: 0, h: 0, mobile: false });
  const bubbleRef = useRef<HTMLDivElement | null>(null);
  const nextRef = useRef<HTMLButtonElement | null>(null);
  const [bubbleH, setBubbleH] = useState(260);
  const sourceRef = useRef<string>("page");

  // Lot CLE16 : les étapes se lisent une fois la page à l'écran, blocs dépliés compris (null : pas encore lues).
  const [found, setFound] = useState<ReturnType<typeof presentSteps> | null>(null);
  useLayoutEffect(() => {
    setFound(active ? presentSteps(tourSteps(level), (s) => !!document.querySelector(s)) : null);
  }, [active, level]);
  const steps = found ?? NO_STEPS;

  const start = useCallback((source: string) => {
    sourceRef.current = source;
    onStart?.();
    setIndex(0);
    setEnded(false);
    setActive(true);
    void trackEvent("keys_tour_started", { metadata: { source } });
  }, [onStart]);

  // ?visite=1 : lancée par la fenêtre d'annonce ou l'email, une fois la page prête.
  useEffect(() => {
    if (!ready || active || params.get(TOUR_PARAM) !== "1") return;
    const source = params.get("utm_source") === "email" ? "email" : "annonce";
    // Le paramètre se retire après le départ : le retirer avant relancerait cet effet et annulerait le minuteur.
    const t = window.setTimeout(() => {
      start(source);
      const next = new URLSearchParams(params);
      next.delete(TOUR_PARAM);
      setParams(next, { replace: true });
    }, 350);
    return () => window.clearTimeout(t);
  }, [ready, active, params, setParams, start]);

  useEffect(() => {
    const onStart = () => start("relance");
    window.addEventListener(TOUR_START_EVENT, onStart);
    return () => window.removeEventListener(TOUR_START_EVENT, onStart);
  }, [start]);

  const step = steps[index];
  const total = steps.length;

  const measure = useCallback(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const mobile = (() => { try { return window.matchMedia(MOBILE_QUERY).matches; } catch { return vw < 768; } })();
    setViewport({ w: vw, h: vh, mobile });
    if (!step) { setRect(null); return; }
    const el = document.querySelector(step.target);
    if (!el) { setRect(null); return; }
    const r = el.getBoundingClientRect();
    setRect({ top: r.top, left: r.left, width: r.width, height: r.height });
  }, [step]);

  // Amène le bloc à l'écran : en haut au téléphone, avec une marge à l'ordinateur.
  useLayoutEffect(() => {
    if (!active || ended || !step) return;
    const el = document.querySelector(step.target) as HTMLElement | null;
    if (!el) return;
    const mobile = (() => { try { return window.matchMedia(MOBILE_QUERY).matches; } catch { return false; } })();
    const offset = mobile ? 72 : 96;
    const bring = (behavior: ScrollBehavior) => {
      const target = document.querySelector(step.target) as HTMLElement | null;
      if (!target) return;
      const top = target.getBoundingClientRect().top;
      // Lot LANC1b : la page peut encore se construire au premier passage
      // (images, blocs lus après coup) ; on recadre tant que le bloc est loin.
      if (Math.abs(top - offset) > 24) window.scrollTo({ top: Math.max(0, top + window.scrollY - offset), behavior });
    };
    bring(prefersReducedMotion() ? "auto" : "smooth");
    void trackEvent("keys_tour_step", { metadata: { step: index + 1, key: step.key } });
    const t1 = window.setTimeout(measure, 60);
    const t2 = window.setTimeout(() => { bring("auto"); measure(); }, 650);
    const t3 = window.setTimeout(() => { bring("auto"); measure(); }, 1400);
    return () => { window.clearTimeout(t1); window.clearTimeout(t2); window.clearTimeout(t3); };
  }, [active, ended, step, index, measure]);

  useEffect(() => {
    if (!active) return;
    const on = () => measure();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, [active, measure]);

  useLayoutEffect(() => {
    if (bubbleRef.current) setBubbleH(bubbleRef.current.offsetHeight);
  });

  useEffect(() => {
    if (active) nextRef.current?.focus({ preventScroll: true });
  }, [active, index, ended]);

  // Une visite ouverte sans aucun bloc présent ne montre rien.
  useEffect(() => {
    if (active && !ended && found && total === 0) setActive(false);
  }, [active, ended, found, total]);

  const finish = useCallback((completed: boolean) => {
    void trackEvent("keys_tour_done", { metadata: { completed, step: index + 1, source: sourceRef.current } });
    if (completed) { setEnded(true); return; }
    setActive(false);
  }, [index]);

  const next = useCallback(() => {
    if (index + 1 >= total) finish(true);
    else setIndex((i) => i + 1);
  }, [index, total, finish]);
  const back = useCallback(() => setIndex((i) => Math.max(0, i - 1)), []);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); if (ended) setActive(false); else finish(false); }
      else if (!ended && e.key === "ArrowRight") { e.preventDefault(); next(); }
      else if (!ended && e.key === "ArrowLeft") { e.preventDefault(); back(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, ended, next, back, finish]);

  if (!active || typeof document === "undefined") return null;

  const endAction = tourEndAction(level);
  const goEnd = () => {
    setActive(false);
    const el = document.querySelector(endAction.target) as HTMLElement | null;
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 88;
      window.scrollTo({ top: Math.max(0, y), behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
    void trackEvent("keys_tour_end_clicked", { metadata: { target: endAction.target } });
  };

  if (ended) {
    return createPortal(
      <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[rgba(29,27,22,0.58)] px-4" data-testid="keys-tour-end">
        <section role="dialog" aria-modal="true" aria-labelledby="keys-tour-end-title" className="flex w-full max-w-[400px] flex-col items-center gap-3 rounded-[22px] bg-[#FBF6EC] px-6 pb-5 pt-6 text-center shadow-[0_12px_30px_rgba(30,25,20,0.3)]">
          <img src={ALMA} alt="" width={72} height={72} className="h-[72px] w-[72px] rounded-full" />
          <h2 id="keys-tour-end-title" className="font-heading text-[26px] font-semibold leading-tight text-foreground">{TOUR_END_TITLE}</h2>
          <p className="text-[15.5px] leading-relaxed text-[#3D3A33]">{TOUR_END_TEXT}</p>
          <button ref={nextRef} type="button" onClick={goEnd} className="mt-1 inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-primary px-5 text-[15.5px] font-semibold text-primary-foreground hover:bg-primary/90" data-testid="keys-tour-end-action">
            {endAction.label}
          </button>
          <button type="button" onClick={() => setActive(false)} className="inline-flex min-h-11 items-center px-2 text-[14.5px] text-muted-foreground underline underline-offset-4">
            {TOUR_END_STAY}
          </button>
        </section>
      </div>,
      document.body,
    );
  }

  if (!step) return null;

  const { w: vw, h: vh, mobile } = viewport;
  const bw = Math.min(380, vw - 32);
  let spot = rect && vw ? spotlightRect(rect, vw, vh, bubbleH, mobile) : null;
  let place = spot && !mobile ? bubblePlacement(spot, vw, vh, bw, bubbleH) : null;
  // Lot LANC1b : bloc plus haut que l'écran à l'ordinateur, la zone éclairée
  // s'arrête au-dessus de la bulle au lieu de passer dessous.
  if (rect && spot && place?.side === "inside") {
    spot = spotlightRect(rect, vw, vh, bubbleH + 16, true);
    place = bubblePlacement(spot, vw, vh, bw, bubbleH);
  }

  const dots = (
    <span aria-hidden="true" className="inline-flex items-center gap-[5px]">
      {steps.map((s, k) => (
        <span key={s.key} className="h-1.5 rounded-full" style={{ width: k === index ? 18 : 6, background: k <= index ? "#2C6D50" : "#DCCDB6" }} />
      ))}
    </span>
  );

  const bubble = (
    <div
      ref={bubbleRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="keys-tour-title"
      aria-describedby="keys-tour-text"
      data-testid="keys-tour-bubble"
      data-step={step.key}
      className={`flex flex-col gap-2.5 bg-[#FBF6EC] px-5 pb-[22px] pt-5 ${mobile ? "fixed inset-x-0 bottom-[var(--cookie-banner-h,0px)] rounded-t-[24px] shadow-[0_-8px_28px_rgba(30,25,20,0.28)]" : "fixed rounded-[20px] shadow-[0_12px_30px_rgba(30,25,20,0.3)]"}`}
      style={mobile ? { paddingBottom: "max(22px, env(safe-area-inset-bottom))" } : { width: bw, top: place?.top ?? 24, left: place?.left ?? 24 }}
    >
      <div className="flex items-center gap-3">
        <img src={ALMA} alt="" width={44} height={44} className="h-11 w-11 shrink-0 rounded-full" />
        <div className="flex flex-1 flex-col gap-1">
          <span className="text-[12px] font-bold uppercase tracking-[0.1em] text-[#8A5D3B]">{TOUR_EYEBROW(index + 1, total)}</span>
          {dots}
        </div>
      </div>
      <h2 id="keys-tour-title" className="font-heading text-[23px] font-semibold leading-tight text-foreground">{step.title}</h2>
      <p id="keys-tour-text" aria-live="polite" className="text-[15.5px] leading-relaxed text-[#3D3A33]">{step.text}</p>
      <div className="mt-1.5 flex items-center justify-between gap-2.5">
        <button type="button" onClick={() => finish(false)} className="inline-flex min-h-11 items-center px-1 text-[14.5px] text-muted-foreground underline underline-offset-4" data-testid="keys-tour-skip">
          {TOUR_SKIP}
        </button>
        <span className="inline-flex gap-2">
          {index > 0 && (
            <button type="button" onClick={back} className="inline-flex min-h-[46px] items-center rounded-full border-[1.5px] border-[#D9C7B0] px-4 font-semibold text-foreground" data-testid="keys-tour-back">
              {TOUR_BACK}
            </button>
          )}
          <button ref={nextRef} type="button" onClick={next} className="inline-flex min-h-[46px] items-center rounded-full bg-primary px-[22px] font-semibold text-primary-foreground shadow-[0_6px_14px_rgba(44,109,80,0.24)] hover:bg-primary/90" data-testid="keys-tour-next">
            {index + 1 >= total ? TOUR_DONE : TOUR_NEXT}
          </button>
        </span>
      </div>
    </div>
  );

  return createPortal(
    <div className="fixed inset-0 z-[80]" data-testid="keys-tour">
      {/* Le voile arrête les clics sur la page pendant la visite. */}
      <div aria-hidden="true" className="absolute inset-0" style={spot ? undefined : { background: "rgba(29,27,22,0.64)" }} />
      {spot && (
        <div
          aria-hidden="true"
          data-testid="keys-tour-spotlight"
          className="pointer-events-none fixed rounded-[24px] transition-all duration-300 motion-reduce:transition-none"
          style={{ top: spot.top, left: spot.left, width: spot.width, height: spot.height, boxShadow: "0 0 0 3000px rgba(29,27,22,0.64)", outline: "3px solid #E8C77A" }}
        />
      )}
      {bubble}
    </div>,
    document.body,
  );
}
