import { Link, useLocation } from "@/lib/router-compat";
import Head from "@/components/seo/Head";
import { useTranslation } from "@/i18n/react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageBreadcrumbProps {
  items: BreadcrumbItem[];
  /** Page de 1200 px : le fil s'aligne sur son contenu. */
  wide?: boolean;
}

const BASE_URL = "https://guardiens.fr";

/**
 * Unified breadcrumb component:
 * 1. Visible HTML breadcrumb trail (semantic <nav>)
 * 2. Schema.org BreadcrumbList JSON-LD in <head>
 */
const PageBreadcrumb = ({ items, wide = false }: PageBreadcrumbProps) => {
  const location = useLocation();
  const { t } = useTranslation();

  // Always prepend "Home"
  const allItems: BreadcrumbItem[] = [
    { label: t("article.home", "Accueil"), href: "/" },
    ...items,
  ];

  // Current page absolute URL (used as fallback for the last crumb)
  const currentPath = location.pathname.replace(/\/+$/, "") || "/";
  const currentUrl = `${BASE_URL}${currentPath}`;

  // Schema.org BreadcrumbList, every ListItem MUST have an `item` URL
  // (Google now flags missing URLs on the last item as invalid).
  const schemaItems = allItems.flatMap((item, i) => {
    const isLast = i === allItems.length - 1;
    const href = item.href
      ? `${BASE_URL}${item.href}`
      : isLast
        ? currentUrl
        : undefined;
    // Un groupe sans destination est visible mais ne represente pas une page.
    if (!href) return [];
    const entry: Record<string, any> = {
      "@type": "ListItem",
      position: 0,
      name: item.label,
    };
    if (href) entry.item = href;
    return [entry];
  }).map((entry, index) => ({ ...entry, position: index + 1 }));

  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: schemaItems,
  };

  return (
    <>
      <Head>
        <script type="application/ld+json" data-head-key="breadcrumb">{JSON.stringify(schema)}</script>
      </Head>

      <nav
        aria-label="Fil d'Ariane"
        /* Règle unique du produit : aucun fil d'Ariane sous 768 px, comme dans
           la coquille applicative. Le balisage Schema.org reste émis. */
        className={`hidden md:block mx-auto pt-4 pb-2 ${wide ? "max-w-[1200px] px-5 lg:px-6" : "max-w-5xl px-4"}`}
      >
        <ol className="flex items-center flex-wrap gap-0 text-sm text-muted-foreground">
          {allItems.map((item, i) => {
            const isLast = i === allItems.length - 1;
            return (
              <li key={i} className="flex items-center">
                {i > 0 && (
                  <span className="mx-1.5 text-muted-foreground/50 select-none" aria-hidden>›</span>
                )}
                {isLast ? (
                  <span
                    className="text-foreground font-medium truncate max-w-[220px]"
                    aria-current="page"
                  >
                    {item.label}
                  </span>
                ) : item.href ? (
                  <Link
                    to={item.href}
                    className="hover:underline hover:text-foreground transition-colors truncate max-w-[180px]"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span className="truncate max-w-[180px]">{item.label}</span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
};

export default PageBreadcrumb;
