import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { useRecentPublishedSits, type RecentPublishedSit } from "@/hooks/useRecentPublishedSits";
import { publicSitPeriod } from "@/lib/publicOpenSits";
import { haversineDistance } from "@/lib/geocode";
import { storageImageSrcSet, storageImageUrl } from "@/lib/storageImage";
import type { HomeOrigin } from "@/components/landing/HomeProximitySearch";
import RecentSitsItemListJsonLd from "@/components/seo/RecentSitsItemListJsonLd";
import { homeListingPlace } from "@/lib/homeListingPlace";
import { fetchUpcomingOutings } from "@/lib/outingsData";
import { openSitsLabel } from "@/lib/openSitsLabel";
import { HOME_H2, HOME_LINK, homeCtaTarget } from "@/components/landing/homeCta";
import { visibleToPublic } from "../../../supabase/functions/_shared/missionSensitivity.js";

interface HomeListing {
  id: string;
  title: string;
  city: string | null;
  date: string | null;
  endDate: string | null;
  photo: string | null;
  href: string;
  latitude: number | null;
  longitude: number | null;
  distance: number | null;
  /** Date de publication (ISO), pour la fraîcheur. */
  createdAt?: string | null;
  /** Nombre de photos du logement ou du besoin. */
  photoCount?: number;
  /** Code pays ISO (FR, CA, PF...). */
  country?: string | null;
  /** Auteur de l'annonce, pour ne montrer qu'une annonce par membre. */
  ownerId?: string | null;
  /** Code du département (971 à 988 pour l'outre-mer). */
  departementCode?: string | null;
  /** Épinglée « à la une » par un admin : première carte de la vitrine nationale. */
  featured?: boolean;
  /** Lot VIT4 : note de la photo de couverture (0 à 100), null sans relevé. */
  coverScore?: number | null;
  /** Lieu affiché : commune puis département, ou pays hors de France (lot H2). */
  place?: string;
}

/** Lot HOME14 : une grande maison et deux petites, les trois places que l'admin peut épingler (VIT3). */
const SHOWCASE_SIZE = 3;
/** Plafond des lectures de la vitrine (gardes et coups de main) : au-delà, on ne donne pas de nombre. */
const READ_LIMIT = 40;

/** Titre selon l'origine : ville saisie, sinon vue nationale. */
export const liveListingsTitle = (origin: HomeOrigin | null) => {
  const city = origin?.city?.trim();
  if (!city) return "En ce moment sur Guardiens";
  return `En ce moment près de ${city.charAt(0).toLocaleUpperCase("fr")}${city.slice(1)}`;
};

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Lot VIT4 (29/11/2026) : points de la photo de couverture, selon sa note IA
 * (owner_gallery_insights lue par home_cover_score, +10 quand elle montre la
 * maison). 3 à partir de 80, 2 à partir de 70, 1 à partir de 60, 0 en dessous ;
 * une couverture sans note compte 1, neutre.
 */
export const coverBeautyPoints = (coverScore: number | null | undefined) => {
  if (typeof coverScore !== "number") return 1;
  if (coverScore >= 80) return 3;
  if (coverScore >= 70) return 2;
  if (coverScore >= 60) return 1;
  return 0;
};

/**
 * Score de vitrine d'une garde, sans ville saisie (lot VIT4, sur 7).
 * Belle photo : 0 à 3 (coverBeautyPoints).
 * Photos : 0 sans photo, 1 pour une ou deux, 2 à partir de trois.
 * Fraîcheur : 2 sous 14 jours, 1 sous 30 jours, 0 au delà.
 * La destination (autre pays ou outre-mer) ne compte plus dans le score :
 * elle départage deux gardes à égalité (isDestination, rankShowcaseGuards).
 */
export const showcaseScore = (listing: HomeListing, now: number = Date.now()) => {
  const photos = listing.photoCount ?? (listing.photo ? 1 : 0);
  const photoScore = photos >= 3 ? 2 : photos >= 1 ? 1 : 0;
  const created = listing.createdAt ? Date.parse(listing.createdAt) : NaN;
  const ageDays = Number.isNaN(created) ? Infinity : (now - created) / DAY_MS;
  const freshness = ageDays <= 14 ? 2 : ageDays <= 30 ? 1 : 0;
  return coverBeautyPoints(listing.coverScore) + photoScore + freshness;
};

/** Garde hors de France métropolitaine (autre pays, ou outre-mer d'après le code du département : la Polynésie porte le pays « FR » en base). */
export const isDestination = (listing: HomeListing) => {
  const country = (listing.country ?? "FR").toUpperCase();
  const overseas = /^9[78]/.test(String(listing.departementCode ?? "").trim());
  return country !== "FR" || overseas;
};

