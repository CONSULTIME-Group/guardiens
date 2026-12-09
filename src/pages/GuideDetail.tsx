import PublicLoadError from "@/components/seo/ErrorPage";
import { useParams, Link, useNavigate } from "react-router-dom";
import NotFound from "@/pages/NotFound";
import { useTranslation } from "@/i18n/react";
import { slugify } from "@/lib/normalize";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCityPageExists } from "@/hooks/useCityPageExists";
import { useDepartmentPageExists } from "@/hooks/useDepartmentPageExists";
import PageMeta from "@/components/PageMeta";
import { buildOgImageUrl } from "@/lib/ogImage";
import { MapPin, TreePine, Stethoscope, Coffee, Store, Footprints, Droplets, Trees, ArrowRight, ArrowLeft, Search, Navigation, ExternalLink } from "lucide-react";
import PageBreadcrumb from "@/components/seo/PageBreadcrumb";
import GuideWalksBlock, { useCityWalks, walksPending } from "@/components/walks/GuideWalksBlock";
import CoinCarnet from "@/components/keys/CoinCarnet";
import { coinPending, useCoinStats } from "@/hooks/useKeysCoin";
import { coinShown } from "@/lib/keysCoin";
import { useKeysEnabled } from "@/hooks/useKeysGrades";
const guideHeaderImg = "https://erhccyqevdyevpyctsjj.supabase.co/storage/v1/object/public/property-photos/misc/guide-header.webp";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Suspense, useState, useMemo, useEffect } from "react";
import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import { GUIDE_OVERRIDES, COMMERCIAL_CATEGORIES, COMMERCIAL_DESCRIPTION } from "@/data/guideOverrides";
import { visibleGuidePlaces, directionsUrl, googlePlaceUrl } from "@/lib/guidePlaces";
import { nearestGuides, guidePlaceName, guideFacts, type MeshGuide } from "@/lib/guideMesh";
import HouseSittingGuideInsert from "@/components/city/HouseSittingGuideInsert";
import GuideOwnerBlock from "@/components/guides/GuideOwnerBlock";

// Carte chargée uniquement quand l'utilisateur s'en approche (lazy + IntersectionObserver)
// pour préserver le LCP et limiter le poids JS initial.
const GuideMapLazy = lazy(() => import("@/components/guides/GuideMapLazy"), "GuideMapLazy");

interface CityGuide {
  id: string;
  city: string;
  slug: string;
  intro: string;
  ideal_for: string;
  department: string;
  leash_rule: string | null;
  leash_rule_source: string | null;
  /** Lots GL : pays réel du guide (ISO), date à partir de laquelle seuls les lieux sourcés s'affichent. */
  country?: string | null;
  places_sourced_at?: string | null;
  latitude?: number | null;
  longitude?: number | null;
}

interface GuidePlace {
  id: string;
  city_guide_id: string;
  category: string;
  name: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  google_place_id?: string | null;
  source_url?: string | null;
  distance_km?: number | null;
  description: string;
  dogs_welcome: boolean;
  leash_required: boolean | null;
  tips: string | null;
}

const CATEGORY_CONFIG: Record<string, { key: string; icon: any; color: string }> = {
  dog_park: { key: "dog_park", icon: TreePine, color: "hsl(var(--primary))" },
  general_park: { key: "general_park", icon: Trees, color: "hsl(var(--primary))" },
  walk_trail: { key: "walk_trail", icon: Footprints, color: "hsl(27, 35%, 59%)" },
  vet: { key: "vet", icon: Stethoscope, color: "hsl(0, 84%, 60%)" },
  dog_friendly_cafe: { key: "dog_friendly_cafe", icon: Coffee, color: "hsl(27, 35%, 59%)" },
  dog_friendly_restaurant: { key: "dog_friendly_restaurant", icon: Coffee, color: "hsl(27, 35%, 59%)" },
  pet_shop: { key: "pet_shop", icon: Store, color: "hsl(270, 50%, 60%)" },
  water_point: { key: "water_point", icon: Droplets, color: "hsl(200, 70%, 50%)" },
};

