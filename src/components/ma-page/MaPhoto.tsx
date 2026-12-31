import PhotoPrint from "@/components/photo/PhotoPrint";

const GESTURE = "inline-flex min-h-11 items-center text-[16px] font-medium text-primary underline underline-offset-4 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const RING = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4";

/** Lot PHOTO9 : la photo en tête de la page du membre, avec ses deux gestes. */
export default function MaPhoto({ url, preparing, onPick, onRecrop }: {
  url: string | null; preparing: boolean; onPick: () => void; onRecrop: (url: string) => void;
}) {
  const label = url ? "Changer ma photo" : "Ajouter ma photo";
  return (
    <div className="flex shrink-0 flex-col items-center text-center lg:relative lg:-mt-24">
      <button type="button" onClick={onPick} disabled={preparing} aria-label={label} className={RING}>
        <span className="block lg:hidden"><PhotoPrint url={url} width={118} /></span>
        <span className="hidden lg:block"><PhotoPrint url={url} width={196} /></span>
      </button>
      <div className="mt-1.5 flex items-center gap-3 lg:gap-6">
        <button type="button" onClick={onPick} disabled={preparing} className={GESTURE}>{url ? "Changer" : "Ma photo"}</button>
        {url && <button type="button" onClick={() => onRecrop(url)} disabled={preparing} className={GESTURE}>Recadrer</button>}
      </div>
    </div>
  );
}
