/**
 * Orchestrateur de la fiche annonce `/sits/:id`.
 *
 * Responsabilités :
 * 1. Charger les données (sit, owner, property, pets, ownerProfile, reviews, applications, sitter context).
 * 2. Détecter le rôle visiteur (owner vs sitter).
 * 3. Déléguer le rendu à `OwnerSitView` ou `SitterSitView`.
 *
 * Le détail des comportements vit dans les sous-vues.
 */
import { inListing, listingPhotos } from "@/lib/cover";
import LoadFailed from "@/components/shared/LoadFailed";
import { Suspense, useState, useEffect, useCallback, useRef } from "react";
import { useParams, Link, Navigate, useSearchParams, useLocation } from "@/lib/router-compat";
import { viewFromState } from "@/lib/sitViewSource";
import Head from "@/components/seo/Head";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { geocodeCity } from "@/lib/geocode";
import { loadSitLocationLabel } from "@/lib/sitLocationLoad";
import SitDetailSkeleton from "@/components/skeletons/SitDetailSkeleton";
import { IncompleteProfileBadge } from "@/components/sits/IncompleteProfileBadge";
import OwnerCarQuestion, { shouldAskOwnerCar } from "@/components/sits/OwnerCarQuestion";
import { lazyWithRetry } from "@/lib/lazyWithRetry";

// Lot perf 6 : vue propriétaire et vue gardien dans deux fichiers ; chacun ne
// charge que la sienne. Celle de l'espace actif part dès l'ouverture de la
// page, en même temps que les lectures de l'annonce.
const loadOwnerView = () => import("@/components/sits/views/OwnerSitView");
const loadSitterView = () => import("@/components/sits/views/SitterSitView");
const OwnerSitView = lazyWithRetry(loadOwnerView, "OwnerSitView");
const SitterSitView = lazyWithRetry(loadSitterView, "SitterSitView");import { useSitRealtime } from "@/components/sits/views/useSitRealtime";
import { useAlmaCulturalFact } from "@/hooks/useAlmaCulturalFact";
import { useAlmaUsageNudge } from "@/hooks/useAlmaUsageNudge";
import { backfillOwnerGalleryDimensions } from "@/lib/backfillGalleryDimensions";
import fallbackMarrakech from "@/assets/fallback-marrakech.webp";
import { trackEvent } from "@/lib/analytics";
import type { SitData } from "@/components/sits/views/types";
import { OWN_SIT_COLUMNS, ownSitLookupColumn } from "@/lib/ownSitAccess";
import { markMilestone } from "@/lib/perfMarks";
import { useAdmin } from "@/hooks/useAdmin";
import { useAccessLevel } from "@/hooks/useAccessLevel";
import { fiche1Active, fiche1UsesPublicSheet, hasFiche1KeepParam } from "@/lib/fiche1";
import { fetchMySitInvitation } from "@/lib/sitInvitation";

/**
 * Cible disparue (annonce retirée ou supprimée, souvent ouverte depuis une
 * notification « Nouvelle annonce près de chez vous »). Lot C1 (01/11/2026) :
 * on reste sur une page qui dit ce qui s'est passé et propose les annonces
 * proches, au lieu de renvoyer vers « Mes annonces » de l'espace actif.
 */
const MissingSitRedirect = () => {
  useEffect(() => {
    void trackEvent("sit_missing_viewed", { source: "/sits/:id" });
  }, []);
  return (
    <main className="mx-auto max-w-md px-6 py-16 text-center space-y-4">
      <Head><meta name="robots" content="noindex, nofollow" /></Head>
      <h1 className="font-heading text-2xl font-semibold text-foreground">Cette annonce a été retirée</h1>
      <p className="text-sm leading-relaxed text-muted-foreground">
        Son propriétaire l'a retirée de Guardiens. D'autres maisons attendent un gardien près de chez vous.
      </p>
      <div className="flex flex-col items-center gap-3 pt-2">
        <Link to="/recherche" className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
          Voir les annonces près de chez vous
        </Link>
        <Link to="/sits" className="inline-flex min-h-[44px] items-center text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">
          Mes annonces
        </Link>
      </div>
    </main>
  );
};

