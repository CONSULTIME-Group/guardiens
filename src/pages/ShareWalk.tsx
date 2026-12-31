/**
 * Lot CLE5b2a (09/12/2026, maquette « Partager une balade » du canevas CLE4 et
 * CLE5, GO de Jérémie) : un membre partage une balade, depuis le guide d'une
 * ville (?ville=<slug du guide>) ou après une garde (?garde=<annonce>).
 * Aucun tracé ni position du téléphone : un départ choisi dans les lieux du
 * guide, sinon posé sur la carte. Reprise d'une balade à corriger :
 * ?modifier=<id>. Enregistrement par walk_save_member, puis relecture.
 *
 * Lot BAL1 (22/12/2026) : sans paramètre (centre de récompenses), le guide vient
 * de la commune du profil, sinon le membre choisit sa ville. Avant, la page
 * répondait par un message d'erreur : cinq membres arrêtés du 13 au 22/12.
 */
import { Suspense, useEffect, useMemo, useState } from "react";
import PublishShell, { AlmaSays, PB_LINK, PbField, pbChip } from "@/components/publier/PublishShell";
import WalkPage from "@/components/publier/WalkPage";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { composeWalkBody, EMPTY_MOMENTS, momentsReady, readWalkMoments, WALK_MOMENTS, type WalkMoments } from "@/lib/walkStory";
import { Link, useNavigate, useSearchParams } from "@/lib/router-compat";
import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import PageMeta from "@/components/PageMeta";
import { Button } from "@/components/ui/button";
import MissionPhotoUpload from "@/components/missions/MissionPhotoUpload";
import { useAuth } from "@/contexts/AuthContext";
import { useKeysEnabled } from "@/hooks/useKeysGrades";
import { supabase } from "@/integrations/supabase/client";
import { geocodeCity } from "@/lib/geocode";
import { trackEvent } from "@/lib/analytics";
import { formatCityLabel } from "@/lib/cityLabel";
import { cityOf } from "@/lib/cityGrammar";
import { useHideBottomNav } from "@/components/layout/ChromeVisibility";
import DogWalkCard from "@/components/walks/DogWalkCard";
import { formatFirstName } from "@/lib/formatFirstName";
import WalkGuidePicker from "@/components/walks/WalkGuidePicker";
import { fetchWalkGuides, fetchWalkHome, guideForHome, type WalkGuide, type WalkHome } from "@/lib/walkGuide";
import {
  MEMBER_WALK_BODY_MIN,
  MEMBER_WALK_NAME_MIN,
  MEMBER_WALK_WORDS_MIN,
  walkWordCount,
  MEMBER_WALK_PHOTOS_MAX,
  WALK_BODY_MAX,
  WALK_DISTANCE_BANDS,
  WALK_DISTANCE_LABELS,
  WALK_DURATIONS,
  WALK_FOREST_LEASH_NOTE,
  WALK_LEASHES,
  WALK_LEASH_LABELS,
  WALK_SHAPES,
  WALK_SHAPE_LABELS,
  draftFromMemberWalk,
  emptyMemberWalk,
  fetchMyMemberWalks,
  fetchPropertyWalk,
  fetchStartPlaces,
  memberWalkErrors,
  memberWalkPayload,
  saveMemberWalk,
  walkDurationLabel,
  walkErrorMessage,
  type MemberWalkDraft,
  type MemberWalkError,
  type WalkStartPlace,
} from "@/lib/walks";

interface DogWalkContext { propertyId: string; dogName: string; city: string; note: string | null }

/** La balade du chien d'un logement, lue par son propriétaire. */
async function loadDogWalk(propertyId: string): Promise<DogWalkContext | null> {
  const [walk, pets] = await Promise.all([
    fetchPropertyWalk(propertyId),
    supabase.from("pets").select("name").eq("property_id", propertyId).eq("species", "dog").order("name").limit(1),
  ]);
  if (!walk || walk.viewer !== "owner") return null;
  return { propertyId, dogName: formatFirstName(pets.data?.[0]?.name) || "votre chien", city: walk.city, note: walk.status === "a_corriger" ? walk.review_note ?? null : null };
}

const WalkStartMap = lazy(() => import("@/components/walks/WalkStartMap"), "WalkStartMap");
const PLACES_SHOWN = 5;