const byCreatedDesc = (a: HomeListing, b: HomeListing) =>
  (b.createdAt ? Date.parse(b.createdAt) : 0) - (a.createdAt ? Date.parse(a.createdAt) : 0);

/** Une seule annonce par membre : la mieux classée. */
const onePerOwner = (listings: HomeListing[]) => {
  const seen = new Set<string>();
  return listings.filter((l) => {
    if (!l.ownerId) return true;
    if (seen.has(l.ownerId)) return false;
    seen.add(l.ownerId);
    return true;
  });
};

const photosOf = (l: HomeListing) => l.photoCount ?? (l.photo ? 1 : 0);

/**
 * Vitrine nationale : annonces épinglées d'abord (VIT3), puis score
 * décroissant (VIT4), puis une destination lointaine à score égal, puis
 * l'annonce la mieux illustrée, puis la plus récente.
 */
export const rankShowcaseGuards = (guards: HomeListing[], now: number = Date.now()) =>
  onePerOwner(
    [...guards].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || showcaseScore(b, now) - showcaseScore(a, now) || Number(isDestination(b)) - Number(isDestination(a)) || photosOf(b) - photosOf(a) || byCreatedDesc(a, b)),
  );

const distanceFrom = (origin: HomeOrigin | null, lat: number | null, lng: number | null) =>
  origin && lat !== null && lng !== null ? haversineDistance(origin.lat, origin.lng, lat, lng) : null;

/** Avec une ville saisie : la plus proche d'abord, avec photo avant sans photo. */
const byDistance = (a: HomeListing, b: HomeListing) =>
  (a.distance ?? Number.MAX_VALUE) - (b.distance ?? Number.MAX_VALUE);

const hasPhoto = (l: HomeListing) => Boolean(l.photo) || (l.photoCount ?? 0) > 0;

/** Titre affiché : émojis retirés, espaces resserrés. */
export const cleanListingTitle = (title: string) =>
  title.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, "").replace(/\s+/g, " ").trim();

const FALLBACK_TITLE = "Garde de maison";

/**
 * Compose la vitrine de la home : trois gardes, une par membre.
 * Sans ville saisie : épinglées, puis photos, fraîcheur, destinations.
 * Avec une ville saisie : la plus proche d'abord, photo prioritaire à distance égale.
 */
export const composeHomeListings = (guards: HomeListing[], origin: HomeOrigin | null, now: number = Date.now()) => {
  const ranked = origin
    ? onePerOwner([...guards].sort((a, b) => byDistance(a, b) || Number(hasPhoto(b)) - Number(hasPhoto(a))))
    : rankShowcaseGuards(guards, now);
  // Une grande photo ouvre la vitrine : les gardes sans photo ne servent qu'à compléter.
  return [...ranked.filter(hasPhoto), ...ranked.filter((l) => !hasPhoto(l))].slice(0, SHOWCASE_SIZE);
};

/** « 5 coups de main attendent une réponse » ; aucun ouvert, une invitation. */
export const needsLine = (count: number) =>
  count <= 0 ? "demandez le premier près de chez vous"
    : count === 1 ? "1 coup de main attend une réponse"
      : `${count >= READ_LIMIT ? `plus de ${READ_LIMIT - 1}` : count} coups de main attendent une réponse`;

/** « 3 sorties à venir » ; aucune ouverte, une invitation. */
export const outingsLine = (count: number) =>
  count <= 0 ? "proposez la première près de chez vous" : count === 1 ? "1 sortie à venir" : `${count} sorties à venir`;

export interface HomeTotals { houses: number; animals: number; missions: number }

/** Les compteurs de la communauté, en une phrase ; un compteur vide se retire. */
export const totalsParts = ({ houses, animals, missions }: HomeTotals) =>
  [
    { key: "houses", value: houses, label: houses > 1 ? "maisons gardées" : "maison gardée" },
    { key: "animals", value: animals, label: animals > 1 ? "animaux accompagnés" : "animal accompagné" },
    { key: "missions", value: missions, label: missions > 1 ? "coups de main publiés" : "coup de main publié" },
  ].filter((part) => part.value > 0);

