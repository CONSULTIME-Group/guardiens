/**
 * Lot HOME17 (31/12/2026) : les groupes de sortie, expliqués sur l'accueil. Un goût touché
 * montre la question que le site pose (perron_idea), puis les trois temps d'un groupe.
 * Seuls des goûts qui ouvrent un groupe sont montrés (perron_tastes). Le nombre d'amateurs
 * est lu quand le bloc approche de l'écran, un goût à la fois.
 */
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { trackEvent } from "@/lib/analytics";
import { useInView } from "@/hooks/useInView";
import { parisTodayIso } from "@/lib/sitSearchRules";
import { HOME_H2, HOME_LINK, NEAR_SCREEN } from "@/components/landing/homeCta";
import { MIN_TASTE } from "@/components/landing/CityAnswerSection";
import { activityVerb, monthName, monthsAhead, WISH_PARAM, wishParam, type NamedActivity } from "@/lib/perrons";
import marcheurs from "@/assets/aquarelles/sortie-marcheurs-480.webp";
import cuisine from "@/assets/aquarelles/sortie-cuisine-480.webp";
import jardin from "@/assets/missions/spot-jardin-480.webp";
import jeux from "@/assets/missions/spot-jeux-480.webp";

export interface HomeTaste { taste: string; label: string; activity: NamedActivity; loved: string; image: string; warm?: boolean }

export const HOME_TASTES: readonly HomeTaste[] = [
  { taste: "Randonnée", label: "Randonnée", activity: "randonnee", loved: "la randonnée", image: marcheurs },
  { taste: "Cuisine", label: "Cuisine", activity: "cuisine", loved: "la cuisine", image: cuisine },
  { taste: "Jardinage", label: "Jardinage", activity: "jardinage", loved: "jardiner", image: jardin, warm: true },
  { taste: "Jeux de société", label: "Jeux", activity: "jeux_societe", loved: "les jeux de société", image: jeux },
];

export const GROUP_STEPS = [
  { title: "Vous dites oui", text: "Guardiens vous propose une activité d'après les goûts de votre profil. Vous pouvez aussi proposer la vôtre." },
  { title: "À partir de deux, le groupe se forme", text: "Quelqu'un dit oui à la même activité, le même mois, à 30 km au plus. D'autres peuvent vous rejoindre." },
  { title: "Vous choisissez le jour ensemble", text: "Le jour qui convient au plus grand nombre est retenu. Un capitaine, choisi par le groupe, fixe l'heure et le lieu." },
] as const;

/** Le premier mois que le site propose ; le jardin attend le printemps quand il est à portée. */
export function tasteMonth(taste: Pick<HomeTaste, "warm">, now: Date = new Date()): string {
  const months = monthsAhead(parisTodayIso(now));
  const spring = taste.warm ? months.find((m) => Number(m.slice(5, 7)) >= 3 && Number(m.slice(5, 7)) <= 10) : undefined;
  return spring ?? months[0];
}

export function HomeGroups() {
  const { ref: sectionRef, inView: seen } = useInView<HTMLElement>(NEAR_SCREEN);
  const [index, setIndex] = useState(0);
  const current = HOME_TASTES[index];
  const month = tasteMonth(current);
  const { data: fans = null } = useQuery({
    queryKey: ["home-taste-count", current.taste],
    enabled: seen,
    staleTime: 60 * 60 * 1000,
    queryFn: async (): Promise<number | null> => {
      const { count, error } = await supabase.from("public_sitter_profiles").select("user_id", { count: "exact", head: true }).contains("interests", [current.taste]);
      return error ? null : count ?? null;
    },
  });

  return (
    <section ref={sectionRef} id="groupes-de-sortie" className="scroll-mt-24 bg-white py-[50px] dark:bg-card md:py-[84px]" aria-labelledby="home-groups-title">
      <div className="lp-wide">
        <div className="grid gap-5 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:items-center md:gap-20">
          <div>
            <h2 id="home-groups-title" className={HOME_H2}>Dites ce que vous aimez, un groupe se forme</h2>
            <p className="mt-4 font-body text-lg leading-relaxed text-foreground">Plus votre profil est précis, plus Guardiens vous propose des sorties qui vous ressemblent, avec ou sans garde.</p>
            <div role="group" aria-label="Choisissez un goût" className="mt-5 flex flex-wrap gap-2.5 md:mt-6 md:gap-2.5">
              {HOME_TASTES.map((taste, i) => (
                <button
                  key={taste.taste}
                  type="button"
                  aria-pressed={i === index}
                  onClick={() => { setIndex(i); void trackEvent("home_taste_picked", { source: "landing", metadata: { taste: taste.activity } }); }}
                  className={`min-h-12 rounded-full border-[1.5px] border-primary px-[18px] font-body text-[17px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 md:px-5 ${i === index ? "bg-primary text-primary-foreground" : "text-primary hover:bg-primary/5"}`}
                >
                  {taste.label}
                </button>
              ))}
            </div>
          </div>
          <div aria-live="polite" className="grid items-center gap-9 md:min-h-[300px] md:grid-cols-2">
            <img src={current.image} alt="" width={480} height={480} loading="lazy" decoding="async" className="hidden h-[280px] w-full object-contain md:block" />
            <div>
              <h3 className="font-heading text-[22px] font-bold leading-tight text-foreground md:text-[26px]">{activityVerb(current.activity)} en {monthName(month)}, ça vous tente{"\u00a0"}?</h3>
              <p className="mt-2 min-h-[1.6em] font-body text-lg leading-relaxed text-foreground">{fans !== null && fans >= MIN_TASTE ? `${fans.toLocaleString("fr-FR")} membres aiment ${current.loved}.` : ""}</p>
              <Link to={`/sorties?${WISH_PARAM}=${wishParam(current.activity, month)}`} className={`inline-flex min-h-11 items-center ${HOME_LINK}`}>Oui, ça me tente</Link>
            </div>
          </div>
        </div>
        <ol className="mt-6 grid gap-[18px] border-t-2 border-primary pt-[22px] md:mt-11 md:grid-cols-3 md:gap-9 md:pt-[30px]">
          {GROUP_STEPS.map((step) => (
            <li key={step.title}>
              <h3 className="font-heading text-xl font-bold leading-snug text-foreground">{step.title}</h3>
              <p className="mt-0.5 font-body text-[17px] leading-normal text-foreground md:mt-1.5">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
