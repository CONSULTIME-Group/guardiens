// Page publique partagée d'une annonce, accessible sans compte, indexable.
import { useQuery } from "@tanstack/react-query";
// Utilisée pour le partage externe (Facebook, LinkedIn, WhatsApp, lien direct).
// Les meta og:* sont injectées impérativement par PageMeta ; les caches sociaux liront index.html
// après prerender (Prerender.io / Cloudflare Worker, TODO infra).
import { inListing, listingPhotos } from "@/lib/cover";
import { calendarDate, daysBetween, daysFromToday, isPastDay } from "@/lib/calendarDate";
import { Suspense, useState, useEffect, useLayoutEffect, useRef } from "react";
import { useTranslation } from "@/i18n/react";
import { useParams, Link, useNavigate, useLocation } from "@/lib/router-compat";
import { viewFromState } from "@/lib/sitViewSource";
import { stripGluedText } from "@/lib/sitSlugClean";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import PageMeta from "@/components/PageMeta";
import {
  ArrowLeft,
  ExternalLink,
} from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { trackEvent } from "@/lib/analytics";
import { logger } from "@/lib/logger";
import { captureDigestAttribution } from "@/lib/digestAttribution";
import { isSitEndDatePast, isSitRichEnough, parisTodayForIndex } from "@/lib/sitIndexability";
import { sortReviewsNewestFirst } from "@/lib/reviewDates";
import NearbySitsModule from "@/components/sits/NearbySitsModule";
import { DEFAULT_OG_IMAGE } from "@/data/siteRoutes";
import LegacyProjetRedirect from "@/components/seo/LegacyProjetRedirect";
import { movedSlug, sitIdRange, sitSlugSuffix } from "@/lib/sitSlugSuffix";


import { lazyWithRetry } from "@/lib/lazyWithRetry";
// Lot perf 6 : fenêtre de candidature réservée aux membres, hors du fichier
// de la fiche (un visiteur ne la charge jamais).
const ApplicationModal = lazyWithRetry(() => import("@/components/sits/ApplicationModal"), "ApplicationModal");
import { useSubscriptionAccess } from "@/hooks/useSubscriptionAccess";
import PublicHeader from "@/components/layout/PublicHeader";
import PublicFooter from "@/components/layout/PublicFooter";
import PublicSitView from "@/components/sits/PublicSitView";
import {
  ENV_LABELS as envLabels,
  TYPE_LABELS as typeLabels,
} from "@/components/sits/shared/sitConstants";
import { petSpeciesLabelLower } from "@/lib/petLabels";
import { publicFirstName } from "@/lib/displayName";
import { loadSitLocationLabel } from "@/lib/sitLocationLoad";
import { applicationAvailability } from "@/lib/applicationCap";
import { STARTED_SIT_NOTICE, isStartedOpenSit } from "@/lib/sitStarted";
import { markMilestone } from "@/lib/perfMarks";
import { takeSitPrefetch } from "@/lib/sitPrefetch";
import { deptCodeFromPostal } from "@/lib/sitLocation";
import SitDepartmentLink from "@/components/seo/SitDepartmentLink";
import { DEPT_NAMES } from "@/lib/departments";
import { buildSitTitle } from "@/lib/seoTitle";
import { publicPeriodLabel } from "@/lib/sitPeriod";
import { fiche1Active, fiche1UsesPublicSheet, hasFiche1KeepParam, sitAsks } from "@/lib/fiche1";
import { fetchMySitInvitation } from "@/lib/sitInvitation";
import { useAccessLevel } from "@/hooks/useAccessLevel";

type ViewerType = "anonymous" | "gardien" | "proprio" | "owner_of_sit" | "admin";

// ─── Lecture de la fiche (lot SSR-B) ───
// La lecture est separee de son application aux etats de la page : le serveur l'execute pour
// rendre la fiche d'un visiteur, le navigateur l'execute comme avant et applique le resultat.
type SitBundle = {
  param: string;
  sit: any | null;
  /** Adresse en UUID alors qu'une adresse lisible existe : la fiche redirige vers elle. */
  redirectSlug: string | null;
  owner: any | null;
  property: any | null;
  pets: any[];
  ownerProfile: any | null;
  hasHouseGuide: boolean;
  badges: { badge_key: string; count: number }[];
  avgRating: string | null;
  reviewCount: number;
  latestReviews: { overall_rating: number; comment: string; created_at: string; sit_start_date?: string | null; sit_end_date?: string | null }[];
  applied: boolean;
  accepted: boolean;
  liveAppCount: number | null;
  isAdmin: boolean;
};

const emptySitBundle = (param: string): SitBundle => ({
  param,
  sit: null,
  redirectSlug: null,
  owner: null,
  property: null,
  pets: [],
  ownerProfile: null,
  hasHouseGuide: false,
  badges: [],
  avgRating: null,
  reviewCount: 0,
  latestReviews: [],
  applied: false,
  accepted: false,
  liveAppCount: null,
  isAdmin: false,
});

