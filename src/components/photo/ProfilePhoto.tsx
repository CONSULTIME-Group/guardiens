import type { MemberPhotoSurface } from "@/lib/memberPhotoUpload";
import { cn } from "@/lib/utils";
import PhotoPrint from "./PhotoPrint";
import { useMemberPhoto } from "./useMemberPhoto";

const LINK = "inline-flex min-h-[44px] items-center text-[16px] font-semibold text-primary underline underline-offset-4 disabled:opacity-50";

/** Lot PHOTO7 : la grande photo du profil, avec ses deux gestes, ou l'invitation à en mettre une. */
export default function ProfilePhoto({ url, width, surface, onSave, className }: {
  url?: string | null;
  width: number;
  surface: MemberPhotoSurface;
  onSave: (file: File) => Promise<string | null>;
  className?: string;
}) {
  const photo = useMemberPhoto(surface, { save: onSave });
  return (
    <div className={cn("flex flex-col items-center gap-2", className)} data-testid="profile-photo">
      <button type="button" onClick={photo.pick} disabled={photo.preparing} aria-label={url ? "Changer ma photo" : "Ajouter ma photo"} className="m-1.5 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4">
        <PhotoPrint url={url} width={width} />
      </button>
      {url ? (
        <div className="flex gap-6">
          <button type="button" onClick={photo.pick} disabled={photo.preparing} className={LINK}>Changer</button>
          <button type="button" onClick={() => void photo.recrop(url)} disabled={photo.preparing} className={LINK}>Recadrer</button>
        </div>
      ) : (
        <button type="button" onClick={photo.pick} disabled={photo.preparing} className="mt-1 inline-flex min-h-[48px] items-center justify-center rounded-full bg-primary px-7 text-[17px] font-semibold text-primary-foreground disabled:opacity-50">
          Ajouter ma photo
        </button>
      )}
      {photo.node}
    </div>
  );
}
