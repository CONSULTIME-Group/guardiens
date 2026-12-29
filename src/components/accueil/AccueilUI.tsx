/** Lot ACC1 : briques des écrans du nouvel accueil (maquettes v5, téléphone et ordinateur). */
import { useEffect, useRef, type ReactNode } from "react";
import Head from "@/components/seo/Head";
import { useHideBottomNav } from "@/components/layout/ChromeVisibility";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/analytics";
import { seasonalArt, seasonalEmptyArt } from "@/lib/seasonDressing";
import "./accueil.css";

export const ART = {
  banc: new URL("../../assets/accueil/f-banc.webp", import.meta.url).href,
  courses: new URL("../../assets/accueil/f-courses.webp", import.meta.url).href,
  ensemble: new URL("../../assets/accueil/f-ensemble.webp", import.meta.url).href,
  fauteuil: new URL("../../assets/accueil/f-fauteuil.webp", import.meta.url).href,
  jardin: new URL("../../assets/accueil/f-jardinier.webp", import.meta.url).href,
  jeux: new URL("../../assets/accueil/f-jeux.webp", import.meta.url).href,
  marche: new URL("../../assets/accueil/f-marche.webp", import.meta.url).href,
  chat: new URL("../../assets/accueil/f-nourrir.webp", import.meta.url).href,
  portail: new URL("../../assets/accueil/f-portail.webp", import.meta.url).href,
  cles: new URL("../../assets/aquarelles/accueil-rencontre-880.webp", import.meta.url).href,
  clesPetit: new URL("../../assets/aquarelles/accueil-rencontre-440.webp", import.meta.url).href,
  jeremie: new URL("../../assets/auteur-jeremie-224.webp", import.meta.url).href,
  elisa: new URL("../../assets/auteur-elisa-224.webp", import.meta.url).href,
  arrivee: () => seasonalArt("arrivee", new URL("../../assets/aquarelles/final-arrivee-450.webp", import.meta.url).href),
  sortie: () => seasonalArt("sorties", new URL("../../assets/accueil/f-jeux.webp", import.meta.url).href),
  balade: () => seasonalArt("balades", new URL("../../assets/accueil/f-marche.webp", import.meta.url).href),
  chalet: () => seasonalArt("gardes", new URL("../../assets/aquarelles/univers-gardes-320.webp", import.meta.url).href),
  calendrier: () => seasonalEmptyArt("emptyCalendar")?.src ?? new URL("../../assets/aquarelles/es-vide-calendrier-384.webp", import.meta.url).href,
  lettre: () => seasonalEmptyArt("heartBookmark")?.src ?? new URL("../../assets/aquarelles/es-vide-lettre-384.webp", import.meta.url).href,
  chatDort: () => seasonalEmptyArt("sleepingCat")?.src ?? new URL("../../assets/aquarelles/es-vide-chat-384.webp", import.meta.url).href,
  depart: () => seasonalEmptyArt("sitterReady")?.src ?? new URL("../../assets/aquarelles/es-vide-depart-gardien-384.webp", import.meta.url).href,
} as const;

/** Mesure par écran : vu une fois, terminé au clic. */
export function trackAccueil(kind: "viewed" | "completed", step: string, extra: Record<string, unknown> = {}) {
  void trackEvent(kind === "viewed" ? "arrival_step_viewed" : "arrival_step_completed", { source: "arrival_v3", metadata: { step: `A-${step}`, ...extra } });
}
export function useAccueilViewed(step: string, ready = true) {
  const seen = useRef<string | null>(null);
  useEffect(() => {
    if (!ready || seen.current === step) return;
    seen.current = step;
    trackAccueil("viewed", step);
  }, [step, ready]);
}

