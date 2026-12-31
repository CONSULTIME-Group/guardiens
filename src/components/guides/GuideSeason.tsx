import type { CityFacts } from "@/data/cityGuideFacts";
import { BREAKS_TITLE, breaksLine, seasonLines, seasonSources, vetsLine } from "@/lib/guideLocal";

/** Lot GVIL1 : saison, départs et vétérinaires de la ville, sur chiffres publics. Sans station proche, les départs prennent la place de la saison. */
const GuideSeason = ({ city, facts, today }: { city: string; facts: CityFacts; today: string }) => {
  const season = facts.season ? seasonLines(facts.season) : null;
  const breaks = breaksLine(city, facts.zone, today);
  const h2 = "font-heading text-[22px] font-semibold leading-tight text-foreground md:text-[26px]";
  const text = "text-[15.5px] leading-relaxed text-foreground/85";
  return (
    <section className="max-w-5xl mx-auto px-4 pt-8 md:pt-12" data-testid="guide-season">
      <div className={`grid gap-8 rounded-[22px] bg-[#F3EEE4] p-6 md:gap-12 md:p-8 ${season || breaks ? "md:grid-cols-2" : ""}`}>
        {season ? (
          <div>
            <h2 className={h2}>{season.title}</h2>
            <p className={`mt-2 ${text}`}>{season.figures}</p>
            {season.advice && <p className={`mt-2 ${text}`}>{season.advice}</p>}
          </div>
        ) : breaks && (
          <div>
            <h2 className={h2}>{BREAKS_TITLE}</h2>
            <p className={`mt-2 ${text}`}>{breaks}</p>
          </div>
        )}
        <div>
          <h2 className={h2}>Appeler un vétérinaire</h2>
          <p className={`mt-2 ${text}`}>{vetsLine(city, facts)}</p>
          {season && breaks && (
            <>
              <h3 className="mt-5 text-[17px] font-semibold text-foreground">{BREAKS_TITLE}</h3>
              <p className={`mt-1 ${text}`}>{breaks}</p>
            </>
          )}
        </div>
      </div>
      <p className="mt-2 text-[13px] text-muted-foreground">{seasonSources(facts)}</p>
    </section>
  );
};

export default GuideSeason;
