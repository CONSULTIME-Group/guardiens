/** Lot PHOTO11 : l'annonce telle qu'un gardien la verra, et les photos à toucher pour changer sa couverture. */
import { Plus } from "lucide-react";
import { almaSays, coverName, type CoverPhoto } from "@/lib/cover";
import { storageImageUrl } from "@/lib/storageImage";

export interface CoverPreview { place?: string | null; title?: string | null; facts?: string | null }

export function CoverCard({ src, alt, preview }: { src: string; alt: string; preview: CoverPreview }) {
  return (
    <div className="overflow-hidden rounded-[14px] bg-card shadow-[0_2px_10px_rgba(60,45,25,.16)]" data-couverture-carte>
      <img src={storageImageUrl(src, { width: 900, height: 600 })} alt={alt} className="aspect-[3/2] w-full object-cover" />
      <div className="px-4 pb-3.5 pt-3">
        {preview.place && <p className="text-[16px] font-semibold">{preview.place}</p>}
        <p className="font-heading text-[21px] font-semibold leading-tight">{preview.title?.trim() || "Garde de la maison"}</p>
        {preview.facts && <p className="mt-0.5 text-[16px] text-muted-foreground">{preview.facts}</p>}
      </div>
    </div>
  );
}

interface Props {
  photos: CoverPhoto[];
  selected: string;
  preview: CoverPreview;
  adding: boolean;
  onSelect: (url: string) => void;
  onAdd: () => void;
}

export default function CoverChoice({ photos, selected, preview, adding, onSelect, onAdd }: Props) {
  const now = photos.find((p) => p.photo_url === selected);
  const says = now ? almaSays(now) : null;
  const tile = "flex h-full w-full flex-col border-[3px] bg-card p-[5px] text-left shadow-[0_2px_10px_rgba(60,45,25,.16)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-9">
      <div>
        <CoverCard src={selected} alt={now ? coverName(now) : "Votre couverture"} preview={preview} />
        <p aria-live="polite" className={says ? "mt-4 border-l-[3px] border-primary pl-3.5 text-[18px] leading-snug" : "sr-only"}>
          {says && <><strong className="block font-semibold">Alma</strong>{says}</>}
        </p>
      </div>
      <ul className="grid grid-cols-3 content-start gap-2.5 lg:gap-4">
        {photos.map((p) => {
          const on = p.photo_url === selected;
          return (
            <li key={p.id} className="min-w-0">
              <button type="button" aria-pressed={on} onClick={() => onSelect(p.photo_url)} className={`${tile} ${on ? "border-primary" : "border-card"}`}>
                <img src={storageImageUrl(p.photo_url, { width: 320, height: 240 })} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
                <span className="px-0.5 pb-0.5 pt-1.5 text-[16px] font-medium leading-tight [overflow-wrap:anywhere]">{coverName(p)}</span>
              </button>
            </li>
          );
        })}
        <li className="min-w-0">
          <button type="button" disabled={adding} onClick={onAdd} className={`${tile} border-card`}>
            <span className="grid aspect-[4/3] w-full place-items-center bg-[hsl(34_60%_93%)] text-primary"><Plus className="h-7 w-7" aria-hidden="true" /></span>
            <span className="px-0.5 pb-0.5 pt-1.5 text-[16px] font-medium leading-tight">{adding ? "Un instant" : "Une autre photo"}</span>
          </button>
        </li>
      </ul>
    </div>
  );
}
