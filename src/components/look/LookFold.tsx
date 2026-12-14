import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

/**
 * Lot LIS8 (14/12/2026, maquettes « v6 · Annonce, profil gardien, candidature » du canevas
 * https://claude.ai/artifact/LGSuGz8vnMmcFQ4nk7guZo, « Ok go » de Jérémie) : une ligne qui dit
 * ce qu'elle contient et se déplie. Le contenu reste dans la page (attribut hidden) : il est lu
 * par les moteurs et par la recherche du navigateur, et rien ne se recharge à l'ouverture.
 */
export default function LookFold({
  id,
  title,
  sub,
  children,
  last = false,
}: {
  id: string;
  title: string;
  sub?: string | null;
  children: ReactNode;
  last?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const panelId = `look-fold-${id}`;
  return (
    <section className={last ? "" : "border-b border-border"} data-testid={`look-fold-${id}`}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-[66px] w-full items-center gap-3 py-2 text-left"
      >
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-[18px] font-semibold text-foreground">{title}</span>
          {sub && <span className="text-[16px] leading-snug text-muted-foreground">{sub}</span>}
        </span>
        <ChevronDown className={`h-[22px] w-[22px] shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      <div id={panelId} hidden={!open} className="pb-5">
        {children}
      </div>
    </section>
  );
}
