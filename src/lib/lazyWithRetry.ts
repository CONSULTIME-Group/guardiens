import { lazy, type ComponentType } from "react";
import { reloadOnceForStaleChunk } from "./staleChunk";
import { waitDictionary } from "./dictionaryGate";

/**
 * Wrapper autour de React.lazy qui :
 * 1. Retente une fois en cas d'échec réseau transitoire
 * 2. Si toujours en échec après un déploiement (chunk hash périmé),
 *    recharge la page une seule fois. Lot F1 : l'ancienne fenêtre de 30 s
 *    par route laissait un second chunk (AppLayout puis MessageBell)
 *    échouer après rechargement, et les cloches utilisaient le lazy nu.
 *    Un seul marqueur global de 60 s, partagé avec l'ErrorBoundary et
 *    vite:preloadError (src/lib/staleChunk.ts).
 *
 * Le second paramètre (nom de chunk) est conservé pour la lisibilité des
 * appels existants.
 */
export function lazyWithRetry<T extends ComponentType<any>>(
  load: () => Promise<{ default: T }>,
  _chunkName?: string,
) {
  // Lot P5 : la page attend aussi le dictionnaire complet (même rendu qu'avant).
  // Un module vide (vu sur d'anciens navigateurs) suit le chemin d'échec :
  // nouvelle tentative puis rechargement, au lieu d'un écran d'erreur.
  const factory = () =>
    Promise.all([load(), waitDictionary()]).then(([m]) => {
      if (!m || !m.default) throw new Error("lazy module without default export");
      return m;
    });
  // Lot SSR-G : le module déjà chargé par loadPage() est rendu dans la foulée, sans passer
  // par l'écran d'attente (React lit un résultat synchrone comme un module prêt).
  let ready: { default: T } | null = null;
  const loadWithRetry = async (): Promise<{ default: T }> => {
    try {
      return await factory();
    } catch {
      try {
        await new Promise((resolve) => setTimeout(resolve, 400));
        return await factory();
      } catch (error) {
        if (reloadOnceForStaleChunk()) {
          return new Promise(() => {}) as never;
        }
        throw error;
      }
    }
  };
  const Component = lazy(() => {
    if (!ready) return loadWithRetry();
    const mod = ready;
    return { then: (resolve: (m: { default: T }) => void) => resolve(mod) } as unknown as Promise<{ default: T }>;
  });
  // Un échec ici ne dit rien et ne relance rien : le rendu reprend le chemin ci-dessus.
  return Object.assign(Component, {
    // `firstScreen` : morceaux paresseux que la page montre dès son premier écran.
    loadPage: (): Promise<void> =>
      factory()
        .then(async (m) => {
          const parts = (m.default as { firstScreen?: Array<{ loadPage: () => Promise<void> }> }).firstScreen ?? [];
          await Promise.all(parts.map((part) => part.loadPage()));
          ready = m;
        })
        .catch(() => {}),
  });
}
