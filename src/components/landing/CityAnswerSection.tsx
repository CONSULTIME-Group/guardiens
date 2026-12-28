/**
 * Lot VILLE1 (27/12/2026) : la réponse à « Qui est près de chez vous ? », sous le
 * hero. La ville dit qui est là, le visiteur choisit ce qui le tente, le bouton
 * suit son choix. Montée après une recherche seulement.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { useRecentPublishedSits } from "@/hooks/useRecentPublishedSits";
import { haversineDistance } from "@/lib/geocode";
import { trackEvent } from "@/lib/analytics";
import { homeCtaTarget } from "@/components/landing/homeCta";
import { currentDressing, seasonalArt, type SeasonVignette } from "@/lib/seasonDressing";
import { answerHeadline, cityWishes, type CityAnswer, type WishKey } from "@/lib/cityAnswer";
import imgGarde from "@/assets/aquarelles/univers-gardes-320.webp";
import imgEntraide from "@/assets/aquarelles/univers-entraide-320.webp";
import imgSorties from "@/assets/missions/spot-jeux-480.webp";
import imgBalades from "@/assets/aquarelles/es-vide-promenade-384.webp";

const ART: Record<WishKey, { season: SeasonVignette; image: string }> = {
  maison: { season: "gardes", image: imgGarde },
  aide: { season: "entraide", image: imgEntraide },
  sortie: { season: "sorties", image: imgSorties },
  garder: { season: "balades", image: imgBalades },
};

/** Un visiteur qui veut faire garder sa maison arrive à l'inscription avec le rôle propriétaire. */
export function wishTarget(key: WishKey, to: string, isMember: boolean): string {
  if (key === "garder" || isMember) return to;
  const signup = homeCtaTarget(to, false);
  return key === "maison" ? signup.replace("?", "?role=owner&") : signup;
}

export default function CityAnswerSection({ answer, lat, lng, isMember }: { answer: CityAnswer; lat: number; lng: number; isMember: boolean }) {
  const { data: sits = [] } = useRecentPublishedSits();
  const [choice, setChoice] = useState<WishKey | null>(null);
  const [dressing] = useState(() => currentDressing());
  const titleRef = useRef<HTMLHeadingElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const smooth = (): ScrollBehavior => (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

  // La réponse vient à l'écran : au téléphone, elle est sous le hero.
  useEffect(() => {
    setChoice(null);
    void trackEvent("home_city_answer_seen", { source: "landing", metadata: { members: answer.members, radius: answer.radius } });
    titleRef.current?.focus({ preventScroll: true });
    titleRef.current?.closest("section")?.scrollIntoView?.({ behavior: smooth(), block: "start" });
  }, [answer]);

  const wishes = useMemo(() => {
    const km = sits.flatMap((s) => (s.owner?.latitude != null && s.owner.longitude != null ? [haversineDistance(lat, lng, s.owner.latitude, s.owner.longitude)] : []));
    return cityWishes(answer, { open: sits.length, nearestKm: km.length ? Math.round(Math.min(...km)) : null });
  }, [answer, lat, lng, sits]);

  const headline = answerHeadline(answer);
  const picked = wishes.find((w) => w.key === choice) ?? (isMember ? wishes[0] : null);

  const pick = (key: WishKey) => {
    const next = key === choice ? null : key;
    setChoice(next);
    if (!next) return;
    void trackEvent("home_city_wish_picked", { source: "landing", metadata: { wish: next, members: answer.members } });
    ctaRef.current?.scrollIntoView?.({ behavior: smooth(), block: "nearest" });
  };

  return (
    <section data-look-after-hero data-testid="city-answer" className="scroll-mt-16 bg-background py-9 md:py-14" aria-labelledby="city-answer-title">
      <div className="lp-wide grid gap-x-16 gap-y-6 md:grid-cols-2">
          <div className="md:self-end">
            <h2 ref={titleRef} tabIndex={-1} id="city-answer-title" className="font-heading text-[30px] md:text-[44px] font-bold leading-[1.13] text-foreground text-balance outline-none">{headline.title}</h2>
            <p className="mt-2.5 max-w-md font-body text-[17px] md:text-[19px] leading-relaxed text-foreground">{headline.text}</p>
          </div>
        <div className="md:col-start-2 md:row-span-2 md:row-start-1">
          <p id="city-answer-wishes" className="mb-2.5 font-body text-[17px] md:text-[19px] font-semibold text-foreground">Et vous, qu'est-ce qui vous tente ?</p>
          <ul className="border-b border-border" aria-labelledby="city-answer-wishes">
            {wishes.map((w) => (
              <li key={w.key} className="border-t border-border">
                <button
                  type="button"
                  aria-pressed={choice === w.key}
                  onClick={() => pick(w.key)}
                  className={`flex min-h-[84px] w-full items-center gap-3.5 px-2.5 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${choice === w.key ? "bg-primary/10" : "[@media(hover:hover)]:hover:bg-primary/5"}`}
                >
                  <img src={seasonalArt(ART[w.key].season, ART[w.key].image, dressing)} alt="" width={58} height={58} className="h-[58px] w-[58px] flex-none object-contain" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-heading text-[19px] font-bold leading-snug text-foreground">{w.title}</span>
                    <span className="block font-body text-base leading-snug text-foreground">{w.text}</span>
                  </span>
                  <span aria-hidden="true" className={`h-6 w-6 flex-none rounded-full bg-card ${choice === w.key ? "border-[7px] border-primary" : "border-2 border-muted-foreground"}`} />
                </button>
              </li>
            ))}
          </ul>
        </div>
          <div ref={ctaRef} className="scroll-mb-24 md:col-start-1 md:row-start-2 md:mt-4 md:self-start">
            <Button asChild className="h-14 w-full md:w-auto rounded-full bg-primary px-8 font-body text-lg font-semibold text-primary-foreground">
              <Link
                to={picked ? wishTarget(picked.key, picked.to, isMember) : "/inscription"}
                data-testid="city-answer-cta"
                onClick={() => { if (!isMember) void trackEvent("cta_signup_clicked", { metadata: { location: "reponse-ville", wish: choice, members: answer.members }, transport: "beacon" }); }}
              >
                {picked ? picked.cta : headline.join}
              </Link>
            </Button>
            {!isMember && <p className="mt-3.5 text-center font-body text-base text-muted-foreground md:text-left">C'est gratuit.</p>}
          </div>
      </div>
    </section>
  );
}
