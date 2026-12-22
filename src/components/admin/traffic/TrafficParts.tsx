/** Lot TRF-7 : pièces communes aux trois onglets de /admin/traffic. */
import { useState, type ReactNode } from "react";

export const PANEL = "rounded-2xl border border-border bg-card";

/** Une chose à faire : ce qui se passe, puis le geste. */
export const TodoRow = ({ title, text, children, below, testid = "traffic-todo" }: { title: string; text?: string; children?: ReactNode; below?: ReactNode; testid?: string }) => (
  <li className="border-t border-border px-4 py-4 first:border-t-0 sm:px-6" data-testid={testid}>
    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-6">
      <div className="min-w-0">
        <p className="break-words text-[17px] font-semibold leading-snug text-foreground">{title}</p>
        {text && <p className="mt-1 text-[15px] text-muted-foreground">{text}</p>}
      </div>
      {children && <div className="flex shrink-0 flex-wrap gap-2 [&>*]:min-h-11 [&>*]:flex-1 [&>*]:rounded-full md:[&>*]:flex-none">{children}</div>}
    </div>
    {below}
  </li>
);

/** Bloc replié : son contenu se lit seulement une fois ouvert. */
export const Fold = ({ title, testid, open, onOpenChange, children }: { title: string; testid: string; open?: boolean; onOpenChange?: (open: boolean) => void; children: ReactNode }) => {
  const [own, setOwn] = useState(false);
  const [seen, setSeen] = useState(false);
  const isOpen = open ?? own;
  if (isOpen && !seen) setSeen(true);
  const toggle = () => (onOpenChange ? onOpenChange(!isOpen) : setOwn(!isOpen));
  return (
    <section className={`${PANEL} scroll-mt-24 px-4 sm:px-6`} data-testid={testid} id={testid}>
      <button type="button" aria-expanded={isOpen} onClick={toggle} className="flex min-h-14 w-full items-center justify-between gap-3 py-3 text-left text-base font-semibold text-foreground">
        {title}<span className="shrink-0 text-sm font-medium text-primary">{isOpen ? "Replier" : "Déplier"}</span>
      </button>
      {(isOpen || seen) && <div className="space-y-6 pb-5 pt-2" hidden={!isOpen}>{children}</div>}
    </section>
  );
};
