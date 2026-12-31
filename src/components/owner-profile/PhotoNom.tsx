/**
 * Lot PHOTO10 (31/12/2026) : « Que montre cette photo ? ». Un choix enregistre et ferme.
 */
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { photoChoices, photoName, type PhotoChoice } from "@/lib/homePhotoNames";
import { storageImageUrl } from "@/lib/storageImage";

export interface PhotoNomProps {
  photo: { id: string; photo_url: string; caption: string | null; shows?: string | null };
  tip?: string | null;
  petNames: string[];
  first: boolean;
  onChoose: (choice: PhotoChoice) => void;
  onWords: (words: string) => void;
  onFirst: () => void;
  onRemove: () => void;
  onClose: () => void;
}

const link = "min-h-11 text-[17px] underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export default function PhotoNom({ photo, tip, petNames, first, onChoose, onWords, onFirst, onRemove, onClose }: PhotoNomProps) {
  const name = photoName(photo);
  const groups = photoChoices(petNames);
  const known = groups.some((g) => g.choices.some((c) => c.label === name));
  const [words, setWords] = useState(known ? "" : (photo.caption ?? "").trim());
  return (
    <Dialog open onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent data-photo-nom className="block gap-0 bg-background px-5 pb-4 pt-4 text-left max-sm:bottom-0 max-sm:top-auto max-sm:max-h-[94dvh] max-sm:translate-y-0 max-sm:overflow-y-auto max-sm:rounded-t-2xl max-sm:pb-[calc(16px+env(safe-area-inset-bottom))] sm:max-h-[94dvh] sm:overflow-y-auto sm:px-7 sm:py-6 lg:grid lg:max-w-[1040px] lg:grid-cols-[400px_minmax(0,1fr)] lg:items-center lg:gap-9">
        <div className="mx-auto mb-3 mt-9 w-[230px] -rotate-1 bg-card p-[7px] shadow-[0_2px_10px_rgba(60,45,25,.16)] sm:w-[280px] lg:m-0 lg:w-full lg:p-3">
          <img src={storageImageUrl(photo.photo_url, { width: 800, height: 900, resize: "contain" })} alt={name || "Photo à nommer"} className="h-[118px] w-full object-cover sm:h-[180px] lg:h-[440px]" />
        </div>
        <div className="min-w-0">
          <DialogTitle className="absolute left-5 top-4 pr-10 font-heading text-[23px] font-semibold leading-tight sm:left-7 lg:static lg:text-[29px]">Que montre cette photo&nbsp;?</DialogTitle>
          <DialogDescription className={tip ? "mt-1 text-[16px] leading-snug text-muted-foreground" : "sr-only"}>{tip || "Choisissez un nom, ou écrivez le vôtre."}</DialogDescription>
          {groups.map((g) => (
            <div key={g.title} role="group" aria-label={g.title}>
              <p className="mb-1.5 mt-3 text-[16px] font-semibold">{g.title}</p>
              <div className="flex flex-wrap gap-2">
                {g.choices.map((c) => (
                  <button key={c.label} type="button" aria-pressed={c.label === name} onClick={() => onChoose(c)}
                    className={`inline-flex min-h-11 items-center rounded-full border px-4 text-[17px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${c.label === name ? "border-primary bg-primary text-primary-foreground" : "border-input bg-card text-foreground hover:border-primary"}`}>{c.label}</button>
                ))}
              </div>
            </div>
          ))}
          <form className="mt-4" onSubmit={(e) => { e.preventDefault(); if (words.trim()) onWords(words.trim()); }}>
            <label htmlFor="photo-mots" className="mb-1.5 block text-[16px] font-semibold">Ou avec vos mots</label>
            <div className="flex gap-2">
              <Input id="photo-mots" value={words} maxLength={80} onChange={(e) => setWords(e.target.value)} placeholder="Le coin lecture, la vue du matin" className="h-12 bg-card text-[17px]" />
              {words.trim() && words.trim() !== name && <Button type="submit" variant="outline" className="h-12 shrink-0">Garder</Button>}
            </div>
          </form>
          <div className="mt-2 flex flex-wrap justify-between gap-x-6">
            {first ? <span /> : <button type="button" onClick={onFirst} className={`${link} font-medium text-primary`}>Mettre en premier</button>}
            <button type="button" onClick={onRemove} className={`${link} text-muted-foreground`}>Enlever la photo</button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
