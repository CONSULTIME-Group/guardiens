import PublicLoadError from "@/components/seo/ErrorPage";
import { useEffect, useMemo, useRef } from "react";
import { MarkdownBody } from "@/components/MarkdownBody";
import { useParams, Link, Navigate } from "@/lib/router-compat";
import NotFound from "@/pages/NotFound";
import { useQuery } from "@tanstack/react-query";
import { takeCityPrefetch } from "@/lib/cityPrefetch";
import { wikimediaThumb } from "@/lib/wikimediaThumb";
import { wikimediaCredit } from "@/lib/wikimediaCredit";
import CityPhotoCredit from "@/components/city/CityPhotoCredit";
import { supabase } from "@/integrations/supabase/client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
 Accordion,
 AccordionContent,
 AccordionItem,
 AccordionTrigger,
} from "@/components/ui/accordion";
import { Skeleton } from "@/components/ui/skeleton";
import {
 Users,
 ShieldCheck,
 Heart,
 ArrowRight,
 Compass,
 Building2,
 Siren,
} from "lucide-react";

import { CITIES } from "@/data/cities";
import { useCityStats } from "@/hooks/useCityStats";
import { getCityContent, REVISED_CITY_SLUGS } from "@/data/cityContent";
import { DB_CITY_REVISIONS } from "@/data/dbCityRevisions";
import { cityLocalLead, isCityV2Active, localPoints, pilotFaq, pilotIntro, resolveCityV2, trimCityEditorial } from "@/data/cityPilotV2";
import { getCityLocalFacts } from "@/data/cityLocalFacts";
import CityPilotV2Body from "@/components/city/CityPilotV2Body";
import { GUIDE_OVERRIDES } from "@/data/guideOverrides";
import CityPageMeta from "@/components/seo/CityPageMeta";
import PageMeta from "@/components/PageMeta";
import CitySchemaOrg from "@/components/seo/CitySchemaOrg";
import LocalExpertise from "@/components/seo/LocalExpertise";
import LocalNetworkGrid from "@/components/seo/LocalNetworkGrid";
import NearbyCityLinks from "@/components/seo/NearbyCityLinks";
import CityArticleBody from "@/components/city/CityArticleBody";
import HouseSittingGuideInsert from "@/components/city/HouseSittingGuideInsert";
import { NearbyWalksBlock, useCityWalks, walksPending } from "@/components/walks/GuideWalksBlock";
import CoinCarnet from "@/components/keys/CoinCarnet";
import { coinPending, useCoinStats } from "@/hooks/useKeysCoin";
import StickyCTA from "@/components/seo/StickyCTA";
import PageBreadcrumb from "@/components/seo/PageBreadcrumb";
import { departmentIn } from "@/lib/departmentGrammar";
import DepartmentAssociations from "@/components/associations/DepartmentAssociations";
import CityHero, { CITY_HERO_IMAGES } from "@/components/city/CityHero";
import CitySittersGrid from "@/components/city/CitySittersGrid";
import { useAlmaCulturalFact } from "@/hooks/useAlmaCulturalFact";
import { buildNearbyMention } from "@/lib/cityProximity";
import { trackEvent } from "@/lib/analytics";
import { useContentStats } from "@/hooks/useContentStats";
import { interpolatePlaceholders } from "@/lib/contentPlaceholders";
import { slugify } from "@/lib/normalize";
import { pickCityArticles } from "@/data/cityLinks";
import { useDepartmentPageExists } from "@/hooks/useDepartmentPageExists";

