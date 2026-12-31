/**
 * Lot FP3 (31/12/2026) : écrire à une personne. Les questions prêtes et les propositions, dans une seule fenêtre.
 * Rien ne part d'ici : une question ouvre la messagerie avec un brouillon, ou l'inscription pour un visiteur.
 */
import { ChevronRight } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { PROPOSALS, type Question, type TogetherRow } from "@/lib/fiche/regles";

export interface FicheEcrireProps {
  firstName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  signedIn: boolean;
  questions: Question[];
  proposals: TogetherRow[];
  onAsk: (question: Question) => string | null;
  onWrite: (question: Question) => void;
}

export default function FicheEcrire({ firstName, open, onOpenChange, signedIn, questions, proposals, onAsk, onWrite }: FicheEcrireProps) {
  const act = (q: Question, cls: string, inner: React.ReactNode) => {
    const to = onAsk(q);
    return to ? <Link to={to} className={cls}>{inner}</Link> : <button type="button" className={cls} onClick={() => { onOpenChange(false); onWrite(q); }}>{inner}</button>;
  };
  const seen = new Set(questions.map((q) => q.key));
  const rows = proposals.filter((r) => r.key !== "maison" && !seen.has(PROPOSALS[r.key].key));
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-profile-contact className="gap-0 bg-background px-5 pb-6 pt-5 text-left max-sm:bottom-0 max-sm:top-auto max-sm:max-h-[88dvh] max-sm:translate-y-0 max-sm:overflow-y-auto max-sm:rounded-t-2xl max-sm:pb-[calc(24px+env(safe-area-inset-bottom))] sm:px-7 sm:pb-7 sm:pt-6">
        <DialogTitle className="pr-10 font-heading text-[25px] font-semibold leading-tight">Écrire à {firstName}</DialogTitle>
        <DialogDescription className="mb-3.5 mt-1.5 text-[16px] text-muted-foreground">
          {signedIn ? "Choisissez par quoi commencer. Vous relisez avant d'envoyer." : `Choisissez par quoi commencer : votre compte s'ouvre, puis vous écrivez à ${firstName}.`}
        </DialogDescription>
        <ul>
          {questions.map((q) => (
            <li key={q.key} className="border-t border-border">
              {act(q, "flex min-h-[56px] w-full items-center justify-between gap-3 py-2.5 text-left text-[17px] leading-snug text-foreground hover:text-primary", <><span>{q.label.replace(" ?", "\u00a0?")}</span><ChevronRight className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" /></>)}
            </li>
          ))}
        </ul>
        {rows.length > 0 && (
          <>
            <p className="mb-2 mt-3 font-semibold">Ou, directement</p>
            <div className="flex flex-wrap gap-2">
              {rows.map((r) => <span key={r.key}>{act(PROPOSALS[r.key as Exclude<typeof r.key, "maison">], "inline-flex min-h-11 items-center rounded-full border border-input bg-card px-4 text-[16px] text-foreground hover:border-primary", PROPOSALS[r.key as Exclude<typeof r.key, "maison">].title)}</span>)}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
