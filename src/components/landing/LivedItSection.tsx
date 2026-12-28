import { useRef, type UIEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { getHomeSocialProof, hasEnoughHomeSocialProof } from "@/lib/homeSocialProof";
import { displayName, proofExcerpt } from "@/lib/socialProofDisplay";
import { getHomeReviewPairs, HOME_REVIEW_PAIRS_MIN } from "@/lib/homeReviewPairs";
import { HomeReviewPairs } from "@/components/landing/HomeReviewPairs";
import { trackEvent } from "@/lib/analytics";

const formatter = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "Europe/Paris" });

export function LivedItSection() {
  const { data = [], isLoading, isError } = useQuery({
    queryKey: ["home-social-proof"],
    queryFn: getHomeSocialProof,
    staleTime: 5 * 60 * 1000,
  });
  // Lot AVIS2 : deux gardes choisies au moins, et la section les raconte à deux voix. Sinon, les avis récents.
  const { data: pairs = [], isLoading: pairsLoading } = useQuery({
    queryKey: ["home-review-pairs"],
    queryFn: getHomeReviewPairs,
    staleTime: 5 * 60 * 1000,
  });
  // Un seul relevé par visite de la page, au premier vrai glissement.
  const swiped = useRef(false);
  const onSwipe = (event: UIEvent<HTMLDivElement>) => {
    if (swiped.current || event.currentTarget.scrollLeft < 60) return;
    swiped.current = true;
    void trackEvent("home_reviews_swiped", { source: "landing" });
  };
  if (pairsLoading) return null;
  if (pairs.length >= HOME_REVIEW_PAIRS_MIN) return <HomeReviewPairs pairs={pairs} onSwipe={onSwipe} />;
  if (isLoading || isError || !hasEnoughHomeSocialProof(data)) return null;
  return (
    <section id="ils-lont-vecu" className="bg-muted/30 py-[52px] scroll-mt-24 md:py-20" aria-labelledby="lived-title">
      <div className="lp-wide">
        <p className="mb-4 text-center text-xs font-medium uppercase tracking-[0.2em] text-primary">Ils l'ont vécu</p>
        {/* Lot HOME11 : intertitre sur les mots recherchés, l'émotion passe au surtitre. */}
        <h2 id="lived-title" className="text-center font-heading text-3xl font-semibold text-foreground md:text-5xl">Les avis des membres</h2>
        <p className="mx-auto mt-4 max-w-2xl text-center font-body text-base text-muted-foreground">Ici, on finit par se connaître. Après chaque garde, chacun laisse un avis sur l'autre.</p>
        {/* Lot AVIS1 : au téléphone, les avis se font glisser (six cartes empilées prenaient 2 206 px).
            Tous restent dans la page. À partir de 768 px, la grille ne change pas. */}
        <div
          role="group"
          aria-label={`${data.length} avis de membres`}
          tabIndex={0}
          data-testid="home-reviews"
          onScroll={onSwipe}
          className="-mx-[22px] mt-8 flex snap-x snap-mandatory scroll-pl-[22px] gap-3.5 overflow-x-auto px-[22px] pb-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:-mx-6 sm:scroll-pl-6 sm:px-6 md:mx-0 md:mt-10 md:grid md:snap-none md:grid-cols-2 md:gap-5 md:overflow-visible md:p-0 lg:grid-cols-3"
        >
          {data.map((item, index) => (
            <article key={`${item.proof_type}-${item.happened_at}-${index}`} className="w-[84%] shrink-0 snap-start rounded-lg border border-border bg-card p-[22px] md:w-auto md:shrink md:p-6">
              <p className="font-heading text-lg leading-relaxed text-foreground">«{"\u00a0"}{proofExcerpt(item.proof_text)}{"\u00a0"}»</p>
              <p className="mt-5 text-[15px] font-semibold md:text-sm text-foreground">{displayName(item.first_name)}{item.city ? `, ${displayName(item.city)}` : ""}</p>
              <time className="mt-1 block text-[15px] text-muted-foreground md:text-xs" dateTime={item.happened_at}>{formatter.format(new Date(item.happened_at))}</time>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
