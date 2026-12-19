import { QueryClient, hydrate } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { registerAppQueryClient } from "@/lib/appQueryClient";
import { reportError } from "@/lib/errorLogger";
import { getSsrStore, readClientDehydratedState } from "@/lib/ssr/sink";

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
  });

  return router;
};
