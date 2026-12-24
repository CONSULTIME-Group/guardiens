/**
 * Lot CLE5b2a (09/12/2026, maquette « Fiche balade publique », GO de
 * Jérémie) : /guides/:slug/balades/:walkSlug.
 *
 * Départ sur fond Plan IGN, repères, photos, texte du membre, phrase des faits
 * écrite en texte (lecteurs et moteurs), balisage Place, « Merci pour la
 * balade », balades voisines et invitation à partager. Indexée seulement au-delà
 * de 300 signes et une photo (get_public_walk.indexable), sinon noindex.
 */
import { displayName } from "@/lib/socialProofDisplay";
import { Suspense, useState } from "react";
import { Link, useNavigate, useParams } from "@/lib/router-compat";
import { useQuery } from "@tanstack/react-query";
import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import { useHydrated } from "@/lib/ssr/sink";
import PageMeta from "@/components/PageMeta";
import PageBreadcrumb from "@/components/seo/PageBreadcrumb";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { trackEvent } from "@/lib/analytics";
import { SITE_URL } from "@/lib/seo";
import NotFound from "@/pages/NotFound";
import { WalkCard } from "@/components/walks/GuideWalksBlock";
import {
  WALK_FOREST_LEASH_NOTE,
  fetchCityWalks,
  fetchPublicWalk,
  shareWalkPath,
  thankWalk,
  walkErrorMessage,
  walkSummarySentence,
  walkTags,
} from "@/lib/walks";

const WalkStartMap = lazy(() => import("@/components/walks/WalkStartMap"), "WalkStartMap");

