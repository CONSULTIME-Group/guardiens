/** Lot VIL8 : les nombres d'une ville, lus une seule fois pour les blocs qui s'en servent. */
import { useQuery } from "@tanstack/react-query";
import { loadCityAnswer, type CityAnswer } from "@/lib/cityAnswer";

export function useCityAnswer(slug: string, city: string, lat: number | null, lng: number | null): CityAnswer | null {
  const { data = null } = useQuery({
    queryKey: ["city-other-ways", slug],
    enabled: lat !== null && lng !== null,
    staleTime: 5 * 60 * 1000,
    queryFn: () => loadCityAnswer(city, Number(lat!.toFixed(2)), Number(lng!.toFixed(2))),
  });
  return data;
}
