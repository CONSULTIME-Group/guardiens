import { Suspense, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { lazyWithRetry } from "@/lib/lazyWithRetry";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { trackEvent } from "@/lib/analytics";
import { photoFailureMessage, uploadFailureMetadata } from "@/lib/uploadFailure";
import { validateAvatarFile } from "@/lib/validateAvatarFile";
import { prepareCropSource } from "@/lib/compressImage";
import { uploadMemberPhoto, type MemberPhotoSurface } from "@/lib/memberPhotoUpload";

const PhotoCropDialog = lazyWithRetry(() => import("./PhotoCropDialog"), "PhotoCropDialog");

/**
 * Lot PHOTO7 : choisir, cadrer, enregistrer. `node` doit être rendu par l'appelant (sélecteur de fichier et
 * fenêtre). Sans `save`, la photo part par le chemin commun puis le compte est relu. `keepAccount` laisse
 * l'appelant relire le compte plus tard : une relecture recharge la page derrière un formulaire ouvert.
 */
export function useMemberPhoto(surface: MemberPhotoSurface, options: { save?: (file: File) => Promise<string | null>; onSaved?: (url: string) => void; keepAccount?: boolean } = {}) {
  const { user, refreshProfile } = useAuth();
  const { toast } = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [source, setSource] = useState<HTMLCanvasElement | null>(null);
  const [preparing, setPreparing] = useState(false);

  const open = async (file: File, kind: "new" | "recrop") => {
    setPreparing(true);
    try {
      setSource(await prepareCropSource(file));
      void trackEvent("avatar_crop_opened", { metadata: { surface, kind } });
    } catch (error) {
      void trackEvent("avatar_upload_failed", { metadata: { ...uploadFailureMetadata(file, "read", error), surface } });
      toast({ variant: "destructive", title: "Photo de profil", description: photoFailureMessage(error, "Impossible d'ouvrir cette image. Essayez avec une autre.") });
    } finally {
      setPreparing(false);
    }
  };

  const picked = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.currentTarget.files?.[0];
    e.currentTarget.value = "";
    if (!file) return;
    void trackEvent("avatar_file_selected", { metadata: { ext: file.name.split(".").pop()?.toLowerCase() || "unknown", size_kb: Math.round(file.size / 1024), surface } });
    const check = validateAvatarFile(file);
    if (check.ok === false) {
      void trackEvent("avatar_upload_failed", { metadata: { ...uploadFailureMetadata(file, "validate", check.reason), surface } });
      toast({ variant: "destructive", title: "Photo refusée", description: check.reason });
      return;
    }
    void open(file, "new");
  };

  const pick = () => {
    void trackEvent("avatar_picker_opened", { metadata: { surface } });
    input.current?.click();
  };

  /** Reprend la photo enregistrée, sans la renvoyer depuis le téléphone. */
  const recrop = async (url: string) => {
    setPreparing(true);
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`photo ${response.status}`);
      const blob = await response.blob();
      await open(new File([blob], "photo", { type: blob.type || "image/jpeg" }), "recrop");
    } catch {
      setPreparing(false);
      toast({ variant: "destructive", title: "Photo de profil", description: "Votre photo n'a pas pu être rouverte. Choisissez-la de nouveau avec « Changer »." });
    }
  };

  const keep = async (file: File): Promise<boolean> => {
    let url: string | null = null;
    if (options.save) {
      url = await options.save(file);
    } else if (user) {
      const result = await uploadMemberPhoto(user.id, file, surface);
      if (result.ok === false) {
        toast({ variant: "destructive", title: result.title, description: result.message });
      } else {
        url = result.url;
        if (!options.keepAccount) await refreshProfile();
      }
    }
    if (!url) return false;
    setSource(null);
    options.onSaved?.(url);
    return true;
  };

  const node: ReactNode = (
    <>
      <input ref={input} type="file" accept="image/*" className="hidden" onChange={picked} tabIndex={-1} aria-hidden="true" data-testid={`photo-input-${surface}`} />
      {source && (
        <Suspense fallback={null}>
          <PhotoCropDialog source={source} onKeep={keep} onOther={pick} onClose={() => setSource(null)} key={sourceKey(source)} />
        </Suspense>
      )}
    </>
  );

  return { pick, recrop, preparing, cropping: source !== null, node };
}

let count = 0;
const keys = new WeakMap<HTMLCanvasElement, number>();
/** Une autre photo choisie depuis la fenêtre repart d'un cadrage neuf. */
function sourceKey(source: HTMLCanvasElement): number {
  if (!keys.has(source)) keys.set(source, ++count);
  return keys.get(source)!;
}
