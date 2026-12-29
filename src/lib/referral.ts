/**
 * Lot PAR1 (29/12/2026) : le code d'un lien d'invitation (?ref=), gardé le temps de l'onglet.
 * Inscription par email : il part dans les métadonnées et la base rattache le filleul.
 * Inscription par Google : il est relu au retour, une fois la session ouverte.
 */
import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/lib/logger";

export const REFERRAL_KEY = "guardiens_ref";

export function readReferralCode(): string | null {
  try {
    const v = sessionStorage.getItem(REFERRAL_KEY)?.trim().toLowerCase() ?? "";
    return /^[a-z0-9-]{4,40}$/.test(v) ? v : null;
  } catch {
    return null;
  }
}

export function clearReferralCode(): void {
  try { sessionStorage.removeItem(REFERRAL_KEY); } catch { /* stockage indisponible */ }
}

/** Au retour de Google, pour un compte tout neuf. En cas de panne, le code reste pour la prochaine session. */
export async function linkPendingReferral(): Promise<void> {
  const code = readReferralCode();
  if (!code) return;
  const { data, error } = await supabase.rpc("link_referral", { p_code: code });
  if (error) {
    logger.error("Referral linking error", { err: error.message });
    return;
  }
  clearReferralCode();
  const res = data as { ok?: boolean; raison?: string } | null;
  if (!res?.ok) logger.warn("Referral linking refused", { reason: res?.raison });
}
