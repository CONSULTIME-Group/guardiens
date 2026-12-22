/** Lot BAL1 (22/12/2026) : dans quelle ville se passe la balade, parmi les guides publiés. */
import { useMemo, useState } from "react";
import { cityOf } from "@/lib/cityGrammar";
import { formatCityLabel } from "@/lib/cityLabel";
import { guidesByDistance, searchGuides, type WalkGuide, type WalkHome } from "@/lib/walkGuide";

const SHOWN = 5;

interface Props {
  guides: WalkGuide[];
  home: WalkHome | null;
  /** Le membre change de ville : le chapeau de la première visite se retire. */
  changing: boolean;
  onPick: (guide: WalkGuide) => void;
}

export default function WalkGuidePicker({ guides, home, changing, onPick }: Props) {
  const [query, setQuery] = useState("");
  const choices = useMemo(() => guidesByDistance(guides, home), [guides, home]);
  const found = useMemo(() => searchGuides(choices, query), [choices, query]);
  const located = choices[0]?.km != null;
  const shown = located || query.trim() ? found.slice(0, SHOWN) : [];
  const city = formatCityLabel(home?.city);

  return (
    <div className="mx-auto max-w-xl space-y-5 px-4 pb-12 pt-5" data-testid="walk-guide-picker">
      <header className="space-y-2">
        <h1 className="font-heading text-[28px] font-semibold leading-tight">Une balade que vous aimez</h1>
        <p className="text-base leading-relaxed text-foreground/80">
          {!changing && city ? `Le guide ${cityOf(city)} est à venir. ` : ""}
          Partagez une balade dans une ville voisine, ou là où vous aimez marcher.
        </p>
      </header>
      <label className="flex flex-col gap-2 text-[17px] font-semibold">
        Dans quelle ville ?
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Une ville"
          autoComplete="off"
          className="min-h-[52px] rounded-xl border border-primary bg-card px-4 text-base font-normal"
          data-testid="walk-guide-search"
        />
      </label>
      {shown.length > 0 && (
        <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
          {shown.map(({ guide, km }) => (
            <li key={guide.slug}>
              <button type="button" onClick={() => onPick(guide)} className="flex min-h-[60px] w-full items-center justify-between gap-3 px-4 py-2 text-left hover:bg-primary/5" data-testid="walk-guide-choice">
                <span className="text-base font-semibold">{formatCityLabel(guide.city)}</span>
                {km != null && <span className="shrink-0 text-sm font-semibold text-muted-foreground">{km < 1 ? "à moins de 1 km" : `à ${Math.round(km)} km`}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
      {query.trim() && found.length === 0 && (
        <p role="status" className="text-[15px] leading-relaxed">Le guide de cette ville est à venir. Essayez une ville voisine.</p>
      )}
    </div>
  );
}
