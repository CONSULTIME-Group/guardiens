import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import GenerateBioButton from "@/components/ai/GenerateBioButton";
import { STARTERS, UNSAID, starterBio, starterOpening, type Starter } from "@/lib/maPage";
import { LINK, Pick, Word } from "./Phrase";

/** Un texte que l'on écrit sur place. Rien ne se perd si l'enregistrement échoue : le champ reste ouvert. */
export function Writer({ label, value, max, rows = 6, placeholder, saving, onSave, onClose, help, tools }: {
  label: string; value: string; max: number; rows?: number; placeholder?: string; saving: boolean;
  onSave: (text: string) => Promise<boolean>; onClose: () => void; help?: string; tools?: (set: (t: string) => void, text: string) => ReactNode;
}) {
  const [text, setText] = useState(value);
  const field = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { field.current?.focus({ preventScroll: true }); field.current?.scrollIntoView?.({ block: "center", behavior: "smooth" }); }, []);
  return (
    <div className="font-body">
      <Textarea ref={field} aria-label={label} value={text} rows={rows} maxLength={max} placeholder={placeholder} onChange={(e) => setText(e.target.value)}
        className="rounded-md bg-card p-4 font-heading text-[19px] font-medium leading-[1.6] md:text-[19px]" />
      {help && <p className="mt-2 text-[16px] text-muted-foreground">{help}</p>}
      {tools?.(setText, text)}
      <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1">
        <Button type="button" variant="outline" size="lg" disabled={saving || text.trim() === value.trim()} onClick={async () => { if (await onSave(text.trim())) onClose(); }}>{saving ? "J'enregistre" : "Enregistrer"}</Button>
        <button type="button" className={LINK} disabled={saving} onClick={onClose}>Laisser comme avant</button>
      </div>
    </div>
  );
}

const INTRO: Record<Starter, string> = { aime: "Vous aimez", suis: "On vous dit souvent que vous êtes" };

/** Le premier jour : deux mots à choisir valent mieux qu'un champ vide. */
export function FirstWords({ firstName, saving, onSave, onWrite }: { firstName: string; saving: boolean; onSave: (bio: string) => Promise<boolean>; onWrite: () => void }) {
  const [said, setSaid] = useState<Partial<Record<Starter, string>>>({});
  const [open, setOpen] = useState<Starter | null>(null);
  const word = (k: Starter, after: string) => <Word text={said[k] ?? UNSAID} said={!!said[k]} open={open === k} onToggle={() => setOpen(open === k ? null : k)} after={after} />;
  const bio = starterBio(firstName, said);
  return (
    <div>
      <p className="font-heading text-[20px] font-medium leading-[1.8] lg:text-[22px]">{starterOpening(firstName)}{word("aime", ".")} On me dit souvent que je suis {word("suis", ".")}</p>
      {open && (
        <div role="group" aria-label={INTRO[open]} className="mt-3 border-t border-border pt-4">
          <p className="mb-1 text-muted-foreground">{INTRO[open]}</p>
          <div className="-ml-3 flex flex-col items-start">
            {STARTERS[open].map((o) => <Pick key={o} on={said[open] === o} onClick={() => { setSaid({ ...said, [open]: o }); setOpen(open === "aime" && !said.suis ? "suis" : null); }}>{o}</Pick>)}
          </div>
        </div>
      )}
      <div className="mt-2 flex flex-wrap items-center gap-x-6">
        {bio && !open && <Button type="button" variant="outline" size="lg" disabled={saving} onClick={() => void onSave(bio)}>Mettre sur ma page</Button>}
        <button type="button" className={LINK} onClick={onWrite}>Écrire avec mes propres mots</button>
      </div>
    </div>
  );
}

export const BioWriter = ({ bio, saving, onSave, onClose }: { bio: string; saving: boolean; onSave: (t: string) => Promise<boolean>; onClose: () => void }) => (
  <Writer label="Vous, en quelques mots" value={bio} max={2000} rows={8} saving={saving} onSave={onSave} onClose={onClose}
    placeholder="Ce que vous aimez, ce qui vous fait lever le matin, vos animaux, le coin où vous vivez."
    help="Écrivez comme vous parlez. Trois phrases suffisent."
    tools={(set) => <div className="mt-2"><GenerateBioButton onPick={set} /></div>} />
);

const HELPS = ["le jardin et le potager", "les courses", "les trajets", "le bricolage", "promener un chien", "les papiers et l'ordinateur"];
/** Le coup de main reste une phrase libre : les idées s'y ajoutent, la personne la termine. */
export const HelpWriter = ({ value, saving, onSave, onClose }: { value: string; saving: boolean; onSave: (t: string) => Promise<boolean>; onClose: () => void }) => (
  <Writer label="Vos coups de main" value={value} max={200} rows={3} saving={saving} onSave={onSave} onClose={onClose} placeholder="Le jardin, les trajets, promener un chien."
    tools={(set, text) => (
      <div className="-ml-3 mt-1 flex flex-wrap">
        {HELPS.filter((h) => !text.toLowerCase().includes(h)).map((h) => <Pick key={h} on={false} className="text-[16px]" onClick={() => set((text.trim() ? `${text.trim().replace(/[.,;]$/, "")}, ${h}` : h.charAt(0).toUpperCase() + h.slice(1)).slice(0, 200))}>+ {h}</Pick>)}
      </div>
    )} />
);
