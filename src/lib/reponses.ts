/**
 * Lot PRF4 (31/12/2026, « go » de Jérémie sur les avant / après) : trois formulaires deviennent des phrases à
 * toucher. Leurs adresses ne changent pas : les emails, Alma et le tableau de bord y mènent déjà.
 * Lot PRF5 (31/12/2026, « go » à 6 h 56) : la maison et les animaux aussi.
 */
import type { WordKey } from "@/lib/maPage";

export type AnswersView = "garder" | "facon" | "confier" | "maison" | "animaux";
export interface AnswersTarget { view: AnswersView | "gouts"; word: WordKey | null }

const SITTER: Record<string, AnswersView> = { mobilite: "garder", mobility: "garder", profil: "facon", sitter: "facon" };
const OWNER: Record<string, AnswersView> = { rules: "confier", housing: "maison", animals: "animaux" };
const SITTER_FOCUS: Record<string, AnswersTarget> = {
  availability: { view: "garder", word: "dispo" }, trips: { view: "facon", word: "transport" },
  presence: { view: "facon", word: "presence" }, interests: { view: "gouts", word: null },
};

/** Le focus l'emporte sur la rubrique : « ?section=profil&focus=trips » ouvre la question des trajets. */
export function answersTarget(params: URLSearchParams, guards: boolean): AnswersTarget | null {
  const section = params.get("section") ?? "";
  const focus = params.get("focus") ?? "";
  if (section in OWNER && !focus) return { view: OWNER[section], word: null };
  if (!guards) return null;
  return SITTER_FOCUS[focus] ?? (!focus && SITTER[section] ? { view: SITTER[section], word: null } : null);
}

/** Les rubriques de l'ancien formulaire qui s'ouvrent désormais ici. */
export const isAnswersSection = (id: string): boolean => id in SITTER || id in OWNER;
