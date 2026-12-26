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

export interface HomeOrigin { lat: number; lng: number; city?: string | null }

export function HomeProximitySearch({ onLocated, tone = "dark" }: { onLocated: (origin: HomeOrigin, answer: CityAnswer) => void; tone?: "dark" | "light" }) {
  const [city, setCity] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const value = city.trim().slice(0, 100);
    if (value.length < 2) return;
    setLoading(true);
    setMessage("");
    void trackEvent("home_city_submitted", { metadata: { city_length: value.length } });
    const geo = await geocodeCity(value, "France");
    if (!geo) {
      setMessage("Précisez votre ville pour voir les membres disponibles autour de vous.");
      setLoading(false);
      return;
    }
    const origin = { lat: Number(geo.lat.toFixed(2)), lng: Number(geo.lng.toFixed(2)), city: value };
    // Lot VILLE1 : la réponse complète s'affiche sous le hero (CityAnswerSection).
    const answer = await loadCityAnswer(cityTitleCase(value), origin.lat, origin.lng).catch(() => null);
    if (answer) onLocated(origin, answer);
    else setMessage("Les disponibilités de votre secteur seront bientôt visibles.");
    setLoading(false);
  };

  return (
    <div className={tone === "light" ? "mt-1 w-full max-w-md" : "mt-2 max-w-md"}>
      <form onSubmit={submit} className="flex gap-2" aria-label="Disponibilités autour de votre ville">
        <Input
          value={city}
          onChange={(event) => setCity(event.target.value)}
          placeholder="Votre ville"
          aria-label="Votre ville"
          maxLength={100}
          className={tone === "light" ? "h-12 border-border bg-card text-base text-foreground placeholder:text-muted-foreground" : "h-12 border-primary-foreground/45 bg-background/90 text-base text-foreground placeholder:text-muted-foreground"}
        />
        {/* Lot LIS5 : « Voir » au lavis de sauge peint, comme la maquette retenue du hero (allure « pinceau »). */}
        <Button type="submit" variant="secondary" size="sm" {...lavisProps()} data-look-hero-voir className="h-12 bg-secondary px-5 text-secondary-foreground disabled:bg-secondary disabled:text-secondary-foreground disabled:opacity-60" disabled={loading || city.trim().length < 2}>
          {loading ? "Recherche" : "Voir"}
        </Button>
      </form>
      {message && <p className={tone === "light" ? "mt-2 text-sm text-foreground" : "mt-2 w-fit rounded-xl bg-black/55 px-3 py-2 text-sm text-primary-foreground"} aria-live="polite">{message}</p>}
    </div>
  );
}