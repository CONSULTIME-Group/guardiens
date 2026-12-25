import { useEffect } from "react";
import { QueryClientProvider, type QueryClient } from "@tanstack/react-query";
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRouteWithContext,
  useRouter,
} from "@tanstack/react-router";
import appCss from "../styles.css?url";
// ported from main.tsx
import "@/i18n";
import { runClientBoot } from "@/app/client-boot";
import { reportLovableError } from "@/lib/lovable-error-reporting";
import {
  AfterFirstPaint,
  AfterPaintExtras,
  AppShellOnly,
  AuthProvider,
  ChromeVisibilityProvider,
  DuplicateAccountGuard,
  ErrorBoundary,
  EspaceParamSwitch,
  FallbackSpinner,
  GlobalBottomNav,
  LangUrlSync,
  LegalReacceptMount,
  MemberOnly,
  MemberSurveyMount,
  NotFound,
  OfflineBanner,
  PreviewDiagnosticBanner,
  PwaInstallTracking,
  RefCapture,
  ScrollLockGuard,
  ScrollToTop,
  SkipToContent,
  Sonner,
  Suspense,
  ThemeProvider,
  Toaster,
  useAffinityThresholdsBootstrap,
} from "@/app/route-kit";
import {
  BOOT_HERO_SCRIPT,
  BOOT_HERO_STYLE,
  MEMBER_BOOT_SCRIPT,
  MEMBER_BOOT_STYLE,
  BOOTSTRAP_CANONICAL_SCRIPT,
  NOSCRIPT_HTML,
  OG_IMAGE,
  OG_IMAGE_ALT,
  OG_URL,
  PRERENDER_READY_SCRIPT,
  PREVIEW_NOINDEX_SCRIPT,
  SEASON_HERO_PRELOAD_SCRIPT,
  SITE_DESCRIPTION,
  SITE_TITLE,
} from "@/app/head-inline";
import { markHydrationDone, readHead, type SsrHead } from "@/lib/ssr/sink";
import { LOOK_LIVE } from "@/lib/lookPreview";
import { HOME_VARIANT_SCRIPT, HOME_VARIANT_STYLE } from "@/lib/homeVariant";

// ported from main.tsx : garde-fous, saison, erreurs et consentement, avant le premier rendu.
runClientBoot();

const SUPABASE_ORIGIN = "https://erhccyqevdyevpyctsjj.supabase.co";

type HeadMeta = Record<string, string>;

const metaKey = (m: HeadMeta) =>
  m.title !== undefined ? "title" : m.name ? `n:${m.name}` : m.property ? `p:${m.property}` : null;

/**
 * Lot SSR-B : quand le serveur connait les balises de la page (relevees par PageMeta et par
 * Head a la passe precedente), elles remplacent les valeurs par defaut du site. Meme jeu de
 * balises que les effets de ces deux composants dans le navigateur. PageMeta l'emporte sur
 * Head pour une meme balise.
 */
function withPageMeta(defaults: HeadMeta[], head: SsrHead | undefined): HeadMeta[] {
  if (!head) return defaults;
  const page = head.meta;
  const overrides: HeadMeta[] = page
    ? [
        { title: page.title },
        { name: "robots", content: page.robots },
        { name: "description", content: page.description },
        { property: "og:title", content: page.title },
        { property: "og:description", content: page.description },
        { property: "og:url", content: page.ogUrl },
        { property: "og:image", content: page.image },
        { property: "og:image:secure_url", content: page.image },
        { property: "og:type", content: page.type },
        { name: "twitter:title", content: page.title },
        { name: "twitter:description", content: page.description },
        { name: "twitter:image", content: page.image },
        ...(page.imageAlt
          ? [
              { property: "og:image:alt", content: page.imageAlt },
              { name: "twitter:image:alt", content: page.imageAlt },
            ]
          : []),
        ...page.extraMeta.map((m) => ({ [m.attr]: m.key, content: m.content })),
        ...(page.publishedAt ? [{ property: "article:published_time", content: page.publishedAt }] : []),
        ...(page.author ? [{ property: "article:author", content: page.author }] : []),
      ]
    : [];
  const taken = new Set(overrides.map(metaKey));
  for (const tag of head.extras) {
    const entry: HeadMeta | null =
      tag.kind === "title" ? { title: tag.text } : tag.kind === "meta" && tag.attrs.content !== undefined ? tag.attrs : null;
    if (!entry) continue;
    const key = metaKey(entry);
    if (!key || taken.has(key)) continue;
    taken.add(key);
    overrides.push(entry);
  }
  if (page && !page.imageAlt) {
    taken.add("p:og:image:alt");
    taken.add("n:twitter:image:alt");
  }
  return [...defaults.filter((m) => !taken.has(metaKey(m))), ...overrides];
}

