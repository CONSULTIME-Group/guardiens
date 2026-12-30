import { useState } from "react";
import type { CityFacts } from "@/data/cityGuideFacts";
import type { ParkStatus } from "@/data/cityGuideFacts";
import { parkFilters, parkRouteUrl } from "@/lib/guideLocal";

/**
 * Lot GVIL1 : les parcs d'une ville, triés par règle (maquette « Guide de
 * ville, Marseille »). Tous les parcs restent dans la page, lus par les
 * moteurs ; le filtre ne fait que les montrer ou les replier.
 */
const FIRST = 6;

const GuideParks = ({ city, facts }: { city: string; facts: CityFacts }) => {
  const filters = parkFilters(facts.parks);
  const [status, setStatus] = useState<ParkStatus>(filters[0].key);
  const [all, setAll] = useState(false);
  const shown = facts.parks.filter((p) => p.status === status);
  const visible = new Set(all ? shown : shown.slice(0, FIRST));

  return (
    <section className="max-w-5xl mx-auto px-4 pt-8 md:pt-12" aria-labelledby="guide-parcs" data-testid="guide-parks">
      <h2 id="guide-parcs" className="font-heading text-[25px] font-semibold text-foreground md:text-[32px]">{facts.parksTitle}</h2>
      <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-foreground/80">{facts.parksNote}</p>
      {filters.length > 1 && (
        <div role="group" aria-label="Choisir une règle" className="mt-4 flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              aria-pressed={f.key === status}
              onClick={() => { setStatus(f.key); setAll(false); }}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold ${f.key === status ? "bg-foreground text-background" : "border border-[#D6C5AC] bg-card text-foreground"}`}
            >
              {f.label} <span className="font-normal opacity-70">{f.count}</span>
            </button>
          ))}
        </div>
      )}
      <ul className="m-0 mt-3 list-none border-b border-[#E6D9C4] p-0" data-testid="guide-parks-list">
        {facts.parks.map((p) => {
          const route = parkRouteUrl(p, city);
          return (
            <li key={`${p.name}-${p.area}`} hidden={!visible.has(p)}>
              <div className="grid gap-x-6 gap-y-0.5 border-t border-[#E6D9C4] py-3 md:grid-cols-[1.1fr_1.6fr_auto] md:items-center">
                <div>
                  <h3 className="text-[15.5px] font-semibold leading-snug text-foreground">{p.name}</h3>
                  {p.area && <p className="text-[13.5px] text-muted-foreground">{p.area}</p>}
                </div>
                <p className="text-[15px] leading-snug text-foreground/85">{p.rule}</p>
                <div className="flex gap-x-5">
                  {route && (
                    <a href={route} target="_blank" rel="noopener noreferrer" aria-label={`Itinéraire vers ${p.name}`} className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline-offset-4 hover:underline">
                      Itinéraire
                    </a>
                  )}
                  {p.source && (
                    <a href={p.source} target="_blank" rel="noopener noreferrer" aria-label={`Règle de ${p.name}, page de la Ville`} className="inline-flex min-h-11 items-center text-sm text-muted-foreground underline-offset-4 hover:underline">
                      Source
                    </a>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {!all && shown.length > FIRST && (
        <button type="button" onClick={() => setAll(true)} className="mt-2 inline-flex min-h-11 items-center text-[15px] font-semibold text-primary underline underline-offset-4" data-testid="guide-parks-more">
          Voir les {shown.length} lieux
        </button>
      )}
    </section>
  );
};

export default GuideParks;
