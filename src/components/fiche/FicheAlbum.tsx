/**
 * Lot FP3 (31/12/2026) : l'album d'une personne. Une photo à la fois, entière, dans un tirage.
 * On passe de l'une à l'autre du doigt, avec les flèches de l'écran ou du clavier.
 */
import { useEffect, useRef, type RefObject } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, Lock, X } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { storageImageUrl, avatarImageUrl } from "@/lib/storageImage";
import { ALBUM_TABS, agree, sentenceUpper, type AlbumGroup, type AlbumSlide } from "@/lib/fiche/regles";
import lettre from "@/assets/aquarelles/es-vide-lettre-256.webp";

const big = (url: string) => storageImageUrl(url, { width: 1280, height: 1280, resize: "contain" });
const round = "grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full bg-card text-foreground shadow-[0_2px_10px_rgba(60,45,25,.16)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export interface FicheAlbumProps {
  firstName: string;
  slides: AlbumSlide[];
  /** Photo affichée ; null : album fermé. */
  at: number | null;
  onAt: (i: number | null) => void;
  signupTo: string;
  /** Le bouton qui a ouvert l'album : le curseur y revient à la fermeture. */
  opener: RefObject<HTMLElement | null>;
}

export default function FicheAlbum({ firstName, slides, at, onAt, signupTo, opener }: FicheAlbumProps) {
  const from = useRef<{ x: number; y: number } | null>(null);
  const n = slides.length;
  const i = at === null ? 0 : Math.min(at, n - 1);
  const s = slides[i];
  const go = (k: number) => onAt((i + k + n) % n);

  // La photo d'après et celle d'avant sont prêtes quand le doigt glisse.
  useEffect(() => {
    if (at === null || n < 2) return;
    for (const k of [1, n - 1]) {
      const url = slides[(i + k) % n]?.url;
      if (url) new Image().src = big(url);
    }
  }, [at, i, n, slides]);

  if (!s) return null;
  const groups = [...new Set(slides.map((x) => x.group))];
  const label = (g: AlbumGroup) => (g === "personne" ? sentenceUpper(firstName) : agree(firstName, ALBUM_TABS[g]));

  return (
    <DialogPrimitive.Root open={at !== null} onOpenChange={(o) => { if (!o) onAt(null); }}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/60" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          data-fiche-album
          onCloseAutoFocus={(e) => { if (opener.current) { e.preventDefault(); opener.current.focus({ preventScroll: true }); } }}
          onKeyDown={(e) => { if (n > 1 && e.key === "ArrowRight") go(1); if (n > 1 && e.key === "ArrowLeft") go(-1); }}
          className="fixed inset-0 z-50 flex flex-col bg-[hsl(var(--hero-paper))] text-foreground outline-none lg:inset-auto lg:left-1/2 lg:top-1/2 lg:h-[min(800px,calc(100dvh-48px))] lg:w-[min(1160px,calc(100vw-64px))] lg:-translate-x-1/2 lg:-translate-y-1/2 lg:overflow-hidden lg:rounded-xl"
        >
          <DialogPrimitive.Title className="sr-only">Photos de {firstName}</DialogPrimitive.Title>
          <div className="flex items-center gap-1 pl-2.5 pr-1.5 pt-[calc(8px+env(safe-area-inset-top))] lg:pl-6 lg:pr-3.5 lg:pt-2.5">
            <div className="flex min-w-0 flex-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:gap-1.5">
              {groups.length < 2
                ? <span className="px-2 font-heading text-[20px] font-semibold">{sentenceUpper(firstName)}</span>
                : groups.map((g) => {
                  const count = slides.filter((x) => x.group === g && x.url).length;
                  return (
                    <button key={g} type="button" aria-pressed={g === s.group} onClick={() => onAt(slides.findIndex((x) => x.group === g))}
                      className={`min-h-11 shrink-0 whitespace-nowrap px-2.5 text-[16px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring lg:px-3.5 lg:text-[17px] ${g === s.group ? "font-semibold shadow-[inset_0_-3px_0_hsl(var(--primary))]" : "text-muted-foreground"}`}>
                      {label(g)}{count > 1 ? <span className="font-normal"> {count}</span> : null}
                    </button>
                  );
                })}
            </div>
            <span className="hidden px-2 text-muted-foreground lg:inline">{i + 1} sur {n}</span>
            <DialogPrimitive.Close aria-label="Fermer les photos" className="grid h-12 w-12 shrink-0 place-items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><X className="h-[26px] w-[26px]" aria-hidden="true" /></DialogPrimitive.Close>
          </div>

          <div className="flex min-h-0 flex-1 items-center lg:px-6">
            {n > 1 && <button type="button" onClick={() => go(-1)} aria-label="Photo précédente" className={`${round} hidden lg:grid`}><ChevronLeft className="h-6 w-6" aria-hidden="true" /></button>}
            <div
              className="flex h-full min-w-0 flex-1 touch-pan-y select-none flex-col items-center justify-center px-7 lg:px-10"
              onPointerDown={(e) => { from.current = { x: e.clientX, y: e.clientY }; }}
              onPointerCancel={() => { from.current = null; }}
              onPointerUp={(e) => {
                const a = from.current;
                from.current = null;
                if (!a || n < 2) return;
                const dx = e.clientX - a.x;
                if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - a.y)) go(dx < 0 ? 1 : -1);
              }}
            >
              {s.url ? (
                <div key={s.id} className="relative animate-in fade-in-0 duration-200 motion-reduce:animate-none">
                  {n > 2 && ["rotate-[3deg] translate-x-1", "-rotate-[2.5deg] -translate-x-1"].map((r) => <span key={r} aria-hidden="true" className={`absolute inset-0 bg-card shadow-[0_2px_10px_rgba(60,45,25,.16)] ${r}`} />)}
                  <img src={big(s.url)} alt={s.title || `Photo de ${firstName}`} draggable={false}
                    className="relative block max-h-[calc(100dvh-320px)] min-h-[120px] min-w-[120px] max-w-full bg-card object-contain p-2 shadow-[0_6px_26px_rgba(60,45,25,.22)] lg:max-h-[min(520px,calc(100dvh-330px))] lg:p-3" />
                </div>
              ) : (
                <div className="w-full max-w-[400px] bg-card px-6 pb-7 pt-8 text-center shadow-[0_6px_26px_rgba(60,45,25,.22)]">
                  <img src={lettre} alt="" className="mx-auto h-[130px] w-[130px] object-contain" />
                  <p className="mt-3.5 text-balance font-heading text-[23px] font-semibold leading-tight">{s.title}</p>
                  <p className="mb-4 mt-1.5 text-muted-foreground">{s.text}</p>
                  <Button asChild size="lg"><Link to={signupTo}>Créer mon compte</Link></Button>
                </div>
              )}
              <div aria-live="polite" className="mt-6 min-h-[56px] max-w-[640px] text-center">
                {s.url && s.title && <p className="line-clamp-2 font-heading text-[22px] font-semibold leading-tight lg:text-[24px]">{s.title}</p>}
                {s.url && s.text && <p className="mt-0.5 line-clamp-2 text-muted-foreground">{s.text}</p>}
              </div>
            </div>
            {n > 1 && <button type="button" onClick={() => go(1)} aria-label="Photo suivante" className={`${round} hidden lg:grid`}><ChevronRight className="h-6 w-6" aria-hidden="true" /></button>}
          </div>

          {n > 1 && (
            <div className="flex items-center justify-center gap-6 pb-[calc(22px+env(safe-area-inset-bottom))] lg:hidden">
              <button type="button" onClick={() => go(-1)} aria-label="Photo précédente" className={round}><ChevronLeft className="h-6 w-6" aria-hidden="true" /></button>
              <span className="min-w-[72px] text-center font-medium">{i + 1} sur {n}</span>
              <button type="button" onClick={() => go(1)} aria-label="Photo suivante" className={round}><ChevronRight className="h-6 w-6" aria-hidden="true" /></button>
            </div>
          )}
          {n > 1 && n <= 14 && (
            <div className="hidden justify-center gap-1.5 pb-5 lg:flex">
              {slides.map((x, k) => (
                <button key={x.id} type="button" onClick={() => onAt(k)} aria-label={x.title || `Photo ${k + 1}`} aria-current={k === i ? "true" : undefined} className={`rounded-lg border-[3px] p-0.5 ${k === i ? "border-primary" : "border-transparent"}`}>
                  {x.url ? <img src={avatarImageUrl(x.url, 128)} alt="" className="h-[58px] w-[58px] rounded object-cover" /> : <span className="grid h-[58px] w-[58px] place-items-center rounded bg-card"><Lock className="h-5 w-5" aria-hidden="true" /></span>}
                </button>
              ))}
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
