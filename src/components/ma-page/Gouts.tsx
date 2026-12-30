import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ALL_TASTES, TASTE_FAMILIES, familyCount, tasteLabel, toggleTaste, type TasteFamilyKey } from "@/lib/tastes";
import { familyOfTaste } from "@/lib/maPage";
import { LINK, Pick } from "./Phrase";
import { tasteArt } from "./art";

const FIRST = ["Randonnée", "Jardinage", "Jeux de cartes", "Cuisine", "Lecture", "Ski"];

/** Les goûts : six en images, puis les familles à déplier. Rien ne part avant « C'est tout bon ». */
export default function Gouts({ tastes, saving, onSave, onBack }: { tastes: string[]; saving: boolean; onSave: (next: string[]) => Promise<boolean>; onBack: () => void }) {
  const [on, setOn] = useState(tastes);
  const [family, setFamily] = useState<TasteFamilyKey | null>(() => (tastes[0] ? familyOfTaste(tastes[0]) : "nature"));
  const flip = (t: string) => setOn((v) => toggleTaste(v, t));
  const others = tastes.filter((t) => !ALL_TASTES.includes(t));
  return (
    <div className="mx-auto max-w-[760px] px-5 pb-32 pt-3 text-[17px] lg:pb-14" data-ma-page-gouts>
      <button type="button" className={LINK} onClick={onBack}>Revenir à ma page</button>
      <h1 className="mt-1 font-heading text-[32px] font-semibold leading-[1.15] lg:text-[40px]">Ce qui vous plaît</h1>
      <p className="mb-5 mt-2 text-muted-foreground">Vos goûts donnent des idées de sorties et de rencontres près de chez vous. Vous les affinez quand vous voulez.</p>
      <div className="grid grid-cols-3 gap-x-2 gap-y-4 sm:grid-cols-6">
        {FIRST.map((t) => (
          <div key={t} className="flex flex-col items-center">
            <img src={tasteArt(t)} alt="" width={240} height={240} className="h-24 w-24 cursor-pointer object-contain" onClick={() => flip(t)} />
            <Pick on={on.includes(t)} onClick={() => flip(t)} className="px-3 text-center text-[16px]">{t}</Pick>
          </div>
        ))}
      </div>
      <h2 className="mb-2 mt-8 font-heading text-[23px] font-semibold">Et plus précisément</h2>
      {TASTE_FAMILIES.map((f) => {
        const open = family === f.key;
        const n = familyCount(f, on);
        return (
          <div key={f.key} className="border-t border-border">
            <h3>
              <button type="button" aria-expanded={open} onClick={() => setFamily(open ? null : f.key)} className="flex min-h-[54px] w-full items-center gap-2.5 text-left text-[18px] font-medium">
                <span className="flex-1">{f.label}</span>
                {n > 0 && <span className="text-primary">{n}<span className="sr-only"> choisi{n > 1 ? "s" : ""}</span></span>}
                <span aria-hidden="true" className="w-6 text-center text-[24px] text-primary">{open ? "−" : "+"}</span>
              </button>
            </h3>
            {open && <div className="-ml-3 flex flex-wrap gap-x-1 pb-4">{f.groups.flatMap((g) => g.tastes).map((t) => <Pick key={t} on={on.includes(t)} onClick={() => flip(t)} className="text-[17px]">{tasteLabel(t)}</Pick>)}</div>}
          </div>
        );
      })}
      {others.length > 0 && <div className="border-t border-border py-3"><p className="text-muted-foreground">Déjà sur votre page</p><div className="-ml-3 flex flex-wrap">{others.map((t) => <Pick key={t} on={on.includes(t)} onClick={() => flip(t)} className="text-[17px]">{t}</Pick>)}</div></div>}
      <div className="border-t border-border pb-4 pt-5">
        <p className="text-muted-foreground">Sur votre page</p>
        <p className="mt-1 font-heading text-[20px] font-medium leading-normal" aria-live="polite">{on.length ? `${on.map(tasteLabel).join(", ")}.` : "Rien pour l'instant."}</p>
      </div>
      <Button type="button" size="lg" disabled={saving} onClick={async () => { if (await onSave(on)) onBack(); }}>{saving ? "J'enregistre" : "C'est tout bon"}</Button>
    </div>
  );
}
