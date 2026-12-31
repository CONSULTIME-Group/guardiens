/**
 * Lot VILLE1 (27/12/2026), refait par HOME17 (31/12/2026) : la réponse à « Qui est
 * autour de vous ? », sous le hero. Toute la communauté : gardiens, propriétaires,
 * coups de main, puis les trois goûts les plus partagés. Montée après une recherche seulement.
 */
import { useEffect, useRef } from "react";
import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { useRecentPublishedSits, type RecentPublishedSit } from "@/hooks/useRecentPublishedSits";
import { haversineDistance } from "@/lib/geocode";
import { publicSitPeriod } from "@/lib/publicOpenSits";
import { homeCityDisplay } from "@/lib/homeListingPlace";
import { trackEvent } from "@/lib/analytics";
import { answerHeadline, MIN_MEMBERS, type CityAnswer } from "@/lib/cityAnswer";
import ensemble440 from "@/assets/aquarelles/univers-ensemble-440.webp";

/** Un compte plus petit désignerait quelqu'un : la ligne reste, sans nombre. */
const MIN_COUNT = 2;
/** Règle de Jérémie (29/12/2026) : un goût partagé par moins de dix personnes ne s'affiche pas. */
export const MIN_TASTE = 10;

export interface CityRow { key: "gardiens" | "proprietaires" | "aide"; count: number | null; title: string; text: string; to: string }

/** « Une annonce ouverte, à Chasselay, début janvier 2027. » : la plus proche, dans le rayon annoncé. */
export function openSitsText(sits: readonly RecentPublishedSit[], lat: number, lng: number, radius: number): string {
  const near = sits
    .flatMap((s) => (s.owner?.latitude != null && s.owner.longitude != null ? [{ s, km: haversineDistance(lat, lng, s.owner.latitude, s.owner.longitude) }] : []))
    .filter(({ km }) => km <= radius)
    .sort((a, b) => a.km - b.km);
  if (near.length === 0) return "Une maison, des animaux, et l'envie de partir tranquille.";
  if (near.length > 1) return `${near.length} annonces ouvertes en ce moment.`;
  const { city, start_date, end_date } = near[0].s;
  const when = publicSitPeriod(start_date, end_date)?.replace(" · ", ", ");
  return `Une annonce ouverte${city ? `, à ${homeCityDisplay(city)}` : ""}${when ? ` : ${when.charAt(0).toLocaleLowerCase("fr")}${when.slice(1)}` : ""}.`;
}

export function cityRows(a: CityAnswer, sitsText: string, asked = a.city): CityRow[] {
  // Lot HERO1 : un code postal cherché reste dans le lien (97400 : Saint-Denis de La Réunion, et non celui d'Île-de-France).
  const town = encodeURIComponent(asked);
  const told = (n: number) => (a.members >= MIN_MEMBERS && n >= MIN_COUNT ? n : null);
  return [
    { key: "gardiens", count: told(a.sitters), title: "gardiens", text: "Pour votre maison et vos animaux quand vous partez.", to: `/recherche-gardiens?ville=${town}` },
    { key: "proprietaires", count: told(a.owners), title: "propriétaires", text: sitsText, to: `/annonces?ville=${town}` },
    { key: "aide", count: told(a.helpers), title: "prêts à donner un coup de main", text: "Des courses, un trajet, un potager à arroser.", to: "/petites-missions" },
  ];
}

const capital = (s: string) => s.charAt(0).toLocaleUpperCase("fr") + s.slice(1);
const LINK = "underline decoration-1 underline-offset-[5px] hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const NUMBER = "font-heading font-bold leading-none text-primary lining-nums";

export default function CityAnswerSection({ answer, lat, lng, asked, isMember }: { answer: CityAnswer; lat: number; lng: number; asked?: string; isMember: boolean }) {
  const { data: sits = [] } = useRecentPublishedSits();
  const titleRef = useRef<HTMLHeadingElement>(null);

  // La réponse vient à l'écran : au téléphone, elle est sous le hero.
  useEffect(() => {
    void trackEvent("home_city_answer_seen", { source: "landing", metadata: { members: answer.members, radius: answer.radius } });
    const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    titleRef.current?.focus({ preventScroll: true });
    titleRef.current?.closest("section")?.scrollIntoView?.({ behavior: calm ? "auto" : "smooth", block: "start" });
  }, [answer]);

  const headline = answerHeadline(answer);
  const rows = cityRows(answer, openSitsText(sits, lat, lng, answer.radius), asked);
  const tastes = answer.members >= MIN_MEMBERS ? answer.interests.filter((i) => i.count >= MIN_TASTE) : [];

  return (
    <section id="autour-de-vous" data-testid="city-answer" className="scroll-mt-16 bg-background py-11 md:py-[72px]" aria-labelledby="city-answer-title">
      <div className="lp-wide grid gap-x-20 gap-y-5 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:items-center">
        <div>
          <h2 ref={titleRef} tabIndex={-1} id="city-answer-title" className="font-heading text-[31px] font-bold leading-[1.12] text-foreground text-balance outline-none md:text-[46px]">{headline.title}</h2>
          <p className="mt-2 max-w-md font-body text-base leading-relaxed text-muted-foreground">{headline.text}</p>
          <img src={ensemble440} alt="" width={440} height={440} loading="lazy" decoding="async" className="mt-7 hidden h-[230px] w-auto object-contain md:block" />
        </div>
        <div>
          <ul>
            {rows.map((row, index) => (
              <li key={row.key} className={`py-[11px] md:py-[15px] ${row.count === null ? "" : "grid grid-cols-[66px_minmax(0,1fr)] items-baseline gap-x-3 md:grid-cols-[92px_minmax(0,1fr)] md:gap-x-4"} ${index ? "border-t border-border" : ""}`}>
                {row.count !== null && <span className={`${NUMBER} text-[32px] md:text-[42px]`}>{row.count}</span>}
                <div>
                  <h3 className="font-heading text-xl font-bold leading-snug text-foreground"><Link to={row.to} className={LINK}>{row.count === null ? capital(row.title) : row.title}</Link></h3>
                  <p className="mt-0.5 font-body text-base leading-snug text-foreground md:text-[17px]">{row.text}</p>
                </div>
              </li>
            ))}
          </ul>
          {tastes.length > 0 && (
            <div className="border-t border-border pt-4" data-testid="city-answer-tastes">
              <h3 className="font-heading text-xl font-bold text-foreground">Ce qu'elles aiment le plus</h3>
              <ul className="mt-2.5 grid grid-cols-3 gap-2.5 md:gap-4">
                {tastes.map((taste) => (
                  <li key={taste.label}>
                    <span className={`${NUMBER} block text-[28px] md:text-[34px]`}>{taste.count}</span>
                    <Link to="/sorties" className={`inline-flex min-h-11 items-start pt-1 font-body text-[17px] leading-snug text-foreground md:text-lg ${LINK}`}>{taste.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {!isMember && (
            <Button asChild className="mt-6 h-14 w-full rounded-full bg-primary px-8 font-body text-lg font-semibold text-primary-foreground md:w-auto">
              <Link
                to="/inscription"
                data-testid="city-answer-cta"
                onClick={() => { void trackEvent("cta_signup_clicked", { metadata: { location: "reponse-ville", members: answer.members }, transport: "beacon" }); }}
              >
                {headline.join}
              </Link>
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
