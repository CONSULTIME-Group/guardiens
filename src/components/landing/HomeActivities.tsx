/**
 * Lot HOME11 (13/12/2026, audit claude/lots/audit-home-12-decembre-2026.md) :
 * les quatre usages du site, chacun avec un surtitre, un titre porteur des mots
 * recherchés, une phrase qui dit ce que c'est, un chiffre vivant et des liens
 * vers les pages que Google montre déjà (Search Console au 02/12/2026 :
 * /house-sitting/lyon, paris et grenoble, guides de Lyon, Nantes, Marseille et
 * Chambéry). Remplace les trois familles (HomeFamilies) sous les chiffres.
 * Les comptes sont des lectures d'en-tête demandées quand le bloc approche de
 * l'écran (budget de lectures de l'accueil, verrou src/__tests__/p3/).
 */
import { useEffect, useRef, useState } from "react";
import { Link } from "@/lib/router-compat";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { trackEvent } from "@/lib/analytics";
import { homeCtaTarget } from "@/components/landing/homeCta";
import { familyCountLine, type FamilyCounts } from "@/components/landing/HomeFamilies";
import imgGarde from "@/assets/aquarelles/univers-gardes-320.webp";
import { SeasonGreeting } from "@/components/season/SeasonDressing";
import { currentDressing, SEASON_ART, seasonalArt, type SeasonVignette } from "@/lib/seasonDressing";
import { LookBranch } from "@/components/look/LookDecor";
import { isLookOn } from "@/lib/lookPreview";
import imgEntraide from "@/assets/aquarelles/univers-entraide-320.webp";
import imgSorties from "@/assets/missions/spot-jeux-480.webp";
import imgBalades from "@/assets/aquarelles/es-vide-promenade-384.webp";

export type ActivityCounts = FamilyCounts & { guides: number | null };

export interface ActivityLink { to: string; label: string; member?: boolean }

export interface HomeActivity {
  key: "garde" | "entraide" | "sorties" | "balades";
  eyebrow: string;
  title: string;
  text: string;
  image: string;
  links: ActivityLink[];
}

export const HOME_ACTIVITIES: readonly HomeActivity[] = [
  {
    key: "garde",
    eyebrow: "Partir tranquille",
    title: "Garde de maison et d'animaux",
    text: "C'est le house-sitting entre particuliers : un gardien habite chez vous pendant votre absence et s'occupe de vos chiens, chats ou poules. Vos animaux gardent leurs habitudes, la maison reste habitée.",
    image: imgGarde,
    links: [
      { to: "/annonces", label: "Voir les annonces" },
      { to: "/house-sitting/lyon", label: "Home sitting à Lyon" },
      { to: "/house-sitting/paris", label: "Home sitting à Paris" },
      { to: "/house-sitting/grenoble", label: "Home sitting à Grenoble" },
    ],
  },
  {
    key: "entraide",
    eyebrow: "Se rendre service",
    title: "Coups de main entre particuliers",
    text: "Un potager à arroser, des courses, un trajet, une étagère à monter : vous demandez, quelqu'un tout près répond « Je peux ».",
    image: imgEntraide,
    links: [
      { to: "/petites-missions/creer", label: "Demander un coup de main", member: true },
      { to: "/petites-missions", label: "Voir l'entraide" },
    ],
  },
  {
    key: "sorties",
    eyebrow: "Se retrouver",
    title: "Sorties près de chez vous",
    text: "Une sortie, c'est un moment que l'on propose autour de chez soi : une partie de cartes, un match, une randonnée, un marché. Vous proposez, ceux qui en ont envie viennent.",
    image: imgSorties,
    links: [
      { to: "/sorties/proposer", label: "Proposer une sortie", member: true },
      { to: "/sorties", label: "Voir les sorties" },
    ],
  },
  {
    key: "balades",
    eyebrow: "Se balader",
    title: "Où promener son chien",
    text: "Parcs, sentiers et adresses utiles, repérés ville par ville, et les balades préférées des membres.",
    image: imgBalades,
    links: [
      { to: "/guides/lyon", label: "Lyon" },
      { to: "/guides/nantes", label: "Nantes" },
      { to: "/guides/marseille", label: "Marseille" },
      { to: "/guides/chambery", label: "Chambéry" },
      { to: "/guides", label: "Tous les guides" },
    ],
  },
] as const;

/** Phrase du chiffre vivant d'un usage ; null quand il n'y a rien de juste à dire. */
export function activityCountLine(key: HomeActivity["key"], counts: ActivityCounts): string | null {
  if (key === "garde") return familyCountLine("garde", counts.garde);
  if (key === "entraide") return familyCountLine("entraide", counts.entraide);
  if (key === "sorties") return familyCountLine("sorties", counts.sorties);
  if (counts.guides === null || counts.guides <= 0) return null;
  return counts.guides === 1 ? "1 guide de ville" : `${counts.guides} guides de ville`;
}

