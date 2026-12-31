import { thankForPoints } from "@/lib/keysThanks";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "@/lib/router-compat";
import PageMeta from "@/components/PageMeta";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { formatFirstName } from "@/lib/formatFirstName";
import { useAuth } from "@/contexts/AuthContext";
import { useMyProfile } from "@/lib/myProfile";
import { useOutingsEnabled } from "@/hooks/useOutingsEnabled";
import { createOuting, fetchOutingBySlug, updateOuting } from "@/lib/outingsData";
import { readPublishVia } from "@/lib/formPrefill";
import { readOutingPrefill } from "@/lib/outingPrefill";
import {
  EMPTY_OUTING_DRAFT,
  OUTING_CAPACITY_MAX,
  OUTING_CAPACITY_MIN,
  OUTING_ACTIVITY_LABELS,
  OUTING_ACTIVITY_NOTE_MAX,
  OUTING_CATEGORIES,
  activitiesForCategory,
  type OutingCategory,
  OUTING_COPY,
  OUTING_DESCRIPTION_MAX,
  OUTING_PLACE_KINDS,
  OUTING_TITLE_MAX,
  draftFromOuting,
  minCapacityForEdit,
  outingDraftErrors,
  outingInsertFromDraft,
  outingPath,
  outingUpdateFromDraft,
  type OutingDraft,
  type OutingDraftField,
  type PublicOuting,
} from "@/lib/outings";
import { capitalizeFirstName } from "@/lib/displayName";
import { trackEvent } from "@/lib/analytics";
import { toast } from "sonner";
import { useHideBottomNav } from "@/components/layout/ChromeVisibility";
import { formatCityLabel } from "@/lib/cityLabel";
import OutingPlaceField from "@/components/outings/OutingPlaceField";
import OutingFlow, { forgetOuting, type OutingStep } from "@/components/publier/OutingFlow";
import { usePerronsEnabled } from "@/hooks/usePerronsEnabled";
import { guessCategory } from "@/lib/outingStory";
import { OUTING_IDEAS } from "@/lib/publishIdeas";
import { useOutingReach } from "@/hooks/useOutingReach";
import { OUTING_HOUR_CHIPS, outingNearbyCopy, weekendChips } from "@/lib/nearbyMembers";

const chip = (on: boolean) =>
  `min-h-11 rounded-full border px-3.5 py-2 text-sm ${on ? "border-primary bg-primary/10 font-semibold text-primary" : "border-input bg-card font-medium text-foreground"}`;

const FieldError = ({ id, message }: { id: string; message?: string }) =>
  message ? <p id={id} role="alert" className="text-sm font-medium text-destructive">{message}</p> : null;

/**
 * Lot SORT1 : « Proposer une sortie ». Lot PUBL1 : une sortie neuve ou reproposée se prépare une question à la fois
 * (OutingFlow). « Modifier » garde le formulaire d'une page. Lecture, enregistrement et mesure restent ici.
 */
