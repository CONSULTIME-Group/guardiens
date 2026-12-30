import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { canvasToObjectUrl, cropToFile } from "@/lib/compressImage";
import { applyCrop, cropRect, maxZoom, roundRect, startCrop, windowStyle, type CropState } from "@/lib/photoCrop";

interface Props {
  source: HTMLCanvasElement;
  /** Rend vrai quand la photo est enregistrée ; sinon la fenêtre reste ouverte, cadrage gardé. */
  onKeep: (file: File) => Promise<boolean>;
  onOther: () => void;
  onClose: () => void;
}

/** Lot PHOTO7 : placer son visage dans le tirage. Doigt, souris, pincement, curseur ou flèches du clavier. */
export default function PhotoCropDialog({ source, onKeep, onOther, onClose }: Props) {
  const size = { width: source.width, height: source.height };
  const [crop, setCrop] = useState<CropState>(() => startCrop(size));
  const [url, setUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const fingers = useRef(new Map<number, { x: number; y: number }>());

  useEffect(() => {
    let made: string | null = null;
    let alive = true;
    canvasToObjectUrl(source).then(
      (u) => { made = u; if (alive) setUrl(u); else URL.revokeObjectURL(u); },
      () => { if (alive) setFailed(true); },
    );
    return () => { alive = false; if (made) URL.revokeObjectURL(made); };
  }, [source]);

  const rect = cropRect(size, crop);
  const zoomMax = maxZoom(size);
  const change = (c: Parameters<typeof applyCrop>[2]) => setCrop((s) => applyCrop(size, s, c));

  const spread = () => {
    const [a, b] = [...fingers.current.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const last = fingers.current.get(e.pointerId);
    if (!last || busy) return;
    const before = fingers.current.size === 2 ? spread() : 0;
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (before > 0) {
      const ratio = spread() / before;
      setCrop((s) => applyCrop(size, s, { zoom: s.zoom * ratio }));
      return;
    }
    const shown = frame.current?.clientWidth || 1;
    const dx = e.clientX - last.x;
    const dy = e.clientY - last.y;
    setCrop((s) => {
      const perPixel = cropRect(size, s).width / shown;
      return applyCrop(size, s, { dx: -dx * perPixel, dy: -dy * perPixel });
    });
  };
  const up = (e: PointerEvent<HTMLDivElement>) => { fingers.current.delete(e.pointerId); };
  const keys = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = rect.width * 0.04;
    const by = { ArrowLeft: { dx: -step }, ArrowRight: { dx: step }, ArrowUp: { dy: -step }, ArrowDown: { dy: step } }[e.key];
    if (!by) return;
    e.preventDefault();
    change(by);
  };

  const keep = async () => {
    setBusy(true);
    setFailed(false);
    try {
      if (await onKeep(await cropToFile(source, rect))) return;
    } catch {
      setFailed(true);
    }
    setBusy(false);
  };

  return (
    <Dialog open onOpenChange={(o) => { if (!o && !busy) onClose(); }}>
      <DialogContent
        className="bottom-[var(--cookie-banner-h,0px)] top-auto max-h-[calc(100dvh-var(--cookie-banner-h,0px))] max-w-none translate-y-0 grid-cols-[minmax(0,1fr)] gap-3 overflow-y-auto rounded-t-[22px] px-5 pb-[calc(env(safe-area-inset-bottom)+18px)] pt-4 sm:bottom-auto sm:top-[50%] sm:max-w-[780px] sm:translate-y-[-50%] sm:gap-5 sm:rounded-[22px] sm:p-8"
        data-testid="photo-crop"
      >
        <DialogTitle className="pr-10 font-heading text-[22px] font-semibold leading-tight sm:text-[28px]">Votre visage dans le cercle</DialogTitle>
        <div className="grid items-center gap-3 sm:grid-cols-[320px_minmax(0,1fr)] sm:gap-10">
          <div className="mx-auto w-[min(228px,58vw)] rounded-[2px] bg-card p-2.5 pb-8 shadow-[0_8px_24px_rgba(60,45,25,.2)] sm:w-[320px]">
            <div
              ref={frame}
              role="group"
              tabIndex={0}
              aria-label="Cadrage de la photo. Glissez, ou utilisez les flèches du clavier."
              onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={keys}
              className="relative aspect-[4/5] w-full cursor-grab touch-none select-none overflow-hidden bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
            >
              {url && <img src={url} alt="" draggable={false} style={windowStyle(size, rect)} />}
              {/* Le cercle est la part que gardent les petits ronds : un visage placé dedans reste entier partout. */}
              <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[10%] aspect-square rounded-full border-2 border-dashed border-white/90 shadow-[0_0_0_1px_rgba(0,0,0,.12)]" />
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-3">
            {zoomMax > 1.05 && (
              <label className="block text-[16px] font-semibold">
                Rapprocher
                <input type="range" min={1} max={zoomMax} step={0.01} value={crop.zoom} disabled={busy}
                  onChange={(e) => change({ zoom: Number(e.target.value) })} className="block h-8 w-full accent-primary" />
              </label>
            )}
            <div className="flex items-center gap-3.5">
              <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full bg-muted">
                {url && <img src={url} alt="" style={windowStyle(size, roundRect(rect))} />}
              </span>
              <span className="text-[16px] leading-snug">En petit, dans vos messages et vos candidatures. On vous reconnaît&nbsp;?</span>
            </div>
            <DialogDescription className="text-[16px] leading-snug text-foreground/80">
              À la lumière du jour, de face. Vous êtes deux&nbsp;? Mettez-vous tous les deux. Les enfants restent hors de l'image.
            </DialogDescription>
            {failed && <p role="alert" className="m-0 text-[16px] text-destructive">Cette photo n'a pas pu être préparée. Essayez avec une autre.</p>}
            <Button type="button" size="lg" className="w-full rounded-full text-[17px]" onClick={() => void keep()} disabled={busy || !url}>
              {busy ? "Enregistrement…" : "Garder cette photo"}
            </Button>
            <button type="button" onClick={onOther} disabled={busy} className="min-h-[44px] text-[16px] font-semibold text-primary underline underline-offset-4 disabled:opacity-50">
              Choisir une autre photo
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