/** Lot PUBL3 : quatre écrans, un carnet. Chaque manque se corrige là où il se demande. */
const STEPS: ReadonlyArray<{ label: string; title: string; asks: MemberWalkError[] }> = [
  { label: "Le départ", title: "Votre chemin préféré part d'où ?", asks: ["start"] },
  { label: "Le chemin", title: "C'est une balade comment ?", asks: ["duration", "distance", "shape"] },
  { label: "Raconter", title: "Trois moments du chemin", asks: ["body"] },
  { label: "Relire", title: "Une page de votre carnet", asks: ["name"] },
];
const FIELD = "h-[52px] bg-card text-[17px] md:text-[17px]";

interface Context {
  city: string;
  guideSlug: string | null;
  sitId: string | null;
  walkId: string | null;
  reviewNote: string | null;
}

export default function ShareWalk() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const keys = useKeysEnabled();
  const [ctx, setCtx] = useState<Context | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [draft, setDraft] = useState<MemberWalkDraft>(emptyMemberWalk);
  const [places, setPlaces] = useState<WalkStartPlace[]>([]);
  const [step, setStep] = useState(1);
  const [moments, setMoments] = useState<WalkMoments>(EMPTY_MOMENTS);
  /** Balade écrite d'un seul tenant avant PUBL3 : elle se reprend d'un seul tenant. */
  const [single, setSingle] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [otherPlace, setOtherPlace] = useState(false);
  const [center, setCenter] = useState<[number, number] | null>(null);
  const [errors, setErrors] = useState<MemberWalkError[]>([]);
  const [serverError, setServerError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [sent, setSent] = useState(false);
  /** Arrivée sans ville : guides publiés et commune du membre, null ailleurs. */
  const [open, setOpen] = useState<{ guides: WalkGuide[]; home: WalkHome | null } | null>(null);
  const [changing, setChanging] = useState(false);
  useHideBottomNav(true);

  const guideParam = params.get("ville");
  const sitParam = params.get("garde");
  const editParam = params.get("modifier");
  /** Lot BAL2 : précision demandée sur la balade d'un chien, reprise par son logement. */
  const dogParam = params.get("chien");
  const [dog, setDog] = useState<DogWalkContext | null>(null);

  // Contexte : guide, garde ou balade à reprendre.
  useEffect(() => {
    let alive = true;
    (async () => {
      if (dogParam) {
        const found = await loadDogWalk(dogParam).catch(() => null);
        if (!alive) return;
        if (found) setDog(found); else setLoadError("Cette balade est introuvable.");
        return;
      }
      if (editParam) {
        const mine = await fetchMyMemberWalks();
        const w = mine.find((x) => x.id === editParam && (x.status === "a_corriger" || x.status === "en_relecture"));
        if (!alive) return;
        if (!w) { setLoadError("Cette balade a déjà été relue."); return; }
        setDraft(draftFromMemberWalk(w));
        const told = readWalkMoments(w.body);
        setMoments(told);
        setSingle(!told.pause);
        setCtx({ city: w.city, guideSlug: w.guide_slug, sitId: w.source_sit_id, walkId: w.id, reviewNote: w.status === "a_corriger" ? w.review_note : null });
        return;
      }
      if (sitParam) {
        const { data } = await supabase.from("sits").select("id, city").eq("id", sitParam).maybeSingle();
        if (!alive) return;
        if (!data?.city) { setLoadError("Cette garde est introuvable."); return; }
        setCtx({ city: data.city as string, guideSlug: null, sitId: sitParam, walkId: null, reviewNote: null });
        return;
      }
      if (guideParam) {
        const { data } = await supabase.from("city_guides" as never).select("slug, city").eq("slug", guideParam).eq("published", true).maybeSingle();
        if (!alive) return;
        const g = data as { slug: string; city: string } | null;
        if (!g) { setLoadError("Ce guide de ville est introuvable."); return; }
        setCtx({ city: g.city, guideSlug: g.slug, sitId: null, walkId: null, reviewNote: null });
        return;
      }
      if (!userId) return;
      try {
        const [guides, home] = await Promise.all([fetchWalkGuides(), fetchWalkHome(userId)]);
        if (!alive) return;
        setOpen({ guides, home });
        const g = guideForHome(guides, home);
        if (g) setCtx({ city: g.city, guideSlug: g.slug, sitId: null, walkId: null, reviewNote: null });
      } catch {
        if (alive) setLoadError("Les guides de ville tardent à répondre. Réessayez dans un instant.");
      }
    })();
    return () => { alive = false; };
  }, [dogParam, editParam, sitParam, guideParam, userId]);

  const source = editParam ? "correction" : sitParam ? "garde" : guideParam ? "guide" : "recompenses";
  const formShown = !!ctx;
  useEffect(() => {
    if (!formShown) return;
    try { void trackEvent("walk_share_form_shown", { metadata: { source } }); } catch { /* mesure facultative */ }
  }, [formShown, source]);

  /** Une autre ville : le départ choisi appartenait au guide précédent. */
  const pickGuide = (g: WalkGuide | null) => {
    setDraft((d) => ({ ...d, startPlaceId: null, startLabel: "", startLat: null, startLng: null, name: d.name === d.startLabel ? "" : d.name }));
    setPlaces([]); setShowAll(false); setOtherPlace(false); setCenter(null); setErrors([]);
    setCtx(g ? { city: g.city, guideSlug: g.slug, sitId: null, walkId: null, reviewNote: null } : null);
    setChanging(true);
  };

  useEffect(() => {
    if (!ctx) return;
    let alive = true;
    void fetchStartPlaces(ctx.city).then((list) => {
      if (!alive) return;
      setPlaces(list);
      if (list.length === 0) setOtherPlace(true);
      if (draft.startPlaceId == null && draft.startLat != null) setOtherPlace(true);
    });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctx]);

  useEffect(() => {
    if (!otherPlace || center || !ctx) return;
    if (draft.startLat != null && draft.startLng != null) { setCenter([draft.startLat, draft.startLng]); return; }
    if (places[0]) { setCenter([places[0].latitude, places[0].longitude]); return; }
    void geocodeCity(ctx.city).then((g) => { if (g) setCenter([g.lat, g.lng]); });
  }, [otherPlace, center, places, ctx, draft.startLat, draft.startLng]);

  const shown = useMemo(() => (showAll ? places : places.slice(0, PLACES_SHOWN)), [places, showAll]);
  const startPoint: [number, number] | null = draft.startLat != null && draft.startLng != null ? [draft.startLat, draft.startLng] : null;
  const set = (patch: Partial<MemberWalkDraft>) => { setDraft((d) => ({ ...d, ...patch })); setServerError(null); };

  const tell = (key: keyof WalkMoments, value: string) => {
    const nextMoments = { ...moments, [key]: value.replace(/\n+/g, " ") };
    setMoments(nextMoments);
    set({ body: single ? nextMoments.leave : composeWalkBody(nextMoments) });
  };
  /** Ce qui manque jusqu'à cet écran compris ; affiche l'écran du premier manque. */
  const complete = (upTo: number): boolean => {
    const all = memberWalkErrors(draft);
    if (!momentsReady(moments, single) && !all.includes("body")) all.push("body");
    const at = STEPS.findIndex((x, i) => i < upTo && x.asks.some((e) => all.includes(e)));
    setErrors(at < 0 ? [] : all.filter((e) => STEPS[at].asks.includes(e)));
    if (at < 0) return true;
    if (at + 1 !== step) setStep(at + 1);
    requestAnimationFrame(() => document.querySelector('[data-testid="publish-shell"] [role="alert"]')?.scrollIntoView({ behavior: "smooth", block: "center" }));
    return false;
  };
  const next = () => {
    if (!complete(step)) return;
    if (step === 1 && !draft.name.trim() && draft.startLabel.trim().length >= MEMBER_WALK_NAME_MIN) set({ name: draft.startLabel.trim() });
    setStep(step + 1);
  };

  const submit = async () => {
    if (!ctx || !complete(STEPS.length)) return;
    setSaving(true);
    try {
      await saveMemberWalk(memberWalkPayload(draft, ctx.city, ctx.guideSlug), ctx.sitId, ctx.walkId);
      setSent(true);
      try {
        void trackEvent("walk_shared", {
          metadata: { source, start_from_guide: !!draft.startPlaceId, photos: draft.photos.length, edit: !!ctx.walkId },
        });
      } catch { /* mesure facultative */ }
    } catch (e) {
      setServerError(walkErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const back = open ? "/recompenses" : ctx?.guideSlug ? `/guides/${ctx.guideSlug}` : ctx?.sitId ? `/sits/${ctx.sitId}` : "/dashboard";

  if (loadError) {
    return (
      <div className="mx-auto max-w-xl px-4 py-10 text-center">
        <PageMeta title="Partager une balade" description="Partagez une balade avec les membres du coin." noindex nofollow />
        <p className="font-heading text-xl font-semibold">{loadError}</p>
        <Button asChild variant="outline" className="mt-4 min-h-11"><Link to="/guides">Voir les guides de ville</Link></Button>
      </div>
    );
  }
  if (dog) {
    return (
      <div className="mx-auto max-w-xl space-y-5 px-4 pb-12 pt-5" data-testid="walk-dog-edit">
        <PageMeta title="La balade de votre chien" description="Reprenez la balade de votre chien." noindex nofollow />
        {dog.note && (
          <div role="status" className="rounded-xl border border-[#E4D3BF] bg-[#F6EFE6] p-3 text-base"><strong>Le mot de l'équipe :</strong> {dog.note}</div>
        )}
        <DogWalkCard propertyId={dog.propertyId} dogName={dog.dogName} city={dog.city} startOpen onSaved={() => setDog({ ...dog, note: null })} />
      </div>
    );
  }
  if (!ctx && open) {
    return (
      <>
        <PageMeta title="Partager une balade" description="Partagez une balade avec les membres du coin." noindex nofollow />
        <WalkGuidePicker guides={open.guides} home={open.home} changing={changing} onPick={pickGuide} />
      </>
    );
  }
  if (!ctx) return <div className="p-6 text-muted-foreground">Chargement…</div>;
  const city = formatCityLabel(ctx.city);

  const facts = [draft.durationMin && walkDurationLabel(draft.durationMin), draft.distanceBand && WALK_DISTANCE_LABELS[draft.distanceBand], draft.shape && WALK_SHAPE_LABELS[draft.shape].toLowerCase()].filter((x): x is string => !!x);
  const dogFacts = [draft.leash !== "inconnu" && WALK_LEASH_LABELS[draft.leash].toLowerCase(), draft.water && "de l'eau en route", draft.shade && "de l'ombre"].filter((x): x is string => !!x);
  const page = <WalkPage name={draft.name} start={draft.startLabel} city={city} facts={facts} moments={moments} single={single} dog={dogFacts} />;

  if (sent) {
    const outing = `/sorties/proposer?${new URLSearchParams({ titre: draft.name.trim().slice(0, 80), description: draft.body, categorie: "balades", lieu: "public" })}`;
    return (
      <PublishShell
        mood="balade" name="Votre balade" stepKey="envoyee" title="Merci, votre balade est en relecture" back={{ label: "Retour", onClick: () => navigate(back) }} paper={page}
        lead={<>L'équipe la relit, puis elle rejoint le guide {cityOf(city)}. Un message vous prévient dès sa mise en ligne.{keys.enabled && " +10 points une fois publiée."}</>}
        actions={<><Button asChild size="lg" className="h-[54px] text-lg"><Link to={outing}>En faire une sortie</Link></Button><button type="button" className={PB_LINK} onClick={() => navigate(back)}>Plus tard</button></>}
      >
        <PageMeta title="Balade envoyée" description="Votre balade est en relecture." noindex nofollow />
        <p className="m-0 text-[17px] leading-relaxed" data-testid="walk-share-sent"><b className="font-semibold">Et si vous la montriez en vrai ?</b><br />Le nom et les trois moments sont déjà remplis. Il reste à choisir un jour.</p>
      </PublishShell>
    );
  }

  const here = STEPS[step - 1];
  const bodyLeft = Math.max(0, MEMBER_WALK_BODY_MIN - draft.body.trim().length);
  return (
    <PublishShell
      mood="balade" name="Votre balade" stepKey={String(step)} step={{ at: step, of: STEPS.length, label: here.label }} title={here.title} paper={page}
      back={{ label: step === 1 && open ? "Publier" : "Retour", onClick: () => { setErrors([]); if (step > 1) setStep(step - 1); else navigate(open ? "/publier" : back); } }}
      peek={step < STEPS.length ? { open: "Voir la page", close: "Cacher la page" } : undefined}
      lead={step === 1 ? <>{ctx.sitId ? `Après votre garde à ${city}. ` : ""}Elle rejoint le guide {cityOf(city)} après une relecture de l'équipe.</> : undefined}
      actions={
        <>
          {serverError && <p role="alert" className="m-0 text-[16px] font-medium text-destructive">{serverError}</p>}
          {step < STEPS.length
            ? <Button type="button" size="lg" className="h-[54px] text-lg" disabled={uploading} onClick={next} data-testid="walk-next">Continuer</Button>
            : <Button type="button" size="lg" className="h-[54px] text-lg" onClick={submit} disabled={saving || uploading} data-testid="walk-submit">{saving ? "Envoi…" : "Envoyer ma balade"}</Button>}
        </>
      }
    >
      <PageMeta title="Partager une balade" description="Partagez une balade avec les membres du coin." noindex nofollow />
      {ctx.reviewNote && (
        <div role="status" className="rounded-xl border border-[#E4D3BF] bg-[#F6EFE6] p-4 text-[17px] text-[#1f1d19]" data-testid="walk-review-note">
          <strong>Le mot de l'équipe :</strong> {ctx.reviewNote}
        </div>
      )}

      {step === 1 && (
        <div className="flex flex-col gap-6" data-testid="walk-share-form">
          {open && (
            <p className="m-0 text-[17px]">Autour de <strong className="font-semibold">{city}</strong><button type="button" className={`${PB_LINK} ml-4`} onClick={() => pickGuide(null)} data-testid="walk-change-city">Changer de ville</button></p>
          )}
          <PbField label="Le point de départ" error={errors.includes("start") ? "Choisissez le point de départ de la balade." : undefined}>
            {startPoint && !otherPlace && (
              <div className="mb-3">
                <Suspense fallback={<div className="h-[200px] rounded-xl bg-muted" />}>
                  <WalkStartMap key={draft.startPlaceId ?? "lieu"} center={startPoint} point={startPoint} height={200} label={`Départ : ${draft.startLabel}`} />
                </Suspense>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              {shown.map((p) => {
                const on = draft.startPlaceId === p.id && !otherPlace;
                return (
                  <button
                    key={p.id} type="button" aria-pressed={on} className={`${pbChip(on)} text-left`}
                    onClick={() => { setOtherPlace(false); setErrors([]); set({ startPlaceId: p.id, startLabel: p.name, startLat: p.latitude, startLng: p.longitude, ...(draft.name.trim() === "" || draft.name === draft.startLabel ? { name: p.name } : {}) }); }}
                  >
                    {p.name}
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap gap-x-6" data-testid="walk-place-links">
              {places.length > PLACES_SHOWN && !showAll && <button type="button" className={PB_LINK} onClick={() => setShowAll(true)}>Voir tous les lieux</button>}
              {places.length > 0 && !otherPlace && (
                <button type="button" className={PB_LINK} onClick={() => { setOtherPlace(true); set({ startPlaceId: null, startLabel: "", startLat: null, startLng: null }); }} data-testid="walk-other-place">
                  Un autre lieu public
                </button>
              )}
            </div>
            {otherPlace && (
              <div className="mt-2 flex flex-col gap-3">
                <Input aria-label="Le nom du lieu" value={draft.startLabel} maxLength={80} onChange={(e) => set({ startLabel: e.target.value })} placeholder="Parking, place, entrée d'un chemin" className={FIELD} />
                <p className="m-0 text-[16px] text-foreground/75">
                  Touchez la carte pour placer le départ : un lieu public, à plus de 300 m {ctx.sitId ? "du logement gardé et " : ""}de chez vous.
                </p>
                {center && (
                  <Suspense fallback={<div className="h-[240px] rounded-xl bg-muted" />}>
                    <WalkStartMap
                      center={center}
                      point={draft.startLat != null && draft.startLng != null ? [draft.startLat, draft.startLng] : null}
                      onPick={(lat, lng) => set({ startLat: lat, startLng: lng })}
                      height={240}
                    />
                  </Suspense>
                )}
              </div>
            )}
          </PbField>
        </div>
      )}

      {step === 2 && (
        <>
          <PbField label="La durée" hint="pauses comprises" error={errors.includes("duration") ? "Choisissez une durée." : undefined}>
            <div className="flex flex-wrap gap-2">{WALK_DURATIONS.map((d) => <button key={d} type="button" aria-pressed={draft.durationMin === d} className={pbChip(draft.durationMin === d)} onClick={() => set({ durationMin: d })}>{walkDurationLabel(d)}</button>)}</div>
          </PbField>
          <PbField label="La distance, à peu près" error={errors.includes("distance") ? "Choisissez une distance." : undefined}>
            <div className="flex flex-wrap gap-2">{WALK_DISTANCE_BANDS.map((b) => <button key={b} type="button" aria-pressed={draft.distanceBand === b} className={pbChip(draft.distanceBand === b)} onClick={() => set({ distanceBand: b })}>{WALK_DISTANCE_LABELS[b]}</button>)}</div>
          </PbField>
          <PbField label="Le parcours" error={errors.includes("shape") ? "Choisissez boucle ou aller-retour." : undefined}>
            <div className="flex flex-wrap gap-2">{WALK_SHAPES.map((x) => <button key={x} type="button" aria-pressed={draft.shape === x} className={pbChip(draft.shape === x)} onClick={() => set({ shape: x })}>{WALK_SHAPE_LABELS[x]}</button>)}</div>
          </PbField>
          <AlmaSays>{draft.shape === "aller_retour" ? "Au retour, on voit tout ce qu'on avait raté." : ""}</AlmaSays>
        </>
      )}

      {step === 3 && (
        <>
          {(single ? [{ key: "leave" as const, label: "Votre balade", hint: undefined, example: "" }] : WALK_MOMENTS).map((m) => (
            <PbField key={m.key} label={m.label} hint={m.hint}>
              <Textarea aria-label={m.label} value={moments[m.key]} rows={single ? 7 : 2} maxLength={single ? WALK_BODY_MAX : 180} onChange={(e) => tell(m.key, e.target.value)} placeholder={m.example} className="bg-card text-[17px] md:text-[17px]" data-testid={`walk-moment-${m.key}`} />
            </PbField>
          ))}
          <p role={errors.includes("body") ? "alert" : undefined} className={`m-0 text-[16px] ${errors.includes("body") ? "font-medium text-destructive" : "text-foreground/75"}`} data-testid="walk-body-left">
            {!momentsReady(moments, single) ? "Une phrase par moment suffit."
              : bodyLeft > 0 ? `Encore ${bodyLeft} caractères : un détail que l'on ne voit pas sur une carte.`
                : walkWordCount(draft.body) < MEMBER_WALK_WORDS_MIN ? `Encore quelques mots, ${MEMBER_WALK_WORDS_MIN} au moins.` : "C'est parfait. Les numéros et les liens sont retirés à l'envoi."}
          </p>
          <PbField label="Avec un chien" hint="(facultatif)">
            <div className="flex flex-wrap gap-2">
              {WALK_LEASHES.filter((l) => l !== "inconnu").map((l) => <button key={l} type="button" aria-pressed={draft.leash === l} className={pbChip(draft.leash === l)} onClick={() => set({ leash: draft.leash === l ? "inconnu" : l })}>{WALK_LEASH_LABELS[l]}</button>)}
              <button type="button" aria-pressed={draft.water} className={pbChip(draft.water)} onClick={() => set({ water: !draft.water })}>De l'eau en route</button>
              <button type="button" aria-pressed={draft.shade} className={pbChip(draft.shade)} onClick={() => set({ shade: !draft.shade })}>De l'ombre</button>
            </div>
            <p className="m-0 mt-2 text-[16px] text-foreground/75">{WALK_FOREST_LEASH_NOTE}</p>
          </PbField>
          {user?.id && (
            <PbField label="Une photo du chemin" hint={`(si vous voulez, ${MEMBER_WALK_PHOTOS_MAX} au plus)`}>
              <MissionPhotoUpload userId={user.id} photos={draft.photos} onChange={(photos) => set({ photos })} onUploadingChange={setUploading} maxPhotos={MEMBER_WALK_PHOTOS_MAX} />
              <p className="m-0 mt-2 text-[16px] text-foreground/75">La photo est réenregistrée à l'envoi, sa position GPS en est retirée.</p>
            </PbField>
          )}
        </>
      )}

      {step === STEPS.length && (
        <>
          <div className="pb-inline">{page}</div>
          <PbField label="Son nom" error={errors.includes("name") ? `Donnez un nom à la balade, ${MEMBER_WALK_NAME_MIN} caractères au moins.` : undefined}>
            <Input aria-label="Son nom" value={draft.name} maxLength={80} onChange={(e) => set({ name: e.target.value })} placeholder="Du Rosaire aux jardins de Fourvière" className={FIELD} data-testid="walk-name" />
          </PbField>
          <div className="flex flex-wrap gap-x-6">{STEPS.slice(0, 3).map((x, i) => <button key={x.label} type="button" className={PB_LINK} onClick={() => setStep(i + 1)}>{x.label}</button>)}</div>
          <p className="m-0 text-[17px]">L'équipe la relit avant de la mettre en ligne.{keys.enabled && " +10 points une fois publiée."}</p>
        </>
      )}
    </PublishShell>
  );
}
