import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CONTINENT_LABELS, FR_REGION_CODES, FR_REGION_LABELS, KNOWN_COUNTRY_CODES, countryName } from "@/lib/travelZones";
import { byDistance, zoneInPhrase } from "@/lib/lieuxEnPhrase";
import { LINK, Pick } from "./Phrase";

const REGIONS = FR_REGION_CODES.map((c) => `region:FR-${c}`).sort((a, b) => FR_REGION_LABELS[a.slice(10)].localeCompare(FR_REGION_LABELS[b.slice(10)], "fr"));
const CONTINENTS = Object.keys(CONTINENT_LABELS).map((c) => `continent:${c}`);
/** Une réponse d'un seul mot (« partout en France ») a déjà son choix dans la liste. */
const isWide = (zones: readonly string[]) => zones.length === 1 && ["local", "country:FR", "continent:EU", "world"].includes(zones[0]);

/** « Dans les régions ou pays que je choisis » : jamais de kilomètres, seulement des lieux. */
export default function ZonesPrecises({ zones, saving, onSave }: { zones: string[]; saving: boolean; onSave: (zones: string[]) => void }) {
  const precise = zones.length > 0 && !isWide(zones);
  const [choosing, setChoosing] = useState(false);
  const [draft, setDraft] = useState<string[]>(precise ? zones : []);
  const flip = (z: string) => setDraft((d) => (d.includes(z) ? d.filter((v) => v !== z) : [...d, z]));
  const countries = draft.filter((z) => z.startsWith("country:"));
  const others = KNOWN_COUNTRY_CODES.filter((c) => !draft.includes(`country:${c}`)).map((c) => ({ c, n: countryName(c) })).sort((a, b) => a.n.localeCompare(b.n, "fr"));
  const list = (title: string, items: string[]) => (
    <fieldset className="mt-3">
      <legend className="text-[16px] text-muted-foreground">{title}</legend>
      <div className="-ml-3 flex flex-wrap gap-x-1">{items.map((z) => <Pick key={z} on={draft.includes(z)} disabled={saving} onClick={() => flip(z)} className="text-[17px]">{zoneInPhrase(z)}</Pick>)}</div>
    </fieldset>
  );
  return (
    <div className="w-full" data-ma-page-zones>
      <Pick on={precise || choosing} disabled={saving} onClick={() => setChoosing(!choosing)}>dans les régions ou pays que je choisis</Pick>
      {precise && !choosing && <p className="ml-3">{[...zones].sort(byDistance).map(zoneInPhrase).join(", ")}. <button type="button" className={LINK} onClick={() => setChoosing(true)}>Changer</button></p>}
      {choosing && (
        <div className="ml-3 border-l border-border pl-4">
          {list("Tout près, et en France", ["local", ...REGIONS])}
          {list("Plus loin", [...CONTINENTS, ...countries])}
          <select aria-label="Ajouter un pays" value="" disabled={saving} onChange={(e) => e.target.value && flip(`country:${e.target.value}`)} className="mt-2 min-h-12 w-full max-w-[320px] rounded-md border border-field bg-card px-3 text-[17px]">
            <option value="">Ajouter un pays</option>
            {others.map(({ c, n }) => <option key={c} value={c}>{n}</option>)}
          </select>
          <div className="mt-3"><Button type="button" variant="outline" size="lg" disabled={saving || draft.length === 0} onClick={() => onSave(draft)}>C'est bon</Button></div>
        </div>
      )}
    </div>
  );
}
