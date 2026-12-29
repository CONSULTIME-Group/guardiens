/**
 * Lot ACC1 : « Je vis à … », la commune se choisit dans la liste officielle (geo.api.gouv.fr), par son
 * nom ou son code postal. Hors de France : ville et code postal libres, avec le pays.
 */
import { useEffect, useId, useRef, useState } from "react";
import { placeKey } from "@/lib/frenchPlaceHint";

export interface Place { city: string; postalCode: string }
interface Commune { nom: string; codesPostaux?: string[]; population?: number }
const MAX = 6;

/** Une commune à plusieurs codes (Lyon) propose chacun d'eux ; le code tapé passe devant. */
export function toPlaces(list: Commune[], typed: string): Place[] {
  const code = typed.trim();
  return list.flatMap((c) => (c.codesPostaux ?? []).filter((p) => !/^\d+$/.test(code) || p.startsWith(code)).map((p) => ({ city: c.nom, postalCode: p }))).slice(0, MAX * 2);
}

export async function searchPlaces(typed: string, signal?: AbortSignal): Promise<Place[]> {
  const q = typed.trim();
  const byCode = /^\d{5}$/.test(q);
  if (!byCode && (q.length < 2 || /^\d+$/.test(q))) return [];
  const params = new URLSearchParams({ ...(byCode ? { codePostal: q } : { nom: q, boost: "population" }), fields: "nom,codesPostaux,population", limit: String(MAX) });
  const res = await fetch(`https://geo.api.gouv.fr/communes?${params}`, { signal });
  if (!res.ok) throw new Error(`geo ${res.status}`);
  return toPlaces((await res.json()) as Commune[], q);
}

export function CommuneField({ value, onChange, missing }: { value: Place; onChange: (p: Place) => void; missing?: boolean }) {
  const [text, setText] = useState(value.city);
  const [places, setPlaces] = useState<Place[]>([]);
  const [active, setActive] = useState(-1);
  const [failed, setFailed] = useState(false);
  const id = useId();
  const chosen = useRef(value.city);

  useEffect(() => { if (value.city && value.city !== chosen.current) { chosen.current = value.city; setText(value.city); } }, [value.city]);
  useEffect(() => {
    if (text === chosen.current && value.postalCode) { setPlaces([]); return; }
    const ctrl = new AbortController();
    const timer = setTimeout(() => {
      searchPlaces(text, ctrl.signal).then((p) => { setPlaces(p); setActive(-1); setFailed(false); }).catch(() => { if (!ctrl.signal.aborted) { setPlaces([]); setFailed(true); } });
    }, 250);
    return () => { clearTimeout(timer); ctrl.abort(); };
  }, [text, value.postalCode]);

  const pick = (p: Place) => { chosen.current = p.city; setText(p.city); setPlaces([]); setActive(-1); onChange(p); };
  const typed = (v: string) => {
    setText(v);
    if (value.postalCode) onChange({ city: "", postalCode: "" });
  };
  // Le nom exact tapé, sans choisir dans la liste : une seule commune répond, elle est prise.
  const settle = () => {
    const same = places.filter((p) => placeKey(p.city) === placeKey(text) || p.postalCode === text.trim());
    if (same.length === 1) pick(same[0]);
  };
  return (
    <span className="relative inline-block max-w-full align-baseline">
      <input type="text" className="acc-word" style={{ width: "min(100%, 230px)" }} value={text} placeholder="votre commune" aria-label="Votre commune, ou son code postal" autoComplete="address-level2"
        role="combobox" aria-expanded={places.length > 0} aria-controls={`${id}-l`} aria-autocomplete="list" aria-activedescendant={active >= 0 ? `${id}-${active}` : undefined}
        data-missing={missing ? "true" : undefined} aria-invalid={missing || undefined}
        onChange={(e) => typed(e.target.value)} onBlur={() => setTimeout(settle, 150)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && places.length) { e.preventDefault(); setActive((a) => (a + 1) % places.length); }
          else if (e.key === "ArrowUp" && places.length) { e.preventDefault(); setActive((a) => (a <= 0 ? places.length - 1 : a - 1)); }
          else if (e.key === "Enter" && places.length) { e.preventDefault(); pick(places[Math.max(active, 0)]); }
          else if (e.key === "Escape") setPlaces([]);
        }} />
      {places.length > 0 && (
        <span id={`${id}-l`} role="listbox" aria-label="Communes proposées" className="acc-places absolute left-0 top-full z-20 mt-1 block w-[290px] max-w-[84vw]">
          {places.map((p, i) => (
            <button key={`${p.city}-${p.postalCode}`} id={`${id}-${i}`} type="button" role="option" aria-selected={i === active} tabIndex={-1}
              onMouseDown={(e) => e.preventDefault()} onClick={() => pick(p)}>{p.city} <span style={{ color: "var(--acc-mut)" }}>{p.postalCode}</span></button>
          ))}
        </span>
      )}
      {failed && <span role="status" className="block text-[15px] leading-snug" style={{ fontFamily: "Outfit, sans-serif" }}>La liste des communes ne répond pas. Réessayez dans un instant.</span>}
    </span>
  );
}
