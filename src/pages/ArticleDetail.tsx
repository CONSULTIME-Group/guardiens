import { parisDate } from "@/lib/calendarDate";
import PublicLoadError from "@/components/seo/ErrorPage";
import { NearbyWalksBlock, useCityWalks, walksPending } from "@/components/walks/GuideWalksBlock";
import ArticleBreedFiches from "@/components/breeds/ArticleBreedFiches";
import FoundersLetterActions from "@/components/news/FoundersLetterActions";
import { FOUNDERS_LETTER_SLUG } from "@/data/foundersLetter";
import LegacyProjetRedirect from "@/components/seo/LegacyProjetRedirect";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "@/lib/router-compat";
import NotFound from "@/pages/NotFound";
import { useTranslation } from "@/i18n/react";
import { useAuth } from "@/contexts/AuthContext";
import { useScrollToHash } from "@/hooks/useScrollToHash";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, Calendar, MapPin, User, Compass, Building2 } from "lucide-react";
import PageMeta from "@/components/PageMeta";
import { logSeoSnapshot } from "@/lib/seoDebugLog";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { ownerGuideFreeLine } from "@/lib/articleFreeLine";
import ArticleRenderer, { isOwnerEndArticle, resolveImagePath, GUIDE_ARTICLE_SLUGS, OWNER_GUIDE_ARTICLE_SLUGS, CHOOSING_OWNER_ARTICLE_SLUG, CHRISTMAS_OWNER_ARTICLE_SLUG, WEEKEND_OWNER_ARTICLE_SLUG, WINTER_OWNER_ARTICLE_SLUG, PLANTS_OWNER_ARTICLE_SLUG, SECURITY_OWNER_ARTICLE_SLUG, RECIPROCAL_OWNER_ARTICLE_SLUG, DOG_OWNER_ARTICLE_SLUG, TRUST_OWNER_ARTICLE_SLUG, AGREEMENT_OWNER_ARTICLE_SLUG, PREPARATION_ONLY_OWNER_ARTICLE_SLUGS, WELCOME_OWNER_ARTICLE_SLUG, DEPARTURE_OWNER_ARTICLE_SLUG, AT_HOME_OWNER_ARTICLE_SLUG, WELFARE_OWNER_ARTICLE_SLUG, ENTRUST_HOME_OWNER_ARTICLE_SLUG, ABSENCE_SITUATIONS_OWNER_ARTICLE_SLUG, LYON_HOLIDAY_DOG_OWNER_ARTICLE_SLUG, LYON_CAT_OWNER_ARTICLE_SLUG, CROIX_ROUSSE_OWNER_ARTICLE_SLUG, PRESQUILE_CAT_OWNER_ARTICLE_SLUG, LYON_HUB_OWNER_ARTICLE_SLUG, WEST_LYON_OWNER_ARTICLE_SLUG, FRANCE_PRACTICAL_OWNER_ARTICLE_SLUG, SUMMER_OWNER_ARTICLE_SLUG, SAVOIE_ANIMALS_OWNER_ARTICLE_SLUG, HAUTE_SAVOIE_STAY_OWNER_ARTICLE_SLUG, AIX_HOME_OWNER_ARTICLE_SLUG, FARM_HOME_OWNER_ARTICLE_SLUG, GRENOBLE_STAY_OWNER_ARTICLE_SLUG, SAINT_ETIENNE_OWNER_ARTICLE_SLUG, VALENCE_OWNER_ARTICLE_SLUG, VENISSIEUX_OWNER_ARTICLE_SLUG, VILLEURBANNE_OWNER_ARTICLE_SLUG, VILLES_CHIEN_OWNER_ARTICLE_SLUG, ANNECY_WALKS_OWNER_ARTICLE_SLUG, GRENOBLE_WALKS_OWNER_ARTICLE_SLUG, BENGAL_OWNER_ARTICLE_SLUG, BERGER_ALLEMAND_OWNER_ARTICLE_SLUG, BERGER_AUSTRALIEN_OWNER_ARTICLE_SLUG, BORDER_COLLIE_OWNER_ARTICLE_SLUG, BOULEDOGUE_FRANCAIS_OWNER_ARTICLE_SLUG, CAVALIER_OWNER_ARTICLE_SLUG, GOLDEN_OWNER_ARTICLE_SLUG, LABRADOR_OWNER_ARTICLE_SLUG, MAINE_COON_OWNER_ARTICLE_SLUG, MALINOIS_OWNER_ARTICLE_SLUG, PERSAN_OWNER_ARTICLE_SLUG, SIAMOIS_OWNER_ARTICLE_SLUG, LEGAL_HOME_OWNER_ARTICLE_SLUG, LYON_WALKS_OWNER_ARTICLE_SLUG, REACTIVE_DOG_OWNER_ARTICLE_SLUG, HAUTE_SAVOIE_ANIMALS_OWNER_ARTICLE_SLUG, CLERMONT_ANIMALS_OWNER_ARTICLE_SLUG } from "@/components/articles/ArticleRenderer";
import ArticleDepartmentBlock from "@/components/articles/ArticleDepartmentBlock";
import { articleDepartmentMode } from "@/lib/articleDepartment";
import HouseSittingDiagnostic from "@/components/articles/HouseSittingDiagnostic";
import ArticleAuthorBio from "@/components/articles/ArticleAuthorBio";
import PageBreadcrumb from "@/components/seo/PageBreadcrumb";
import { parseFaqFromMarkdown, buildFaqSchema } from "@/lib/parseFaq";
import { parseHowToFromMarkdown, buildHowToSchema } from "@/lib/parseHowTo";
import { getOptimizedImageUrl } from "@/lib/imageOptim";
import ArticleCoverFallback from "@/components/news/ArticleCoverFallback";
import { resolveAuthors } from "@/data/authors";
import { trackEvent } from "@/lib/analytics";
import { useContentStats } from "@/hooks/useContentStats";
import { findCitySlug } from "@/lib/articleCityLookup";
import { withOrganizationGraph } from "@/lib/seo/organizationNode";

