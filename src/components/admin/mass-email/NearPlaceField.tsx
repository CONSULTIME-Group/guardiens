/** Lot OUT3 : une commune (annuaire officiel geo.api.gouv.fr) et une distance. */
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { MassEmailFilters } from "./filters.types";

type Near = NonNullable<MassEmailFilters["near"]>;
interface Commune { nom: string; code: string; codeDepartement?: string; centre?: { coordinates: [number, number] } }
export const DISTANCES = [10, 30, 50, 100, 200];

export const NearPlaceField = ({ value, onChange }: { value?: Near; onChange: (near: Near | undefined) => void }) => {
  const [text, setText] = useState(value?.label ?? "");
  const [km, setKm] = useState(value?.km ?? 30);
  const [found, setFound] = useState<Commune[]>([]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const q = text.trim();
    setFailed(false);
    if (q.length < 2 || q === value?.label) { setFound([]); return undefined; }
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`https://geo.api.gouv.fr/communes?${new URLSearchParams({ nom: q, fields: "nom,code,codeDepartement,centre", boost: "population", limit: "6" })}`, { signal: ctrl.signal });
        if (!res.ok) throw new Error(String(res.status));
        setFound((await res.json()) as Commune[]);
      } catch {
        if (!ctrl.signal.aborted) { setFound([]); setFailed(true); }
      }
    }, 300);
    return () => { clearTimeout(timer); ctrl.abort(); };
  }, [text, value?.label]);

  const pick = (c: Commune) => {
    if (!c.centre) return;
    const label = c.codeDepartement ? `${c.nom} (${c.codeDepartement})` : c.nom;
    const [lng, lat] = c.centre.coordinates;
    setText(label);
    setFound([]);
    onChange({ label, lat, lng, km });
  };

  return (
    <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_160px]">
      <div className="space-y-1.5">
        <Label htmlFor="near-city" className="text-base">Ville</Label>
        <Input id="near-city" autoComplete="off" className="h-12 text-base" placeholder="Exemple : Lyon" value={text}
          onChange={(e) => { setText(e.target.value); if (value) onChange(undefined); }} />
        {failed && <p role="status" className="text-sm text-destructive">La liste des communes ne répond pas. Réessayez dans un instant.</p>}
        {found.length > 0 && (
          <ul className="divide-y divide-border rounded-xl border border-border bg-card" aria-label="Communes trouvées">
            {found.map((c) => (
              <li key={c.code}>
                <button type="button" onClick={() => pick(c)} className="min-h-11 w-full px-3 py-2 text-left text-base hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  {c.nom}{c.codeDepartement ? ` (${c.codeDepartement})` : ""}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="near-km" className="text-base">Distance</Label>
        <select id="near-km" value={km} className="h-12 w-full rounded-md border border-input bg-background px-3 text-base"
          onChange={(e) => { const next = Number(e.target.value); setKm(next); if (value) onChange({ ...value, km: next }); }}>
          {DISTANCES.map((d) => <option key={d} value={d}>{d} km</option>)}
        </select>
      </div>
    </div>
  );
};
