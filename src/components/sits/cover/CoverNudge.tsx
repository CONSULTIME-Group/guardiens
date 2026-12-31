/** Lot PHOTO11 : sur une annonce en ligne, un dessin attend sa photo, ou une plus belle couverture est déjà là. */
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { trackEvent } from "@/lib/analytics";
import { almaSays, betterCover, coverName, coverProblem, isCoverDrawing, loadCoverPhotos, lookAgain, type CoverPhoto } from "@/lib/cover";
import { storageImageUrl } from "@/lib/storageImage";
import { photoUploadErrorMessage, uploadOwnerGalleryPhoto } from "@/lib/uploadOwnerGalleryPhoto";

interface Props { userId: string | null | undefined; sitId: string; cover: string | null; onCover: (url: string) => void }

export default function CoverNudge({ userId, sitId, cover, onCover }: Props) {
  const [photos, setPhotos] = useState<CoverPhoto[]>([]);
  const [busy, setBusy] = useState(false);
  const [kept, setKept] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const drawing = isCoverDrawing(cover);
  useEffect(() => {
    if (!userId || !cover) return;
    let alive = true;
    loadCoverPhotos(userId).then((p) => { if (alive && p) setPhotos(p); }).catch((e) => console.warn("[couverture] photos non lues", e));
    return () => { alive = false; };
  }, [userId, cover]);
  const better = drawing || kept ? null : betterCover(photos, cover);
  if (!userId || (!drawing && !better)) return null;

  const put = async (url: string) => {
    const { error } = await supabase.from("sits").update({ cover_photo_url: url }).eq("id", sitId).eq("user_id", userId);
    if (error) { console.error("[couverture] non enregistrée", error); toast.error("La couverture n'a pas pu être changée. Réessayez dans un instant."); return; }
    void trackEvent("sit_cover_improved", { source: "owner_sit_view", metadata: { sit_id: sitId, from_drawing: drawing } });
    onCover(url);
    toast.success("Votre nouvelle couverture est en ligne");
  };
  const add = async (f: File) => {
    setBusy(true);
    try {
      const url = await uploadOwnerGalleryPhoto(userId, f, photos.length);
      const seen = await lookAgain(userId, { id: url, photo_url: url, caption: "", shows: null, score: null, issues: [] });
      if (coverProblem(seen)) { toast(almaSays(seen) ?? "Essayez une autre photo de la maison."); return; }
      await put(url);
    } catch (e) { console.error("[couverture] ajout impossible", e); toast.error(photoUploadErrorMessage(e)); }
    finally { setBusy(false); }
  };
  const tile = (src: string, title: string, note: string) => (
    <figure className="bg-card p-[7px] shadow-[0_2px_10px_rgba(60,45,25,.16)]">
      <img src={storageImageUrl(src, { width: 480, height: 360 })} alt="" className="aspect-[4/3] w-full object-cover" />
      <figcaption className="px-1 pb-0.5 pt-1.5"><span className="block font-heading text-[18px] font-semibold">{title}</span><span className="text-[16px] text-muted-foreground">{note}</span></figcaption>
    </figure>
  );
  const current = photos.find((p) => p.photo_url === cover);
  return (
    <section className="mb-8 max-w-[560px]" data-couverture-conseil={drawing ? "dessin" : "mieux"}>
      <h2 className="font-heading text-[27px] font-semibold leading-tight">{drawing ? "Un dessin tient la place de votre photo" : "Une plus belle couverture vous attend"}</h2>
      <p className="mt-2 text-[18px] leading-snug text-muted-foreground">{drawing ? "Les gardiens peuvent déjà vous écrire. Votre photo prendra la place du dessin dès que vous l'ajoutez." : "Elle est déjà dans vos photos. C'est la première image que voient les gardiens."}</p>
      {drawing
        ? <img src={cover!} alt="Une personne arrive devant une maison, un chien l'attend" className="mt-4 aspect-[4/3] w-full max-w-[320px] rounded-[14px] object-cover" />
        : <div className="mt-4 grid grid-cols-2 gap-3.5">{tile(cover!, current ? coverName(current) : "Votre couverture", "Aujourd'hui")}{tile(better!.photo_url, coverName(better!), "Proposée")}</div>}
      <input ref={file} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-label="Ajouter ma photo de couverture" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void add(f); }} />
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-1">
        <Button type="button" className="h-[50px] rounded-full px-7 text-[17px]" disabled={busy}
          onClick={() => { if (drawing) { file.current?.click(); return; } setBusy(true); void put(better!.photo_url).finally(() => setBusy(false)); }}>
          {busy ? "Un instant" : drawing ? "Ajouter ma photo" : "Mettre celle-ci"}
        </Button>
        {!drawing && <button type="button" onClick={() => setKept(true)} className="min-h-11 text-[17px] font-medium text-primary underline underline-offset-4">Garder la mienne</button>}
      </div>
    </section>
  );
}
