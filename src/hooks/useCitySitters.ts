import { useQuery } from "@tanstack/react-query";
import { loadCitySitters, type CitySittersAsk } from "@/lib/citySitters";

/** Gardiens d'une page ville : une seule lecture pour la grille et les visages de l'ouverture (lot VIL8). */
export function useCitySitters({ city, aggregateCities, departmentCode, cityLat, cityLng }: CitySittersAsk) {
  return useQuery({
    queryKey: ["city-sitters-grid", city, departmentCode ?? "", (aggregateCities ?? []).join("|"), cityLat, cityLng],
    queryFn: () => loadCitySitters({ city, aggregateCities, departmentCode, cityLat, cityLng }),
    enabled: !!city,
    staleTime: 5 * 60 * 1000,
  });
}
