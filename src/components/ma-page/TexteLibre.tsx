import { useState, type ReactNode } from "react";
import AiSuggestButton from "@/components/profile/AiSuggestButton";
import { UNSAID, helpsInPhrase } from "@/lib/maPage";
import { Done, LINK, Pick, Word } from "./Phrase";
import { Writer } from "./Textes";

export const Part = ({ title, children }: { title: string; children: ReactNode }) => (
  <section aria-label={title} className="mt-9">
    <h2 className="mb-2 font-heading text-[25px] font-semibold leading-tight lg:text-[28px]">{title}</h2>
    {children}
  </section>
);
export const Note = ({ children }: { children: ReactNode }) => <p className="mt-1.5 text-[16px] text-muted-foreground">{children}</p>;

/** Au-delà, un texte ne tient plus dans une phrase : il se lit à part. */
const IN_PHRASE = 60;

/** Un texte libre : lu tel quel, écrit sur place. Vide, il se propose sans insister. */
export default function FreeText({ label, value, max, rows = 4, placeholder, empty = "Ajouter une précision", bare, lead, quick, ai, aiContext, saving, onSave }: {
  label: string; value: string; max: number; rows?: number; placeholder: string; empty?: string;
  /** Le titre au-dessus dit déjà de quoi il s'agit. */
  bare?: boolean;
  /** Le début de la phrase où se pose un texte court : « Son caractère : ». */
  lead?: string;
  /** Une réponse toute faite, à toucher. */
  quick?: string;
  ai?: string; aiContext?: Record<string, unknown>; saving: boolean; onSave: (text: string) => Promise<boolean>;
}) {
  const [writing, setWriting] = useState(false);
  const [kept, setKept] = useState(false);
  const text = value.trim();
  const write = () => { setKept(false); setWriting(true); };
  const short = !!lead && text.length <= IN_PHRASE && !text.includes("\n");
  // « Aucune », écrit dans l'ancien champ « Médication », se lit comme la réponse toute faite.
  const said = quick && text.toLowerCase() === `${quick.toLowerCase()}e` ? quick : text;
  return (
    <div className={bare ? undefined : "mt-4"}>
      {!bare && (writing || !short) && <p className="mb-1 font-medium">{label}</p>}
      {writing
        ? <Writer label={label} value={value} max={max} rows={rows} placeholder={placeholder} saving={saving} onSave={async (t) => { const ok = await onSave(t); setKept(ok); return ok; }} onClose={() => setWriting(false)}
          tools={ai || quick ? (set, current) => (
            <div className="mt-2">
              {ai && <AiSuggestButton field={ai} currentValue={current} context={aiContext} onSuggestion={set} />}
              {quick && !current.trim() && <Pick on={false} className="-ml-3" onClick={() => set(quick)}>{quick}</Pick>}
            </div>
          ) : undefined} />
        : short
          ? <p className="font-heading text-[20px] font-medium leading-[1.8] lg:text-[21px]">{lead}<Word text={helpsInPhrase(said) || UNSAID} said={!!text} open={false} onToggle={write} after="." /></p>
          : text
            ? <><p className="whitespace-pre-line break-words font-heading text-[19px] font-medium leading-[1.6]">{text}</p><button type="button" className={LINK} aria-label={`Changer : ${label}`} onClick={write}>Changer</button></>
            : <p className="font-heading text-[20px] font-medium"><Word text={empty} said={false} open={false} onToggle={write} /></p>}
      {kept && !writing && <Done />}
    </div>
  );
}
