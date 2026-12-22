/**
 * Lot BAL2 (22/12/2026, maquettes « Balades, ouvrir la bonne porte ») : « La
 * balade préférée de … » en version courte, premier écran de « Racontez la
 * journée ». Le départ, la durée, une phrase ; distance, laisse et parcours
 * restent dans la version complète (DogWalkCard). Mêmes règles que walk_save_dog.
 */
import { Suspense, useEffect, useState } from "react";
import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import { useKeysEnabled } from "@/hooks/useKeysGrades";
import { geocodeCity } from "@/lib/geocode";
import { cityOf } from "@/lib/cityGrammar";
import { formatCityLabel } from "@/lib/cityLabel";
import {
  WALK_BODY_MAX, WALK_DURATIONS, fetchStartPlaces, walkDurationLabel,
  type DogWalkDraft, type DogWalkError, type WalkStartPlace,
} from "@/lib/walks";

const WalkStartMap = lazy(() => import("@/components/walks/WalkStartMap"), "WalkStartMap");
const PLACES_SHOWN = 5;
const Q = "text-[17px] font-semibold text-foreground";

/** Rien n'est commencé : la question se passe sans rien dire. */
export const dogWalkEmpty = (d: DogWalkDraft): boolean =>
  d.startLat == null && !d.startLabel.trim() && d.durationMin == null && !d.body.trim();

function Choice({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick}
      className={`min-h-12 rounded-full border px-4 text-left text-[15px] transition-colors ${on ? "border-primary bg-primary/10 font-semibold text-primary" : "border-border bg-card text-foreground hover:border-primary/50"}`}>
      {children}
    </button>
  );
}

export function DogWalkMap({ draft, height }: { draft: DogWalkDraft; height: number }) {
  if (draft.startLat == null || draft.startLng == null) return null;
  const point: [number, number] = [draft.startLat, draft.startLng];
  return (
    <Suspense fallback={<div className="rounded-xl bg-muted" style={{ height }} />}>
      <WalkStartMap key={point.join()} center={point} point={point} height={height} label={`Départ : ${draft.startLabel}`} />
    </Suspense>
  );
}

interface Props {
  city: string;
  draft: DogWalkDraft;
  onChange: (patch: Partial<DogWalkDraft>) => void;
  errors: DogWalkError[];
  serverError: string | null;
  /** Commune du guide où partager la balade ; null sans guide proche. */
  guideCity: string | null;
  /** Téléphone : la carte du départ choisi se montre ici ; ordinateur : dans l'aperçu. */
  showMap: boolean;
  /** Proposé dès qu'il manque quelque chose : la question se passe sans balade. */
  onSkip: () => void;
}

