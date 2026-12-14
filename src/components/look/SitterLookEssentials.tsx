import { useState } from "react";

/**
 * Lot LIS8 (14/12/2026, maquette « Profil gardien · après » du canevas v6) : au téléphone avec
 * l'allure, ce que le gardien garde en une phrase et quatre savoir-faire en clair, le reste au toucher.
 */
export const LOOK_SKILLS_FIRST = 4;

export function lookSkillsMoreLabel(rest: number): string {
  return `Voir ${rest > 1 ? `ses ${rest} autres savoir-faire` : "son autre savoir-faire"}`;
}

export function SitterLookEssentials({ animals, skills }: { animals: string; skills: string[] }) {
  const [all, setAll] = useState(false);
  const unique = skills.filter((x, i, arr) => arr.indexOf(x) === i);
  const shown = all ? unique : unique.slice(0, LOOK_SKILLS_FIRST);
  const rest = unique.length - LOOK_SKILLS_FIRST;
  if (!animals && unique.length === 0) return null;
  return (
    <div className="flex flex-col gap-5" data-testid="sitter-look-essentials">
      {animals && (
        <div className="flex flex-col gap-1.5">
          <p className="m-0 text-[14px] font-bold uppercase tracking-[0.12em] text-[#8A5D3B]">Animaux gardés</p>
          <p className="m-0 text-[18px] leading-snug text-foreground">{animals}</p>
        </div>
      )}
      {unique.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="m-0 text-[14px] font-bold uppercase tracking-[0.12em] text-[#8A5D3B]">Savoir-faire</p>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {shown.map((x) => (
              <li key={x} className="inline-flex min-h-[44px] items-center rounded-xl border-[1.5px] border-border bg-card px-3.5 text-[16px] font-semibold text-foreground">
                {x}
              </li>
            ))}
          </ul>
          {rest > 0 && !all && (
            <button type="button" onClick={() => setAll(true)} className="flex min-h-[44px] w-fit items-center text-[17px] font-semibold text-primary underline underline-offset-4">
              {lookSkillsMoreLabel(rest)}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
