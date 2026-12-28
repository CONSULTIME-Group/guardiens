/**
 * Lot ALM4 (25/12/2026, maquette https://claude.ai/artifact/7LH4aAreztrc1QiUf91EBD,
 * « ok go » de Jérémie) : « Me rendre disponible » d'un toucher, proposé par
 * Alma sur l'accueil du téléphone et dans la conversation. Alma propose, le
 * membre touche, l'écriture part avec ses propres droits.
 */
import { supabase } from "@/integrations/supabase/client";
import { trackEvent } from "@/lib/analytics";
import { patchMyProfileCache } from "@/lib/myProfile";
import { MIN_COMPLETION_TO_APPLY } from "@/hooks/useAccessLevel";

/** Motif posé par alma-chat (computeNextAction) : la bulle affiche le geste au lieu d'un lien. */
export const AVAILABILITY_GESTURE_REASON = "geste_disponible";
export type AvailabilityGestureSource = "alma_accueil" | "alma_conversation";

export const AVAILABILITY_GESTURE_COPY = {
  invite: "Envie de garder une maison\u00a0? Un geste, et les propriétaires peuvent vous inviter.",
  title: "Vous rendre disponible",
  text: "Un badge vert s'ajoute à votre fiche, et les propriétaires peuvent vous inviter à garder chez eux.",
  yes: "Oui, me rendre disponible",
  later: "Plus tard",
  doneTitle: "Vous êtes disponible",
  done: "Votre fiche porte le badge vert, et les propriétaires peuvent vous inviter.",
  undo: "Annuler",
  laterReply: "Entendu. Le bouton reste ici, dans votre conversation.",
  resume: "Finalement, oui",
  error: "Impossible de mettre à jour votre disponibilité. Réessayez dans un instant.",
} as const;

/** Vrai seulement quand la ligne du membre a bien changé (Supabase ne lève pas d'exception). */
export async function setMyAvailability(userId: string, next: boolean, source: AvailabilityGestureSource): Promise<boolean> {
  try {
    const { data, error } = await supabase
      .from("sitter_profiles")
      .update({ is_available: next })
      .eq("user_id", userId)
      .select("user_id");
    if (error || !data?.length) return false;
  } catch {
    return false;
  }
  patchMyProfileCache(userId, { is_available: next }, "my-sitter-profile");
  void trackEvent("sitter_availability_toggled", { source, metadata: { on: next, source } });
  return true;
}

/** « Plus tard » sur l'accueil : silence de 30 jours sur cet appareil. */
export const AVAILABILITY_SNOOZE_DAYS = 30;
const snoozeKey = (userId: string) => `guardiens:alma-dispo-plus-tard:${userId}`;

export function isAvailabilitySnoozed(userId: string, now = Date.now()): boolean {
  try {
    const at = Number(localStorage.getItem(snoozeKey(userId)));
    return at > 0 && now - at < AVAILABILITY_SNOOZE_DAYS * 86_400_000;
  } catch {
    return false;
  }
}

export function snoozeAvailability(userId: string, now = Date.now()): void {
  try { localStorage.setItem(snoozeKey(userId), String(now)); } catch { /* facultatif */ }
}

/**
 * L'invitation de l'accueil : un gardien indisponible, dont la fiche paraît
 * déjà dans la recherche, qui garde Alma affichée et sans garde en vue.
 */
export function canInviteToAvailability(i: {
  isAvailable: boolean;
  profileCompletion: number | null | undefined;
  almaHidden: boolean;
  opening: boolean;
  hasGuard: boolean;
  snoozed: boolean;
}): boolean {
  return !i.isAvailable && (i.profileCompletion ?? 0) >= MIN_COMPLETION_TO_APPLY
    && !i.almaHidden && !i.opening && !i.hasGuard && !i.snoozed;
}
