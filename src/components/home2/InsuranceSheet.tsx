/**
 * Lot ASSUR2 : ce que les contrats d'assurance habitation prévoient souvent, et la question à poser à son assureur.
 * Chaque contrat a ses conditions : les phrases disent « souvent » ou « en principe ». Guardiens ne vend et ne conseille aucune assurance.
 */
import { useState } from "react";
import { toast } from "sonner";
import { Link } from "@/lib/router-compat";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { pinceauProps } from "@/lib/lookPreview";
import { INSURANCE_GUIDE_PATH, INSURANCE_POINTS, INSURER_QUESTION } from "@/lib/insurance";
import { LINK, trackHome } from "./parts";

export default function InsuranceSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const [refused, setRefused] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(INSURER_QUESTION);
      setRefused(false);
      trackHome("owner", "assurance_copier");
      toast.success("Votre question est copiée. Collez-la dans un message à votre assureur.");
    } catch {
      // Copie refusée par le navigateur : le texte s'affiche, à sélectionner.
      setRefused(true);
    }
  };
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" data-testid="insurance-sheet" className="mx-auto max-h-[92dvh] max-w-[560px] overflow-y-auto rounded-t-3xl px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:px-7">
        <SheetHeader className="space-y-2 text-left">
          <SheetTitle className="text-balance pr-10 font-heading text-[25px] leading-tight">L'assurance, comment ça se passe{"\u00a0"}?</SheetTitle>
          <SheetDescription className="text-[17px] leading-normal text-foreground/80">Une bonne partie est souvent déjà prévue dans vos contrats d'assurance habitation.</SheetDescription>
        </SheetHeader>
        <dl className="m-0 mt-2">
          {INSURANCE_POINTS.map((p) => (
            <div key={p.title} className="border-t border-border py-3">
              <dt className="text-[17px] font-semibold">{p.title}</dt>
              <dd className="m-0 mt-0.5 text-[16px] leading-normal text-foreground/80">{p.text}</dd>
            </div>
          ))}
        </dl>
        <div className="rounded-2xl bg-[#F2E7DC] px-4 py-3.5 dark:bg-muted">
          <p className="m-0 text-[17px] font-semibold">Envie d'aller plus loin{"\u00a0"}?</p>
          <p className="m-0 mt-1 text-[16px] leading-normal text-foreground/80">Votre assureur peut vous confirmer tout cela, et vous dire s'il propose une option.</p>
          {refused && <p role="alert" className="m-0 mt-3 select-all whitespace-pre-line text-[15px]">{INSURER_QUESTION}</p>}
        </div>
        {/* La marge du pinceau est imposée en hiver : la neige du trait prend son souffle ici. */}
        <div className="pt-4">
          <button type="button" onClick={() => void copy()} {...pinceauProps("Copier ma question à l'assureur")}
            className="flex min-h-[52px] w-full items-center justify-center rounded-full bg-primary px-6 text-[18px] font-semibold text-primary-foreground">
            Copier ma question à l'assureur
          </button>
        </div>
        <div className="mt-1 text-center"><Link to={INSURANCE_GUIDE_PATH} onClick={() => trackHome("owner", "assurance_article")} className={LINK}>Lire l'explication complète</Link></div>
        <p className="m-0 text-center text-[15px] text-foreground/75">Guardiens ne vend aucune assurance.</p>
      </SheetContent>
    </Sheet>
  );
}
