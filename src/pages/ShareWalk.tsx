/**
 * Lot CLE5b2a (09/12/2026, maquette « Partager une balade » du canevas CLE4 et
 * CLE5, GO de Jérémie) : un membre partage une balade, depuis le guide d'une
 * ville (?ville=<slug du guide>) ou après une garde (?garde=<annonce>).
 * Aucun tracé ni position du téléphone : un départ choisi dans les lieux du
 * guide, sinon posé sur la carte. Reprise d'une balade à corriger :
 * ?modifier=<id>. Enregistrement par walk_save_member, puis relecture.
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

const WalkStartMap = lazy(() => import("@/components/walks/WalkStartMap"), "WalkStartMap");
const PLACES_SHOWN = 5;

function Chip({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`min-h-11 rounded-full border px-4 text-sm transition-colors ${
        selected ? "border-primary bg-primary/10 text-foreground" : "border-border bg-card text-foreground hover:border-primary/50"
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

  const guideParam = params.get("ville");
  const sitParam = params.get("garde");
  const editParam = params.get("modifier");

  // Contexte : guide, garde ou balade à reprendre.
  useEffect(() => {
    let alive = true;
    (async () => {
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
      setLoadError("Ouvrez ce formulaire depuis le guide d'une ville ou après une garde.");
    })();
    return () => { alive = false; };
  }, [editParam, sitParam, guideParam]);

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
  const set = (patch: Partial<MemberWalkDraft>) => { setDraft((d) => ({ ...d, ...patch })); setServerError(null); };

  const submit = async () => {
    if (!ctx) return;
    const found = memberWalkErrors(draft);
    setErrors(found);
    if (found.length > 0) return;
    setSaving(true);
    try {
      await saveMemberWalk(memberWalkPayload(draft, ctx.city, ctx.guideSlug), ctx.sitId, ctx.walkId);
      setSent(true);
      try {
        void trackEvent("walk_shared", {
          metadata: { source: ctx.sitId ? "garde" : "guide", start_from_guide: !!draft.startPlaceId, photos: draft.photos.length, edit: !!ctx.walkId },
        });
      } catch { /* mesure facultative */ }
    } catch (e) {
      setServerError(walkErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const back = ctx?.guideSlug ? `/guides/${ctx.guideSlug}` : ctx?.sitId ? `/sits/${ctx.sitId}` : "/dashboard";

  if (loadError) {
    return (
      <div className="mx-auto max-w-xl px-4 py-10 text-center">
        <PageMeta title="Partager une balade" description="Partagez une balade avec les membres du coin." noindex nofollow />
        <p className="font-heading text-xl font-semibold">{loadError}</p>
        <Button asChild variant="outline" className="mt-4 min-h-11"><Link to="/guides">Voir les guides de ville</Link></Button>
      </div>
    );
  }
  if (!ctx) return <div className="p-6 text-muted-foreground">Chargement…</div>;

  if (sent) {
    return (
      <div className="mx-auto max-w-xl space-y-4 px-4 py-10" data-testid="walk-share-sent">
        <PageMeta title="Balade envoyée" description="Votre balade est en relecture." noindex nofollow />
        <h1 className="font-heading text-2xl font-semibold">Merci, votre balade est en relecture</h1>
        <p className="text-[15px] leading-relaxed text-foreground">
          L'équipe la relit, puis elle rejoint le guide de {ctx.city}. Un message vous prévient dès sa mise en ligne.
        </p>
        {keys.enabled && <p className="text-sm font-semibold text-primary">+10 points une fois publiée.</p>}
        <Button className="min-h-11" onClick={() => navigate(back)}>Continuer</Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-5 px-4 pb-12 pt-5" data-testid="walk-share-form">
      <PageMeta title="Partager une balade" description="Partagez une balade avec les membres du coin." noindex nofollow />
      <header className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8A5D3B]">
          {ctx.sitId ? `Après votre garde à ${ctx.city}` : `Guide de ${ctx.city}`}
        </p>
        <h1 className="font-heading text-2xl font-semibold">Une balade à partager ?</h1>
        <p className="text-sm text-muted-foreground">
          Elle rejoint le guide de {ctx.city} après une relecture de l'équipe.
        </p>
      </header>

      {ctx.reviewNote && (
        <div role="status" className="rounded-xl border border-[#E4D3BF] bg-[#F6EFE6] p-3 text-sm" data-testid="walk-review-note">
          <strong>Le mot de l'équipe :</strong> {ctx.reviewNote}
        </div>
      )}

      <fieldset className="space-y-2" aria-invalid={errors.includes("start")}>
        <legend className="mb-2 text-sm font-semibold">
          {places.length > 0 ? `D'où part-elle ? Les lieux du guide de ${ctx.city}` : "D'où part-elle ? Un lieu public"}
        </legend>
        {shown.map((p) => {
          const checked = draft.startPlaceId === p.id && !otherPlace;
          return (
            <label key={p.id} className={`flex min-h-[52px] cursor-pointer items-center gap-3 rounded-xl border px-4 py-2 ${checked ? "border-primary bg-primary/10" : "border-border bg-card"}`}>
              <input
                type="radio"
                name="walk-start"
                checked={checked}
                onChange={() => { setOtherPlace(false); set({ startPlaceId: p.id, startLabel: p.name, startLat: p.latitude, startLng: p.longitude }); }}
                className="h-5 w-5 accent-primary"
              />
              <span className="flex flex-col">
                <span className="text-sm font-semibold">{p.name}</span>
                <span className="text-xs text-muted-foreground">{walkPlaceSubLabel(p)}</span>
              </span>
            </label>
          );
        })}
        <div className="flex flex-wrap gap-x-6" data-testid="walk-place-links">
          {places.length > PLACES_SHOWN && !showAll && (
            <button type="button" className="min-h-11 text-sm font-semibold text-primary" onClick={() => setShowAll(true)}>
              Voir les {places.length - PLACES_SHOWN} autres lieux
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

      <label className="flex flex-col gap-1 text-sm font-semibold">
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

      <fieldset aria-invalid={errors.includes("duration")}>
        <legend className="mb-2 text-sm font-semibold">Durée</legend>
        <div className="flex flex-wrap gap-2">
          {WALK_DURATIONS.map((d) => (
            <Chip key={d} selected={draft.durationMin === d} onClick={() => set({ durationMin: d })}>{walkDurationLabel(d)}</Chip>
          ))}
        </div>
        {errors.includes("duration") && <p className="mt-1 text-sm text-destructive">Choisissez une durée.</p>}
      </fieldset>

      <fieldset aria-invalid={errors.includes("distance")}>
        <legend className="mb-2 text-sm font-semibold">Distance, à peu près</legend>
        <div className="flex flex-wrap gap-2">
          {WALK_DISTANCE_BANDS.map((b) => (
            <Chip key={b} selected={draft.distanceBand === b} onClick={() => set({ distanceBand: draft.distanceBand === b ? null : b })}>{WALK_DISTANCE_LABELS[b]}</Chip>
          ))}
        </div>
        {errors.includes("distance") && <p className="mt-1 text-sm text-destructive">Choisissez une distance.</p>}
      </fieldset>

      <fieldset aria-invalid={errors.includes("shape")}>
        <legend className="mb-2 text-sm font-semibold">Le parcours</legend>
        <div className="flex flex-wrap gap-2">
          {WALK_SHAPES.map((s) => (
            <Chip key={s} selected={draft.shape === s} onClick={() => set({ shape: draft.shape === s ? null : s })}>{WALK_SHAPE_LABELS[s]}</Chip>
          ))}
        </div>
        {errors.includes("shape") && <p className="mt-1 text-sm text-destructive">Choisissez boucle ou aller-retour.</p>}
      </fieldset>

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

      <label className="flex flex-col gap-1 text-sm font-semibold">
        En deux phrases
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

      {serverError && <p role="alert" className="text-sm text-destructive">{serverError}</p>}

      <div className="space-y-2">
        <Button type="button" className="min-h-11 w-full" onClick={submit} disabled={saving || uploading} data-testid="walk-submit">
          {saving ? "Envoi…" : "Envoyer en relecture"}
        </Button>
        {keys.enabled && <p className="text-center text-sm text-primary">+10 points une fois publiée. Un message vous prévient dès sa mise en ligne.</p>}
        <Button type="button" variant="ghost" className="min-h-11 w-full" onClick={() => navigate(back)}>Plus tard</Button>
      </div>
    </div>
  );
}
