import type { ReactElement, ReactNode } from "react";

/**
 * Lot SSR-G (24/12/2026) : la page rendue par le serveur s'affichait, puis disparaissait 0,2 à
 * 0,4 seconde, le temps que son fichier arrive. React abandonne le HTML reçu quand une mise à
 * jour (session, thème, largeur) touche une zone encore en attente de son fichier.
 *
 * Le routeur attend `component.preload()` avant de rendre la première page. Ce module fournit
 * ce `preload` : il lit les éléments décrits par la route et charge les pages paresseuses
 * qu'ils citent. Le HTML du serveur reste à l'écran pendant ce temps.
 *
 * Premier chargement seulement : ensuite un clic garde son écran d'attente immédiat.
 */
type Load = () => Promise<void>;
type RouteLike = { options: { component?: unknown } };

/** Au-delà, l'application démarre sans attendre (réseau très lent). */
export const FIRST_PAGE_MAX_WAIT_MS = 8000;

export function collectPages(node: ReactNode, out: Load[] = []): Load[] {
  if (Array.isArray(node)) {
    node.forEach((child) => collectPages(child, out));
    return out;
  }
  if (!node || typeof node !== "object" || !("type" in node)) return out;
  const element = node as ReactElement<{ children?: ReactNode }>;
  const loadPage = (element.type as unknown as { loadPage?: Load } | undefined)?.loadPage;
  if (typeof loadPage === "function") out.push(loadPage);
  collectPages(element.props?.children, out);
  return out;
}

/** Éléments décrits par un composant sans hook ; un composant à hooks lève, il est ignoré. */
function pagesOf(component: unknown): Load[] {
  const loadPage = (component as { loadPage?: Load } | null)?.loadPage;
  if (typeof loadPage === "function") return [loadPage];
  if (typeof component !== "function") return [];
  try { return collectPages((component as (props: object) => ReactNode)({})); } catch { return []; }
}

/**
 * Page d'une route découpée par le build : le composant de route est une enveloppe qui, une
 * fois son petit fichier arrivé, rend `<Composant />`. On lit ce qu'elle rend, d'un cran.
 */
function pagesBehind(wrapper: unknown): Load[] {
  const direct = pagesOf(wrapper);
  if (direct.length || typeof wrapper !== "function") return direct;
  try {
    const node = (wrapper as (props: object) => ReactNode)({}) as ReactElement | null;
    return pagesOf(node?.type);
  } catch { return []; }
}

export function attachFirstPagePreload(routes: RouteLike[], isFirstPage: () => boolean): void {
  for (const route of routes) {
    const component = route.options.component as { preload?: () => Promise<void> | undefined } | undefined;
    if (!component) continue;
    const own = component.preload;
    component.preload = () => {
      const file = own?.();
      if (!isFirstPage()) return file;
      const page = Promise.resolve(file).then(async () => {
        await Promise.all(pagesBehind(component).map((load) => load()));
      });
      // Très lent : on démarre sans attendre la page, jamais sans le fichier de la route.
      const wait = new Promise<void>((resolve) => { setTimeout(resolve, FIRST_PAGE_MAX_WAIT_MS); });
      return Promise.race([page, wait.then(() => file)]);
    };
  }
}
