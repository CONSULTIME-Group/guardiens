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
import spotChien from "@/assets/missions/spot-chien-480.webp";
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
  walkPlaceSubLabel,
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

function Chip({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`min-h-12 rounded-full border px-4 text-left text-[15px] transition-colors ${
        selected ? "border-primary bg-primary/10 font-semibold text-primary" : "border-border bg-card text-foreground hover:border-primary/50"
      }`}
    >
      {children}
    </button>
  );
}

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

  const submit = async () => {
    if (!ctx) return;
    const found = memberWalkErrors(draft);
    setErrors(found);
    if (found.length > 0) {
      requestAnimationFrame(() => document.querySelector('[data-testid="walk-share-form"] [aria-invalid="true"]')?.scrollIntoView({ behavior: "smooth", block: "center" }));
      return;
    }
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

  if (sent) {
    return (
      <div className="mx-auto max-w-xl space-y-4 px-4 py-10" data-testid="walk-share-sent">
        <PageMeta title="Balade envoyée" description="Votre balade est en relecture." noindex nofollow />
        <h1 className="font-heading text-2xl font-semibold">Merci, votre balade est en relecture</h1>
        <p className="text-[15px] leading-relaxed text-foreground">
          L'équipe la relit, puis elle rejoint le guide {cityOf(city)}. Un message vous prévient dès sa mise en ligne.
        </p>
        {keys.enabled && <p className="text-sm font-semibold text-primary">+10 points une fois publiée.</p>}
        <Button className="min-h-11" onClick={() => navigate(back)}>Continuer</Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-5 px-4 pb-12 pt-5" data-testid="walk-share-form">
      <PageMeta title="Partager une balade" description="Partagez une balade avec les membres du coin." noindex nofollow />
      <header className="flex items-center gap-3">
        <div className="flex-1 space-y-2">
          {ctx.sitId && <p className="text-sm font-semibold text-[#8A5D3B]">Après votre garde à {city}</p>}
          <h1 className="font-heading text-[28px] font-semibold leading-tight">Une balade que vous aimez</h1>
          <p className="text-base leading-relaxed text-foreground/80">Elle rejoint le guide {cityOf(city)} après une relecture de l'équipe.</p>
        </div>
        <img src={spotChien} alt="" className="h-24 w-24 shrink-0 object-contain" />
      </header>
      {open && (
        <div className="flex items-center justify-between gap-3 border-y border-border text-base">
          <span>Autour de <strong className="font-semibold">{city}</strong></span>
          <button type="button" className="min-h-12 text-[15px] font-semibold text-primary" onClick={() => pickGuide(null)} data-testid="walk-change-city">Changer de ville</button>
        </div>
      )}

      {ctx.reviewNote && (
        <div role="status" className="rounded-xl border border-[#E4D3BF] bg-[#F6EFE6] p-3 text-sm" data-testid="walk-review-note">
          <strong>Le mot de l'équipe :</strong> {ctx.reviewNote}
        </div>
      )}

      <fieldset className="space-y-2" aria-invalid={errors.includes("start")}>
        <legend className="mb-2 text-[17px] font-semibold">D'où part-elle ?</legend>
        {startPoint && !otherPlace && (
          <Suspense fallback={<div className="h-[170px] rounded-xl bg-muted" />}>
            <WalkStartMap key={draft.startPlaceId ?? "lieu"} center={startPoint} point={startPoint} height={170} label={`Départ : ${draft.startLabel}`} />
          </Suspense>
        )}
        <div className="flex flex-wrap gap-2">
          {shown.map((p) => (
            <Chip
              key={p.id}
              selected={draft.startPlaceId === p.id && !otherPlace}
              onClick={() => { setOtherPlace(false); set({ startPlaceId: p.id, startLabel: p.name, startLat: p.latitude, startLng: p.longitude, ...(draft.name.trim() === "" || draft.name === draft.startLabel ? { name: p.name } : {}) }); }}
            >
              {p.name}
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap gap-x-6" data-testid="walk-place-links">
          {places.length > PLACES_SHOWN && !showAll && (
            <button type="button" className="min-h-11 text-sm font-semibold text-primary" onClick={() => setShowAll(true)}>
              Voir tous les lieux
            </button>
          )}
          {places.length > 0 && (
            <button
              type="button"
              className="min-h-11 text-sm font-semibold text-primary"
              onClick={() => { setOtherPlace(true); set({ startPlaceId: null, startLabel: "", startLat: null, startLng: null }); }}
              data-testid="walk-other-place"
            >
              Un autre lieu public
            </button>
          )}
        </div>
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
            <p className="text-xs text-muted-foreground">
              Touchez la carte pour placer le départ : un lieu public, à plus de 300 m {ctx.sitId ? "du logement gardé et " : ""}de chez vous.
            </p>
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
        <legend className="mb-2 text-[17px] font-semibold">Combien de temps ?</legend>
        <div className="flex flex-wrap gap-2">
          {WALK_DURATIONS.map((d) => (
            <Chip key={d} selected={draft.durationMin === d} onClick={() => set({ durationMin: d })}>{walkDurationLabel(d)}</Chip>
          ))}
        </div>
        {errors.includes("duration") && <p className="mt-1 text-sm text-destructive">Choisissez une durée.</p>}
      </fieldset>

      <fieldset aria-invalid={errors.includes("distance")}>
        <legend className="mb-2 text-[17px] font-semibold">Quelle distance, à peu près ?</legend>
        <div className="flex flex-wrap gap-2">
          {WALK_DISTANCE_BANDS.map((b) => (
            <Chip key={b} selected={draft.distanceBand === b} onClick={() => set({ distanceBand: draft.distanceBand === b ? null : b })}>{WALK_DISTANCE_LABELS[b]}</Chip>
          ))}
        </div>
        {errors.includes("distance") && <p className="mt-1 text-sm text-destructive">Choisissez une distance.</p>}
      </fieldset>

      <fieldset aria-invalid={errors.includes("shape")}>
        <legend className="mb-2 text-[17px] font-semibold">Quel parcours ?</legend>
        <div className="flex flex-wrap gap-2">
          {WALK_SHAPES.map((s) => (
            <Chip key={s} selected={draft.shape === s} onClick={() => set({ shape: draft.shape === s ? null : s })}>{WALK_SHAPE_LABELS[s]}</Chip>
          ))}
        </div>
        {errors.includes("shape") && <p className="mt-1 text-sm text-destructive">Choisissez boucle ou aller-retour.</p>}
      </fieldset>

      <label className="flex flex-col gap-2 text-[17px] font-semibold">
        Pourquoi vous l'aimez
        <textarea
          rows={4}
          value={draft.body}
          maxLength={WALK_BODY_MAX}
          onChange={(e) => set({ body: e.target.value })}
          placeholder="Le chemin, la montée, le coin où le chien aime s'arrêter, les chaussures à prévoir."
          className="rounded-xl border border-border bg-background px-3 py-2 text-base font-normal leading-relaxed"
          aria-invalid={errors.includes("body")}
          data-testid="walk-body"
        />
        <span className="text-xs font-normal text-muted-foreground">
          {draft.body.trim().length} / {MEMBER_WALK_BODY_MIN} caractères et {walkWordCount(draft.body)} / {MEMBER_WALK_WORDS_MIN} mots au moins. Les numéros et les liens sont retirés à l'envoi.
        </span>
        {errors.includes("body") && <span className="text-sm font-normal text-destructive">Décrivez la balade en deux phrases au moins : {MEMBER_WALK_BODY_MIN} caractères et {MEMBER_WALK_WORDS_MIN} mots.</span>}
      </label>

      <label className="flex flex-col gap-2 text-[17px] font-semibold">
        Son nom
        <input
          type="text"
          value={draft.name}
          maxLength={80}
          onChange={(e) => set({ name: e.target.value })}
          placeholder="Du Rosaire aux jardins de Fourvière"
          className="min-h-12 rounded-xl border border-border bg-background px-3 text-base font-normal"
          aria-invalid={errors.includes("name")}
          data-testid="walk-name"
        />
        {errors.includes("name") && <span className="text-sm font-normal text-destructive">Donnez un nom à la balade, {MEMBER_WALK_NAME_MIN} caractères au moins.</span>}
      </label>

      <details className="border-y border-border" data-testid="walk-extras" open={!!ctx.walkId}>
        <summary className="flex min-h-[52px] cursor-pointer items-center justify-between gap-3 text-base font-semibold text-primary">
          Laisse, point d'eau, photos
          <span className="text-sm font-normal text-muted-foreground">si vous voulez</span>
        </summary>
        <div className="space-y-5 pb-4 pt-2">
          <fieldset className="space-y-2">
            <legend className="mb-2 text-sm font-semibold">Le chien</legend>
            <div className="flex flex-wrap gap-2">
              {WALK_LEASHES.map((l) => (
                <Chip key={l} selected={draft.leash === l} onClick={() => set({ leash: l })}>{WALK_LEASH_LABELS[l]}</Chip>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">{WALK_FOREST_LEASH_NOTE} La fiche le rappelle d'elle-même.</p>
            <label className="flex min-h-11 items-center gap-3 text-sm">
              <input type="checkbox" checked={draft.water} onChange={(e) => set({ water: e.target.checked })} className="h-5 w-5 accent-primary" />
              Point d'eau sur le parcours
            </label>
            <label className="flex min-h-11 items-center gap-3 text-sm">
              <input type="checkbox" checked={draft.shade} onChange={(e) => set({ shade: e.target.checked })} className="h-5 w-5 accent-primary" />
              De l'ombre une bonne partie du chemin
            </label>
          </fieldset>
          {user?.id && (
            <div className="space-y-1">
              <p className="text-sm font-semibold">Une photo, si vous en avez ({MEMBER_WALK_PHOTOS_MAX} au plus)</p>
              <MissionPhotoUpload
                userId={user.id}
                photos={draft.photos}
                onChange={(photos) => set({ photos })}
                onUploadingChange={setUploading}
                maxPhotos={MEMBER_WALK_PHOTOS_MAX}
              />
              <p className="text-xs text-muted-foreground">La photo est réenregistrée à l'envoi, sa position GPS en est retirée.</p>
            </div>
          )}
        </div>
      </details>

      {serverError && <p role="alert" className="text-sm text-destructive">{serverError}</p>}

      <div className="space-y-2">
        <Button type="button" className="min-h-11 w-full" onClick={submit} disabled={saving || uploading} data-testid="walk-submit">
          {saving ? "Envoi…" : "Envoyer ma balade"}
        </Button>
        {keys.enabled && <p className="text-center text-sm text-primary">+10 points une fois publiée. Un message vous prévient dès sa mise en ligne.</p>}
        <Button type="button" variant="ghost" className="min-h-11 w-full" onClick={() => navigate(back)}>Plus tard</Button>
      </div>
    </div>
  );
}
