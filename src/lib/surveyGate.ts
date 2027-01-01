/**
 * Lot ENQ1c (22/12/2026) : l'enquête vit à la racine du site (toutes les pages
 * d'un membre connecté), les autres fenêtres d'accueil vivent dans AppLayout.
 * Ce petit relais leur dit qui passe en premier.
 * - onboarding : AppLayout montre la modale d'arrivée, l'enquête attend ;
 * - active : l'enquête décide si elle s'ouvre, ou elle est ouverte, les
 *   fenêtres d'avis Trustpilot et du jeu attendent.
 */
import { useSyncExternalStore } from "react";

interface SurveyGate { onboarding: boolean; active: boolean }

let state: SurveyGate = { onboarding: false, active: false };
const listeners = new Set<() => void>();
const SERVER: SurveyGate = { onboarding: false, active: false };

export function setSurveyGate(patch: Partial<SurveyGate>): void {
  const next = { ...state, ...patch };
  if (next.onboarding === state.onboarding && next.active === state.active) return;
  state = next;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function useSurveyGate(): SurveyGate {
  return useSyncExternalStore(subscribe, () => state, () => SERVER);
}
