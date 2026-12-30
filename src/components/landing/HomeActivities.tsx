/**
 * Lot HOME11, resserré par HOME14 (26/12/2026, maquette Claude Design
 * https://claude.ai/artifact/DLFFuT6H8igm4mZMmF6YsV, « Oui, go, vas-y » de
 * Jérémie) : les quatre usages en quatre colonnes, une phrase et un seul lien
 * chacun. Au téléphone, une ligne par usage avec sa petite aquarelle.
 * Lot HOME16 (30/12/2026, maquette https://claude.ai/artifact/FsSrXmx9gzxLn7sgvQ3D7D) : six
 * entrées, avec les associations et Alma, pour que toute la largeur du site se lise ici.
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
import imgTemps from "@/assets/aquarelles/univers-ensemble-320.webp";
import imgAlma from "@/assets/aquarelles/alma-tete-156.webp";

export interface HomeActivity {
  key: "garde" | "entraide" | "sorties" | "balades" | "temps" | "alma";
  title: string;
  text: string;
  image: string;
  link: { to: string; label: string };
}

/** « 150 guides de ville » ; sans chiffre lisible, la phrase s'en passe. */
export const guidesText = (guides: number | null) =>
  `Les parcs, les sentiers et les règles pour les chiens, dans ${guides && guides > 1 ? `${guides.toLocaleString("fr-FR")} guides de ville` : "nos guides de ville"}.`;

export const homeActivities = (guides: number | null): readonly HomeActivity[] => [
  {
    key: "garde",
    title: "Faire garder sa maison",
    text: "Un gardien habite chez vous et s'occupe de vos animaux pendant votre absence.",
    image: imgGarde,
    link: { to: "/house-sitting", label: "Garde de maison pendant les vacances" },
  },
  {
    key: "entraide",
    title: "Se donner un coup de main",
    text: "Un potager à arroser, des courses, un trajet, une étagère à monter.",
    image: imgEntraide,
    link: { to: "/petites-missions", label: "Voir les coups de main" },
  },
  {
    key: "sorties",
    title: "Sortir à plusieurs",
    text: "Une randonnée, une partie de cartes, un marché. Dites ce qui vous tente et quel mois : à deux, un groupe se forme et choisit le jour.",
    image: imgSorties,
    link: { to: "/sorties", label: "Voir les sorties" },
  },
  {
    key: "balades",
    title: "Se balader avec son chien",
    text: guidesText(guides),
    image: imgBalades,
    link: { to: "/guides", label: "Voir les guides de ville" },
  },
  {
    key: "temps",
    title: "Donner de son temps",
    text: "Un refuge, un jardin partagé, un sentier à entretenir : une fois, ou chaque semaine.",
    image: imgTemps,
    link: { to: "/associations", label: "Trouver une association" },
  },
  {
    key: "alma",
    title: "Alma vous accompagne",
    text: "Elle répond à vos questions, prépare votre annonce ou votre sortie. Vous relisez, vous publiez.",
    image: imgAlma,
    link: { to: "/conseils", label: "Lire les conseils d'Alma" },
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

/** Lot SAIS2 : pendant la saison, les quatre premiers usages ont leur vignette de saison. */
const SEASON_VIGNETTE: Partial<Record<HomeActivity["key"], SeasonVignette>> = { garde: "gardes", entraide: "entraide", sorties: "sorties", balades: "balades" };

export function HomeActivities() {
  const [dressing] = useState(() => currentDressing());
  const sectionRef = useRef<HTMLElement>(null);
  const activities = homeActivities(useGuideCount(sectionRef));
  const artOf = (activity: HomeActivity) => {
    const vignette = SEASON_VIGNETTE[activity.key];
    return vignette ? seasonalArt(vignette, activity.image, dressing) : activity.image;
  };
  return (
    <section ref={sectionRef} id="ce-que-vous-pouvez-faire" className="scroll-mt-24 bg-background pt-14 md:pt-[84px]" aria-labelledby="home-activities-title">
      <div className="lp-wide">
        <h2 id="home-activities-title" className={HOME_H2}>Garde de maison, coups de main, sorties et balades</h2>
        <ul className="mt-6 grid md:grid-cols-2 md:gap-x-10 md:gap-y-9 lg:grid-cols-3 lg:gap-x-12 lg:gap-y-11">
          {activities.map((activity) => (
            <li key={activity.key} className="grid grid-cols-[84px_minmax(0,1fr)] gap-[18px] border-t border-border py-[18px] md:flex md:flex-col md:gap-3.5 md:border-0 md:py-0" data-testid={`home-activity-${activity.key}`}>
              <img src={artOf(activity)} alt="" aria-hidden="true" width={150} height={112} loading="lazy" decoding="async" className={`h-[84px] w-[84px] object-contain md:h-28 md:w-auto md:max-w-[170px] md:self-start ${activity.key === "alma" ? "rounded-full" : ""}`} />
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
          <Link to="/projets" className="text-primary underline underline-offset-4">un chantier participatif</Link>.
        </p>
      </div>
    </section>
  );
}
