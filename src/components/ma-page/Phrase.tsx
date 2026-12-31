import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { UNSAID, type WordKey, type WordView } from "@/lib/maPage";
import ZonesPrecises from "./ZonesPrecises";
import oui from "@/assets/accueil/choix-oui.webp";

export const LINK = "inline-flex min-h-11 items-center text-left font-medium text-primary underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50";

/** Un choix : le mot seul, posé sur un coup de pinceau sauge quand il est pris. */
export function Pick({ on, disabled, onClick, className, children }: { on: boolean; disabled?: boolean; onClick: () => void; className?: string; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={on} disabled={disabled} onClick={onClick}
      style={on ? { background: `url(${oui}) center / 100% 100% no-repeat` } : undefined}
      className={cn("min-h-[48px] max-w-full px-5 py-1.5 text-left text-[18px] font-medium leading-snug focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60", on ? "text-[#1D1B16]" : "text-foreground hover:text-primary", className)}>
      {children}
    </button>
  );
}

/** Le mot souligné. Un bouton ne passe pas à la ligne avec le texte : le mot est donc un texte qui se touche. */
export function Word({ id, text, said, open, onToggle, after = "" }: { id?: string; text: string; said: boolean; open: boolean; onToggle: () => void; after?: string }) {
  const onKey = (e: KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onToggle(); } };
  const cut = said ? text.lastIndexOf(" ") + 1 : 0;
  // Un nom de commune à rallonge doit pouvoir passer à la ligne.
  const whole = text.length - cut <= 18;
  return (
    <span role="button" tabIndex={0} id={id} aria-expanded={open} onClick={onToggle} onKeyDown={onKey}
      className={cn("cursor-pointer rounded-[3px] py-1 underline decoration-[1.5px] underline-offset-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        said ? "text-primary" : "text-secondary decoration-dashed", open && "bg-primary/10")}>
      {text.slice(0, cut)}<span className={whole ? "whitespace-nowrap" : "break-words"}>{text.slice(cut)}{after && <span className="inline-block text-foreground no-underline">{after}</span>}</span>
    </span>
  );
}

export interface PhraseControl<K extends string = WordKey> {
  view: (k: K) => WordView;
  open: K | null;
  setOpen: (k: K | null) => void;
  done: K | null;
  saving: boolean;
  onPick: (k: K, ids: string[]) => void;
  onUndo: () => void;
  /** Un mot qui s'écrit au lieu de se choisir (une race, un âge). */
  field?: (k: K) => ReactNode;
}

/** Les choix s'ouvrent sous la phrase. Un seul choix s'enregistre au toucher ; plusieurs, avec « C'est bon ». */
export function Choices<K extends string>({ c, k }: { c: PhraseControl<K>; k: K }) {
  const v = c.view(k);
  const [draft, setDraft] = useState(v.selected);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { box.current?.scrollIntoView?.({ block: "nearest", behavior: "smooth" }); }, []);
  return (
    <div ref={box} role="group" aria-label={v.intro} className="mt-3.5 scroll-mb-28 border-t border-border pt-4 font-body" data-ma-page-choix={k}>
      <p className="mb-1 text-muted-foreground">{v.intro}</p>
      <div className={cn("-ml-3 flex items-start", v.flow ? "flex-wrap" : "flex-col", !v.flow && v.choices.length > 8 && "sm:grid sm:grid-cols-2 sm:justify-items-start")}>
        {v.choices.map((o) => {
          const on = (v.multiple ? draft : v.selected).includes(o.id);
          return <Pick key={o.id} on={on} disabled={c.saving} onClick={() => (v.multiple ? setDraft(v.toggle(draft, o.id)) : on ? c.setOpen(null) : c.onPick(k, [o.id]))}>{o.label}</Pick>;
        })}
        {k === "lieux" && <ZonesPrecises zones={v.selected} saving={c.saving} onSave={(zones) => c.onPick(k, zones)} />}
      </div>
      {v.help && <p className="mt-1.5 text-[16px] text-muted-foreground">{v.help}</p>}
      <div className="mt-2 flex flex-wrap items-center gap-x-6">
        {v.multiple && <Button type="button" variant="outline" size="lg" disabled={c.saving || (draft.length === 0 && (v.keep || v.selected.length === 0))} onClick={() => c.onPick(k, draft)}>C'est bon</Button>}
        {!v.multiple && !v.keep && v.said && <button type="button" className={LINK} disabled={c.saving} onClick={() => c.onPick(k, [])}>Retirer ma réponse</button>}
        <button type="button" className={LINK} onClick={() => c.setOpen(null)}>Fermer</button>
      </div>
    </div>
  );
}

export function Done({ onUndo, saving }: { onUndo?: () => void; saving?: boolean }) {
  return (
    <p role="status" className="mt-2 flex flex-wrap items-center gap-x-4 font-body text-[16px]">
      C'est changé sur votre page.
      {onUndo && <button type="button" className={LINK} disabled={saving} onClick={onUndo}>Annuler</button>}
    </p>
  );
}

/** Une phrase à toucher : du texte et des mots, dans l'ordre où ils se lisent. */
export default function Phrase<K extends string = WordKey>({ parts, c, className }: { parts: ReadonlyArray<string | { word: K }>; c: PhraseControl<K>; className?: string }) {
  const words = parts.filter((p): p is { word: K } => typeof p !== "string").map((p) => p.word);
  const openHere = c.open && words.includes(c.open) ? c.open : null;
  return (
    <div className={className}>
      <p className="font-heading text-[20px] font-medium leading-[1.8] lg:text-[21px]">
        {parts.map((p, i) => {
          if (typeof p === "string") return <span key={i}>{i > 0 && /^[,.]/.test(p) ? p.slice(1) : p}</span>;
          const v = c.view(p.word);
          const next = parts[i + 1];
          const after = typeof next === "string" && /^[,.]/.test(next) ? next[0] : "";
          return <Word key={i} id={`mot-${p.word}`} text={v.said ? v.text : UNSAID} said={v.said} after={after} open={openHere === p.word} onToggle={() => c.setOpen(openHere === p.word ? null : p.word)} />;
        })}
      </p>
      {openHere && (c.field?.(openHere) ?? <Choices key={openHere} c={c} k={openHere} />)}
      {!openHere && c.done && words.includes(c.done) && <Done onUndo={c.onUndo} saving={c.saving} />}
    </div>
  );
}
