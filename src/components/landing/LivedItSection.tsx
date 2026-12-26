import { useQuery } from "@tanstack/react-query";
import { getHomeSocialProof, hasEnoughHomeSocialProof, homeReviews } from "@/lib/homeSocialProof";
import { HOME_H2 } from "@/components/landing/homeCta";
import { displayName, proofExcerpt } from "@/lib/socialProofDisplay";

const formatter = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "Europe/Paris" });

/** Lot HOME14 : trois avis côte à côte, chacun assez court pour se lire d'un trait. */
const HOME_REVIEW_MAX = 200;

export function LivedItSection() {
  const { data = [], isLoading, isError } = useQuery({
    queryKey: ["home-social-proof"],
    queryFn: getHomeSocialProof,
    staleTime: 5 * 60 * 1000,
  });
  if (isLoading || isError || !hasEnoughHomeSocialProof(data)) return null;
  const reviews = homeReviews(data);
  return (
    <section id="ils-lont-vecu" className="scroll-mt-24 bg-background pt-14 md:pt-[84px]" aria-labelledby="lived-title">
      <div className="lp-wide">
        <h2 id="lived-title" className={HOME_H2}>Ils l'ont vécu</h2>
        <div className="mt-6 grid gap-8 md:grid-cols-3 md:gap-10">
          {reviews.map((item, index) => (
            <figure key={`${item.proof_type}-${item.happened_at}-${index}`} data-testid="home-review">
              <blockquote className="font-heading text-lg font-medium leading-[1.55] text-foreground md:text-[19px]">«{"\u00a0"}{proofExcerpt(item.proof_text, HOME_REVIEW_MAX)}{"\u00a0"}»</blockquote>
              <figcaption className="mt-3.5 font-body text-base">
                <span className="block font-semibold text-foreground">{displayName(item.first_name)}{item.city ? `, ${displayName(item.city)}` : ""}</span>
                <time className="text-muted-foreground" dateTime={item.happened_at}>{formatter.format(new Date(item.happened_at))}</time>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
