/** Lot PER5 : sans goût qui ouvre une sortie, le membre en touche un ou plusieurs ici même. Rien ne part avant « C'est tout bon ». */
import { useState } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/router-compat";
import { LINK } from "@/components/perrons/PerronUI";
import { tasteArt } from "@/components/ma-page/art";
import { useMyTastes } from "@/hooks/useMyTastes";
import { TASTES_PATH } from "@/lib/perronRoom";
import { toggleTaste } from "@/lib/tastes";

/** Six goûts, tous reliés à une sortie par perron_tastes (vérifié par src/__tests__/per5/). */
export const OUTING_TASTES = ["Randonnée", "Cuisine", "Jardinage", "Lecture", "Jeux de société", "Bricolage"] as const;

export default function PerronTastes({ onSaved, onAll }: { onSaved: () => Promise<unknown> | void; onAll?: () => void }) {
  const { tastes, ready, saving, save } = useMyTastes();
  const [on, setOn] = useState<string[]>([]);
  const [failed, setFailed] = useState(false);
  const send = async () => {
    setFailed(false);
    // Les goûts déjà donnés restent : on ajoute.
    if (await save([...tastes, ...on.filter((t) => !tastes.includes(t))], "accueil:gouts")) await onSaved();
    else setFailed(true);
  };
  return (
    <>
      <div role="group" aria-label="Vos goûts" className="mt-4 grid w-full max-w-[660px] grid-cols-3 gap-x-2 gap-y-3 lg:grid-cols-6">
        {OUTING_TASTES.map((t) => {
          const picked = on.includes(t);
          return (
            <button key={t} type="button" aria-pressed={picked} onClick={() => setOn((v) => toggleTaste(v, t))}
              className="relative flex min-w-0 flex-col items-center gap-1 rounded-[16px] px-1 py-2 text-[16px] leading-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-primary/10 aria-pressed:font-semibold aria-pressed:text-primary">
              <img src={tasteArt(t)} alt="" loading="lazy" width={92} height={78} className="h-[78px] w-[92px] max-w-full object-contain" />
              {t}
              {picked && <span aria-hidden="true" className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground"><Check className="h-4 w-4" strokeWidth={3} /></span>}
            </button>
          );
        })}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button type="button" size="lg" className="text-lg" disabled={!ready || saving || on.length === 0} aria-busy={saving || undefined} onClick={() => void send()}>{saving ? "J'enregistre" : "C'est tout bon"}</Button>
        <Link to={TASTES_PATH} onClick={onAll} className={LINK}>Voir tous les goûts</Link>
      </div>
      {failed && <p role="alert" className="m-0 mt-2 text-base text-destructive">Vos goûts n'ont pas été gardés. Réessayez dans un instant.</p>}
    </>
  );
}
