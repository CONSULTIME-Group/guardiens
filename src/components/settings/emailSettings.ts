import { supabase } from "@/integrations/supabase/client";

/**
 * Lot REG2 : une seule lecture et une seule écriture des emails « près de chez
 * vous » et « de la part de Guardiens » (table email_preferences, celle que
 * lisent les envois).
 */
export type SitRhythm = "immediate" | "weekly" | "none";
export type AidRhythm = "weekly" | "none";
export interface EmailSettings {
  tips: boolean;
  sits: SitRhythm;
  aid: AidRhythm;
  /** Résumé du matin : les annonces de la veille autour du domicile. */
  morning: boolean;
  radius: number;
}

export const HOME_RADII = [5, 15, 30, 50, 100] as const;

/** Une famille coupée depuis un email se lit « Jamais », l'état réel des envois. */
export function readEmailSettings(row: Record<string, any> | null | undefined): EmailSettings {
  if (!row) return { tips: true, sits: "immediate", aid: "weekly", morning: true, radius: 100 };
  const sits: SitRhythm = row.alert_emails === false ? "none" : row.sit_alert_frequency ?? "immediate";
  const aidOff = row.digest_emails === false || row.new_mission_digest === false || row.mutual_aid_frequency === "none";
  return {
    tips: row.product_emails !== false,
    sits,
    aid: aidOff ? "none" : "weekly",
    morning: row.nearby_daily_digest === true && row.digest_emails !== false && sits === "immediate",
    radius: row.nearby_daily_radius_km ?? 100,
  };
}

export async function fetchEmailSettings(userId: string): Promise<EmailSettings | null> {
  const { data, error } = await supabase.from("email_preferences")
    .select("product_emails, alert_emails, digest_emails, sit_alert_frequency, mutual_aid_frequency, new_mission_digest, nearby_daily_digest, nearby_daily_radius_km")
    .eq("user_id", userId).maybeSingle();
  return error ? null : readEmailSettings(data as Record<string, any> | null);
}

/**
 * Les huit valeurs partent toujours. Un argument absent n'est pas « inchangé »
 * dans upsert_my_email_preferences : la fonction le remplace par sa valeur de
 * départ (résumé rallumé, distance à 30 km). Constat du 30/12/2026.
 */
export function emailSettingsArgs(s: EmailSettings) {
  return {
    p_product: s.tips,
    p_alert: s.sits !== "none",
    // Le résumé du matin et l'email du mardi partagent cette famille.
    p_digest: s.aid !== "none" || s.sits !== "none",
    p_new_mission_digest: s.aid !== "none",
    p_nearby_daily_digest: s.sits === "immediate" && s.morning,
    p_nearby_daily_radius_km: s.radius,
    p_sit_alert_frequency: s.sits,
    p_mutual_aid_frequency: s.aid,
  };
}

export async function saveEmailSettings(next: EmailSettings): Promise<boolean> {
  const { error } = await supabase.rpc("upsert_my_email_preferences", emailSettingsArgs(next) as any);
  if (error) return false;
  // Lot ALR6 : garder une famille lève une ancienne désinscription totale.
  if (next.tips || next.sits !== "none" || next.aid !== "none") {
    const { error: liftError } = await supabase.rpc("lift_my_unsubscribe" as any);
    if (liftError) return false;
  }
  return true;
}

/**
 * Lot EML5 : le pixel lit ce réglage avant d'enregistrer une ouverture. Lu et
 * écrit à part ; null (lecture en échec) : la ligne ne s'affiche pas.
 */
export async function fetchOpenTracking(userId: string): Promise<boolean | null> {
  const { data, error } = await supabase.from("email_preferences").select("open_tracking").eq("user_id", userId).maybeSingle();
  return error || !data ? null : data.open_tracking !== false;
}

export async function saveOpenTracking(userId: string, value: boolean): Promise<boolean> {
  const { data, error } = await supabase.from("email_preferences").update({ open_tracking: value }).eq("user_id", userId).select("user_id");
  return !error && (data?.length ?? 0) > 0;
}
