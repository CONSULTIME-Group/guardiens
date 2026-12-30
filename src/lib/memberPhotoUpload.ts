import { supabase } from "@/integrations/supabase/client";
import { compressAvatarFile } from "@/lib/compressImage";
import { validateAvatarFile } from "@/lib/validateAvatarFile";
import { photoFailureMessage, uploadFailureMetadata, type UploadFailureStage } from "@/lib/uploadFailure";
import { logger } from "@/lib/logger";
import { trackEvent } from "@/lib/analytics";

export type MemberPhotoSurface = "sitter_profile" | "owner_profile" | "top_bar" | "side_menu" | "application" | "apply_gate" | "arrival" | "onboarding";

export type MemberPhotoResult = { ok: true; url: string } | { ok: false; title: string; message: string };

/**
 * Lot PHOTO7 : un seul chemin pour la photo de profil (profil gardien, profil propriétaire, barre du haut,
 * candidature). Contrôle, compression, envoi, écriture du profil, puis score. Chaque échec laisse une trace.
 */
export async function uploadMemberPhoto(userId: string, file: File, surface: MemberPhotoSurface): Promise<MemberPhotoResult> {
  const fail = (stage: UploadFailureStage, error: unknown, message: string, title = "Photo de profil"): MemberPhotoResult => {
    logger.error("Member photo failed", { stage, error: String(error) });
    void trackEvent("avatar_upload_failed", { metadata: { ...uploadFailureMetadata(file, stage, error), surface } });
    return { ok: false, title, message };
  };

  const check = validateAvatarFile(file);
  if (check.ok === false) return fail("validate", check.reason, check.reason, "Photo refusée");

  let ready: File;
  try {
    ready = await compressAvatarFile(file);
  } catch (error) {
    return fail("compress", error, photoFailureMessage(error, "Impossible de traiter cette image."));
  }

  const path = `${userId}/avatar-${Date.now()}.${ready.name.split(".").pop() || "jpg"}`;
  const { error } = await supabase.storage.from("avatars").upload(path, ready, { upsert: false, contentType: ready.type });
  if (error) return fail("upload", error, "L'envoi de la photo a échoué. Réessayez dans un instant.");

  const url = supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl;
  const { error: updateError } = await supabase.from("profiles").update({ avatar_url: url }).eq("id", userId);
  if (updateError) return fail("persist", updateError, "Photo envoyée mais non sauvegardée. Réessayez dans un instant.");

  const { error: scoreError } = await supabase.rpc("calculate_profile_completion", { p_user_id: userId });
  if (scoreError) logger.error("Profile completion refresh failed", { error: String(scoreError) });
  void trackEvent("avatar_saved", { metadata: { surface } });
  return { ok: true, url };
}
