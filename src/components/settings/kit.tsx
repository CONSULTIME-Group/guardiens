/**
 * Lot REG2 : les pièces communes des Paramètres (maquettes validées le
 * 30/12/2026). Des lignes séparées par un filet, un titre par groupe, des
 * textes de 15 à 17 px, des cibles de 44 px au moins.
 */
import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useIsMobile } from "@/hooks/use-mobile";

export const LINK = "text-base font-semibold text-primary underline underline-offset-4";

/** Un groupe titré. `anchor` reçoit le focus quand une ancienne adresse y mène. */
export function Group({ title, anchor, intro, aside, children }: {
  title: string; anchor?: string; intro?: ReactNode; aside?: ReactNode; children?: ReactNode;
}) {
  return (
    <section className="mt-8 first:mt-0">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id={anchor ? `reglages-${anchor}` : undefined} tabIndex={anchor ? -1 : undefined}
          className="scroll-mt-24 font-heading text-xl font-semibold text-foreground focus:outline-none">{title}</h2>
        {aside}
      </div>
      {intro && <p className="mt-2 text-base leading-relaxed text-foreground/85">{intro}</p>}
      {children}
    </section>
  );
}

export const Rows = ({ children }: { children: ReactNode }) => (
  <div className="mt-2 divide-y divide-border border-y border-border">{children}</div>
);

export function Row({ name, hint, action, htmlFor, hintId }: {
  name: ReactNode; hint?: ReactNode; action?: ReactNode; htmlFor?: string; hintId?: string;
}) {
  const Name = htmlFor ? "label" : "span";
  return (
    <div className="flex min-h-[68px] items-center justify-between gap-4 py-2.5">
      <div className="min-w-0">
        <Name {...(htmlFor ? { htmlFor } : {})} className="block text-[17px] leading-snug text-foreground">{name}</Name>
        {hint && <span id={hintId} className="mt-0.5 block text-[15px] leading-snug text-muted-foreground [overflow-wrap:anywhere]">{hint}</span>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function SwitchRow({ id, name, hint, checked, onChange, disabled }: {
  id: string; name: string; hint?: ReactNode; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean;
}) {
  return (
    <Row
      name={name} hint={hint} htmlFor={id} hintId={`${id}-aide`}
      action={<Switch id={id} aria-describedby={hint ? `${id}-aide` : undefined} checked={checked} disabled={disabled} onCheckedChange={onChange} />}
    />
  );
}

export interface Choice<T extends string> { value: T; label: string; short?: string }

function Dot() {
  return (
    <span aria-hidden="true" className="h-[22px] w-[22px] shrink-0 rounded-full border-[1.5px] border-muted-foreground peer-checked:border-[7px] peer-checked:border-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2" />
  );
}

export function RadioList<T extends string>({ label, choices, value, onChange, disabled }: {
  label: string; choices: ReadonlyArray<Choice<T>>; value: T | null; onChange: (v: T) => void; disabled?: boolean;
}) {
  const name = useId();
  return (
    <div role="radiogroup" aria-label={label} className="mt-1.5">
      {choices.map((c) => (
        <label key={c.value} className="relative flex min-h-[50px] cursor-pointer items-center gap-3 py-1.5 text-base leading-snug text-foreground">
          <input type="radio" name={name} className="peer sr-only" checked={value === c.value} disabled={disabled} onChange={() => onChange(c.value)} />
          <Dot />
          <span>{c.label}</span>
        </label>
      ))}
    </div>
  );
}

/**
 * Un réglage à plusieurs valeurs. Au téléphone, la ligne montre le choix en
 * cours et s'ouvre sur les autres : la toucher ne change rien. À l'ordinateur,
 * tous les choix sont sur la ligne.
 */
export function ChoiceRow<T extends string>({ name, choices, value, off, onChange, disabled, children }: {
  name: string; choices: ReadonlyArray<Choice<T>>; value: T; off: T; onChange: (v: T) => void; disabled?: boolean; children?: ReactNode;
}) {
  const phone = useIsMobile();
  const [open, setOpen] = useState(false);
  const group = useId();
  const current = choices.find((c) => c.value === value) ?? choices[0];
  if (!phone) {
    return (
      <div className="py-1.5">
        <div className="flex min-h-[48px] flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <span className="text-[17px] text-foreground">{name}</span>
          <div role="radiogroup" aria-label={name} className="flex flex-wrap gap-1">
            {choices.map((c) => (
              <label key={c.value} className="relative cursor-pointer">
                <input type="radio" name={group} className="peer sr-only" checked={value === c.value} disabled={disabled} onChange={() => onChange(c.value)} />
                <span className="flex min-h-11 items-center rounded-full px-3.5 text-[15px] text-muted-foreground hover:bg-accent peer-checked:bg-primary/15 peer-checked:font-semibold peer-checked:text-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
                  {c.short ?? c.label}
                </span>
              </label>
            ))}
          </div>
        </div>
        {children}
      </div>
    );
  }
  return (
    <div>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}
        className="flex min-h-[64px] w-full items-center justify-between gap-3 py-2 text-left">
        <span className="min-w-0">
          <span className="block text-[17px] leading-snug text-foreground">{name}</span>
          <span className={`block text-[15px] font-semibold leading-snug ${value === off ? "text-muted-foreground" : "text-primary"}`}>{current.label}</span>
        </span>
        <ChevronDown aria-hidden="true" className={`h-5 w-5 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="pb-3">
          <RadioList label={name} choices={choices} value={value} onChange={onChange} disabled={disabled} />
          {children}
        </div>
      )}
    </div>
  );
}
