/** Lot PUBL1 : la même maison pour tous les dépôts. Une question à gauche, ce que les autres liront à droite. */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import almaFace from "@/assets/aquarelles/alma-tete-156.webp";
import "./publier.css";

export const PB_LINK = "inline-flex min-h-11 items-center text-[17px] font-medium text-primary underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
export const pbChip = (on: boolean) =>
  cn("min-h-[46px] rounded-full border-[1.5px] px-4 py-2 text-[17px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
    on ? "border-primary bg-primary/10 font-semibold text-primary" : "border-field bg-card font-medium text-foreground");

interface ShellProps {
  mood: "sortie" | "coup" | "balade" | "chantier" | "garde";
  /** « Votre sortie » : le nom du parcours, en tête. */
  name: string;
  step?: { at: number; of: number; label: string };
  stepKey: string;
  title: string;
  lead?: ReactNode;
  back: { label: string; onClick: () => void };
  paper: ReactNode;
  /** « Voir l'invitation », au téléphone. Absent : le papier est déjà dans la page. */
  peek?: { open: string; close: string };
  actions: ReactNode;
  children: ReactNode;
}

export default function PublishShell({ mood, name, step, stepKey, title, lead, back, paper, peek, actions, children }: ShellProps) {
  const [open, setOpen] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  // D'une question à l'autre : en haut de la page, et le lecteur d'écran lit la nouvelle question.
  useEffect(() => {
    setOpen(false);
    if (first.current) { first.current = false; return; }
    window.scrollTo?.({ top: 0 });
    heading.current?.focus({ preventScroll: true });
  }, [stepKey]);
  return (
    <div className="pb" data-mood={mood} data-testid="publish-shell" data-step={stepKey}>
      <aside aria-label="Aperçu" className={cn("pb-side", !peek && "hidden lg:block")}>
        {peek && <button type="button" className="pb-peek" aria-expanded={open} onClick={() => setOpen((o) => !o)}>{open ? peek.close : peek.open}</button>}
        <div className={cn("pb-paper-box", !open && "hidden lg:block")}>{paper}</div>
      </aside>
      <main id="main-content" tabIndex={-1} className="pb-main">
        <div className="flex items-center justify-between gap-4">
          <button type="button" onClick={back.onClick} className="inline-flex min-h-11 items-center text-[16px] font-medium text-primary">← {back.label}</button>
          <span className="text-[16px] text-foreground/70">{name}</span>
        </div>
        {step && (
          <div className="mt-1 flex items-center gap-1.5" role="img" aria-label={`Étape ${step.at} sur ${step.of} : ${step.label}`}>
            {Array.from({ length: step.of }, (_, i) => <span key={i} className={cn("h-[5px] flex-1 rounded-full", i < step.at ? "bg-primary" : "bg-foreground/15")} />)}
            <span className="ml-2 whitespace-nowrap text-[15px] text-foreground/70">{step.at} sur {step.of}</span>
          </div>
        )}
        <div className="pb-body" key={stepKey}>
          <div>
            <h1 ref={heading} tabIndex={-1} className="m-0 font-heading">{title}</h1>
            {lead && <p className="m-0 mt-2 text-[17px] leading-relaxed text-foreground/75 lg:text-[19px]">{lead}</p>}
          </div>
          {children}
        </div>
        {actions && <div className="pb-act">{actions}</div>}
      </main>
    </div>
  );
}

export function PbField({ label, hint, id, error, children }: { label: string; hint?: string; id?: string; error?: string; children: ReactNode }) {
  return (
    <fieldset id={id} className="min-w-0">
      <legend className="mb-2 text-[18px] font-semibold">{label}{hint && <span className="text-[16px] font-normal text-foreground/70"> {hint}</span>}</legend>
      {children}
      {error && <p role="alert" className="m-0 mt-2 text-[16px] font-medium text-destructive">{error}</p>}
    </fieldset>
  );
}

/** Une phrase d'Alma au plus par écran, quand une réponse la mérite. Jamais sur un soin, une panne ou un silence. */
export const AlmaSays = ({ children }: { children: ReactNode }) =>
  children ? (
    <p className="m-0 flex items-center gap-3 text-[17px] font-medium text-primary" role="status">
      <img src={almaFace} alt="Alma" width={46} height={46} className="h-[46px] w-[46px] shrink-0 rounded-full object-cover" />
      <span>{children}</span>
    </p>
  ) : null;

export function PbCounter({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  const step = "h-12 w-12 rounded-full border-[1.5px] border-input bg-card text-2xl leading-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border py-2.5" role="group" aria-label={label}>
      <span className="text-[17px]">{label}</span>
      <span className="flex items-center gap-2">
        <button type="button" aria-label={`Une de moins, ${label.toLowerCase()}`} disabled={value <= min} onClick={() => onChange(value - 1)} className={step}>−</button>
        <output className="w-9 text-center text-[20px] font-semibold" aria-live="polite">{value}</output>
        <button type="button" aria-label={`Une de plus, ${label.toLowerCase()}`} disabled={value >= max} onClick={() => onChange(value + 1)} className={step}>+</button>
      </span>
    </div>
  );
}
