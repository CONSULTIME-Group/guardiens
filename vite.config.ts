// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { memberPreloadPlugin } from "./scripts/vite-plugin-member-preload.mjs";
import { fileListPlugin } from "./scripts/vite-plugin-file-list.mjs";
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { i18nNamespacesPlugin } from "./scripts/vite-plugin-i18n-namespaces.mjs";

// Version du paquet, posee dans la page par src/app/buildStamp.ts.
const BUILD_TIME = new Date().toISOString();
const BUILD_ID =
  process.env["LOVABLE_BUILD_ID"] ||
  process.env["COMMIT_SHA"] ||
  process.env["GIT_COMMIT"] ||
  BUILD_TIME.replace(/[:.]/g, "-");

/**
 * Lot IMP1 : fichiers présents dès le démarrage de toute page. Vite les répétait dans la liste
 * à précharger de chaque page (deux fois par route), et ces listes partent avec le démarrage.
 * Un nom absent d'ici se précharge deux fois sans effet ; un nom en trop se charge à l'import.
 */
const STARTUP_FILES = /(^|\/)(rolldown-runtime|react|react-dom|jsx-runtime|router-compat|useQuery|QueryClientProvider|preload-helper|logger|client|staleChunk|errorLogger|cookieConsent|lazyWithRetry|createLucideIcon|AuthContext)-[\w-]{8}\.js$/;

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  vite: {
    build: { modulePreload: { resolveDependencies: (_file: string, deps: string[]) => deps.filter((d) => !STARTUP_FILES.test(d)) } },
    define: {
      __BUILD_ID__: JSON.stringify(BUILD_ID),
      __BUILD_TIME__: JSON.stringify(BUILD_TIME),
    },
    // Lot perf 8 : chaque fichier apporte les espaces du dictionnaire qu'il cite.
    // Lot HYG5 : fichiers des membres préchargés dès le démarrage, débranché le 20/12 par erreur.
    // Lot VIT14 : liste des fichiers de la version, lue par le Worker Cloudflare.
    plugins: [i18nNamespacesPlugin(), memberPreloadPlugin(), fileListPlugin()],
  },
});
