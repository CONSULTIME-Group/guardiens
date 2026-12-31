import { FormEvent, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { geocodeCity } from "@/lib/geocode";
import { loadCityAnswer, type CityAnswer } from "@/lib/cityAnswer";
import { trackEvent } from "@/lib/analytics";
import { lavisProps } from "@/lib/lookPreview";

/** « saint-malo » devient « Saint-Malo », « l'isle-adam » devient « L'Isle-Adam ». */
export const cityTitleCase = (city: string) =>
  city.trim().replace(/\s+/g, " ").toLocaleLowerCase("fr").replace(/(^|[\s'’-])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toLocaleUpperCase("fr"))
    // Les petits mots de liaison restent en minuscules au milieu du nom (« Aix-en-Provence », « Saint-Cyr-au-Mont-d'Or »).
    // Sans assertion arrière : Safari iOS avant 16.4 refuse d'analyser le fichier entier (lot REC1).
    .replace(/([\s-])(En|De|Du|Des|La|Le|Les|Sur|Sous|Lès|Au|Aux|Et)(?=[\s-])/g, (_m, sep: string, word: string) => sep + word.toLocaleLowerCase("fr"))
    .replace(/([\s-])([DL])(?=['’])/g, (_m, sep: string, letter: string) => sep + letter.toLowerCase());

/** Lot HOME18 : « 69005 » s'affiche « Lyon », « 69005 Lyon » aussi. Sans réponse, la saisie reste telle quelle. */
export async function placeName(value: string): Promise<string> {
  const named = value.replace(/(^|\s)\d{5}(?=\s|$)/g, " ").trim();
  if (named || !/^\d{5}$/.test(value)) return named || value;
  try {
    const towns = await (await fetch(`https://geo.api.gouv.fr/communes?codePostal=${value}&fields=nom,population`, { signal: AbortSignal.timeout(2500) })).json() as { nom: string; population?: number }[];
    return [...towns].sort((a, b) => (b.population ?? 0) - (a.population ?? 0))[0]?.nom ?? value;
  } catch {
    return value;
  }
}

export interface HomeOrigin { lat: number; lng: number; city?: string | null; /** Saisie d'origine quand elle porte un code postal. */ asked?: string }

export function HomeProximitySearch({ label, onLocated }: { label: string; onLocated: (origin: HomeOrigin, answer: CityAnswer) => void }) {
  const [city, setCity] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const value = city.trim().slice(0, 100);
    if (value.length < 2) {
      setMessage("Écrivez le nom de votre ville.");
      return;
    }
    setLoading(true);
    setMessage("");
    void trackEvent("home_city_submitted", { metadata: { city_length: value.length } });
    const geo = await geocodeCity(value, "France");
    if (!geo) {
      setMessage("Cette ville ne se trouve pas. Vérifiez son nom, puis réessayez.");
      setLoading(false);
      return;
    }
    const town = await placeName(value);
    const origin = { lat: Number(geo.lat.toFixed(2)), lng: Number(geo.lng.toFixed(2)), city: town, asked: /\d{5}/.test(value) ? value : undefined };
    // Lot VILLE1 : la réponse complète s'affiche sous le hero (CityAnswerSection).
    const answer = await loadCityAnswer(cityTitleCase(town), origin.lat, origin.lng).catch(() => null);
    if (answer) onLocated(origin, answer);
    else setMessage("La réponse n'a pas pu s'afficher. Réessayez dans un instant.");
    setLoading(false);
  };

  return (
    <div className="w-full md:w-auto">
      <form onSubmit={submit} className="flex flex-wrap items-center gap-x-4 gap-y-2 md:justify-end">
        <label htmlFor="home-city" className="w-full font-body text-[17px] font-semibold text-foreground max-[350px]:mb-2 md:w-auto md:text-[19px]">{label}</label>
        <Input
          id="home-city"
          autoComplete="address-level2"
          value={city}
          onChange={(event) => setCity(event.target.value)}
          placeholder="Votre ville"
          maxLength={100}
          className="h-12 w-auto min-w-0 flex-1 rounded-xl border-foreground/50 bg-card text-base text-foreground placeholder:text-muted-foreground md:w-[240px] md:flex-none md:text-base"
        />
        {/* Lot LIS5 : « Voir » au lavis de sauge peint, comme la maquette retenue du hero (allure « pinceau »). */}
        <Button type="submit" variant="secondary" size="sm" {...lavisProps()} data-look-hero-voir className="h-12 bg-secondary px-5 text-secondary-foreground disabled:bg-secondary disabled:text-secondary-foreground disabled:opacity-60" disabled={loading}>
          {loading ? "Recherche" : "Voir"}
        </Button>
      </form>
      {message && <p className="mt-2 text-base text-foreground md:text-right" role="status">{message}</p>}
    </div>
  );
}