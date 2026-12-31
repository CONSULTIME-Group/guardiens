/**
 * Les six usages de Guardiens (lots HOME11, HOME14, HOME16), resserrés par HOME17
 * (31/12/2026) : une phrase courte chacun. Au téléphone, le titre porte le lien.
 * Le nombre de guides est lu en base quand le bloc approche de l'écran (budget
 * de lectures de l'accueil, verrou src/__tests__/p3/).
 */
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { useInView } from "@/hooks/useInView";
import { trackEvent } from "@/lib/analytics";
import { HOME_H2, HOME_LINK, NEAR_SCREEN } from "@/components/landing/homeCta";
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
  `Les parcs, les sentiers et les règles, dans ${guides && guides > 1 ? `${guides.toLocaleString("fr-FR")} guides de ville` : "nos guides de ville"}.`;

export const homeActivities = (guides: number | null): readonly HomeActivity[] => [
  {
    key: "garde",
    title: "Faire garder sa maison",
    text: "Un gardien habite chez vous et s'occupe de vos animaux.",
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
    text: "Dites ce qui vous tente : à partir de deux, un groupe se forme.",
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
    text: "Un refuge, un jardin partagé, un sentier à entretenir.",
    image: imgTemps,
    link: { to: "/associations", label: "Trouver une association" },
  },
  {
    key: "alma",
    title: "Alma vous accompagne",
    text: "Elle répond à vos questions et prépare votre annonce ou votre sortie.",
    image: imgAlma,
    link: { to: "/conseils", label: "Lire les conseils d'Alma" },
  },
];

/** Lot SAIS2 : pendant la saison, les quatre premiers usages ont leur vignette de saison. */
const SEASON_VIGNETTE: Partial<Record<HomeActivity["key"], SeasonVignette>> = { garde: "gardes", entraide: "entraide", sorties: "sorties", balades: "balades" };

export function HomeActivities() {
  const [dressing] = useState(() => currentDressing());
  const { ref: sectionRef, inView: seen } = useInView<HTMLElement>(NEAR_SCREEN);
  const { data: guides = null } = useQuery({
    queryKey: ["home-guide-count"],
    enabled: seen,
    staleTime: 60 * 60 * 1000,
    queryFn: async (): Promise<number | null> => {
      const { count, error } = await supabase.from("city_guides").select("id", { count: "exact", head: true }).eq("published", true);
      return error ? null : count ?? null;
    },
  });
  const activities = homeActivities(guides);
  const artOf = (activity: HomeActivity) => {
    const vignette = SEASON_VIGNETTE[activity.key];
    return vignette ? seasonalArt(vignette, activity.image, dressing) : activity.image;
  };
  const clicked = (activity: HomeActivity) => void trackEvent("home_family_clicked", { metadata: { family: activity.key, target: activity.link.to } });
  return (
    <section ref={sectionRef} id="ce-que-vous-pouvez-faire" className="scroll-mt-24 bg-background pb-9 pt-10 md:pb-[72px] md:pt-20" aria-labelledby="home-activities-title">
      <div className="lp-wide">
        <h2 id="home-activities-title" className={HOME_H2}>Que peut-on faire sur Guardiens{"\u00a0"}?</h2>
        <ul className="mt-6 grid gap-5 md:mt-11 md:grid-cols-3 md:gap-x-12 md:gap-y-[52px]">
          {activities.map((activity) => (
            <li key={activity.key} className="grid grid-cols-[112px_minmax(0,1fr)] items-start gap-[18px] md:flex md:flex-col md:gap-4" data-testid={`home-activity-${activity.key}`}>
              <img src={artOf(activity)} alt="" aria-hidden="true" width={320} height={240} loading="lazy" decoding="async" className={activity.key === "alma" ? "h-[104px] w-[104px] rounded-full object-contain md:mt-10 md:h-[150px] md:w-[150px]" : "h-[116px] w-full object-contain md:h-[190px] md:object-left-bottom"} />
              <div className="min-w-0">
                <h3 className="font-heading text-[21px] font-bold leading-tight text-foreground md:text-[26px]">
                  <Link to={activity.link.to} onClick={() => clicked(activity)} className="inline-block py-1 text-primary underline decoration-1 underline-offset-[5px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-foreground md:no-underline md:hover:underline">{activity.title}</Link>
                </h3>
                <p className="font-body text-[17px] leading-normal text-foreground md:text-lg">{activity.text}</p>
                <Link
                  to={activity.link.to}
                  onClick={() => clicked(activity)}
                  className={`mt-1 hidden min-h-11 items-center ${HOME_LINK} md:inline-flex`}
                >
                  {activity.link.label}
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
