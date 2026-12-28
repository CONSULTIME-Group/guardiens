import { QueryClient, hydrate } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { registerAppQueryClient } from "@/lib/appQueryClient";
import { reportError } from "@/lib/errorLogger";
import { getSsrStore, isServerPagePending, readClientDehydratedState } from "@/lib/ssr/sink";
import { attachFirstPagePreload } from "@/lib/ssr/firstPagePreload";

/**
 * Paramètres d'adresse écrits et lus comme sur l'ancien site (react-router) : des chaînes, sans
 * JSON. Par défaut, TanStack Router écrit les valeurs en JSON, et une chaîne qui ressemble à un
 * nombre part entre guillemets (`?periode=%2230%22`) ; les pages relisent la chaîne brute et ne
 * reconnaissent plus la valeur (constat du 20/12/2026 sur /admin/traffic, « 30 j » sans effet).
 */
export function parsePlainSearch(searchStr: string): Record<string, string> {
  const out: Record<string, string> = {};
  new URLSearchParams(searchStr.startsWith("?") ? searchStr.slice(1) : searchStr).forEach((value, key) => {
    out[key] = value;
  });
  return out;
}

export function stringifyPlainSearch(search: Record<string, unknown>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(search ?? {})) {
    if (value === undefined || value === null) continue;
    if (Array.isArray(value)) value.forEach((item) => params.append(key, String(item)));
    else params.set(key, typeof value === "object" ? JSON.stringify(value) : String(value));
  }
  const text = params.toString();
  return text ? `?${text}` : "";
}

export const getRouter = () => {
  // One client per request: a module-level QueryClient leaks cached data between SSR requests.
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5 * 60 * 1000,
        gcTime: 10 * 60 * 1000,
        refetchOnWindowFocus: false,
        retry: 1,
      },
      mutations: {
        onError: (error) => {
          console.error("[Mutation error]", error);
          reportError(error, { source: "react-query-mutation" });
          // Lot perf 6 : sonner hors de l'entrée, chargé au premier message.
          void import("sonner").then((m) => m.toast.error("Une erreur est survenue. Veuillez réessayer.")).catch(() => {});
        },
      },
    },
  });
  // Lot SSR-B : le serveur rend en plusieurs passes. Chaque passe repart du cache de lectures
  // de la precedente et remet son QueryClient au serveur, qui execute les lectures demandees.
  // Le navigateur reprend le meme cache, donc le premier rendu est identique au HTML recu.
  const ssrStore = getSsrStore();
  if (ssrStore) {
    if (ssrStore.dehydrated) hydrate(queryClient, ssrStore.dehydrated);
    ssrStore.client = queryClient;
  } else {
    const fromServer = readClientDehydratedState();
    if (fromServer) hydrate(queryClient, fromServer);
  }
  // Les ecritures hors React (cache du profil) visent le client du navigateur.
  if (typeof window !== "undefined") registerAppQueryClient(queryClient);

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    // Lets Query own freshness; set caching defaults on the QueryClient, not the router.
    defaultPreloadStaleTime: 0,
    parseSearch: parsePlainSearch,
    stringifySearch: stringifyPlainSearch,
  });

  // Lot SSR-G : la première page est chargée avant que React reprenne le HTML du serveur.
  if (typeof window !== "undefined") attachFirstPagePreload(Object.values(router.routesById), isServerPagePending);

  return router;
};