export default function DogWalkQuestion({ city, draft, onChange, errors, serverError, guideCity, showMap, onSkip }: Props) {
  const keys = useKeysEnabled();
  const [places, setPlaces] = useState<WalkStartPlace[]>([]);
  const [all, setAll] = useState(false);
  const [other, setOther] = useState(false);
  const [center, setCenter] = useState<[number, number] | null>(null);

  useEffect(() => {
    let alive = true;
    void fetchStartPlaces(city).then((list) => {
      if (!alive) return;
      setPlaces(list);
      if (list.length === 0) setOther(true);
    });
    return () => { alive = false; };
  }, [city]);

  useEffect(() => {
    if (!other || center) return;
    if (places[0]) { setCenter([places[0].latitude, places[0].longitude]); return; }
    let alive = true;
    void geocodeCity(city).then((g) => { if (alive && g) setCenter([g.lat, g.lng]); });
    return () => { alive = false; };
  }, [other, center, places, city]);

  return (
    <div className="space-y-6" data-testid="story-dog-walk">
      <fieldset aria-invalid={errors.includes("start")} className="space-y-2">
        <legend className={`mb-2 ${Q}`}>D'où partez-vous ?</legend>
        {showMap && !other && <DogWalkMap draft={draft} height={170} />}
        <div className="flex flex-wrap gap-2">
          {(all ? places : places.slice(0, PLACES_SHOWN)).map((p) => (
            <Choice key={p.id} on={!other && draft.startPlaceId === p.id}
              onClick={() => { setOther(false); onChange({ startPlaceId: p.id, startLabel: p.name, startLat: p.latitude, startLng: p.longitude }); }}>
              {p.name}
            </Choice>
          ))}
          {places.length > 0 && (
            <Choice on={other} onClick={() => { setOther(true); onChange({ startPlaceId: null, startLabel: "", startLat: null, startLng: null }); }}>Un autre lieu</Choice>
          )}
        </div>
        {!all && places.length > PLACES_SHOWN && (
          <button type="button" className="min-h-11 text-[15px] font-semibold text-primary" onClick={() => setAll(true)}>Voir tous les lieux</button>
        )}
        {other && (
          <div className="space-y-2">
            <label className="flex flex-col gap-1.5 text-[15px] font-semibold">
              Le nom du lieu
              <input type="text" maxLength={80} value={draft.startLabel} placeholder="Parking, place, entrée d'un chemin"
                onChange={(e) => onChange({ startPlaceId: null, startLabel: e.target.value })}
                className="min-h-12 rounded-xl border border-border bg-card px-3 text-base font-normal" />
            </label>
            <p className="text-sm text-muted-foreground">Touchez la carte pour placer le départ : un lieu public, à plus de 300 m de chez vous.</p>
            {center && (
              <Suspense fallback={<div className="h-[200px] rounded-xl bg-muted" />}>
                <WalkStartMap center={center} height={200} onPick={(lat, lng) => onChange({ startLat: lat, startLng: lng })}
                  point={draft.startLat != null && draft.startLng != null ? [draft.startLat, draft.startLng] : null} />
              </Suspense>
            )}
          </div>
        )}
        {errors.includes("start") && <p className="text-sm text-destructive">Choisissez le lieu de départ{other ? ", son nom et son point sur la carte" : ""}.</p>}
      </fieldset>

      <fieldset aria-invalid={errors.includes("duration")}>
        <legend className={`mb-2 ${Q}`}>Combien de temps ?</legend>
        <div className="flex flex-wrap gap-2">
          {WALK_DURATIONS.map((d) => (
            <Choice key={d} on={draft.durationMin === d} onClick={() => onChange({ durationMin: draft.durationMin === d ? null : d })}>{walkDurationLabel(d)}</Choice>
          ))}
        </div>
        {errors.includes("duration") && <p className="mt-1 text-sm text-destructive">Choisissez une durée.</p>}
      </fieldset>

      <label className={`flex flex-col gap-2 ${Q}`}>
        Ce qu'il faut savoir
        <textarea rows={3} maxLength={WALK_BODY_MAX} value={draft.body} onChange={(e) => onChange({ body: e.target.value })}
          placeholder="Le tour du parc, le coin où l'on s'arrête, ce qui fait tirer sur la laisse."
          aria-invalid={errors.includes("body")} data-testid="story-walk-body"
          className="rounded-xl border border-border bg-card px-4 py-3 text-base font-normal leading-relaxed" />
        {errors.includes("body") && <span className="text-sm font-normal text-destructive">Ajoutez une phrase, 20 caractères au moins.</span>}
      </label>

      {guideCity && (
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-card p-4 text-base leading-snug">
          <input type="checkbox" checked={draft.shareInGuide} onChange={(e) => onChange({ shareInGuide: e.target.checked })} className="mt-0.5 h-6 w-6 shrink-0 accent-primary" data-testid="story-walk-share" />
          <span>
            <strong className="font-semibold">La partager aussi dans le guide {cityOf(formatCityLabel(guideCity))}</strong>
            <span className="mt-1 block text-sm text-muted-foreground">Relue par l'équipe, puis lue par tous, détachée de votre annonce.{keys.enabled ? " +10 points." : ""}</span>
          </span>
        </label>
      )}
      {serverError && <p role="alert" className="text-[15px] text-destructive">{serverError}</p>}
      {(errors.length > 0 || serverError) && (
        <button type="button" onClick={onSkip} className="min-h-11 text-[15px] font-semibold text-primary underline underline-offset-4" data-testid="story-walk-skip">Passer cette question</button>
      )}
    </div>
  );
}