const SortieCreate = () => {
  const { enabled, loading: gateLoading } = useOutingsEnabled();
  const { user } = useAuth();
  const { data: profile } = useMyProfile(user?.id);
  const navigate = useNavigate();
  const [draft, setDraft] = useState<OutingDraft>(EMPTY_OUTING_DRAFT);
  const [errors, setErrors] = useState<Partial<Record<OutingDraftField, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const prefilled = useRef(false);
  const [searchParams] = useSearchParams();
  // Lot SORT2 : ?modifier=<adresse> reprend une sortie pour la corriger,
  // ?depuis=<adresse> la repropose à un nouveau jour.
  const editSlug = searchParams.get("modifier");
  const sourceSlug = editSlug || searchParams.get("depuis");
  const [source, setSource] = useState<PublicOuting | null>(null);
  const [sourceState, setSourceState] = useState<"none" | "loading" | "ready" | "refused">(sourceSlug ? "loading" : "none");
  const editing = !!editSlug && sourceState === "ready" && !!source;
  const seen = useRef(false);
  useHideBottomNav(true);
  // Lot SORT-CH1 : raccourcis de jour et d'heure, membres proches, mesure de l'abandon.
  const weekend = useRef(weekendChips()).current;
  const [otherDay, setOtherDay] = useState(false);
  const [otherTime, setOtherTime] = useState(false);
  const home = typeof profile?.latitude === "number" && typeof profile?.longitude === "number" ? { lat: profile.latitude, lng: profile.longitude } : null;
  // Lot SORT15 : le compte suit le lieu choisi, et lit la même règle que l'alerte.
  const nearby = useOutingReach(draft, profile);
  const lastField = useRef<string | null>(null);
  const published = useRef(false);
  const abandonSent = useRef(false);
  const groups = usePerronsEnabled();
  const stepRef = useRef<OutingStep | null>(null);
  const onStep = useCallback((s: OutingStep) => { stepRef.current = s; }, []);

  useEffect(() => {
    if (!sourceSlug || !user?.id) return;
    let cancelled = false;
    fetchOutingBySlug(sourceSlug).then(({ data }) => {
      if (cancelled) return;
      if (!data || data.organizer_id !== user.id || (editSlug && data.status !== "open")) { setSourceState("refused"); return; }
      prefilled.current = true;
      setSource(data);
      setDraft(draftFromOuting(data, { keepDate: !!editSlug }));
      setSourceState("ready");
    });
    return () => { cancelled = true; };
  }, [sourceSlug, editSlug, user?.id]);

  useEffect(() => {
    if (sourceSlug || prefilled.current || !profile) return;
    prefilled.current = true;
    setDraft((d) => ({ ...d, city: d.city || capitalizeFirstName(profile.city) || "", postalCode: d.postalCode || profile.postal_code || "" }));
  }, [profile]);

  // Lots ALM6 et ALM11 : sortie préparée par Alma (membre, ou visiteur sur /commencer), relue ici avant publication.
  // Lot PUBL1 : la phrase libre de /publier (« publier ») arrive par la même porte.
  const via = readPublishVia(searchParams);
  const prepared = via === "alma" || via === "accueil" || via === "publier";
  useEffect(() => {
    if (sourceSlug || !prepared) return;
    const ready = readOutingPrefill(searchParams);
    setDraft((d) => ({ ...d, ...ready, category: ready.category ?? (d.category || guessCategory(ready.title ?? "")), reserved: Math.min(d.reserved, (ready.capacity ?? d.capacity) - 1) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Lot SORT11 : ?categorie=<valeur> vient des vignettes « Une idée pour commencer ».
  const ideaCategory = searchParams.get("categorie");
  useEffect(() => {
    if (sourceSlug || !ideaCategory) return;
    if (OUTING_CATEGORIES.some((c) => c.value === ideaCategory)) setDraft((d) => (d.category ? d : { ...d, category: ideaCategory as OutingCategory }));
  }, [ideaCategory, sourceSlug]);

  useEffect(() => {
    if (!enabled || seen.current) return;
    seen.current = true;
    trackEvent("outing_form_opened", { metadata: { mode: editSlug ? "edit" : sourceSlug ? "repropose" : "new", ...(via ? { via } : {}) } });
  }, [enabled, editSlug, sourceSlug, via]);

  useEffect(() => {
    if (!enabled) return;
    const emit = (viaBeacon: boolean) => {
      if (published.current || abandonSent.current) return;
      abandonSent.current = true;
      try {
        trackEvent("outing_form_abandoned", {
          transport: viaBeacon ? "beacon" : undefined,
          metadata: { last_field: lastField.current, step: stepRef.current, mode: editSlug ? "edit" : sourceSlug ? "repropose" : "new" },
        });
      } catch { /* ignore */ }
    };
    const onPageHide = () => emit(true);
    window.addEventListener("pagehide", onPageHide);
    return () => { window.removeEventListener("pagehide", onPageHide); emit(false); };
  }, [enabled, editSlug, sourceSlug]);

  if (gateLoading || groups.loading) return <div className="mx-auto max-w-2xl p-5"><Skeleton className="h-12 w-full rounded-2xl" /></div>;
  if (!enabled) return <Navigate to="/petites-missions" replace />;
  if (sourceState === "refused") return <Navigate to="/sorties" replace />;
  if (sourceState === "loading") return <div className="mx-auto max-w-2xl p-5" aria-busy="true"><Skeleton className="h-12 w-full rounded-2xl" /></div>;

  const set = <K extends keyof OutingDraft>(key: K, value: OutingDraft[K]) => {
    lastField.current = String(key);
    setDraft((d) => ({ ...d, [key]: value }));
  };
  const dayIsChip = weekend.some((w) => w.value === draft.date);
  const timeIsChip = OUTING_HOUR_CHIPS.some((h) => h.value === draft.time);
  const showDateInput = otherDay || (!!draft.date && !dayIsChip);
  const showTimeInput = otherTime || (!!draft.time && !timeIsChip);
  const profileCity = formatCityLabel(profile?.city);
  const nearbyCopy = !editing && nearby !== null ? outingNearbyCopy(nearby.members, draft.placeKind === "public" ? formatCityLabel(draft.city) || profileCity : profileCity, nearby.radiusKm) : null;
  const openSeats = Math.max(1, draft.capacity - draft.reserved);

  /** Tout ce qui manque, message compris. Lot SORT15 : un nom de lieu sans point ni commune laisse les membres chercher. */
  const missing = (d: OutingDraft) => {
    const found = outingDraftErrors(d);
    if (d.placeKind === "public" && !found.placeLabel && d.placeLat === null && !d.city.trim()) found.placeLabel = "Choisissez un lieu dans la liste, ou touchez la carte.";
    return found;
  };

  const publish = async (ready: OutingDraft) => {
    if (submitting || !user) return;
    setErrors({});
    setSubmitting(true);
    const { slug, error, hint } = await createOuting(outingInsertFromDraft(ready, user.id));
    setSubmitting(false);
    if (!slug) {
      if (hint === "child_care_in_outing") toast.error(OUTING_COPY.childCare);
      else if (error?.includes("OUTING_DATE_PAST")) toast.error("Choisissez un jour à venir.");
      else toast.error("L'enregistrement a échoué. Vérifiez votre connexion et réessayez.");
      trackEvent("outing_publish_failed", { metadata: { hint: hint ?? null, error: (error ?? "").slice(0, 200) } });
      return;
    }
    published.current = true;
    forgetOuting(user.id);
    trackEvent("outing_published", { metadata: { category: ready.category, place_kind: ready.placeKind, capacity: ready.capacity, free: ready.free, reproposed: !!source, ...(via ? { via } : {}) } });
    void thankForPoints(user.id);
    navigate(`${outingPath(slug)}?publiee=1`);
  };

  if (!editing) {
    const ready = !!source || (prepared && !!searchParams.get("titre"));
    return (
      <>
        <PageMeta title="Proposer une sortie" description="Proposez une sortie à places comptées près de chez vous." path="/sorties/proposer" noindex />
        {user && (
          <OutingFlow userId={user.id} firstName={formatFirstName(user.firstName)} draft={draft} missing={missing} serverErrors={errors} home={home}
            patch={(change) => { lastField.current = Object.keys(change)[0] ?? null; setDraft((d) => ({ ...d, ...change })); }}
            postalCode={profile?.postal_code ?? null} city={profile?.city ?? ""} groups={groups.enabled} keep={!ready} again={!!source} nearby={nearbyCopy} submitting={submitting}
            start={ready ? (source || searchParams.get("categorie") || guessCategory(searchParams.get("titre") ?? "") ? "rdv" : "quoi") : ideaCategory || !groups.enabled ? "quoi" : "depart"}
            mood={ready ? null : OUTING_IDEAS.find((i) => i.category === ideaCategory)?.mood ?? null}
            onPublish={(d) => void publish(d)} onStep={onStep} onWished={() => { published.current = true; }} />
        )}
      </>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || !user) return;
    const found = missing(draft);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      trackEvent("outing_submit_blocked", { metadata: { fields: Object.keys(found) } });
      document.getElementById(`outing-${first}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (!source) return;
    if (draft.capacity < minCapacityForEdit(source, draft.reserved)) {
      setErrors({ capacity: OUTING_COPY.capacityFloor });
      document.getElementById("outing-capacity")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setSubmitting(true);
    const result = await updateOuting(source.id, outingUpdateFromDraft(draft));
    setSubmitting(false);
    if (!result.ok) {
      if (result.error?.includes("OUTING_CAPACITY_BELOW_ATTENDEES")) setErrors({ capacity: OUTING_COPY.capacityFloor });
      else toast.error("L'enregistrement a échoué. Vérifiez votre connexion et réessayez.");
      return;
    }
    published.current = true;
    trackEvent("outing_updated", { metadata: { outing: source.id } });
    navigate(`${outingPath(source.slug)}?modifiee=1`);
  };

  return (
    <form onSubmit={submit} noValidate className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-5 pb-28 pt-4">
      <PageMeta title={OUTING_COPY.editTitle} description={OUTING_COPY.editIntro} path="/sorties/proposer" noindex />
      <Link to={outingPath(source!.slug)} className="inline-flex min-h-11 items-center self-start text-[15px] font-medium no-underline">← Ma sortie</Link>
      <div className="flex flex-col gap-2">
        <h1 className="font-heading text-[28px] font-bold leading-tight">{OUTING_COPY.editTitle}</h1>
        <p className="text-[15px] leading-relaxed text-muted-foreground">{OUTING_COPY.editIntro}</p>
      </div>

      <fieldset id="outing-category" className="flex flex-col gap-2.5">
        <legend className="mb-2 text-base font-semibold">L'activité</legend>
        <div className="flex flex-wrap gap-2">
          {OUTING_CATEGORIES.map((c) => (
            <button key={c.value} type="button" aria-pressed={draft.category === c.value} onClick={() => setDraft((d) => ({ ...d, category: c.value, activity: d.activity && activitiesForCategory(c.value).includes(d.activity) ? d.activity : "", activityNote: d.activity === "autre" ? d.activityNote : "" }))} className={chip(draft.category === c.value)}>
              {c.label}
            </button>
          ))}
        </div>
        <FieldError id="outing-category-error" message={errors.category} />
      </fieldset>

      {draft.category && (
        <fieldset id="outing-activity" className="flex flex-col gap-2.5" data-testid="outing-activity">
          <legend className="mb-1 text-base font-semibold">Précisez, si vous voulez</legend>
          <p className="text-sm text-muted-foreground">Les membres qui aiment la même activité retrouvent votre sortie plus vite.</p>
          <div className="flex flex-wrap gap-2">
            {activitiesForCategory(draft.category).map((a) => (
              <button key={a} type="button" aria-pressed={draft.activity === a} onClick={() => set("activity", draft.activity === a ? "" : a)} className={chip(draft.activity === a)}>
                {OUTING_ACTIVITY_LABELS[a]}
              </button>
            ))}
          </div>
          {draft.activity === "autre" && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="outing-activity-note" className="text-sm font-semibold">L'activité, en quelques mots</Label>
              <Input id="outing-activity-note" value={draft.activityNote} maxLength={OUTING_ACTIVITY_NOTE_MAX} placeholder="Cueillette de champignons" onChange={(e) => set("activityNote", e.target.value)}
                aria-invalid={!!errors.activity} aria-describedby={errors.activity ? "outing-activity-error" : undefined} className="h-12 text-base" />
            </div>
          )}
          <FieldError id="outing-activity-error" message={errors.activity} />
        </fieldset>
      )}

      <div className="flex flex-col gap-2">
        <Label htmlFor="outing-title" className="text-base font-semibold">Le titre</Label>
        <Input id="outing-title" value={draft.title} maxLength={OUTING_TITLE_MAX} placeholder="Belote à quatre" onChange={(e) => set("title", e.target.value)}
          aria-invalid={!!errors.title} aria-describedby={errors.title ? "outing-title-error" : undefined} className="h-12 text-base" />
        <FieldError id="outing-title-error" message={errors.title} />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="outing-description" className="text-base font-semibold">Quelques mots</Label>
        <Textarea id="outing-description" value={draft.description} maxLength={OUTING_DESCRIPTION_MAX} rows={4}
          placeholder="Nous sommes trois, il nous manque un joueur. Débutants bienvenus, je fournis les cartes."
          onChange={(e) => set("description", e.target.value)} className="text-base" />
        <FieldError id="outing-description-error" message={errors.description} />
      </div>

      <fieldset id="outing-date" className="flex flex-col gap-2.5">
        <legend className="mb-2 text-base font-semibold">Le jour</legend>
        <div className="flex flex-wrap gap-2">
          {weekend.map((w) => (
            <button key={w.value} type="button" aria-pressed={!showDateInput && draft.date === w.value} onClick={() => { setOtherDay(false); set("date", w.value); }} className={chip(!showDateInput && draft.date === w.value)}>{w.label}</button>
          ))}
          <button type="button" aria-pressed={showDateInput} onClick={() => { setOtherDay(true); if (dayIsChip) set("date", ""); }} className={chip(showDateInput)}>Un autre jour</button>
        </div>
        {showDateInput && (
          <div className="flex flex-col gap-2">
            <Label htmlFor="outing-date-input" className="sr-only">Le jour</Label>
            <Input id="outing-date-input" type="date" value={draft.date} onChange={(e) => set("date", e.target.value)} aria-invalid={!!errors.date} className="h-12 text-base" />
          </div>
        )}
        <FieldError id="outing-date-error" message={errors.date} />
      </fieldset>

      <fieldset id="outing-time" className="flex flex-col gap-2.5">
        <legend className="mb-2 text-base font-semibold">L'heure</legend>
        <div className="flex flex-wrap gap-2">
          {OUTING_HOUR_CHIPS.map((h) => (
            <button key={h.value} type="button" aria-pressed={!showTimeInput && draft.time === h.value} onClick={() => { setOtherTime(false); set("time", h.value); }} className={chip(!showTimeInput && draft.time === h.value)}>{h.label}</button>
          ))}
          <button type="button" aria-pressed={showTimeInput} onClick={() => { setOtherTime(true); if (timeIsChip) set("time", ""); }} className={chip(showTimeInput)}>Une autre heure</button>
        </div>
        {showTimeInput && (
          <div className="flex flex-col gap-2">
            <Label htmlFor="outing-time-input" className="sr-only">L'heure</Label>
            <Input id="outing-time-input" type="time" value={draft.time} onChange={(e) => set("time", e.target.value)} aria-invalid={!!errors.time} className="h-12 text-base" />
          </div>
        )}
        <FieldError id="outing-time-error" message={errors.time} />
      </fieldset>

      <fieldset id="outing-placeKind" className="flex flex-col gap-2.5">
        <legend className="mb-2 text-base font-semibold">Où</legend>
        <div className="grid grid-cols-3 gap-2">
          {OUTING_PLACE_KINDS.map((p) => (
            <button key={p.value} type="button" aria-pressed={draft.placeKind === p.value} onClick={() => set("placeKind", p.value)}
              className={`min-h-12 rounded-xl border px-2 text-sm ${draft.placeKind === p.value ? "border-primary bg-primary/10 font-semibold text-primary" : "border-input bg-card font-medium"}`}>
              {p.label}
            </button>
          ))}
        </div>
        {draft.placeKind && <p className="text-sm leading-relaxed text-muted-foreground">{OUTING_PLACE_KINDS.find((p) => p.value === draft.placeKind)?.help}</p>}
        <FieldError id="outing-placeKind-error" message={errors.placeKind} />
        {draft.placeKind && draft.placeKind !== "online" && (
          <div className="flex flex-col gap-3">
            {draft.placeKind === "public" ? (
              <OutingPlaceField draft={draft} home={home} error={errors.placeLabel} cityError={errors.city}
                onChange={(patch) => { lastField.current = "place"; setDraft((d) => ({ ...d, ...patch })); }} />
            ) : (
              <>
            <div className="flex flex-col gap-2">
              <Label htmlFor="outing-placeLabel" className="text-sm font-semibold">Votre quartier</Label>
              <Input id="outing-placeLabel" value={draft.placeLabel} maxLength={120} placeholder="Lyon 5e, Saint-Just"
                onChange={(e) => set("placeLabel", e.target.value)} className="h-12 text-base" />
              <FieldError id="outing-placeLabel-error" message={errors.placeLabel} />
            </div>
            <div className="grid grid-cols-[1fr_120px] gap-3">
              <div className="flex flex-col gap-2">
                <Label htmlFor="outing-city" className="text-sm font-semibold">Commune</Label>
                <Input id="outing-city" value={draft.city} onChange={(e) => set("city", e.target.value)} className="h-12 text-base" autoComplete="address-level2" />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="outing-postal" className="text-sm font-semibold">Code postal</Label>
                <Input id="outing-postal" value={draft.postalCode} inputMode="numeric" maxLength={10} onChange={(e) => set("postalCode", e.target.value)} className="h-12 text-base" autoComplete="postal-code" />
              </div>
              <div className="col-span-2"><FieldError id="outing-city-error" message={errors.city} /></div>
            </div>
              </>
            )}
            <div className="flex gap-2" role="group" aria-label="Cadre">
              {([["indoor", "En intérieur"], ["outdoor", "En extérieur"]] as const).map(([value, label]) => (
                <button key={value} type="button" aria-pressed={draft.setting === value} onClick={() => set("setting", draft.setting === value ? "" : value)} className={chip(draft.setting === value)}>{label}</button>
              ))}
            </div>
          </div>
        )}
      </fieldset>

      <fieldset id="outing-capacity" className="flex flex-col gap-3">
        <legend className="mb-2 text-base font-semibold">Les places</legend>
        {([
          ["capacity", "Nombre de personnes en tout", draft.capacity, OUTING_CAPACITY_MIN, OUTING_CAPACITY_MAX],
          ["reserved", "Déjà de la partie, vous compris", draft.reserved, 1, Math.max(1, draft.capacity - 1)],
        ] as const).map(([key, label, value, min, max]) => (
          <div key={key} className="flex items-center justify-between gap-3">
            <span id={`outing-${key}-label`} className="text-[15px]">{label}</span>
            <div className="flex items-center gap-2" role="group" aria-labelledby={`outing-${key}-label`}>
              <button type="button" aria-label="Une de moins" disabled={value <= min} onClick={() => {
                const next = Math.max(min, value - 1);
                setDraft((d) => key === "capacity" ? { ...d, capacity: next, reserved: Math.min(d.reserved, next - 1) } : { ...d, reserved: next });
              }} className="h-11 w-11 rounded-full border border-input bg-card text-xl disabled:opacity-40">−</button>
              <output className="w-8 text-center text-lg font-semibold" aria-live="polite">{value}</output>
              <button type="button" aria-label="Une de plus" disabled={value >= max} onClick={() => setDraft((d) => ({ ...d, [key]: Math.min(max, value + 1) }))}
                className="h-11 w-11 rounded-full border border-input bg-card text-xl disabled:opacity-40">+</button>
            </div>
          </div>
        ))}
        <p className="text-sm font-semibold text-primary" data-testid="outing-open-seats">
          {openSeats} {openSeats > 1 ? "places à prendre" : "place à prendre"} sur {draft.capacity}
        </p>
        <FieldError id="outing-capacity-error" message={errors.capacity} />
      </fieldset>

      <fieldset id="outing-fee" className="flex flex-col gap-2.5">
        <legend className="mb-2 text-base font-semibold">Participation</legend>
        <div className="flex gap-2">
          <button type="button" aria-pressed={draft.free} onClick={() => set("free", true)} className={chip(draft.free)}>Gratuit</button>
          <button type="button" aria-pressed={!draft.free} onClick={() => set("free", false)} className={chip(!draft.free)}>Un montant par personne</button>
        </div>
        {!draft.free && (
          <div className="flex items-center gap-2">
            <Label htmlFor="outing-fee-input" className="sr-only">Montant par personne, en euros</Label>
            <Input id="outing-fee-input" value={draft.fee} inputMode="decimal" placeholder="3" onChange={(e) => set("fee", e.target.value)} className="h-12 w-28 text-base" />
            <span className="text-base">€ par personne</span>
          </div>
        )}
        <p className="text-sm leading-relaxed text-muted-foreground">{OUTING_COPY.feeHelp}</p>
        <FieldError id="outing-fee-error" message={errors.fee} />
      </fieldset>

      <p className="rounded-2xl bg-accent/30 p-4 text-sm leading-relaxed">{OUTING_COPY.rules}</p>

      <div className="fixed inset-x-0 bottom-[var(--cookie-banner-h,0px)] z-30 border-t border-border bg-card px-5 py-3">
        <Button type="submit" size="lg" disabled={submitting} className="mx-auto flex h-[52px] w-full max-w-2xl rounded-2xl text-base">
          {submitting ? "Enregistrement…" : "Enregistrer"}
        </Button>
      </div>
    </form>
  );
};

export default SortieCreate;
