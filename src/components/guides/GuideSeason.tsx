import type { CityFacts } from "@/data/cityGuideFacts";
import { BREAKS_TITLE, breaksLine, seasonLines, vetsLine } from "@/lib/guideLocal";

/** Lot GVIL1 : saison, départs et vétérinaires de la ville, sur chiffres publics. */
const GuideSeason = ({ city, facts, today }: { city: string; facts: CityFacts; today: string }) => {
  const season = seasonLines(facts.season);
  const breaks = breaksLine(city, facts.zone, today);
  const h2 = "font-heading text-[22px] font-semibold leading-tight text-foreground md:text-[26px]";
  return (
    <section className="max-w-5xl mx-auto px-4 pt-8 md:pt-12" data-testid="guide-season">
      <div className="grid gap-8 rounded-[22px] bg-[#F3EEE4] p-6 md:grid-cols-2 md:gap-12 md:p-8">
        <div>
          <h2 className={h2}>{season.title}</h2>
          <p className="mt-2 text-[15.5px] leading-relaxed text-foreground/85">{season.figures}</p>
          {season.advice && <p className="mt-2 text-[15.5px] leading-relaxed text-foreground/85">{season.advice}</p>}
        </div>
        <div>
          <h2 className={h2}>Appeler un vétérinaire</h2>
          <p className="mt-2 text-[15.5px] leading-relaxed text-foreground/85">{vetsLine(city, facts.vets)}</p>
          {breaks && (
            <>
              <h3 className="mt-5 text-[17px] font-semibold text-foreground">{BREAKS_TITLE}</h3>
              <p className="mt-1 text-[15.5px] leading-relaxed text-foreground/85">{breaks}</p>
            </>
          )}
        </div>
      </div>
      <p className="mt-2 text-[13px] text-muted-foreground">Sources : Météo-France, Insee (équipements 2025), ministère de l'Éducation nationale.</p>
    </section>
  );
};

export default GuideSeason;