/** Une garde publiée, dans la forme des cartes de la vitrine (accueil et page guide /house-sitting). */
export const sitToHomeListing = (sit: RecentPublishedSit): HomeListing => ({
  id: sit.id,
  title: sit.title,
  city: sit.city,
  place: homeListingPlace({ city: sit.city, departementCode: sit.departement_code, country: sit.country }),
  date: sit.start_date,
  endDate: sit.end_date,
  photo: sit.cover_photo_url,
  photoCount: sit.photo_count ?? (sit.cover_photo_url ? 1 : 0),
  createdAt: sit.created_at,
  country: sit.country,
  departementCode: sit.departement_code,
  featured: sit.home_featured,
  coverScore: sit.cover_score,
  ownerId: sit.user_id,
  href: `/annonces/${sit.slug || sit.id}`,
  latitude: sit.owner?.latitude ?? null,
  longitude: sit.owner?.longitude ?? null,
  distance: null,
});

const NO_SITS: RecentPublishedSit[] = [];
const PHOTO = "w-full rounded-2xl bg-muted object-cover aspect-[4/3] md:aspect-auto";
const PHOTO_SIZE = ["md:h-[520px]", "md:h-[206px]"] as const;

function ShowcaseCard({ listing, large }: { listing: HomeListing; large: boolean }) {
  const title = cleanListingTitle(listing.title) || FALLBACK_TITLE;
  // Lot RGPD2 : une garde lue dans la vue publique se dit en période, jamais en dates exactes.
  const when = publicSitPeriod(listing.date, listing.endDate);
  const meta = [when, listing.distance !== null ? `${Math.round(listing.distance)} km` : null].filter(Boolean).join(" · ");
  const photo = listing.photo;
  const size = large ? { width: 800, height: 612 } : { width: 480, height: 360 };
  return (
    <Link to={listing.href} className="group flex flex-col rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background">
      {photo ? (
        <img
          src={storageImageUrl(photo, size) || photo}
          srcSet={storageImageSrcSet(photo, large ? [480, 800, 1200] : [480, 800], 75, 4 / 3)}
          sizes={large ? "(min-width: 1152px) 670px, (min-width: 768px) 60vw, 100vw" : "(min-width: 1152px) 410px, (min-width: 768px) 38vw, 100vw"}
          alt={title}
          {...size}
          loading="lazy"
          decoding="async"
          className={`${PHOTO} ${PHOTO_SIZE[large ? 0 : 1]}`}
        />
      ) : (
        <span className={`block ${PHOTO} ${PHOTO_SIZE[large ? 0 : 1]}`} aria-hidden="true" />
      )}
      <h3 className={`mt-2.5 line-clamp-2 font-heading font-bold leading-tight text-foreground group-hover:underline ${large ? "text-[22px] md:mt-3.5 md:text-[27px]" : "text-[21px]"}`}>{title}</h3>
      <p className="mt-0.5 font-body text-base leading-normal text-foreground/80 md:truncate" data-testid="live-listing-place">{listing.place || listing.city}</p>
      <p className="font-body text-base leading-normal text-muted-foreground">{meta}</p>
    </Link>
  );
}

/**
 * Lot HOME14 (26/12/2026, maquette https://claude.ai/artifact/DLFFuT6H8igm4mZMmF6YsV) :
 * la vitrine passe juste sous le hero. Trois maisons, puis une ligne pour
 * l'entraide et les sorties, puis les compteurs de la communauté. Tous les
 * chiffres sont lus en base.
 *
 * `origin` : ville saisie par le visiteur, qui trie par proximité.
 * `profileOrigin` : ville du profil d'un membre connecté, qui sert seulement à
 * afficher la distance sans changer l'ordre de la vitrine nationale.
 */
