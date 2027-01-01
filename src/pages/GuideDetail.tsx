import PublicLoadError from "@/components/seo/ErrorPage";
import { useParams, Link, useNavigate } from "@/lib/router-compat";
import NotFound from "@/pages/NotFound";
import { useTranslation } from "@/i18n/react";
import { slugify } from "@/lib/normalize";
import { departmentIn } from "@/lib/departmentGrammar";
import { guideGroupLabel, type ListedGuide } from "@/lib/guidesListing";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCityPageExists } from "@/hooks/useCityPageExists";
import { useDepartmentPageExists } from "@/hooks/useDepartmentPageExists";
import PageMeta from "@/components/PageMeta";
import LegacyProjetRedirect from "@/components/seo/LegacyProjetRedirect";
import { mergedGuide } from "@/lib/mergedGuides";
import { buildOgImageUrl } from "@/lib/ogImage";
import { MapPin, TreePine, Stethoscope, Coffee, Store, Footprints, Droplets, Trees, ArrowRight, Navigation, ExternalLink } from "lucide-react";
import PageBreadcrumb from "@/components/seo/PageBreadcrumb";
import GuideWalksBlock, { useCityWalks, walksPending } from "@/components/walks/GuideWalksBlock";
import CoinCarnet from "@/components/keys/CoinCarnet";
import { coinPending, useCoinStats } from "@/hooks/useKeysCoin";
import { coinShown } from "@/lib/keysCoin";
import { useKeysEnabled } from "@/hooks/useKeysGrades";
import { guideFiche, guideSubtitle } from "@/lib/guideFiche";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Fragment, Suspense, useState, useMemo, useEffect } from "react";
import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import { GUIDE_OVERRIDES, COMMERCIAL_CATEGORIES, COMMERCIAL_DESCRIPTION } from "@/data/guideOverrides";
import { visibleGuidePlaces, directionsUrl, googlePlaceUrl } from "@/lib/guidePlaces";
import { nearestGuides, guidePlaceName, guideFacts, type MeshGuide } from "@/lib/guideMesh";
import HouseSittingGuideInsert from "@/components/city/HouseSittingGuideInsert";
import GuideOwnerBlock from "@/components/guides/GuideOwnerBlock";
import GuideParks from "@/components/guides/GuideParks";
import GuideSeason from "@/components/guides/GuideSeason";
import { CITY_FACTS } from "@/data/cityGuideFacts";
import { CITY_OUTINGS } from "@/data/cityGuideOutings";
import GuideOwnerBand from "@/components/guides/GuideOwnerBand";
import { OutingsCredits, OutingsHeader, OutingsList, OutingsParks, OutingsPractical, OutingsSeason } from "@/components/guides/GuideOutings";
import { cityAt, cityInText, cityOf } from "@/lib/cityGrammar";
import { keepsOsmPlace } from "@/lib/guideLocal";
import { GUIDE_WITNESSES, guideMetaDescription } from "@/lib/guideMeta";
import { parisTodayIso } from "@/lib/sitSearchRules";
import { calendarDate } from "@/lib/calendarDate";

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
  // Lot LIS14 (14/12/2026) : cibles de 44 px au doigt (16 px mesurés au téléphone).
  const linkClass = "inline-flex min-h-11 items-center gap-1 text-xs text-primary hover:underline underline-offset-4";
  return (
    <div className="flex flex-wrap items-center gap-x-4 mt-1">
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
        <a href={place.source_url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-xs text-muted-foreground hover:underline underline-offset-4">
          {/openstreetmap/.test(place.source_url) ? t("guide_detail.links.source_osm") : "Source"}
        </a>
      )}
    </div>
  );
};

