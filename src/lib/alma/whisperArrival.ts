/**
 * Que fait Alma quand elle a un mot à dire ?
 * Lot ALM14 : une bulle courte, au téléphone comme à l'ordinateur. La
 * conversation ne s'ouvre plus jamais d'elle-même. Sur une page sans bulle,
 * ou pendant une saisie, seul le point sur son portrait le signale.
 */
import { isAlmaBubbleHiddenOn } from "./bubbleVisibility";

export type WhisperArrival = "peek" | "badge_only";

/** Lot ALMA4 : 12 s (6 s avant), le temps de lire trois lignes et de répondre. */
export const ALMA_PEEK_DURATION_MS = 12000;

export function decideWhisperArrival(input: { pathname: string; formFieldFocused: boolean }): WhisperArrival {
  return input.formFieldFocused || isAlmaBubbleHiddenOn(input.pathname) ? "badge_only" : "peek";
}

export function isFormFieldFocused(): boolean {
  if (typeof document === "undefined") return false;
  const el = document.activeElement as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable === true;
}
