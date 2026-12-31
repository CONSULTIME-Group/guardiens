/**
 * Lot PHOTO11 : le dernier regard sur la couverture, sur les trois chemins de publication.
 * `ensure` rend la couverture à enregistrer, ou "annule" si le membre ferme. Chaque écran a une sortie
 * qui publie : une photo se refuse, une annonce jamais. Les refus sont tracés pour l'admin.
 */
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { COVER_DRAWING_URL, almaSays, bestCover, coverName, coverProblem, coverStep, loadCoverPhotos, lookAgain, type CoverPhoto, type CoverStep } from "@/lib/cover";
import { trackEvent, type EventType } from "@/lib/analytics";
import { storageImageUrl } from "@/lib/storageImage";
import { photoUploadErrorMessage, uploadOwnerGalleryPhoto } from "@/lib/uploadOwnerGalleryPhoto";
import CoverChoice, { type CoverPreview } from "./CoverChoice";

const GESTURES = ["De jour, rideaux ouverts", "Une pièce rangée, ou le jardin", "Téléphone à l'horizontale, reculez d'un pas"];
const LINK = "min-h-11 text-left text-[17px] font-medium text-primary underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60";

interface Ask { current: string | null; chosen: boolean; sitId: string | null; source: string; preview: CoverPreview }
type Answer = { cover: string | null } | "annule";
interface Shown { ask: Ask; step: Exclude<CoverStep, "publier">; photos: CoverPhoto[]; selected: string }

