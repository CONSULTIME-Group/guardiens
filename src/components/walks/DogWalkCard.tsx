/**
 * Lot CLE5b1 (09/12/2026) : « La balade préférée de {chien} », côté
 * propriétaire, dans « Publier une annonce » (étape des animaux). Attachée au
 * logement, reprise à chaque annonce. Départ choisi dans les lieux du guide de
 * la commune, sinon posé sur la carte. Enregistrement par walk_save_dog.
 */
import { Suspense, useEffect, useMemo, useState } from "react";
import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import { Button } from "@/components/ui/button";
import { useKeysEnabled } from "@/hooks/useKeysGrades";
import { geocodeCity } from "@/lib/geocode";
import { trackEvent } from "@/lib/analytics";
import {
  WALK_BODY_MAX,
  WALK_DISTANCE_BANDS,
  WALK_DISTANCE_LABELS,
  WALK_DURATIONS,
  WALK_FOREST_LEASH_NOTE,
  WALK_LEASHES,
  WALK_LEASH_LABELS,
  WALK_SHAPES,
  WALK_SHAPE_LABELS,
  draftFromWalk,
  dogWalkErrors,
  dogWalkPayload,
  fetchPropertyWalk,
  fetchStartPlaces,
  saveDogWalk,
  walkDurationLabel,
  walkErrorMessage,
  walkPlaceSubLabel,
  type DogWalkDraft,
  type DogWalkError,
  type PropertyWalk,
  type WalkStartPlace,
} from "@/lib/walks";

const WalkStartMap = lazy(() => import("@/components/walks/WalkStartMap"), "WalkStartMap");

const PLACES_SHOWN = 5;

function Chip({ selected, onClick, children, testId }: { selected: boolean; onClick: () => void; children: React.ReactNode; testId?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      data-testid={testId}
      className={`min-h-11 rounded-full border px-4 text-sm transition-colors ${
        selected ? "border-primary bg-primary/10 text-foreground" : "border-border bg-card text-foreground hover:border-primary/50"
      }`}
    >
      {children}
    </button>
  );
}

interface Props {
  propertyId: string;
  dogName: string;
  city: string;
  departementCode?: string | null;
  /** Lot BAL2 : formulaire ouvert d'emblée (reprise d'une balade à préciser). */
  startOpen?: boolean;
  onSaved?: () => void;
}

