/**
 * Lot ACC2 : change le rôle du membre connecté par les fonctions de la base.
 * Écrire profiles.role directement est refusé à un membre (prevent_profile_sensitive_self_update).
 * change_user_role ouvre le second espace, deactivate_my_space en retire un.
 */
import { supabase } from "@/integrations/supabase/client";
import type { MemberRole } from "@/lib/welcome";

export async function changeMyRole(userId: string, current: MemberRole | null, target: MemberRole): Promise<void> {
  if (current === target) return;
  if (current !== "both") {
    const { error } = await supabase.rpc("change_user_role", { p_user_id: userId, p_new_role: "both" });
    if (error) throw error;
  }
  if (target === "both") return;
  const { error } = await (supabase.rpc as any)("deactivate_my_space", { p_keep: target });
  if (error) throw error;
}
