/**
 * Lot SORT15 (22/12/2026) : choisir un lieu public. On cherche par nom, on
 * retient une proposition ou on touche la carte. Quand le service de recherche
 * est muet, la saisie à la main (lieu, commune, code postal) prend le relais.
 */
import { useEffect, useRef, useState } from "react";
import OutingMapSlot from "@/components/outings/OutingMapSlot";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { haversineKm } from "@/lib/cityProximity";
import { PLACE_QUERY_MIN, placeAtPoint, searchPlaces, type PlaceHit } from "@/lib/placeSearch";
import { OUTING_PLACE_LABEL_MAX, type OutingDraft } from "@/lib/outings";

/** Au-delà, le point touché n'est plus le lieu choisi : son nom suit la carte. */
const SAME_PLACE_KM = 0.5;

type PlacePatch = Partial<Pick<OutingDraft, "placeLabel" | "city" | "postalCode" | "placeLat" | "placeLng" | "placeNote">>;

interface Props {
  draft: OutingDraft;
  home: { lat: number; lng: number } | null;
  onChange: (patch: PlacePatch) => void;
  error?: string;
  cityError?: string;
}

const OutingPlaceField = ({ draft, home, onChange, error, cityError }: Props) => {
  const chosen = draft.placeLat !== null && draft.placeLng !== null;
  const [query, setQuery] = useState(draft.placeLabel);
  const [hits, setHits] = useState<PlaceHit[]>([]);
  const [state, setState] = useState<"idle" | "searching" | "empty" | "down">("idle");
  const [typing, setTyping] = useState(false);
  const picks = useRef(0);

  useEffect(() => {
    if (!typing || query.trim().length < PLACE_QUERY_MIN) { setHits([]); if (typing) setState("idle"); return; }
    let cancelled = false;
    const timer = setTimeout(() => {
      setState("searching");
      searchPlaces(query, home).then(
        (found) => { if (!cancelled) { setHits(found); setState(found.length ? "idle" : "empty"); } },
        () => { if (!cancelled) { setHits([]); setState("down"); } },
      );
    }, 300);
    return () => { cancelled = true; clearTimeout(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, typing, home?.lat, home?.lng]);

  const choose = (hit: PlaceHit) => {
    picks.current += 1;
    setTyping(false); setHits([]); setState("idle"); setQuery(hit.name);
    onChange({ placeLabel: hit.name, city: hit.city, postalCode: hit.postalCode, placeLat: hit.lat, placeLng: hit.lng });
  };

  const type = (value: string) => {
    setTyping(true); setQuery(value);
    // Un autre texte est un autre lieu : le point précédent s'efface.
    onChange({ placeLabel: value, placeLat: null, placeLng: null });
  };

  const pick = async (lat: number, lng: number) => {
    const turn = ++picks.current;
    const label = draft.placeLabel.trim();
    const moved = chosen && haversineKm(draft.placeLat!, draft.placeLng!, lat, lng) > SAME_PLACE_KM;
    setTyping(false); setHits([]);
    onChange({ placeLat: lat, placeLng: lng });
    let at: PlaceHit | null = null;
    try { at = await placeAtPoint(lat, lng); } catch { setState("down"); }
    if (turn !== picks.current || !at) return;
    const name = !label || moved ? at.name : label;
    setState("idle"); setQuery(name);
    onChange({ placeLabel: name, city: at.city, postalCode: at.postalCode });
  };

  const manual = state === "down" || (chosen && !draft.city.trim()) || !!cityError;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2">
        <Label htmlFor="outing-placeLabel" className="text-sm font-semibold">Où se retrouve-t-on ?</Label>
        <Input id="outing-placeLabel" value={query} maxLength={OUTING_PLACE_LABEL_MAX} placeholder="Un lieu, une rue, une commune" autoComplete="off"
          onChange={(e) => type(e.target.value)} aria-invalid={!!error} aria-describedby={error ? "outing-placeLabel-error" : "outing-place-help"} className="h-12 text-base" />
        {error && <p id="outing-placeLabel-error" role="alert" className="text-sm font-medium text-destructive">{error}</p>}
      </div>

      {hits.length > 0 && (
        <ul className="overflow-hidden rounded-xl border border-border bg-card" aria-label="Lieux trouvés" data-testid="outing-place-hits">
          {hits.map((h) => (
            <li key={`${h.name}-${h.lat}-${h.lng}`} className="border-b border-border last:border-b-0">
              <button type="button" onClick={() => choose(h)} className="flex min-h-12 w-full flex-col items-start justify-center px-3.5 py-2 text-left hover:bg-accent/30">
                <span className="text-[15px] font-semibold">{h.name}</span>
                <span className="text-sm text-muted-foreground">{[h.postalCode, h.city].filter(Boolean).join(" ")}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="sr-only" role="status">{hits.length > 0 ? `${hits.length} lieux trouvés` : ""}</p>
      {state === "empty" && <p className="text-sm leading-relaxed text-muted-foreground">Gardez ce nom, et touchez la carte à l'endroit du rendez-vous.</p>}
      {state === "down" && <p role="status" className="text-sm leading-relaxed text-muted-foreground">La recherche de lieux fait une pause : indiquez la commune ci-dessous.</p>}

        <OutingMapSlot
          points={chosen ? [{ id: "lieu", lat: draft.placeLat!, lng: draft.placeLng!, exact: true, label: draft.placeLabel || "Lieu choisi" }] : []}
          center={home ? [home.lat, home.lng] : undefined}
          height={230}
          onPick={pick}
          label="Carte du lieu de rendez-vous"
        />
      <p id="outing-place-help" className="text-sm leading-relaxed text-muted-foreground">Touchez la carte pour placer le point au bon endroit.</p>
      {chosen && draft.city && (
        <p className="text-[15px]" data-testid="outing-place-chosen"><b className="font-semibold">{draft.placeLabel}</b>, {[draft.postalCode, draft.city].filter(Boolean).join(" ")}</p>
      )}

      {manual && (
        <div className="grid grid-cols-[1fr_120px] gap-3">
          <div className="flex flex-col gap-2">
            <Label htmlFor="outing-city" className="text-sm font-semibold">Commune</Label>
            <Input id="outing-city" value={draft.city} onChange={(e) => onChange({ city: e.target.value })} className="h-12 text-base" autoComplete="address-level2" />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="outing-postal" className="text-sm font-semibold">Code postal</Label>
            <Input id="outing-postal" value={draft.postalCode} inputMode="numeric" maxLength={10} onChange={(e) => onChange({ postalCode: e.target.value })} className="h-12 text-base" autoComplete="postal-code" />
          </div>
          {cityError && <p role="alert" className="col-span-2 text-sm font-medium text-destructive">{cityError}</p>}
        </div>
      )}

      <div className="flex flex-col gap-2">
        <Label htmlFor="outing-placeNote" className="text-sm font-semibold">Un repère pour se trouver (facultatif)</Label>
        <Input id="outing-placeNote" value={draft.placeNote} maxLength={60} placeholder="Devant la fontaine" onChange={(e) => onChange({ placeNote: e.target.value })} className="h-12 text-base" />
      </div>
    </div>
  );
};

export default OutingPlaceField;
