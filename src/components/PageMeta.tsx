import { markHeadNodeOwned, retireHeadNode } from "@/lib/ssr/headDom";
import { useEffect } from "react";
import { useLocation } from "@/lib/router-compat";
import { buildAbsoluteUrl, normalizeCanonical, normalizePathname } from "@/lib/seo";
import { logSeoSnapshot } from "@/lib/seoDebugLog";
import { DEFAULT_OG_IMAGE, DEFAULT_OG_IMAGE_ALT } from "@/data/siteConstants";
import { getSsrStore, reportSsrPageMeta } from "@/lib/ssr/sink";


const DEFAULT_IMAGE = DEFAULT_OG_IMAGE;
const SITE_NAME = "Guardiens";

// Guardiens est monolingue français depuis le 17/08/2026 : plus aucune
// alternate hreflang n'est émise, nulle part, et l'ancienne règle « variante
// de langue non traduite = noindex » a été supprimée avec les props
// translatedLangs / hreflangLangs. Une visite `?lang=xx` rend la page
// française indexable : le repli est assuré par LangUrlSync, et la canonique
// de bootstrap d'index.html ignore la query string.
const OG_LOCALE = "fr_FR";
const HTML_LANG = "fr";

const getListingOgImageFromPath = (pathname: string): string | null => {
  const match = pathname.match(/^\/annonces\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/?$/i);
  if (!match) return null;
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "https://erhccyqevdyevpyctsjj.supabase.co";
  return `${supabaseUrl}/functions/v1/og-sit?id=${match[1]}&v=cover-only-20260522`;
};

interface PageMetaProps {
  title: string;
  description: string;
  path?: string;
  image?: string;
  /**
   * Texte alternatif de l'image de partage (og:image:alt, twitter:image:alt).
   * Sans valeur : celui de l'image par défaut quand elle est utilisée, sinon
   * aucune balise (jamais un texte qui décrit une autre image).
   */
  imageAlt?: string;
  type?: "website" | "article";
  publishedAt?: string;
  author?: string;
  noindex?: boolean;
  /**
   * Coupe aussi le suivi des liens (`noindex, nofollow`). Réservé aux pages
   * volontairement hors du web indexable, par exemple les fiches de
   * démonstration de l'annuaire pro.
   */
  nofollow?: boolean;
  canonical?: string;

  /**
   * JSON-LD injecté impérativement dans le head (un script par objet).
   */
  jsonLd?: object | object[];
  /**
   * Si fourni et faux, empêche le passage de window.prerenderReady à true.
   * Utile quand le JSON-LD dépend de données asynchrones.
   */
  ready?: boolean;
  /**
   * Metas additionnelles injectées impérativement (og:image:alt, etc.).
   */
  extraMeta?: Array<{ attr: "name" | "property"; key: string; content: string }>;
  /**
   * Code HTTP à déclarer à Prerender.io (meta prerender-status-code).
   * Utilisé par la page introuvable pour éviter les soft 404.
   */
  statusCode?: number;
  /**
   * En-tête HTTP à déclarer à Prerender.io (meta prerender-header), par
   * exemple "Location: https://guardiens.fr/guides/vienne" pour une
   * redirection permanente côté crawler.
   */
  prerenderHeader?: string;
  /**
   * Supprime le canonical auto-généré. Une page introuvable ne doit pas se
   * déclarer canonique d'elle-même.
   */
  noCanonical?: boolean;
}