function useActivityCounts(target: React.RefObject<HTMLElement | null>): ActivityCounts {
  const [counts, setCounts] = useState<ActivityCounts>({ garde: null, entraide: null, sorties: null, guides: null });
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const node = target.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setVisible(true);
        observer.disconnect();
      }
    }, { rootMargin: "300px 0px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, [target]);
  useEffect(() => {
    if (!visible) return;
    let active = true;
    const now = new Date().toISOString();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = supabase as any;
    void Promise.all([
      db.from("public_open_sits").select("id", { count: "exact", head: true }).eq("has_ended", false),
      db.from("public_small_missions").select("id", { count: "exact", head: true }).eq("status", "open").eq("mission_type", "besoin").neq("category", "projet"),
      db.from("public_outings").select("id", { count: "exact", head: true }).eq("status", "open").gt("starts_at", now),
      db.from("city_guides").select("id", { count: "exact", head: true }).eq("published", true),
    ]).then(([sits, needs, outings, guides]) => {
      if (!active) return;
      const read = (result: { count: number | null; error: unknown }) => (result.error ? null : result.count ?? null);
      setCounts({ garde: read(sits), entraide: read(needs), sorties: read(outings), guides: read(guides) });
    }).catch(() => undefined);
    return () => { active = false; };
  }, [visible]);
  return counts;
}

/** Lot SAIS2 : pendant la saison, chaque usage a sa vignette de saison. */
const SEASON_VIGNETTE: Record<HomeActivity["key"], SeasonVignette> = { garde: "gardes", entraide: "entraide", sorties: "sorties", balades: "balades" };

export function HomeActivities() {
  const { isAuthenticated } = useAuth();
  const [dressing] = useState(() => currentDressing());
  const sectionRef = useRef<HTMLElement>(null);
  const counts = useActivityCounts(sectionRef);
  return (
    <section ref={sectionRef} id="ce-que-vous-pouvez-faire" className="scroll-mt-24 bg-background py-14 md:py-16" aria-labelledby="home-activities-title">
      <div className="lp-wide">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="mb-2 font-body text-xs font-semibold uppercase tracking-[0.16em] text-terra">Près de chez vous</p>
            <h2 id="home-activities-title" className="max-w-3xl font-heading text-[28px] md:text-[42px] font-bold leading-[1.12] text-foreground text-balance">
              Garde de maison et d'animaux, coups de main, sorties et balades
            </h2>
          </div>
          {/* Lot SAIS2 : skis peints près du titre, pendant la saison (thème clair). */}
          {/* Lot LIS1 : avec l'allure « pinceau », la branche enneigée peinte remplace les skis. */}
          {dressing && isLookOn() && <LookBranch className="-mr-2 h-[48px] md:mr-0 md:h-[104px]" />}
          {dressing && !isLookOn() && (
            <img
              src={SEASON_ART[dressing].skis.src}
              alt=""
              aria-hidden="true"
              width={SEASON_ART[dressing].skis.width}
              height={SEASON_ART[dressing].skis.height}
              loading="lazy"
              decoding="async"
              data-testid="home-season-skis"
              className="pointer-events-none h-[92px] w-auto flex-none select-none dark:hidden md:h-[132px]"
            />
          )}
        </div>
        <p className="mt-3 max-w-2xl font-body text-base md:text-lg leading-relaxed text-muted-foreground">
          Une maison à garder, un potager à arroser, une partie de cartes, une balade : on se rend service et on se retrouve, près de chez soi. Tout est gratuit.
        </p>
        <ul className="mt-8 grid gap-x-10 md:grid-cols-2">
          {HOME_ACTIVITIES.map((activity) => {
            const line = activityCountLine(activity.key, counts);
            return (
              <li key={activity.key} className="flex gap-5 border-t border-border py-6" data-testid={`home-activity-${activity.key}`}>
                <img src={seasonalArt(SEASON_VIGNETTE[activity.key], activity.image, dressing)} alt="" aria-hidden="true" width={96} height={96} loading="lazy" decoding="async" className="h-20 w-20 flex-none object-contain md:h-24 md:w-24" />
                <div className="min-w-0">
                  <p className="mb-1 font-body text-xs font-semibold uppercase tracking-[0.14em] text-terra">{activity.eyebrow}</p>
                  <h3 className="mb-1.5 font-heading text-xl md:text-[23px] font-bold leading-tight text-foreground">{activity.title}</h3>
                  <p className="mb-2 font-body text-[15px] md:text-base leading-relaxed text-muted-foreground">{activity.text}</p>
                  {line && <p className="mb-1.5 font-body text-[15px] font-semibold text-primary" data-testid={`home-activity-count-${activity.key}`}>{line}</p>}
                  <p className="flex flex-wrap items-center gap-x-4 font-body text-[15px] leading-relaxed md:block">
                    {activity.links.map((link, index) => (
                      <span key={link.to}>
                        {index > 0 && <span aria-hidden="true" className="hidden text-muted-foreground md:inline"> · </span>}
                        <Link
                          to={link.member ? homeCtaTarget(link.to, isAuthenticated) : link.to}
                          onClick={() => void trackEvent("home_family_clicked", { metadata: { family: activity.key, target: link.to } })}
                          className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4 md:min-h-0"
                        >
                          {link.label}
                        </Link>
                      </span>
                    ))}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="border-t border-border pt-5 font-body text-[15px] text-muted-foreground">
          Et aussi :{" "}
          <Link to="/questions" className="font-semibold text-primary underline underline-offset-4">une question à poser au coin</Link>,{" "}
          <Link to="/projets" className="font-semibold text-primary underline underline-offset-4">un chantier participatif</Link>,{" "}
          <Link to="/associations" className="font-semibold text-primary underline underline-offset-4">une association à soutenir</Link>.
        </p>
        <SeasonGreeting className="mt-10 md:mt-12" />
      </div>
    </section>
  );
}