export function AccueilShell({ step, title, onBack, right, children, foot, centerFoot = false }: {
  /** Repère de l'écran : à chaque changement, la page remonte et le titre reçoit le focus. */
  step: string; title: string; onBack?: (() => void) | null; right?: string | null; children: ReactNode; foot?: ReactNode; centerFoot?: boolean | "side";
}) {
  useHideBottomNav(true);
  const root = useRef<HTMLElement>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    try { window.scrollTo(0, 0); } catch { /* hors navigateur */ }
    const h = root.current?.querySelector("h1");
    if (h) { h.setAttribute("tabindex", "-1"); (h as HTMLElement).focus({ preventScroll: true }); }
  }, [step]);
  return (
    <main ref={root} className="acc" data-testid={`accueil-${step}`}>
      <Head><title>{`${title} | Guardiens`}</title><meta name="robots" content="noindex, nofollow" /></Head>
      <header className="acc-head">
        {onBack ? (
          <button type="button" className="acc-back justify-self-start lg:min-w-0 lg:underline lg:underline-offset-4" onClick={onBack} aria-label="Revenir">
            <svg className="lg:hidden" aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
            <span className="hidden lg:inline" aria-hidden="true">Revenir</span>
          </button>
        ) : <span />}
        <span className="acc-logo"><span style={{ color: "var(--acc-green)" }}>g</span>uardiens</span>
        <span className="acc-head-right">{right}</span>
      </header>
      <div className="acc-body">{children}</div>
      {foot && <div className="acc-foot" data-center={centerFoot === "side" ? "side" : centerFoot ? "true" : undefined}>{foot}</div>}
      <div className="acc-snow" aria-hidden="true" />
    </main>
  );
}

export function MainButton({ children, onClick, disabled, busy }: { children: ReactNode; onClick: () => void; disabled?: boolean; busy?: boolean }) {
  return <Button type="button" size="xl" onClick={onClick} disabled={disabled || busy} aria-busy={busy || undefined}>{children}</Button>;
}
export const TextButton = ({ children, onClick, disabled }: { children: ReactNode; onClick: () => void; disabled?: boolean }) => (
  <button type="button" className="acc-link" onClick={onClick} disabled={disabled}>{children}</button>
);

const Check = ({ size = 15 }: { size?: number }) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
);

export function Chip({ on, onClick, children, radio = false }: { on: boolean; onClick: () => void; children: ReactNode; radio?: boolean }) {
  return (
    <button type="button" className="acc-chip" onClick={onClick} {...(radio ? { role: "radio", "aria-checked": on } : { "aria-pressed": on })}>
      {on && <Check />}<span>{children}</span>
    </button>
  );
}

/** Question à choix, unique ou multiple. */
export function ChipQuestion({ id, label, options, value, onPick, multiple = false }: {
  id: string; label: string; options: ReadonlyArray<{ value: string; label: string }>; value: readonly string[]; onPick: (v: string) => void; multiple?: boolean;
}) {
  return (
    <div>
      <h2 id={`${id}-t`} className="acc-sub">{label}</h2>
      <div role={multiple ? "group" : "radiogroup"} aria-labelledby={`${id}-t`} className="acc-chips">
        {options.map((o) => <Chip key={o.value} radio={!multiple} on={value.includes(o.value)} onClick={() => onPick(o.value)}>{o.label}</Chip>)}
      </div>
    </div>
  );
}

export function WishRow({ art, title, text, effect, on, onToggle }: { art: string; title: string; text: string; effect: string; on: boolean; onToggle: () => void }) {
  return (
    <label className="acc-wish" data-on={on ? "true" : "false"}>
      <input type="checkbox" checked={on} onChange={onToggle} aria-label={`${title}. ${on ? effect : text}`} />
      <img src={art} alt="" aria-hidden="true" />
      <span className="min-w-0 flex-1"><span className="acc-wish-title">{title}</span><span className="acc-wish-text">{on ? effect : text}</span></span>
      <span className="acc-round" aria-hidden="true">{on && <Check />}</span>
    </label>
  );
}

export function OfferRow({ art, title, text, onClick }: { art: string; title: string; text: string; onClick: () => void }) {
  return (
    <button type="button" className="acc-row" onClick={onClick}>
      <img src={art} alt="" aria-hidden="true" />
      <span className="min-w-0 flex-1"><b>{title}</b><small>{text}</small></span>
      <span aria-hidden="true" style={{ color: "var(--acc-green)", fontSize: 20 }}>→</span>
    </button>
  );
}

export const Founders = ({ size = 72 }: { size?: number }) => (
  <div className="flex">
    <img src={ART.elisa} alt="Elisa" width={size} height={size} className="rounded-full object-cover ring-[3px] ring-[#FAF8F5]" style={{ width: size, height: size }} />
    <img src={ART.jeremie} alt="Jérémie" width={size} height={size} className="-ml-3 rounded-full object-cover ring-[3px] ring-[#FAF8F5]" style={{ width: size, height: size }} />
  </div>
);

export const SaveFailed = ({ show }: { show: boolean }) => show
  ? <p role="alert" className="mt-4 text-destructive">L'enregistrement n'a pas abouti. Vos réponses sont gardées à l'écran, réessayez.</p> : null;
