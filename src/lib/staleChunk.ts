/**
 * Fichiers de version obsolètes après publication (lot F1).
 * Un onglet resté ouvert demande un chunk dont le hash n'existe plus :
 * on recharge la page une seule fois, jamais deux fois en 60 secondes.
 */
const KEY = "stale-chunk-reload-at";
const WINDOW_MS = 60_000;

// Lot F2 : « _result.default » et « reading 'default' » sont la signature d'un
// React.lazy dont l'import a été résolu à vide par Vite après vite:preloadError.
// Lot ERRFIX du 21/12/2026 : même signature côté routeur. Un composant de route
// découpé par TanStack (lazyRouteComponent) lit module[« component »] (ou
// errorComponent, notFoundComponent, pendingComponent) sur l'import résolu à vide :
// « Cannot read properties of undefined (reading 'component') ».
// Lot ERR4 (30/12/2026) : fichier reçu vide ou d'une autre version (« does not provide an export
// named », Chrome et Firefox ; « Importing binding name », Safari).
const STALE_RE =
  /(?:does not|doesn't) provide an export named|Importing binding name|dynamically imported module|Importing a module script failed|Loading chunk|ChunkLoadError|Unable to preload CSS|_result\.default|reading '(?:default|component|errorComponent|notFoundComponent|pendingComponent)'\)/i;

export const isStaleChunkError = (error: unknown): boolean => {
  const message = error instanceof Error ? error.message : String(error ?? "");
  return STALE_RE.test(message);
};

/** Recharge la page si aucun rechargement n'a eu lieu dans les 60 s. Renvoie true si rechargée. */
export const reloadOnceForStaleChunk = (): boolean => {
  try {
    const last = Number(sessionStorage.getItem(KEY));
    if (last && Date.now() - last < WINDOW_MS) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    return false; // sans stockage, aucun garde-fou anti-boucle : on ne recharge pas
  }
  reloadInFlight = true;
  window.location.reload();
  return true;
};

let reloadInFlight = false;

/**
 * Vrai quand cette page a déjà demandé son rechargement pour un fichier d'une version
 * remplacée. Entre vite:preloadError (qui recharge) et le départ de la page, l'import
 * résolu à vide fait encore tomber le rendu : ces erreurs ne sont pas journalisées.
 */
export const staleReloadInFlight = (): boolean => reloadInFlight;

/** Erreur d'un fichier périmé dont le rechargement est déjà parti : rien à journaliser. */
export const isStaleChunkNoise = (error: unknown): boolean => reloadInFlight && isStaleChunkError(error);
