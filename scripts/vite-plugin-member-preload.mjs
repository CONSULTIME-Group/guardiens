/**
 * Lot P2b : préchargement sans exécution des fichiers membres.
 *
 * Remplace, dans le fichier d'entrée, les repères "__P2B_PRELOAD_APPLAYOUT__"
 * et "__P2B_PRELOAD_DASHBOARD__" par la liste des fichiers (fichier de la
 * page et ses imports statiques, transitivement). src/lib/bootSchedule.ts
 * les ajoute en <link rel="modulepreload"> quand un jeton de session existe :
 * le navigateur télécharge et compile en parallèle de la vérification de
 * session, sans évaluer le module (l'évaluation reste au rendu de la route,
 * aucune tâche longue ajoutée au démarrage).
 */
const ROOTS = {
  __P2B_PRELOAD_APPLAYOUT__: ["src/components/layout/AppLayout.tsx"],
  __P2B_PRELOAD_DASHBOARD__: ["src/pages/Dashboard.tsx"],
  // Lot perf 10 : la recherche d'un membre (page, puis vue gardien ou
  // propriétaire, importées dynamiquement par la page).
  __P2B_PRELOAD_SEARCH_SITTER__: ["src/pages/SearchPage.tsx", "src/components/search/SearchSitter.tsx"],
  __P2B_PRELOAD_SEARCH_OWNER__: ["src/pages/SearchPage.tsx", "src/components/search/SearchOwner.tsx"],
};

const BUILD_GRAIN = process.env.LOVABLE_BUILD_ID || process.env.COMMIT_SHA || String(Date.now());

export function memberPreloadPlugin() {
  return {
    name: "p2b-member-preload",
    apply: "build",
    // Lot HYG5 : le build a deux sorties depuis TanStack Start, seule celle du navigateur précharge.
    applyToEnvironment: (environment) => environment.name === "client",
    // La liste est écrite après le calcul des noms : sans ce grain, un fichier gardé en cache
    // sous le même nom demanderait les fichiers d'une version retirée.
    augmentChunkHash(chunk) {
      const ids = chunk.moduleIds ?? Object.keys(chunk.modules ?? {});
      return ids.some((id) => id.endsWith("src/app/preloadLists.ts")) ? BUILD_GRAIN : undefined;
    },
    generateBundle(_opts, bundle) {
      const chunks = Object.values(bundle).filter((c) => c.type === "chunk");
      const entry = chunks.find((c) => c.isEntry);
      if (!entry) return;
      const byFile = new Map(chunks.map((c) => [c.fileName, c]));
      const entryFiles = new Set([entry.fileName, ...entry.imports]);
      // La coquille est demandée dès le démarrage : ses fichiers ne sont pas répétés dans les
      // autres listes, qui pèsent dans le fichier d'entrée (lot VIT14).
      const shell = new Set();
      for (const [marker, roots] of Object.entries(ROOTS)) {
        const seen = new Set();
        const walk = (f) => {
          if (seen.has(f) || entryFiles.has(f) || shell.has(f)) return;
          seen.add(f);
          for (const i of byFile.get(f)?.imports ?? []) walk(i);
        };
        for (const root of roots) {
          // La racine est d'ordinaire la façade de son fichier ; quand le découpage
          // la range dans un fichier partagé, on précharge le fichier qui la contient.
          const start =
            chunks.find((c) => c.facadeModuleId && c.facadeModuleId.endsWith(root)) ||
            chunks.find((c) => (c.moduleIds ?? Object.keys(c.modules ?? {})).some((id) => id.endsWith(root)));
          if (!start) throw new Error(`[p2b-member-preload] racine introuvable : ${root}`);
          walk(start.fileName);
        }
        if (marker === "__P2B_PRELOAD_APPLAYOUT__") seen.forEach((f) => shell.add(f));
        // Forme courte « f:Nom-abc Autre-def » : la liste pèse dans le fichier d'entrée.
        const names = [...seen].map((f) => /^assets\/([\w.-]+)\.js$/.exec(f)?.[1]);
        if (names.includes(undefined)) throw new Error(`[p2b-member-preload] nom inattendu dans ${marker}`);
        const list = `f:${names.join(" ")}`;
        // Le repère suit src/app/preloadLists.ts, dans l'entrée ou dans un fichier partagé, et le
        // minifieur choisit ses guillemets.
        const needle = new RegExp(`(["'\`])${marker}\\1`, "g");
        const holders = chunks.filter((c) => c.code.includes(marker));
        if (holders.length === 0) throw new Error(`[p2b-member-preload] repère absent : ${marker}`);
        for (const c of holders) {
          c.code = c.code.replace(needle, () => JSON.stringify(list));
          if (c.code.includes(marker)) throw new Error(`[p2b-member-preload] repère non remplacé : ${marker}`);
        }
      }
    },
  };
}