const GuideDetailPage = () => {
  const { t } = useTranslation();
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [activeCat, setActiveCat] = useState<string | null>(null);
  const [showAllPlaces, setShowAllPlaces] = useState(false);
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
  // Lot GVIL1 : parcs, saison et questions de la ville, sur sources officielles.
  const facts = rawGuide ? CITY_FACTS[rawGuide.slug] : undefined;
  // Lot GVIL14 : ville bâtie autour de vraies sorties, à la place des parcs, des adresses et de la saison.
  const outings = rawGuide ? CITY_OUTINGS[rawGuide.slug] : undefined;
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
  // Lot DEP7 : la base mêle codes (« 24 ») et noms (« Dordogne ») ; le lien se construit sur le nom.
  const guideDepartment = guide ? guideGroupLabel(guide as unknown as ListedGuide) : "";
  const hasDepartmentPage = useDepartmentPageExists(guideDepartment ? slugify(guideDepartment) : null);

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
    const added = (facts?.vetPlaces ?? []).map((v): GuidePlace => ({
      id: `vet-${v.phone}`, city_guide_id: rawGuide!.id, category: "vet", name: v.name, address: v.address, latitude: null, longitude: null,
      source_url: v.source, description: `Téléphone : ${v.phone}. Appelez avant de vous déplacer.`, dogs_welcome: false, leash_required: null, tips: null,
    }));
    const listed = visibleGuidePlaces(rawPlaces, rawGuide, curated)
      // La liste officielle fait foi : un parc OpenStreetMap dont la règle est inconnue ou contraire ne s'affiche plus.
      .filter((p) => !facts || !!override?.places[p.id] || keepsOsmPlace(p))
      .filter((p) => !facts?.hidden?.includes(p.name))
      .map((p) => ({ ...p, ...facts?.renamed?.[p.name] }))
      .map((p) => {
      const o = override?.places[p.id];
      const commercial = COMMERCIAL_CATEGORIES.has(p.category);
      // Lot GVIL3 : ancienne description technique, sans source sur l'accueil des chiens.
      if (!o) return commercial && /géocodage/.test(p.description ?? "") ? { ...p, description: COMMERCIAL_DESCRIPTION[p.category], dogs_welcome: false, leash_required: null } : p;
      return {
        ...p,
        ...o,
        description: commercial ? COMMERCIAL_DESCRIPTION[p.category] : o.description ?? p.description,
        // Inconnu n'est pas interdit : aucun badge sans source.
        dogs_welcome: !commercial && o.dogs_welcome === true,
        leash_required: commercial ? null : o.leash_required ?? null,
      };
    });
    const at = listed.findIndex((p) => p.category === "vet");
    return at < 0 ? [...listed, ...added] : [...listed.slice(0, at), ...added, ...listed.slice(at)];
  }, [rawPlaces, rawGuide, override, facts]);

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
  // Lot GVIL14 : une ville bâtie autour de sorties ne montre pas d'invitation vide, sa seule action peinte est celle du propriétaire.
  const coinHasShare = !!outings || (!guideCoin.isPending && (!coinShown(guideCoin.data) || keysOpen));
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
        .select("slug, title, excerpt, noindex")
        .eq("published", true)
        .or(`city.ilike.%${guide!.city}%,tags.cs.{${guide!.city.toLowerCase()}}`)
        .limit(facts ? 40 : 3);
      const rows = (data || []) as any[];
      // Lot GVIL13 : un article fusionné reste publié en base et ramènerait ici par redirection.
      // Même règle que CityPage, noindex compris. Gabarit des grandes villes seulement : les guides témoins ne bougent pas avant le 18/01/2027.
      if (!facts || rows.length === 0) return rows;
      const { data: redirected, error } = await supabase
        .from("redirects")
        .select("slug_from")
        .eq("scope", "article")
        .in("slug_from", rows.map((a) => a.slug));
      if (error) throw error;
      const moved = new Set((redirected || []).map((r) => r.slug_from));
      return rows.filter((a) => !a.noindex && !moved.has(a.slug)).slice(0, 3);
    },
    enabled: !!guide?.city,
  });

  // Lot GUIDE2 : le filtre par catégorie remplace le champ de recherche.
  const allCategories = useMemo(() => [...new Set(places.map((p) => p.category))], [places]);
  const filteredPlaces = useMemo(
    () => (activeCat && allCategories.includes(activeCat) ? places.filter((p) => p.category === activeCat) : places),
    [places, activeCat, allCategories],
  );

  const categories = [...new Set(filteredPlaces.map((p) => p.category))];
  // Lot GUIDE2b : la carte reste en place quand la catégorie choisie n'a aucune position
  // (elle montre alors toutes les adresses situées).
  const allWithCoords = places.filter((p) => p.latitude && p.longitude);
  const filteredWithCoords = filteredPlaces.filter((p) => p.latitude && p.longitude);
  const placesWithCoords = filteredWithCoords.length > 0 ? filteredWithCoords : allWithCoords;
  const catWithoutPins = !!activeCat && filteredWithCoords.length === 0 && allWithCoords.length > 0;
  // Vrai uniquement si la page contient encore des lieux commerciaux verifies.
  // Les 83 guides desormais sans veto/animalerie/cafe/restaurant passent sur un titre nature.
  const hasCommercialPlaces = places.some((p) =>
    ["vet", "pet_shop", "dog_friendly_cafe", "dog_friendly_restaurant"].includes(p.category)
  );

  // JSON-LD ItemList des lieux : balise l'ensemble de places, independamment du filtre de recherche.
  const placesSchema = useMemo(() => {
    // guide vaut undefined pendant le chargement : les lieux peuvent arriver
    // avant la fiche guide, dereférencer guide.city ici ferait tomber la page.
    if (!guide || (places.length === 0 && !outings)) return null;
    // Page (lot GL4) : date de vérification et lieu décrit, la liste des lieux en entité principale.
    const list = outings ? {
      "@type": "ItemList",
      name: override?.h1 ?? `Sorties avec son chien ${cityAt(guide.city)}`,
      numberOfItems: outings.outings.length,
      itemListElement: outings.outings.map((o, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: { "@type": "Place", name: o.title, description: `${o.facts}. ${o.rule ?? `${o.hint}.`}` },
      })),
    } : {
      "@type": "ItemList",
      name: `Lieux utiles pour garder un chien ${cityAt(guide.city)}`,
      numberOfItems: places.length,
      itemListElement: places.map((place, index) => {
        const item: Record<string, any> = {
          "@type": SCHEMA_TYPE_MAP[place.category] || "Place",
          name: place.name,
          description: cityInText(place.description, guide.city),
          address: {
            "@type": "PostalAddress",
            streetAddress: place.address,
            addressLocality: guide.city,
            addressRegion: guideDepartment || undefined,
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
      name: `Guide local ${cityOf(guidePlaceName(guide))}`,
      ...(facts || guide.places_sourced_at ? { dateModified: facts?.readAt ?? guide.places_sourced_at } : {}),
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
  }, [places, guide, facts, outings, override]);

  // Bloc « L'essentiel » : chaque entree n'existe que si ses donnees existent.
  // Cette liste unique alimente a la fois l'affichage et le JSON-LD FAQPage,
  // ce qui garantit que les deux ne peuvent pas diverger.
  const essentials = useMemo(() => {
    if (!guide) return [];
    const entries: { question: string; answer: string; source?: string }[] = [];
    const city = guide.city;

    for (const f of facts?.faq ?? []) entries.push({ question: f.q, answer: f.a });

    if (guide.leash_rule) {
      entries.push({
        question: cityInText(t("guide_detail.essentials.leash_q", { city }), city),
        answer: guide.leash_rule,
        source: guide.leash_rule_source || undefined,
      });
    }
    // Lot GVIL14 : les sorties, les lieux fermés et les vétérinaires sont déjà écrits dans la page.
    if (outings) return entries;

    const walkPlaces = places.filter((p) => ["dog_park", "general_park", "walk_trail"].includes(p.category));
    if (walkPlaces.length > 0) {
      const names = walkPlaces.slice(0, 6).map((p) => p.name);
      let list = names.join(", ");
      const rest = walkPlaces.length - names.length;
      if (rest > 0) list = `${list}, ${t("guide_detail.essentials.and_more", { count: rest })}`;
      entries.push({
        question: cityInText(t("guide_detail.questions.dog_park", { city }), city),
        answer: t("guide_detail.essentials.places_answer", { count: walkPlaces.length, names: list }),
      });
    }

    const vets = places.filter((p) => p.category === "vet").slice(0, 4);
    if (vets.length > 0 && !facts?.vetLine) {
      entries.push({
        question: cityInText(t("guide_detail.questions.vet", { city }), city),
        answer: vets.map((p) => `${p.name} (${p.address})`).join("; "),
      });
    }

    const cafes = places.filter((p) => ["dog_friendly_cafe", "dog_friendly_restaurant"].includes(p.category)).slice(0, 5);
    if (cafes.length > 0) {
      entries.push({
        question: cityInText(t("guide_detail.questions.dog_friendly_cafe", { city }), city),
        answer: cafes.map((p) => p.name).join(", "),
      });
    }

    // Faits citables (lot GL4) : vétérinaire le plus proche, balades à moins de
    // 15 km, date de vérification, depuis les seuls lieux sourcés.
    // Avec une liste officielle de vétérinaires, cette réponse suffit.
    const cited = facts?.vetLine ? places.filter((p) => p.category !== "vet") : places;
    for (const f of guideFacts(city, cited, guide.places_sourced_at)) entries.push(f);

    const shops = places.filter((p) => p.category === "pet_shop").slice(0, 4);
    if (shops.length > 0) {
      entries.push({
        question: cityInText(t("guide_detail.questions.pet_shop", { city }), city),
        answer: shops.map((p) => p.name).join(", "),
      });
    }

    return entries;
  }, [guide, places, t, facts, outings]);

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
    ? cityInText(t("guide_detail.meta_title", { city: cityLabel }), cityLabel)
    : cityInText(t("guide_detail.meta_title_nature", { city: cityLabel }), cityLabel);
  const h1Title = override ? override.h1 : hasCommercialPlaces
    ? cityInText(t("guide_detail.title", { city: cityLabel }), cityLabel)
    : cityInText(t("guide_detail.title_nature", { city: cityLabel }), cityLabel);
  const isWitness = GUIDE_WITNESSES.has(guide.slug);
  const metaDescription = override ? override.metaDescription : !isWitness ? guideMetaDescription(cityLabel, places, !!guide.leash_rule) : hasCommercialPlaces
    ? cityInText(t("guide_detail.meta_description", { city: cityLabel, ideal: guide.ideal_for }), cityLabel)
    : cityInText(t("guide_detail.meta_description_nature", { city: cityLabel, ideal: guide.ideal_for }), cityLabel);

  // Lot GUIDE2 : le titre garde son texte, la suite passe en sous-titre dans le même h1.
  const h1Cut = h1Title.indexOf(" : ");
  const h1Main = h1Cut > 0 ? h1Title.slice(0, h1Cut) : h1Title;
  const h1Rest = h1Cut > 0 ? guideSubtitle(h1Title.slice(h1Cut + 3)) : null;
  const fiche = guideFiche(override?.keyPoints, guide.leash_rule);
  const updatedLabel = guide.places_sourced_at
    ? new Date(guide.places_sourced_at).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" })
    : null;

  const factsLabel = facts ? calendarDate(facts.readAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }).replace(/^1 /, "1er ") : null;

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
        <PageBreadcrumb wide={!!outings} items={[
          { label: t("guide_detail.breadcrumb"), href: "/guides" },
          { label: guide.city },
        ]} />

        {outings ? (
          <>
            <OutingsHeader title={h1Main} lead={guide.intro} hero={outings.hero} />
            {outings.season && <OutingsSeason season={outings.season} today={parisTodayIso()} />}
            <OutingsList key={guide.slug} outings={outings.outings} />
          </>
        ) : (
        /* Lot GUIDE2 (12/12/2026, maquette « Guide de ville v4 ») : en-tête sans photo,
            réponse en tête, fiche des règles, puis les adresses. */
        <header className="max-w-5xl mx-auto px-4 pt-4 pb-2 md:pt-8" data-testid="guide-header">
          <div className="grid items-end gap-6 md:grid-cols-[1.35fr_1fr] md:gap-12">
            <div className="flex min-w-0 flex-col gap-4">
              <h1 className="font-heading text-[30px] font-bold leading-[1.08] text-foreground md:text-[44px]">
                {h1Main}
                {h1Rest && <span className="mt-2 block font-heading text-[18px] font-normal italic leading-snug text-[#8A5D3B] md:text-[22px]">{h1Rest}</span>}
              </h1>
              <p className="max-w-3xl text-base leading-relaxed text-foreground/80 md:text-[17px]">{guide.intro}</p>
              {fiche.length > 0 && (
                <dl className="m-0 border-b border-[#E6D9C4]" data-testid="guide-fiche">
                  {fiche.map((f) => (
                    <div key={f.label + f.text} className="grid gap-0.5 border-t border-[#E6D9C4] py-2.5 md:grid-cols-[170px_1fr] md:gap-5 md:py-3">
                      <dt className="pt-0.5 text-[12.5px] font-bold uppercase tracking-[0.1em] text-[#8A5D3B]">{f.label}</dt>
                      <dd className="m-0 text-[15.5px] leading-snug text-foreground md:text-base">{f.text}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <p className="text-[13px] text-muted-foreground">
                {facts ? <>Règles lues le {factsLabel} · </> : updatedLabel && <>Mis à jour le {updatedLabel} · </>}
                <span className="italic">{guide.ideal_for}</span>
              </p>
            </div>
            <img
              src="/cles/cartes/laisse_et_chemin.webp"
              alt=""
              width={400}
              height={400}
              className="mx-auto hidden w-full max-w-[340px] object-contain md:block"
            />
          </div>
        </header>
        )}
        {facts && !outings && <GuideParks key={guide.slug} city={guide.city} facts={facts} />}
        {/* Lot perf 17 (04/11/2026) : tout ce qui dépend des lieux (adresses, carte,
            catégories, questions) arrive d'un seul bloc. Avant leur arrivée, une
            réserve de hauteur tient la place (CLS mobile 0,10 à 0,33). */}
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
        {/* Les adresses : filtre par catégorie, carte, liste. */}
        {!outings && (
        <>
        <section className="max-w-5xl mx-auto px-4 pt-8 md:pt-12" aria-labelledby="guide-adresses" data-testid="guide-places">
          <h2 id="guide-adresses" className="font-heading text-[25px] font-semibold text-foreground md:text-[32px]">Les adresses</h2>
          {allCategories.length > 1 && (
            <div role="tablist" aria-label="Catégories" className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0 [&::-webkit-scrollbar]:hidden" data-testid="guide-cats">
              <button
                type="button"
                role="tab"
                aria-selected={!activeCat}
                onClick={() => setActiveCat(null)}
                className={`inline-flex min-h-11 flex-none items-center gap-1.5 rounded-full px-4 text-sm font-semibold ${!activeCat ? "bg-foreground text-background" : "border border-[#D6C5AC] bg-card text-foreground"}`}
              >
                Tout <span className="font-normal opacity-70">{places.length}</span>
              </button>
              {allCategories.map((cat) => {
                const config = CATEGORY_CONFIG[cat] || { key: cat, icon: MapPin, color: "gray" };
                const on = activeCat === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => setActiveCat(on ? null : cat)}
                    className={`inline-flex min-h-11 flex-none items-center gap-1.5 rounded-full px-4 text-sm font-semibold ${on ? "bg-foreground text-background" : "border border-[#D6C5AC] bg-card text-foreground"}`}
                  >
                    <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: config.color }} />
                    {t(`guide_detail.categories.${config.key}`, cat)}
                    <span className="font-normal opacity-70">{places.filter((p) => p.category === cat).length}</span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <div className="max-w-5xl mx-auto mt-4 grid gap-6 px-4 lg:grid-cols-[1.1fr_1fr] lg:items-start lg:gap-8">
          {/* Map (chargée à la demande, sans bloquer le LCP ni le SEO) */}
          {placesWithCoords.length > 0 && (
            <div className="lg:sticky lg:top-6">
              <Suspense fallback={<div className="h-[300px] sm:h-[400px] bg-muted animate-pulse rounded-xl" />}>
                <GuideMapLazy
                  places={placesWithCoords.map(p => ({ id: p.id, name: p.name, category: p.category, latitude: p.latitude!, longitude: p.longitude!, tips: p.tips }))}
                  categories={catWithoutPins ? allCategories : categories}
                  bare
                />
              </Suspense>
              {catWithoutPins && (
                <p className="mt-3 text-[13.5px] font-medium text-foreground" data-testid="guide-map-note">
                  Ces adresses se lisent dans la liste. La carte montre les autres lieux du guide.
                </p>
              )}
              <p className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground" data-testid="guide-places-rule">
                {t("guide_detail.places_count", { count: places.length })}, les plus proches du centre {cityOf(guide.city)}, issus d'OpenStreetMap
                {updatedLabel ? ` et vérifiés le ${updatedLabel}` : ""}. Une adresse manque ?{" "}
                <Link to="/contact" className="font-semibold text-primary underline underline-offset-4">Proposez-la</Link>
              </p>
            </div>
          )}

          {/* Places by category */}
          <div className="min-w-0">
            <div className={`relative space-y-6 ${showAllPlaces || activeCat ? "" : "max-lg:max-h-[640px] max-lg:overflow-hidden"}`} data-testid="guide-places-list">
              {categories.map((cat) => {
                const config = CATEGORY_CONFIG[cat] || { key: cat, icon: MapPin, color: "gray" };
                const Icon = config.icon;
                const catPlaces = filteredPlaces.filter((p) => p.category === cat);
                // Titre sous forme de question reelle (extractible par les moteurs), repli sur le libelle de categorie si la cle manque.
                const catLabel = cityInText(t(`guide_detail.questions.${config.key}`, {
                  city: guide.city,
                  defaultValue: t(`guide_detail.categories.${config.key}`, cat),
                }), guide.city);

                return (
                  <section key={cat}>
                    <h3 className="text-[12.5px] font-bold uppercase tracking-[0.1em] text-[#8A5D3B]">{catLabel}</h3>
                    <ul className="m-0 mt-1 list-none p-0">
                      {catPlaces.map((place) => (
                        <li key={place.id} className="flex gap-3 border-b border-[#EFE6D8] py-3">
                          <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#F3EADC]">
                            <Icon className="h-[18px] w-[18px]" style={{ color: config.color }} aria-hidden="true" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <h4 className="text-[15px] font-semibold leading-snug text-foreground">{place.name}</h4>
                            <p className="text-[13px] text-muted-foreground">{cityInText(place.address, guide.city)}</p>
                            <p className="mt-1 text-sm leading-snug text-foreground/80">{cityInText(place.description, guide.city)}</p>
                            {(place.dogs_welcome || place.leash_required !== null) && (
                              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                                {place.dogs_welcome && (
                                  <Badge variant="outline" className="text-xs">{t("guide_detail.dogs_welcome")}</Badge>
                                )}
                                {place.leash_required !== null && (
                                  <Badge variant="outline" className="text-xs">
                                    {place.leash_required ? t("guide_detail.leash") : t("guide_detail.leash_free")}
                                  </Badge>
                                )}
                              </div>
                            )}
                            {place.tips && (
                              <p className="mt-1.5 text-[13px] italic leading-snug text-muted-foreground">
                                {t("guide_detail.good_to_know", { tips: place.tips })}
                              </p>
                            )}
                            <PlaceLinks place={place} />
                          </div>
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
              {!showAllPlaces && !activeCat && (
                <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-background to-transparent lg:hidden" />
              )}
            </div>
            {!showAllPlaces && !activeCat && places.length > 5 && (
              <button
                type="button"
                onClick={() => setShowAllPlaces(true)}
                className="mx-auto mt-2 flex min-h-11 items-center text-sm font-semibold text-primary underline-offset-4 hover:underline lg:hidden"
                data-testid="guide-places-more"
              >
                Voir les {places.length} adresses
              </button>
            )}
          </div>
        </div>

        </>
        )}

        {/* Lots GFMT1 et GVIL7 : bloc propriétaire sur tous les guides, juste après les adresses. Témoins de mesure exceptés. */}
        {outings ? (
          <>
            <GuideOwnerBand slug={guide.slug} city={guide.city} lat={guide.latitude} lng={guide.longitude} data={outings} />
            <OutingsPractical data={outings} />
          </>
        ) : (
        <div className="mt-10">
          {!isWitness && <GuideOwnerBlock slug={guide.slug} city={guide.city} />}
        </div>
        )}
        {facts && !outings && <GuideSeason city={guide.city} facts={facts} today={parisTodayIso()} />}

        <div className={outings ? "mx-auto max-w-[1180px] px-5 pb-16" : "max-w-5xl mx-auto px-4 pb-16"}>
          {/* Lot CLE5b2a : les balades des membres autour de la ville, remontées par le lot GUIDE2. */}
          <GuideWalksBlock guideSlug={guide.slug} city={guide.city} hideInvite={coinHasShare} />

          {/* Lot CLE6 : la vie du coin (chiffres à 15 km, saison). */}
          {!guideCoin.isPending && (!outings || coinShown(guideCoin.data)) && (
            <div className="mt-14" data-testid="guide-coin">
              <CoinCarnet stats={guideCoin.data} guideSlug={guide.slug} city={guide.city} variant="guide" />
            </div>
          )}

          {/* Questions et réponses construites uniquement depuis les données en base.
              Chaque entrée disparaît si ses données manquent, le bloc entier aussi. */}
          {essentials.length > 0 && (
            <section className={outings ? "mt-14" : "mt-14 border-t border-border pt-10"} data-testid="guide-essentials">
              <h2 className={outings ? "mb-3 font-heading text-[30px] font-bold leading-[1.1] text-foreground" : "font-heading text-xl font-semibold text-foreground mb-2"}>
                {outings ? "On nous demande aussi" : cityInText(t("guide_detail.essentials.title", { city: guide.city }), guide.city)}
              </h2>
              <dl className="m-0">
                {essentials.map((entry) => (
                  <details key={entry.question} className="group border-b border-[#E6D9C4]">
                    <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-2">
                      <dt className={`${outings ? "text-[17px]" : "text-[15.5px]"} font-semibold text-foreground`}>{entry.question.replace(/ \?$/, "\u00a0?")}</dt>
                      <ArrowRight className="h-4 w-4 shrink-0 rotate-90 text-muted-foreground transition-transform group-open:-rotate-90" aria-hidden="true" />
                    </summary>
                    <dd className="m-0 pb-3 text-foreground/80">
                      {entry.answer}
                      {entry.source && (
                        <span className="block text-xs text-muted-foreground mt-1">
                          {t("guide_detail.essentials.source_prefix", { source: entry.source })}
                        </span>
                      )}
                    </dd>
                  </details>
                ))}
              </dl>
            </section>
          )}

          {/* Lot GVIL14 : sources repliées, puis les liens de la page en lignes de texte. */}
          {outings && override && (
            <>
              {outings.parksList && facts && <OutingsParks facts={facts} />}
              <details className="group border-b border-[#E6D9C4]" data-testid="guide-sources-folded">
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-2 text-[17px] font-semibold text-foreground">
                  D'où viennent ces règles&nbsp;?
                  <ArrowRight className="h-4 w-4 shrink-0 rotate-90 text-muted-foreground transition-transform group-open:-rotate-90" aria-hidden="true" />
                </summary>
                <p className="text-foreground/80">Des pages et textes ci-dessous{factsLabel && `, relus le ${factsLabel}`}. Sur place, le panneau fait foi.</p>
                <ul className="mb-4 mt-2 space-y-1 text-[15px]">
                  {override.sources.map((src) => (
                    <li key={src.url}><a href={src.url} target="_blank" rel="noopener noreferrer" className="break-words text-primary underline underline-offset-4">{src.label}</a></li>
                  ))}
                </ul>
              </details>
              <div className="mt-10 space-y-2 text-[16px] leading-[1.9] text-foreground" data-testid="guide-links">
                {nearbyGuides.length > 0 && (
                  <p>Guides à proximité : {nearbyGuides.slice(0, 4).map((ng, i) => <Fragment key={ng.id}>{i > 0 && ", "}<Link to={`/guides/${ng.slug}`} className="text-primary underline underline-offset-4">{ng.city}</Link></Fragment>)}.</p>
                )}
                {relatedArticles.length > 0 && (
                  <p>À lire aussi : {relatedArticles.map((a: any, i: number) => <Fragment key={a.slug}>{i > 0 && ", "}<Link to={`/actualites/${a.slug}`} className="text-primary underline underline-offset-4">{a.title}</Link></Fragment>)}.</p>
                )}
                {(hasCityPage || (guideDepartment && hasDepartmentPage)) && (
                  <p>Faire garder sa maison : {hasCityPage && <Link to={`/house-sitting/${guide.slug}`} className="text-primary underline underline-offset-4">{cityAt(guide.city)}</Link>}{hasCityPage && guideDepartment && hasDepartmentPage && ", "}{guideDepartment && hasDepartmentPage && <Link to={`/departement/${slugify(guideDepartment)}`} className="text-primary underline underline-offset-4">{departmentIn(guideDepartment)}</Link>}.</p>
                )}
              </div>
              <OutingsCredits data={outings} />
            </>
          )}

          {override && !outings && (
            <section className="mt-10" data-testid="guide-sources">
              <h2 className="font-heading text-xl font-semibold text-foreground mb-3">Règles et sources</h2>
              <p className="text-sm text-foreground/80">
                Les règles de promenade s'appuient sur les sources citées. Les vétérinaires et commerces sont des adresses indicatives : appelez pour confirmer l'accueil et les horaires. Vérifiez aussi la signalétique sur place.
              </p>
              <ul className="mt-2 space-y-1 text-sm">
                {override.sources.map((src) => (
                  <li key={src.url}>
                    <a href={src.url} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4 break-words">{src.label}</a>
                  </li>
                ))}
              </ul>
              {hasCityPage && (
                <p className="mt-4 text-sm">
                  <Link to={`/house-sitting/${guide.slug}`} className="text-primary underline underline-offset-4">
                    Organiser une garde de maison et d'animaux {cityAt(guide.city)}
                  </Link>
                </p>
              )}
              {guideDepartment && hasDepartmentPage && (
                <p className="mt-2 text-sm">
                  <Link to={`/departement/${slugify(guideDepartment)}`} className="text-primary underline underline-offset-4">
                    {t("guide_detail.see_department", { department: guideDepartment })}
                  </Link>
                </p>
              )}
            </section>
          )}

          {/* Nearby guides */}
          {nearbyGuides.length > 0 && !outings && (
            <div className="mt-14 border-t border-border pt-10">
              <h2 className="font-heading text-xl font-semibold text-foreground mb-4">
                {cityInText(t("guide_detail.nearby_title_city", { city: guide.city }), guide.city)}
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
          {relatedArticles.length > 0 && !outings && (
            <div className="mt-14 border-t border-border pt-10">
              <h2 className="font-heading text-xl font-semibold text-foreground mb-4">
                {cityInText(t("guide_detail.related_title", { city: guide.city }), guide.city)}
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

          {!outings && <HouseSittingGuideInsert className="mt-14" />}

          {/* CTA : masqué si la page ville n'existe pas (évite un lien vers un 404) */}
          {hasCityPage && !outings && (
            <div className="mt-14 text-center border-t border-border pt-10">
              <p className="text-muted-foreground mb-4">
                {cityInText(t("guide_detail.cta_question", { city: guide.city }), guide.city)}
              </p>
              <Link
                to={`/house-sitting/${guide.slug}`}
                className="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                {cityInText(t("guide_detail.see_sits", { city: guide.city }), guide.city)}
              </Link>
            </div>
          )}
          {/* Lot DEP7 : chaque guide mène à son département (les guides refondus ont déjà le lien dans leurs sources). */}
          {!override && guideDepartment && hasDepartmentPage && (
            <p className="mt-6 text-center" data-testid="guide-department-link">
              <Link to={`/departement/${slugify(guideDepartment)}`} className="inline-flex min-h-11 items-center text-primary underline underline-offset-4">
                Faire garder sa maison {departmentIn(guideDepartment)}
              </Link>
            </p>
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

/** Lot GVIL6 : un guide réuni à un autre renvoie vers lui, avant toute lecture en base. */
const GuideDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const merged = mergedGuide(slug);
  if (!merged) return <GuideDetailPage />;
  return (
    <LegacyProjetRedirect
      target={`/guides/${merged.slug}`}
      title={`Guide de ${merged.city}`}
      description={`Le guide de ${merged.city} a changé d'adresse.`}
    />
  );
};

export default GuideDetail;
