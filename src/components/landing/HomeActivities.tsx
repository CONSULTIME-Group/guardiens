/**
 * Lot HOME11, resserré par HOME14 (26/12/2026, maquette Claude Design
 * https://claude.ai/artifact/DLFFuT6H8igm4mZMmF6YsV, « Oui, go, vas-y » de
 * Jérémie) : les quatre usages en quatre colonnes, une phrase et un seul lien
 * chacun. Au téléphone, une ligne par usage avec sa petite aquarelle.
 * Le nombre de guides est lu en base quand le bloc approche de l'écran (budget
 * de lectures de l'accueil, verrou src/__tests__/p3/).
 */
import { useEffect, useRef, useState } from "react";
import { Link } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { trackEvent } from "@/lib/analytics";
import { HOME_H2, HOME_LINK } from "@/components/landing/homeCta";
import { currentDressing, seasonalArt, type SeasonVignette } from "@/lib/seasonDressing";
import imgGarde from "@/assets/aquarelles/univers-gardes-320.webp";
import imgEntraide from "@/assets/aquarelles/univers-entraide-320.webp";
import imgSorties from "@/assets/missions/spot-jeux-480.webp";
import imgBalades from "@/assets/aquarelles/es-vide-promenade-384.webp";

export interface HomeActivity {
  key: "garde" | "entraide" | "sorties" | "balades";
  title: string;
  text: string;
  image: string;
  link: { to: string; label: string };
}

/** « 150 guides de ville » ; sans chiffre lisible, la phrase s'en passe. */
export const guidesText = (guides: number | null) =>
  `Où promener son chien : parcs, sentiers et adresses dans ${guides && guides > 1 ? `${guides.toLocaleString("fr-FR")} guides de ville` : "nos guides de ville"}.`;

export const homeActivities = (guides: number | null): readonly HomeActivity[] => [
  {
    key: "garde",
    title: "Garder une maison",
    text: "Un gardien habite chez vous et s'occupe de vos animaux pendant votre absence.",
    image: imgGarde,
    link: { to: "/house-sitting", label: "Garde de maison pendant les vacances" },
  },
  {
    key: "entraide",
    title: "Se rendre service",
    text: "Un potager à arroser, des courses, un trajet, une étagère à monter.",
    image: imgEntraide,
    link: { to: "/petites-missions", label: "Voir les coups de main" },
  },
  {
    key: "sorties",
    title: "Se retrouver",
    text: "Une partie de cartes, un match, une randonnée, un marché.",
    image: imgSorties,
    link: { to: "/sorties", label: "Voir les sorties" },
  },
  {
    key: "balades",
    title: "Se balader",
    text: guidesText(guides),
    image: imgBalades,
    link: { to: "/guides", label: "Voir les guides" },
  },
];

function useGuideCount(target: React.RefObject<HTMLElement | null>): number | null {
  const [guides, setGuides] = useState<number | null>(null);
  useEffect(() => {
    const node = target.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    let active = true;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      void Promise.resolve(supabase.from("city_guides").select("id", { count: "exact", head: true }).eq("published", true))
        .then(({ count, error }) => { if (active && !error) setGuides(count ?? null); })
        .catch(() => undefined);
    }, { rootMargin: "300px 0px" });
    observer.observe(node);
    return () => { active = false; observer.disconnect(); };
  }, [target]);
  return guides;
}

/** Lot SAIS2 : pendant la saison, chaque usage a sa vignette de saison. */
const SEASON_VIGNETTE: Record<HomeActivity["key"], SeasonVignette> = { garde: "gardes", entraide: "entraide", sorties: "sorties", balades: "balades" };

export function HomeActivities() {
  const [dressing] = useState(() => currentDressing());
  const sectionRef = useRef<HTMLElement>(null);
  const activities = homeActivities(useGuideCount(sectionRef));
  return (
    <section ref={sectionRef} id="ce-que-vous-pouvez-faire" className="scroll-mt-24 bg-background pt-14 md:pt-[84px]" aria-labelledby="home-activities-title">
      <div className="lp-wide">
        <h2 id="home-activities-title" className={HOME_H2}>Garde de maison, coups de main, sorties et balades</h2>
        <ul className="mt-6 grid md:grid-cols-2 md:gap-8 lg:grid-cols-4">
          {activities.map((activity) => (
            <li key={activity.key} className="grid grid-cols-[84px_minmax(0,1fr)] gap-[18px] border-t border-border py-[18px] md:flex md:flex-col md:gap-3.5 md:border-0 md:py-0" data-testid={`home-activity-${activity.key}`}>
              <img src={seasonalArt(SEASON_VIGNETTE[activity.key], activity.image, dressing)} alt="" aria-hidden="true" width={150} height={112} loading="lazy" decoding="async" className="h-[84px] w-[84px] object-contain md:h-28 md:w-auto md:max-w-[150px] md:self-start" />
              <div className="min-w-0">
                <h3 className="font-heading text-[21px] font-bold leading-tight text-foreground md:text-[23px]">{activity.title}</h3>
                <p className="mt-2 font-body text-base leading-relaxed text-foreground md:text-[17px]">{activity.text}</p>
                <Link
                  to={activity.link.to}
                  onClick={() => void trackEvent("home_family_clicked", { metadata: { family: activity.key, target: activity.link.to } })}
                  className={`mt-1 inline-flex min-h-11 items-center ${HOME_LINK}`}
                >
                  {activity.link.label}
                </Link>
              </div>
            </li>
          ))}
        </ul>
        <p className="border-t border-border pt-5 font-body text-base leading-loose text-muted-foreground md:mt-6 md:border-0 md:pt-0">
          Et aussi :{" "}
          <Link to="/departement" className="text-primary underline underline-offset-4">les gardiens de votre département</Link>,{" "}
          <Link to="/questions" className="text-primary underline underline-offset-4">une question à poser</Link>,{" "}
          <Link to="/projets" className="text-primary underline underline-offset-4">un chantier participatif</Link>,{" "}
          <Link to="/associations" className="text-primary underline underline-offset-4">une association à soutenir</Link>.
        </p>
      </div>
    </section>
  );
}
