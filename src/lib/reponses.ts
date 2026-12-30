/**
 * Lot PRF4 (31/12/2026, « go » de Jérémie sur les avant / après) : trois formulaires deviennent des phrases à
 * toucher. Leurs adresses ne changent pas : les emails, Alma et le tableau de bord y mènent déjà.
 */
import type { WordKey } from "@/lib/maPage";

export type AnswersView = "garder" | "facon" | "confier";
export interface AnswersTarget { view: AnswersView | "gouts"; word: WordKey | null }

const SITTER: Record<string, AnswersView> = { mobilite: "garder", mobility: "garder", profil: "facon", sitter: "facon" };
const SITTER_FOCUS: Record<string, AnswersTarget> = {
  availability: { view: "garder", word: "dispo" }, trips: { view: "facon", word: "transport" },
  presence: { view: "facon", word: "presence" }, interests: { view: "gouts", word: null },
};

/** Le focus l'emporte sur la rubrique : « ?section=profil&focus=trips » ouvre la question des trajets. */
export function answersTarget(params: URLSearchParams, guards: boolean): AnswersTarget | null {
  const section = params.get("section") ?? "";
  const focus = params.get("focus") ?? "";
  if (section === "rules" && !focus) return { view: "confier", word: null };
  if (!guards) return null;
  return SITTER_FOCUS[focus] ?? (!focus && SITTER[section] ? { view: SITTER[section], word: null } : null);
}

/** Les rubriques de l'ancien formulaire qui s'ouvrent désormais ici. */
export const isAnswersSection = (id: string): boolean => id in SITTER || id === "rules";
