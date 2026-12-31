import { useRef, useState, type ChangeEvent } from "react";
import { useTranslation } from "@/i18n/react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { trackEvent } from "@/lib/analytics";
import { compressGalleryFile } from "@/lib/compressImage";
import { uploadFailureMetadata, type UploadFailureStage } from "@/lib/uploadFailure";
import { safeUUID } from "@/lib/uuid";

/** La photo d'un animal : réduite, envoyée, puis enregistrée. Un échec se dit, et se mesure sans le contenu. */
export function usePetPhoto(userId: string, onReady: (url: string) => Promise<unknown>) {
  const { t } = useTranslation();
  const input = useRef<HTMLInputElement>(null);
  const [sending, setSending] = useState(false);
  const onChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const fail = (stage: UploadFailureStage, error: unknown) => {
      void trackEvent("pet_photo_upload_failed", { metadata: uploadFailureMetadata(file, stage, error) });
      toast.error(t("upload.photo_failed"));
    };
    setSending(true);
    try {
      let small: File;
      try { small = await compressGalleryFile(file); } catch (error) { fail("compress", error); return; }
      const path = `${userId}/pets/${safeUUID()}.${small.name.split(".").pop() || "jpg"}`;
      const { error } = await supabase.storage.from("property-photos").upload(path, small, { contentType: small.type || undefined });
      if (error) { fail("upload", error); return; }
      await onReady(supabase.storage.from("property-photos").getPublicUrl(path).data.publicUrl);
    } finally {
      setSending(false);
    }
  };
  return { sending, choose: () => input.current?.click(), field: { ref: input, type: "file", accept: "image/*", hidden: true, onChange } as const };
}