/**
 * Photo d'ambiance par défaut quand la propriété n'a aucune photo en base.
 * Évite que la fiche détail soit visuellement vide (cohérent avec
 * LiveListingsStrip côté landing).
 */
const fallbackImageForGeo = (city: string | null, country: string | null): string | null => {
  const c = (city || "").toUpperCase();
  const co = (country || "").toUpperCase();
  if (c.includes("MARRAKECH") || c.includes("MARRAKESH") || co === "MAROC" || co === "MOROCCO") {
    return fallbackMarrakech;
  }
  return null;
};

const SitDetail = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const { user, activeRole, switchRole } = useAuth();
  useEffect(() => {
    void (activeRole === "owner" ? loadOwnerView() : loadSitterView()).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [searchParams, setSearchParams] = useSearchParams();

  // Lot L1 : « Passer en espace gardien pour postuler » proposé par Alma.
  // La bascule ne vaut que pour un compte qui a déjà l'espace gardien ;
  // les autres voient l'invitation d'activation habituelle sur la fiche.
  useEffect(() => {
    if (searchParams.get("espace") !== "gardien" || !user) return;
    if ((user.role === "both" || user.role === "sitter") && activeRole !== "sitter") switchRole("sitter", "fiche_annonce");
    const next = new URLSearchParams(searchParams);
    next.delete("espace");
    setSearchParams(next, { replace: true });
  }, [searchParams, user, activeRole, switchRole, setSearchParams]);

  // Alma étape 1, compagnon culturel + usage_nudge sur la fiche annonce.
  useAlmaCulturalFact({ surface: "sit_detail", context: { role: activeRole } });
  useAlmaUsageNudge({
    surface: "sit_detail",
    role: activeRole === "owner" ? "owner" : "sitter",
    state: "any",
  });

  const [sit, setSit] = useState<SitData | null>(null);
  const [owner, setOwner] = useState<any>(null);
  const [property, setProperty] = useState<any>(null);
  /** Lot SC4 : la question voiture vient d'être répondue sur cette page. */
  const [carAnsweredHere, setCarAnsweredHere] = useState(false);
  const [pets, setPets] = useState<any[]>([]);
  const [ownerProfile, setOwnerProfile] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [sitterProfile, setSitterProfile] = useState<any>(null);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [appCount, setAppCount] = useState(0);
  const [pendingAppCount, setPendingAppCount] = useState(0);
  const [hasApplied, setHasApplied] = useState(false);
  // Lot X3a (B-03) : statut de la candidature du visiteur (null sans candidature).
  const [myApplicationStatus, setMyApplicationStatus] = useState<string | null>(null);
  // Lot CAND1 : dates d'arrivée et d'ouverture de la candidature, pour l'accusé de réception.
  const [myApplicationTimes, setMyApplicationTimes] = useState<{ createdAt: string | null; viewedAt: string | null } | null>(null);
  const [hasReviewedThisSit, setHasReviewedThisSit] = useState(false);
  const [initialLogementOverride, setInitialLogementOverride] = useState("");
  const [initialAnimauxOverride, setInitialAnimauxOverride] = useState("");
  const [ownerGallery, setOwnerGallery] = useState<{ id: string; photo_url: string; category?: string | null }[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const sitViewFired = useRef<string | null>(null);

  useEffect(() => {
    if (!id) return;
    // Reset complet à chaque changement d'annonce pour éviter qu'un CTA
    // (candidater, déjà postulé, déjà reviewé…) ne fuite d'une fiche à l'autre.
    setLoading(true);
    setLoadFailed(false);
    setSit(null);
    setOwner(null);
    setProperty(null);
    setPets([]);
    setOwnerProfile(null);
    setReviews([]);
    setSitterProfile(null);
    setCoords(null);
    setAppCount(0);
    setPendingAppCount(0);
    setHasApplied(false);
    setMyApplicationStatus(null);
    setHasReviewedThisSit(false);
    setInitialLogementOverride("");
    setInitialAnimauxOverride("");
    setOwnerGallery([]);
    const load = async () => {
      // Lecture via la RPC masquée : dates et champs libres sont filtrés côté
      // serveur pour tout visiteur qui n'est ni propriétaire ni gardien accepté.
      const { data: sitRows, error: sitError } = await supabase.rpc("get_public_sit", { p_param: id });
      let sitData = (sitRows as any[] | null)?.[0];
      // Lot X3a (A-04) : l'auteur relit sa propre annonce expirée ou annulée
      // sous sa RLS, mêmes colonnes que la RPC, dates jamais masquées.
      if (!sitData && user?.id) {
        const { data: ownRow, error: ownError } = await supabase
          .from("sits")
          .select(OWN_SIT_COLUMNS)
          .eq(ownSitLookupColumn(id), id)
          .eq("user_id", user.id)
          .maybeSingle();
        if (ownRow) sitData = { ...(ownRow as any), status: String((ownRow as any).status), dates_hidden: false };
        else if (ownError) { setLoadFailed(true); setLoading(false); return; }
      }
      // Une panne n'est pas une annonce retirée.
      if (!sitData && sitError) { setLoadFailed(true); setLoading(false); return; }
      if (!sitData) {
        setLoading(false);
        return;
      }
      // Lot RCH13 (13/12/2026) : toutes les lectures qui ne dépendent que de
      // l'annonce partent ensemble (avant : neuf allers-retours successifs,
      // élément principal affiché vers 6 s au 75e centile au téléphone).
      const sitId = (sitData as any).id as string;
      const isOwnerViewer = !!user?.id && user.id === (sitData as any).user_id;
      const [privateRes, ownerRes, propRes, ownerProfRes, reviewsRes, galleryRes, fullPetsRes, countRes, viewerReads] = await Promise.all([
        // La RPC masquée n'expose qu'une liste blanche de colonnes. Le propriétaire
        // doit récupérer en plus ses champs privés (photo de couverture, notes
        // spécifiques, raison de dépublication), sinon l'auto-save débounced
        // réécrirait des valeurs vides par-dessus le contenu réel.
        isOwnerViewer
          ? supabase
              .from("sits")
              .select("cover_photo_url, logement_override, animaux_override, last_unpublished_reason, absence_reason, sitter_expectations, specific_expectations")
              .eq("id", sitId)
              .maybeSingle()
          : Promise.resolve({ data: null }),
        supabase.from("public_profiles").select("*").eq("id", sitData.user_id).limit(1),
        supabase.from("properties").select("*").eq("id", sitData.property_id).limit(1),
        supabase.from("owner_profiles").select("*").eq("user_id", sitData.user_id).limit(1),
        // Lot J2d : même source que la liste de l'onglet Avis (ReviewsDisplay),
        // avis publiés et validés hors annulation, dates de la garde comprises.
        supabase.rpc("public_profile_reviews", { p_user_id: sitData.user_id }),
        // Galerie propriétaire = source de vérité unique pour les photos.
        supabase
          .from("owner_gallery")
          .select("id, photo_url, shows, position, category")
          .eq("user_id", sitData.user_id)
          .order("position", { ascending: true }),
        // Animaux complets (propriétaire, admin, gardien accepté) ; repli sur
        // la vue publique plus bas.
        sitData.property_id
          ? supabase.from("pets").select("*").eq("property_id", sitData.property_id)
          : Promise.resolve({ data: null }),
        // L'URL peut porter un slug : les requêtes par sit_id exigent l'UUID réel.
        supabase.rpc("get_sit_application_counts", { p_sit_id: sitId }),
        user
          ? Promise.all([
              supabase.from("sitter_profiles").select("*").eq("user_id", user.id).limit(1),
              supabase
                .from("applications")
                .select("id, status, created_at, viewed_at")
                .eq("sit_id", sitId)
                .eq("sitter_id", user.id)
                .limit(1),
              supabase
                .from("reviews")
                .select("id")
                .eq("sit_id", sitId)
                .eq("reviewer_id", user.id)
                .limit(1),
            ])
          : Promise.resolve(null),
      ]);

      // Sans ses champs privés, l'enregistrement automatique du propriétaire réécrirait du vide.
      if ((privateRes as any)?.error) { setLoadFailed(true); setLoading(false); return; }
      const ownerFields: Record<string, any> = (privateRes as any)?.data ?? {};
      setSit({ ...(sitData as any), ...ownerFields } as SitData);
      setInitialLogementOverride(ownerFields.logement_override || "");
      setInitialAnimauxOverride(ownerFields.animaux_override || "");

      const ownerData = ownerRes.data?.[0] ?? null;
      const propertyData = propRes.data?.[0] ?? null;
      const reviewRows = (reviewsRes.data ?? []) as any[];
      const reviewerIds = Array.from(new Set(
        reviewRows.map((r: any) => r.reviewer_id).filter(Boolean),
      )) as string[];
      const fullPets = (fullPetsRes as any)?.data as any[] | null;

      // Seconde vague, en parallèle : ce qui dépend de la première.
      const [memberRes, locationLabel, revProfsRes, safePetsRes] = await Promise.all([
        // SEC1 : repli sur la vue membre quand la ligne complète n'est pas lisible.
        ownerProfRes.data?.[0]
          ? Promise.resolve({ data: null })
          : supabase
              .from("member_owner_profiles" as any)
              .select("*")
              .eq("user_id", sitData.user_id)
              .maybeSingle(),
        // Lot L1 : libellé de localisation jamais vide (src/lib/sitLocation.ts).
        loadSitLocationLabel(sitData as any, ownerData as any),
        // Hydratation RLS-safe des reviewers via la vue publique.
        reviewerIds.length > 0
          ? supabase
              .from("public_profiles")
              .select("id, first_name, avatar_url")
              .in("id", reviewerIds)
          : Promise.resolve({ data: null }),
        // Repli anonyme : projection EXPLICITE, jamais select("*"). Un star
        // sur une vue ne prouve rien (special_needs en était absent avant le
        // 20/08/2026, ce qui rendait evalSpecialNeeds muet pour tout
        // visiteur anonyme). Verrou : affinity-input-parity.test.ts exige
        // species, special_needs et breed ici.
        propertyData && !(fullPets && fullPets.length > 0)
          ? supabase
              .from("public_pets" as any)
              .select("id, property_id, species, breed, name, age, photo_url, character, activity_level, alone_duration, walk_duration, special_needs")
              .eq("property_id", propertyData.id)
          : Promise.resolve({ data: null }),
      ]);

      const ownerProfileData: any = ownerProfRes.data?.[0] ?? (memberRes as any)?.data ?? null;

      // Injecter les photos owner_gallery dans property pour le hero.
      // Fallback géo : si aucune photo (owner_gallery + property.photos vides),
      // on injecte une photo d'ambiance par ville/pays (ex: Marrakech) pour
      // ne pas afficher une fiche détail vide. Symétrique au LiveListingsStrip.
      // Lot PHOTO13 : le dessin en premier, et aucune photo écartée ne revient par le logement.
      const shownPhotos = (galleryRes.data || []).filter((g: any) => sitData.user_id === user?.id || inListing(g, sitData.cover_photo_url));
      const mergedPhotos = listingPhotos((galleryRes.data || []) as any[], (propertyData as any)?.photos, sitData.cover_photo_url, sitData.user_id === user?.id);
      const sitCityRaw = (sitData as any)?.city || null;
      const sitCountryRaw = (sitData as any)?.country || null;
      const fallbackPhoto = mergedPhotos.length === 0 && !propertyData?.cover_photo_url
        ? fallbackImageForGeo(sitCityRaw, sitCountryRaw)
        : null;
      const enrichedProperty = propertyData
        ? {
            ...propertyData,
            photos: mergedPhotos.length > 0 ? mergedPhotos : (fallbackPhoto ? [fallbackPhoto] : []),
            cover_photo_url: propertyData.cover_photo_url || fallbackPhoto || null,
          }
        : propertyData;

      // Override : la ville/pays de l'annonce priment sur le profil (résidence secondaire, étranger).
      const sitCity = (sitData as any)?.city?.trim();
      const sitCountry = (sitData as any)?.country?.trim();
      const baseOwner = ownerData && (sitCity || (sitCountry && sitCountry !== "FR"))
        ? { ...ownerData, city: sitCity || ownerData.city, country: sitCountry || (ownerData as any).country || "FR" }
        : ownerData;
      const effectiveOwner = baseOwner ? { ...baseOwner, location_label: locationLabel } : baseOwner;

      setOwner(effectiveOwner);
      setProperty(enrichedProperty);
      // Entrée d'affinité complète (parité verrouillée par
      // affinity-input-parity.test.ts) : les colonnes d'owner_profiles
      // viennent du select("*"), les politiques accompagnants de l'annonce
      // (RPC get_public_sit), la voiture requise de la propriété.
      setOwnerProfile(
        ownerProfileData
          ? {
              ...ownerProfileData,
              accepts_sitter_pets: (sitData as any)?.accepts_sitter_pets ?? null,
              accepts_sitter_children: (sitData as any)?.accepts_sitter_children ?? null,
              car_required: (propertyData as any)?.car_required ?? null,
            }
          : null,
      );
      if (reviewerIds.length > 0) {
        const revMap = new Map<string, any>();
        (((revProfsRes as any)?.data ?? []) as any[]).forEach((p: any) => revMap.set(p.id, { first_name: p.first_name, avatar_url: p.avatar_url }));
        reviewRows.forEach((r: any) => {
          r.reviewer = r.reviewer_id ? revMap.get(r.reviewer_id) ?? null : null;
        });
      }
      setReviews(reviewRows);
      setOwnerGallery(shownPhotos.map((g: any) => ({ id: g.id, photo_url: g.photo_url })));

      if (effectiveOwner?.city) {
        // Le pays de l'annonce borne le géocodage : sans lui, la ville d'un
        // propriétaire établi hors France serait cherchée en France.
        geocodeCity(effectiveOwner.city, sitCountry).then((result) => {
          if (result) setCoords({ lat: result.lat, lng: result.lng });
        });
      }

      if (propertyData) {
        if (fullPets && fullPets.length > 0) setPets(fullPets);
        else setPets((((safePetsRes as any)?.data) as any) || []);
      }

      const counts = (countRes as any)?.data?.[0];
      setAppCount(counts?.app_count || 0);
      setPendingAppCount(counts?.pending_app_count || 0);

      if (viewerReads) {
        const [spRes, appRes, reviewRes] = viewerReads as any[];
        setSitterProfile(spRes.data?.[0] ?? null);
        if (appRes.data?.[0]) {
          setHasApplied(true);
          setMyApplicationStatus(((appRes.data[0] as any).status as string | undefined) ?? null);
          setMyApplicationTimes({
            createdAt: ((appRes.data[0] as any).created_at as string | undefined) ?? null,
            viewedAt: ((appRes.data[0] as any).viewed_at as string | undefined) ?? null,
          });
        }
        setHasReviewedThisSit(!!reviewRes.data?.[0]);
      }

      setLoading(false);
    };
    load();
  }, [id, user, attempt]);

  // Realtime : applications + sit. Le hook met à jour les compteurs et patche
  // localement les champs susceptibles de changer (statut, accepting_applications…).
  const handleSitPatch = useCallback((patch: Partial<SitData>) => {
    setSit((prev) => (prev ? ({ ...prev, ...patch } as SitData) : prev));
  }, []);
  const handleApplicationsCounts = useCallback(
    ({ appCount, pendingAppCount }: { appCount: number; pendingAppCount: number }) => {
      setAppCount(appCount);
      setPendingAppCount(pendingAppCount);
    },
    [],
  );
  useSitRealtime({
    sitId: sit?.id,
    enabled: !!user,
    onSitChange: handleSitPatch,
    onApplicationsChange: handleApplicationsCounts,
  });

  // Lot FICHE1 : un gardien sans candidature ni invitation lit la fiche unique
  // (/annonces/:id). Une arrivée depuis cette fiche (?from=share) reste ici :
  // aucune boucle entre les deux adresses.
  const { isAdmin, loading: adminLoading } = useAdmin();
  const access = useAccessLevel();
  const [fiche1Invited, setFiche1Invited] = useState<boolean | null>(null);
  const fiche1Candidate =
    !!user &&
    !!sit &&
    !adminLoading &&
    activeRole === "sitter" &&
    user.id !== (sit as any).user_id &&
    sit.status === "published" &&
    !hasApplied &&
    !myApplicationStatus &&
    !!(sit as any).slug &&
    searchParams.get("from") !== "share" &&
    !hasFiche1KeepParam(location.search) &&
    fiche1Active(isAdmin);
  useEffect(() => {
    if (!fiche1Candidate || !sit?.id || !user?.id) return;
    let cancelled = false;
    fetchMySitInvitation(sit.id, user.id)
      .then((inv) => { if (!cancelled) setFiche1Invited(!!inv); })
      .catch(() => { if (!cancelled) setFiche1Invited(true); });
    return () => { cancelled = true; };
  }, [fiche1Candidate, sit?.id, user?.id]);
  const fiche1Pending = fiche1Candidate && (fiche1Invited === null || access.loading);
  const fiche1Redirect =
    fiche1Candidate &&
    fiche1Invited === false &&
    !access.loading &&
    fiche1UsesPublicSheet({
      active: true,
      isOwner: false,
      sitStatus: sit?.status,
      hasApplication: false,
      hasInvitation: false,
      canApply: access.canApplyGuards,
      keepParam: false,
    });

  // Vue membre : `/sits/:id` est la route où atterrissent tous les gardiens
  // connectés (recherche, emails, redirection depuis `/annonces/:id`). Sans cet
  // événement, les vues des membres n'étaient jamais comptées.
  useEffect(() => {
    if (!sit?.id || sitViewFired.current === sit.id) return;
    // Lot FICHE1 : la vue se compte sur la fiche unique quand le gardien y part.
    if (fiche1Pending || fiche1Redirect) return;
    sitViewFired.current = sit.id;
    const ownerOfSit = !!user && user.id === (sit as any).user_id;
    const viewerType = !user
      ? "anonymous"
      : ownerOfSit
        ? "owner_of_sit"
        : activeRole === "sitter"
          ? "gardien"
          : "proprio";
    try {
      trackEvent("sit_view", {
        source: "/sits/:id",
        metadata: { sit_id: sit.id, viewer_type: viewerType, from: viewFromState(location.state) },
      });
    } catch {}
  }, [sit?.id, user, activeRole, fiche1Pending, fiche1Redirect]);

  // Revalidation silencieuse de l'indexation SEO : si le visiteur est l'owner,
  // on mesure et persiste les dimensions des photos historiques manquantes
  // pour réactiver le filtre `isIndexable` sur la page publique.
  useEffect(() => {
    if (!user || !sit || user.id !== (sit as any).user_id) return;
    backfillOwnerGalleryDimensions(user.id);
  }, [user, sit]);

  // Lot perf 1 : jalon SIT_HERO (contenu de la fiche affiché), src/lib/perfMarks.ts.
  useEffect(() => {
    if (!loading && sit) markMilestone("SIT_HERO");
  }, [loading, sit]);




  if (loading) return <SitDetailSkeleton />;
  if (loadFailed) {
    return <LoadFailed className="mx-auto my-16 max-w-md" what="Cette annonce n'a pas pu s'afficher." onRetry={() => setAttempt((n) => n + 1)} />;
  }
  if (!sit) {
    /* Cible disparue (annonce annulée ou supprimée), souvent atteinte depuis une
       notification : on ramène vers la liste des annonces avec un message. */
    return <MissingSitRedirect />;
  }
  if (id?.startsWith("demo-")) return <Navigate to="/search" replace />;
  if (fiche1Redirect) return <Navigate to={`/annonces/${(sit as any).slug}`} replace state={location.state} />;
  if (fiche1Pending) return <SitDetailSkeleton />;

  // `user_id` et `dates_hidden` viennent de get_public_sit : si le serveur a
  // masqué la fiche, le visiteur n'est ni propriétaire ni gardien accepté,
  // donc jamais la vue propriétaire.
  const isOwner = !!user && sit.user_id === user.id && (sit as any).dates_hidden !== true;


  return (
    <div className="px-3 pt-4 pb-44 md:p-10 md:pb-40 max-w-4xl mx-auto">
      <Head>
        <title>{sit.title ? `${sit.title} · Mon annonce` : "Mon annonce"}</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      {isOwner && ownerProfile?.profile_completion != null && (
        <div className="mb-3">
          <IncompleteProfileBadge
            profileCompletion={ownerProfile.profile_completion}
            isOwnerViewer={isOwner}
          />
        </div>
      )}

      {isOwner && property?.id && (carAnsweredHere || shouldAskOwnerCar(property, sit.status)) && (
        <OwnerCarQuestion
          propertyId={property.id}
          sitId={sit.id}
          onAnswered={(car_required, car_required_answered_at) => {
            // La carte reste affichée pour dire « Merci, c'est noté ».
            setCarAnsweredHere(true);
            setProperty((p: any) => (p ? { ...p, car_required, car_required_answered_at } : p));
          }}
        />
      )}

      <Suspense fallback={<SitDetailSkeleton />}>
      {isOwner ? (
        <OwnerSitView
          sit={sit}
          setSit={setSit}
          owner={owner}
          property={property}
          pets={pets}
          ownerProfile={ownerProfile}
          reviews={reviews}
          coords={coords}
          appCount={appCount}
          pendingAppCount={pendingAppCount}
          hasReviewedThisSit={hasReviewedThisSit}
          initialLogementOverride={initialLogementOverride}
          initialAnimauxOverride={initialAnimauxOverride}
          ownerGallery={ownerGallery}
          setOwnerGallery={setOwnerGallery}
          currentUserId={user!.id}
        />
      ) : (
        <SitterSitView
          sit={sit}
          setSit={setSit}
          owner={owner}
          property={property}
          pets={pets}
          ownerProfile={ownerProfile}
          reviews={reviews}
          coords={coords}
          appCount={appCount}
          setAppCount={setAppCount}
          hasApplied={hasApplied}
          setHasApplied={setHasApplied}
          myApplicationStatus={myApplicationStatus}
          setMyApplicationStatus={setMyApplicationStatus}
          myApplicationTimes={myApplicationTimes}
          hasReviewedThisSit={hasReviewedThisSit}
          sitterProfile={sitterProfile}
          currentUserId={user?.id || ""}
          activeRole={activeRole}
        />
      )}
      </Suspense>
    </div>
  );
};

export default SitDetail;