// Schema.org : type associe a chaque categorie de lieu.
// Maintenu a cote de CATEGORY_CONFIG pour eviter les divergences.
const SCHEMA_TYPE_MAP: Record<string, string> = {
  dog_park: "Park",
  general_park: "Park",
  walk_trail: "Place",
  vet: "VeterinaryCare",
  dog_friendly_cafe: "FoodEstablishment",
  dog_friendly_restaurant: "Restaurant",
  pet_shop: "PetStore",
  water_point: "Place",
};


/**
 * Liens d'un lieu (lots GL) : itinéraire et fiche Google Maps (avis et note,
 * lus chez Google), source OpenStreetMap. Aucune note Google n'est recopiée
 * ici : les conditions de Google ne permettent de conserver que l'identifiant
 * du lieu, et la carte de la page est une carte OpenStreetMap.
 */
const PlaceLinks = ({ place }: { place: GuidePlace }) => {
  const { t } = useTranslation();
  const route = directionsUrl(place);
  const google = googlePlaceUrl(place);
  if (!route && !google && !place.source_url) return null;
  const linkClass = "inline-flex items-center gap-1 text-xs text-primary hover:underline underline-offset-4";
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-3">
      {route && (
        <a href={route} target="_blank" rel="noopener noreferrer" className={linkClass}>
          <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
          {t("guide_detail.links.directions")}
        </a>
      )}
      {google && (
        <a href={google} target="_blank" rel="noopener noreferrer" className={linkClass}>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          {t("guide_detail.links.google_reviews")}
        </a>
      )}
      {place.source_url && (
        <a href={place.source_url} target="_blank" rel="noopener noreferrer" className="text-xs text-muted-foreground hover:underline underline-offset-4">
          {t("guide_detail.links.source_osm")}
        </a>
      )}
    </div>
  );
};

