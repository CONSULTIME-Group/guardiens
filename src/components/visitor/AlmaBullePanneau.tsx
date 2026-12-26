/**
 * Lot ALM13b (26/12/2026) : la bulle d'Alma, dépliée. Retour de Jérémie sur la
 * première version (quatre photos, trois maisons) : illisible, brouillon, trop de
 * place, et « le service, c'est un coup de main ». Une petite carte, sans photo :
 * les services par leur nom, une ligne chacun.
 */
import { ChevronRight } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { homeCtaTarget } from "@/components/landing/homeCta";
import { trackEvent } from "@/lib/analytics";
import { rememberBubbleChoice } from "@/lib/homeSignup";

export interface BubbleService { key: string; label: string; to: string }
/** Chaque ligne finit la phrase « Vous cherchez quelqu'un pour… ». */
export const BUBBLE_SERVICES: readonly BubbleService[] = [
  { key: "maison", label: "garder ma maison", to: "/sits/create" },
  { key: "aide", label: "un coup de main", to: "/petites-missions/creer" },
  { key: "sortie", label: "une sortie à plusieurs", to: "/sorties/proposer" },
  { key: "chantier", label: "un chantier participatif", to: "/projets/publier" },
];

export default function AlmaBullePanneau({ onClose }: { onClose: () => void }) {
  const picked = (choice: string) => {
    rememberBubbleChoice(choice);
    void trackEvent("alma_bubble_clicked", { source: "/", metadata: { choice }, transport: "beacon" });
  };
  return (
    <Sheet open onOpenChange={(open) => { if (!open) onClose(); }}>
      <SheetContent side="bottom" overlayClassName="bg-black/40 md:bg-black/10" data-testid="alma-bulle-panneau"
        className="bottom-[calc(1rem+var(--cookie-banner-h,0px)+env(safe-area-inset-bottom))] left-auto right-4 max-h-[80dvh] w-[calc(100vw-2rem)] max-w-[340px] overflow-y-auto rounded-[24px] border-0 bg-card p-0 shadow-[0_12px_40px_rgba(29,27,22,.3)] md:right-7 [&>button:last-child]:hidden">
        <div className="px-5 pb-3 pt-3">
          <div className="flex items-center justify-between gap-3">
            <SheetTitle className="font-body text-[16px] font-medium text-foreground">Vous cherchez quelqu'un pour…</SheetTitle>
            <SheetClose className="inline-flex min-h-[44px] shrink-0 items-center text-[14px] text-muted-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Fermer</SheetClose>
          </div>
          <SheetDescription className="sr-only">Quatre façons de trouver quelqu'un près de chez vous.</SheetDescription>
          <ul className="divide-y divide-border">
            {BUBBLE_SERVICES.map((s) => (
              <li key={s.key}>
                <Link to={homeCtaTarget(s.to, false)} onClick={() => picked(s.key)} className="flex min-h-[52px] items-center justify-between gap-3 font-heading text-[19px] font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  {s.label}
                  <ChevronRight className="h-5 w-5 shrink-0" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
          <p className="border-t border-border pt-1 text-[15px] text-foreground">
            <Link to="/annonces" onClick={() => picked("maisons")} className="inline-flex min-h-[44px] items-center underline underline-offset-4">Ou voir les maisons à garder</Link>
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