/** Donnees structurees de la page : celles de PageMeta, puis celles de Head (un exemplaire par cle ou par texte). */
function pageJsonLd(head: SsrHead | undefined): string[] {
  if (!head) return [];
  const out: string[] = (head.meta?.jsonLd ?? []).map((block) => JSON.stringify(block));
  const keys = new Map<string, number>();
  for (const tag of head.extras) {
    if (tag.kind !== "script" || tag.attrs.type !== "application/ld+json") continue;
    const key = tag.attrs["data-head-key"];
    if (key && keys.has(key)) {
      out[keys.get(key)!] = tag.text;
      continue;
    }
    if (out.includes(tag.text)) continue;
    if (key) keys.set(key, out.length);
    out.push(tag.text);
  }
  return out.map((text) => text.replace(/</g, "\\u003c"));
}

function pageLinks(head: SsrHead | undefined): Array<Record<string, string>> {
  if (!head) return [];
  const links: Array<Record<string, string>> = [];
  if (head.meta?.canonical) links.push({ rel: "canonical", href: head.meta.canonical });
  for (const tag of head.extras) {
    if (tag.kind !== "link") continue;
    if (tag.attrs.rel === "canonical" && head.meta) continue;
    links.push(tag.attrs);
  }
  return links;
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: ({ matches }) => {
    const pageHead = readHead(matches[matches.length - 1]?.pathname);
    return {
    meta: withPageMeta([
      { name: "google", content: "notranslate" },
      { name: "google-site-verification", content: "cJRwkNCqEB75-Xv50L0Vuw8wqjpIv-hLapCDuVcCjaw" },
      { name: "msvalidate.01", content: "A9009F9BCAB68B9AB7920896CDC39742" },
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1.0, viewport-fit=cover" },
      { title: SITE_TITLE },
      { name: "description", content: SITE_DESCRIPTION },
      { name: "theme-color", content: "#2d6a4f" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      { name: "apple-mobile-web-app-title", content: "Guardiens" },
      { property: "og:title", content: SITE_TITLE },
      { property: "og:description", content: SITE_DESCRIPTION },
      { property: "og:image", content: OG_IMAGE },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: OG_IMAGE_ALT },
      { property: "og:url", content: OG_URL },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Guardiens" },
      { property: "og:locale", content: "fr_FR" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: SITE_TITLE },
      { name: "twitter:description", content: SITE_DESCRIPTION },
      { name: "twitter:image", content: OG_IMAGE },
      { name: "twitter:image:alt", content: OG_IMAGE_ALT },
      { name: "author", content: "Guardiens" },
      { name: "geo.region", content: "FR" },
      { name: "geo.placename", content: "France" },
    ], pageHead),
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/manifest.json" },
      { rel: "icon", href: "/favicon.ico", sizes: "any" },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "apple-touch-icon", sizes: "180x180", href: "/icons/icon-180.png" },
      { rel: "apple-touch-icon", href: "/icons/icon-192.png" },
      { rel: "preload", href: "/fonts/outfit-latin.woff2", as: "font", type: "font/woff2", crossOrigin: "anonymous" },
      { rel: "preload", href: "/fonts/playfair-latin.woff2", as: "font", type: "font/woff2", crossOrigin: "anonymous" },
      { rel: "preconnect", href: SUPABASE_ORIGIN },
      { rel: "preconnect", href: SUPABASE_ORIGIN, crossOrigin: "anonymous" },
      { rel: "dns-prefetch", href: SUPABASE_ORIGIN },
      ...pageLinks(pageHead),
    ],
    styles: [{ children: BOOT_HERO_STYLE }, { children: MEMBER_BOOT_STYLE }, { children: HOME_VARIANT_STYLE }],
    scripts: [
      // Lot SSR-B : membre sur une page rendue pour un visiteur, page masquee jusqu'a l'hydratation.
      { children: MEMBER_BOOT_SCRIPT },
      // Lot ALM11 : version du bouton de l'accueil, posee avant l'affichage.
      { children: HOME_VARIANT_SCRIPT },
      // Prerender.io : capture bloquee tant que PageMeta n'a pas ecrit le canonical.
      { children: PRERENDER_READY_SCRIPT },
      // Domaine de preview : noindex et canonique vers le domaine de production.
      { children: PREVIEW_NOINDEX_SCRIPT },
      // Canonique de demarrage, remplacee par PageMeta au montage.
      { children: BOOTSTRAP_CANONICAL_SCRIPT },
      // Lot SAIS2 : saison posee sur <html> et prechargement du hero de l'accueil.
      { children: SEASON_HERO_PRELOAD_SCRIPT },
      // Lot SSR-B : donnees structurees de la page, ecrites par le serveur.
      ...pageJsonLd(pageHead).map((children) => ({ type: "application/ld+json", children })),
    ],
    };
  },
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: RootNotFound,
  errorComponent: RootError as never,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" translate="no" data-look={LOOK_LIVE ? "pinceau" : undefined} suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <div id="root">{children}</div>
        {/* Lot P5 : fond du hero de l'accueil peint avant React, retire par son script ou par Landing. */}
        <div id="boot-hero" aria-hidden="true" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: "<div></div>" }} />
        <script dangerouslySetInnerHTML={{ __html: BOOT_HERO_SCRIPT }} />
        <noscript dangerouslySetInnerHTML={{ __html: NOSCRIPT_HTML }} />
        <Scripts />
      </body>
    </html>
  );
}