const GuideDetail = () => {
  const { t } = useTranslation();
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const { data: rawGuide, isLoading: guideLoading, isError: guideFailed } = useQuery({
    queryKey: ["city-guide", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("city_guides" as any)
        .select("*")
        .eq("slug", slug)
        .eq("published", true)
        .maybeSingle();
      if (error) throw error;
      return data as unknown as CityGuide | null;
    },
    enabled: !!slug,
  });

  // Guides refondus (liste fermée, src/data/guideOverrides.ts) : textes sourcés.
  const override = rawGuide ? GUIDE_OVERRIDES[rawGuide.slug] : undefined;
  const guide = useMemo(
    () =>
      rawGuide && override
        ? { ...rawGuide, intro: override.intro, ideal_for: override.idealFor, leash_rule: override.leashRule, leash_rule_source: override.leashRuleSource }
        : rawGuide,
    [rawGuide, override],
  );

  // La page ville /house-sitting/<slug> n'existe pas pour chaque guide :
  // ne lier que si elle est réellement servie, sinon le lien mène à un 404.
  const hasCityPage = useCityPageExists(guide?.slug ?? null);
  const hasDepartmentPage = useDepartmentPageExists(guide?.department ? slugify(guide.department) : null);

  const { data: rawPlaces = [], isSuccess: placesLoaded, isError: placesFailed } = useQuery({
    queryKey: ["guide-places", guide?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("city_guide_places" as any)
        .select("*")
        .eq("city_guide_id", guide!.id)
        .order("category")
        .order("name");
      if (error) throw error;
      return (data || []) as unknown as GuidePlace[];
    },
    enabled: !!guide?.id,
  });

  // Guide sourcé (lots GL) : seuls les lieux avec une source, plus la sélection
  // des guides refondus. Guide refondu : conseils corrigés sur sa sélection.
  const places = useMemo(() => {
    const curated = override ? new Set(Object.keys(override.places)) : null;
    return visibleGuidePlaces(rawPlaces, rawGuide, curated).map((p) => {
      const o = override?.places[p.id];
      if (!o) return p;
      const commercial = COMMERCIAL_CATEGORIES.has(p.category);
      return {
        ...p,
        ...o,
        description: commercial ? COMMERCIAL_DESCRIPTION[p.category] : o.description ?? p.description,
        // Inconnu n'est pas interdit : aucun badge sans source.
        dogs_welcome: !commercial && o.dogs_welcome === true,
        leash_required: commercial ? null : o.leash_required ?? null,
      };
    });
  }, [rawPlaces, rawGuide, override]);

  // Le contenu principal (entête, intro, liste des lieux) doit être dans le DOM
  // avant que Prerender ne fige la page. La carte Leaflet ne bloque pas.
  // Lot CLE5b2b : le bloc des balades (ou son invitation) entre dans la copie
  // Prerender ; la page attend sa lecture (même clé que GuideWalksBlock).
  const guideWalks = useCityWalks(guide?.slug, 6);
  // Lot CLE6 : le coin du guide, attendu aussi pour la copie servie aux robots.
  const guideCoin = useCoinStats(guide?.slug);
  const { enabled: keysOpen } = useKeysEnabled();
  // Un seul « Partager une balade » : celui du coin quand il en porte un
  // (invitation d'un coin calme, ou saison drapeau ouvert).
  const coinHasShare = !guideCoin.isPending && (!coinShown(guideCoin.data) || keysOpen);
  const contentReady = !guideLoading && (!guide ? true : placesLoaded && !walksPending(guide.slug, guideWalks) && !coinPending(guide.slug, guideCoin));

  useEffect(() => {
    if (contentReady) window.prerenderReady = true;
  }, [contentReady]);


  // Guides voisins par distance (lot GL4) : tous les guides publiés, avec leur
  // centre ; repli sur le même département quand les coordonnées manquent.
  const { data: meshGuides = [] } = useQuery({
    queryKey: ["guides-mesh"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("city_guides" as any)
        .select("id, city, slug, department, country, latitude, longitude")
        .eq("published", true);
      if (error) throw error;
      return (data || []) as unknown as MeshGuide[];
    },
    enabled: !!guide?.id,
    staleTime: 10 * 60 * 1000,
  });
  const nearbyGuides = useMemo(
    () => (guide ? nearestGuides(guide as unknown as MeshGuide, meshGuides) : []),
    [guide, meshGuides],
  );

  // Fetch related articles for this city
  const { data: relatedArticles = [] } = useQuery({
    queryKey: ["guide-articles", guide?.city],
    queryFn: async () => {
      const { data } = await supabase
        .from("articles")
        .select("slug, title, excerpt")
        .eq("published", true)
        .or(`city.ilike.%${guide!.city}%,tags.cs.{${guide!.city.toLowerCase()}}`)
        .limit(3);
      return (data || []) as any[];
    },
    enabled: !!guide?.city,
  });

  const filteredPlaces = useMemo(() => {
    if (!searchQuery.trim()) return places;
    const q = searchQuery.toLowerCase();
    return places.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.address.toLowerCase().includes(q) ||
      (p.tips && p.tips.toLowerCase().includes(q))
    );
  }, [places, searchQuery]);

  const categories = [...new Set(filteredPlaces.map((p) => p.category))];
  const placesWithCoords = filteredPlaces.filter((p) => p.latitude && p.longitude);
  // Vrai uniquement si la page contient encore des lieux commerciaux verifies.
  // Les 83 guides desormais sans veto/animalerie/cafe/restaurant passent sur un titre nature.
  const hasCommercialPlaces = places.some((p) =>
    ["vet", "pet_shop", "dog_friendly_cafe", "dog_friendly_restaurant"].includes(p.category)
  );

  // JSON-LD ItemList des lieux : balise l'ensemble de places, independamment du filtre de recherche.
  const placesSchema = useMemo(() => {
    // guide vaut undefined pendant le chargement : les lieux peuvent arriver
    // avant la fiche guide, dereférencer guide.city ici ferait tomber la page.
    if (!guide || places.length === 0) return null;
    // Page (lot GL4) : date de vérification et lieu décrit, la liste des lieux en entité principale.
    const list = {
      "@type": "ItemList",
      name: `Lieux utiles pour garder un chien à ${guide.city}`,
      numberOfItems: places.length,
      itemListElement: places.map((place, index) => {
        const item: Record<string, any> = {
          "@type": SCHEMA_TYPE_MAP[place.category] || "Place",
          name: place.name,
          description: place.description,
          address: {
            "@type": "PostalAddress",
            streetAddress: place.address,
            addressLocality: guide.city,
            addressRegion: guide.department,
            addressCountry: guide.country || "FR",
          },
        };
        if (place.source_url) item.sameAs = place.source_url;
        if (place.latitude != null && place.longitude != null) {
          item.geo = {
            "@type": "GeoCoordinates",
            latitude: place.latitude,
            longitude: place.longitude,
          };
        }
        return {
          "@type": "ListItem",
          position: index + 1,
          item,
        };
      }),
    };
    return {
      "@context": "https://schema.org",
      "@type": "WebPage",
      url: `https://guardiens.fr/guides/${guide.slug}`,
      name: `Guide local de ${guidePlaceName(guide)}`,
      ...(guide.places_sourced_at ? { dateModified: guide.places_sourced_at } : {}),
      ...(guide.latitude != null && guide.longitude != null
        ? {
            about: {
              "@type": "Place",
              name: guidePlaceName(guide),
              geo: { "@type": "GeoCoordinates", latitude: guide.latitude, longitude: guide.longitude },
              address: { "@type": "PostalAddress", addressLocality: guide.city, addressCountry: guide.country || "FR" },
            },
          }
        : {}),
      mainEntity: list,
    };
  // Dependances en acces optionnel : guide vaut undefined pendant le chargement,
  // dereferencer guide.city ici ferait tomber le composant avant le garde NotFound.
  }, [places, guide]);

  // Bloc « L'essentiel » : chaque entree n'existe que si ses donnees existent.
  // Cette liste unique alimente a la fois l'affichage et le JSON-LD FAQPage,
  // ce qui garantit que les deux ne peuvent pas diverger.
  const essentials = useMemo(() => {
    if (!guide) return [];
    const entries: { question: string; answer: string; source?: string }[] = [];
    const city = guide.city;

    if (guide.leash_rule) {
      entries.push({
        question: t("guide_detail.essentials.leash_q", { city }),
        answer: guide.leash_rule,
        source: guide.leash_rule_source || undefined,
      });
    }

    const walkPlaces = places.filter((p) => ["dog_park", "general_park", "walk_trail"].includes(p.category));
    if (walkPlaces.length > 0) {
      const names = walkPlaces.slice(0, 6).map((p) => p.name);
      let list = names.join(", ");
      const rest = walkPlaces.length - names.length;
      if (rest > 0) list = `${list}, ${t("guide_detail.essentials.and_more", { count: rest })}`;
      entries.push({
        question: t("guide_detail.questions.dog_park", { city }),
        answer: t("guide_detail.essentials.places_answer", { count: walkPlaces.length, names: list }),
      });
    }

    const vets = places.filter((p) => p.category === "vet").slice(0, 4);
    if (vets.length > 0) {
      entries.push({
        question: t("guide_detail.questions.vet", { city }),
        answer: vets.map((p) => `${p.name} (${p.address})`).join("; "),
      });
    }

    const cafes = places.filter((p) => ["dog_friendly_cafe", "dog_friendly_restaurant"].includes(p.category)).slice(0, 5);
    if (cafes.length > 0) {
      entries.push({
        question: t("guide_detail.questions.dog_friendly_cafe", { city }),
        answer: cafes.map((p) => p.name).join(", "),
      });
    }

    // Faits citables (lot GL4) : vétérinaire le plus proche, balades à moins de
    // 15 km, date de vérification, depuis les seuls lieux sourcés.
    for (const f of guideFacts(city, places, guide.places_sourced_at)) entries.push(f);

    const shops = places.filter((p) => p.category === "pet_shop").slice(0, 4);
    if (shops.length > 0) {
      entries.push({
        question: t("guide_detail.questions.pet_shop", { city }),
        answer: shops.map((p) => p.name).join(", "),
      });
    }

    return entries;
  }, [guide, places, t]);

  const faqSchema = useMemo(() => {
    if (essentials.length === 0) return null;
    return {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: essentials.map((e) => ({
        "@type": "Question",
        name: e.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: e.source ? `${e.answer} ${t("guide_detail.essentials.source_prefix", { source: e.source })}` : e.answer,
        },
      })),
    };
  }, [essentials, t]);

  if (guideFailed || placesFailed) return <PublicLoadError />;

  if (guideLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">{t("guide_detail.loading")}</div>
      </div>
    );
  }

  // Slug de guide inconnu : vraie page 404 en noindex.
  if (!guide) {
    return <NotFound />;
  }

  // À l'étranger, le pays suit la ville (« Saint Ludger, Canada ») : titre sans ambiguïté.
  const cityLabel = guidePlaceName(guide);
  const metaTitle = override ? override.metaTitle : hasCommercialPlaces
    ? t("guide_detail.meta_title", { city: cityLabel })
    : t("guide_detail.meta_title_nature", { city: cityLabel });
  const h1Title = override ? override.h1 : hasCommercialPlaces
    ? t("guide_detail.title", { city: cityLabel })
    : t("guide_detail.title_nature", { city: cityLabel });
  const metaDescription = override ? override.metaDescription : hasCommercialPlaces
    ? t("guide_detail.meta_description", { city: cityLabel, ideal: guide.ideal_for })
    : t("guide_detail.meta_description_nature", { city: cityLabel, ideal: guide.ideal_for });

  return (
    <>
      <PageMeta
        title={metaTitle}
        description={metaDescription}
        path={`/guides/${guide.slug}`}
        image={buildOgImageUrl({ title: guide.city, subtitle: "Parcs, vétérinaires et adresses utiles pour les gardiens", kind: "guide" })}
        ready={contentReady}
      />


      <div className="min-h-screen bg-background">
        <PageBreadcrumb items={[
          { label: t("guide_detail.breadcrumb"), href: "/guides" },
          { label: guide.city },
        ]} />

        {/* Bouton retour, revient à la page précédente si possible (annonce, recherche…), sinon liste des guides */}
        <div className="max-w-5xl mx-auto px-4 pt-3">
          <button
            type="button"
            onClick={() => {
              if (window.history.length > 1) navigate(-1);
              else navigate("/guides");
            }}
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> {t("guide_detail.back")}
          </button>
        </div>

        {/* Header */}
        <header className="relative overflow-hidden border-b border-border">
          <div className="absolute inset-0">
            <img src={guideHeaderImg} alt={t("guide_detail.header_alt", { city: guide.city })} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/70 to-background/40" />
          </div>
          <div className="relative max-w-5xl mx-auto px-4 py-6 sm:py-10 md:py-14">
          <h1 className="font-heading text-2xl sm:text-4xl font-bold text-foreground mb-3 md:mb-4">
            {h1Title}
          </h1>
          <p className="text-muted-foreground text-base md:text-lg leading-relaxed max-w-3xl mb-3">
            {guide.intro}
          </p>
          <p className="text-sm italic text-secondary font-medium">{guide.ideal_for}</p>
          </div>
        </header>
        {/* Lot perf 17 (04/11/2026) : tout ce qui dépend des lieux (l'essentiel, barre de
            recherche, carte, catégories) arrive d'un seul bloc. Avant leur arrivée, une
            réserve de hauteur tient la place : l'essentiel, inséré au-dessus de la barre
            de recherche, poussait auparavant tout le contenu (CLS mobile 0,10 à 0,33). */}
        {!placesLoaded ? (
          <div className="max-w-5xl mx-auto px-4 pt-8 min-h-[120vh]" aria-busy="true" data-testid="guide-places-placeholder">
            <div className="h-6 w-64 max-w-full animate-pulse rounded bg-muted" />
            <div className="mt-4 space-y-3">
              <div className="h-4 w-full animate-pulse rounded bg-muted" />
              <div className="h-4 w-5/6 animate-pulse rounded bg-muted" />
              <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
            </div>
          </div>
        ) : (
        <>
        {/* L'essentiel : questions et reponses construites uniquement depuis les donnees en base.
            Chaque entree disparait si ses donnees manquent, le bloc entier aussi. */}
        {essentials.length > 0 && (
          <div className="max-w-5xl mx-auto px-4 pt-8">
            <h2 className="font-heading text-xl font-semibold text-foreground mb-4">
              {t("guide_detail.essentials.title", { city: guide.city })}
            </h2>
            <dl className="space-y-5">
              {essentials.map((entry) => (
                <div key={entry.question}>
                  <dt className="font-semibold text-foreground">{entry.question}</dt>
                  <dd className="text-foreground/80 mt-1">
                    {entry.answer}
                    {entry.source && (
                      <span className="block text-xs text-muted-foreground mt-1">
                        {t("guide_detail.essentials.source_prefix", { source: entry.source })}
                      </span>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {override && (
          <div className="max-w-5xl mx-auto px-4 pt-8">
            <h2 className="font-heading text-xl font-semibold text-foreground mb-3">À retenir avant de sortir</h2>
            <ul className="list-disc pl-5 space-y-1.5 text-foreground/80">
              {override.keyPoints.map((k) => <li key={k}>{k}</li>)}
            </ul>
            <p className="mt-4 text-sm text-foreground/80">
              Les règles de promenade s'appuient sur les sources citées. Les vétérinaires et commerces sont des adresses indicatives : appelez pour confirmer l'accueil et les horaires. Vérifiez aussi la signalétique sur place.
            </p>
            <p className="mt-2 text-sm font-medium text-muted-foreground">Sources</p>
            <ul className="mt-1 space-y-1 text-sm">
              {override.sources.map((src) => (
                <li key={src.url}>
                  <a href={src.url} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4 break-words">{src.label}</a>
                </li>
              ))}
            </ul>
            {hasCityPage && (
              <p className="mt-4 text-sm">
                <Link to={`/house-sitting/${guide.slug}`} className="text-primary underline underline-offset-4">
                  Organiser une garde de maison et d'animaux à {guide.city}
                </Link>
              </p>
            )}
          </div>
        )}

        {/* Lot GFMT1 : bloc propriétaire des guides refondus, au premier tiers. */}
        {override && <GuideOwnerBlock slug={guide.slug} city={guide.city} />}

        <div className="max-w-5xl mx-auto px-4 pt-6">

          {/* Search bar */}
          <div className="mt-5 relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t("guide_detail.search_placeholder")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2 md:gap-4">
            <Badge variant="secondary">{t("guide_detail.places_count", { count: places.length })}</Badge>
            {hasCityPage && (
              <Link
                to={`/house-sitting/${guide.slug}`}
                className="text-sm text-primary hover:underline flex items-center gap-1"
              >
                {t("guide_detail.see_sits", { city: guide.city })} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
            {guide.department && hasDepartmentPage && (
              <Link
                to={`/departement/${slugify(guide.department)}`}
                className="text-sm text-primary hover:underline flex items-center gap-1"
              >
                {t("guide_detail.see_department", { department: guide.department })} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
            <Link
              to="/petites-missions"
              className="text-sm text-primary hover:underline flex items-center gap-1"
            >
              {t("guide_detail.small_missions")} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>


        {/* Map (chargée à la demande, sans bloquer le LCP ni le SEO) */}
        {placesWithCoords.length > 0 && (
          <Suspense fallback={<div className="max-w-5xl mx-auto px-4 mb-8 h-[300px] sm:h-[400px] bg-muted animate-pulse rounded-xl" />}>
            <GuideMapLazy
              places={placesWithCoords.map(p => ({ id: p.id, name: p.name, category: p.category, latitude: p.latitude!, longitude: p.longitude!, tips: p.tips }))}
              categories={categories}
            />
          </Suspense>
        )}

        {/* Places by category */}
        <div className="max-w-5xl mx-auto px-4 pb-16">
          <div className="space-y-10">
            {categories.map((cat) => {
              const config = CATEGORY_CONFIG[cat] || { key: cat, icon: MapPin, color: "gray" };
              const Icon = config.icon;
              const catPlaces = filteredPlaces.filter((p) => p.category === cat);
              // H2 sous forme de question reelle (extractible par les moteurs), repli sur le libelle de categorie si la cle manque.
              const catLabel = t(`guide_detail.questions.${config.key}`, {
                city: guide.city,
                defaultValue: t(`guide_detail.categories.${config.key}`, cat),
              });

              return (
                <section key={cat}>
                  <h2 className="font-heading text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
                    <Icon className="h-5 w-5" style={{ color: config.color }} />
                    {catLabel}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {catPlaces.map((place) => (
                      <Card key={place.id} className="border-border">
                        <CardContent className="p-4">
                          <h3 className="font-semibold text-foreground text-sm mb-1">{place.name}</h3>
                          <p className="text-xs text-muted-foreground mb-2">{place.address}</p>
                          <p className="text-sm text-foreground/80 mb-2">{place.description}</p>
                          <div className="flex items-center gap-2 mb-2">
                            {place.dogs_welcome && (
                              <Badge variant="outline" className="text-xs">{t("guide_detail.dogs_welcome")}</Badge>
                            )}
                            {place.leash_required !== null && (
                              <Badge variant="outline" className="text-xs">
                                {place.leash_required ? t("guide_detail.leash") : t("guide_detail.leash_free")}
                              </Badge>
                            )}
                          </div>
                          {place.tips && (
                            <div className="bg-accent/50 rounded-md p-2.5 mt-2">
                              <p className="text-xs italic text-muted-foreground">
                                {t("guide_detail.good_to_know", { tips: place.tips })}
                              </p>
                            </div>
                          )}
                          <PlaceLinks place={place} />
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>

          {/* Lot CLE6 : le coin de la ville (chiffres à 15 km, saison), avant les balades. */}
          {!guideCoin.isPending && (
            <div className="mt-14" data-testid="guide-coin">
              <CoinCarnet stats={guideCoin.data} guideSlug={guide.slug} city={guide.city} variant="guide" />
            </div>
          )}

          {/* Lot CLE5b2a : les balades des membres autour de la ville. */}
          <GuideWalksBlock guideSlug={guide.slug} city={guide.city} hideInvite={coinHasShare} />

          {/* Nearby guides */}
          {nearbyGuides.length > 0 && (
            <div className="mt-14 border-t border-border pt-10">
              <h2 className="font-heading text-xl font-semibold text-foreground mb-4">
                {t("guide_detail.nearby_title_city", { city: guide.city })}
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {nearbyGuides.map((ng) => (
                  <Link
                    key={ng.id}
                    to={`/guides/${ng.slug}`}
                    className="flex items-center gap-2 p-3 rounded-lg border border-border hover:bg-accent/50 transition-colors"
                  >
                    <MapPin className="h-4 w-4 text-primary shrink-0" />
                    <span className="text-sm font-medium text-foreground">{ng.city}</span>
                    {ng.distanceKm != null && (
                      <span className="text-xs text-muted-foreground ml-auto">{ng.distanceKm} km</span>
                    )}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Related articles */}
          {relatedArticles.length > 0 && (
            <div className="mt-14 border-t border-border pt-10">
              <h2 className="font-heading text-xl font-semibold text-foreground mb-4">
                {t("guide_detail.related_title", { city: guide.city })}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {relatedArticles.map((a: any) => (
                  <Link key={a.slug} to={`/actualites/${a.slug}`} className="group">
                    <Card className="h-full hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <h3 className="font-heading font-semibold text-sm text-foreground group-hover:text-primary transition-colors line-clamp-2 mb-1">
                          {a.title}
                        </h3>
                        <p className="text-xs text-muted-foreground line-clamp-2">{a.excerpt}</p>
                        <span className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary">
                          {t("guide_detail.read")} <ArrowRight className="h-3 w-3" />
                        </span>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <HouseSittingGuideInsert className="mt-14" />

          {/* CTA : masqué si la page ville n'existe pas (évite un lien vers un 404) */}
          {hasCityPage && (
            <div className="mt-14 text-center border-t border-border pt-10">
              <p className="text-muted-foreground mb-4">
                {t("guide_detail.cta_question", { city: guide.city })}
              </p>
              <Link
                to={`/house-sitting/${guide.slug}`}
                className="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                {t("guide_detail.see_sits", { city: guide.city })}
              </Link>
            </div>
          )}
        </div>
        </>
        )}

        {/* Schema.org : ItemList des lieux et FAQPage uniquement */}

        {/* JSON-LD: ItemList des lieux utiles */}
        {placesSchema && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(placesSchema) }}
          />
        )}

        {/* JSON-LD: FAQPage, construit depuis la meme liste « essentials » que l'affichage */}
        {faqSchema && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
          />
        )}
      </div>
    </>
  );
};

export default GuideDetail;
