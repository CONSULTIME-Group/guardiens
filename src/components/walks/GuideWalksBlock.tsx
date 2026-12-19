/**
 * Lot CLE5b2a (09/12/2026, maquette « Balades dans les guides », GO de
 * Jérémie) : « Les balades proposées par nos membres » dans le guide d'une
 * ville, après les lieux. Balades publiées à 15 km du centre du guide
 * (get_city_walks). Sans balade : l'invitation « La première balade de X peut
 * venir de vous », dans le guide seulement.
 */
import { useQuery } from "@tanstack/react-query";
import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/analytics";
import { fetchCityWalks, shareWalkPath, walkPath, walkTags, type CityWalkCard } from "@/lib/walks";

/**
 * Lecture partagée des balades d'un guide : la page l'attend avant de dire à
 * Prerender qu'elle est prête (walksPending), pour que le bloc soit dans la
 * copie servie aux robots.
 */
export function useCityWalks(guideSlug: string | null | undefined, limit: number) {
  return useQuery({
    queryKey: ["city-walks", guideSlug, limit],
    enabled: !!guideSlug,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    queryFn: () => fetchCityWalks(guideSlug as string, limit),
  });
}

/** Vrai tant que les balades d'un guide connu ne sont ni lues ni en échec. */
export function walksPending(guideSlug: string | null | undefined, query: { isPending: boolean }): boolean {
  return !!guideSlug && query.isPending;
}

export function WalkCard({ w }: { w: CityWalkCard }) {
  const tags = walkTags(w);
  return (
    <li>
      <Link
        to={walkPath(w.guide_slug, w.slug)}
        className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-primary/50"
        data-testid="guide-walk-card"
      >
        {w.photo ? (
          <img src={w.photo} alt={`Balade ${w.name}`} loading="lazy" className="h-36 w-full object-cover" />
        ) : (
          <div className="flex h-36 items-center justify-center bg-[#F6EFE6] px-4 text-center text-sm text-[#8A5D3B]">
            Départ : {w.start_label}
          </div>
        )}
        <div className="flex flex-1 flex-col gap-1 p-4">
          <span className="font-heading text-base font-semibold text-foreground">{w.name}</span>
          <span className="text-sm text-muted-foreground">{[w.city, ...tags.slice(0, 3)].join(" · ")}</span>
          {(w.from_sit || w.thanks > 0) && (
            <span className="mt-auto pt-1 text-xs font-semibold text-[#8A5D3B]">
              {[w.from_sit ? "Testée pendant une garde" : null, w.thanks > 0 ? `${w.thanks} merci${w.thanks > 1 ? "s" : ""}` : null].filter(Boolean).join(" · ")}
            </span>
          )}
        </div>
      </Link>
    </li>
  );
}

/** hideInvite (lot CLE6) : l'invitation du coin calme porte déjà « Partager une balade ». */
export default function GuideWalksBlock({ guideSlug, city, hideInvite = false }: { guideSlug: string; city: string; hideInvite?: boolean }) {
  const { data, isLoading } = useCityWalks(guideSlug, 6);
  if (isLoading) return null;
  const walks = data?.walks ?? [];
  const share = shareWalkPath({ guide: guideSlug });
  const onShare = () => { try { void trackEvent("walk_share_opened", { metadata: { source: "guide", guide: guideSlug } }); } catch { /* facultatif */ } };

  if (walks.length === 0) {
    if (hideInvite) return null;
    return (
      <section className="mt-14 rounded-2xl border border-dashed border-[#CDBFAE] bg-[#FBF7F1] p-6" data-testid="guide-walks-invite">
        <h2 className="font-heading text-xl font-semibold text-foreground">La première balade de {city} peut venir de vous</h2>
        <p className="mt-2 text-[15px] leading-relaxed text-foreground">
          Un parcours que vous faites avec votre chien, ou celui d'une garde dans le coin : il rejoint ce guide après relecture.
        </p>
        <Button asChild className="mt-4 min-h-11"><Link to={share} onClick={onShare}>Partager une balade</Link></Button>
      </section>
    );
  }

  return (
    <section className="mt-14 border-t border-border pt-10" data-testid="guide-walks">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-semibold text-foreground">Les balades proposées par nos membres</h2>
          <p className="mt-1 text-sm text-muted-foreground">Des parcours testés avec un chien, autour de {city}, relus par l'équipe.</p>
        </div>
        <Button asChild variant="outline" className="min-h-11"><Link to={share} onClick={onShare}>Partager la vôtre</Link></Button>
      </div>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {walks.map((w) => <WalkCard key={`${w.guide_slug}-${w.slug}`} w={w} />)}
      </ul>
    </section>
  );
}

/**
 * Lot CLE5b2b (09/12/2026) : les balades d'un guide sur la page
 * /house-sitting de la commune et sous un article relié à une ville.
 * Trois balades au plus (15 km du centre du guide, get_city_walks) ; rien
 * tant qu'aucune balade n'est publiée (l'invitation reste propre au guide).
 */
export function NearbyWalksBlock({ guideSlug, city, source }: { guideSlug: string; city: string; source: "city_page" | "article" }) {
  const { data } = useCityWalks(guideSlug, 3);
  const walks = data?.walks ?? [];
  if (walks.length === 0) return null;
  const total = data?.total ?? walks.length;
  const onGuide = () => { try { void trackEvent("walk_block_clicked", { metadata: { source, guide: guideSlug } }); } catch { /* facultatif */ } };
  return (
    <section className="mt-10 border-t border-border pt-8" data-testid="nearby-walks" data-source={source}>
      <h2 className="font-heading text-xl font-semibold text-foreground">Balades avec un chien autour de {city}</h2>
      <p className="mt-1 text-sm text-muted-foreground">Proposées par nos membres, relues par l'équipe.</p>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {walks.map((w) => <WalkCard key={`${w.guide_slug}-${w.slug}`} w={w} />)}
      </ul>
      <Link
        to={`/guides/${guideSlug}`}
        onClick={onGuide}
        className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline"
        data-testid="nearby-walks-guide"
      >
        {total > walks.length ? `Les ${total} balades du guide de ${city}` : `Le guide de ${city} avec son chien`}
      </Link>
    </section>
  );
}
