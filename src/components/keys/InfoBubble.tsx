/**
 * Lot INF1 (20/12/2026, fiche claude/lots/inf1-infobulles-profil-public-20-decembre-2026.md) :
 * bulle d'explication commune du profil public. Même allure que la bulle du
 * « i » du grade (GradeInfoButton) : fond foncé, 300 px, coins arrondis.
 *
 * - Ouverture : clic, toucher, Entrée ou Espace ; survol sur un écran à pointeur
 *   fin (150 ms à l'ouverture, 200 ms à la fermeture, la bulle reste ouverte
 *   tant que la souris est dessus).
 * - Fermeture : Échap, toucher ailleurs, sortie du survol.
 * - Une seule bulle ouverte à la fois sur la page (événement INFO_BUBBLE_EVENT).
 */
import { useCallback, useEffect, useId, useRef, useState, type ReactElement, type ReactNode } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useMatchMedia } from "@/hooks/useMatchMedia";

export const INFO_BUBBLE_EVENT = "guardiens:info-bubble-open";
export const HOVER_OPEN_MS = 150;
export const HOVER_CLOSE_MS = 200;
const FINE_POINTER = "(hover: hover) and (pointer: fine)";

export const BUBBLE_CLASS = "w-[300px] max-w-[calc(100vw-24px)] rounded-2xl border-0 bg-foreground p-[18px] text-background shadow-lg";

/** En-tête de bulle, petites capitales. */
export function BubbleTitle({ children }: { children: ReactNode }) {
  return <p className="text-[12px] font-bold uppercase tracking-[0.08em] opacity-80">{children}</p>;
}

/** Texte de bulle. */
export function BubbleText({ children, first = false }: { children: ReactNode; first?: boolean }) {
  return <p className={`${first ? "" : "mt-2 "}text-[14px] leading-relaxed`}>{children}</p>;
}

export function InfoBubble({
  trigger,
  children,
  testId,
  align = "start",
  side,
  compact = false,
}: {
  /** Élément déclencheur, un bouton (ou un élément focusable) avec son aria-label. */
  trigger: ReactElement;
  children: ReactNode;
  testId?: string;
  align?: "start" | "center" | "end";
  side?: "top" | "right" | "bottom" | "left";
  /** Bulle à la largeur de son texte (un nom de commune). */
  compact?: boolean;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const fine = useMatchMedia(FINE_POINTER);
  const openTimer = useRef<number | null>(null);
  // Survol en cours et ouverture par le survol : un clic sur une bulle ouverte
  // au survol la garde ouverte, et le focus reste sur le déclencheur.
  const hovering = useRef(false);
  const byHover = useRef(false);
  const escaping = useRef(false);
  const closeTimer = useRef<number | null>(null);

  const clearTimers = () => {
    if (openTimer.current !== null) window.clearTimeout(openTimer.current);
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    openTimer.current = null;
    closeTimer.current = null;
  };

  const change = useCallback((next: boolean) => {
    if (!next) byHover.current = false;
    setOpen(next);
    if (next && typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent(INFO_BUBBLE_EVENT, { detail: id }));
    }
  }, [id]);

  // Une seule bulle ouverte à la fois.
  useEffect(() => {
    const onOther = (e: Event) => {
      if ((e as CustomEvent<string>).detail !== id) setOpen(false);
    };
    window.addEventListener(INFO_BUBBLE_EVENT, onOther);
    return () => window.removeEventListener(INFO_BUBBLE_EVENT, onOther);
  }, [id]);

  useEffect(() => () => clearTimers(), []);

  const hoverIn = () => {
    if (!fine) return;
    clearTimers();
    hovering.current = true;
    if (!open) openTimer.current = window.setTimeout(() => { byHover.current = true; change(true); }, HOVER_OPEN_MS);
  };
  const hoverOut = () => {
    if (!fine) return;
    hovering.current = false;
    clearTimers();
    closeTimer.current = window.setTimeout(() => setOpen(false), HOVER_CLOSE_MS);
  };
  // Un élément SVG n'est pas un bouton : Entrée et Espace ouvrent la bulle.
  const onKeyDown = (e: React.KeyboardEvent) => {
    if ((e.key === "Enter" || e.key === " ") && !(e.currentTarget instanceof HTMLButtonElement)) {
      e.preventDefault();
      change(!open);
    }
  };

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        clearTimers();
        // Clic sur le déclencheur d'une bulle ouverte au survol : elle reste.
        if (!next && fine && hovering.current && byHover.current && !escaping.current) {
          byHover.current = false;
          return;
        }
        escaping.current = false;
        change(next);
      }}
    >
      <PopoverTrigger asChild onMouseEnter={hoverIn} onMouseLeave={hoverOut} onKeyDown={onKeyDown}>
        {trigger}
      </PopoverTrigger>
      <PopoverContent
        align={align}
        side={side}
        className={compact ? `${BUBBLE_CLASS} w-auto min-w-[140px] px-4 py-3` : BUBBLE_CLASS}
        onMouseEnter={() => { if (fine) { hovering.current = true; clearTimers(); } }}
        onOpenAutoFocus={(e) => { if (byHover.current) e.preventDefault(); }}
        onEscapeKeyDown={() => { escaping.current = true; }}
        onMouseLeave={hoverOut}
        data-testid={testId}
      >
        {children}
      </PopoverContent>
    </Popover>
  );
}
