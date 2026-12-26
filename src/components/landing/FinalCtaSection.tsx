import { useState } from "react";
import { useTranslation } from "@/i18n/react";
import { Link } from "@/lib/router-compat";
import { trackEvent } from "@/lib/analytics";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { currentDressing, SEASON_ART } from "@/lib/seasonDressing";
import maison900 from "@/assets/aquarelles/final-arrivee-900.webp";
import maison450 from "@/assets/aquarelles/final-arrivee-450.webp";

/** Lot HOME14 : un seul bouton à la fin de l'accueil, l'inscription (ou publier, pour un membre). */
export function FinalCtaSection() {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  // Lot SAIS2 : pendant la saison, l'arrivée se fait sous la neige.
  const [dressing] = useState(() => currentDressing());
  const seasonArt = dressing ? SEASON_ART[dressing].arrivee : null;
  const artClass = "mx-auto block h-auto w-[210px] md:w-full";

  return (
    <section id="commencer" className="scroll-mt-24 bg-background py-14 md:py-[84px]" aria-labelledby="home-final-title">
      <div className="lp-wide grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_300px] md:gap-14">
        <div>
          <h2 id="home-final-title" className="font-heading text-[28px] font-bold leading-[1.14] text-foreground text-balance md:text-[44px]">{t("landing.final.title")}</h2>
          <p className="mb-8 mt-3.5 font-body text-lg leading-relaxed text-foreground md:text-[19px]">{t("landing.final.lede")}</p>
          <Button asChild size="lg" className="h-14 px-8 font-body text-lg font-semibold">
            <Link
              to={isAuthenticated ? "/sits/create" : "/inscription"}
              onClick={() => { void trackEvent(isAuthenticated ? "cta_proprio_clicked" : "cta_signup_clicked", { metadata: { location: "final_cta" } }); }}
            >
              {isAuthenticated ? t("landing.hero.cta_owner") : t("landing.hero.cta_signup")}
            </Link>
          </Button>
        </div>
        {seasonArt ? (
          <img
            src={seasonArt.src}
            alt="Aquarelle d'une personne qui arrive sous la neige devant une porte éclairée, un chien l'attend sur le seuil."
            width={seasonArt.width}
            height={seasonArt.height}
            loading="lazy"
            decoding="async"
            data-testid="final-season-art"
            className={artClass}
          />
        ) : (
          <img
            src={maison900}
            srcSet={`${maison450} 450w, ${maison900} 900w`}
            sizes="(max-width: 767px) 210px, 300px"
            alt="Aquarelle d'une personne qui arrive devant une maison de village, un chien vient l'accueillir sur le seuil."
            width={900}
            height={890}
            loading="lazy"
            decoding="async"
            className={artClass}
          />
        )}
      </div>
    </section>
  );
}
