/** Lot ALM12 : la conversation, en feuille au téléphone, en carte en bas à droite à l'ordinateur. */
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import AlmaPrep, { type PrepEntry } from "@/components/visitor/AlmaPrep";
import type { PrepStart } from "@/lib/homeInvite";

export default function AlmaPrepSheet({ open, onOpenChange, start, city, entry }: {
  open: boolean; onOpenChange: (open: boolean) => void; start?: PrepStart | null; city?: string; entry: PrepEntry;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" overlayClassName="bg-black/50 md:bg-black/30" onOpenAutoFocus={(e) => e.preventDefault()}
        className="bottom-[var(--cookie-banner-h,0px)] max-h-[88dvh] overflow-y-auto rounded-t-[28px] border-0 bg-card p-0 pb-[env(safe-area-inset-bottom)] md:left-auto md:right-7 md:mb-7 md:w-[430px] md:rounded-[28px] [&>button:last-child]:hidden">
        <SheetTitle className="sr-only">Alma prépare votre annonce</SheetTitle>
        <SheetDescription className="sr-only">Répondez en touchant un mot, l'annonce s'écrit au fur et à mesure.</SheetDescription>
        <AlmaPrep start={start} city={city} entry={entry}
          close={<SheetClose className="inline-flex min-h-[44px] items-center text-[15px] font-medium text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Fermer</SheetClose>} />
      </SheetContent>
    </Sheet>
  );
}