const PageMeta = ({
  title,
  description,
  path,
  image = DEFAULT_IMAGE,
  imageAlt,
  type = "website",
  publishedAt,
  author,
  noindex = false,
  canonical,
  nofollow = false,

  jsonLd,
  ready,
  extraMeta,
  statusCode,
  prerenderHeader,
  noCanonical = false,
}: PageMetaProps) => {
  const location = useLocation();
  const currentPath = normalizePathname(path || location.pathname);
  const currentUrl = buildAbsoluteUrl(currentPath);
  const explicitCanonical = normalizeCanonical(canonical);
  // Règle unique : le canonical ne porte jamais de paramètre de langue.
  const canonicalUrl = explicitCanonical ?? currentUrl;
  const metaDescription = description.trim();
  const resolvedImage = image === DEFAULT_IMAGE ? getListingOgImageFromPath(currentPath) ?? image : image;
  const resolvedImageAlt = imageAlt ?? (resolvedImage === DEFAULT_IMAGE ? DEFAULT_OG_IMAGE_ALT : null);
  const titleWithoutSuffix = title
    .replace(/\s*\|\s*Guardiens\s*$/i, "")
    .replace(/\s*,\s*Guardiens\s*$/i, "")
    .replace(/\s*·\s*Guardiens\s*$/i, "");
  // Le titre rendu porte TOUJOURS la marque, home comprise : sans cela le
  // runtime écrasait le title du HTML statique et supprimait « | Guardiens »
  // de la page indexée. Le suffixe est retiré en amont puis réappliqué une
  // seule fois, donc jamais dupliqué si la page le portait déjà.
  const fullTitle = `${titleWithoutSuffix} | ${SITE_NAME}`;

  // Le domaine de preview reste hors index : index.html y pose robots,
  // googlebot et canonical. PageMeta réécrit les trois (lot SEO-GB1) : sur
  // le domaine de preview, googlebot reste « noindex, nofollow » ; ailleurs,
  // toute balise googlebot est retirée. Sans ce retrait, une copie Prerender
  // gardait la googlebot du script de preview avec robots « index, follow »
  // (291 pages sur 784, audit du 10/11/2026), et Google applique la plus
  // restrictive.
  const isPreviewHost =
    typeof window !== "undefined" && /\.lovable\.app$/i.test(window.location.hostname);
  // Lot SSR-B : pendant le rendu serveur, aucun effet ne tourne. Les memes balises que
  // l'effet ci-dessous sont remises au serveur, qui les ecrit dans le head (src/routes/__root.tsx)
  // et applique le code HTTP declare (src/server.ts).
  if (typeof window === "undefined") {
    const ssrPreview = getSsrStore()?.previewHost === true;
    reportSsrPageMeta({
      path: currentPath,
      title: fullTitle,
      description: metaDescription,
      robots: ssrPreview || nofollow ? "noindex, nofollow" : noindex ? "noindex, follow" : "index, follow",
      canonical: noCanonical ? null : canonicalUrl,
      ogUrl: currentUrl,
      image: resolvedImage,
      imageAlt: resolvedImageAlt,
      type,
      publishedAt: type === "article" && publishedAt ? publishedAt : null,
      author: type === "article" && author ? author : null,
      extraMeta: extraMeta ?? [],
      jsonLd: [jsonLd || []].flat(),
      statusCode: typeof statusCode === "number" ? statusCode : null,
      header: prerenderHeader ?? null,
    });
  }
  const jsonLdKey = jsonLd ? JSON.stringify(jsonLd) : "";
  const extraMetaKey = extraMeta ? JSON.stringify(extraMeta) : "";


  useEffect(() => {
    // Bloque Prerender.io le temps que le canonical soit injecté.
    // Sera flippé à true en fin d'effect (voir plus bas).
    (window as any).prerenderReady = false;
    // Lecture en cours (ready faux) : verrou explicite, sinon le repli à 10 s
    // de main.tsx pourrait lever le drapeau sur un squelette ou sur les
    // métadonnées d'une lecture précédente (réessai, changement de page).
    if (ready === false) window.prerenderMetaPending = true;

    const upsertMetaTag = ({ attr, key, content }: { attr: "name" | "property"; key: string; content: string }) => {
      document.head.querySelectorAll(`meta[${attr}="${key}"]`).forEach((node) => retireHeadNode(node));

      const meta = document.createElement("meta");
      meta.setAttribute(attr, key);
      meta.setAttribute("content", content);
      meta.setAttribute("data-page-meta", "true");
      markHeadNodeOwned(meta);
      document.head.appendChild(meta);
    };

    const removeMetaTag = ({ attr, key }: { attr: "name" | "property"; key: string }) => {
      document.head.querySelectorAll(`meta[${attr}="${key}"]`).forEach((node) => retireHeadNode(node));
    };

    const upsertCanonical = (href: string) => {
      document.head.querySelectorAll('link[rel="canonical"]').forEach((node) => retireHeadNode(node));

      const link = document.createElement("link");
      link.setAttribute("rel", "canonical");
      link.setAttribute("href", href);
      link.setAttribute("data-page-meta", "true");
      markHeadNodeOwned(link);
      document.head.appendChild(link);
    };


    const upsertJsonLd = (blocks: object[]) => {
      document.head
        .querySelectorAll('script[type="application/ld+json"][data-page-meta="true"]')
        .forEach((node) => retireHeadNode(node));
      // Lot SSR-D (20/12/2026) : les blocs rendus par le serveur pour cette page (ceux de PageMeta,
      // transmis dans la charge utile) sont neutralisés avant l'écriture, comme ceux dont le
      // texte est celui d'un bloc à écrire. Sans cela, chaque bloc existait en double après
      // l'hydratation (deux FAQPage, deux ItemList).
      const canon = (text: string) => { try { return JSON.stringify(JSON.parse(text)); } catch { return text; } };
      const known = new Set<string>(blocks.map((block) => JSON.stringify(block)));
      const served = (window as { __GUARDIENS_SSR__?: { head?: { meta?: { jsonLd?: object[] } } } }).__GUARDIENS_SSR__?.head?.meta?.jsonLd ?? [];
      served.forEach((block) => known.add(JSON.stringify(block)));
      document.head
        .querySelectorAll('script[type="application/ld+json"]:not([data-dom-owned])')
        .forEach((node) => { if (known.has(canon(node.textContent ?? ""))) retireHeadNode(node); });
      blocks.forEach((block) => {
        const script = document.createElement("script");
        script.setAttribute("type", "application/ld+json");
        script.setAttribute("data-page-meta", "true");
        markHeadNodeOwned(script);
        // textContent, jamais innerHTML : préserve accents et apostrophes.
        script.textContent = JSON.stringify(block);
        document.head.appendChild(script);
      });
    };

    // Le titre est écrit impérativement, Helmet n'atteint pas le DOM.
    document.title = fullTitle;

    // Monolingue français : `html lang` est « fr » partout, tout le temps.
    document.documentElement.setAttribute("lang", HTML_LANG);

    upsertMetaTag({
      attr: "name",
      key: "robots",
      content: isPreviewHost
        ? "noindex, nofollow"
        : nofollow
          ? "noindex, nofollow"
          : noindex
            ? "noindex, follow"
            : "index, follow",
    });

    // Lot SEO-GB1 : googlebot ne contredit jamais robots hors preview.
    if (isPreviewHost) {
      upsertMetaTag({ attr: "name", key: "googlebot", content: "noindex, nofollow" });
    } else {
      removeMetaTag({ attr: "name", key: "googlebot" });
    }

    // Écrase la meta description statique (index.html) qui sinon reste en
    // premier dans le DOM et est lue par les crawlers avant la nôtre.
    upsertMetaTag({ attr: "name", key: "description", content: metaDescription });
    if (noCanonical) {
      document.head.querySelectorAll('link[rel="canonical"]').forEach((node) => retireHeadNode(node));
    } else {
      upsertCanonical(canonicalUrl);
    }

    if (typeof statusCode === "number") {
      upsertMetaTag({ attr: "name", key: "prerender-status-code", content: String(statusCode) });
    } else {
      removeMetaTag({ attr: "name", key: "prerender-status-code" });
    }

    if (prerenderHeader) {
      upsertMetaTag({ attr: "name", key: "prerender-header", content: prerenderHeader });
    } else {
      removeMetaTag({ attr: "name", key: "prerender-header" });
    }

    upsertMetaTag({ attr: "property", key: "og:title", content: fullTitle });
    upsertMetaTag({ attr: "property", key: "og:description", content: metaDescription });
    upsertMetaTag({ attr: "property", key: "og:url", content: currentUrl });
    upsertMetaTag({ attr: "property", key: "og:image", content: resolvedImage });
    upsertMetaTag({ attr: "property", key: "og:image:secure_url", content: resolvedImage });
    upsertMetaTag({ attr: "property", key: "og:type", content: type });
    upsertMetaTag({ attr: "property", key: "og:site_name", content: SITE_NAME });
    upsertMetaTag({ attr: "property", key: "og:locale", content: OG_LOCALE });

    upsertMetaTag({ attr: "name", key: "twitter:card", content: "summary_large_image" });
    upsertMetaTag({ attr: "name", key: "twitter:title", content: fullTitle });
    upsertMetaTag({ attr: "name", key: "twitter:description", content: metaDescription });
    upsertMetaTag({ attr: "name", key: "twitter:image", content: resolvedImage });

    // Texte alternatif toujours réécrit : sinon celui d'index.html, ou celui
    // d'une page visitée avant, resterait accolé à une autre image.
    if (resolvedImageAlt) {
      upsertMetaTag({ attr: "property", key: "og:image:alt", content: resolvedImageAlt });
      upsertMetaTag({ attr: "name", key: "twitter:image:alt", content: resolvedImageAlt });
    } else {
      removeMetaTag({ attr: "property", key: "og:image:alt" });
      removeMetaTag({ attr: "name", key: "twitter:image:alt" });
    }

    (extraMeta ?? []).forEach((m) => upsertMetaTag(m));

    if (type === "article" && publishedAt) {
      upsertMetaTag({ attr: "property", key: "article:published_time", content: publishedAt });
    } else {
      removeMetaTag({ attr: "property", key: "article:published_time" });
    }

    if (type === "article" && author) {
      upsertMetaTag({ attr: "property", key: "article:author", content: author });
    } else {
      removeMetaTag({ attr: "property", key: "article:author" });
    }

    // Sans JSON-LD, les blocs d'un rendu précédent sont retirés (aucune
    // ItemList obsolète laissée dans le head).
    upsertJsonLd([jsonLd || []].flat());

    // Record snapshot for /admin/seo-debug
    logSeoSnapshot({
      path: currentPath,
      source: "PageMeta",
      input: {
        title: fullTitle,
        description: metaDescription,
        canonical: canonical ?? null,
        noindex: noindex || nofollow,
        type,
      },
    });

    // Signal à Prerender.io que le contenu SEO est prêt, une fois toutes les
    // balises effectivement écrites, et seulement si la page le permet.
    if (ready !== false) {
      window.prerenderMetaPending = false;
      (window as any).prerenderReady = true;
    }
  }, [author, canonical, isPreviewHost, canonicalUrl, currentPath, currentUrl, extraMetaKey, fullTitle, jsonLdKey, metaDescription, noindex, nofollow, noCanonical, statusCode, prerenderHeader, publishedAt, ready, resolvedImage, resolvedImageAlt, type]);

  // Toutes les balises sont écrites impérativement dans le useEffect ci-dessus,
  // react-helmet-async n'atteignant pas le DOM sur ce projet.
  return null;
};


export default PageMeta;
