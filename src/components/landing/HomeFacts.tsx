/**
 * « Guardiens en bref » : la définition du site, reprise telle quelle par les moteurs et les
 * assistants (lot IA1). Lot HOME17 (31/12/2026) : elle porte le dernier bouton de la page.
 */
import { useState } from "react";
import { useTranslation } from "@/i18n/react";
import { Link } from "@/lib/router-compat";
import { trackEvent } from "@/lib/analytics";
import { Button } from "@/components/ui/button";
import { SITE_DEFINITION } from "@/data/siteDefinition";
import { HOME_H2, HOME_OWNER_SIGNUP } from "@/components/landing/homeCta";
import { currentDressing, SEASON_ART } from "@/lib/seasonDressing";
import maison900 from "@/assets/aquarelles/final-arrivee-900.webp";
import maison450 from "@/assets/aquarelles/final-arrivee-450.webp";

export function HomeFacts({ isMember = false }: { isMember?: boolean }) {
  const { t } = useTranslation();
  // Lot SAIS2 : pendant la saison, l'arrivée se fait sous la neige.
  const [dressing] = useState(() => currentDressing());
  const art = dressing
    ? { ...SEASON_ART[dressing].arrivee, srcSet: undefined, alt: "Aquarelle d'une personne qui arrive sous la neige devant une porte éclairée, un chien l'attend sur le seuil." }
    : { src: maison900, srcSet: `${maison450} 450w, ${maison900} 900w`, width: 900, height: 890, alt: "Aquarelle d'une personne qui arrive devant une maison de village, un chien vient l'accueillir sur le seuil." };
  return (
    <section id="guardiens-en-bref" className="scroll-mt-24 bg-white py-[50px] dark:bg-card md:py-16" aria-labelledby="home-facts-title">
      <div className="lp-wide grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_320px] md:gap-20">
        <div>
          <h2 id="home-facts-title" className={HOME_H2}>Guardiens en bref</h2>
          <p className="mb-7 mt-3.5 font-body text-lg leading-relaxed text-foreground">{SITE_DEFINITION}</p>
          <Button asChild className="h-14 w-full rounded-full bg-primary px-8 font-body text-lg font-semibold text-primary-foreground md:w-auto">
            <Link
              to={isMember ? "/sits/create" : HOME_OWNER_SIGNUP}
              onClick={() => { void trackEvent(isMember ? "cta_proprio_clicked" : "cta_signup_clicked", { metadata: isMember ? { location: "final_cta" } : { location: "final_cta", role: "owner" } }); }}
            >
              {isMember ? t("landing.hero.cta_owner") : t("landing.hero.cta_visitor_owner")}
            </Link>
          </Button>
        </div>
        <img src={art.src} srcSet={art.srcSet} sizes="320px" alt={art.alt} width={art.width} height={art.height} loading="lazy" decoding="async" data-testid="final-art" className="mx-auto hidden h-auto w-full md:block" />
      </div>
    </section>
  );
}