async function loadSitBundle(
  param: string,
  user: { id: string } | null,
  /** Faux quand la page a quitte cette fiche : la lecture s'arrete a l'etape suivante. */
  stillWanted: () => boolean = () => true,
): Promise<SitBundle> {
  const bundle = emptySitBundle(param);
  // Param peut être un UUID (URL legacy) ou un slug SEO.
  // Les dates sont masquées côté serveur par get_public_sit (fuite réseau).
  const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const isUuid = UUID_RE.test(param);
  // Lot perf 5 : un visiteur reprend les lectures lancées par le HTML.
  const pre = typeof window === "undefined" ? null : await takeSitPrefetch(param, !user);
  const { data: sitRows, error: sitErr } = pre
    ? { data: pre.sit as any, error: null }
    : await supabase.rpc("get_public_sit", { p_param: param });
  if (!stillWanted()) return bundle;
  if (sitErr) throw sitErr;
  const sitData = (sitRows as any[])?.[0];
  if (!sitData) {
    // Lot SLUG1 : ancienne adresse d'une annonce renommée, retrouvée par ses 6 derniers signes.
    const suffix = isUuid ? null : sitSlugSuffix(param);
    if (suffix) {
      const [lo, hi] = sitIdRange(suffix);
      const { data: moved } = await supabase.from("sits").select("slug").gte("id", lo).lte("id", hi).limit(2);
      if (!stillWanted()) return bundle;
      bundle.redirectSlug = movedSlug(param, moved as { slug: string | null }[] | null);
    }
    return bundle;
  }
  bundle.sit = sitData;


  // 301-like : si on est arrivés via UUID mais qu'un slug existe, on
  // remplace l'URL par la version slug (mieux pour SEO, partages, CTR).
  if (isUuid && sitData.slug && sitData.slug !== param) {
    bundle.redirectSlug = sitData.slug;
    return bundle;
  }
  const id = sitData.id;


  // Lot perf 2 : toutes les lectures de la fiche partent ensemble, dès
  // l'annonce connue (elles ne dépendent que d'elle et du membre). Six
  // salves en série auparavant : la fiche attendait 3,6 s sans ralenti.
  const propertyId = sitData.property_id ?? null;
  // Même lecture que maybeSingle : une ligne, sinon rien.
  const single = (rows: any[] | undefined) => (rows && rows.length === 1 ? rows[0] : null);
  const ownerProfileLoad = async (): Promise<any> => {
    if (!propertyId) return null;
    if (pre) return single(pre.ownerProfile);
    try {
      if (!user) {
        // Visiteur : seule la vue publique lui est ouverte.
        const { data: publicRow, error: publicError } = await supabase
          .from("public_owner_profiles" as any)
          .select("presence_expected, welcome_notes, environments, preferred_sitter_types, home_ambiance, languages, interests, life_pace")
          .eq("user_id", sitData.user_id)
          .maybeSingle();
        if (publicError) throw publicError;
        return (publicRow as any) || null;
      }
      const { data: opRow } = await supabase
        .from("owner_profiles")
        .select("presence_expected, visits_allowed, overnight_guest, space_usage, smoker_accepted, rules_notes, meeting_preference, handover_preference, welcome_notes, news_frequency, news_format, communication_notes, competences, competences_disponible, specific_expectations, experience_required, environments, preferred_sitter_types, home_ambiance, languages, interests, life_pace")
        .eq("user_id", sitData.user_id)
        .maybeSingle();
      // SEC1 : owner_profiles complet pour le propriétaire, l'admin et le
      // gardien en discussion ou accepté. Les autres membres lisent la vue
      // membre (sans foyer ni habitudes de contact), les visiteurs la vue publique.
      const { data: memberRow } = opRow
        ? { data: null }
        : await supabase
            .from("member_owner_profiles" as any)
            .select("presence_expected, visits_allowed, overnight_guest, space_usage, smoker_accepted, rules_notes, meeting_preference, handover_preference, welcome_notes, news_frequency, news_format, environments, preferred_sitter_types, home_ambiance, languages, interests, life_pace")
            .eq("user_id", sitData.user_id)
            .maybeSingle();
      if (opRow || memberRow) return opRow || memberRow;
      const { data: publicRow, error: publicError } = await supabase
        .from("public_owner_profiles" as any)
        .select("presence_expected, welcome_notes, environments, preferred_sitter_types, home_ambiance, languages, interests, life_pace")
        .eq("user_id", sitData.user_id)
        .maybeSingle();
      if (publicError) throw publicError;
      return (publicRow as any) || null;
    } catch (e) { logger.warn("[PublicSitDetail] owner_profile load failed", { error: (e as any)?.message }); return null; }
  };
  const petsLoad = async (): Promise<any[] | null> => {
    if (!propertyId) return null;
    if (pre) return pre.pets ?? [];
    try {
      const { data: petsData, error } = await supabase.from("public_pets" as any).select("*").eq("property_id", propertyId);
      if (error) throw error;
      return (petsData as any[]) || [];
    } catch (e) { logger.warn("[PublicSitDetail] pets load failed", { error: (e as any)?.message }); return null; }
  };
  const houseGuideLoad = async (): Promise<boolean | null> => {
    if (!propertyId) return null;
    if (pre) return !!single(pre.houseGuide);
    try {
      const { data: hgRow } = await supabase
        .from("house_guides")
        .select("id")
        .eq("property_id", propertyId)
        .maybeSingle();
      return !!hgRow;
    } catch (e) { logger.warn("[PublicSitDetail] house_guide load failed", { error: (e as any)?.message }); return null; }
  };
  const applicationLoad = async (): Promise<{ applied: boolean; accepted: boolean }> => {
    if (!user) return { applied: false, accepted: false };
    try {
      const { data: appRows, error } = await supabase.from("applications").select("id, status").eq("sit_id", id!).eq("sitter_id", user.id).limit(1);
      if (error) throw error;
      return { applied: !!appRows?.[0], accepted: appRows?.[0]?.status === "accepted" };
    } catch (e) { logger.warn("[PublicSitDetail] applications check failed", { error: (e as any)?.message }); return { applied: false, accepted: false }; }
  };
  // Lot Y1 : « Candidatures complètes » se calcule à l'écran à partir
  // du nombre de candidatures vivantes et du plafond (membre connecté,
  // la fonction de décompte est fermée aux visiteurs anonymes).
  const appCountLoad = async (): Promise<number | null> => {
    if (!user || !(sitData.max_applications && sitData.status === "published" && sitData.accepting_applications !== false)) return null;
    try {
      const { data: countRows, error } = await supabase.rpc("get_sit_application_counts", { p_sit_id: sitData.id });
      if (error) throw error;
      return (countRows as any)?.[0]?.app_count ?? 0;
    } catch (e) { logger.warn("[PublicSitDetail] application counts failed", { error: (e as any)?.message }); return null; }
  };
  const adminLoad = async (): Promise<boolean> => {
    if (!user || sitData.user_id === user.id) return false;
    try {
      const { data: roleRows } = await supabase.from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin").limit(1);
      return !!roleRows?.[0];
    } catch { return false; }
  };

  const asRes = (data: any[] | undefined) => Promise.resolve({ data: data ?? [], error: null } as any);
  const [ownerRes, propRes, reviewsRes, badgeRes, galleryRes, petsData, ownerProfileRow, hasGuide, appState, liveCount, isAdmin] = await Promise.all([
    ...(pre
      ? [asRes(pre.owner), asRes(pre.property), asRes(pre.reviews), asRes(pre.badges), asRes(pre.gallery)]
      : [
    supabase.from("public_profiles").select("id, first_name, city, postal_code, avatar_url, identity_verified, bio, completed_sits_count, is_founder").eq("id", sitData.user_id).limit(1),
    supabase.from("properties").select("*").eq("id", sitData.property_id).limit(1),
    // Lot J2d (CGU 9.7) : fonction publique, ouverte aux visiteurs, qui
    // porte les dates de la garde et écarte les avis d'annulation (lot Z).
    supabase.rpc("public_profile_reviews", { p_user_id: sitData.user_id }),
    supabase.from("public_badge_attributions").select("badge_id").eq("user_id", sitData.user_id),
    supabase.from("owner_gallery").select("photo_url, shows, position, width, height").eq("user_id", sitData.user_id).order("position", { ascending: true }),
      ]),
    petsLoad(),
    ownerProfileLoad(),
    houseGuideLoad(),
    applicationLoad(),
    appCountLoad(),
    adminLoad(),
  ]);

  if (!stillWanted()) return bundle;
  const ownerData = ownerRes.data?.[0] ?? null;
  const propertyData = propRes.data?.[0] ?? null;
  const galleryRows = ((galleryRes.data || []) as any[]).filter((g) => inListing(g, (sitData as any).cover_photo_url));
  const galleryUrls = galleryRows.map((g) => g.photo_url).filter(Boolean);
  // Photos « qualité indexation » : largeur connue ≥ 800px
  const galleryHiQualityCount = galleryRows.filter((g) => (g.width || 0) >= 800 && (g.height || 0) >= 600).length;
  const enrichedProperty = propertyData
    ? { ...propertyData, photos: listingPhotos((galleryRes.data || []) as any[], (propertyData as any).photos, (sitData as any).cover_photo_url), _hiQualityCount: galleryHiQualityCount }
    : propertyData;

  if (!ownerData) {
    logger.warn("[PublicSitDetail] public_profiles vide", { sit_id: sitData.id, user_id: sitData.user_id, error: ownerRes.error?.message });
  }
  if (galleryUrls.length === 0) {
    logger.warn("[PublicSitDetail] owner_gallery vide", {
      sit_id: sitData.id,
      user_id: sitData.user_id,
      property_id: sitData.property_id,
      property_photos_count: Array.isArray((propertyData as any)?.photos) ? (propertyData as any).photos.length : 0,
      error: galleryRes.error?.message,
    });
  }

  // Lot L1 : aucune commune n'est déduite d'un code postal (un code
  // postal couvre souvent plusieurs communes). Libellé de repli partagé.
  let enrichedOwner: any = ownerData;

  // Override : si l'annonce porte une ville/pays spécifiques (résidence secondaire,
  // garde à l'étranger), ils priment sur la ville du profil propriétaire.
  const sitCity = (sitData as any).city?.trim();
  const sitCountry = (sitData as any).country?.trim();
  if (enrichedOwner && (sitCity || (sitCountry && sitCountry !== "FR"))) {
    enrichedOwner = {
      ...enrichedOwner,
      city: sitCity || enrichedOwner.city,
      country: sitCountry || (enrichedOwner as any).country || "FR",
    } as any;
  }
  const locationLabel = await loadSitLocationLabel(sitData as any, ownerData as any);
  if (!stillWanted()) return bundle;
  if (enrichedOwner) enrichedOwner = { ...enrichedOwner, location_label: locationLabel };

  bundle.owner = enrichedOwner;
  bundle.property = enrichedProperty;

  const reviewsRaw = sortReviewsNewestFirst((reviewsRes.data || []) as any[]);
  const seenIds = new Set<string>();
  const reviews = reviewsRaw.filter((r: any) => {
    if (!r?.id || seenIds.has(r.id)) return false;
    seenIds.add(r.id);
    return true;
  });
  bundle.reviewCount = reviews.length;
  if (reviews.length > 0) {
    bundle.avgRating = (reviews.reduce((s: number, r: any) => s + r.overall_rating, 0) / reviews.length).toFixed(1);
  }
  const withComment = reviews
    .filter((r: any) => typeof r.comment === "string" && r.comment.trim().length > 0)
    .slice(0, 2);
  bundle.latestReviews = withComment as any;

  const badgeMap = new Map<string, number>();
  (badgeRes.data || []).forEach((b: any) => badgeMap.set(b.badge_id, (badgeMap.get(b.badge_id) || 0) + 1));
  bundle.badges = Array.from(badgeMap.entries()).map(([badge_key, count]) => ({ badge_key, count })).sort((a, b) => b.count - a.count);

  if (propertyData) {
    if (petsData) bundle.pets = petsData;
    bundle.ownerProfile = ownerProfileRow;
    if (hasGuide !== null) bundle.hasHouseGuide = hasGuide;
  }
  bundle.applied = appState.applied;
  bundle.accepted = appState.accepted;
  bundle.liveAppCount = liveCount;
  bundle.isAdmin = isAdmin;
  return bundle;
}