export default function DogWalkCard({ propertyId, dogName, city, departementCode, startOpen = false, onSaved }: Props) {
  const keys = useKeysEnabled();
  const [walk, setWalk] = useState<PropertyWalk | null>(null);
  const [draft, setDraft] = useState<DogWalkDraft>(() => draftFromWalk(null));
  const [places, setPlaces] = useState<WalkStartPlace[]>([]);
  const [showAllPlaces, setShowAllPlaces] = useState(false);
  const [otherPlace, setOtherPlace] = useState(false);
  const [center, setCenter] = useState<[number, number] | null>(null);
  const [open, setOpen] = useState(startOpen);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<DogWalkError[]>([]);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    void fetchPropertyWalk(propertyId).then((w) => {
      if (!alive) return;
      setWalk(w);
      setDraft(draftFromWalk(w));
    });
    return () => { alive = false; };
  }, [propertyId]);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    void fetchStartPlaces(city).then((list) => {
      if (!alive) return;
      setPlaces(list);
      if (list.length === 0) setOtherPlace(true);
    });
    return () => { alive = false; };
  }, [open, city]);

  useEffect(() => {
    if (!otherPlace || center) return;
    if (draft.startLat != null && draft.startLng != null) { setCenter([draft.startLat, draft.startLng]); return; }
    if (places[0]) { setCenter([places[0].latitude, places[0].longitude]); return; }
    void geocodeCity(city).then((g) => { if (g) setCenter([g.lat, g.lng]); });
  }, [otherPlace, center, places, city, draft.startLat, draft.startLng]);

  const shownPlaces = useMemo(() => (showAllPlaces ? places : places.slice(0, PLACES_SHOWN)), [places, showAllPlaces]);
  const set = (patch: Partial<DogWalkDraft>) => { setDraft((d) => ({ ...d, ...patch })); setServerError(null); };

  const openForm = () => {
    setOpen(true);
    try { void trackEvent("dog_walk_opened", { metadata: { source: "create_sit", existing: !!walk } }); } catch { /* mesure facultative */ }
  };

  const pickPlace = (p: WalkStartPlace) => {
    setOtherPlace(false);
    set({ startPlaceId: p.id, startLabel: p.name, startLat: p.latitude, startLng: p.longitude });
  };

  const save = async () => {
    const found = dogWalkErrors(draft);
    setErrors(found);
    if (found.length > 0) return;
    setSaving(true);
    setServerError(null);
    try {
      const saved = await saveDogWalk(propertyId, dogWalkPayload(draft, city, departementCode));
      setWalk(saved);
      setDraft(draftFromWalk(saved));
      setOpen(false);
      onSaved?.();
      try {
        void trackEvent("dog_walk_saved", { metadata: { shared: draft.shareInGuide, start_from_guide: !!draft.startPlaceId } });
      } catch { /* mesure facultative */ }
    } catch (e) {
      setServerError(walkErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const title = `La balade préférée de ${dogName}`;

  if (!open) {
    return (
      <section className="rounded-2xl border border-border bg-card p-4 md:p-5" data-testid="dog-walk-card">
        <h3 className="font-heading text-base font-semibold">{title}</h3>
        {walk ? (
          <>
            <p className="mt-1 text-sm text-foreground">
              Départ : {walk.start_label} · {walkDurationLabel(walk.duration_min)}
              {walk.share_in_guide ? " · partagée dans le guide de " + walk.city : ""}
            </p>
            <Button type="button" variant="outline" className="mt-3 min-h-11" onClick={openForm} data-testid="dog-walk-edit">
              Modifier la balade
            </Button>
          </>
        ) : (
          <>
            <p className="mt-1 text-sm text-muted-foreground">
              Votre gardien la retrouve dans l'annonce et le guide de la maison. Elle l'aide à prendre ses repères dès le premier jour.
            </p>
            <Button type="button" variant="outline" className="mt-3 min-h-11" onClick={openForm} data-testid="dog-walk-open">
              Ajouter sa balade
            </Button>
          </>
        )}
      </section>
    );
  }

  return (
    <section className="space-y-5 rounded-2xl border border-border bg-card p-4 md:p-5" data-testid="dog-walk-form">
      <header className="space-y-1">
        <h3 className="font-heading text-lg font-semibold">{title}</h3>
        <p className="text-sm text-muted-foreground">
          Votre gardien la retrouve dans l'annonce et le guide de la maison. Elle l'aide à prendre ses repères dès le premier jour.
        </p>
      </header>

      <fieldset className="space-y-2" aria-invalid={errors.includes("start")}>
        <legend className="mb-2 text-sm font-semibold">
          {places.length > 0 ? `Le départ, un lieu du guide de ${city}` : "Le départ, un lieu public"}
        </legend>
        {shownPlaces.map((p) => {
          const checked = draft.startPlaceId === p.id && !otherPlace;
          return (
            <label
              key={p.id}
              className={`flex min-h-[52px] cursor-pointer items-center gap-3 rounded-xl border px-4 py-2 ${checked ? "border-primary bg-primary/10" : "border-border bg-card"}`}
            >
              <input type="radio" name={`dog-walk-start-${propertyId}`} checked={checked} onChange={() => pickPlace(p)} className="h-5 w-5 accent-primary" />
              <span className="flex flex-col">
                <span className="text-sm font-semibold">{p.name}</span>
                <span className="text-xs text-muted-foreground">{walkPlaceSubLabel(p)}</span>
              </span>
            </label>
          );
        })}
        {places.length > PLACES_SHOWN && !showAllPlaces && (
          <button type="button" className="min-h-11 text-sm font-semibold text-primary" onClick={() => setShowAllPlaces(true)}>
            Voir les {places.length - PLACES_SHOWN} autres lieux
          </button>
        )}
        {places.length > 0 && (
          <button
            type="button"
            className="min-h-11 text-sm font-semibold text-primary"
            onClick={() => { setOtherPlace(true); set({ startPlaceId: null, startLabel: "", startLat: null, startLng: null }); }}
            data-testid="dog-walk-other-place"
          >
            Un autre lieu public
          </button>
        )}
        {otherPlace && (
          <div className="space-y-2">
            <label className="flex flex-col gap-1 text-sm font-semibold">
              Le nom du lieu
              <input
                type="text"
                value={draft.startLabel}
                maxLength={80}
                onChange={(e) => set({ startLabel: e.target.value })}
                placeholder="Parking, place, entrée d'un chemin"
                className="min-h-12 rounded-xl border border-border bg-background px-3 text-base font-normal"
              />
            </label>
            <p className="text-xs text-muted-foreground">Touchez la carte pour placer le départ.</p>
            {center && (
              <Suspense fallback={<div className="h-[200px] rounded-xl bg-muted" />}>
                <WalkStartMap
                  center={center}
                  point={draft.startLat != null && draft.startLng != null ? [draft.startLat, draft.startLng] : null}
                  onPick={(lat, lng) => set({ startLat: lat, startLng: lng })}
                  height={200}
                />
              </Suspense>
            )}
          </div>
        )}
        {errors.includes("start") && <p className="text-sm text-destructive">Choisissez le point de départ de la balade.</p>}
      </fieldset>

      <fieldset aria-invalid={errors.includes("duration")}>
        <legend className="mb-2 text-sm font-semibold">Durée</legend>
        <div className="flex flex-wrap gap-2">
          {WALK_DURATIONS.map((d) => (
            <Chip key={d} selected={draft.durationMin === d} onClick={() => set({ durationMin: d })} testId={`dog-walk-duration-${d}`}>
              {walkDurationLabel(d)}
            </Chip>
          ))}
        </div>
        {errors.includes("duration") && <p className="mt-1 text-sm text-destructive">Choisissez une durée.</p>}
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold">Distance, à peu près</legend>
        <div className="flex flex-wrap gap-2">
          {WALK_DISTANCE_BANDS.map((b) => (
            <Chip key={b} selected={draft.distanceBand === b} onClick={() => set({ distanceBand: draft.distanceBand === b ? null : b })}>
              {WALK_DISTANCE_LABELS[b]}
            </Chip>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold">Le parcours</legend>
        <div className="flex flex-wrap gap-2">
          {WALK_SHAPES.map((s) => (
            <Chip key={s} selected={draft.shape === s} onClick={() => set({ shape: draft.shape === s ? null : s })}>
              {WALK_SHAPE_LABELS[s]}
            </Chip>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-semibold">{dogName}</legend>
        <div className="flex flex-wrap gap-2">
          {WALK_LEASHES.map((l) => (
            <Chip key={l} selected={draft.leash === l} onClick={() => set({ leash: l })}>
              {WALK_LEASH_LABELS[l]}
            </Chip>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">{WALK_FOREST_LEASH_NOTE} La balade le rappelle d'elle-même.</p>
        <label className="flex min-h-11 items-center gap-3 text-sm">
          <input type="checkbox" checked={draft.water} onChange={(e) => set({ water: e.target.checked })} className="h-5 w-5 accent-primary" />
          Point d'eau sur le parcours
        </label>
        <label className="flex min-h-11 items-center gap-3 text-sm">
          <input type="checkbox" checked={draft.shade} onChange={(e) => set({ shade: e.target.checked })} className="h-5 w-5 accent-primary" />
          De l'ombre une bonne partie du chemin
        </label>
      </fieldset>

      <label className="flex flex-col gap-1 text-sm font-semibold">
        Ce qu'il faut savoir
        <textarea
          rows={3}
          value={draft.body}
          maxLength={WALK_BODY_MAX}
          onChange={(e) => set({ body: e.target.value })}
          placeholder={`Le tour du parc, là où ${dogName} aime s'arrêter, ce qui le fait tirer.`}
          className="rounded-xl border border-border bg-background px-3 py-2 text-base font-normal leading-relaxed"
          aria-invalid={errors.includes("body")}
        />
        <span className="text-xs font-normal text-muted-foreground">Une ou deux phrases. Les numéros et les liens sont retirés à l'enregistrement.</span>
        {errors.includes("body") && <span className="text-sm font-normal text-destructive">Ajoutez une ou deux phrases (20 caractères au moins).</span>}
      </label>

      <label className="flex items-start gap-3 rounded-xl bg-muted/40 p-3 text-sm leading-snug">
        <input type="checkbox" checked={draft.shareInGuide} onChange={(e) => set({ shareInGuide: e.target.checked })} className="mt-0.5 h-5 w-5 accent-primary" data-testid="dog-walk-share" />
        <span>
          <strong>La partager aussi dans le guide de {city}</strong>
          <br />
          <span className="text-muted-foreground">Elle y paraît sous « Proposée par un propriétaire de {city} », détachée de votre annonce, après une relecture de l'équipe.</span>
        </span>
      </label>

      {keys.enabled && (
        <p className="text-sm font-semibold text-primary" data-testid="dog-walk-points">
          +10 points pour la balade de {dogName}, +10 de plus une fois publiée dans le guide.
        </p>
      )}
      {serverError && <p role="alert" className="text-sm text-destructive">{serverError}</p>}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" className="min-h-11" onClick={save} disabled={saving} data-testid="dog-walk-save">
          {saving ? "Enregistrement…" : "Enregistrer la balade"}
        </Button>
        <button type="button" className="min-h-11 text-sm font-semibold text-primary" onClick={() => setOpen(false)}>
          Plus tard
        </button>
      </div>
    </section>
  );
}