function AppOutlet() {
  useAffinityThresholdsBootstrap();
  return (
    <Suspense fallback={<FallbackSpinner />}>
      <Outlet />
    </Suspense>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  // Lot SSR-B : passe le premier rendu, les etats de largeur d'ecran lisent la vraie largeur.
  useEffect(() => {
    markHydrationDone();
  }, []);
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <AuthProvider>
            <MemberOnly>
              <Suspense fallback={null}>
                <PwaInstallTracking />
              </Suspense>
            </MemberOnly>
            <SkipToContent />
            <Suspense fallback={null}>
              <Toaster />
              <Sonner />
            </Suspense>
            <ScrollToTop />
            <ScrollLockGuard />
            <RefCapture />
            <EspaceParamSwitch />
            <LangUrlSync />
            <OfflineBanner />
            {PreviewDiagnosticBanner && (
              <Suspense fallback={null}>
                <PreviewDiagnosticBanner />
              </Suspense>
            )}
            <MemberOnly>
              <Suspense fallback={null}>
                <DuplicateAccountGuard />
              </Suspense>
              <LegalReacceptMount />
            </MemberOnly>
            <ChromeVisibilityProvider>
              <AppOutlet />
              {/* Barre de navigation basse montee une seule fois, pour toutes les routes. */}
              <AppShellOnly>
                <Suspense fallback={null}>
                  <GlobalBottomNav />
                </Suspense>
                <Suspense fallback={null}>
                  <MemberSurveyMount />
                </Suspense>
              </AppShellOnly>
            </ChromeVisibilityProvider>
            <AfterFirstPaint>
              <Suspense fallback={null}>
                <AfterPaintExtras />
              </Suspense>
            </AfterFirstPaint>
          </AuthProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

function RootNotFound() {
  return (
    <Suspense fallback={<FallbackSpinner />}>
      <NotFound />
    </Suspense>
  );
}

function RootError({ error, reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  useEffect(() => {
    console.error(error);
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);
  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-background">
      <div className="max-w-md text-center space-y-4">
        <h1 className="font-heading text-xl font-semibold text-foreground">Cette page n'a pas pu s'afficher</h1>
        <p className="text-sm text-muted-foreground">
          Une erreur est survenue pendant le chargement. Vous pouvez réessayer ou revenir à l'accueil.
        </p>
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            className="min-h-[44px] px-4 rounded-md bg-primary text-primary-foreground text-sm font-medium"
            onClick={() => {
              router.invalidate();
              reset();
            }}
          >
            Réessayer
          </button>
          <a href="/" className="min-h-[44px] inline-flex items-center px-4 rounded-md border border-border text-sm font-medium text-foreground">
            Retour à l'accueil
          </a>
        </div>
      </div>
    </div>
  );
}
