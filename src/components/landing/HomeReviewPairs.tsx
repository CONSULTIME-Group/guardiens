import type { UIEvent } from "react";
import { displayName } from "@/lib/socialProofDisplay";
import { stayWhen, type HomeReviewPair } from "@/lib/homeReviewPairs";
import rencontre440 from "@/assets/aquarelles/accueil-rencontre-440.webp";
import rencontre880 from "@/assets/aquarelles/accueil-rencontre-880.webp";

const ALT = "Une femme et un homme se transmettent des clés devant une porte, un chien assis entre eux";

function Voice({ text, name, label, big, sitter }: { text: string; name: string; label: string; big: boolean; sitter?: boolean }) {
  return (
    <figure className={sitter ? `mt-[18px] pl-[22px] ${big ? "md:mt-[30px] md:pl-14" : "md:mt-4 md:pl-10"}` : `mt-[18px] ${big ? "md:mt-[34px]" : ""}`}>
      <blockquote className={`font-heading text-[19px] font-medium leading-[1.45] [text-wrap:pretty] ${big ? "md:text-[22px] md:leading-[1.38] lg:text-[28px]" : "md:text-[21px]"} ${sitter ? "text-primary" : "text-foreground"}`}>
        «{"\u00a0"}{text}{"\u00a0"}»
      </blockquote>
      <figcaption className="mt-1 text-base text-muted-foreground"><span className="font-semibold text-foreground">{displayName(name)}</span>, {label}</figcaption>
    </figure>
  );
}

/** Lot AVIS2 : une garde en grand, deux dessous, chacune racontée par les deux personnes. */
export function HomeReviewPairs({ pairs, onSwipe }: { pairs: HomeReviewPair[]; onSwipe: (event: UIEvent<HTMLDivElement>) => void }) {
  return (
    <section id="ils-lont-vecu" className="bg-background py-[46px] scroll-mt-24 md:py-[72px]" aria-labelledby="lived-title">
      <div className="lp-wide">
        <div className="mb-6 flex items-end gap-3 md:mb-8">
          <div className="min-w-0 flex-1">
            <h2 id="lived-title" className="font-heading text-3xl font-bold leading-[1.14] text-foreground md:text-5xl">Les avis des membres</h2>
            <p className="mt-2 font-body text-[17px] text-foreground md:text-[19px]">Après chaque garde, chacun donne son avis sur l'autre.</p>
          </div>
          <img src={rencontre440} alt={ALT} width={440} height={583} loading="lazy" decoding="async" className="h-[170px] w-32 shrink-0 object-contain md:hidden" />
        </div>
        <div
          role="group"
          aria-label={`${pairs.length} gardes racontées par les membres`}
          tabIndex={0}
          data-testid="home-reviews"
          onScroll={onSwipe}
          className="-mx-[22px] flex snap-x snap-mandatory scroll-pl-[22px] gap-[18px] overflow-x-auto px-[22px] pb-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:-mx-6 sm:scroll-pl-6 sm:px-6 md:mx-0 md:grid md:snap-none md:grid-cols-2 md:gap-x-16 md:gap-y-[52px] md:overflow-visible md:p-0"
        >
          {pairs.map((pair, index) => {
            const big = index === 0;
            return (
              <article
                key={`${pair.animals}-${pair.city}`}
                className={`w-[86%] shrink-0 snap-start border-t border-border pt-[18px] md:w-auto md:shrink ${big ? "md:col-span-2 md:grid md:grid-cols-[minmax(0,280px)_1fr] md:items-center md:gap-10 md:border-t-0 md:pt-0 lg:grid-cols-[420px_1fr] lg:gap-[84px]" : "md:pt-[26px]"}`}
              >
                {big && (
                  <img src={rencontre880} srcSet={`${rencontre440} 440w, ${rencontre880} 880w`} sizes="(min-width: 1024px) 420px, 280px" alt={ALT} width={880} height={1167} loading="lazy" decoding="async" className="hidden h-auto w-full md:block" />
                )}
                <div className="min-w-0">
                  <h3 className={`font-heading font-bold text-foreground [text-wrap:balance] ${big ? "text-[40px] leading-[1.1] md:text-[56px] md:leading-none lg:text-[76px]" : "text-[30px] leading-[1.1] md:text-[32px]"}`}>{pair.animals}</h3>
                  <p className="mt-1.5 text-base text-muted-foreground">{displayName(pair.city)}, {stayWhen(pair)}</p>
                  <Voice text={pair.owner_text} name={pair.owner_name} label={pair.owner_label} big={big} />
                  <Voice text={pair.sitter_text} name={pair.sitter_name} label={pair.sitter_label} big={big} sitter />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
