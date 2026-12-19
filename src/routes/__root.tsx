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

// ported from main.tsx : garde-fous, saison, erreurs et consentement, avant le premier rendu.
runClientBoot();

const SUPABASE_ORIGIN = "https://erhccyqevdyevpyctsjj.supabase.co";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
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
    ],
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
    ],
    styles: [{ children: BOOT_HERO_STYLE }],
    scripts: [
      // Prerender.io : capture bloquee tant que PageMeta n'a pas ecrit le canonical.
      { children: PRERENDER_READY_SCRIPT },
      // Domaine de preview : noindex et canonique vers le domaine de production.
      { children: PREVIEW_NOINDEX_SCRIPT },
      // Canonique de demarrage, remplacee par PageMeta au montage.
      { children: BOOTSTRAP_CANONICAL_SCRIPT },
      // Lot SAIS2 : saison posee sur <html> et prechargement du hero de l'accueil.
      { children: SEASON_HERO_PRELOAD_SCRIPT },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: RootNotFound,
  errorComponent: RootError,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" translate="no" suppressHydrationWarning>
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