/** Corps éditorial (base ou contenu statique) sous « {ville}, pour votre gardien » : titres un niveau plus bas (lot VIL8). */
const CityV2Editorial = ({ markdown }: { markdown: string }) => (
  <article className="prose prose-lg prose-neutral max-w-none prose-headings:font-heading prose-headings:text-foreground prose-h3:text-xl prose-h3:md:text-2xl prose-h3:mt-8 prose-h3:mb-3 prose-h4:text-lg prose-p:text-foreground/80 prose-li:text-foreground/80 prose-a:text-primary">
    <MarkdownBody>{markdown.replace(/^(#{2,3}) /gm, "#$1 ")}</MarkdownBody>
  </article>
);

const CityPage = () => {
 const { slug } = useParams<{ slug: string }>();
 useAlmaCulturalFact({ surface: "city_page", context: { city: slug } });

 // Try static city data first
 const cityData = CITIES.find((c) => c.slug === slug);

 // Lien département : slug normalisé via slugify (accents retirés), rendu
 // uniquement si la page département publiée existe (sinon 404 crawlable).
 const departmentSlug = cityData?.department ? slugify(cityData.department) : null;
 const departmentPageExists = useDepartmentPageExists(departmentSlug);

 // Fallback: fetch from seo_city_pages if not in static data
 const { data: dbPage, isLoading: dbLoading, isError: dbFailed } = useQuery({
 queryKey: ["city-page", slug],
 queryFn: async () => {
 // Lot perf 14 : ligne lue dès le HTML, reprise une fois.
 const pre = await takeCityPrefetch(slug);
 if (pre) return pre.row as any;
 const { data, error } = await supabase
.from("seo_city_pages" as any)
.select("*")
.eq("slug", slug)
.eq("published", true)
.maybeSingle();
 if (error) throw error;
 return data as any;
 },
 enabled: !!slug && !cityData,
 });

  // Redirections de consolidation (scope city) : un slug absent de
  // seo_city_pages peut avoir ete regroupe vers une autre page ville.
  // Meme logique de chaine que la redirection article (5 sauts max).
  const { data: cityRedirect, isError: redirectFailed } = useQuery({
    queryKey: ["city-redirect", slug],
    enabled: !!slug && !cityData && !dbLoading && !dbFailed && !dbPage,
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      let current = slug!;
      const visited = new Set<string>([current]);
      for (let i = 0; i < 5; i++) {
        const { data, error } = await supabase
          .from("redirects")
          .select("slug_to")
          .eq("scope", "city")
          .eq("slug_from", current)
          .maybeSingle();
        if (error) throw error;
        if (!data?.slug_to || visited.has(data.slug_to)) break;
        current = data.slug_to;
        visited.add(current);
        // Chemin complet (ville retirée regroupée vers sa page département) :
        // cible terminale, jamais un maillon de chaîne.
        if (current.startsWith("/")) break;
      }
      return current !== slug ? current : null;
    },
  });

  // Variables dynamiques de contenu (placeholders {{...}}), scope ville.
  const { values: contentStats, isLoading: contentStatsLoading } = useContentStats({
    citySlug: slug ?? null,
  });

  // Contenu éditorial de la ville statique, placeholders substitués.
  const cityContent = useMemo(() => {
    if (!cityData) return null;
    const raw = getCityContent(cityData.slug);
    if (!raw) return null;
    return {
      ...raw,
      subtitle: interpolatePlaceholders(raw.subtitle, contentStats ?? {}),
      articleSections: raw.articleSections.map((s) => ({
        ...s,
        content: interpolatePlaceholders(s.content, contentStats ?? {}),
      })),
    };
  }, [cityData, contentStats]);

  // Corps éditorial de la page alimentée par la base, placeholders substitués.
  const dbInterpolated = useMemo(() => {
    if (!dbPage) return { content: null as string | null, intro: null as string | null };
    return {
      content: dbPage.content
        ? interpolatePlaceholders(dbPage.content, contentStats ?? {})
        : null,
      intro: dbPage.intro_text
        ? interpolatePlaceholders(dbPage.intro_text, contentStats ?? {})
        : null,
    };
  }, [dbPage, contentStats]);

 const { data: cityGuide, isPending: cityGuidePending } = useQuery({
 queryKey: ["city-guide-link", slug],
 queryFn: async () => {
 const { data } = await supabase
.from("city_guides" as any)
.select("slug, city")
.eq("slug", slug)
.eq("published", true)
.maybeSingle();
 return data as any;
 },
 enabled: !!slug,
 });
 // Lot CLE5b2b : balades du coin (même lecture que NearbyWalksBlock).
 const nearbyWalks = useCityWalks(cityGuide?.slug, 3);
 // Lot CLE6 : le coin de la commune (même lecture que le bloc).
 const cityCoin = useCoinStats(cityGuide?.slug);

  // Prerender : ne figer la page pour les robots qu'une fois les variables de
  // contenu résolues, sinon le chiffre manquerait dans le contenu indexé.
  useEffect(() => {
  if (contentStatsLoading) return;
  // Lot CLE5b2b : lien du guide et balades du coin dans la copie Prerender.
  if ((!!slug && cityGuidePending) || walksPending(cityGuide?.slug, nearbyWalks) || coinPending(cityGuide?.slug, cityCoin)) return;
  if (cityData || (!dbLoading && dbPage)) {
    window.prerenderReady = true;
    return;
  }
  // Slug inconnu : attendre la resolution de la redirection eventuelle,
  // figee par le PageMeta 301. Sans redirection, vraie 404 a figer.
  if (!dbLoading && dbPage === null && cityRedirect === null) {
    window.prerenderReady = true;
  }
  }, [cityData, dbLoading, dbPage, contentStatsLoading, cityRedirect, slug, cityGuidePending, cityGuide?.slug, nearbyWalks, cityCoin]);

 const stats = useCityStats(
 cityData?.departmentCode || "",
 cityData?.name || dbPage?.city || ""
 );

 // Cross-linking queries (kept for DB-based pages)
 const { data: departmentPage } = useQuery({
 queryKey: ["city-department-link", dbPage?.department],
 queryFn: async () => {
 const { data } = await supabase
.from("seo_department_pages" as any)
.select("slug, department")
.eq("department", dbPage!.department)
.eq("published", true)
.maybeSingle();
 return data as any;
 },
 enabled: !!dbPage?.department && !cityData,
 });


  const { data: relatedArticles = [] } = useQuery({
    queryKey: ["city-articles", cityData?.name || dbPage?.city],
    queryFn: async () => {
      const cityName = cityData?.name || dbPage?.city;
      // Lot MAI1 : articles indexables seulement (un article en noindex ou
      // fusionné ne reçoit aucun lien), ville exacte ou étiquette de la ville.
      const { data } = await supabase
        .from("articles")
        .select("slug, title, excerpt, category, published_at")
        .eq("published", true)
        .not("noindex", "is", true)
        .or(
          `city.ilike.${cityName},tags.cs.{${cityName!.toLowerCase()}},tags.cs.{${slugify(cityName!)}}`
        )
        .limit(40);
      const rows = (data || []) as any[];
      if (rows.length === 0) return [];
      // Un article fusionné reste publié en base : la table redirects fait foi.
      const { data: redirected, error: redirectError } = await supabase
        .from("redirects")
        .select("slug_from")
        .eq("scope", "article")
        .in("slug_from", rows.map((a) => a.slug));
      if (redirectError) throw redirectError;
      const moved = new Set((redirected || []).map((r) => r.slug_from));
      return pickCityArticles(rows.filter((a) => !moved.has(a.slug)));
    },
    enabled: !!(cityData?.name || dbPage?.city),
  });

  // Code département de la page DB, résolu via la table departements
  // (nom -> code). Sert au filtre postal de CitySittersGrid, règle identique
  // à la fonction SQL recalc_seo_city_page_counts (23/08/2026).
  const { data: dbDepartmentCode = null } = useQuery<string | null>({
    queryKey: ["city-db-department-code", dbPage?.department],
    enabled: !cityData && !!dbPage?.department,
    staleTime: 60 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("departements")
        .select("code")
        .eq("nom", dbPage!.department)
        .maybeSingle();
      if (error) return null;
      return (data?.code as string) ?? null;
    },
  });

  // Compteurs de la ligne SEO pour les pages statiques (la version DB les
  // lit déjà dans dbPage). Sert à la mention de proximité et au tracking.
  const { data: seoCounts } = useQuery<{
    sitter_count: number | null;
    nearby_sitter_count: number | null;
  } | null>({
    queryKey: ["city-seo-counts", slug],
    enabled: !!cityData && !!slug,
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const { data } = await supabase
        .from("seo_city_pages" as any)
        .select("sitter_count, nearby_sitter_count")
        .eq("slug", slug)
        .eq("published", true)
        .maybeSingle();
      return (data as any) ?? null;
    },
  });

  // Instrumentation : mesure si les pages complétées par la proximité
  // convertissent mieux. residents = habitants de la commune, proximite =
  // gardiens qui interviennent sans y habiter. Tir unique par slug.
  const cityTrackedRef = useRef<string | null>(null);
  useEffect(() => {
    if (!slug || cityTrackedRef.current === slug) return;
    if (cityData) {
      if (seoCounts === undefined) return; // requête encore en cours
      cityTrackedRef.current = slug;
      void trackEvent("city_page_viewed", {
        source: `/house-sitting/${slug}`,
        metadata: {
          slug,
          residents: seoCounts?.sitter_count ?? 0,
          proximite: seoCounts?.nearby_sitter_count ?? 0,
        },
      });
      return;
    }
    if (dbLoading || !dbPage) return;
    cityTrackedRef.current = slug;
    void trackEvent("city_page_viewed", {
      source: `/house-sitting/${slug}`,
      metadata: {
        slug,
        residents: dbPage.sitter_count ?? 0,
        proximite: dbPage.nearby_sitter_count ?? 0,
      },
    });
  }, [slug, cityData, seoCounts, dbLoading, dbPage]);

 // ── STATIC CITY DATA PATH ──
 // Lot VIL2 : les villes statiques passent au gabarit v2 (même rendu que les
 // pages en base). Contenus statiques repris, sections redondantes retirées.
 if (cityData && isCityV2Active(cityData.slug)) {
  const v2 = resolveCityV2(cityData.slug, cityData.name, null);
  const v2Faq = pilotFaq(cityData.name, v2);
  const localFacts = getCityLocalFacts(cityData.slug);
  const markdown = (cityContent?.articleSections ?? []).map((sec) => `## ${sec.title.trim()}\n\n${sec.content.trim()}`).join("\n\n");
  const editorial = trimCityEditorial(markdown, { hideWalks: !!localFacts });
  const heroSrc = CITY_HERO_IMAGES[cityData.slug];
  return (
   <>
    <CityPageMeta city={cityData} ready={!contentStatsLoading} />
    <CitySchemaOrg city={cityData} faqItems={v2Faq} />
    <CityPilotV2Body
     page={{
      slug: cityData.slug,
      city: cityData.name,
      department: cityData.department,
      h1_title: cityData.h1,
      sitter_count: seoCounts?.sitter_count ?? 0,
      nearby_sitter_count: seoCounts?.nearby_sitter_count ?? 0,
      latitude: cityData.coordinates.lat,
      longitude: cityData.coordinates.lng,
     }}
     intro={pilotIntro(cityData.name, v2)}
     guide={localFacts ? null : v2.guide}
     faq={v2Faq}
     cover={heroSrc ? { src: heroSrc, alt: cityContent?.heroAlt || cityData.heroImageAlt || `Vue de ${cityData.name}` } : null}
     localFacts={localFacts}
     localLead={cityLocalLead(cityData.slug, null, cityData.department, !!localFacts)}
     localPoints={localPoints(markdown)}
     editorial={editorial ? <CityV2Editorial markdown={editorial} /> : null}
     departmentCode={cityData.departmentCode}
     departmentPage={departmentPageExists && departmentSlug ? { slug: departmentSlug, department: cityData.department } : null}
     cityGuide={cityGuide ?? null}
     articles={relatedArticles}
 localBlocks={cityGuide ? (
 <>
 {cityCoin.data && <div data-testid="city-coin"><CoinCarnet stats={cityCoin.data} guideSlug={cityGuide.slug} city={cityGuide.city} variant="city" /></div>}
 <NearbyWalksBlock guideSlug={cityGuide.slug} city={cityGuide.city} source="city_page" />
 </>
 ) : null}
    />
   </>
  );
 }
 if (cityData) {
 const content = cityContent;
 const staticNearbyMention = buildNearbyMention(
   cityData.name,
   seoCounts?.sitter_count ?? 0,
   seoCounts?.nearby_sitter_count ?? 0
 );

 // Villes refondues (lot SEO 01/10/2026) : FAQ visible et JSON-LD lus dans
 // la même source (cityContent.faq), rendu sans promesse d'urgence active.
 const revised = REVISED_CITY_SLUGS.has(cityData.slug);
 const faqItems = revised && content?.faq?.length
 ? content.faq
 : cityData.slug === "lyon"
 ? [
 { q: "Comment rencontrer un gardien avant de confier ma maison ?", a: "Après avoir accepté une candidature, vous organisez une rencontre directement via la messagerie Guardiens. La plupart des propriétaires à Lyon choisissent un café de quartier ou une visite du logement. Cette étape est facultative." },
 { q: "Que se passe-t-il en cas d'urgence ou d'imprévu ?", a: "Le gardien suit le guide de la maison. En cas de problème vétérinaire, le gardien contacte la clinique indiquée dans le guide de la maison. En cas de problème technique, il suit les consignes laissées par le propriétaire." },
 { q: "Comment fonctionne la vérification d'identité à Lyon ?", a: "La vérification d'identité est ouverte à tous les membres. Vous envoyez une pièce d'identité, elle est analysée automatiquement, et les dossiers qui ne passent pas ce premier contrôle sont revus par l'équipe. Les profils validés affichent l'écusson « Identité vérifiée ». Les avis croisés après chaque garde et les badges de fiabilité complètent le dispositif de confiance." },
 { q: "Puis-je publier une annonce pour un chien ET un chat ?", a: "Absolument. Votre annonce peut inclure tous vos animaux. Les gardiens qui postulent voient la composition exacte de votre foyer et décident en connaissance de cause." },
 { q: "Combien de temps à l'avance faut-il publier mon annonce ?", a: "Pour les vacances d'été à Lyon, nous recommandons un mois à l'avance. Pour un week-end, une à deux semaines suffisent. Plus l'annonce est publiée tôt, plus vous recevez de candidatures de qualité." },
 { q: "Que faire si mon gardien annule au dernier moment ?", a: "Votre annonce est republiée si la garde n'a pas encore commencé, et de nouveaux gardiens peuvent postuler. Le système de fiabilité pénalise les annulations répétées." },
 { q: "Comment se passe la remise des clés à Lyon ?", a: "Le jour du départ, ou lors d'une rencontre préalable si vous en organisez une, vous remettez les clés en main propre à votre gardien. Certains propriétaires lyonnais laissent un double dans une boîte à clés sécurisée." },
 { q: "Guardiens fonctionne-t-il pour les gardes de plusieurs semaines ?", a: "Oui. La plateforme est conçue pour les gardes de toute durée, du week-end prolongé aux absences de plusieurs semaines. Les gardiens indiquent leurs disponibilités sur leur profil." },
 ]
 : [
 { q: `Comment trouver un gardien de maison à ${cityData.name} ?`, a: `Sur Guardiens, vous publiez une annonce et les gardiens disponibles à ${cityData.name} et ses environs postulent directement. La vérification d'identité est ouverte à tous les membres : la pièce envoyée est analysée automatiquement, les dossiers qui ne passent pas sont revus par l'équipe, et les profils validés affichent l'écusson « Identité vérifiée ». Regardez cet écusson sur les profils avant de choisir.` },
 { q: `Combien coûte Guardiens à ${cityData.name} ?`, a: "Guardiens est gratuit, pour les propriétaires comme pour les gardiens, et aucune commission n'est prélevée sur les gardes." },
 { q: `Que se passe-t-il en cas d'urgence pendant la garde à ${cityData.name} ?`, a: `Le gardien suit les consignes du guide de la maison : vétérinaire habituel, clinique d'urgence, contacts et personne relais. Le réseau de gardiens d'urgence ouvrira dès que la ville comptera assez de gardiens expérimentés.` },
 { q: `Comment se passe une garde à domicile à ${cityData.name} ?`, a: `Le gardien reste à la maison et s'occupe de vos animaux dans leur environnement habituel. L'échange se fait en temps et en services, et Guardiens est gratuit.` },
 { q: `Comment devenir gardien à ${cityData.name} ?`, a: `Inscrivez-vous, complétez votre profil et faites vérifier votre identité. Vous pourrez ensuite postuler aux gardes disponibles ${departmentIn(cityData.department)}. L'inscription est gratuite.` },
 ];

 return (
 <>
  <CityPageMeta city={cityData} ready={!contentStatsLoading} />
  <CitySchemaOrg city={cityData} faqItems={faqItems} />

 {(() => {
 const cityKey = cityData.slug;
 const hasHeroImage = !!CITY_HERO_IMAGES[cityKey];

 if (hasHeroImage) {
 return (
 <CityHero
 city={cityData.name}
 h1Title={cityData.h1}
 subtitle={
 content?.subtitle ||
 (stats.guardiansCount > 0
  ? `${stats.guardiansCount} gardien${stats.guardiansCount > 1 ? "s" : ""} inscrit${stats.guardiansCount > 1 ? "s" : ""} ${departmentIn(cityData.department)} · Guardiens est gratuit`
  : `Gardiens inscrits ${departmentIn(cityData.department)} · Guardiens est gratuit`)
 }
  heroAlt={cityData.heroImageAlt || `House-sitting à ${cityData.name}`}
  department={cityData.department}
  departmentSlug={departmentPageExists ? departmentSlug ?? undefined : undefined}
  trustLabels={revised ? ["Rencontre possible avant la garde", "Avis croisés", "Garde non rémunérée", "Identité vérifiable"] : undefined}
  />
 );
 }

 return (
 <>
          <PageBreadcrumb items={[
            { label: "Nos villes", href: "/house-sitting" },
 { label: cityData.name },
 ]} />
 </>
 );
 })()}

 <div className="min-h-screen bg-background relative">
 {/* Text hero, only when no image hero */}
 {!CITY_HERO_IMAGES[cityData.slug] && (
 <section className="max-w-5xl mx-auto px-4 py-16">
 <h1 className="font-heading text-3xl md:text-5xl font-bold text-foreground mb-6">
 {cityData.h1}
 </h1>
 {content && (
 <p className="text-lg text-foreground/80 max-w-3xl leading-relaxed mb-4 font-body">
 {content.subtitle}
 </p>
 )}
 <p className="text-lg text-muted-foreground max-w-3xl leading-relaxed mb-6">
 {stats.guardiansCount > 0
  ? `${stats.guardiansCount} gardien${stats.guardiansCount > 1 ? "s" : ""} inscrit${stats.guardiansCount > 1 ? "s" : ""} ${departmentIn(cityData.department)}`
   : `Gardiens inscrits ${departmentIn(cityData.department)}`}
  {revised ? "" : " · Guardiens est gratuit"}
  </p>
  {staticNearbyMention && (
  <p className="text-muted-foreground max-w-3xl leading-relaxed mb-6 -mt-3">
  {staticNearbyMention}
  </p>
  )}

 <div className="flex flex-wrap gap-3 mb-8">
 <Badge variant="secondary" className="text-sm px-4 py-2 gap-2">
 <ShieldCheck className="h-4 w-4" />
 Vérification d'identité
 </Badge>
 {!revised && (
 <Badge variant="outline" className="text-sm px-4 py-2 gap-2">
 <Heart className="h-4 w-4" />
 Guardiens est gratuit
 </Badge>
 )}
 </div>

 <div className="flex flex-col sm:flex-row gap-3">
 {/* Lot RCH2 (14/11/2026) : /search est en noindex et montre des gardes ;
 les gardiens se cherchent sur /recherche-gardiens, les gardes sur /annonces. */}
 <Link to={`/recherche-gardiens?ville=${encodeURIComponent(cityData.name)}`}>
 <Button size="lg" className="gap-2">
 Voir les gardiens à {cityData.name}
 <ArrowRight className="h-4 w-4" />
 </Button>
 </Link>
 <Link to={`/annonces?ville=${encodeURIComponent(cityData.name)}`}>
 <Button size="lg" variant="outline" className="gap-2">
 Voir les gardes autour de {cityData.name}
 </Button>
 </Link>
 {revised ? (
 <Link to="/inscription?role=owner">
 <Button size="lg" variant="outline" className="gap-2">
 Publier mon annonce de garde
 </Button>
 </Link>
 ) : (
 <Link to="/gardien-urgence">
 <Button size="lg" variant="outline" className="gap-2">
 <Siren className="h-4 w-4" />
 Gardien d'urgence
 </Button>
 </Link>
 )}
 </div>
 </section>
 )}

 {/* Cross-links */}
 {cityGuide && (
 <section className="max-w-5xl mx-auto px-4 py-6">
 <Link to={`/guides/${cityGuide.slug}`}>
 <Card className="hover:shadow-md transition-shadow">
 <CardContent className="p-4 flex items-center gap-3">
 <Compass className="h-5 w-5 text-primary" />
 <div>
 <p className="font-semibold text-sm text-foreground">
 {GUIDE_OVERRIDES[cityGuide.slug] ? `Sortir avec un chien à ${cityGuide.city}` : `Guide du gardien à ${cityGuide.city}`}
 </p>
 <p className="text-xs text-muted-foreground">
 {GUIDE_OVERRIDES[cityGuide.slug] ? "Règles de laisse sourcées et adresses utiles" : "Parcs, balades, vétos, cafés dog-friendly…"}
 </p>
 </div>
 <ArrowRight className="h-4 w-4 text-muted-foreground ml-auto" />
 </CardContent>
 </Card>
 </Link>
 </section>
 )}

 {/* Lot CLE6 : le coin de la commune, après le lien vers le guide. */}
 {cityGuide && cityCoin.data && (
 <div className="max-w-5xl mx-auto px-4 py-6" data-testid="city-coin">
 <CoinCarnet stats={cityCoin.data} guideSlug={cityGuide.slug} city={cityGuide.city} variant="city" />
 </div>
 )}

 {/* Lot CLE5b2b : balades des membres autour de la commune. */}
 {cityGuide && (
 <div className="max-w-5xl mx-auto px-4">
 <NearbyWalksBlock guideSlug={cityGuide.slug} city={cityGuide.city} source="city_page" />
 </div>
 )}

 {/* Rich editorial content from cityContent */}
 {content && content.articleSections.length > 0 && (
 <section className="max-w-5xl mx-auto px-4 py-6 md:py-12 border-t border-border">
 <CityArticleBody sections={content.articleSections} />
 </section>
 )}

 <section className="max-w-5xl mx-auto px-4 py-6">
 <HouseSittingGuideInsert />
 </section>

 {/* Reassurance */}
 {revised ? (
 <section className="max-w-5xl mx-auto px-4 py-6 md:py-12 border-t border-border">
 <h2 className="font-heading text-2xl font-bold text-foreground mb-6">
 Ce que Guardiens apporte, et ce qui se convient entre vous
 </h2>
 <div className="grid md:grid-cols-3 gap-6 text-sm text-muted-foreground">
 <div className="space-y-2">
 <h3 className="font-semibold text-foreground">Choisir en connaissance de cause</h3>
 <p>Profils, avis croisés après les gardes et vérification d'identité ouverte à tous. Un écusson renseigne sur l'identité : échangez avec la personne, et rencontrez-la si vous le souhaitez, avant de confier vos clés.</p>
 </div>
 <div className="space-y-2">
 <h3 className="font-semibold text-foreground">Une garde en échange du logement</h3>
 <p>Le gardien est hébergé chez vous en échange de la garde. Les frais éventuels se conviennent entre vous. Guardiens est gratuit, nos engagements sont sur la page <Link to="/tarifs" className="text-primary underline underline-offset-4">Nos engagements</Link>.</p>
 </div>
 <div className="space-y-2">
 <h3 className="font-semibold text-foreground">Un accord écrit et un plan B</h3>
 <p>Tâches, présence, contacts, vétérinaire et personne relais se notent dans l'accord. La disponibilité se convient avec chaque gardien, et le réseau de gardiens d'urgence ouvrira dès que la ville comptera assez de gardiens expérimentés.</p>
 </div>
 </div>
 </section>
 ) : (
 <>
 <section className="max-w-5xl mx-auto px-4 py-6 md:py-12 border-t border-border">
 <h2 className="font-heading text-2xl font-bold text-foreground mb-6">
 Pourquoi choisir Guardiens à {cityData.name} ?
 </h2>
 <div className="grid md:grid-cols-3 gap-6">
 <div className="space-y-3">
 <ShieldCheck className="h-6 w-6 text-primary" />
 <h3 className="font-semibold text-foreground">Vérification d'identité</h3>
 <p className="text-sm text-muted-foreground">
 Vérification d'identité ouverte à tous (analyse automatique, revue par l'équipe si besoin), avis croisés détaillés, écussons de fiabilité. Regardez l'écusson « Identité vérifiée » avant de confier vos clés.
 </p>
 </div>
 <div className="space-y-3">
 <Heart className="h-6 w-6 text-primary" />
 <h3 className="font-semibold text-foreground">Guardiens est gratuit</h3>
 <p className="text-sm text-muted-foreground">
 Aucune commission n'est prélevée sur les gardes. Le gardien vit chez vous et s'occupe de vos animaux dans leur environnement.
 </p>
 </div>
 <div className="space-y-3">
 <Siren className="h-6 w-6 text-primary" />
 <h3 className="font-semibold text-foreground">Un réseau qui se construit</h3>
 <p className="text-sm text-muted-foreground">
 Le réseau de <Link to="/gardien-urgence" className="text-primary hover:underline">gardiens d'urgence</Link> ouvrira à {cityData.name} dès que la ville comptera assez de gardiens expérimentés.
 </p>
 </div>
 </div>
 </section>
 </>
 )}

 {/* Expertise */}
 {!revised && <LocalExpertise city={cityData} />}

 {/* Spots */}

 {/* Nearby towns from cityContent */}
 {content && content.nearbyTowns.length > 0 && (
 <section className="max-w-5xl mx-auto px-4 py-6 md:py-12 border-t border-border">
 <h2 className="font-heading text-2xl font-bold text-foreground mb-4">
 Aussi disponible autour de {cityData.name}
 </h2>
 <p className="text-sm text-muted-foreground mb-4">
 {revised
 ? `Vous pouvez publier une annonce dans ces communes autour de ${cityData.name}, la disponibilité des gardiens varie selon le secteur.`
 : `Les gardiens Guardiens couvrent ${cityData.name} et ses communes alentour.`}
 </p>
 <div className="flex flex-wrap gap-2">
 {content.nearbyTowns.map((town) => {
   // Si la ville voisine existe en CityPage, on la transforme en lien interne pour le maillage SEO.
   const townSlug = town
     .toLowerCase()
     .normalize("NFD")
     .replace(/[\u0300-\u036f]/g, "")
     .replace(/[^a-z0-9]+/g, "-")
     .replace(/^-|-$/g, "");
   const linked = CITIES.find((c) => c.slug === townSlug);
   if (linked) {
     return (
       <Link
         key={town}
         to={`/house-sitting/${linked.slug}`}
         className="inline-flex"
         aria-label={`Voir la page house-sitting à ${linked.name}`}
       >
         <Badge variant="outline" className="text-sm px-3 py-1 hover:bg-primary/5 hover:border-primary/40 transition-colors cursor-pointer">
           {town}
         </Badge>
       </Link>
     );
   }
   return (
     <Badge key={town} variant="outline" className="text-sm px-3 py-1">
       {town}
     </Badge>
   );
 })}
 </div>
 </section>
 )}

        {/* Gardiens du coin */}
        <CitySittersGrid
          city={cityData.name}
          citySlug={cityData.slug}
          aggregateCities={null}
          departmentCode={cityData.departmentCode}
          cityLat={cityData.coordinates.lat}
          cityLng={cityData.coordinates.lng}
        />

 {/* Network */}
 <LocalNetworkGrid current={cityData} allCities={CITIES} />

 <NearbyCityLinks department={cityData.department} currentSlug={cityData.slug} />

 <DepartmentAssociations departementName={cityData.department} />

 {/* FAQ */}
 <section className="max-w-5xl mx-auto px-4 py-6 md:py-12 border-t border-border">
 <h2 className="font-heading text-2xl font-bold text-foreground mb-6">
 Questions fréquentes sur le house-sitting à {cityData.name}
 </h2>
 <Accordion type="single" collapsible className="w-full">
 {faqItems.map((faq, i) => (
 <AccordionItem key={i} value={`faq-${i}`}>
 <AccordionTrigger className="text-left">
 {faq.q}
 </AccordionTrigger>
 <AccordionContent>{faq.a}</AccordionContent>
 </AccordionItem>
 ))}
 </Accordion>
 </section>

 {/* Related articles */}
 {relatedArticles.length > 0 && (
 <section className="max-w-5xl mx-auto px-4 py-6 md:py-12 border-t border-border">
 <h2 className="font-heading text-2xl font-bold text-foreground mb-6">
 Articles sur {cityData.name}
 </h2>
 <div className="grid gap-2 md:gap-4 md:grid-cols-3">
 {relatedArticles.map((a: any) => (
 <Link
 key={a.slug}
 to={`/actualites/${a.slug}`}
 className="group"
 >
 <Card className="h-full hover:shadow-md transition-shadow">
 <CardContent className="p-5">
 <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2 mb-2">
 {a.title}
 </h3>
 <p className="text-sm text-muted-foreground line-clamp-2">
 {a.excerpt}
 </p>
 </CardContent>
 </Card>
 </Link>
 ))}
 </div>
 </section>
 )}

 {/* Internal links, maillage stratégique vers guide local + département parent */}
 <section className="max-w-5xl mx-auto px-4 py-8 border-t border-border">
 <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm">
 <Link to={`/guides/${cityData.slug}`} className="text-primary hover:underline">
 {GUIDE_OVERRIDES[cityData.slug] ? `Sortir avec un chien à ${cityData.name} →` : `Guide local de ${cityData.name} →`}
 </Link>
  {departmentPageExists && departmentSlug && (
  <Link
  to={`/departement/${departmentSlug}`}
  className="text-primary hover:underline"
  >
  House-sitting {departmentIn(cityData.department)} →
  </Link>
  )}
 <Link to="/guides" className="text-primary hover:underline">Tous les guides locaux →</Link>
 <Link to="/tarifs" className="text-primary hover:underline">Voir nos engagements →</Link>
 {revised ? (
 <Link to="/actualites/preparer-maison-avant-garde" className="text-primary hover:underline">Préparer sa maison avant une garde →</Link>
 ) : (
 <Link to="/gardien-urgence" className="text-primary hover:underline">Gardiens d'urgence →</Link>
 )}
 <Link to="/faq" className="text-primary hover:underline">FAQ complète →</Link>
 <Link to="/a-propos" className="text-primary hover:underline">À propos de Guardiens →</Link>
 </div>
 </section>

 {/* Final CTA */}
 <section className="max-w-5xl mx-auto px-4 py-8 md:py-16 text-center border-t border-border">
 <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground mb-4">
 {revised ? `Organiser votre garde à ${cityData.name}` : "Prêt à partir l'esprit libre ?"}
 </h2>
 <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
 {revised ? "Décrivez votre logement, vos animaux et vos dates, puis échangez avec les gardiens qui postulent." : "Publiez votre annonce : une photo et vos dates suffisent. Guardiens est gratuit."}
 </p>
 <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
 <Link to="/inscription?role=owner">
 <Button size="lg" className="gap-2">
 Créer mon annonce
 <ArrowRight className="h-4 w-4" />
 </Button>
 </Link>
 <Link
 to="/inscription?role=sitter"
 className="text-sm text-primary hover:underline"
 >
 Je suis gardien, je m'inscris →
 </Link>
 </div>
 </section>

 {/* Sticky CTA */}
 <StickyCTA city={cityData} stats={stats} />
 </div>
 </>
 );
 }

 // ── DB FALLBACK PATH (existing seo_city_pages) ──
 if (dbFailed || redirectFailed) return <PublicLoadError />;

 if (dbLoading) {
 return (
 <div className="min-h-screen bg-background">
 <div className="max-w-5xl mx-auto px-4 py-16">
 <Skeleton className="h-10 w-3/4 mb-4" />
 <Skeleton className="h-24 w-full mb-8" />
 <div className="grid grid-cols-3 gap-4">
 <Skeleton className="h-32" />
 <Skeleton className="h-32" />
 <Skeleton className="h-32" />
 </div>
 </div>
 </div>
 );
 }

 // Slug de ville inconnu : redirection de consolidation si le slug est
 // connu de la table redirects (scope city), sinon vraie page 404 noindex.
 if (!dbPage) {
 // Resolution de la redirection en cours : meme squelette que le
 // chargement, jamais un flash de 404.
 if (cityRedirect === undefined) {
 return (
 <div className="min-h-screen bg-background">
 <div className="max-w-5xl mx-auto px-4 py-16">
 <Skeleton className="h-10 w-3/4 mb-4" />
 <Skeleton className="h-24 w-full mb-8" />
 <div className="grid grid-cols-3 gap-4">
 <Skeleton className="h-32" />
 <Skeleton className="h-32" />
 <Skeleton className="h-32" />
 </div>
 </div>
 </div>
 );
 }
 if (cityRedirect) {
 // Redirection client pour les personnes, 301 declare aux crawlers via
 // Prerender (meme modele que la route guide au singulier).
 const target = cityRedirect.startsWith("/") ? cityRedirect : `/house-sitting/${cityRedirect}`;
 const isPrerender =
   typeof navigator !== "undefined" && /Prerender/i.test(navigator.userAgent);
 return (
 <>
 <PageMeta
   title="Page ville déplacée"
   description="Cette page a été regroupée avec la page ville correspondante."
   path={target}
   canonical={`https://guardiens.fr${target}`}
   statusCode={301}
   prerenderHeader={`Location: https://guardiens.fr${target}`}
 />
 {!isPrerender && <Navigate to={target} replace />}
 </>
 );
 }
 return <NotFound />;
 }

  // Render DB-based page (simplified legacy)
   const dbNoindex = dbPage.noindex === true;
   // Mention de proximité sous le compteur. nearby_sitter_count ne sert
   // qu'à l'affichage et au tracking, jamais au noindex.
   const dbNearbyMention = buildNearbyMention(
     dbPage.city,
     dbPage.sitter_count ?? 0,
     dbPage.nearby_sitter_count ?? 0
   );
  const dbRevision = DB_CITY_REVISIONS[dbPage.slug];
  // Lot VIL2 : gabarit v2 pour toute page ville en base, témoins du pilote
  // VIL1 sur l'ancien gabarit jusqu'au 14/12/2026 (src/data/cityPilotV2.ts).
  const dbV2 = isCityV2Active(dbPage.slug)
    ? resolveCityV2(dbPage.slug, dbPage.city, dbInterpolated.intro)
    : null;
  const dbLocalFacts = getCityLocalFacts(dbPage.slug);
  // Un guide propre à la ville (Poitiers) remplace le corps en base ; des repères sourcés le précèdent.
  const dbEditorial = dbV2 && !(dbV2.guide && !dbLocalFacts) ? trimCityEditorial(dbInterpolated.content, { hideWalks: !!dbLocalFacts }) : null;
  const dbFaqItems = dbV2 ? pilotFaq(dbPage.city, dbV2, dbPage.department) : dbRevision ? dbRevision.faq : [
    {
      q: `Comment trouver un gardien de maison à ${dbPage.city} ?`,
      a: `Sur Guardiens, vous publiez une annonce et les gardiens disponibles à ${dbPage.city} et ses environs postulent directement. La vérification d'identité est ouverte à tous les membres : la pièce envoyée est analysée automatiquement, les dossiers qui ne passent pas sont revus par l'équipe, et les profils validés affichent l'écusson « Identité vérifiée ». Regardez cet écusson sur les profils avant de choisir.`,
    },
    {
      q: `Combien coûte Guardiens à ${dbPage.city} ?`,
      a: "Guardiens est gratuit, pour les propriétaires comme pour les gardiens, et aucune commission n'est prélevée sur les gardes.",
    },
    {
      q: `Que se passe-t-il en cas d'urgence pendant la garde à ${dbPage.city} ?`,
      a: `Le gardien suit les consignes du guide de la maison : vétérinaire habituel, clinique d'urgence, contacts et personne relais. Le réseau de gardiens d'urgence ouvrira dès que la ville comptera assez de gardiens expérimentés.`,
    },
    {
      q: `Comment se passe une garde à domicile à ${dbPage.city} ?`,
      a: `Le gardien reste à la maison et s'occupe de vos animaux dans leur environnement habituel. L'échange se fait en temps et en services, et Guardiens est gratuit.`,
    },
    {
      q: `Comment devenir gardien à ${dbPage.city} ?`,
      a: `Inscrivez-vous, complétez votre profil et faites vérifier votre identité. Vous pourrez ensuite postuler aux gardes disponibles ${departmentIn(dbPage.department)}. L'inscription est gratuite.`,
    },
  ];

  const dbSchemaGraph = !dbNoindex
    ? [
        {
          "@type": "Service",
          name: `House-sitting à ${dbPage.city}`,
          description: dbPage.meta_description,
          serviceType: ["House Sitting", "Pet Sitting"],
          provider: {
            "@type": "Organization",
            name: "Guardiens",
            url: "https://guardiens.fr",
          },
          areaServed: {
            "@type": "City",
            name: dbPage.city,
            containedInPlace: { "@type": "Country", name: "France" },
          },
          offers: {
            "@type": "Offer",
            price: "0",
            priceCurrency: "EUR",
            description: "Guardiens est gratuit.",
          },
        },
        {
          "@type": "FAQPage",
          mainEntity: dbFaqItems.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        },
      ]
    : null;

  return (
    <>
      <CityPageMeta
        noindex={dbNoindex}
        metaTitle={dbPage.meta_title}
        ready={!contentStatsLoading}
        city={{
          slug: dbPage.slug,
          name: dbPage.city,
          department: dbPage.department,
          departmentCode: "",
          coordinates: { lat: 0, lng: 0 },
          zoneProfile: "urbain",
          keywordPrimary: "",
          keywordSecondary: [],
          h1: dbPage.h1_title,
          metaDescription: dbPage.meta_description,
          riskProfile: [],
          expertiseTips: [],
          heroImageAlt: "",
        }}
      />

      {dbSchemaGraph && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": dbSchemaGraph }) }}
        />
      )}

      {dbV2 ? (
        <CityPilotV2Body
          page={dbPage}
          intro={pilotIntro(dbPage.city, dbV2, dbPage.department)}
          guide={dbLocalFacts ? null : dbV2.guide}
          localFacts={dbLocalFacts}
          localLead={cityLocalLead(dbPage.slug, dbInterpolated.intro, dbPage.department, !!dbLocalFacts || !!dbV2.guide)}
          localPoints={localPoints(dbInterpolated.content)}
          faq={dbFaqItems}
          cover={
            dbPage.cover_image_url
              ? {
                  src: wikimediaThumb(dbPage.cover_image_url),
                  alt: dbPage.hero_image_alt || `Vue de ${dbPage.city}`,
                  original: dbPage.cover_image_url,
                }
              : null
          }
          editorial={dbEditorial ? <CityV2Editorial markdown={dbEditorial} /> : null}
          departmentCode={dbDepartmentCode ?? null}
          departmentPage={departmentPage ?? null}
          cityGuide={cityGuide ?? null}
          articles={relatedArticles}
 localBlocks={cityGuide ? (
 <>
 {cityCoin.data && <div data-testid="city-coin"><CoinCarnet stats={cityCoin.data} guideSlug={cityGuide.slug} city={cityGuide.city} variant="city" /></div>}
 <NearbyWalksBlock guideSlug={cityGuide.slug} city={cityGuide.city} source="city_page" />
 </>
 ) : null}
        />
      ) : (
      <div className="min-h-screen bg-background">
        <PageBreadcrumb items={[
          { label: "Nos villes", href: "/house-sitting" },
          { label: dbPage.city },
        ]} />

        {/* Hero */}
        <section className="max-w-5xl mx-auto px-4 py-12">
          {dbPage.cover_image_url && (
            <img
              src={wikimediaThumb(dbPage.cover_image_url)}
              alt={dbPage.hero_image_alt || `Vue de ${dbPage.city}`}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              onError={(e) => {
                // Lot perf 14 : vignette refusée (original plus petit que 960 px), l'original prend le relais une fois.
                const img = e.currentTarget as HTMLImageElement;
                if (img.dataset.fallback !== "1" && img.src !== dbPage.cover_image_url) {
                  img.dataset.fallback = "1";
                  img.src = dbPage.cover_image_url;
                  return;
                }
                img.style.display = "none";
              }}
              className="w-full h-56 md:h-80 object-cover rounded-2xl shadow-sm"
            />
          )}
          {dbPage.cover_image_url && (
            wikimediaCredit(dbPage.cover_image_url)
              ? <CityPhotoCredit url={dbPage.cover_image_url} className="mb-6" />
              : <div className="mb-8" aria-hidden="true" />
          )}
          <h1 className="font-heading text-3xl md:text-5xl font-bold text-foreground mb-6">
            {dbPage.h1_title}
          </h1>
          <p className="text-lg text-muted-foreground max-w-3xl leading-relaxed mb-8">
            {dbInterpolated.intro}
          </p>
          <div className="flex flex-wrap gap-4 mb-8">
            {(dbPage.sitter_count ?? 0) > 0 && (
              <Badge variant="secondary" className="text-base px-4 py-2 gap-2">
                <Users className="h-4 w-4" />
                {dbPage.sitter_count} gardien
                {dbPage.sitter_count > 1 ? "s" : ""} inscrit
                {dbPage.sitter_count > 1 ? "s" : ""}
              </Badge>
            )}
            <Badge variant="outline" className="text-base px-4 py-2 gap-2">
              <Heart className="h-4 w-4" />
              Inscription avec une adresse email
            </Badge>
          </div>
          {dbNearbyMention && (
            <p className="text-muted-foreground mb-8 -mt-4">{dbNearbyMention}</p>
          )}
 <div className="flex flex-col sm:flex-row gap-3">
 <Link to="/inscription">
 <Button size="lg" className="gap-2">
 Je cherche un gardien à {dbPage.city}
 <ArrowRight className="h-4 w-4" />
 </Button>
 </Link>
 <Link to="/inscription">
 <Button size="lg" variant="outline" className="gap-2">
 Je veux garder à {dbPage.city}
 <ArrowRight className="h-4 w-4" />
 </Button>
 </Link>
 </div>
       </section>

       {/* Rich editorial body from AI */}
        {dbInterpolated.content && (
          <section className="max-w-3xl mx-auto px-4 py-10">
            <article className="prose prose-lg prose-neutral max-w-none prose-headings:font-heading prose-headings:text-foreground prose-h2:text-3xl prose-h2:mt-12 prose-h2:mb-5 prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-3 prose-h3:text-foreground prose-p:text-foreground/80 prose-p:leading-relaxed prose-li:text-foreground/80 prose-strong:text-foreground prose-a:text-primary prose-a:no-underline hover:prose-a:underline">
              <MarkdownBody>{dbInterpolated.content}</MarkdownBody>
            </article>
          </section>
        )}

        <section className="max-w-5xl mx-auto px-4 py-6">
          <HouseSittingGuideInsert />
        </section>

        {/* Gardiens du coin */}
        <CitySittersGrid
          city={dbPage.city}
          citySlug={dbPage.slug}
          aggregateCities={dbPage.aggregate_cities ?? null}
          departmentCode={dbDepartmentCode}
          cityLat={dbPage.latitude ?? null}
          cityLng={dbPage.longitude ?? null}
        />

        <NearbyCityLinks department={dbPage.department} currentSlug={dbPage.slug} />

 {/* Cross-links */}
 {(cityGuide || departmentPage) && (
 <section className="max-w-5xl mx-auto px-4 py-6">
 <div className="flex flex-wrap gap-4">
 {cityGuide && (
 <Link to={`/guides/${cityGuide.slug}`}>
 <Card className="hover:shadow-md transition-shadow">
 <CardContent className="p-4 flex items-center gap-3">
 <Compass className="h-5 w-5 text-primary" />
 <div>
 <p className="font-semibold text-sm text-foreground">
 {dbRevision && GUIDE_OVERRIDES[cityGuide.slug] ? `Sortir avec un chien à ${cityGuide.city}` : `Guide du gardien à ${cityGuide.city}`}
 </p>
 <p className="text-xs text-muted-foreground">
 {dbRevision && GUIDE_OVERRIDES[cityGuide.slug] ? "Règles de laisse sourcées et adresses utiles" : "Parcs, balades, vétos, cafés dog-friendly…"}
 </p>
 </div>
 <ArrowRight className="h-4 w-4 text-muted-foreground ml-auto" />
 </CardContent>
 </Card>
 </Link>
 )}
 {departmentPage && (
 <Link to={`/departement/${departmentPage.slug}`}>
 <Card className="hover:shadow-md transition-shadow">
 <CardContent className="p-4 flex items-center gap-3">
 <Building2 className="h-5 w-5 text-primary" />
 <div>
 <p className="font-semibold text-sm text-foreground">
 House-sitting {departmentIn(departmentPage.department)}
 </p>
 <p className="text-xs text-muted-foreground">
 Toutes les villes du département
 </p>
 </div>
 <ArrowRight className="h-4 w-4 text-muted-foreground ml-auto" />
 </CardContent>
 </Card>
 </Link>
 )}
 </div>
 </section>
 )}

        {/* Lot CLE6c : le coin et les balades aussi sur les pages villes de la base. */}
        {cityGuide && cityCoin.data && (
          <div className="max-w-5xl mx-auto px-4 py-6" data-testid="city-coin">
            <CoinCarnet stats={cityCoin.data} guideSlug={cityGuide.slug} city={cityGuide.city} variant="city" />
          </div>
        )}
        {cityGuide && (
          <div className="max-w-5xl mx-auto px-4">
            <NearbyWalksBlock guideSlug={cityGuide.slug} city={cityGuide.city} source="city_page" />
          </div>
        )}

        {/* FAQ (pages indexables ; pages refondues : toujours visible) */}
        {(!dbNoindex || dbRevision) && (
          <section className="max-w-5xl mx-auto px-4 py-6 md:py-12 border-t border-border">
            <h2 className="font-heading text-2xl font-bold text-foreground mb-6">
              Questions fréquentes sur le house-sitting à {dbPage.city}
            </h2>
            <Accordion type="single" collapsible className="w-full">
              {dbFaqItems.map((faq, i) => (
                <AccordionItem key={i} value={`db-faq-${i}`}>
                  <AccordionTrigger className="text-left">{faq.q}</AccordionTrigger>
                  <AccordionContent>{faq.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>
        )}

  {/* Final CTA */}
  <section className="max-w-5xl mx-auto px-4 py-16 text-center">
 <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground mb-4">
 Rejoignez la communauté Guardiens à {dbPage.city}
 </h2>
 <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
 {dbRevision
   ? "Décrivez votre logement, vos animaux et vos dates, puis échangez avec les gardiens qui postulent avant de choisir."
   : "Que vous soyez propriétaire ou gardien, rejoignez un réseau de confiance basé sur la proximité et le partage."}
 </p>
 <Link to="/inscription">
 <Button size="lg" className="gap-2">
 Créer mon compte
 <ArrowRight className="h-4 w-4" />
 </Button>
 </Link>
 <p className="text-xs text-muted-foreground mt-3">
 Inscription par email · Guardiens est gratuit
 </p>
 </section>
 </div>
      )}
 </>
 );
};

export default CityPage;