export default function LiveListingsStrip({ origin = null, profileOrigin = null, isAuthenticated = false, totals = null }: { origin?: HomeOrigin | null; profileOrigin?: HomeOrigin | null; isAuthenticated?: boolean; totals?: HomeTotals | null }) {
  const { data: sits = NO_SITS, isLoading: sitsLoading } = useRecentPublishedSits();
  // Lot SSR-D (20/12/2026) : sorties et coups de main lus par useQuery, comme les gardes. Le
  // serveur rend ainsi la vitrine et ses données structurées (ItemList) dans le HTML.
  const { data: outings = null, isLoading: outingLoading } = useQuery({
    queryKey: ["home-next-outing"],
    staleTime: 5 * 60 * 1000,
    // Les sorties où il reste une place ; une lecture en échec laisse l'invitation.
    queryFn: async (): Promise<number> => {
      const { data } = await Promise.resolve().then(fetchUpcomingOutings).catch(() => ({ data: [] as Awaited<ReturnType<typeof fetchUpcomingOutings>>["data"] }));
      return data.filter((o) => o.capacity > o.taken).length;
    },
  });
  const { data: needs = null, isLoading: loadingMissions } = useQuery({
    queryKey: ["home-open-needs"],
    staleTime: 5 * 60 * 1000,
    queryFn: async (): Promise<number | null> => {
      const { data } = await supabase
        .from("public_small_missions")
        .select("id, slug, title, description, city, postal_code")
        .eq("status", "open")
        .eq("mission_type", "besoin")
        .order("created_at", { ascending: false })
        .limit(READ_LIMIT);
      // Lot ES-S : l'accueil est public, un besoin qui dit une détresse personnelle n'y est pas compté.
      return data ? data.filter((mission) => visibleToPublic(mission, false)).length : null;
    },
  });

  const listings = useMemo(() => {
    const reference = origin ?? profileOrigin;
    const located = sits.map(sitToHomeListing).map((listing) => ({ ...listing, distance: distanceFrom(reference, listing.latitude, listing.longitude) }));
    return composeHomeListings(located, origin);
  }, [origin, profileOrigin, sits]);

  const loading = sitsLoading || loadingMissions || outingLoading;
  const openSits = sits.length < READ_LIMIT ? sits.length : null;
  const parts = totals ? totalsParts(totals) : [];

  return (
    <section id="en-ce-moment" className="scroll-mt-24 bg-background pt-10 md:pt-[52px]" aria-busy={loading} aria-labelledby="live-listings-title">
      {!loading && <RecentSitsItemListJsonLd listings={listings.map((l) => ({ href: l.href, title: cleanListingTitle(l.title) || FALLBACK_TITLE }))} name={liveListingsTitle(origin)} />}
      <div className="lp-wide">
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1">
          <h2 id="live-listings-title" className={HOME_H2}>{liveListingsTitle(origin)}</h2>
          <Link to="/annonces" className={`inline-flex min-h-11 items-center ${HOME_LINK}`}>{openSitsLabel(loading ? null : openSits)}</Link>
        </div>
        {loading ? (
          // Même structure et mêmes hauteurs que la vitrine chargée (lot perf 16).
          <div className={GRID} aria-hidden="true" data-testid="live-listings-skeleton">
            <SkeletonCard large />
            <div className={SMALL_COLUMN}><SkeletonCard /><SkeletonCard /></div>
          </div>
        ) : listings.length > 0 ? (
          <div className={GRID} data-testid="live-listings-list">
            <ShowcaseCard listing={listings[0]} large />
            {listings.length > 1 && (
              <div className={SMALL_COLUMN}>
                {listings.slice(1).map((listing) => <ShowcaseCard key={listing.id} listing={listing} large={false} />)}
              </div>
            )}
          </div>
        ) : <p className="mt-5 font-body text-[17px] text-muted-foreground">Les prochaines annonces apparaîtront ici dès leur publication.</p>}
        <p className="mt-[30px] font-body text-[17px] leading-relaxed text-foreground md:text-lg" data-testid="home-aid-line">
          Côté entraide,{" "}
          <Link to={needs === 0 ? homeCtaTarget("/petites-missions/creer", isAuthenticated) : "/petites-missions"} className="font-semibold text-primary underline underline-offset-4">
            {needs === null ? "voyez les coups de main" : needsLine(needs)}
          </Link>. Côté sorties,{" "}
          <Link to={outings ? "/sorties" : homeCtaTarget("/sorties/proposer", isAuthenticated)} className="font-semibold text-primary underline underline-offset-4">
            {outingsLine(outings ?? 0)}
          </Link>.
        </p>
        {parts.length > 0 && (
          <p className="mt-[18px] border-y border-border py-4 font-body text-[17px] leading-relaxed text-foreground md:text-lg" data-testid="home-totals">
            {parts.map((part, index) => (
              <span key={part.key}>
                {index > 0 && ", "}<strong className="font-semibold tabular-nums">{part.value.toLocaleString("fr-FR")}</strong> {part.label}
              </span>
            ))}.
          </p>
        )}
      </div>
    </section>
  );
}

const GRID = "mt-[22px] grid gap-7 md:grid-cols-[minmax(0,1.62fr)_minmax(0,1fr)]";
const SMALL_COLUMN = "grid content-start gap-7 md:gap-6";

function SkeletonCard({ large = false }: { large?: boolean }) {
  return (
    <div className="flex flex-col">
      <div className={`animate-pulse ${PHOTO} ${PHOTO_SIZE[large ? 0 : 1]}`} />
      <div className={`h-[27px] w-4/5 animate-pulse rounded bg-muted ${large ? "mt-2.5 md:mt-3.5 md:h-[34px]" : "mt-2.5"}`} />
      <div className="mt-1 h-[46px] w-1/2 animate-pulse rounded bg-muted" />
    </div>
  );
}
