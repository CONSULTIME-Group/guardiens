/** Lot ALM14 : le portrait d'Alma dans l'en-tête, la ligne « Demander à Alma » du menu. Une seule porte, partout au même endroit. */
import { Suspense, useState } from "react";
import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import { cn } from "@/lib/utils";
import { useAlma } from "@/contexts/AlmaContext";
import { openAlmaDock, type AlmaEntryOrigin } from "@/lib/alma/dock-events";
import face from "@/assets/aquarelles/alma-tete-156.webp";

const AlmaDock = lazy(() => import("./AlmaDock").then((m) => ({ default: m.AlmaDock })), "AlmaDock");

interface Props {
  variant?: "portrait" | "menu";
  origin: AlmaEntryOrigin;
  /** Page hors de l'espace membre (FAQ, contact) : la conversation se charge au premier geste. */
  standalone?: boolean;
  className?: string;
}

export default function AlmaEntry({ variant = "portrait", origin, standalone = false, className }: Props) {
  const { currentWhisper } = useAlma();
  const [mounted, setMounted] = useState(false);
  const open = (trigger: HTMLElement) => {
    if (standalone) setMounted(true);
    openAlmaDock({ origin, trigger });
  };
  const dot = currentWhisper ? <span aria-hidden="true" data-testid="alma-entry-dot" className="absolute right-0 top-0 h-3 w-3 rounded-full bg-warning ring-2 ring-card" /> : null;
  const label = currentWhisper ? "Demander à Alma, elle a un mot pour vous" : "Demander à Alma";
  return (
    <>
      {variant === "menu" ? (
        <button
          type="button"
          data-testid="alma-entry-menu"
          aria-label={label}
          aria-haspopup="dialog"
          onClick={(e) => open(e.currentTarget)}
          className={cn("flex min-h-[52px] w-full items-center gap-2.5 rounded-[14px] bg-[#FBF6EB] pl-2 pr-3 text-left text-[15.5px] font-semibold text-foreground transition-colors hover:bg-accent dark:bg-muted", className)}
        >
          <span className="relative shrink-0"><img src={face} alt="" width={36} height={36} className="h-9 w-9 rounded-full" />{dot}</span>
          Demander à Alma
        </button>
      ) : (
        <button
          type="button"
          data-testid="alma-entry"
          aria-label={label}
          aria-haspopup="dialog"
          onClick={(e) => open(e.currentTarget)}
          className={cn("relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}
        >
          <img src={face} alt="" width={38} height={38} className="h-[38px] w-[38px] rounded-full border-2 border-card shadow-sm" />
          {dot}
        </button>
      )}
      {standalone && mounted && <Suspense fallback={null}><AlmaDock /></Suspense>}
    </>
  );
}
