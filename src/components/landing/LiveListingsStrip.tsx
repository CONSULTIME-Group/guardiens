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
import { homeCityDisplay, homeListingPlace } from "@/lib/homeListingPlace";
import { monthName } from "@/lib/perrons";
import { parisTodayIso } from "@/lib/sitSearchRules";
import { openSitsLabel } from "@/lib/openSitsLabel";
import { HOME_H2, HOME_LINK } from "@/components/landing/homeCta";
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

/** Un coup de main montré sur l'accueil : son titre court, son lieu et son mois. */
export interface HomeNeed { id: string; title: string; place: string; href: string }

export interface OpenNeed {
  id: string | null;
  slug: string | null;
  title: string | null;
  description: string | null;
  city: string | null;
  postal_code: string | null;
  date_needed: string | null;
  latitude: number | null;
  longitude: number | null;
}

const NEEDS_SHOWN = 3;
const NEED_TITLE_MAX = 42;

/** Le geste demandé, sans la formule qui l'ouvre, coupé au dernier mot utile. */
export function shortNeedTitle(title: string): string {
  const act = cleanListingTitle(title)
    .replace(/^(bonjour|bonsoir)[\s,!.]*/i, "")
    .replace(/^(je )?(re)?cherche un coup de main pour /i, "")
    .replace(/^j['’ ]\s?aimer\p{L}* /iu, "");
  let text = act;
  if (act.length > NEED_TITLE_MAX) {
    const words = act.slice(0, NEED_TITLE_MAX + 1).split(" ").slice(0, -1);
    while (words.length > 2 && words[words.length - 1].length <= 3) words.pop();
    text = `${words.join(" ").replace(/[\s,;:.!?]+$/, "")}…`;
  }
  return text.charAt(0).toLocaleUpperCase("fr") + text.slice(1);
}

/** Trois coups de main que l'on peut encore donner : sans date, ou dont le premier jour n'est pas passé. */
export function homeNeeds(rows: readonly OpenNeed[], origin: HomeOrigin | null, today: string): HomeNeed[] {
  return rows
    .filter((n) => n.id && n.title && (!n.date_needed || n.date_needed.slice(0, 10) >= today))
    .map((n) => ({ n, km: distanceFrom(origin, n.latitude, n.longitude) }))
    .sort((a, b) => (origin ? (a.km ?? Number.MAX_VALUE) - (b.km ?? Number.MAX_VALUE) : 0))
    .slice(0, NEEDS_SHOWN)
    .map(({ n, km }) => ({
      id: n.id as string,
      title: shortNeedTitle(n.title as string),
      place: [homeCityDisplay(n.city), n.date_needed ? `en ${monthName(n.date_needed)}` : null, km !== null ? `${Math.round(km)} km` : null].filter(Boolean).join(", "),
      href: `/petites-missions/${n.slug || n.id}`,
    }));
}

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
const NO_NEEDS: OpenNeed[] = [];
const PHOTO = "h-[210px] w-full rounded-2xl bg-muted object-cover";
const PHOTO_SIZE = ["md:h-[478px]", "md:h-[178px]"] as const;

function ShowcaseCard({ listing, large }: { listing: HomeListing; large: boolean }) {
  const title = cleanListingTitle(listing.title) || FALLBACK_TITLE;
  // Lot RGPD2 : une garde lue dans la vue publique se dit en période, jamais en dates exactes.
  const when = publicSitPeriod(listing.date, listing.endDate);
  const meta = [when, listing.distance !== null ? `${Math.round(listing.distance)} km` : null].filter(Boolean).join(" · ");
  const photo = listing.photo;
  const size = large ? { width: 800, height: 612 } : { width: 480, height: 360 };
  return (
    <Link to={listing.href} className="group flex w-[80%] shrink-0 snap-start flex-col rounded-2xl md:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset">
      {photo ? (
        <img
          src={storageImageUrl(photo, size) || photo}
          srcSet={storageImageSrcSet(photo, large ? [480, 800, 1200] : [480, 800], 75, 4 / 3)}
          sizes={large ? "(min-width: 1152px) 670px, (min-width: 768px) 60vw, 80vw" : "(min-width: 1152px) 410px, (min-width: 768px) 38vw, 80vw"}
          alt={title}
          {...size}
          loading="lazy"
          decoding="async"
          className={`${PHOTO} ${PHOTO_SIZE[large ? 0 : 1]}`}
        />
      ) : (
        <span className={`block ${PHOTO} ${PHOTO_SIZE[large ? 0 : 1]}`} aria-hidden="true" />
      )}
      <h3 className={`mt-2.5 line-clamp-2 font-heading font-bold leading-tight text-foreground group-hover:underline ${large ? "text-[22px] md:mt-3.5 md:text-[26px]" : "text-[22px] md:text-2xl"}`}>{title}</h3>
      <p className="mt-0.5 font-body text-base leading-normal text-foreground/80 md:truncate" data-testid="live-listing-place">{listing.place || listing.city}</p>
      <p className="font-body text-base leading-normal text-foreground/75">{meta}</p>
    </Link>
  );
}

/**
 * Lot HOME14, refait par HOME17 (31/12/2026) : la vitrine passe juste sous le hero. Trois
 * maisons à garder (à faire glisser au téléphone), puis trois vrais coups de main.
 *
 * `origin` : ville saisie par le visiteur, qui trie par proximité.
 * `profileOrigin` : ville du profil d'un membre connecté, qui sert seulement à
 * afficher la distance sans changer l'ordre de la vitrine nationale.
 */
export default function LiveListingsStrip({ origin = null, profileOrigin = null }: { origin?: HomeOrigin | null; profileOrigin?: HomeOrigin | null }) {
  const { data: sits = NO_SITS, isLoading: sitsLoading } = useRecentPublishedSits();
  // Lot SSR-D (20/12/2026) : coups de main lus par useQuery, comme les gardes. Le serveur
  // rend ainsi la vitrine et ses données structurées (ItemList) dans le HTML.
  const { data: openNeeds = NO_NEEDS, isLoading: loadingMissions } = useQuery({
    queryKey: ["home-open-needs"],
    staleTime: 5 * 60 * 1000,
    queryFn: async (): Promise<OpenNeed[]> => {
      const { data } = await supabase
        .from("public_small_missions")
        .select("id, slug, title, description, city, postal_code, date_needed, latitude, longitude")
        .eq("status", "open")
        .eq("mission_type", "besoin")
        .order("created_at", { ascending: false })
        .limit(READ_LIMIT);
      // Lot ES-S : l'accueil est public, un besoin qui dit une détresse personnelle n'y est pas montré.
      return (data ?? []).filter((mission) => visibleToPublic(mission, false));
    },
  });
  const needs = useMemo(() => homeNeeds(openNeeds, origin, parisTodayIso()), [openNeeds, origin]);

  const listings = useMemo(() => {
    const reference = origin ?? profileOrigin;
    const located = sits.map(sitToHomeListing).map((listing) => ({ ...listing, distance: distanceFrom(reference, listing.latitude, listing.longitude) }));
    return composeHomeListings(located, origin);
  }, [origin, profileOrigin, sits]);

  const loading = sitsLoading || loadingMissions;
  // Lot HOME18 : le lien mène aux annonces de France, le nombre aussi (même compte que le menu et /annonces).
  const openSits = sits.length < READ_LIMIT ? sits.filter((s) => (s.country ?? "FR") === "FR").length : null;

  return (
    <section id="en-ce-moment" className="scroll-mt-24 bg-[#F3EADB] py-10 dark:bg-muted/40 md:py-20" aria-busy={loading} aria-labelledby="live-listings-title">
      {!loading && <RecentSitsItemListJsonLd listings={listings.map((l) => ({ href: l.href, title: cleanListingTitle(l.title) || FALLBACK_TITLE }))} name={liveListingsTitle(origin)} />}
      <div className="lp-wide">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-1">
          <div>
            <h2 id="live-listings-title" className={HOME_H2}>{liveListingsTitle(origin)}</h2>
            <p className="mt-3 hidden font-body text-lg text-foreground md:block">Des maisons à garder, des coups de main à donner.</p>
          </div>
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
        {needs.length > 0 && (
          <div className="mt-6 grid gap-x-11 gap-y-2.5 border-t border-[#D3C4A6] pt-[18px] dark:border-border md:mt-10 md:pt-[26px] lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:items-baseline" data-testid="home-needs">
            <h3 className="font-heading text-[22px] font-bold leading-tight text-foreground md:text-[26px]">Des coups de main</h3>
            <ul className="md:grid md:grid-cols-3 md:gap-x-8">
              {needs.map((need) => (
                <li key={need.id} className="flex items-baseline justify-between gap-3 border-b border-[#D3C4A6] py-[9px] dark:border-border md:block md:border-0 md:py-0">
                  <Link to={need.href} className="min-w-0 font-heading text-xl font-bold leading-snug text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{need.title}</Link>
                  <span className="shrink-0 text-right font-body text-base text-foreground/75 md:block md:text-left">{need.place}</span>
                </li>
              ))}
            </ul>
            <Link to="/petites-missions" className={`inline-flex min-h-11 items-center ${HOME_LINK}`}>Voir les coups de main</Link>
          </div>
        )}
      </div>
    </section>
  );
}

const GRID = "-mr-[22px] mt-5 flex snap-x scroll-pl-0 gap-3.5 overflow-x-auto pr-[22px] [scrollbar-width:none] sm:-mr-6 sm:pr-6 md:mr-0 md:mt-8 md:grid md:grid-cols-[minmax(0,1.62fr)_minmax(0,1fr)] md:gap-8 md:overflow-visible md:pr-0";
const SMALL_COLUMN = "contents md:grid md:content-start md:gap-7";

function SkeletonCard({ large = false }: { large?: boolean }) {
  return (
    <div className="flex w-[80%] shrink-0 flex-col md:w-auto">
      <div className={`animate-pulse ${PHOTO} ${PHOTO_SIZE[large ? 0 : 1]}`} />
      <div className={`h-[27px] w-4/5 animate-pulse rounded bg-muted ${large ? "mt-2.5 md:mt-3.5 md:h-[34px]" : "mt-2.5"}`} />
      <div className="mt-1 h-[46px] w-1/2 animate-pulse rounded bg-muted" />
    </div>
  );
}
