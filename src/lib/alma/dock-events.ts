import { useSyncExternalStore } from "react";

export const ALMA_OPEN_DOCK_EVENT = "alma:open-dock";

/** Lot ALM14 : d'où le membre a ouvert Alma. */
export type AlmaEntryOrigin = "header" | "menu" | "home" | "thread" | "card";

export interface AlmaDockOpenDetail {
  subject?: string;
  instantLine?: string;
  readyReplies?: string[];
  trigger?: HTMLElement | null;
  origin?: AlmaEntryOrigin;
  /** Exemple montré dans le champ. */
  placeholder?: string;
}

// La conversation se monte après l'affichage de la page : un geste plus rapide qu'elle l'attend ici.
let pending: AlmaDockOpenDetail | null = null;
let listening = false;

export function setAlmaDockListening(on: boolean): void {
  listening = on;
}

export function takePendingAlmaOpen(): AlmaDockOpenDetail | null {
  const detail = pending;
  pending = null;
  return detail;
}

export function openAlmaDock(detail: AlmaDockOpenDetail = {}): void {
  if (!listening) pending = detail;
  window.dispatchEvent(
    new CustomEvent<AlmaDockOpenDetail>(ALMA_OPEN_DOCK_EVENT, { detail }),
  );
}

// Lot ALM16 : elle a un mot à dire. Un point sur son portrait, rien ne s'ouvre.
let hasWord = false;
const wordListeners = new Set<() => void>();

export function setAlmaHasWord(on: boolean): void {
  if (hasWord === on) return;
  hasWord = on;
  wordListeners.forEach((l) => l());
}

export function useAlmaHasWord(): boolean {
  return useSyncExternalStore(
    (l) => { wordListeners.add(l); return () => { wordListeners.delete(l); }; },
    () => hasWord,
    () => false,
  );
}

// Conversation ouverte : les fenêtres qui s'ouvrent d'elles-mêmes attendent sa fermeture.
let panelOpen = false;
const panelListeners = new Set<() => void>();

export function setAlmaPanelOpen(open: boolean): void {
  if (panelOpen === open) return;
  panelOpen = open;
  panelListeners.forEach((l) => l());
}

export function useAlmaPanelOpen(): boolean {
  return useSyncExternalStore(
    (l) => { panelListeners.add(l); return () => { panelListeners.delete(l); }; },
    () => panelOpen,
    () => false,
  );
}
