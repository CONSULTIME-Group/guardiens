import { useQuery } from "@tanstack/react-query";
import { useInView } from "@/hooks/useInView";
import { HOME_H2, NEAR_SCREEN } from "@/components/landing/homeCta";
import { bigPairFirst, getHomeReviewScore, pairHeading, reviewScoreLine, shownExcerpt, voiceSignature, type HomeReviewPair } from "@/lib/homeReviewPairs";

function Stay({ pair }: { pair: HomeReviewPair }) {
  const { title, where } = pairHeading(pair);
  return <span className="block font-normal text-foreground/75">{title}, {where}</span>;
}

function Voice({ text, name, pair, big = false, sitter = false }: { text: string; name: string; pair?: HomeReviewPair; big?: boolean; sitter?: boolean }) {
  return (
    <figure>
      <blockquote className={`font-heading [text-wrap:pretty] ${big ? "text-[26px] font-semibold leading-[1.3] md:text-[34px]" : "text-[19px] font-medium leading-[1.42] md:text-[21px]"} ${sitter ? "text-primary" : "text-foreground"}`}>
        «{"\u00a0"}{shownExcerpt(text)}{"\u00a0"}»
      </blockquote>
      <figcaption className="mt-2.5 font-body text-base font-semibold leading-normal text-foreground">
        {name}
        {pair && <Stay pair={pair} />}
      </figcaption>
    </figure>
  );
}

/**
 * Lot AVIS2, refait par HOME17 (31/12/2026) : une garde en grand, racontée par les deux
 * personnes, puis une voix de propriétaire et une voix de gardien.
 */
export function HomeReviewPairs({ pairs }: { pairs: HomeReviewPair[] }) {
  const { ref, inView } = useInView<HTMLElement>(NEAR_SCREEN);
  const { data: score = null } = useQuery({ queryKey: ["home-review-score"], queryFn: getHomeReviewScore, enabled: inView, staleTime: 60 * 60 * 1000 });
  const [main, ...others] = bigPairFirst(pairs);
  return (
    <section ref={ref} id="ils-lont-vecu" className="scroll-mt-24 bg-background py-[50px] md:py-[84px]" aria-labelledby="lived-title">
      <div className="lp-wide">
        <h2 id="lived-title" className={HOME_H2}>Ce qu'ils en disent après la garde</h2>
        <p className="mb-7 mt-3 font-body text-lg leading-relaxed text-foreground md:mb-11">Le propriétaire et le gardien donnent chacun leur avis. {reviewScoreLine(score)}</p>
        <div className="grid gap-7 md:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] md:gap-14 lg:gap-[72px]" data-testid="home-reviews">
          <div className="items-center gap-9 lg:grid lg:grid-cols-[230px_minmax(0,1fr)]">
            <img src="/cles/cartes/cle_confiee.webp" alt="" width={400} height={400} loading="lazy" decoding="async" className="hidden h-auto w-full lg:block" />
            <article className="grid gap-6">
              <Voice text={main.owner_text} name={voiceSignature(main.owner_label, main.owner_name)} big />
              <Voice text={main.sitter_text} name={voiceSignature(main.sitter_label, main.sitter_name)} pair={main} sitter />
            </article>
          </div>
          <div className="grid content-center gap-8 border-t border-[#C9C2B2] pt-[26px] dark:border-border md:border-l md:border-t-0 md:pl-10 md:pt-0 lg:pl-12">
            {others.slice(0, 2).map((pair, index) => (
              <article key={`${pair.place}-${pair.days}`} className={index ? "hidden md:block" : ""}>
                {index
                  ? <Voice text={pair.sitter_text} name={voiceSignature(pair.sitter_label, pair.sitter_name)} pair={pair} />
                  : <Voice text={pair.owner_text} name={voiceSignature(pair.owner_label, pair.owner_name)} pair={pair} />}
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