// Ces couvertures gardent leur sujet dans le cadre de lecture du guide.
const GUIDE_COVER_CLASSES: Record<string, string> = {
  "c-est-quoi-le-house-sitting": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
  [CLERMONT_ANIMALS_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",

  [REACTIVE_DOG_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
  [HAUTE_SAVOIE_ANIMALS_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",

  [LEGAL_HOME_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
  [LYON_WALKS_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",

  "preparer-maison-avant-vacances": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
  "proprietaire-preparer-garde-maison": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",

  "pet-sitting-grenoble-guide": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
  "petites-missions-entraide-guide": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",

  "pet-sitting-chambery-savoie": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
  "pet-sitting-clermont-ferrand-guide": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",

  "malinois-lyon-guide-race": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
  "pet-sitting-annecy-guide": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",

  "house-sitting-saint-etienne-guide": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
  "house-sitting-vs-pension-comparatif": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",

  "house-sitting-grenoble": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
  "house-sitting-lyon": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",

  "house-sitting-caluire-et-cuire": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
  "house-sitting-chambery": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",

  "house-sitting-annecy": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
  "house-sitting-aura-guide-complet": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",

  "guide-house-sitting-lyon": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
  "guide-lieu-meilleurs-parcs-chiens-lyon": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",

  "gardiennage-maison-vacances-aura": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
  "golden-retriever-lyon-guide-race": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",

  "garde-a-domicile-vs-pension": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
  "garde-chien-lyon-solutions": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",

  "devenir-pet-sitter-guide-debutant": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
  "erreurs-premiere-garde": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",

  "conseils-garder-chien": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
  "devenir-gardien-guide-complet": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",

  "bouledogue-francais-lyon-guide-race": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
  "conseil-gardien-creer-profil-attractif-lyon": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",

  "berger-australien-guide": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
  "border-collie-lyon-guide-race": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",

  "technologie-recreer-lien-pres-de-chez-soi": "w-full h-auto max-h-[520px] object-contain bg-muted/30",
  "se-sentir-utile-pres-de-chez-soi": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",

  [SIAMOIS_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",

  "petites-missions-entraide-guardiens": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
  "reseau-entraide-quartier-lyon-aura": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",

  "oser-demander-coup-de-main-pres-de-chez-soi": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",

  [PERSAN_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",

  [MAINE_COON_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
  [MALINOIS_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",

  "jardinage-entraide-quartier-lyon": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",

  [LABRADOR_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",

  "jardinage-entraide-locale-grenoble": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
  "jardinage-entraide-quartier-annecy": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",

  "idees-coups-de-main-entraide-pres-de-chez-soi": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
  [GOLDEN_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",

  "courses-aide-domicile-entraide-senior-lyon": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
  "demenagement-entraide-locale-france": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",

  "chantier-participatif-low-tech-participer-lancer-projet": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
  "chantier-participatif-projet-collectif-cadre-legal": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
  "bricolage-montage-meubles-entraide-grenoble-lyon": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
  [CAVALIER_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",

  [BORDER_COLLIE_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
  [BOULEDOGUE_FRANCAIS_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",

  [BERGER_ALLEMAND_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
  [BERGER_AUSTRALIEN_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",

  "apprendre-menuiserie-permaculture-ecoconstruction-gratuitement": "w-full h-[300px] sm:h-[420px] object-cover object-center",
  [BENGAL_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-cover object-bottom",

  "abandon-animaux-france-chiffres-causes": "w-full h-[360px] sm:h-[480px] object-cover object-center",
  "temoignage-premiere-garde-auvergne": "w-full h-[360px] sm:h-[560px] object-cover object-[center_60%]",
  "voyager-gratuitement-france-house-sitting": "w-full h-[300px] sm:h-[420px] object-cover object-center",
  "notre-histoire-pet-sitting-argentine-lyon": "w-full h-[360px] sm:h-[560px] object-contain bg-muted/30",
  "premiers-pas-sur-guardiens": "w-full h-[360px] sm:h-[560px] object-cover object-[center_45%]",
  "comment-fonctionne-guardiens-et-le-house-sitting-entre-particuliers": "w-full h-[360px] sm:h-[520px] object-cover object-bottom",
  "devenir-gardien-pro-animalier": "w-full h-[360px] sm:h-[520px] object-cover object-[center_55%]",
  "devenir-gardien-urgence-guardiens": "w-full h-[360px] sm:h-[560px] object-contain bg-muted/30",
  "comment-devenir-home-sitter-france-guide-debutant": "w-full h-[360px] sm:h-[560px] object-cover object-[center_65%]",
  "devenir-gardien-maison-etranger": "w-full h-[320px] sm:h-[480px] object-cover object-[center_65%]",
  "creer-profil-gardien-attractif": "w-full h-[360px] sm:h-[520px] object-cover object-[center_20%]",
  "reussir-premiere-garde-house-sitting": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
  [ANNECY_WALKS_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[560px] object-cover object-[center_70%]",
  [GRENOBLE_WALKS_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[560px] object-cover object-bottom",

  [VILLES_CHIEN_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-cover object-bottom",

  "arroser-plantes-vacances-lyon": "w-full h-[300px] sm:h-[420px] object-cover object-[center_35%]",
  "arroser-plantes-vacances-annecy": "w-full h-[360px] sm:h-[520px] object-cover object-[center_15%]",
  "arroser-plantes-vacances-grenoble": "w-full h-[360px] sm:h-[520px] object-cover object-[center_25%]",
  ["boom-pet-sitting-lyon-2026"]: "w-full h-[300px] sm:h-[360px] object-cover object-bottom",
  [VILLEURBANNE_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[560px] object-cover object-[center_60%]",

  [VALENCE_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover object-[center_75%]",
  [VENISSIEUX_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[560px] object-cover object-[center_65%]",

  [GRENOBLE_STAY_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-cover object-[center_80%]",
  [SAINT_ETIENNE_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[560px] object-cover object-[center_75%]",

  [AIX_HOME_OWNER_ARTICLE_SLUG]: "w-full h-[200px] sm:h-[260px] object-cover",
  [FARM_HOME_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover object-[center_65%]",

  ["gerer-animaux-difficiles-garde"]: "w-full h-[300px] sm:h-[360px] object-contain bg-muted/30",
  [SAVOIE_ANIMALS_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-cover object-[center_55%]",
  [HAUTE_SAVOIE_STAY_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover",

  [FRANCE_PRACTICAL_OWNER_ARTICLE_SLUG]: "w-full h-[200px] sm:h-[260px] object-cover",
  [SUMMER_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover object-[center_65%]",

  [LYON_HUB_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover object-[center_65%]",
  [WEST_LYON_OWNER_ARTICLE_SLUG]: "w-full h-[200px] sm:h-[260px] object-cover",

  [CROIX_ROUSSE_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover object-[center_65%]",
  [PRESQUILE_CAT_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover object-[center_65%]",

  [LYON_HOLIDAY_DOG_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover object-[center_65%]",
  [LYON_CAT_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover object-[center_65%]",

  [ENTRUST_HOME_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover object-[center_65%]",
  [ABSENCE_SITUATIONS_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[420px] object-cover object-[center_45%]",

  [AT_HOME_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover object-[center_65%]",
  [WELFARE_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover object-[center_65%]",

  [WELCOME_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover object-[center_65%]",
  [DEPARTURE_OWNER_ARTICLE_SLUG]: "w-full h-[200px] sm:h-[260px] object-cover object-[center_65%]",
  [TRUST_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover",
  [AGREEMENT_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover",
  [DOG_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-contain bg-muted/30",
  [RECIPROCAL_OWNER_ARTICLE_SLUG]: "w-full h-[200px] sm:h-[260px] object-cover object-[center_30%]",
  [PLANTS_OWNER_ARTICLE_SLUG]: "w-full h-[200px] sm:h-[260px] object-cover object-[center_30%]",
  [SECURITY_OWNER_ARTICLE_SLUG]: "w-full h-[200px] sm:h-[260px] object-cover object-[center_65%]",
  [WINTER_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover object-[center_65%]",
  [CHOOSING_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover",
  [CHRISTMAS_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover object-[center_45%]",
  [WEEKEND_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover object-[center_70%]",
};

interface ArticleFull {
 id: string;
 title: string;
 slug: string;
 excerpt: string;
 content: string;
 cover_image_url: string | null;
 canonical_url: string | null;
 category: string;
 tags: string[];
 city: string | null;
 region: string | null;
 author_name: string;
 published_at: string | null;
 updated_at: string;
 content_updated_at: string | null;
 created_at: string;
 related_city: string | null;
 meta_title: string | null;
 meta_description: string | null;
 hero_image_alt: string | null;
 internal_links: any;
 noindex: boolean | null;
}

/**
 * Lot ART4 (26/12/2026) : colonnes lues par la page publique, nommées une à
 * une. Un select("*") embarquait `admin_notes` (consignes internes, anciennes
 * versions) dans les données envoyées à chaque visiteur.
 */
export const PUBLIC_ARTICLE_COLUMNS =
  "id, title, slug, excerpt, content, cover_image_url, canonical_url, category, tags, city, region, author_name, published_at, updated_at, content_updated_at, created_at, related_city, meta_title, meta_description, hero_image_alt, internal_links, noindex";

/** Date du dernier changement de contenu (lot LM2), la même que celle du sitemap. */
export function articleModifiedAt(a: { content_updated_at?: string | null; updated_at: string }): string {
  return a.content_updated_at || a.updated_at;
}

/** Date de parution : celle de la publication, ou de la création si elle manque. */
export function articlePublishedAt(a: { published_at: string | null; created_at: string }): string {
  return a.published_at || a.created_at;
}

interface RelatedArticle {
 slug: string;
 title: string;
 excerpt: string;
 category: string;
}

const CATEGORY_LABELS: Record<string, string> = {
 conseil: "Conseil",
 guide_ville: "Guide ville",
 race: "Races & espèces",
 temoignage: "Témoignage",
 astuce: "Astuce",
 conseil_gardien: "Conseil gardien",
 conseil_proprio: "Conseil proprio",
 guide_race: "Guide race",
 guide_lieu: "Guide lieu",
 actualite: "Actualité",
 ville: "Ville",
 vie_locale: "Vie locale",
 guide_local: "Guide local",
 guide_pratique: "Guide pratique",
  saisonnier: "Saisonnier",
  guide_central: "Guide central",
  thematique: "Thématique",
};

/** Generate alt text from article data when hero_image_alt is empty */
function generateAltText(article: ArticleFull): string {
 const cat = article.category;
 const city = article.city || "";
 const title = article.title;
 
 if (cat === "guide_race" || cat === "race") {
 return `${title}, guide garde d'animaux Guardiens`;
 }
 if (cat === "ville" || cat === "guide_ville") {
 return `House-sitting à ${city || title}, gardiens de confiance`;
 }
 if (cat === "vie_locale") {
 return `${title}, entraide Guardiens`;
 }
 if (cat === "guide_lieu" || cat === "guide_local") {
 return city ? `${title} à ${city}, guide Guardiens` : `${title}, guide Guardiens`;
 }
 return `${title}, Guardiens`;
}


// Les redirections d'articles (301) sont désormais gérées en base via la table
// public.redirects (cf. migration). La résolution se fait au montage du
// composant via un SELECT direct, ce qui évite tout flash de 404 et garde une
// source de vérité unique partagée avec l'edge function `redirect-lookup` (qui
// sert le worker Cloudflare prerender pour émettre un vrai 301 aux crawlers).

/**
 * Tiny child component: re-runs after PageMeta has written the head so we can
 * record both the DB-level article context and the resulting <head>.
 */
function ArticleSeoLogger({ article }: { article: ArticleFull }) {
  useEffect(() => {
    logSeoSnapshot({
      path: `/actualites/${article.slug}`,
      source: "ArticleDetail",
      input: {
        title: article.meta_title || article.title,
        description: article.meta_description || article.excerpt,
        canonical: article.canonical_url ?? null,
        noindex: article.noindex === true,
        type: "article",
      },
      article: {
        id: article.id,
        slug: article.slug,
        canonical_url: article.canonical_url,
        noindex: article.noindex,
        meta_title: article.meta_title,
        meta_description: article.meta_description,
      },
    });
  }, [article]);
  return null;
}

const EMPTY_RELATED: RelatedArticle[] = [];

type ArticleMain = { article: ArticleFull | null; canonicalRedirect: string | null };
type ArticleExtras = { relatedArticles: RelatedArticle[]; cityGuideSlug: string | null; cityPageSlug: string | null };

/** Redirection eventuelle (table redirects, source de verite unique), puis l'article publie. */
async function loadArticleMain(slug: string): Promise<ArticleMain> {
  // Boucle de résolution courte (≤ 5 sauts) pour gérer les chaînes.
  let current = slug;
  const visited = new Set<string>([current]);
  for (let i = 0; i < 5; i++) {
    const { data: red, error: redirectError } = await supabase
      .from("redirects")
      .select("slug_to")
      .eq("scope", "article")
      .eq("slug_from", current)
      .maybeSingle();
    if (redirectError) throw redirectError;
    if (!red?.slug_to || visited.has(red.slug_to)) break;
    // Lot RACE3 : une cible en chemin absolu (ex. /races/dog-berger-allemand)
    // sort de /actualites, comme pour les pages villes et départements.
    if (red.slug_to.startsWith("/")) return { article: null, canonicalRedirect: red.slug_to };
    current = red.slug_to;
    visited.add(current);
  }
  if (current !== slug) return { article: null, canonicalRedirect: `/actualites/${current}` };
  const { data, error } = await supabase
    .from("articles")
    .select(PUBLIC_ARTICLE_COLUMNS)
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (error) throw error;
  return { article: (data as ArticleFull | null) ?? null, canonicalRedirect: null };
}

/** Maillage interne (hub & spoke) et rattachement a la ville de l'article. */
async function loadArticleExtras(art: ArticleFull): Promise<ArticleExtras> {
  const slug = art.slug;
  // 1) liens sortants déclarés dans internal_links pointant vers /actualites/*
  // 2) liens entrants (autres articles dont internal_links pointe vers le slug courant)
  // 3) fallback : même catégorie
  const outgoingSlugs = Array.isArray(art.internal_links)
    ? (art.internal_links as Array<{ url?: string }>)
        .map((l) => {
          const m = String(l?.url ?? "").match(/^\/actualites\/([^/?#]+)/);
          return m ? m[1] : null;
        })
        .filter((x): x is string => !!x && x !== slug)
    : [];

  const [outgoingRes, incomingRes, sameCatRes] = await Promise.all([
    outgoingSlugs.length > 0
      ? supabase
          .from("articles")
          .select("slug, title, excerpt, category")
          .eq("published", true)
          .not("noindex", "is", true)
          .in("slug", outgoingSlugs)
      : Promise.resolve({ data: [] as RelatedArticle[] }),
    supabase
      .from("articles")
      .select("slug, title, excerpt, category")
      .eq("published", true)
      .not("noindex", "is", true)
      .neq("slug", slug)
      // Lot ERRFIX du 09/11 : JSON en texte. Un tableau d'objets était écrit
      // « {[object Object]} » (tableau Postgres) et la base répondait 400 :
      // les articles qui citent celui-ci ne s'affichaient jamais.
      .contains("internal_links", JSON.stringify([{ url: `/actualites/${slug}` }]))
      .limit(30),
    supabase
      .from("articles")
      .select("slug, title, excerpt, category")
      .eq("published", true)
      .not("noindex", "is", true)
      .eq("category", art.category)
      .neq("slug", slug)
      .limit(30),
  ]);

  const seen = new Set<string>();
  const merged: RelatedArticle[] = [];
  for (const list of [outgoingRes.data, incomingRes.data, sameCatRes.data]) {
    for (const a of (list as RelatedArticle[] | null) ?? []) {
      if (!seen.has(a.slug)) {
        seen.add(a.slug);
        merged.push(a);
      }
    }
  }
  // Lot MAIL2 : un article fusionné reste publié en base, la table redirects
  // fait foi. Lecture en échec : les cartes restent affichées (301 au clic).
  let relatedArticles = merged;
  if (merged.length > 0) {
    const { data: redirected, error: redirectedError } = await supabase
      .from("redirects")
      .select("slug_from")
      .eq("scope", "article")
      .in("slug_from", merged.map((a) => a.slug));
    const moved = new Set(redirectedError ? [] : (redirected ?? []).map((r) => r.slug_from));
    relatedArticles = merged.filter((a) => !moved.has(a.slug));
  }
  relatedArticles = relatedArticles.slice(0, 4);

  // Cross-link: city guide
  let cityGuideSlug: string | null = null;
  let cityPageSlug: string | null = null;
  if (art.city) {
    try {
      // Ville exacte d'abord, puis recherche partielle bornée (findCitySlug) :
      // « Lyon » ne doit pas tomber sur « Monts du Lyonnais », ni en erreur.
      cityGuideSlug = (await findCitySlug(supabase, "city_guides", art.city)) ?? null;
      cityPageSlug = (await findCitySlug(supabase, "seo_city_pages", art.city)) ?? null;
    } catch {
      // Lecture de la ville en échec : l'article reste lisible, portée globale.
    }
  }
  return { relatedArticles, cityGuideSlug, cityPageSlug };
}

export default function ArticleDetail() {
 const { slug } = useParams<{ slug: string }>();
 const { t } = useTranslation();
 const { user, isAuthenticated } = useAuth();
 useScrollToHash();
  // Lot SSR-B : lectures par useQuery, pour que le serveur rende l'article complet (le rendu
  // serveur execute les lectures useQuery, pas les effets). Deux lectures, comme avant :
  // l'article s'affiche des qu'il est lu, le maillage et la ville suivent.
  const { data: main, isPending: mainPending, isError: loadFailed } = useQuery({
    queryKey: ["article-detail", slug],
    enabled: !!slug,
    queryFn: () => loadArticleMain(slug!),
  });
  const article = main?.article ?? null;
  const canonicalRedirect = main?.canonicalRedirect ?? null;
  const loading = !!slug && mainPending;
  const { data: extras, isPending: extrasPending } = useQuery({
    queryKey: ["article-detail-extras", slug],
    enabled: !!article,
    queryFn: () => loadArticleExtras(article!),
  });
  const relatedArticles = extras?.relatedArticles ?? EMPTY_RELATED;
  const cityGuideSlug = extras?.cityGuideSlug ?? null;
  const cityPageSlug = extras?.cityPageSlug ?? null;
  // Lot STAT1 : vrai quand la portée ville est connue (article sans ville, ou
  // lecture de seo_city_pages répondue, page trouvée ou non, ou en échec).
  // Tant qu'elle est fausse, PageMeta garde prerenderReady à false : sinon
  // Prerender figeait l'article avec les seules clés globales et retirait les
  // clés ville (« Aujourd'hui,  gardiens sont inscrits »).
  const cityLookupDone = !!article && (!article.city || !extrasPending);
  // Lot CLE5b2b : balades du guide de la ville, attendues avant Prerender.
  const articleWalks = useCityWalks(cityGuideSlug, 3);

  // Variables dynamiques de contenu (placeholders {{...}}). Le scope ville
  // n'est demandé que si l'article est rattaché à une page ville publiée.
  const { values: contentStats, isLoading: contentStatsLoading } = useContentStats({
    citySlug: cityPageSlug,
  });

 // CTA tracking, listen for clicks on data-article-cta links inside the rendered article
 useEffect(() => {
   if (!article) return;
   const handler = (e: Event) => {
     // Lot ART2 : un clic sur une carte de téléchargement est compté à part.
     const download = (e.target as HTMLElement | null)?.closest?.(
       "a[data-download-file]"
     ) as HTMLAnchorElement | null;
     if (download) {
       trackEvent("download_clicked", {
         source: `article:${article.slug}`,
         metadata: {
           article_slug: article.slug,
           file: download.getAttribute("data-download-file"),
         },
       });
       return;
     }
     const target = (e.target as HTMLElement | null)?.closest?.(
       "a[data-article-cta='true']"
     ) as HTMLAnchorElement | null;
     if (!target) return;
     const ctaPosition = target.getAttribute("data-cta-position") || undefined;
     const ctaRole = target.getAttribute("data-cta-role") || undefined;
     const articleSlug =
       target.getAttribute("data-article-slug") || article.slug;
     trackEvent("cta_click", {
       source: `article:${articleSlug}`,
       metadata: {
         article_slug: articleSlug,
         cta_position: ctaPosition,
         cta_role: ctaRole,
         href: target.getAttribute("href"),
       },
     });
   };
   document.addEventListener("click", handler, { capture: true });
   return () => document.removeEventListener("click", handler, { capture: true } as any);
 }, [article]);

  if (loadFailed) return <PublicLoadError />;
  if (canonicalRedirect) return <LegacyProjetRedirect target={canonicalRedirect} title="Article déplacé" description="Cet article est disponible à son adresse actuelle." />;
  if (loading) {
  // Le squelette occupe au moins une hauteur d'écran : sinon le pied de page
  // remonte dans la fenêtre puis redescend à l'arrivée du contenu, ce qui
  // provoquait la quasi-totalité du décalage cumulé mesuré sur les articles.
  return (
  <div className="max-w-3xl mx-auto px-4 py-8 space-y-6 min-h-[100svh]">
  <PageMeta title="Chargement de l’article" description="Chargement de l’article Guardiens." noindex noCanonical ready={false} />
  <Skeleton className="h-8 w-48" />
  <Skeleton className="h-64 w-full rounded-lg" />
  <Skeleton className="h-6 w-3/4" />
  <Skeleton className="h-4 w-full" />
  <Skeleton className="h-4 w-full" />
  <Skeleton className="h-4 w-2/3" />
  </div>
  );
  }

 // Slug d'article inconnu : vraie page 404 en noindex.
 if (!article) {
 return <NotFound />;
 }

 const altText = article.hero_image_alt || generateAltText(article);
 // Articles guides refondus : résumé avant l'image, une seule ligne auteur et
 // date, image contenue, un seul bloc de ressources en fin d'article.
 const isGuide = GUIDE_ARTICLE_SLUGS.has(article.slug);
 const departmentMode = articleDepartmentMode(article.slug, isOwnerEndArticle(article.slug));
 // La page ville est déjà proposée dans le bloc département d'un article local.
 const cityLinkSlug = departmentMode?.kind === "local" ? null : cityPageSlug;
 // Normalize internal_links: support both { text, url } and legacy { anchor, slug } formats
 const rawLinks = (article.internal_links as any[] | null) || [];
 const internalLinks = rawLinks.map((link: any) => ({
 text: link.text || link.anchor || "",
 url: link.url || (link.slug ? `/actualites/${link.slug}` : "#"),
 })).filter((l: any) => l.text);

 // Schema.org Article, CORRECTION 1
 const articleSchema: Record<string, unknown> = {
 "@context": "https://schema.org",
 "@type": "Article",
 "headline": article.meta_title || article.title,
 "description": article.meta_description || article.excerpt,
 "url": `https://guardiens.fr/actualites/${article.slug}`,
 "datePublished": articlePublishedAt(article),
 "dateModified": articleModifiedAt(article),
 ...(article.cover_image_url && { "image": article.cover_image_url }),
 "author": (() => {
   const matched = resolveAuthors(article.author_name);
   if (matched.length === 0) {
     return { "@type": "Organization", "name": "Guardiens", "url": "https://guardiens.fr" };
   }
   const persons = matched.map((a) => ({
     "@type": "Person",
     "name": a.firstName,
     "url": `https://guardiens.fr/auteurs/${a.slug}`,
   }));
   return persons.length === 1 ? persons[0] : persons;
 })(),
 "publisher": { "@id": "https://guardiens.fr/#organization" },
 "mainEntityOfPage": {
 "@type": "WebPage",
 "@id": `https://guardiens.fr/actualites/${article.slug}`
 },
 };

  // FAQ schema, parsed from :::faq blocks
  const faqItems = parseFaqFromMarkdown(article.content);
  const faqSchema = buildFaqSchema(faqItems);

  // HowTo schema, parsed from a "## … étapes …" section (e.g. pilier 01)
  const howToSteps = parseHowToFromMarkdown(article.content);
  const howToSchema = buildHowToSchema(howToSteps, {
    name: article.meta_title || article.title,
    description: article.meta_description || article.excerpt || undefined,
  });

  return (
    <>
    <PageMeta
    title={article.meta_title || article.title}
    description={article.meta_description || article.excerpt}
    path={`/actualites/${article.slug}`}
    image={article.cover_image_url || undefined}
    type="article"
    publishedAt={article.published_at || undefined}
    author={article.author_name}
    noindex={article.noindex === true}
    canonical={article.canonical_url || undefined}
    ready={cityLookupDone && !contentStatsLoading && !walksPending(cityGuideSlug, articleWalks)}
    extraMeta={isGuide && article.hero_image_alt ? [
      { attr: "property", key: "og:image:alt", content: article.hero_image_alt },
      { attr: "name", key: "twitter:image:alt", content: article.hero_image_alt },
    ] : undefined}
    />
    <ArticleSeoLogger article={article} />

    {/* Schema.org, Article + (optionnel) FAQPage + (optionnel) HowTo. */}
    {/* On émet 3 <script> séparés pour rester lisible côté Search Console. */}
    <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(withOrganizationGraph(articleSchema)) }} />
    {faqSchema && (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
    )}
    {howToSchema && (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />
    )}
    </>

 {/* Lot X3c : schéma d'offre retiré, Guardiens est gratuit. */}

 {/* LocalBusiness Schema for geo-targeted guide articles */}
 {article.category === "guide_lieu" && article.city && (
 <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
 "@context": "https://schema.org",
 "@type": "LocalBusiness",
 "name": `Guardiens, garde d'animaux et house-sitting ${article.city}`,
 "description": article.excerpt,
 "url": `https://guardiens.fr/actualites/${article.slug}`,
 "address": {
 "@type": "PostalAddress",
 "addressLocality": article.city,
...(article.region ? { "addressRegion": article.region } : {}),
 "addressCountry": "FR"
 },
 "priceRange": "Guardiens est gratuit",
 }) }} />
 )}

 <div>
  <PageBreadcrumb items={[
 { label: t("article.news", "Le journal"), href: "/actualites" },
 { label: article.title },
 ]} />

 <article className="max-w-3xl mx-auto px-4 py-8">





 <header className={isGuide ? "mb-6" : "mb-8"}>
 <div className="flex items-center gap-2 mb-3 flex-wrap">
 <Badge variant="secondary">
 {t(`article.categories.${article.category}`, CATEGORY_LABELS[article.category] || article.category)}
 </Badge>
 {article.city && (
 <span className="flex items-center gap-1 text-sm text-muted-foreground">
 <MapPin className="h-3.5 w-3.5" />
 {article.city}{article.region ? `, ${article.region}` : ""}
 </span>
 )}
 </div>

 <h1 className="text-3xl md:text-4xl font-heading font-bold text-foreground mb-3 leading-tight">
 {article.title}
 </h1>

 {isGuide ? (
 <>
 <p className="text-sm text-muted-foreground" data-testid="article-byline">
   Par {article.author_name}, mis à jour le {format(parisDate(articleModifiedAt(article)), "d MMMM yyyy", { locale: fr })}
 </p>
 {article.excerpt && (
 <p className="mt-5 rounded-xl border-l-4 border-primary bg-primary/5 px-5 py-4 text-base leading-relaxed text-foreground" data-testid="article-summary">
   {article.excerpt}
 </p>
 )}
 {OWNER_GUIDE_ARTICLE_SLUGS.has(article.slug) && !PREPARATION_ONLY_OWNER_ARTICLE_SLUGS.has(article.slug) && (
 <div className="mt-5 flex flex-col items-start gap-2">
   <Link
     to={isAuthenticated ? "/sits/create" : "/inscription?role=owner&redirect=%2Fsits%2Fcreate"}
     className="inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-6 py-3 text-center text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
     data-article-cta="true"
     data-cta-position="top"
     data-cta-role="owner"
     data-article-slug={article.slug}
   >
     Publier mon annonce de garde
   </Link>
   <p className="text-sm text-muted-foreground">{ownerGuideFreeLine(article.slug)}</p>
 </div>
 )}
 </>
 ) : (
 <>
 {/* CORRECTION 6, Date de mise à jour ou publication */}
 <div className="flex items-center gap-1.5 text-sm text-muted-foreground mb-4">
 <Calendar className="h-3.5 w-3.5" />
 {(() => {
   const dfLocale = fr;
   const isUpdated = new Date(articleModifiedAt(article)).getTime() - new Date(articlePublishedAt(article)).getTime() > 86400000;
   const d = isUpdated ? articleModifiedAt(article) : articlePublishedAt(article);
   const formatted = format(parisDate(d), "d MMMM yyyy", { locale: dfLocale });
   return <span>{t(isUpdated ? "article.updatedOn" : "article.publishedOn", { date: formatted, defaultValue: `${isUpdated ? "Mis à jour le" : "Publié le"} ${formatted}` })}</span>;
 })()}
 </div>

 <div className="flex items-center gap-4 text-sm text-muted-foreground">
 <span className="flex items-center gap-1">
 <User className="h-3.5 w-3.5" />
 {article.author_name}
 </span>
 {article.published_at && (
 <span className="flex items-center gap-1">
 <Calendar className="h-3.5 w-3.5" />
 {format(parisDate(article.published_at), "d MMMM yyyy", { locale: fr })}
 </span>
 )}
 </div>
 </>
 )}
 </header>

  {/* CORRECTION 2, Alt text systématique. Les couvertures PNG (illustrations
      à fond transparent / coups de pinceau) sont rendues sans cadre ni crop,
      pour donner l'impression que l'illustration est peinte directement sur la
      page. Les couvertures JPG/WebP (photos) gardent le rendu encadré. */}
  {article.cover_image_url ? (() => {
    const isTransparentArtwork = /\.png(\?|$)/i.test(article.cover_image_url);
    return isTransparentArtwork ? (
      <div className="mb-8 -mx-2 sm:-mx-4">
        <img
          src={resolveImagePath(article.cover_image_url)}
          alt={altText}
          className="block w-full h-auto"
          loading="eager"
          decoding="async"
          width={1600}
          height={896}
        />
      </div>
    ) : (
      <div className={isGuide ? "rounded-xl overflow-hidden mb-6" : "rounded-xl overflow-hidden mb-8"}>
        <img
          src={getOptimizedImageUrl(resolveImagePath(article.cover_image_url), 800, 75)}
          alt={altText}
          className={isGuide ? (GUIDE_COVER_CLASSES[article.slug] || (OWNER_GUIDE_ARTICLE_SLUGS.has(article.slug) ? "w-full h-[200px] sm:h-[260px] object-cover" : "w-full h-[200px] sm:h-[260px] object-contain bg-muted/30")) : "w-full h-auto max-h-96 object-cover"}
          loading="eager"
          decoding="async"
          width={800}
          height={427}
        />
      </div>
    );
  })() : article.slug === FOUNDERS_LETTER_SLUG ? null : (
    /* Article sans couverture (7/120) : repli typographique, jamais de trou.
       La lettre des fondateurs (lot LET1) s'ouvre directement sur son texte. */
    <ArticleCoverFallback title={article.title} className="aspect-[16/9] rounded-xl mb-8" />
  )}

 <ArticleRenderer content={article.content} userRole={isAuthenticated ? user?.role : undefined} slug={article.slug} placeholderValues={contentStats} withoutEndCta={!!departmentMode} />
 {departmentMode && <ArticleDepartmentBlock mode={departmentMode} articleSlug={article.slug} citySlug={cityPageSlug} isMember={isAuthenticated} />}
 {article.slug === FOUNDERS_LETTER_SLUG && <FoundersLetterActions />}

 {/* Bloc « À propos de l'auteur », affiché si l'auteur est identifié (Jérémie / Elisa) */}
 {article.slug === "c-est-quoi-le-house-sitting" && <HouseSittingDiagnostic />}

 <ArticleAuthorBio authorName={article.author_name} />

 {/* CORRECTION 3, À lire aussi (internal links) */}
 {internalLinks.length > 0 && (
 <div className="mt-10 p-5 rounded-xl bg-muted/50 border border-border">
 <h3 className="font-heading text-lg font-semibold text-foreground mb-3">{isGuide ? "Ressources utiles" : "À lire aussi"}</h3>
 <div className="grid gap-3 sm:grid-cols-2">
 {internalLinks.slice(0, 4).map((link, i) => (
 <Link
 key={i}
 to={link.url}
 className="group flex items-center gap-2 p-3 rounded-lg bg-background border border-border hover:border-primary/30 hover:shadow-sm transition-all"
 >
 <ArrowRight className="h-4 w-4 text-primary shrink-0" />
 <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors line-clamp-2">
 {link.text}
 </span>
 </Link>
 ))}
 </div>
 </div>
 )}

 {/* Lot RACE6 : fiches de race liées à l'article. */}
 <ArticleBreedFiches slug={article.slug} />

 {/* Cross-links to city pages */}
 {(cityGuideSlug || cityLinkSlug) && (
 <div className="mt-8 p-4 rounded-lg bg-muted/50 border border-border space-y-2">
 <p className="text-sm font-medium text-foreground">En savoir plus sur {article.city} :</p>
 <div className="flex flex-wrap gap-3">
 {cityLinkSlug && (
 <Link
 to={`/house-sitting/${cityLinkSlug}`}
 className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
 >
 <Building2 className="h-3.5 w-3.5" />
 Garde de maison et d'animaux à {article.city}
 </Link>
 )}
 {cityGuideSlug && (
 <Link
 to={`/guides/${cityGuideSlug}`}
 className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
 >
 <Compass className="h-3.5 w-3.5" />
 Guide local {article.city}
 </Link>
 )}
 </div>
 </div>
 )}

 {/* Lot CLE5b2b : balades des membres autour de la ville de l'article. */}
 {cityGuideSlug && article.city && (
 <NearbyWalksBlock guideSlug={cityGuideSlug} city={article.city} source="article" />
 )}

 {!isGuide && article.tags.length > 0 && (
 <div className="flex flex-wrap gap-2 mt-10 pt-6 border-t border-border">
 {article.tags.map((tag) => (
 <Badge key={tag} variant="outline" className="text-xs">
 #{tag}
 </Badge>
 ))}
 </div>
 )}

 {/* Related articles */}
 {!isGuide && relatedArticles.length > 0 && (
 <div className="mt-10 pt-8 border-t border-border">
            <h2 className="font-heading text-xl font-semibold text-foreground mb-4">
              Articles liés
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
 {relatedArticles.map((a) => (
 <Link key={a.slug} to={`/actualites/${a.slug}`} className="group">
 <Card className="h-full hover:shadow-md transition-shadow">
 <CardContent className="p-4">
 <Badge variant="secondary" className="mb-2 text-xs">
 {CATEGORY_LABELS[a.category] || a.category}
 </Badge>
 <h3 className="font-heading font-semibold text-sm text-foreground group-hover:text-primary transition-colors line-clamp-2 mb-1">
 {a.title}
 </h3>
 <p className="text-xs text-muted-foreground line-clamp-2">{a.excerpt}</p>
 <span className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary">
 Lire <ArrowRight className="h-3 w-3" />
 </span>
 </CardContent>
 </Card>
 </Link>
 ))}
 </div>
 </div>
 )}
 </article>
 </div>
 </>
 );
}