const PublicSitDetail = () => {
 const { id: rawParam } = useParams<{ id: string }>();
 const param = rawParam?.replace(/[\s\u00A0\u200B-\u200D\uFEFF]+/g, "") || undefined;
 const navigate = useNavigate();
  const location = useLocation();
 const { user, hasSession, activeRole } = useAuth();
 const { t } = useTranslation();
 const { hasAccess } = useSubscriptionAccess();
 // Lot FICHE1 : la fiche unique pour un gardien sans candidature ni invitation.
 const access = useAccessLevel();
 const [fiche1Gate, setFiche1Gate] = useState<{ applied: boolean; invited: boolean; sitId: string } | null>(null);
 const [applyQuestions, setApplyQuestions] = useState<string[]>([]);
  // Lot SSR-B : le serveur lit la fiche comme un visiteur et la rend complete. Le navigateur
  // reprend cette lecture (meme cache) pour ses etats de depart, sans la refaire. Hors de ce
  // cas (navigation dans le site, membre connecte), la lecture se fait dans l'effet plus bas.
  const { data: serverBundle } = useQuery({
    queryKey: ["public-sit-ssr", param],
    enabled: typeof window === "undefined" && !!param && stripGluedText(param) === param,
    staleTime: Infinity,
    queryFn: () => loadSitBundle(param!, null),
  });
  const serverBundleUsed = useRef(false);
  const initial = serverBundle && serverBundle.param === param ? serverBundle : null;
  const initialShown = initial && initial.sit && !initial.redirectSlug ? initial : null;
 const [sit, setSit] = useState<any>(initial?.sit ?? null);
 const [owner, setOwner] = useState<any>(initialShown?.owner ?? null);
 const [property, setProperty] = useState<any>(initialShown?.property ?? null);
 const [pets, setPets] = useState<any[]>(initialShown?.pets ?? []);
 const [ownerProfile, setOwnerProfile] = useState<any>(initialShown?.ownerProfile ?? null);
 const [hasHouseGuide, setHasHouseGuide] = useState(initialShown?.hasHouseGuide ?? false);
 const [badges, setBadges] = useState<{ badge_key: string; count: number }[]>(initialShown?.badges ?? []);
 const [avgRating, setAvgRating] = useState<string | null>(initialShown?.avgRating ?? null);
 const [reviewCount, setReviewCount] = useState(initialShown?.reviewCount ?? 0);
 const [latestReviews, setLatestReviews] = useState<{ overall_rating: number; comment: string; created_at: string; sit_start_date?: string | null; sit_end_date?: string | null }[]>(initialShown?.latestReviews ?? []);
  const [loading, setLoading] = useState(!initial);
  const [loadError, setLoadError] = useState<string | null>(initial && !initial.sit ? "not_found" : null);
  const [canonicalRedirect, setCanonicalRedirect] = useState<string | null>(
    initial?.redirectSlug ? `/annonces/${initial.redirectSlug}` : null,
  );
 const [applyOpen, setApplyOpen] = useState(false);
 const [hasApplied, setHasApplied] = useState(false);
 const [isAcceptedSitter, setIsAcceptedSitter] = useState(false);
 /** Lot Y1 : candidatures vivantes, lues pour un membre connecté seulement. */
 const [liveAppCount, setLiveAppCount] = useState<number | null>(null);

  const [viewerType, setViewerType] = useState<ViewerType>("anonymous");

 const sitViewFired = useRef(false);

  // Lot perf 12 : la vraie fiche remplace son premier affichage (src/boot/bootSitEntry.ts)
  // dès son premier rendu, avant que le navigateur ne peigne.
  useLayoutEffect(() => {
    if (loading) return;
    const done = (window as unknown as { __guardiensBootSitDone?: () => void }).__guardiensBootSitDone;
    if (typeof done === "function") done();
  }, [loading]);

  // Lot perf 1 : jalon SIT_HERO (contenu de la fiche affiché), src/lib/perfMarks.ts.
  useEffect(() => {
    if (!loading && sit) markMilestone("SIT_HERO");
  }, [loading, sit]);

  useEffect(() => {
    if (!loading && (loadError || !sit)) {
      window.prerenderReady = true;
    }
  }, [loading, loadError, sit]);

  // Mesure d'ouverture de la fiche, une fois par fiche affichee.
  const fireSitView = (id: string, resolvedViewer: ViewerType) => {
    if (!sitViewFired.current) {
      sitViewFired.current = true;
      const attr = captureDigestAttribution(id);
      try {
        trackEvent("sit_view", {
          source: "/annonces/:id",
          metadata: {
            sit_id: id,
            viewer_type: resolvedViewer,
            from: viewFromState(location.state),
            from_digest: !!attr,
            digest_email_id: attr?.email_id ?? null,
          },
        });
      } catch {}
      if (attr) {
        try {
          trackEvent("sitter_digest_cta_clicked", {
            source: "/annonces/:id",
            metadata: { sit_id: id, email_id: attr.email_id ?? null },
          });
        } catch {}
      }
    }
  };

  const applySitBundle = (b: SitBundle) => {
    setSit(b.sit);
    if (b.redirectSlug) return;
    setOwner(b.owner);
    setProperty(b.property);
    setReviewCount(b.reviewCount);
    setAvgRating(b.avgRating);
    setLatestReviews(b.latestReviews);
    setBadges(b.badges);
    setPets(b.pets);
    setOwnerProfile(b.ownerProfile);
    setHasHouseGuide(b.hasHouseGuide);
    if (b.applied) setHasApplied(true);
    if (b.accepted) setIsAcceptedSitter(true);
    if (b.liveAppCount !== null) setLiveAppCount(b.liveAppCount);
  };

  useLayoutEffect(() => {
    let active = true;
    const commit = (update: () => void) => { if (active) update(); };
    // Lot SSR-B : fiche deja rendue par le serveur pour un visiteur, les etats sont poses
    // depuis sa lecture (voir serverBundle plus haut). Aucune seconde lecture.
    if (!serverBundleUsed.current && serverBundle && serverBundle.param === param && !user) {
      serverBundleUsed.current = true;
      if (serverBundle.sit && !serverBundle.redirectSlug) fireSitView(serverBundle.sit.id, "anonymous");
      return;
    }
    serverBundleUsed.current = true;
    setLoading(true); setLoadError(null); setCanonicalRedirect(null); setSit(null); setOwner(null); setProperty(null);
    setPets([]); setOwnerProfile(null); setHasHouseGuide(false); setBadges([]);
    setAvgRating(null); setReviewCount(0); setLatestReviews([]); setHasApplied(false);
    setIsAcceptedSitter(false); setLiveAppCount(null); setViewerType("anonymous"); sitViewFired.current = false;
    if (!param) { setLoadError("not_found"); setLoading(false); return; }
    // Lot HOME7 : un lien partagé arrive parfois avec le début de la phrase
    // suivante collé à l'adresse. L'adresse nettoyée reprend la main.
    const cleaned = stripGluedText(param);
    if (cleaned !== param) {
      setCanonicalRedirect(`/annonces/${cleaned}${window.location.search}${window.location.hash}`);
      setLoading(false);
      return;
    }
    const load = async () => {
      try {
        const bundle = await loadSitBundle(param, user ? { id: user.id } : null, () => active);
        if (!active) return;
        if (!bundle.sit && bundle.redirectSlug) {
          commit(() => setCanonicalRedirect(`/annonces/${bundle.redirectSlug}${window.location.search}${window.location.hash}`));
          return;
        }
        if (!bundle.sit) {
          commit(() => setLoadError("not_found"));
          return;
        }
        const sitData = bundle.sit;
        commit(() => applySitBundle(bundle));
        if (bundle.redirectSlug) {
          commit(() => setCanonicalRedirect(`/annonces/${bundle.redirectSlug}${window.location.search}${window.location.hash}`));
          return;
        }
        const id = sitData.id;
        const appState = { applied: bundle.applied, accepted: bundle.accepted };
        const isAdmin = bundle.isAdmin;

        let resolvedViewer: ViewerType = "anonymous";
        if (user) {
          if (sitData.user_id === user.id) {
            resolvedViewer = "owner_of_sit";
          } else {
            if (isAdmin) {
              resolvedViewer = "admin";
            } else {
              const role = (user as any).role;
              // Un compte "both" ou "owner" qui navigue en mode gardien
              // (toggle Propriétaire/Gardien positionné sur "sitter") doit
              // atterrir sur la vue complète, pas sur l'aperçu public.
              if (activeRole === "sitter") resolvedViewer = "gardien";
              else if (role === "owner") resolvedViewer = "proprio";
              else if (role === "both") resolvedViewer = "proprio";
              else resolvedViewer = "gardien";
            }
          }
        }
        if (!active) return;
        commit(() => setViewerType(resolvedViewer));

        // Rôle simple "gardien" : redirection auto vers la vue gardien.
        // "proprio" (incluant "both" par défaut) : on reste sur l'aperçu public ;
        // les "both" voient un toggle pour basculer en vue gardien.
        if (resolvedViewer === "gardien") {
          // Lot FICHE1 : interrupteur ouvert, le gardien sans candidature ni
          // invitation reste sur cette fiche ; la décision attend son niveau
          // d'accès (effet plus bas). Sinon, l'ancienne fiche comme avant.
          if (fiche1Active(isAdmin) && sitData.status === "published" && !hasFiche1KeepParam(location.search)) {
            const invited = await fetchMySitInvitation(id, user!.id).then((inv) => !!inv).catch(() => true);
            if (!active) return;
            commit(() => setFiche1Gate({ applied: appState.applied, invited, sitId: id }));
            return;
          }
          navigate(`/sits/${id}?from=share`, { replace: true, state: location.state });
          return;
        }

        fireSitView(id, resolvedViewer);
      } catch (e: any) {
        logger.warn("[PublicSitDetail] load failed", { sit_param: param, error: e?.message });
        commit(() => setLoadError("error"));
      } finally {
        commit(() => setLoading(false));
      }
    };
    void load();
    return () => { active = false; };
  }, [param, user, navigate]);


  // Lot FICHE1 : décision de la fiche unique, une fois le niveau d'accès connu.
  useEffect(() => {
    if (!fiche1Gate || access.loading) return;
    const stay = fiche1UsesPublicSheet({
      active: true,
      isOwner: false,
      sitStatus: "published",
      hasApplication: fiche1Gate.applied,
      hasInvitation: fiche1Gate.invited,
      canApply: access.canApplyGuards,
      keepParam: false,
    });
    if (!stay) {
      navigate(`/sits/${fiche1Gate.sitId}?from=share`, { replace: true, state: location.state });
      return;
    }
    if (sitViewFired.current) return;
    sitViewFired.current = true;
    try {
      trackEvent("sit_view", {
        source: "/annonces/:id",
        metadata: { sit_id: fiche1Gate.sitId, viewer_type: "gardien", fiche: "fiche1", from: viewFromState(location.state) },
      });
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fiche1Gate, access.loading, access.canApplyGuards]);

 if (canonicalRedirect) return <LegacyProjetRedirect target={canonicalRedirect} title="Annonce déplacée" description="Cette annonce est disponible à son adresse actuelle." />;
 if (loading) {
 return (
 <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 md:py-10 space-y-6 animate-pulse">
 <PageMeta title="Chargement de l’annonce" description="Chargement de l’annonce Guardiens." noindex noCanonical ready={false} />
 <div className="h-[280px] md:h-[420px] rounded-3xl bg-muted" />
 <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
 {Array.from({ length: 4 }).map((_, i) => (
 <div key={i} className="h-24 rounded-2xl bg-muted" />
 ))}
 </div>
 <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
 <div className="lg:col-span-2 space-y-4">
 <div className="h-10 rounded-xl bg-muted" />
 <div className="h-40 rounded-2xl bg-muted" />
 <div className="h-64 rounded-2xl bg-muted" />
 </div>
 <div className="space-y-4">
 <div className="h-48 rounded-2xl bg-muted" />
 <div className="h-32 rounded-2xl bg-muted" />
 </div>
 </div>
 <span className="sr-only">{t("sit_detail.loading")}</span>
 </div>
 );
 }
  if (loadError === "not_found" || (!loading && !sit && loadError !== "error")) {
    return (
      <div className="max-w-2xl mx-auto p-6 md:p-10 text-center space-y-3">
        <PageMeta title="Annonce indisponible" description="Cette annonce n’est plus disponible sur Guardiens." noindex noCanonical statusCode={404} />
        <h1 className="font-heading text-2xl font-semibold">{t("sit_detail.not_found_title")}</h1>
        <p className="text-muted-foreground text-sm">{t("sit_detail.not_found_body")}</p>
        <Link to="/" className="inline-flex text-primary text-sm font-medium hover:underline">{t("sit_detail.back_home")}</Link>
      </div>
    );
  }
  if (loadError === "error") {
    return (
      <div className="max-w-2xl mx-auto p-6 md:p-10 text-center space-y-3">
        <PageMeta title="Annonce momentanément indisponible" description="Cette annonce n’a pas pu être chargée. Vous pouvez réessayer dans un instant." noindex noCanonical statusCode={503} />
        <h1 className="font-heading text-2xl font-semibold">{t("sit_detail.error_title")}</h1>
        <p className="text-muted-foreground text-sm">{t("sit_detail.error_body")}</p>
        <button onClick={() => window.location.reload()} className="inline-flex text-primary text-sm font-medium hover:underline">{t("sit_detail.reload")}</button>
      </div>
    );
  }
  if (!sit) return null;
  // Les gardes déjà attribuées ou passées (confirmed, in_progress, completed,
  // archived) restent entièrement consultables (HTTP 200, noindex) : elles
  // montrent la vie de la communauté. Les brouillons et les annulées restent privés.
  const CLOSED_STATUSES = ["confirmed", "in_progress", "completed", "archived"];
  const isClosedSit = CLOSED_STATUSES.includes(String(sit.status));
  // Une garde n'est PASSÉE que si sa date de fin est strictement antérieure à
  // aujourd'hui. Le statut n'est pas fiable (une annonce archivée peut avoir
  // des dates à venir). Sans end_date, on considère la garde comme non passée :
  // le doute profite à la protection du domicile (calendrier d'absence).
  const isPastSit = (() => {
    if (!sit.end_date) return false;
    return isPastDay(sit.end_date);
  })();
  if (sit.status !== "published" && !isClosedSit) return <div className="max-w-2xl mx-auto p-6 md:p-10 text-center"><PageMeta title="Annonce indisponible" description="Cette annonce n’est plus disponible sur Guardiens." noindex noCanonical statusCode={404} /><p className="text-muted-foreground">{t("sit_detail.unavailable")}</p></div>;
  // Le masquage des dates est décidé côté serveur (get_public_sit) : les
  // colonnes start_date et end_date arrivent nulles, elles ne transitent pas.
  const hideDates = sit.dates_hidden === true;
  // Lot RGPD1 : un visiteur non connecté reçoit la période, jamais les dates
  // exactes d'une annonce ouverte (get_public_sit, migration 0200).
  const membersOnlyDates = sit.dates_members_only === true;
  const visitorPeriod = membersOnlyDates ? publicPeriodLabel(sit.period_label, sit.duration_days) : null;



 const photos: string[] = property?.photos || [];
 const formatDate = (d: string | null) => d ? format(calendarDate(d), "d MMMM yyyy", { locale: fr }) : "";
 const environments = (sit.environments || []).length > 0
 ? sit.environments
 : (property?.environment ? [property.environment] : []);

 // Durée en jours (utilisée dans le pitch + label de date naturel)
 const durationDays = (() => {
 if (!sit.start_date || !sit.end_date) return null;
 const span = daysBetween(sit.start_date, sit.end_date);
 if (span === null || span < 0) return null;
 return Math.max(1, span + 1);
 })();

 // Jours avant le début (pour le badge d'urgence)
 const daysUntilStart = (() => {
 if (!sit.start_date) return null;
 return daysFromToday(sit.start_date);
 })();
 const urgencyLabel = (() => {
 // Une annonce close ou passée n'a jamais de badge d'urgence, connecté ou non.
 if (isClosedSit || isPastSit) return null;
 if (hideDates) return null;
 if (daysUntilStart == null || daysUntilStart < 0) return null;
 if (daysUntilStart === 0) return "Commence aujourd'hui";
 if (daysUntilStart === 1) return "Commence demain";
 if (daysUntilStart <= 14) return `Dans ${daysUntilStart} jours`;
 return null;
 })();

 // Label date naturel : « Du 5 au 15 août 2026 · 11 jours ».
 // Sur une garde pourvue ou terminée, les dates précises sont masquées aux
 // visiteurs : elles révéleraient les périodes d'absence du foyer.
 const naturalDateLabel = (() => {
 if (hideDates) return isPastSit ? "Garde passée" : "Dates non communiquées";
 if (membersOnlyDates) return visitorPeriod ?? "Période communiquée aux membres";
 if (!sit.start_date || !sit.end_date) return "Dates flexibles";
 const startDay = format(calendarDate(sit.start_date), "d MMMM", { locale: fr });
 const endDay = format(calendarDate(sit.end_date), "d MMMM yyyy", { locale: fr });
 const base = `Du ${startDay} au ${endDay}`;
 return durationDays ? `${base} · ${durationDays} jour${durationDays > 1 ? "s" : ""}` : base;
 })();


 // Résumé des animaux pour le pitch (« 2 chats », « un chien et un chat »)
 const capitalize = (s: string) => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
 const petsPitchSummary = (() => {
 if (pets.length === 0) return "leurs animaux";
 if (pets.length === 1) {
 const p = pets[0];
 return `${capitalize(p.name)} (${petSpeciesLabelLower(p.species) ?? "animal"})`;
 }
 // Groupe par espèce
 const byKind: Record<string, number> = {};
 pets.forEach((p: any) => {
 const k = petSpeciesLabelLower(p.species) ?? "animal";
 byKind[k] = (byKind[k] || 0) + 1;
 });
 return Object.entries(byKind)
.map(([kind, n]) => `${n} ${kind}${n > 1 ? "s" : ""}`)
.join(" et ");
 })();

 // ── SEO / OG ──
  const ownerCountry = ((owner as any)?.country as string | undefined)?.trim() || (sit as any)?.country?.trim() || "FR";
  // Source de vérité : la ville portée par l'annonce (résidence secondaire,
  // étranger), avec repli sur la ville du profil propriétaire.
  const sitCity = ((sit as any)?.city as string | undefined)?.trim() || owner?.city?.trim() || owner?.location_label || "";
  // Lot RCH8 : département de la garde (annonce, sinon code postal du propriétaire).
  const sitDeptCode = ownerCountry === "FR"
    ? ((sit as any)?.departement_code as string | undefined)?.trim() || deptCodeFromPostal((owner as any)?.postal_code)
    : null;
  const sitRegion = sitDeptCode ? (DEPT_NAMES[sitDeptCode] ?? DEPT_NAMES[sitDeptCode.padStart(2, "0")] ?? null) : null;
  const cityForTitle = (sitCity && ownerCountry && ownerCountry !== "FR")
    ? `${sitCity} (${ownerCountry})`
    : (sitCity || "France");
 const startFmt = hideDates || !sit.start_date ? "" : format(calendarDate(sit.start_date), "d MMMM", { locale: fr });
 const endFmt = hideDates || !sit.end_date ? "" : format(calendarDate(sit.end_date), "d MMMM yyyy", { locale: fr });
 const datesShort = startFmt && endFmt
   ? `du ${startFmt} au ${endFmt}`
   : (hideDates ? (isPastSit ? "garde passée" : "annonce close") : (membersOnlyDates && sit.period_label ? String(sit.period_label) : "dates flexibles"));



 const petsSummary = pets.length > 0
 ? pets.map((p: any) => `${p.name} (${petSpeciesLabelLower(p.species) ?? "animal"})`).join(", ")
 : "animaux à confier";

 // Titre de l'annonce + ville (si dispo), sans suffixe : PageMeta ajoute " | Guardiens".
 // Lot SEO-META1 : seule la partie titre est raccourcie, jamais la ville, au dernier
 // mot entier, pour un titre final de 60 caractères au plus (src/lib/seoTitle.ts).
 const ownerCity = sitCity;
 const truncatedTitle = buildSitTitle(sit.title, ownerCity);

 // og:description, ville (si dispo) + dates en français + description courte du logement
 const propertyDescShort = property?.description
 ? (property.description.length > 80 ? property.description.slice(0, 77) + "…" : property.description)
 : "";
 const datesPart = startFmt && endFmt
   ? `Du ${startFmt} au ${endFmt}.`
   : (hideDates ? (isPastSit ? "Garde terminée." : "Annonce close.") : (visitorPeriod ? `${visitorPeriod}.` : "Dates flexibles."));


 const cityPart = ownerCity ? `${ownerCity}. ` : "";
 const ogDescription = propertyDescShort
 ? `${cityPart}${datesPart} ${propertyDescShort} Partagez la confiance entre gens du coin avec Guardiens.`
 : "Partez l'esprit tranquille avec un gardien à proximité. Guardiens, c'est la confiance entre gens du coin.";
 const truncatedDesc = ogDescription.length > 200 ? ogDescription.slice(0, 197) + "…" : ogDescription;

 // SEO description (≤160 char), distincte de og:description
 const ownerFirstName = publicFirstName(owner?.first_name);
 const seoDescription = `Garde à ${cityForTitle} ${datesShort}. ${petsSummary}. ${ownerFirstName || "Un membre"} cherche un gardien à proximité sur Guardiens. Guardiens est gratuit.`;
 const truncatedSeoDesc = seoDescription.length > 160 ? seoDescription.slice(0, 157) + "…" : seoDescription;

  // Canonical TOUJOURS sur le domaine de prod : sur preview/lovableproject,
  // le partage social (FB/LinkedIn/WhatsApp) doit pointer vers guardiens.fr
  // où le prerender sert les meta OG. Sinon, aperçu vide / URL moche.
  const sitSeg = (sit.slug && sit.slug.trim().length > 0) ? sit.slug : sit.id;
  const canonicalUrl = `https://guardiens.fr/annonces/${sitSeg}`;

 // og:image, visuel personnalisé généré à la volée (photo de couverture réelle
 // de l'annonce + titre + ville + dates + animaux + propriétaire). Servi par
 // l'edge function `og-sit` (1200×630, optimisé Facebook/LinkedIn/WhatsApp/X).
 // Sur une garde pourvue ou terminée, l'image dynamique porterait les dates :
 // on retombe sur le visuel générique.
 const ogImageUrl = hideDates
   ? DEFAULT_OG_IMAGE
   : `https://erhccyqevdyevpyctsjj.supabase.co/functions/v1/og-sit?id=${sit.id}&v=cover-only-20260522`;
 const ogImageAlt = `${sit.title || "Annonce de garde"}, ${cityForTitle}, ${datesShort}`;

 const jsonLd: Record<string, any> = {
 "@context": "https://schema.org",
 "@type": "Service",
 name: sit.title || `Garde d'animaux, de maison et de jardin à ${cityForTitle}`,
 description: truncatedSeoDesc,
 serviceType: ["House Sitting", "Pet Sitting"],
 provider: {
 "@type": "Person",
 name: ownerFirstName || "Membre Guardiens",
 ...(owner?.identity_verified && {
   hasCredential: {
     "@type": "EducationalOccupationalCredential",
     credentialCategory: "Identity Verified",
     recognizedBy: { "@type": "Organization", name: "Guardiens" },
   },
 }),
 },
 ...(ogImageUrl && { image: ogImageUrl }),
 areaServed: {
   "@type": "City",
   name: cityForTitle,
   // Lot RCH8 : région (département) et pays réels, lus par les moteurs.
   address: {
     "@type": "PostalAddress",
     addressLocality: sitCity || cityForTitle,
     ...(sitRegion && { addressRegion: sitRegion }),
     addressCountry: ownerCountry || "FR",
   },
 },
 offers: {
 "@type": "Offer",
 price: "0",
 priceCurrency: "EUR",
  description: "Guardiens est gratuit.",
 availability: hideDates ? "https://schema.org/SoldOut" : "https://schema.org/InStock",
 // Aucune date exposée sur une garde pourvue ou terminée.
 ...(!hideDates && sit.start_date && { validFrom: sit.start_date }),
 ...(!hideDates && sit.end_date && { validThrough: sit.end_date }),
 },
 ...(owner?.completed_sits_count && owner.completed_sits_count > 0 && {
   interactionStatistic: {
     "@type": "InteractionCounter",
     interactionType: "https://schema.org/PerformAction",
     userInteractionCount: owner.completed_sits_count,
     name: "Gardes réalisées comme gardien par ce membre",
   },
 }),
 };


  // Critère d'indexation : règle de richesse partagée avec
  // scripts/generate-sitemap.mjs (src/lib/sitIndexability.js), pour que les
  // deux implémentations ne puissent plus diverger. Une garde pourvue ou
  // terminée n'est jamais indexable (sécurité : dates d'absence du foyer).
  // Lot RCH3 : une garde publiée dont la date de fin est passée non plus.
  const isIndexable = !isClosedSit && !isSitEndDatePast(sit, parisTodayForIndex()) && isSitRichEnough(sit);


  // Handler de partage unifié.
  const handleShare = async () => {
    const canNativeShare =
      typeof navigator !== "undefined" &&
      typeof navigator.share === "function" &&
      window.top === window.self; // navigator.share bloqué dans les iframes (preview)
    if (canNativeShare) {
      try {
        await navigator.share({ title: truncatedTitle, url: canonicalUrl });
        return;
      } catch (err: any) {
        if (err?.name === "AbortError") return; // l'utilisateur a annulé
        // sinon, on retombe sur le presse-papiers
      }
    }
    try {
      await navigator.clipboard.writeText(canonicalUrl);
      toast.success(t("sit_detail.copied"));
      return;
    } catch {
      // fallback ultime : textarea + execCommand
      try {
        const ta = document.createElement("textarea");
        ta.value = canonicalUrl;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        toast.success(t("sit_detail.copied_short"));
      } catch {
        toast.error(t("sit_detail.copy_failed"));
      }
    }
  };

  const petSpecies: string[] = pets.map((p: any) => p.species);
  const handleApply = (opts?: { questions?: string[] }) => {
    const questions = opts?.questions ?? [];
    try {
      trackEvent("sit_apply_clicked", {
        source: "public_sit_detail",
        metadata: { sit_id: sit.id, viewer_type: viewerType, fiche: fiche1Gate ? "fiche1" : null, questions: questions.length },
      });
    } catch {}
    setApplyQuestions(questions);
    setApplyOpen(true);
  };

  return (
    <div className="bg-background">
      <PageMeta
        title={truncatedTitle}
        description={truncatedDesc}
        path={`/annonces/${sitSeg}`}
        image={ogImageUrl}
        type="article"
        canonical={canonicalUrl}
        noindex={!isIndexable}
        extraMeta={[
          { attr: "property", key: "og:image:alt", content: ogImageAlt },
          { attr: "property", key: "og:image:width", content: "1200" },
          { attr: "property", key: "og:image:height", content: "630" },
          { attr: "property", key: "og:image:type", content: "image/png" },
          { attr: "name", key: "twitter:image:alt", content: ogImageAlt },
        ]}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <PublicHeader authedVariant={hasSession} />

      {/* Mention sobre : garde déjà attribuée ou déjà passée. Ton factuel,
          lien vers les annonces ouvertes, aucune action de candidature. */}
      {isClosedSit && (
        <div className="bg-muted/60 border-b border-border">
          <div className="max-w-6xl mx-auto px-4 py-3">
            <p className="text-sm text-foreground">
              {isPastSit
                ? t("sit_detail.closed_past_prefix")
                : t("sit_detail.closed_open_prefix")}

              <Link to="/annonces" className="text-primary font-medium hover:underline">
                {t("sit_detail.discover_open")}
              </Link>
              .
            </p>
          </div>
        </div>
      )}



      {/* Lot Z2 (A-12) : garde publiée dont le début est passé, toujours ouverte. */}
      {!hideDates && isStartedOpenSit(sit) && (
        <div className="bg-primary/5 border-b border-primary/15" data-testid="started-sit-notice">
          <div className="max-w-6xl mx-auto px-4 py-3">
            <p className="text-sm font-medium text-foreground">{STARTED_SIT_NOTICE}</p>
          </div>
        </div>
      )}

      {/* Bandeau "aperçu public", propriétaire de l'annonce */}
      {viewerType === "owner_of_sit" && (
        <div className="bg-primary/5 border-b border-primary/15">
          <div className="max-w-6xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs md:text-sm text-foreground/80">
              <span className="font-medium text-foreground">{t("sit_detail.owner_preview")}</span> · {t("sit_detail.owner_preview_desc")}
            </p>
            <div className="flex items-center gap-2">
              <Button asChild variant="ghost" size="sm" className="h-8 text-xs">
                <Link to="/dashboard" className="inline-flex items-center gap-1.5">
                  <ArrowLeft className="h-3.5 w-3.5" /> {t("sit_detail.dashboard")}
                </Link>
              </Button>
              <Button asChild size="sm" className="h-8 text-xs">
                <Link to={`/sits/${sit.id}`} className="inline-flex items-center gap-1.5">
                  {t("sit_detail.manage_listing")} <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Bandeau toggle pour les comptes "both" (propriétaire + gardien) */}
      {viewerType === "proprio" && user && (user as any).role === "both" && (
        <div className="bg-secondary/30 border-b border-border">
          <div className="max-w-6xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs md:text-sm text-foreground/80">
              {t("sit_detail.viewing_as_owner_prefix")}<span className="font-medium text-foreground">{t("sit_detail.viewing_as_owner_strong")}</span>.
            </p>
            <Button asChild size="sm" variant="outline" className="h-8 text-xs">
              <Link to={`/sits/${sit.id}?from=share&view=sitter`} className="inline-flex items-center gap-1.5">
                {t("sit_detail.view_as_sitter")} <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      )}

      <PublicSitView
        sit={sit}
        owner={owner}
        property={property}
        pets={pets}
        ownerProfile={ownerProfile}
        hasHouseGuide={hasHouseGuide}
        avgRating={avgRating}
        reviewCount={reviewCount}
        latestReviews={latestReviews}
        naturalDateLabel={naturalDateLabel}
        urgencyLabel={urgencyLabel}
        petsPitchSummary={petsPitchSummary}
        typeLabel={property ? (typeLabels[property.type] ?? null) : null}
        envLabel={property?.environment ? (envLabels[property.environment] ?? null) : null}
        onShare={handleShare}
        isAuthenticated={!!user}
        hasAccess={hasAccess}
        hasApplied={hasApplied}
        onApply={handleApply}
        isClosed={isClosedSit}
        isPast={isPastSit}
        applicationsFull={
          liveAppCount !== null &&
          applicationAvailability({
            status: sit.status,
            acceptingApplications: sit.accepting_applications,
            maxApplications: sit.max_applications,
            liveApplications: liveAppCount,
          }) === "full"
        }
      />

      {/* Rebond : annonces ouvertes à proximité, sous le contenu de la fiche. */}
      {isClosedSit && <NearbySitsModule city={sitCity} departementCode={ownerCountry === "FR" ? deptCodeFromPostal((owner as any)?.postal_code) : null} excludeId={sit.id} />}

      {/* Lot DEP7 : le visiteur propriétaire trouve son département depuis une annonce. */}
      {!user && <SitDepartmentLink code={sitDeptCode} />}

      <PublicFooter />

      {!!user && sit && (
        <Suspense fallback={null}>
        <ApplicationModal
          open={applyOpen}
          onOpenChange={setApplyOpen}
          sitId={sit.id}
          ownerId={sit.user_id}
          ownerFirstName={ownerFirstName}
          petNames={pets.map((p: any) => p.name)}
          city={sitCity}
          startDate={formatDate(sit.start_date)}
          endDate={formatDate(sit.end_date)}
          onSuccess={() => setHasApplied(true)}
          questions={applyQuestions}
          petSpecies={petSpecies}
          askOptions={sitAsks({
            petSpecies,
            hasRoutine: !!(sit.daily_routine ?? "").trim(),
            hasHouseDescription: !!(property?.description ?? "").trim(),
            houseWord: property ? (typeLabels[property.type] ?? null) : null,
          })}
          /* Lot FICHE1c : comme l'ancienne fiche, le téléphone retourne au récit « Votre mot est chez {prénom} ». */
          returnToStory={!!fiche1Gate}
        />
        </Suspense>
      )}
    </div>
  );
};

export default PublicSitDetail;
