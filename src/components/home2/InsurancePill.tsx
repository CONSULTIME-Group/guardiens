/** Lot ASSUR2 (01/01/2027) : la pastille « L'assurance, comment ça se passe ? » de l'accueil propriétaire. Le panneau se charge au toucher. */
import { lazy, Suspense, useState } from "react";
import { ChevronRight, Umbrella } from "lucide-react";
import { WRAP, trackHome } from "./parts";

const InsuranceSheet = lazy(() => import("./InsuranceSheet"));

export default function InsurancePill() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  return (
    <div className={WRAP}>
      <button type="button" aria-haspopup="dialog" data-testid="home2-insurance" onClick={() => { trackHome("owner", "assurance"); setMounted(true); setOpen(true); }}
        className="mt-8 inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-[#F2E7DC] py-2 pl-3.5 pr-4 text-left text-[16px] font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:bg-muted">
        <Umbrella className="h-[22px] w-[22px] shrink-0 text-primary" strokeWidth={1.8} aria-hidden="true" />
        L'assurance, comment ça se passe{"\u00a0"}?
        <ChevronRight className="h-[18px] w-[18px] shrink-0 text-muted-foreground" aria-hidden="true" />
      </button>
      {mounted && <Suspense fallback={null}><InsuranceSheet open={open} onOpenChange={setOpen} /></Suspense>}
    </div>
  );
}