export default function WalkDetail() {
  const { slug = "", walkSlug = "" } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const hydrated = useHydrated();
  const [thanks, setThanks] = useState<number | null>(null);
  const [thanked, setThanked] = useState(false);
  const [sending, setSending] = useState(false);

  const { data: walk, isLoading } = useQuery({
    queryKey: ["public-walk", slug, walkSlug, user?.id ?? "visitor"],
    staleTime: 60 * 1000,
    queryFn: () => fetchPublicWalk(slug, walkSlug),
  });
  const { data: around } = useQuery({
    queryKey: ["city-walks", slug],
    enabled: !!walk,
    staleTime: 5 * 60 * 1000,
    queryFn: () => fetchCityWalks(slug, 4),
  });

  if (isLoading) return <div className="p-6 text-muted-foreground">Chargement…</div>;
  if (!walk) return <NotFound />;

  const count = thanks ?? walk.thanks;
  const isThanked = thanked || walk.thanked;
  const tags = walkTags(walk);
  const summary = walkSummarySentence(walk);
  const guideCity = walk.guide_city ?? walk.city;
  const path = `/guides/${walk.guide_slug}/balades/${walk.slug}`;
  const others = (around?.walks ?? []).filter((w) => w.slug !== walk.slug).slice(0, 3);
  const description = `${walk.name} : ${tags.join(", ")}. ${walk.body}`.slice(0, 155);

  const placeLd = {
    "@context": "https://schema.org",
    "@type": "Place",
    name: walk.name,
    description: summary,
    url: `${SITE_URL}${path}`,
    address: { "@type": "PostalAddress", addressLocality: walk.city, addressCountry: "FR" },
    geo: { "@type": "GeoCoordinates", latitude: walk.start_lat, longitude: walk.start_lng },
    ...(walk.photos[0] ? { image: walk.photos[0] } : {}),
    ...(walk.reviewed_at ? { dateModified: walk.reviewed_at.slice(0, 10) } : {}),
  };

  const thank = async () => {
    if (!user) { navigate(`/login?redirect=${encodeURIComponent(path)}`); return; }
    setSending(true);
    try {
      const n = await thankWalk(walk.id);
      setThanks(n);
      setThanked(true);
      try { void trackEvent("walk_thanked", { metadata: { guide: walk.guide_slug } }); } catch { /* facultatif */ }
    } catch (e) {
      toast.error(walkErrorMessage(e));
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <PageMeta
        title={`${walk.name}, balade avec son chien à ${walk.city}`}
        description={description}
        path={path}
        image={walk.photos[0]}
        noindex={!walk.indexable}
        jsonLd={placeLd}
      />
      <div className="min-h-screen bg-background" data-testid="walk-detail">
        <PageBreadcrumb items={[
          { label: "Guides", href: "/guides" },
          { label: `${guideCity} avec son chien`, href: `/guides/${walk.guide_slug}` },
          { label: walk.name },
        ]} />
        <article className="mx-auto max-w-3xl space-y-6 px-4 pb-14 pt-4">
          <header className="space-y-3">
            <h1 className="font-heading text-[30px] font-semibold leading-tight text-foreground md:text-[38px]">{walk.name}</h1>
            <ul className="flex flex-wrap gap-2" aria-label="Repères">
              {tags.map((t) => (
                <li key={t} className="rounded-full bg-primary/10 px-3 py-1 text-[13.5px] text-primary">{t}</li>
              ))}
              {walk.from_sit && <li className="rounded-full bg-[#F6EFE6] px-3 py-1 text-[13.5px] text-[#8A5D3B]">Testée pendant une garde</li>}
            </ul>
          </header>

          {/* Lot SSR-G : la carte ne se rend pas sur le serveur (Leaflet), sa place y est tenue. */}
          {!hydrated ? <div className="h-[260px] rounded-xl bg-muted" /> : (
          <Suspense fallback={<div className="h-[260px] rounded-xl bg-muted" />}>
            <WalkStartMap center={[walk.start_lat, walk.start_lng]} point={[walk.start_lat, walk.start_lng]} height={260} label={walk.start_label} />
          </Suspense>
          )}
          <p className="-mt-3 text-sm text-muted-foreground">Fond Plan IGN · départ : {walk.start_label}</p>

          {walk.photos.length > 0 && (
            <div className={`grid gap-2 ${walk.photos.length > 1 ? "grid-cols-2 md:grid-cols-3" : ""}`}>
              {walk.photos.map((src, i) => (
                <img key={src} src={src} alt={`${walk.name}, photo ${i + 1} du parcours`} loading={i === 0 ? "eager" : "lazy"} className="aspect-[4/3] w-full rounded-xl object-cover" />
              ))}
            </div>
          )}

          <section className="space-y-3">
            <h2 className="font-heading text-xl font-semibold">La balade</h2>
            <p className="whitespace-pre-line text-[16px] leading-relaxed text-foreground">{walk.body}</p>
            <p className="text-[15px] leading-relaxed text-muted-foreground" data-testid="walk-summary">{summary}</p>
            {walk.leash !== "liberte" && <p className="text-sm text-muted-foreground">{WALK_FOREST_LEASH_NOTE}</p>}
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4">
            <p className="text-sm text-foreground">
              {walk.author_first_name ? <>Partagée par <strong>{displayName(walk.author_first_name)}</strong></> : "Partagée par un membre"}
              {walk.kind === "chien" ? `, propriétaire à ${walk.city}` : ""}
            </p>
            {!walk.own && (
              <Button type="button" variant={isThanked ? "outline" : "default"} className="min-h-11" onClick={thank} disabled={sending || isThanked} data-testid="walk-thank">
                {isThanked ? "Merci envoyé" : "Merci pour la balade"}
                {count > 0 ? ` · ${count}` : ""}
              </Button>
            )}
          </div>

          {others.length > 0 && (
            <section>
              <h2 className="font-heading text-xl font-semibold">Autour de {guideCity}</h2>
              <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {others.map((w) => <WalkCard key={w.slug} w={w} />)}
              </ul>
            </section>
          )}

          <section className="rounded-2xl bg-[#F6EFE6] p-5">
            <h2 className="font-heading text-lg font-semibold">Vous connaissez un beau chemin ?</h2>
            <p className="mt-1 text-[15px] text-foreground">Partagez-le avec les membres du coin. Guardiens est gratuit.</p>
            <div className="mt-3 flex flex-wrap gap-3">
              <Button asChild className="min-h-11"><Link to={shareWalkPath({ guide: walk.guide_slug })}>Partager une balade</Link></Button>
              <Button asChild variant="outline" className="min-h-11"><Link to={`/guides/${walk.guide_slug}`}>Le guide de {guideCity}</Link></Button>
            </div>
          </section>
        </article>
      </div>
    </>
  );
}
