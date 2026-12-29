/**
 * Lot ACC1 : les goûts du profil, rangés dans les huit familles de l'accueil. Une famille s'ouvre d'elle-même
 * quand un de ses goûts est coché. Un goût enregistré hors des listes reste visible et se retire.
 */
import ChipSelect from "@/components/profile/ChipSelect";
import { Link } from "@/lib/router-compat";
import { useFeatureFlag } from "@/hooks/useFeatureFlag";
import { WELCOME_FLAG } from "@/lib/welcomeFlag";
import { ALL_TASTES, TASTE_FAMILIES, familyCount, tasteLabel } from "@/lib/tastes";

export function TasteSelect({ selected, onChange }: { selected: string[]; onChange: (v: string[]) => void }) {
  const welcome = useFeatureFlag(WELCOME_FLAG);
  const others = selected.filter((t) => !ALL_TASTES.includes(t));
  return (
    <div className="divide-y divide-border border-y border-border">
      {others.length > 0 && <div className="py-3"><ChipSelect options={others} selected={selected} onChange={onChange} ariaLabel="Autres goûts enregistrés" /></div>}
      {TASTE_FAMILIES.map((f) => {
        const tastes = f.groups.flatMap((g) => [...g.tastes]);
        const n = familyCount(f, selected);
        return (
          <details key={f.key} className="group" open={n > 0 || undefined}>
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 text-base font-medium">
              <span>{f.label}</span><span className="text-sm text-primary">{n > 0 ? `${n} choisi${n > 1 ? "s" : ""}` : <span aria-hidden="true" className="text-xl group-open:hidden">+</span>}</span>
            </summary>
            <div className="pb-4"><ChipSelect options={tastes} labels={Object.fromEntries(tastes.map((t) => [t, tasteLabel(t)]))} selected={selected} onChange={onChange} ariaLabel={f.label} /></div>
          </details>
        );
      })}
      {welcome.enabled && <p className="py-3 text-sm"><Link to="/arrivee/ce-que-vous-dites" className="text-primary underline underline-offset-4">Ce que vous nous avez dit, et à quoi cela sert</Link></p>}
    </div>
  );
}
