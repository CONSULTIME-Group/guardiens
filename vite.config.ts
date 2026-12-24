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
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { i18nNamespacesPlugin } from "./scripts/vite-plugin-i18n-namespaces.mjs";

// Version du paquet affichee sur /admin/build-info.
const BUILD_TIME = new Date().toISOString();
const BUILD_ID =
  process.env["LOVABLE_BUILD_ID"] ||
  process.env["COMMIT_SHA"] ||
  process.env["GIT_COMMIT"] ||
  BUILD_TIME.replace(/[:.]/g, "-");

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  vite: {
    define: {
      __BUILD_ID__: JSON.stringify(BUILD_ID),
      __BUILD_TIME__: JSON.stringify(BUILD_TIME),
      __BUILD_MODE__: JSON.stringify(process.env["NODE_ENV"] === "production" ? "production" : "development"),
    },
    // Lot perf 8 : chaque fichier apporte les espaces du dictionnaire qu'il cite.
    // Lot HYG5 : fichiers des membres préchargés dès le démarrage, débranché le 20/12 par erreur.
    plugins: [i18nNamespacesPlugin(), memberPreloadPlugin()],
  },
});
