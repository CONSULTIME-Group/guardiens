import type { ReactElement } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

/**
 * Lot SSR-B : les pages publiques lisent leurs données par useQuery. Un rendu de test les
 * place sous un QueryClient neuf (aucune reprise, aucun cache d'un test à l'autre).
 */
export function withQueryClient(ui: ReactElement): ReactElement {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  return <QueryClientProvider client={client}>{ui}</QueryClientProvider>;
}