export function useCoverGate(userId: string | null | undefined, onUploaded?: (url: string) => void) {
  const [shown, setShown] = useState<Shown | null>(null);
  const [adding, setAdding] = useState(false);
  const resolve = useRef<((a: Answer) => void) | null>(null);
  const file = useRef<HTMLInputElement>(null);

  const track = (event: EventType, ask: Ask, extra: Record<string, unknown> = {}) =>
    void trackEvent(event, { source: ask.source, metadata: { sit_id: ask.sitId, ...extra } });

  const show = (ask: Ask, photos: CoverPhoto[], step: Exclude<CoverStep, "publier">) => {
    const now = photos.find((p) => p.photo_url === ask.current);
    const best = bestCover(photos);
    const selected = (now && !coverProblem(now) ? now : best ?? now)?.photo_url ?? "";
    setShown({ ask, step, photos, selected });
    if (step === "refuser" || step === "maison" || (now && coverProblem(now))) {
      track("sit_cover_refused", ask, { step, reason: now ? coverProblem(now) ?? "sans_maison" : "sans_photo", score: now?.score ?? null, photo_count: photos.length });
    }
  };

  const ensure = async (ask: Ask): Promise<Answer> => {
    const keep = { cover: ask.current };
    if (!userId) return keep;
    try {
      let photos = await loadCoverPhotos(userId);
      if (!photos) return keep;
      const current = ask.current ?? photos[0]?.photo_url ?? null;
      const asked = { ...ask, current };
      const now = photos.find((p) => p.photo_url === current);
      // Jamais regardée, ou juste sous le minimum : un second regard avant de demander quoi que ce soit.
      if (now && (now.shows === null || (coverProblem(now) === "faible" && (now.score ?? 0) >= 35))) {
        const seen = await lookAgain(userId, now);
        photos = photos.map((p) => (p.id === seen.id ? seen : p));
      }
      const step = coverStep(photos, current, ask.chosen);
      if (step === "publier") return { cover: current };
      return await new Promise<Answer>((r) => { resolve.current = r; show(asked, photos!, step); });
    } catch (e) {
      console.error("[couverture] contrôle impossible, l'annonce part", e);
      return keep;
    }
  };

  const answer = (a: Answer) => { setShown(null); resolve.current?.(a); resolve.current = null; };

  const add = async (f: File) => {
    if (!shown || !userId) return;
    setAdding(true);
    try {
      const url = await uploadOwnerGalleryPhoto(userId, f, shown.photos.length);
      onUploaded?.(url);
      const seen = await lookAgain(userId, { id: url, photo_url: url, caption: "", shows: null, score: null, issues: [] });
      const photos = [...shown.photos, seen];
      const ask = { ...shown.ask, current: url, chosen: true };
      if (coverProblem(seen)) { show(ask, photos, bestCover(photos) ? "choisir" : "refuser"); return; }
      setShown({ ask, step: "choisir", photos, selected: url });
    } catch (e) {
      console.error("[couverture] ajout impossible", e);
      toast.error(photoUploadErrorMessage(e));
    } finally { setAdding(false); }
  };

  const pick = () => file.current?.click();
  const s = shown;
  const now = s?.photos.find((p) => p.photo_url === (s.ask.current ?? "")) ?? null;
  const selected = s?.photos.find((p) => p.photo_url === s.selected) ?? null;
  const weak = selected ? coverProblem(selected) : null;
  const drawing = () => { if (s) { track("sit_cover_drawing", s.ask); answer({ cover: COVER_DRAWING_URL }); } };

  const dialog = s ? (
    <Dialog open onOpenChange={(o) => { if (!o) { track("sit_cover_closed", s.ask, { step: s.step }); answer("annule"); } }}>
      <DialogContent data-couverture={s.step} tabIndex={-1} onOpenAutoFocus={(e) => { e.preventDefault(); (e.currentTarget as HTMLElement | null)?.focus(); }} className={`block outline-none max-h-[96dvh] gap-0 overflow-y-auto bg-background px-5 pb-5 pt-5 text-left max-sm:bottom-0 max-sm:top-auto max-sm:translate-y-0 max-sm:rounded-t-2xl max-sm:pb-[calc(20px+env(safe-area-inset-bottom))] sm:p-8 ${s.step === "choisir" ? "sm:max-w-[640px] lg:max-w-[1040px]" : "sm:max-w-[520px]"}`}>
        <DialogTitle className="pr-10 font-heading text-[31px] font-semibold leading-[1.1] lg:text-[40px]">
          {s.step === "choisir" ? "Votre photo de couverture" : s.step === "maison" ? "Montrez aussi votre maison" : "Il nous faut une photo de votre maison"}
        </DialogTitle>
        <DialogDescription className="mb-5 mt-2 text-[18px] leading-snug text-muted-foreground">
          {s.step === "choisir" ? "C'est la première image que voient les gardiens. Choisissez la plus belle."
            : s.step === "maison" ? "Votre couverture est belle. Une photo de la maison, et le gardien sait où il va vivre."
              : (now && almaSays(now)) || "C'est la première image que voient les gardiens."}
        </DialogDescription>
        <input ref={file} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-label="Ajouter une photo de la maison"
          onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void add(f); }} />
        {s.step === "choisir" ? (
          <>
            <CoverChoice photos={s.photos} selected={s.selected} preview={s.ask.preview} adding={adding} onAdd={pick} onSelect={(url) => setShown({ ...s, selected: url })} />
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-1">
              <Button type="button" className="h-[52px] rounded-full px-7 text-[17px]" disabled={adding || !!weak} onClick={() => { track("sit_cover_chosen", s.ask, { changed: s.selected !== s.ask.current }); answer({ cover: s.selected }); }}>Garder et publier</Button>
              {weak && <button type="button" className={LINK} onClick={drawing}>Publier avec un dessin en attendant</button>}
            </div>
            {weak && <p role="status" className="mt-2 text-[17px]">Cette photo reste dans votre album. Pour la couverture, touchez-en une autre.</p>}
          </>
        ) : (
          <>
            {now && (
              <div className="mx-auto w-[190px] -rotate-1 bg-card p-[7px] pb-6 shadow-[0_2px_10px_rgba(60,45,25,.16)]">
                <img src={storageImageUrl(now.photo_url, { width: 400, height: 380 })} alt={coverName(now)} className="h-[170px] w-full object-cover" />
              </div>
            )}
            <p className="mt-6 font-heading text-[24px] font-semibold">Trois gestes suffisent</p>
            <ol className="mb-5 mt-1">
              {GESTURES.map((g, i) => <li key={g} className="flex items-baseline gap-3 py-2 text-[18px] leading-snug"><span aria-hidden="true" className="w-4 font-heading text-[22px] font-semibold text-primary">{i + 1}</span>{g}</li>)}
            </ol>
            <Button type="button" className="h-[52px] rounded-full px-7 text-[17px]" disabled={adding} onClick={pick}>{adding ? "Un instant" : "Ajouter une photo"}</Button>
            <div className="mt-1">
              {s.step === "maison"
                ? <button type="button" className={LINK} disabled={adding} onClick={() => { track("sit_cover_chosen", s.ask, { changed: false }); answer({ cover: s.ask.current }); }}>Publier sans attendre</button>
                : <button type="button" className={LINK} disabled={adding} onClick={drawing}>Publier avec un dessin en attendant</button>}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  ) : null;

  return { ensure, dialog };
}
