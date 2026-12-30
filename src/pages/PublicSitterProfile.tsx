import BlockMemberLink from "@/components/members/BlockMemberLink";
import { deptCodeFromName } from "@/lib/deptLookup";
import { useHydrated } from "@/lib/ssr/sink";
import { calendarDate, parisDate } from "@/lib/calendarDate";
import { travelZoneLabels, countryName } from "@/lib/travelZones";
import { loadPublicWishes } from "@/lib/publicWishes";
import type { PublicWishes } from "@/lib/welcome";
import { envLabel, envPlaceLine } from "@/lib/environments";
import { cardsForFacet } from "@/lib/keysCardInfo";
import { formatRatingFr } from "@/lib/formatRatingFr";
import { useState, useEffect, useRef, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useIsMobile } from "@/hooks/use-mobile";
import { isLookOn } from "@/lib/lookPreview";
import LookFold from "@/components/look/LookFold";
import { SitterLookEssentials } from "@/components/look/SitterLookEssentials";
import { splitReviewsByRole, sitterReviewsHeading } from "@/lib/publicProfileReviews";
import { sortReviewsNewestFirst } from "@/lib/reviewDates";
import ReviewDatesText from "@/components/reviews/ReviewDatesText";
import { getMemberAvatarUrl, getMemberPublicFirstName, getMemberInitial } from "@/lib/memberUtils";
import { capitalizeFirstName } from "@/lib/displayName";
import {
  animalsInSentence,
  buildPublicSitterProfilePresentation,
  ownerContactLabels,
  ownerProfileDescription,
} from "@/lib/publicSitterProfilePresentation";
import { profileCameFrom, profileClickTarget, type ProfileClickTarget } from "@/lib/publicProfileClicks";
import { readOwnerSits } from "@/lib/ownerSitsRead";
import { publicSitPeriod } from "@/lib/publicOpenSits";
import { formatCityName } from "@/lib/seoTitle";
import { previousPath } from "@/lib/navHistory";

import { useParams, Link, useSearchParams, useNavigate } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useAlmaCulturalFact } from "@/hooks/useAlmaCulturalFact";
import PageMeta from "@/components/PageMeta";
import PublicHeader from "@/components/layout/PublicHeader";
import PublicFooter from "@/components/layout/PublicFooter";
import PageBreadcrumb from "@/components/seo/PageBreadcrumb";
import BadgeRow from "@/components/badges/BadgeRow";
import MissionBadgesReceived from "@/components/missions/MissionBadgesReceived";
import HelpCounts from "@/components/entraide/HelpCounts";
import SpecialBadgeHighlight from "@/components/badges/SpecialBadgeHighlight";
import { BadgeSceau } from "@/components/badges/BadgeSceau";
import { useProfileReputation, useUserBadges } from "@/hooks/useProfileReputation";
// Tabs Radix supprimés (vague 38) : les onglets facettes sont des boutons.
import { format } from "date-fns";
import { fr } from "date-fns/locale";

import { Skeleton } from "@/components/ui/skeleton";
import { buildAbsoluteUrl } from "@/lib/seo";
import { galleryPhotoAlt } from "@/lib/galleryPhotoAlt";
import {
  X,
  ChevronLeft, ChevronRight,
  PawPrint,
  Home, KeyRound, Handshake, Heart,
  CalendarClock,
} from "lucide-react";
import ReportButton from "@/components/reports/ReportButton";
import { HeroPickerModal } from "@/components/profile/HeroPickerModal";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import PublicExperiences from "@/components/profile/PublicExperiences";
import OwnerToSitterAffinity from "@/components/matching/OwnerToSitterAffinity";
import AffinitySection from "@/components/matching/AffinitySection";
import { useViewerSitterForAffinity } from "@/hooks/useViewerSitterForAffinity";
import { sanitizeBioForPublic } from "@/lib/sanitizeBio";
import { publishableMotivation } from "@/lib/motivation";
import { certificationLabels } from "@/lib/certifications";
import {
  mobilityPublicLabel,
  MIN_STAY_DURATION_OPTIONS,
  FREQUENCY_OPTIONS,
  NOTICE_OPTIONS,
} from "@/lib/mobilityOptions";
import { WORK_DURING_SIT_OPTIONS } from "@/lib/profileMatchingOptions";
import { isSitterProfileIndexable } from "@/lib/sitterProfileIndexability";
import {
  buildProfileLightboxItems,
  isRealAvatarUrl,
  thumbnailLightboxIndex,
  wrapIndex,
} from "@/lib/profileLightbox";

import ProfileSchemaOrg from "@/components/seo/ProfileSchemaOrg";
import TrustTimeline from "@/components/profile/TrustTimeline";

import { hydrateReviewers } from "@/lib/hydrateReviewers";
import { getSitterHeroAnchor, getSitterHeroSources } from "@/lib/heroBank";
import { useHeroWeights } from "@/hooks/useHeroWeights";
import ActivateRoleDialog, { type ContactIntentContext } from "@/components/premium/ActivateRoleDialog";
import ProfileHero, { type HeroCtaVariant } from "@/components/profile/ProfileHero";
import StoryTiles, { type StoryTileInput } from "@/components/profile/StoryTiles";
import TrustStory from "@/components/profile/TrustStory";
import ProfileRail from "@/components/profile/ProfileRail";
import AffinityTeaserCard from "@/components/profile/AffinityTeaserCard";
import AlmaWhisperCard from "@/components/profile/AlmaWhisperCard";
import { profileSignupHref } from "@/lib/almaVisitorSearch";
import CommunityPulseCard from "@/components/profile/CommunityPulseCard";
import type { FooterLocalContext } from "@/components/layout/PublicFooter";
import { useCommunityPulse } from "@/hooks/useCommunityPulse";
import { avatarImageUrl, storageImageUrl } from "@/lib/storageImage";
import { petSpeciesLabel } from "@/lib/petLabels";
import { countLabel } from "@/lib/pluralizeFr";
import {
  EditorialReview,
  EntraideBand,
  EntraideOfferSection,
  SitterContactCard,
  SitterStickyBar,
  SitterGlanceBand,
  SPOTS,
} from "@/components/profile/sitter/SitterF1Sections";
import {
  SitterLetter,
  SitterDailyCard,
  V2Heading,
  NearbySitters,
  type DailyRow,
  type NearbySitter,
} from "@/components/profile/sitter/SitterV2Sections";
import { glanceItems as buildGlanceItems, lifestylePublicLabel, readProfileSource, shouldTrackProfileOpen } from "@/lib/sitterProfileV2";
import { useHideBottomNav } from "@/components/layout/ChromeVisibility";
import { trackEvent } from "@/lib/analytics";
import FicheLiee from "@/components/fiche/FicheLiee";
import { useFicheV2 } from "@/hooks/useFicheV2";
import ProposeSitDialog from "@/components/sits/owner/ProposeSitDialog";
import { animalSpotGroups, groupSitterSkills } from "@/lib/sitterSkillGroups";
import { usePublicGrade } from "@/hooks/useKeysGrades";
import { usePublicCards, usePublicMenagerie, usePublicStamps } from "@/hooks/useKeysRewards";
import ProfileStamps from "@/components/keys/ProfileStamps";
import { declaredHelpOffer, hasEntraideFacet, entraideOfferBandText, lastVisitLabel } from "@/lib/profileSignals";
import {
  meetingPreferenceLabel,
  homeFactLabel,
  assetsLabel, guardExperienceLabel, passionsOf,
  listLabel,
  companionsLabel,
  ownerHostedSitsCount,
  gardeZoneLabel, publicRadiusKm,
  noticeDelayLabel,
  aroundCity,
} from "@/lib/sitterProfileFacts";

/** Pages entraide par ville réellement routées (App.tsx). */
const ENTRAIDE_CITY_SLUGS = new Set([
  "lyon", "marseille", "strasbourg", "paris", "toulouse", "lille", "annecy", "nice",
  "nantes", "saint-etienne", "rennes", "montpellier", "grenoble", "bordeaux",
]);
const citySlugOf = (c: string) =>
  c.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");


// Capitalise chaque mot, pour ne pas abîmer les prénoms composés
// (« JEAN CLAUDE » devient « Jean Claude », pas « Jean claude »).
const capitalize = (name: string) => capitalizeFirstName(name);

const ANIMAL_LABELS: Record<string, string> = {
  dog: "Chiens", cat: "Chats", bird: "Oiseaux", fish: "Poissons",
  reptile: "Reptiles", rabbit: "Lapins", horse: "Chevaux",
  rodent: "Rongeurs", nac: "NAC", farm: "Animaux de ferme",
};

// Indexée sur les valeurs réellement stockées en base (vérifiées par requête
// distincte le 08/09/2026 : Solo, Couple, Famille, Retraité, chaîne vide).
const SITTER_TYPE_LABELS: Record<string, string> = {
  Solo: "Solo", Couple: "Couple", Famille: "Famille", "Retraité": "Retraité(e)",
};


/** Seuil de bascule du pouls de la communauté vers le chiffre départemental. */
const LOCAL_PULSE_MIN_SITTERS = 5;


/**
 * Bloc « premier parcours » : remplace la chronologie et sa heatmap vide
 * (douze barres grises) quand le membre n'a encore ni avis, ni badge, ni
 * garde. N'affiche que des faits réels déjà chargés.
 */
const FreshStartStory = ({
  firstName,
  createdAt,
  lastSeenAt,
  identityVerified,
}: {
  firstName: string;
  createdAt?: string | null;
  lastSeenAt?: string | null;
  identityVerified: boolean;
}) => {
  const visit = lastVisitLabel(lastSeenAt);
  return (
    <section
      aria-label={`Début du parcours de ${firstName}`}
      className="rounded-2xl border border-border bg-card p-5 md:p-6"
    >
      <header className="mb-4">
        <p className="text-xs uppercase tracking-[2px] text-muted-foreground font-sans mb-1.5">
          Parcours sur Guardiens
        </p>
        <h3 className="text-lg font-heading font-semibold text-foreground">
          Son histoire commence tout juste
        </h3>
      </header>
      <ul className="space-y-2 text-sm text-foreground/80 font-body">
        {createdAt && (
          <li>Membre depuis {format(parisDate(createdAt), "MMMM yyyy", { locale: fr })}.</li>
        )}
        {visit && <li>Dernière visite {visit}.</li>}
        {/* Lot L3 : jamais « a rempli son profil », vrai aussi pour un profil à 35 %. */}
        {identityVerified && <li>{firstName} a vérifié son identité.</li>}
      </ul>
    </section>
  );
};


// Lot RCH16 : libellés des environnements par envLabel (référentiel commun).


type ProfileTab = 'gardien' | 'proprio' | 'entraide';

interface OwnerProfileData {
  id: string;
  user_id: string;
  welcome_notes: string | null;
  environments: string[];
  competences: string[] | null;
  competences_disponible: boolean | null;
}

// ─── Lecture de la fiche (lot SSR-B) ───
// La lecture est separee de son application aux etats de la page : le serveur l'execute pour
// rendre la fiche d'un visiteur, le navigateur l'execute comme avant et applique le resultat.
const PROFILE_ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type ProfileViewer = { userId: string | null; hasSession: boolean; signedIn: boolean };

type ProfileBundle = {
  id: string;
  profile: any | null;
  sitterProfile: any | null;
  ownerProfile: OwnerProfileData | null;
  gallery: any[];
  galleryCount: number;
  publicWishes: PublicWishes | null;
  emergencyActive: boolean;
  hasActiveSubscription: boolean;
  targetOwnerAffinity: any | null;
  targetPets: { species: string | null; special_needs: string | null }[];
  missionCount: number;
  externalExperiences: any[];
  reviews: any[];
  reviewCount: number;
  avgRating: number;
  badgesBySitId: Record<string, string[]>;
};

const emptyProfileBundle = (id: string): ProfileBundle => ({
  id,
  profile: null,
  sitterProfile: null,
  ownerProfile: null,
  gallery: [],
  galleryCount: 0,
  publicWishes: null,
  emergencyActive: false,
  hasActiveSubscription: false,
  targetOwnerAffinity: null,
  targetPets: [],
  missionCount: 0,
  externalExperiences: [],
  reviews: [],
  reviewCount: 0,
  avgRating: 0,
  badgesBySitId: {},
});

async function loadPublicProfileBundle(
  id: string,
  viewer: ProfileViewer,
  /** Faux quand la page a quitte cette fiche : la lecture s'arrete a l'etape suivante. */
  stillWanted: () => boolean = () => true,
): Promise<ProfileBundle> {
  const bundle = emptyProfileBundle(id);
  // Colonnes explicites : évite un select("*") qui exposerait/rapatrierait
  // des colonnes non utilisées côté client (privacy + payload).
  // La vue publique `public_profiles` est lisible par tout visiteur ;
  // `profiles` reste réservé au propriétaire du profil.
  const PUBLIC_PROFILE_COLS =
    "id, role, first_name, avatar_url, bio, city, postal_code, created_at, identity_verified, is_founder, completed_sits_count, last_seen_at, departement_code, certifications, country, available_for_help, skill_categories";
  // `last_name` retiré du select, jamais rendu publiquement.
  const BASE_PROFILE_COLS =
    "id, role, first_name, avatar_url, bio, city, postal_code, created_at, identity_verified, is_founder, profile_completion, completed_sits_count, cancellation_count, hero_image_index";
  const PUBLIC_EXTRA_COLS = "id, cancellation_count, hero_image_index";

  // Vue publique : alignée sur les entrées scorées du moteur (symétrie
  // du 23/08/2026), sauf sensitivities (donnée de santé, jamais exposée).
  const PUBLIC_SITTER_COLS =
    "user_id, motivation, sitter_type, accompanied_by, lifestyle, animal_types, has_vehicle, has_license, geographic_radius, min_stay_duration, is_available, competences, special_animal_skills, preferred_frequency, min_notice, preferred_environments, farm_animals_ok, own_animals, reply_median_minutes, travels_with_children, travels_with_own_animals, work_during_sit, availability_during, experience_years, languages, interests, life_pace, meeting_preference, travel_zones";
  const [profileRes, baseProfileRes, sitterRes, reviewsRes, galleryRes, emergencyRes, subRes, ownerRes, missionsRes, extExpRes, guardExpRes, sitterPassionsRes, ownerPassionsRes, wishes] =
    await Promise.all([
      supabase.from("public_profiles").select(PUBLIC_PROFILE_COLS).eq("id", id).maybeSingle(),
      // Lot Y2 (P3-12) : profiles n'est lisible que du titulaire. Un
      // visiteur lit annulations et image d'en-tête dans public_profiles
      // (colonnes ajoutées par 20261013200100_y2_droits.sql) ; avant
      // application, l'erreur de colonne laisse les valeurs par défaut.
      viewer.userId === id
        ? supabase.from("profiles").select(BASE_PROFILE_COLS).eq("id", id).maybeSingle()
        : (supabase as any).from("public_profiles").select(PUBLIC_EXTRA_COLS).eq("id", id).maybeSingle(),
      (supabase as any).from("public_sitter_profiles").select(PUBLIC_SITTER_COLS).eq("user_id", id).maybeSingle(),

      // Avis publiés + rôle calculé côté serveur : un visiteur ne lit pas
      // les gardes terminées, l'attribution garde/proprio/entraide vient
      // donc de la fonction public_profile_reviews (migration 0028).
      supabase.rpc("public_profile_reviews", { p_user_id: id }),
      // Galerie réservée aux membres connectés (décision produit, août
      // 2026) : un visiteur anonyme ne reçoit jamais les URLs des photos.
      // La policy RLS anon a été supprimée, côté serveur comme côté client.
      viewer.hasSession
        ? supabase
            .from("sitter_gallery")
            .select("id, photo_url, caption, created_at, source")
            .eq("user_id", id)
            .order("created_at", { ascending: false })
        : Promise.resolve({ data: null as any[] | null }),
      (supabase as any).from("public_emergency_sitter_profiles").select("is_active").eq("user_id", id).maybeSingle(),
      // Chip Abonné : fonction booléenne (vague 39) pour ne jamais exposer subscriptions à anon.
      (supabase as any).rpc("has_active_subscription", { p_user_id: id }),
      (supabase as any)
        .from("public_owner_profiles")
        .select("user_id, welcome_notes, environments, competences, competences_disponible, preferred_sitter_types, home_ambiance, languages, interests, life_pace, presence_expected")
        .eq("user_id", id)
        .maybeSingle(),

      supabase
        .from(viewer.signedIn ? "small_missions" : ("public_small_missions" as any))
        .select("id", { count: "exact", head: true })
        .eq("user_id", id),
      supabase
        .from("external_experiences")
        .select("id, platform_name, summary, animal_types, city, country, duration, experience_date, verification_status")
        .eq("user_id", id)
        .eq("verification_status", "verified"),
      // Lot SC2 : gardes réalisées, lues à part. Avant l'application de
      // la migration 0131, la colonne manque et la fiche reste entière.
      (supabase as any).from("public_sitter_profiles").select("guard_experience").eq("user_id", id).maybeSingle(),
      // Lot SC5 : autres passions, lues à part. Avant l'application de la
      // migration 0134, la colonne manque et la fiche reste entière.
      (supabase as any).from("public_sitter_profiles").select("other_passions").eq("user_id", id).maybeSingle(),
      (supabase as any).from("public_owner_profiles").select("other_passions").eq("user_id", id).maybeSingle(),
      loadPublicWishes(id),
    ]);
  if (!stillWanted()) return bundle;
  if (profileRes.error) throw profileRes.error;

  // ⚠️ `public_profiles` (vue publique) ne contient PAS `hero_image_index` ,
  // on doit donc le merger explicitement depuis `profiles` pour que la
  // sélection manuelle survive au reload.
  const publicData = (profileRes?.data as any) ?? null;
  const baseData = (baseProfileRes?.data as any) ?? null;
  const fetchedPublicProfile = publicData
    ? {
        ...publicData,
        hero_image_index: baseData?.hero_image_index ?? null,
        cancellation_count: baseData?.cancellation_count ?? 0,
      }
    : baseData;

  if (!fetchedPublicProfile) return bundle;

  const fetchedSitterProfile = sitterRes?.data
    ? {
        ...sitterRes.data,
        guard_experience: guardExpRes?.data?.guard_experience ?? null,
        other_passions: passionsOf(sitterPassionsRes?.data),
      }
    : null;
  const fetchedOwnerProfile = ownerRes?.data
    ? ({ ...ownerRes.data, other_passions: passionsOf(ownerPassionsRes?.data) } as OwnerProfileData)
    : null;
  const fetchedEmergencyProfile = emergencyRes?.data ?? null;

  bundle.profile = fetchedPublicProfile;
  bundle.sitterProfile = fetchedSitterProfile;
  bundle.publicWishes = wishes;
  if (galleryRes.data) bundle.gallery = galleryRes.data;
  // Le NOMBRE de photos est toujours chargé, y compris pour un visiteur
  // anonyme (fonction security definer), car il sert deux usages : l'encart
  // « photos réservées aux membres » et le calcul d'indexabilité SEO. Les
  // URLs des photos, elles, ne sont jamais servies à un anonyme.
  {
    const { data: cnt, error: countError } = await (supabase as any).rpc("gallery_photo_count", { p_user_id: id });
    if (!stillWanted()) return bundle;
    if (countError) throw countError;
    bundle.galleryCount = typeof cnt === "number" ? cnt : 0;
  }

  if (fetchedEmergencyProfile) bundle.emergencyActive = fetchedEmergencyProfile.is_active;
  bundle.hasActiveSubscription = Boolean((subRes as any)?.data);
  bundle.ownerProfile = fetchedOwnerProfile;
  // Entrée d'affinité (parité verrouillée par affinity-input-parity.test.ts).
  // Pas de contexte annonce sur un profil public : les politiques
  // accompagnants ne sont pas évaluables. null explicite, neutre dans le
  // moteur, jamais pénalisant.
  bundle.targetOwnerAffinity = fetchedOwnerProfile
    ? { ...fetchedOwnerProfile, accepts_sitter_pets: null, accepts_sitter_children: null }
    : null;
  // Charge les animaux du propriétaire cible (via ses properties) pour permettre le calcul d'affinité côté gardien visitant l'onglet propriétaire.
  if (fetchedOwnerProfile) {
    try {
      const { data: propsData } = await supabase
        .from("properties")
        .select("car_required, pets:pets(species, special_needs, breed)")
        .eq("user_id", id);
      if (!stillWanted()) return bundle;
      bundle.targetPets = (propsData || []).flatMap((p: any) => p.pets || []);
      // Voiture requise : critère d'affinité (direction gardien → propriétaire).
      // Toujours écrite (true ou false), jamais laissée absente.
      if (bundle.targetOwnerAffinity?.user_id === id) {
        bundle.targetOwnerAffinity = {
          ...bundle.targetOwnerAffinity,
          car_required: (propsData || []).some((p: any) => p.car_required === true),
        };
      }
    } catch {
      bundle.targetPets = [];
    }
  }
  bundle.missionCount = missionsRes?.count ?? 0;
  bundle.externalExperiences = extExpRes?.data || [];

  if (reviewsRes.data) {
    // Lot J2d (CGU 9.7) : du plus récent au plus ancien, quelle que soit
    // la note ; dates de la garde portées par public_profile_reviews.
    bundle.reviews = await hydrateReviewers(sortReviewsNewestFirst(reviewsRes.data as any[]));
    if (!stillWanted()) return bundle;
    bundle.reviewCount = reviewsRes.data.length;
    if (reviewsRes.data.length > 0) {
      const sum = reviewsRes.data.reduce((a: number, r: any) => a + (r.overall_rating || 0), 0);
      bundle.avgRating = Math.round((sum / reviewsRes.data.length) * 10) / 10;
    }

    const sitIdsFromReviews = reviewsRes.data
      .map((r: any) => r.sit_id)
      .filter((sid: string | null): sid is string => sid !== null);
    if (sitIdsFromReviews.length > 0) {
      const { data: badgeAttrData } = await supabase
        .from("public_badge_attributions")
        .select("badge_id, sit_id")
        .in("sit_id", sitIdsFromReviews)
        .eq("user_id", id);
      const grouped: Record<string, string[]> = {};
      (badgeAttrData || []).forEach((b: any) => {
        if (!grouped[b.sit_id]) grouped[b.sit_id] = [];
        grouped[b.sit_id].push(b.badge_id);
      });
      bundle.badgesBySitId = grouped;
    }
  }
  return bundle;
}

const PROFILE_TAB_LABELS: Record<ProfileTab, string> = {
  gardien: 'Gardien',
  proprio: 'Propriétaire',
  entraide: 'Entraide',
};

/** Onglet ouvert a l'arrivee : celui demande s'il existe pour ce profil, sinon le premier disponible. */
function resolveProfileTab(bundle: ProfileBundle, requested: ProfileTab | null): { tab: ProfileTab; unavailable: boolean } {
  const availability: Record<ProfileTab, boolean> = {
    gardien: bundle.sitterProfile !== null,
    proprio: bundle.ownerProfile !== null,
    entraide: hasEntraideFacet(
      declaredHelpOffer({
        availableForHelp: bundle.profile?.available_for_help,
        skillCategories: bundle.profile?.skill_categories,
        helpsWith: null,
      }),
      bundle.missionCount,
    ),
  };
  if (requested && availability[requested]) return { tab: requested, unavailable: false };
  const tab: ProfileTab = availability.gardien ? 'gardien' : availability.proprio ? 'proprio' : availability.entraide ? 'entraide' : 'gardien';
  return { tab, unavailable: !!requested && availability[requested] === false };
}

const EMPTY_GEO_INFO: {
  deptName: string | null;
  deptCode: string | null;
  regionName: string | null;
  deptSlug: string | null;
  citySlug: string | null;
} = { deptName: null, deptCode: null, regionName: null, deptSlug: null, citySlug: null };
const EMPTY_NEARBY: NearbySitter[] = [];

export default function PublicSitterProfile() {
  const { id } = useParams<{ id: string }>();
  const prerenderProfileId = useRef<string | null | undefined>(null);
  if (prerenderProfileId.current !== id && typeof window !== "undefined") {
    window.prerenderMetaPending = true;
    window.prerenderReady = false;
    prerenderProfileId.current = id;
  }
  // Relâchement du verrou au démontage : couvre une navigation rapide qui
  // quitte la fiche avant que PageMeta ait pu monter et rendre la main.
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined") window.prerenderMetaPending = false;
    };
  }, []);
  const auth = useAuth();
  const hydrated = useHydrated();
  const { sitter: viewerSitter } = useViewerSitterForAffinity();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const tabParam = searchParams.get('tab');
  // Lot I2 : « Lui proposer ma garde », rouvert au retour de l'édition d'un
  // brouillon (?proposer=<garde>).
  const proposerParam = searchParams.get("proposer");
  const [proposeOpen, setProposeOpen] = useState(false);
  // Lot LIS8 (14/12/2026, maquette « Profil gardien · après » du canevas v6) : au téléphone avec l'allure,
  // ce qu'il garde et quatre savoir-faire en clair, le reste replié, un seul bouton (la barre fixée).
  const lookPhone = useIsMobile() && isLookOn();
  // Lot FP2 : la page d'une personne, derrière son interrupteur (fiche_v2).
  const fiche = useFicheV2(searchParams);
  useEffect(() => {
    if (proposerParam && auth?.activeRole === "owner") setProposeOpen(true);
  }, [proposerParam, auth?.activeRole]);
  const closePropose = (open: boolean) => {
    setProposeOpen(open);
    if (!open && searchParams.has("proposer")) {
      const next = new URLSearchParams(searchParams);
      next.delete("proposer");
      setSearchParams(next, { replace: true });
    }
  };

  const { data: reputation } = useProfileReputation(id);
  const { data: userBadges } = useUserBadges(id);
  const heroWeights = useHeroWeights();
  // Lot CLE2 : grade public (niveau 2 et plus), drapeau keys_enabled.
  const publicGrade = usePublicGrade(id);
  // Lots CLE4b et CLE4c : ménagerie et cartes choisies, mêmes règles de visibilité.
  const publicMenagerie = usePublicMenagerie(id);
  const publicCards = usePublicCards(id);
  // Lot CLE4d : timbres et carte de France (réglage, visibilité du profil, drapeau).
  const publicStamps = usePublicStamps(id);

  // Lot SSR-B : le serveur lit la fiche comme un visiteur et la rend complete. Le navigateur
  // reprend cette lecture (meme cache) pour ses etats de depart, sans la refaire. Hors de ce
  // cas (navigation dans le site, membre connecte), la lecture se fait dans l'effet plus bas.
  const { data: serverBundle } = useQuery({
    queryKey: ["public-sitter-profile-ssr", id],
    enabled: typeof window === "undefined" && !!id && PROFILE_ID_RE.test(id),
    staleTime: Infinity,
    queryFn: () => loadPublicProfileBundle(id!, { userId: null, hasSession: false, signedIn: false }),
  });
  const serverBundleUsed = useRef(false);
  const initial = serverBundle && serverBundle.id === id ? serverBundle : null;

  const [loading, setLoading] = useState(!initial);
  const [resolvedProfileId, setResolvedProfileId] = useState<string | undefined>(initial ? id : undefined);
  const [profile, setProfile] = useState<any>(initial?.profile ?? null);
  const [sitterProfile, setSitterProfile] = useState<any>(initial?.sitterProfile ?? null);
  // Lot FG2 : une seule barre en bas de la fiche au téléphone, la sienne.
  useHideBottomNav(true);
  // Lot FG0 : ouverture de fiche mesurée avec sa provenance (?depuis=).
  const profileSource = readProfileSource(searchParams.get("depuis"));
  useEffect(() => {
    if (loading || !profile?.id) return;
    let storage: Storage | null = null;
    try { storage = typeof window !== "undefined" ? window.sessionStorage : null; } catch { storage = null; }
    if (!shouldTrackProfileOpen(storage, profile.id, profileSource)) return;
    void trackEvent("sitter_profile_opened", {
      metadata: {
        profile: profile.id,
        source: profileSource,
        from: profileCameFrom(typeof window === "undefined" ? null : previousPath(window.location.pathname)),
        tab: searchParams.get("tab") ?? null,
        signed_in: !!auth?.user,
        viewer_role: auth?.activeRole ?? null,
        own: auth?.user?.id === profile.id,
        layout: typeof window !== "undefined" && window.innerWidth >= 1024 ? "desktop" : "phone",
      },
    });
    // Une fois par fiche et par provenance dans l'onglet (shouldTrackProfileOpen).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, profile?.id, profileSource]);

  // Pass 5, compagnon culturel : fait race si l'un des animaux du gardien matche.
  useAlmaCulturalFact({
    surface: "sitter_profile",
    enabled: !!auth.user?.id,
    context: {
      role: auth.activeRole,
      animal_species: (sitterProfile as any)?.animal_types?.[0] ?? undefined,
    },
  });
  const [ownerProfile, setOwnerProfile] = useState<OwnerProfileData | null>(initial?.ownerProfile ?? null);
  const [targetOwnerAffinity, setTargetOwnerAffinity] = useState<any | null>(initial?.targetOwnerAffinity ?? null);
  const [targetPets, setTargetPets] = useState<{ species: string | null; special_needs: string | null }[]>(initial?.targetPets ?? []);
  const [missionCount, setMissionCount] = useState<number>(initial?.missionCount ?? 0);
  
  const [reviews, setReviews] = useState<any[]>(initial?.reviews ?? []);
  const [reviewCount, setReviewCount] = useState(initial?.reviewCount ?? 0);
  const [gallery, setGallery] = useState<any[]>(initial?.gallery ?? []);
  // Nombre de photos affiché aux visiteurs déconnectés (jamais les images).
  const [galleryCount, setGalleryCount] = useState(initial?.galleryCount ?? 0);
  const [wishes, setWishes] = useState<PublicWishes | null>(initial?.publicWishes ?? null);
  const [avgRating, setAvgRating] = useState(initial?.avgRating ?? 0);
  const [emergencyActive, setEmergencyActive] = useState(initial?.emergencyActive ?? false);
  const [hasActiveSubscription, setHasActiveSubscription] = useState(initial?.hasActiveSubscription ?? false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);
  // Jeu d'images de la visionneuse : l'avatar en tête (s'il existe), puis la
  // galerie. Chez un visiteur déconnecté la galerie n'est jamais chargée
  // (membres uniquement), donc le jeu se limite à l'avatar public.
  const hasAvatar = isRealAvatarUrl(profile?.avatar_url);
  const visibleGallery = gallery.slice(0, 9);
  const lightboxItems = buildProfileLightboxItems(profile?.avatar_url, visibleGallery);
  const [heroPickerOpen, setHeroPickerOpen] = useState(false);
  const [badgesBySitId, setBadgesBySitId] = useState<Record<string, string[]>>(initial?.badgesBySitId ?? {});
  const [activeTab, setActiveTab] = useState<ProfileTab>(() =>
    initial?.profile ? resolveProfileTab(initial, tabParam as ProfileTab | null).tab : 'gardien',
  );
  const [pets, setPets] = useState<any[]>([]);
  const [ownerSits, setOwnerSits] = useState<any[]>([]);
  const [ownerSitsTotal, setOwnerSitsTotal] = useState<number>(0);
  const [ownerSitsLoadingMore, setOwnerSitsLoadingMore] = useState(false);
  const OWNER_SITS_PAGE_SIZE = 50;
  const [archivedSits, setArchivedSits] = useState<any[]>([]);
  const [missionFeedbacks, setMissionFeedbacks] = useState<any[]>([]);
  const [ownerDataLoading, setOwnerDataLoading] = useState(true);
  const [missionsPublished, setMissionsPublished] = useState<any[]>([]);
  const [missionsHelped, setMissionsHelped] = useState<any[]>([]);
  const [thanksReceived, setThanksReceived] = useState<number>(0);
  const [entraideLoading, setEntraideLoading] = useState(true);
  const [activateProprioIntent, setActivateProprioIntent] = useState<ContactIntentContext | null>(null);
  const [activateGardienOpen, setActivateGardienOpen] = useState(false);

  const [externalExperiences, setExternalExperiences] = useState<any[]>(initial?.externalExperiences ?? []);
  const [ownerGalleryPhotos, setOwnerGalleryPhotos] = useState<any[]>([]);

  // Show-more states for list truncation
  const [showAllGardeReviews, setShowAllGardeReviews] = useState(false);
  const [showAllMissionReviewsTab, setShowAllMissionReviewsTab] = useState(false);
  const [showAllOwnerSits, setShowAllOwnerSits] = useState(false);
  const [showAllOwnerReviews, setShowAllOwnerReviews] = useState(false);
  const [showAllOwnerFeedbacks, setShowAllOwnerFeedbacks] = useState(false);
  const [showAllMissionsPublished, setShowAllMissionsPublished] = useState(false);
  const [showAllMissionsHelped, setShowAllMissionsHelped] = useState(false);
  const [showAllEntraideFeedbacks, setShowAllEntraideFeedbacks] = useState(false);
  // Filtre chips pour l'onglet Avis, aplati (plus de sous-onglets Gardes/Missions imbriqués).
  const [reviewFilter, setReviewFilter] = useState<'all' | 'gardes' | 'missions'>('all');

  const VISIBLE_COUNT = 3;
  const ShowMoreBtn = ({ items, showAll, setShowAll }: { items: any[]; showAll: boolean; setShowAll: (v: boolean) => void }) =>
    items.length > VISIBLE_COUNT ? (
      <button
        type="button"
        onClick={() => setShowAll(!showAll)}
        aria-expanded={showAll}
        className="text-sm text-primary hover:underline font-body mt-2"
      >
        {showAll ? 'Voir moins' : `Voir les ${items.length - VISIBLE_COUNT} autres`}
      </button>
    ) : null;

  // ── Helpers de rendu (sous-onglets de l'onglet Gardien) ────────────
  const ReviewGrid = ({ reviews, showAll, setShowAll, badgesBySitId }: {
    reviews: any[]; showAll: boolean; setShowAll: (v: boolean) => void; badgesBySitId?: Record<string, string[]>;
  }) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {(showAll ? reviews : reviews.slice(0, 4)).map((r: any) => {
        const authorName = capitalize(getMemberPublicFirstName(r.reviewer, "Membre"));
        const avatarUrl = getMemberAvatarUrl(r.reviewer);
        const reviewBadges = badgesBySitId && r.sit_id ? (badgesBySitId[r.sit_id] || []) : [];
        return (
          <article key={r.id} className="bg-card border border-border rounded-xl p-4 h-full">
            <header className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-2.5">
                <Avatar className="w-9 h-9">
                  {avatarUrl ? <AvatarImage src={avatarUrl} /> : null}
                  <AvatarFallback className="text-xs bg-muted">{authorName.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-foreground leading-tight font-body">{authorName}</span>
                  <ReviewDatesText review={r} className="text-[11px] text-muted-foreground leading-tight font-body" />
                </div>
              </div>
              {r.overall_rating !== null && (
                <div className="flex items-center gap-0.5" aria-label={`${r.overall_rating} sur 5`}>
                  {[1, 2, 3, 4, 5].map(i => (
                    <span key={i} className={`text-sm ${i <= r.overall_rating ? "text-primary" : "text-border"}`}>★</span>
                  ))}
                </div>
              )}
            </header>
            {r.comment && (
              <p className="text-sm text-foreground/80 leading-relaxed font-body">{r.comment}</p>
            )}
            {reviewBadges.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-border">
                {reviewBadges.map((badgeId: string) => (
                  <BadgeSceau key={badgeId} id={badgeId} size="compact" showCount={false} />
                ))}
              </div>
            )}
          </article>
        );
      })}
      {reviews.length > 4 && (
        <div className="md:col-span-2">
          <ShowMoreBtn items={reviews} showAll={showAll} setShowAll={setShowAll} />
        </div>
      )}
    </div>
  );

  const GallerySimple = ({ visibleGallery, setLightboxIdx }: { visibleGallery: any[]; setLightboxIdx: (n: number) => void }) => (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-2 md:gap-3">
      {visibleGallery.map((g: any, i: number) => (
        <button
          key={g.id}
          type="button"
          onClick={() => setLightboxIdx(thumbnailLightboxIndex(i, hasAvatar))}
          className={`overflow-hidden rounded-xl group relative ${
            i === 0
              ? "col-span-2 aspect-[2/1] md:col-span-2 md:row-span-2 md:aspect-auto"
              : "aspect-square"
          }`}
        >
          <img
            src={storageImageUrl(g.photo_url, i === 0 ? { width: 800, height: 800 } : { width: 386, height: 386 })}
            alt={galleryPhotoAlt(g, firstName)}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
            loading="lazy"
          />
          {g.source === "guardiens" && (
            <span className="absolute inset-x-0 bottom-0 px-2 py-1 text-[10px] leading-tight tracking-wide text-left bg-background/80 backdrop-blur-[2px] text-muted-foreground">
              Photo prise pendant une garde
            </span>
          )}
        </button>
      ))}
    </div>
  );

  const handleTabChange = (tab: ProfileTab) => {
    setActiveTab(tab);
    // push (pas replace) → la back nav restitue l'onglet précédent.
    // Lot FG0 : les autres paramètres (provenance ?depuis=) restent en place.
    const next = new URLSearchParams(searchParams);
    next.set("tab", tab);
    setSearchParams(next);
  };

  // Sync activeTab quand ?tab= change via back/forward ou ouverture en nouvel
  // onglet, après le premier chargement.
  useEffect(() => {
    if (loading) return;
    const requested = tabParam as ProfileTab | null;
    if (!requested) return;
    if (requested === activeTab) return;
    const availability: Record<ProfileTab, boolean> = {
      gardien: sitterProfile !== null,
      proprio: ownerProfile !== null,
      entraide: hasEntraideFacet(
        declaredHelpOffer({ availableForHelp: profile?.available_for_help, skillCategories: profile?.skill_categories, helpsWith: null }),
        missionCount,
      ),
    };
    if (availability[requested]) setActiveTab(requested);
  }, [tabParam, loading, sitterProfile, ownerProfile, missionCount, profile]);

  // Scroll vers l'ancre (#confiance, #verification, …) une fois les données
  // chargées : en SPA, le hash natif ne déclenche pas le scroll car l'élément
  // n'existe pas encore au moment de la navigation.
  useEffect(() => {
    if (loading) return;
    const hash = typeof window !== "undefined" ? window.location.hash.slice(1) : "";
    if (!hash) return;
    // Léger délai pour laisser le DOM des Tabs/sections se monter.
    const t = setTimeout(() => {
      // Pour l'ancre #confiance, la section existe en deux exemplaires
      // (desktop et mobile). On cible celui qui est réellement visible.
      const candidates =
        hash === "confiance"
          ? ["confiance", "confiance-mobile"]
          : [hash];
      const el = candidates
        .map((h) => document.getElementById(h))
        .find((n) => n && (n as HTMLElement).offsetParent !== null) as HTMLElement | undefined;
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 250);
    return () => clearTimeout(t);
  }, [loading, activeTab]);

  // Sticky CTA mobile : visible uniquement quand le CTA du hero est HORS viewport.
  const [heroCtaVisible, setHeroCtaVisible] = useState(true);
  useEffect(() => {
    if (loading) return;
    const target = document.querySelector<HTMLElement>("[data-hero-cta]");
    if (!target || typeof IntersectionObserver === "undefined") return;
    // Visibilité réelle : seul l'en-tête collant est retranché en haut.
    const headerH =
      parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--public-header-h")) || 0;
    const io = new IntersectionObserver(
      (entries) => {
        const e = entries[0];
        if (e) setHeroCtaVisible(e.isIntersecting);
      },
      { rootMargin: `-${Math.round(headerH)}px 0px 0px 0px`, threshold: 0.5 },
    );
    io.observe(target);
    return () => io.disconnect();
  }, [loading, activeTab, fiche.on, fiche.loading]);

  const { data: communityPulse } = useCommunityPulse();

  // Ligne « ce que je propose » (vue public_helpers, lisible par les visiteurs).
  // Lot SSR-F (20/12/2026) : lecture par useQuery, le serveur l'exécute aussi. Lue dans un effet,
  // la ligne arrivait après le premier affichage : le serveur rendait le profil sans sa facette
  // entraide (onglets, « Qui est … », aperçu de la galerie). La clé porte l'identifiant : jamais
  // la ligne du profil précédent pendant le chargement.
  const { data: helpsWithData } = useQuery({
    queryKey: ["public-helper-line", id ?? ""],
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    queryFn: async (): Promise<string | null> => {
      try {
        const { data } = await (supabase as any).from("public_helpers").select("helps_with").eq("id", id).maybeSingle();
        return (data?.helps_with as string | null) ?? null;
      } catch {
        return null;
      }
    },
  });
  const helpsWith = helpsWithData ?? null;

  // Offre d'entraide déclarée (opt-in available_for_help), distincte des missions réalisées.
  const helpOffer = useMemo(
    () => declaredHelpOffer({
      availableForHelp: profile?.id === id ? profile?.available_for_help : null,
      skillCategories: profile?.id === id ? profile?.skill_categories : null,
      helpsWith,
    }),
    [profile, id, helpsWith],
  );

  const [loadError, setLoadError] = useState<null | 'error'>(null);
  const [loadNonce, setLoadNonce] = useState(0);
  const applyProfileBundle = (b: ProfileBundle) => {
    setProfile(b.profile);
    setSitterProfile(b.sitterProfile);
    setOwnerProfile(b.ownerProfile);
    setGallery(b.gallery);
    setGalleryCount(b.galleryCount);
    setWishes(b.publicWishes ?? null);
    setReviews(b.reviews);
    setReviewCount(b.reviewCount);
    setAvgRating(b.avgRating);
    setBadgesBySitId(b.badgesBySitId);
    setEmergencyActive(b.emergencyActive);
    setHasActiveSubscription(b.hasActiveSubscription);
    setExternalExperiences(b.externalExperiences);
    setMissionCount(b.missionCount);
    setTargetPets(b.targetPets);
    setTargetOwnerAffinity(b.targetOwnerAffinity);
  };
  useEffect(() => {
    let active = true;
    // Lot SSR-B : fiche deja rendue par le serveur pour un visiteur, les etats sont poses
    // depuis sa lecture (voir serverBundle plus haut). Aucune seconde lecture.
    if (!serverBundleUsed.current && serverBundle && serverBundle.id === id && !auth?.hasSession && loadNonce === 0) {
      serverBundleUsed.current = true;
      return;
    }
    serverBundleUsed.current = true;
    applyProfileBundle(emptyProfileBundle(id ?? ""));
    setLoadError(null);
    if (!id || !PROFILE_ID_RE.test(id)) { setResolvedProfileId(id); setLoading(false); return; }
    const load = async () => {
      window.prerenderMetaPending = true;
      window.prerenderReady = false;
      setLoading(true);
      setLoadError(null);
      try {
        const bundle = await loadPublicProfileBundle(
          id,
          { userId: auth?.user?.id ?? null, hasSession: !!auth?.hasSession, signedIn: !!auth?.user },
          () => active,
        );
        if (!active) return;
        applyProfileBundle(bundle);
        if (!bundle.profile) return;

        // Onglet d'arrivee, calcule sur les donnees lues.
        const requested = searchParams.get('tab') as ProfileTab | null;
        const { tab: defaultTab, unavailable } = resolveProfileTab(bundle, requested);
        // Toast si l'onglet demandé n'est pas disponible
        if (requested && unavailable) {
          import('sonner').then(({ toast }) => {
            if (!active) return;
            toast.info(`L'onglet « ${PROFILE_TAB_LABELS[requested]} » n'est pas disponible pour ce profil.`);
          });
          // Nettoie l'URL pour éviter de re-déclencher
          const sp = new URLSearchParams(searchParams);
          sp.delete('tab');
          setSearchParams(sp, { replace: true });
        }
        setActiveTab(defaultTab);

        // Pas de `prerenderReady` ici : à cet instant `loading` vaut encore true
        // et le DOM ne porte que le squelette. PageMeta est seul maître du drapeau.
      } catch (e: any) {
        if (!active) return;
        console.error('[PublicSitterProfile] load failed', e);
        setLoadError('error');
      } finally {
        if (active) {
          setResolvedProfileId(id);
          setLoading(false);
        }
      }
    };
    load();
    return () => { active = false; };
  }, [id, loadNonce, auth?.hasSession]);




  // Département, région et liens : chargés une fois le profil connu.
  // Un slug n'est retenu que si la page correspondante existe et est publiée.
  // Lot SSR-B : lecture par useQuery (la meme pour tous les visiteurs), rendue par le serveur.
  // Hors France, aucun département français déduit d'un code postal étranger.
  const geoAbroad = !!(profile as any)?.country && (profile as any).country !== "FR";
  const geoCode: string | null = geoAbroad ? null : (profile?.departement_code ?? null);
  const geoCity: string | null = geoAbroad ? null : (profile?.city ?? null);
  const { data: geoData } = useQuery({
    queryKey: ["public-profile-geo", profile?.id ?? null, geoCode, geoCity],
    enabled: !!(geoCode || geoCity),
    queryFn: async () => {
      const code = geoCode;
      const cityName = geoCity;
      const profileId: string | undefined = profile?.id;
      let deptName: string | null = null;
      let regionName: string | null = null;
      let deptSlug: string | null = null;
      let citySlug: string | null = null;

      if (code) {
        const { data: dept } = await (supabase as any)
          .from("departements")
          .select("nom, nom_region")
          .eq("code", code)
          .maybeSingle();
        if (dept) {
          deptName = dept.nom ?? null;
          regionName = dept.nom_region ?? null;
        }
        if (deptName) {
          const { data: deptPage } = await (supabase as any)
            .from("seo_department_pages")
            .select("slug")
            .eq("department", deptName)
            .eq("published", true)
            .maybeSingle();
          deptSlug = deptPage?.slug ?? null;
        }
      }

      if (cityName) {
        // Le nom de ville seul reste ambigu (deux pages « Saint-Denis »
        // publiées) : le département départage quand il est connu. Un
        // résultat multiple laisse le libellé en texte simple.
        let cityQuery = (supabase as any)
          .from("seo_city_pages")
          .select("slug")
          .eq("city", cityName)
          .eq("published", true)
          .limit(2);
        if (deptName) cityQuery = cityQuery.eq("department", deptName);
        const { data: cityPages } = await cityQuery;
        citySlug = Array.isArray(cityPages) && cityPages.length === 1 ? cityPages[0].slug : null;
      }


      const geoInfo = { deptName, deptCode: code, regionName, deptSlug, citySlug };
      if (!deptName) return { geoInfo, nearbySitters: [] as NearbySitter[], deptSitterCount: null as number | null, footerLocal: null as FooterLocalContext | null };

      // Villes du département ayant une page publiée, quatre au maximum,
      // triées par nombre de gardiens décroissant.
      const { data: cityPages } = await (supabase as any)
        .from("seo_city_pages")
        .select("city, slug, sitter_count")
        .eq("department", deptName)
        .eq("published", true)
        .not("slug", "like", "test-%")
        .order("sitter_count", { ascending: false, nullsFirst: false })
        .limit(4);

      // Guides publiés du même département.
      const { data: guidePages } = await (supabase as any)
        .from("city_guides")
        .select("city, slug")
        .in("department", [deptName, deptCodeFromName(deptName)].filter(Boolean) as string[])
        .eq("published", true)
        .order("city")
        .limit(4);

      // Gardiens actifs du département, comptés directement (la colonne
      // sitter_count des pages SEO sert au tri, pas à ce chiffre).
      const { count } = await (supabase as any)
        .from("public_profiles")
        .select("id", { count: "exact", head: true })
        .eq("departement_code", code)
        .in("role", ["sitter", "both"]);

      // Lot FG1 : trois gardiens du département avec photo, vus récemment.
      const { data: nearby } = await (supabase as any)
        .from("public_profiles")
        .select("id, first_name, city, avatar_url")
        .eq("departement_code", code)
        .in("role", ["sitter", "both"])
        .neq("id", profileId ?? id)
        .not("avatar_url", "is", null)
        .order("last_seen_at", { ascending: false, nullsFirst: false })
        .limit(3);

      return {
        geoInfo,
        nearbySitters: (Array.isArray(nearby) ? nearby : [])
          .filter((n: any) => n?.id && n.id !== profileId)
          .map((n: any): NearbySitter => ({
            id: n.id,
            firstName: capitalizeFirstName(getMemberPublicFirstName(n, "Gardien")),
            city: formatCityName(n.city) || null,
            avatarUrl: n.avatar_url && !String(n.avatar_url).includes("placeholder.svg") ? n.avatar_url : null,
          })),
        deptSitterCount: typeof count === "number" ? count : null,
        footerLocal: {
          departmentName: deptName,
          departmentCode: code,
          departmentSlug: deptSlug,
          cities: (cityPages || []).map((c: any) => ({ city: c.city, slug: c.slug })),
          guides: (guidePages || []).map((g: any) => ({ city: g.city, slug: g.slug })),
        } as FooterLocalContext,
      };
    },
  });
  const geoInfo = geoData?.geoInfo ?? EMPTY_GEO_INFO;
  const footerLocal = geoData?.footerLocal ?? null;
  const deptSitterCount = geoData?.deptSitterCount ?? null;
  const nearbySitters = geoData?.nearbySitters ?? EMPTY_NEARBY;

  // Complément d'affinité réservé aux membres connectés (la vue publique
  // `public_sitter_profiles` ne porte pas les colonnes d'affinité). Le user_id
  // déclenche ce chargement lorsque le profil public est prêt, sans rejouer le
  // grand effet. La fusion fonctionnelle conserve toute la projection publique.
  useEffect(() => {
    if (!id || !auth?.user || sitterProfile?.user_id !== id) return;

    let cancelled = false;

    const loadAffinityProfile = async () => {
      const { data: affinityRow } = await (supabase as any)
        .from("sitter_profiles_affinity")
        // Projection complète des 16 champs d'AffinitySitterInput : parité
        // des entrées verrouillée par affinity-input-parity.test.ts.
        .select("user_id, experience_years, life_pace, lifestyle, availability_during, has_vehicle, has_license, languages, interests, work_during_sit, sensitivities, special_animal_skills, animal_types, sitter_type, travels_with_children, travels_with_own_animals, farm_animals_ok")
        .eq("user_id", id)
        .maybeSingle();

      if (cancelled || !affinityRow) return;
      setSitterProfile((current: any) =>
        current?.user_id === id ? { ...current, ...affinityRow } : current,
      );
    };

    void loadAffinityProfile();

    return () => {
      cancelled = true;
    };
  }, [id, auth?.user, sitterProfile?.user_id]);

  useEffect(() => {
    if (activeTab !== 'proprio' || fiche.on) return;
    if (!id || loading) return;

    const loadOwnerData = async () => {
      setOwnerDataLoading(true);
      try {
        // Query 1, Animaux via properties
        let fetchedPets: any[] = [];
        const { data: userProperties } = await supabase
          .from('properties')
          .select('id')
          .eq('user_id', id);
        const propertyIds = (userProperties || []).map((p: any) => p.id);
        if (propertyIds.length > 0) {
          const { data: petsData, error: petsErr } = await supabase
            .from('public_pets' as any)
            .select('id, name, species, breed, age, photo_url, character')
            .in('property_id', propertyIds);
          if (petsErr) console.error('[pets]', petsErr);
          else fetchedPets = petsData ?? [];
        }
        setPets(fetchedPets);

        // Query 2, Annonces publiées (pagination progressive : 50 par lot, "Voir plus" charge la suite)
        // Ne liste QUE les annonces réellement publiées (pas les gardes confirmées/terminées internes).
        // Lot FP1 : un visiteur n'a plus accès aux dates exactes de la table (RGPD2). Il lit
        // les annonces ouvertes dans public_open_sits, qui rend une période à la place.
        const { data: sitsData, error: sitsErr, count: sitsCount } = await readOwnerSits(id, 0, OWNER_SITS_PAGE_SIZE - 1);
        if (sitsErr) console.error('[sits]', sitsErr);
        setOwnerSits(sitsData ?? []);
        setOwnerSitsTotal(sitsCount ?? (sitsData?.length ?? 0));

        // Query 3, Gardes passées (annonces archivées, hors annulées et modération).
        //   Les avis reçus en tant que propriétaire sont désormais dérivés du set principal
        //   `reviews` via `review_role` (fonction public_profile_reviews), plus de
        //   requête dédiée ici, pour garantir la cohérence des compteurs par rôle.
        // Lecture via la vue publique réduite : la table `sits` n'est plus lisible
        // en anonyme hors `published`. La vue n'expose ni date ni texte libre.
        const { data: archData, error: archErr } = await supabase
          .from('public_closed_sits')
          .select('id, slug, title, city, cover_photo_url, status')
          .eq('user_id', id)
          // Une garde terminée (completed) compte aussi comme garde passée :
          // sinon le texte de première annonce s'affiche à tort.
          .in('status', ['archived', 'completed'])
          .limit(50);

        if (archErr) console.error('[archivedSits]', archErr);
        setArchivedSits(archData ?? []);


        // Query 4, Feedbacks missions
        const { data: fbData, error: fbErr } = await supabase
          .from('public_mission_feedbacks' as any)
          .select('id, positive, comment, created_at, badge_key')
          .eq('receiver_id', id)
          .order('created_at', { ascending: false });
        if (fbErr && fbErr.code !== 'PGRST116') console.error('[missionFeedbacks]', fbErr);
        setMissionFeedbacks(fbData ?? []);

        const { data: ownerGalData } = await supabase
          .from('owner_gallery')
          .select('id, photo_url, caption, category, season')
          .eq('user_id', id)
          .order('created_at', { ascending: false });
        setOwnerGalleryPhotos(ownerGalData ?? []);
      } finally {
        setOwnerDataLoading(false);
      }
    };

    loadOwnerData();
  }, [activeTab, id, loading, fiche.on]);

  // Load entraide data on demand
  useEffect(() => {
    if (activeTab !== 'entraide' || fiche.on) return;
    if (!id) return;
    const isSignedIn = !!auth?.user;

    const loadEntraideData = async () => {
      setEntraideLoading(true);
      try {
        // Lot Z : small_missions est fermée à anon, un visiteur lit la vue
        // publique (besoins ouverts et visibles), comme le compteur plus haut.
        const [publishedRes, helpedResult, recognitionRes] = await Promise.all([
          supabase
            .from(isSignedIn ? 'small_missions' : ('public_small_missions' as any))
            .select('id, title, category, status, created_at, exchange_offer')
            .eq('user_id', id)
            .order('created_at', { ascending: false })
            .limit(20),
          supabase
            .from('small_mission_responses')
            .select('id, status, created_at, small_missions(id, title, category, status, created_at)')
            .eq('responder_id', id)
            .eq('status', 'accepted')
            .order('created_at', { ascending: false })
            .limit(20),
          (supabase as any)
            .from('helper_recognition_stats')
            .select('useful_count')
            .eq('user_id', id)
            .maybeSingle(),
        ]);

        setMissionsPublished(publishedRes.data ?? []);
        setMissionsHelped(!helpedResult.error ? (helpedResult.data ?? []) : []);
        setThanksReceived(Number((recognitionRes as any)?.data?.useful_count ?? 0));
      } finally {
        setEntraideLoading(false);
      }
    };

    loadEntraideData();
  }, [activeTab, id, auth?.user, fiche.on]);

  // Navigation clavier de la visionneuse : Échap ferme, les flèches circulent
  // (boucle aux extrémités) et Tab reste piégé dans la modale.
  useEffect(() => {
    if (lightboxIdx === null) return;
    const total = lightboxItems.length;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIdx(null);
        return;
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx(wrapIndex(lightboxIdx - 1, total));
        return;
      }
      if (e.key === 'ArrowRight') {
        setLightboxIdx(wrapIndex(lightboxIdx + 1, total));
        return;
      }
      if (e.key === 'Tab') {
        const container = lightboxRef.current;
        if (!container) return;
        const focusables = Array.from(
          container.querySelectorAll<HTMLElement>('button:not([disabled])'),
        );
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        if (e.shiftKey && (active === first || !container.contains(active))) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (active === last || !container.contains(active))) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, lightboxItems.length]);

  // À l'ouverture, le focus rejoint le bouton Fermer (amorce du piège à focus).
  const lightboxOpen = lightboxIdx !== null;
  useEffect(() => {
    if (!lightboxOpen) return;
    lightboxRef.current
      ?.querySelector<HTMLElement>('button[aria-label="Fermer la galerie"]')
      ?.focus();
  }, [lightboxOpen]);

  const loadMoreOwnerSits = async () => {
    if (!id || ownerSitsLoadingMore) return;
    if (ownerSits.length >= ownerSitsTotal) return;
    setOwnerSitsLoadingMore(true);
    const from = ownerSits.length;
    const to = from + OWNER_SITS_PAGE_SIZE - 1;
    const { data, error } = await readOwnerSits(id, from, to);
    if (error) console.error('[ownerSits loadMore]', error);
    if (data && data.length) setOwnerSits((prev) => [...prev, ...data]);
    setOwnerSitsLoadingMore(false);
  };

  if (loading || resolvedProfileId !== id || fiche.loading) {
    // Squelette qui préfigure la vraie structure : hero pleine largeur à hauteur
    // réservée (responsive), rangée de tuiles, bouton. Objectif : éviter le CLS
    // à l'arrivée des données. Aucun changement visuel par ailleurs.
    return (
      <div className="min-h-screen bg-background" aria-busy="true" aria-live="polite">
        {/* Hero */}
        <Skeleton className="w-full h-[280px] sm:h-[380px] md:h-[520px] rounded-none" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
          {/* Titre + sous-titre */}
          <div className="space-y-3">
            <Skeleton className="h-8 sm:h-10 w-2/3 max-w-sm" />
            <Skeleton className="h-4 w-40" />
          </div>
          {/* Rangée de tuiles */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-20 rounded-xl" />
            ))}
          </div>
          {/* Bouton */}
          <Skeleton className="h-11 w-full sm:w-64 rounded-lg" />
        </div>
      </div>
    );
  }

  if (loadError === 'error') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-6">
        {/* PageMeta en noindex : relâche le verrou prerenderMetaPending et
            lève prerenderReady, sinon Prerender.io attend son timeout de
            20 secondes et facture un render pour une page en erreur. */}
        <PageMeta
          title="Profil momentanément indisponible"
          description="Ce profil n'a pas pu être chargé. Vous pouvez réessayer dans un instant."
          noindex
          statusCode={503}
          noCanonical
        />
        <div className="text-center space-y-3 max-w-md">
          <p className="text-lg font-semibold text-foreground">Impossible de charger ce profil</p>
          <p className="text-sm text-muted-foreground">Un problème réseau est peut-être en cause. Vous pouvez réessayer dans un instant.</p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setLoadNonce((n) => n + 1)}
              className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground text-sm font-medium px-4 py-2 hover:opacity-90"
            >
              Réessayer
            </button>
            <Link to="/" className="text-sm text-primary hover:underline">Retour à l'accueil</Link>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    // Profil inexistant ou compte effacé (anonymisé) : état vide propre, jamais indexable.
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <PageMeta
          title="Profil indisponible"
          description="Ce profil n'est plus disponible sur Guardiens."
          noindex
          statusCode={404}
          noCanonical
        />
        <div className="text-center">
          <p className="text-lg font-semibold text-foreground">Profil indisponible</p>
          <p className="text-sm text-muted-foreground mt-1">
            Ce membre n'a plus de fiche publique.
          </p>
          <Link to="/" className="text-sm text-primary hover:underline mt-2 block">
            Retour à l'accueil
          </Link>
        </div>
      </div>
    );
  }


  // Prénom complet, prénoms composés inclus. Seuls les segments qui portent
  // une marque de nom de famille (capitales, initiales) sont retirés.
  // Lot FP1 : casse usuelle (« MIREPOIX » → « Mirepoix »), la base garde la saisie.
  const city = formatCityName(profile?.city);
  // Audit international : pays affiché avec la ville hors France (« Montréal, Canada »).
  const profileCountry: string | null = (profile as any)?.country ?? null;
  const locationLabel = city && profileCountry && profileCountry !== "FR" ? `${city}, ${countryName(profileCountry)}` : city;
  // RGPD : masquage présentationnel des coordonnées (jamais de modification en base).
  const bio = sanitizeBioForPublic(profile?.bio);
  // Une motivation sous le seuil (50 car.) reste un brouillon : jamais publiée.
  const motivation = sanitizeBioForPublic(publishableMotivation(sitterProfile?.motivation));
  // Formations déclarées : intitulés de la liste fermée uniquement.
  const declaredCertifications = certificationLabels((profile as any)?.certifications);
  const animalTypes: string[] = sitterProfile?.animal_types || [];
  const hasVehicle = sitterProfile?.has_vehicle || false;
  const rawRadius = sitterProfile?.geographic_radius;
  // Cohérence : la valeur DB est désormais maintenue par un trigger sur la table
  // reviews (recalc_completed_sits_count). Plus besoin de Math.max côté client.
  const completedSits = profile?.completed_sits_count ?? 0;
  const radius = publicRadiusKm(rawRadius); // Lot FP1b : une valeur écrite d'office ne s'affiche jamais
  const isOwn = auth?.user?.id === id;
  // Variante connectée gatée sur la présence réelle du profil, pour ne jamais
  // remplacer le teaser visiteur par des actions inopérantes.
  const isAuthenticated = !!auth?.user;
  // Lot DATE4 : le serveur rend la fiche d'un visiteur. Partir du jeton rangé dans le navigateur
  // faisait rejeter toute la page à chaque membre arrivé dans un nouvel onglet.
  const hasSession = hydrated && !!auth?.hasSession;
  // Lot ERRFIX du 27/12 : l'espace choisi est mémorisé dans le navigateur, le serveur l'ignore.
  // Il compte après la reprise de la page, sinon le premier rendu diffère du HTML reçu.
  const isOwner = hydrated && auth?.activeRole === "owner";
  const isSitter = hydrated && auth?.activeRole === "sitter";
  const isAvailable = sitterProfile?.is_available || false;

  const sitterType = sitterProfile?.sitter_type || "";
  const accompaniedBy = sitterProfile?.accompanied_by || "";
  const lifestyle: string[] = sitterProfile?.lifestyle || [];
  const minStayDuration: string = sitterProfile?.min_stay_duration || "";
  const preferredEnvironments: string[] = sitterProfile?.preferred_environments || [];
  const competences: string[] = sitterProfile?.competences || [];
  const preferredFrequency: string = sitterProfile?.preferred_frequency || "";
  const minNotice: string = sitterProfile?.min_notice || "";
  // Signaux scorés par le moteur, exposés sur la fiche (symétrie du 23/08/2026).
  const specialSkills: string[] = (sitterProfile?.special_animal_skills || []).filter(Boolean);
  const sitterLanguages: string[] = (sitterProfile?.languages || []).filter(Boolean);
  const sitterInterests: string[] = (sitterProfile?.interests || []).filter(Boolean);
  // life_pace est le repli de lifestyle dans le moteur : affiché seulement si
  // lifestyle est vide, pour ne pas doubler l'information.
  const lifePace: string = lifestyle.length === 0 ? (sitterProfile?.life_pace || "") : "";
  // Présence pendant la garde : critère le plus lourd du moteur (poids 2),
  // affiché avec le libellé exact du formulaire. Repli : availability_during.
  const presenceLabel: string =
    WORK_DURING_SIT_OPTIONS.find(o => o.value === sitterProfile?.work_during_sit)?.label
    || sitterProfile?.availability_during
    || "";

  const frequencyLabel = mobilityPublicLabel(FREQUENCY_OPTIONS, preferredFrequency);
  const noticeLabel = mobilityPublicLabel(NOTICE_OPTIONS, minNotice);
  // Lot F (11/10/2026) : délai lisible, « 2 semaines avant la garde, idéalement ».
  const noticeDelay = noticeLabel
    ? noticeDelayLabel(NOTICE_OPTIONS.find((o) => o.value === minNotice)?.label)
    : "";



  // Ségrégation par rôle : un avis avec sit_id compte comme "garde" (côté gardien)
  //   uniquement si le reviewer était le propriétaire de l'annonce (sit.user_id).
  //   Inversement, un avis avec sit_id compte comme "propriétaire" si le reviewer
  //   n'était PAS le propriétaire (donc le gardien laissant un avis au proprio).
  //   Les avis sans sit_id (missions d'entraide) restent côté gardien.
  const { gardeReviews, missionReviews, ownerReviews } = splitReviewsByRole(reviews as any[]);
  // L5 : gardes réellement accueillies par le propriétaire, prouvées par un avis
  // publié lié à une garde (source publique). Une annonce publiée, même future,
  // ne prouve ni une garde réalisée ni un accueil passé.
  const ownerHostedSits = ownerHostedSitsCount(ownerReviews as any[]);
  const sitterRoleReviews = [...gardeReviews, ...missionReviews];
  const sitterRoleCount = sitterRoleReviews.length;
  const sitterRoleAvg = sitterRoleCount > 0
    ? Math.round((sitterRoleReviews.reduce((s: number, r: any) => s + (Number(r.overall_rating) || 0), 0) / sitterRoleCount) * 10) / 10
    : 0;
  const ownerAvg = ownerReviews.length > 0
    ? Math.round((ownerReviews.reduce((s: number, r: any) => s + (Number(r.overall_rating) || 0), 0) / ownerReviews.length) * 10) / 10
    : 0;
  // Compteurs contextuels au hero selon la facette active (JSON-LD/SEO restent sur le total).
  const heroAvg = activeTab === 'proprio' ? ownerAvg : sitterRoleAvg;
  const heroCount = activeTab === 'proprio' ? ownerReviews.length : sitterRoleCount;

  // showCTA supprimé (vague 38) : le sticky mobile suit heroCta.kind.

   // SEO
  const animalNames = animalTypes.map((a) => ANIMAL_LABELS[a] || a);
  const animalLabels = animalNames.filter((a) => a.toLowerCase() !== "tous").join(", ");
  // Title structuré : nom · ville · signaux de confiance, limité à ~60 caractères.
  const trustSignals: string[] = [];
  if (profile?.identity_verified) trustSignals.push("identité vérifiée");
  if (avgRating > 0 && reviewCount > 0) trustSignals.push(`${formatRatingFr(avgRating)} ★`);
  const { firstName, pageTitle } = buildPublicSitterProfilePresentation({
    firstName: profile?.first_name,
    city,
    trustSignals,
    role: profile?.role,
  });
  // Meta description structurée : promesse + animaux + zone + signaux de confiance.
  // Lot FG1 : description en phrase correcte (espèces en minuscules, majuscule après le point).
  const animalsForDesc = animalsInSentence(animalNames);
  const cityForDesc = city ? `à ${locationLabel}${radius ? ` (rayon ${radius} km)` : ''}` : "près de chez vous";
  const trustForDesc = [
    profile?.identity_verified ? "identité vérifiée" : null,
    completedSits > 0 ? `${completedSits} garde${completedSits > 1 ? 's' : ''}` : null,
    reviewCount > 0 ? `${formatRatingFr(avgRating)}/5 (${reviewCount} avis)` : null,
  ].filter(Boolean).join(" · ");
  const descBase = profile?.role === "owner"
    ? ownerProfileDescription(firstName, locationLabel)
    : `${firstName} garde vos ${animalsForDesc} ${cityForDesc}.`;
  const trustSentence = trustForDesc ? trustForDesc.charAt(0).toUpperCase() + trustForDesc.slice(1) : "";
  const pageDesc = (descBase + (trustSentence ? ` ${trustSentence}.` : '')).slice(0, 160);
  const pageUrl = buildAbsoluteUrl(`/gardiens/${id}`);
  // Indexabilité des fiches gardien : politique posée le 20/07/2026, confirmée
  // le 12/08/2026. Objectif : rouvrir le canal SEO des profils sans exposer les
  // fiches vides. Une fiche est indexable si elle a une bio substantielle (au
  // moins 80 caractères) ET au moins un signal de confiance (identité vérifiée
  // ou au moins une photo de galerie). Motif de la confirmation : sur 972
  // profils, 832 ont une motivation vide et la longueur moyenne du texte libre
  // est de 49 caractères, donc seules les fiches substantielles méritent
  // l'index. La règle vit dans src/lib/sitterProfileIndexability.js, partagée
  // avec scripts/generate-sitemap.mjs pour que sitemap et meta robots ne
  // puissent pas diverger. Aucun `Disallow` ne doit être posé sur `/gardiens` :
  // il empêcherait Google de voir le noindex des fiches non éligibles.
  const isRichProfile = isSitterProfileIndexable({
    role: profile?.role,
    bio,
    motivation,
    identityVerified: profile?.identity_verified,
    // Compte anonyme (RPC gallery_photo_count), jamais gallery.length : la
    // galerie n'est chargée que pour un membre connecté, donc un bot verrait
    // toujours 0 et la fiche passerait en noindex à tort.
    galleryCount,
  });
  const shouldNoindex = !isRichProfile;



  const typeLabel = SITTER_TYPE_LABELS[sitterType] || sitterType;
  const accompLabel = accompaniedBy ? `avec ${accompaniedBy}` : "";
  const typeLineItems = [typeLabel, accompLabel].filter(Boolean);
  const typeLine = typeLineItems.length > 0 ? typeLineItems.join(" · ") : "";

  const durationLabel = mobilityPublicLabel(MIN_STAY_DURATION_OPTIONS, minStayDuration);
  // Mobilité : tri-état (doctrine règle 5), la nullité ne s'affiche pas.
  const mobilityLabel = hasVehicle
    ? "Se déplace avec son véhicule"
    : sitterProfile?.has_license
      ? "A le permis de conduire"
      : "";




  // Relative date helper
  const anciennete = (dateStr: string) => {
    const months = Math.floor((Date.now() - new Date(dateStr).getTime()) / (30 * 86400000));
    if (months < 1) return format(parisDate(dateStr), 'MMMM yyyy', { locale: fr });
    if (months < 12) return `${months} mois`;
    const y = Math.floor(months / 12);
    return `${y} an${y > 1 ? 's' : ''}`;
  };

  // Relative date helper
  const relativeDate = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const days = Math.floor(diff / 86400000);
    if (days < 1) return "Aujourd'hui";
    if (days < 30) return `il y a ${days} jour${days > 1 ? "s" : ""}`;
    const months = Math.floor(days / 30);
    if (months < 12) return `il y a ${months} mois`;
    const years = Math.floor(months / 12);
    return `il y a ${years} an${years > 1 ? "s" : ""}`;
  };

  // Tab visibility
  const hasSitterProfile = sitterProfile !== null;
  const hasOwnerProfile = ownerProfile !== null;
  const hasEntraide = hasEntraideFacet(helpOffer, missionCount);
  const availableTabs = [hasSitterProfile, hasOwnerProfile, hasEntraide].filter(Boolean).length;

  // ── CTA du hero, contextuel à la facette active (vague 38, chantier 1) ──
  // gardien / entraide → contact du gardien (sitter_inquiry, "Contacter")
  // proprio            → pitch d'un gardien connecté ("Proposer une garde"),
  //                       redirect encodé, dialog activation gardien si proprio,
  //                       muted si sitter regardant un autre sitter sans proprio.
  const contactSitterHandler = async () => {
    if (!auth?.user?.id || !id) return;
    const { startConversation } = await import("@/lib/conversation");
    const { conversationId, error } = await startConversation({
      otherUserId: id,
      context: "sitter_inquiry",
    });
    if (conversationId) {
      navigate(`/messages?c=${conversationId}`);
    } else if (error?.includes("propositions spontanées")) {
      const { toast } = await import("sonner");
      toast.error("Ce membre ne reçoit pas de propositions spontanées.");
    } else {
      const { toast } = await import("sonner");
      toast.error("Impossible d'ouvrir la conversation.");
    }
  };
  const pitchOwnerHandler = async () => {
    if (!auth?.user?.id || !id) return;
    const { startConversation } = await import("@/lib/conversation");
    const { conversationId, error } = await startConversation({
      otherUserId: id,
      context: "owner_pitch",
    });
    if (conversationId) {
      navigate(`/messages?c=${conversationId}`);
    } else if (error?.includes("propositions spontanées")) {
      const { toast } = await import("sonner");
      toast.error("Ce propriétaire ne reçoit pas de propositions spontanées.");
    } else {
      const { toast } = await import("sonner");
      toast.error("Impossible d'ouvrir la conversation.");
    }
  };

  // Lot FP1 : ce qui sert sur la fiche. Envoi « beacon », la page change souvent juste après.
  const trackProfileClick = (target: ProfileClickTarget | "onglet", value?: ProfileTab) =>
    void trackEvent("public_profile_clicked", {
      source: "public_profile",
      metadata: {
        profile: id,
        target,
        ...(value ? { value } : {}),
        facet: activeTab,
        profile_role: profile?.role ?? null,
        signed_in: !!auth?.user,
        own: isOwn,
      },
      transport: "beacon",
    });

  const heroCtaFor = (tab: ProfileTab): { cta: HeroCtaVariant; reassurance?: string } => {
    if (isOwn) {
      return { cta: { kind: "own" } };
    }
    if (tab === "proprio") {
      // Lot FP1 : c'est le propriétaire qui propose une garde ; un gardien propose ses services.
      const { visitor: visitorLabel, member: label } = ownerContactLabels(firstName);
      if (!isAuthenticated) {
        return {
          cta: {
            kind: "unauthenticated",
            signupHref: `/inscription?redirect=${encodeURIComponent(`/gardiens/${id}?tab=proprio`)}`,
            label: visitorLabel,
          },
        };
      }
      if (isSitter) {
        return { cta: { kind: "owner", onContact: pitchOwnerHandler, label } };
      }
      if (isOwner) {
        // proprio connecté sans facette gardien → dialog activation gardien
        return {
          cta: {
            kind: "sitter",
            onActivate: () => setActivateGardienOpen(true),
            label,
          },
          reassurance: "Activez votre rôle gardien pour lui proposer vos services.",
        };
      }
      return {
        cta: {
          kind: "muted",
          label: "Réservé aux gardiens",
          hint: "Un profil gardien ouvre la conversation avec un propriétaire.",
        },
      };
    }
    // gardien / entraide → contact du gardien
    if (!isAuthenticated) {
      return {
        cta: {
          kind: "unauthenticated",
          signupHref: `/inscription?redirect=${encodeURIComponent(`/gardiens/${id}?tab=${tab}`)}`,
        },
      };
    }
    if (isOwner) {
      return { cta: { kind: "owner", onContact: contactSitterHandler } };
    }
    // isSitter (viewer sans profil proprio) → activation proprio
    return {
      cta: {
        kind: "sitter",
        onActivate: () =>
          setActivateProprioIntent({
            recipientId: id!,
            recipientFirstName: firstName,
            conversationContext: "sitter_inquiry",
          }),
      },
    };
  };
  const { cta: heroCta, reassurance: heroCtaReassurance } = heroCtaFor(activeTab);

  // Lot FG1 : bandeau des chiffres (gardes, note, expérience, ancienneté).
  const glanceV2 = buildGlanceItems({
    completedSits,
    avgRating: sitterRoleAvg,
    reviewCount: sitterRoleCount,
    experience: sitterProfile ? sitterProfile.experience_years : null,
    memberSince: profile?.created_at ?? null,
  });

  // Signalement : lien discret en bas du rail, jamais sur sa propre fiche.
  // Valeurs `reason` alignées sur les conventions existantes de la table reports.
  const reportNode = !isOwn && id ? (
    <>
    <ReportButton
      targetId={id}
      targetType="profile"
      variant="profile-link"
      targetFirstName={firstName}
      reasons={[
        { value: "fake", label: "Le profil semble faux ou usurpé" },
        { value: "inappropriate", label: "Le contenu est déplacé ou offensant" },
        { value: "scam", label: "Cette personne cherche à sortir du site ou à obtenir de l'argent" },
        { value: "other", label: "Autre" },
      ]}
    />
    <BlockMemberLink userId={id} name={firstName} />
    </>
  ) : null;

  // Périmètre du pouls local : le titre et le chiffre désignent la même zone,
  // le département. Formulation sans article, valable pour tous les noms.
  const pulseAreaLabel = geoInfo.deptName
    ? `${geoInfo.deptName}${geoInfo.deptCode ? ` (${geoInfo.deptCode})` : ""}`
    : null;



  const breadcrumbNode = (
    <div className="[&_nav_a]:inline-flex [&_nav_a]:min-h-11 [&_nav_a]:min-w-11 [&_nav_a]:items-center [&_nav_a]:justify-center">
        <PageBreadcrumb
          wide={fiche.on}
          items={[
          { label: "Gardiens", href: "/recherche-gardiens" },
          ...(geoInfo.deptName
            ? [{
                label: geoInfo.deptName,
                ...(geoInfo.deptSlug ? { href: `/departement/${geoInfo.deptSlug}` } : {}),
              }]
            : []),
          ...(city
            ? [{
                label: city,
                ...(geoInfo.citySlug ? { href: `/house-sitting/${geoInfo.citySlug}` } : {}),
              }]
            : []),
          { label: firstName },
          ]}
        />
    </div>
  );

  return (
    <div
      id="main-content"
      className="min-h-screen bg-background"
      onClickCapture={(e) => {
        const target = profileClickTarget(e.target as Element);
        if (target) trackProfileClick(target);
      }}
    >
      {/* Coquille connectée : en tête et pilule de navigation, pour ne pas
          enfermer l'utilisateur sur cette page. Visiteur : rendu inchangé. */}
      {hasSession && (
        <PublicHeader authedVariant />
      )}
      {/* Fil d'Ariane : niveau département inséré quand il est connu.
          Un lien n'est posé que si la page cible existe et est publiée. */}
      {breadcrumbNode}

      {/* JSON-LD */}
      {profile && (
        <ProfileSchemaOrg
          name={firstName}
          city={city || undefined}
          /* RGPD : on n'expose que les deux premiers chiffres (département), pas le code postal complet. */
          postalCode={profile.postal_code ? String(profile.postal_code).slice(0, 2) : undefined}
          avatarUrl={profile.avatar_url || undefined}
          bio={bio || motivation || undefined}
          avgRating={avgRating}
          reviewCount={reviewCount}
          completedSits={completedSits}
          identityVerified={profile.identity_verified || false}
          knowsAbout={animalLabels ? animalLabels.split(', ') : undefined}
          role={hasSitterProfile && hasOwnerProfile ? 'both' : hasSitterProfile ? 'sitter' : hasOwnerProfile ? 'owner' : undefined}
          url={`https://guardiens.fr/gardiens/${id}`}
        />
      )}
      <PageMeta
        title={pageTitle}
        description={pageDesc}
        path={`/gardiens/${id}`}
        /* og:image :
           - profils riches → visuel dédié 1200×630 (PNG) généré par l'edge function `og-profile`
           - sinon → repli sur l'avatar (préserve un aperçu même sur profils pauvres). */
        image={
          isRichProfile && id
            ? `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/og-profile?id=${id}`
            : (profile?.avatar_url ? avatarImageUrl(profile.avatar_url, 512) : undefined)
        }
        type="website"
        noindex={shouldNoindex}
      />

      {/* ── Contenu principal z-1 ── */}
      <div className="relative z-[1]">
      {fiche.on && profile && id && (() => {
        const sources = getSitterHeroSources(id, heroWeights, profile?.hero_image_index ?? null);
        return (
          <FicheLiee
            id={id} firstName={firstName} city={city || null} place={locationLabel || null} department={geoInfo.deptName}
            profile={profile} sitterProfile={sitterProfile} ownerProfile={ownerProfile}
            targetOwnerAffinity={targetOwnerAffinity} targetPets={targetPets} viewerSitter={viewerSitter}
            own={isOwn} signedIn={isAuthenticated} hasSession={hasSession}
            avatarUrl={hasAvatar ? profile.avatar_url : null} heroDesktop={sources.desktop} heroMobile={sources.mobile}
            bio={bio || ""} motivation={motivation || ""} welcome={sanitizeBioForPublic(ownerProfile?.welcome_notes) || ""}
            animals={animalNames} certifications={declaredCertifications} helpOffer={helpOffer} wishes={wishes}
            gallery={gallery} galleryCount={galleryCount} reviews={reviews} grade={publicGrade} stamps={publicStamps}
            experiences={externalExperiences} completedSits={completedSits}
            nearby={nearbySitters} nearbyLabel={city ? aroundCity(city) : "du même département"}
            nearbyMore={geoInfo.deptSlug && geoInfo.deptName ? { href: `/departement/${geoInfo.deptSlug}`, label: `Voir les gardiens du département (${geoInfo.deptName})` } : null}
            heroCtaVisible={heroCtaVisible}
            onOpenPhoto={() => hasAvatar && setLightboxIdx(0)}
            onOpenHeroPicker={() => setHeroPickerOpen(true)}
            onBecomeOwner={() => setActivateProprioIntent({ recipientId: id, recipientFirstName: firstName, conversationContext: "sitter_inquiry" })}
            onBecomeSitter={() => setActivateGardienOpen(true)}
            proposeSit={isOwner && !isOwn && hasSitterProfile && auth?.user?.id ? (
              <>
                <button type="button" data-propose-sit-trigger onClick={() => setProposeOpen(true)} className="inline-flex min-h-11 items-center text-[16px] font-medium text-primary underline underline-offset-4">Lui proposer ma garde</button>
                <ProposeSitDialog
                  open={proposeOpen} onOpenChange={closePropose} ownerId={auth.user.id} sitter={{ id, first_name: firstName }}
                  initialSitId={proposerParam} onWriteFirst={() => { closePropose(false); void contactSitterHandler(); }}
                />
              </>
            ) : null}
            report={reportNode}
          />
        );
      })()}

      {!fiche.on && <>
      {/* Lot F (11/10/2026) : fiche ouverte, gouache en héros pleine largeur,
          sans spirale ni feuille de carnet. */}
      <div className="profile-notebook profile-notebook-sheet profile-open relative" data-profile-notebook>
      {/* ── HERO RESSERRÉ (vague 37) ── */}
      {profile && id && (() => {
        const overrideIndex = profile?.hero_image_index ?? null;
        const anchor = getSitterHeroAnchor(id, heroWeights, overrideIndex);
        const { desktop: heroDesktop, mobile: heroMobile } = getSitterHeroSources(
          id,
          heroWeights,
          overrideIndex,
        );
        const isSitterFacet = activeTab === 'gardien';
        return (
          <ProfileHero
            inNotebook
            open
            facet={isSitterFacet ? "sitter" : activeTab === "entraide" ? "entraide" : "owner"}
            id={id}
            firstName={firstName}
            city={locationLabel || null}
            departmentName={geoInfo.deptName}
            avatarUrl={profile.avatar_url || null}
            heroDesktop={heroDesktop}
            heroMobile={heroMobile}
            heroAnchor={anchor}
            isOwnProfile={isOwn}
            onOpenHeroPicker={() => setHeroPickerOpen(true)}
            // Sans photo de profil, l'avatar n'est pas cliquable du tout.
            onOpenAvatarLightbox={() => hasAvatar && setLightboxIdx(0)}
            hasAvatarLightbox={hasAvatar}
            memberSince={profile?.created_at ?? null}
            completedSits={isSitterFacet ? completedSits : 0}
            lastSeenAt={profile?.last_seen_at ?? null}
            mobilityLabels={isSitterFacet ? travelZoneLabels(sitterProfile?.travel_zones) : []}
            isAvailable={isSitterFacet ? isAvailable : activeTab === "entraide" ? !!helpOffer.offered : false}
            avgRating={heroAvg}
            reviewCount={heroCount}
            statutGardien={isSitterFacet ? (reputation?.statut_gardien ?? null) : null}
            identityVerified={!!profile?.identity_verified}
            grade={publicGrade}
            menagerie={isSitterFacet ? publicMenagerie : null}
            cards={cardsForFacet(publicCards, isSitterFacet ? "sitter" : activeTab === "entraide" ? "entraide" : "owner")}
            hasActiveSubscription={isSitterFacet && hasActiveSubscription}
            emergencyActive={isSitterFacet && emergencyActive}
            cta={heroCta}
            ctaReassurance={heroCtaReassurance}
          />
        );
      })()}

      {/* Lot FG1 : chiffres réels sous la gouache, sur le même papier, une
          seule fois chacun (facettes gardien et entraide). */}
      {activeTab !== "proprio" && glanceV2.length > 0 && (
        <div data-profile-paper className="pb-7 pt-1 md:pb-9">
          <div className="profile-notebook-page">
            <SitterGlanceBand items={glanceV2} />
          </div>
        </div>
      )}

      {/* ── BARRE D'ONGLETS, visible si ≥ 2 onglets ── */}
      {availableTabs > 1 && (
        <div className="profile-notebook-page profile-notebook-tabs flex flex-wrap border-b border-border sticky z-40" style={{ top: "var(--public-header-h, 0px)" }}>
          {hasSitterProfile && (
            <button
              type="button"
              data-profile-tab="gardien"
              onClick={() => { trackProfileClick("onglet", "gardien"); handleTabChange('gardien'); }}
              className={[
                'flex items-center gap-2 px-5 py-3.5',
                'text-sm font-medium font-body',
                'border-b-2 transition-all',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
                activeTab === 'gardien'
                  ? 'border-primary text-primary bg-primary/5'
                  : 'border-transparent text-foreground/60 hover:text-foreground hover:bg-muted/50',
              ].join(' ')}
            >
              <Home className="w-4 h-4" aria-hidden="true" />
              Côté gardien
              {completedSits > 0 && (
                <span className="ml-1 text-xs font-normal opacity-70">({completedSits})</span>
              )}
            </button>
          )}
          {hasOwnerProfile && (
            <button
              type="button"
              data-profile-tab="proprio"
              onClick={() => { trackProfileClick("onglet", "proprio"); handleTabChange('proprio'); }}
              className={[
                'flex items-center gap-2 px-5 py-3.5',
                'text-sm font-medium font-body',
                'border-b-2 transition-all',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
                activeTab === 'proprio'
                  ? 'border-primary text-primary bg-primary/5'
                  : 'border-transparent text-foreground/60 hover:text-foreground hover:bg-muted/50',
              ].join(' ')}
            >
              <KeyRound className="w-4 h-4" aria-hidden="true" />
              Côté propriétaire
            </button>
          )}
          {hasEntraide && (
            <button
              type="button"
              data-profile-tab="entraide"
              onClick={() => { trackProfileClick("onglet", "entraide"); handleTabChange('entraide'); }}
              className={[
                'flex items-center gap-2 px-5 py-3.5',
                'text-sm font-medium font-body',
                'border-b-2 transition-all',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
                activeTab === 'entraide'
                  ? 'border-primary text-primary bg-primary/5'
                  : 'border-transparent text-foreground/60 hover:text-foreground hover:bg-muted/50',
              ].join(' ')}
            >
              <Handshake className="w-4 h-4" aria-hidden="true" />
              Côté entraide
              {missionCount > 0 && (
                <span className="ml-1 text-xs font-normal opacity-70">({missionCount})</span>
              )}
            </button>
          )}
        </div>
      )}

      {/* ── SÉPARATEUR ── */}
      {availableTabs <= 1 && activeTab !== "gardien" && <div className="profile-notebook-page"><hr className="border-border" /></div>}

      {/* ── ONGLET GARDIEN, fiche allégée (lot F1), refondue au lot FG1 ─────
          Maquettes « Fiche gardien publique · avant / après » (14/11/2026) :
          la présentation en lettre, le quotidien déclaré dans une carte,
          chaque chiffre une fois, un bouton par écran. Bureau : lecture à
          gauche, quotidien, parcours et contact à droite. Téléphone : une
          colonne dans l'ordre des order-*. */}
      {activeTab === 'gardien' && (() => {
        const redirectTo = `/gardiens/${id}?tab=gardien`;
        // Lot FG1 : même chiffre que la page de candidature (clé score).
        const affinityNode = !isAuthenticated
          ? <AffinityTeaserCard sitterFirstName={firstName} redirectTo={redirectTo} />
          : (isOwner && !isOwn && sitterProfile)
            ? (
                <OwnerToSitterAffinity
                  sitterProfile={sitterProfile}
                  context="public_sitter_profile_rail"
                  targetId={id}
                  size="md"
                  scope="single"
                  variant="numeric"
                  displayKey="score"
                />
              )
            : null;

        // Savoir-faire : les petites gouaches des animaux gardés.
        const { groups: skillGroups } = groupSitterSkills({
          animalTypes, competences, specialSkills,
        });
        // Lot INF1 : seules les gouaches d'animaux vont sous « Animaux gardés »
        // (jardin, maison et soins se lisaient comme des animaux), chacune avec son nom.
        const animalSpots = animalSpotGroups(skillGroups, animalTypes)
          .map((g) => ({ src: SPOTS[g.spot], label: g.label, detail: g.detail || undefined }))
          .filter((x): x is { src: string; label: string; detail: string | undefined } => !!x.src);

        // Avis
        const sortedSitterReviews = [...sitterRoleReviews].sort((a: any, b: any) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        const showReviewChips = gardeReviews.length > 0 && missionReviews.length > 0;
        const filteredReviews = !showReviewChips || reviewFilter === 'all'
          ? sortedSitterReviews
          : reviewFilter === 'gardes' ? gardeReviews : missionReviews;
        const visibleReviews = showAllGardeReviews ? filteredReviews : filteredReviews.slice(0, 3);
        const reviewBadgeIds = new Set<string>(
          sitterRoleReviews.flatMap((r: any) => (r.sit_id ? badgesBySitId[r.sit_id] || [] : [])),
        );
        const otherBadges = (userBadges || []).filter((b: any) => !reviewBadgeIds.has(b.badge_id));

        // Son quotidien : ce que le gardien a déclaré, rien sans déclaration.
        const animalsFact = animalTypes.length > 0
          ? (animalTypes.some((a) => a.toLowerCase() === 'tous')
              ? "Tous les animaux"
              : animalTypes.map((a) => ANIMAL_LABELS[a] || a).join(", "))
          : "";
        const animalsSentence = animalsFact
          ? animalsFact.charAt(0).toUpperCase() + animalsFact.slice(1).toLowerCase()
          : "";
        const dailyRows: DailyRow[] = [
          { label: "Style de vie", chips: lifestyle.map(lifestylePublicLabel) },
          { label: "Environnements préférés", chips: preferredEnvironments.map((e) => envLabel(e)) },
          { label: "Animaux gardés", text: animalsSentence, spots: animalsSentence ? animalSpots : [] },
          { label: "Savoir-faire", chips: [...competences, ...specialSkills].filter(Boolean).slice(0, 10) },
          { label: "Zone de garde", text: gardeZoneLabel({ radiusKm: radius, city: city || null, zoneLabels: travelZoneLabels(sitterProfile?.travel_zones) }) },
          { label: "Durée des gardes", text: durationLabel },
          { label: "Rythme", text: frequencyLabel },
          { label: "Délai pour le prévenir", text: noticeDelay },
          { label: "Avant la garde", text: meetingPreferenceLabel(sitterProfile?.meeting_preference) },
          { label: "Langues", text: listLabel(sitterLanguages, ["Autre"]) },
          { label: "Centres d'intérêt", text: listLabel(sitterInterests) },
          { label: "Autres passions", text: listLabel(passionsOf(sitterProfile)) },
          { label: "Envies sur Guardiens", chips: wishes?.wishes ?? [] },
          { label: "Rêve d'aller", text: wishes?.dream ?? "" },
          { label: "Se déplace", text: hasVehicle && wishes?.travel === "En voiture" ? "" : wishes?.travel ?? "" },
          { label: "À la maison", text: homeFactLabel(sitterProfile?.own_animals, sitterProfile?.life_pace) },
          { label: "Gardes avec animaux", text: guardExperienceLabel(sitterProfile?.guard_experience) },
          { label: "Atouts", text: assetsLabel(declaredCertifications, sitterProfile?.has_license, sitterProfile?.has_vehicle) },
          { label: "Accompagnants", text: companionsLabel(sitterProfile) },
        ];

        // Ligne entraide
        const bandText = entraideOfferBandText(helpOffer, firstName, city || null);
        const band = bandText ? { text: bandText } : null;
        const citySlug = city ? citySlugOf(city) : "";
        const bandLink = hasEntraide
          ? { label: `Voir l'entraide de ${firstName}`, onClick: () => handleTabChange('entraide') }
          : citySlug && ENTRAIDE_CITY_SLUGS.has(citySlug)
            ? { label: `L'entraide à ${city}`, to: `/petites-missions/${citySlug}` }
            : null;

        const firstSitDate = gardeReviews
          .map((r: any) => r.sit_start_date as string | null)
          .filter(Boolean)
          .sort()[0] ?? null;

        const journeyBlock = (anchorId: string) => (
          <section id={anchorId} aria-labelledby={`${anchorId}-titre`} className="scroll-mt-24 rounded-[22px] border border-border bg-card px-5 py-5 md:px-6">
            <h2 id={`${anchorId}-titre`} className="font-heading text-[19px] md:text-[20px] font-semibold text-foreground mb-3">
              Son parcours
            </h2>
            {reviews.length === 0 && (userBadges || []).length === 0 && completedSits === 0 ? (
              <div className="text-sm [&_section]:border-0 [&_section]:bg-transparent [&_section]:p-0 [&_header]:hidden">
                <FreshStartStory
                  firstName={firstName}
                  createdAt={profile?.created_at}
                  lastSeenAt={profile?.last_seen_at ?? null}
                  identityVerified={!!profile?.identity_verified}
                />
              </div>
            ) : (
              <TrustTimeline
                variant="compact"
                memberSince={profile?.created_at}
                reviews={sitterRoleReviews}
                badges={[]}
                completedSits={completedSits}
                firstSitDate={firstSitDate}
                firstName={firstName}
              />
            )}
            <div className="mt-[14px] space-y-2 text-sm">
              {otherBadges.length > 0 && (
                <BadgeRow
                  badges={otherBadges.map((b: any) => ({ badge_id: b.badge_id, created_at: b.created_at, count: b.count ?? 1 }))}
                  size="compact"
                />
              )}
              {id && <MissionBadgesReceived profileId={id} variant="compact" />}
              {id && <HelpCounts userId={id} />}
            </div>
          </section>
        );

        // Lot LIS8 : au téléphone avec l'allure, un bloc se replie sur une ligne qui dit ce qu'il contient.
        const lookWrap = (key: string, title: string, sub: string | null, order: string, node: React.ReactNode) =>
          lookPhone ? <div className={order}><LookFold id={key} title={title} sub={sub}>{node}</LookFold></div> : node;
        const shownPhotos = Math.max(galleryCount || 0, gallery.length);
        const lookWrapGallery = (node: React.ReactNode) =>
          lookPhone && node && shownPhotos > 0
            ? <LookFold id="photos" title="Ses photos" sub={`${shownPhotos} photo${shownPhotos > 1 ? "s" : ""}`}>{node}</LookFold>
            : node;

        const contactNode = (
          <SitterContactCard
            firstName={firstName}
            cta={heroCta}
            reassurance={heroCtaReassurance}
            showButton="md"
            ctaVisible={!heroCtaVisible}
            sticky={false}
            secondary={
              isOwner && !isOwn && auth?.user?.id && (resolvedProfileId ?? id) ? (
                <>
                  <button
                    type="button"
                    data-propose-sit-trigger
                    onClick={() => setProposeOpen(true)}
                    className="flex w-full h-[48px] items-center justify-center rounded-[99px] border px-5 text-[15px] font-medium transition-colors"
                  >
                    Lui proposer ma garde
                  </button>
                  <ProposeSitDialog
                    open={proposeOpen}
                    onOpenChange={closePropose}
                    ownerId={auth.user.id}
                    sitter={{ id: (resolvedProfileId ?? id)!, first_name: firstName }}
                    initialSitId={proposerParam}
                    onWriteFirst={() => {
                      closePropose(false);
                      void contactSitterHandler();
                    }}
                  />
                </>
              ) : null
            }
          />
        );

        return (
        <div data-profile-content className="profile-notebook-page py-[28px] md:py-[44px] pb-[calc(6rem+env(safe-area-inset-bottom))] lg:pb-[52px]">
          <div className="flex flex-col gap-[26px] lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:items-start lg:gap-x-16 lg:gap-y-0" data-profile-columns>
          <div className="contents lg:flex lg:min-w-0 lg:flex-col lg:gap-[44px]">

            <div className="order-1 lg:order-none">
              <SitterLetter firstName={firstName} motivation={motivation || ""} bio={bio || ""} ownPreview={isOwn} />
              {externalExperiences.length > 0 ? <div className="mt-[26px]"><PublicExperiences experiences={externalExperiences} /></div> : null}
            </div>

            {/* Avis : masqués sans avis (L5, aucune section vide). */}
            {sitterRoleCount > 0 && lookWrap("avis", "Ses avis", sitterReviewsHeading(sitterRoleCount, sitterRoleAvg, firstName).summary, "order-3",
            <section aria-labelledby="avis" className="order-3 lg:order-none scroll-mt-24">
              <V2Heading id="avis">{sitterReviewsHeading(sitterRoleCount, sitterRoleAvg, firstName).title.replace(/\.$/, "")}</V2Heading>
              <p className="mt-1 mb-[18px] text-sm text-muted-foreground">
                {sitterReviewsHeading(sitterRoleCount, sitterRoleAvg, firstName).summary}
              </p>
              {showReviewChips && (
                <div className="flex flex-wrap gap-2 mb-[18px]" role="tablist" aria-label="Filtrer les avis">
                  {([
                    { id: 'all', label: 'Tous', count: sitterRoleCount },
                    { id: 'gardes', label: 'Gardes', count: gardeReviews.length },
                    { id: 'missions', label: 'Coups de main', count: missionReviews.length },
                  ] as const).map((c) => {
                    const active = reviewFilter === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setReviewFilter(c.id)}
                        className={[
                          'inline-flex min-h-11 items-center gap-1.5 rounded-[99px] border px-3 text-xs font-body transition-colors',
                          active
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-card text-foreground/70 border-border hover:border-primary/40 hover:text-foreground',
                        ].join(' ')}
                      >
                        {c.label} <span className={active ? 'opacity-90' : 'text-muted-foreground'}>({c.count})</span>
                      </button>
                    );
                  })}
                </div>
              )}
              <div className="rounded-[22px] border border-border bg-card px-5 py-5 md:px-8 md:py-7">
                {visibleReviews.map((r: any) => (
                  <EditorialReview key={r.id} review={r} badgeIds={r.sit_id ? badgesBySitId[r.sit_id] || [] : []} />
                ))}
              </div>
              <ShowMoreBtn items={filteredReviews} showAll={showAllGardeReviews} setShowAll={setShowAllGardeReviews} />
            </section>
            )}

            {publicStamps.length > 0 && <div className="order-4 lg:order-none"><ProfileStamps stamps={publicStamps} /></div>}

            {band && lookWrap("entraide", "Côté entraide", bandText ?? null, "order-5", <div className="order-5 lg:order-none"><EntraideBand text={band.text} link={bandLink} /></div>)}

            <div className="order-7 lg:order-none empty:hidden">
            {lookWrapGallery(!hasSession ? (
                galleryCount > 0 && (
                  <section aria-label="Galerie" className="scroll-mt-20">
                    <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
                      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-secondary">
                        Galerie
                      </p>
                      <h2 className="font-heading text-[22px] sm:text-[26px] font-semibold text-foreground mt-1 leading-tight">
                        {galleryCount} photo{galleryCount > 1 ? "s" : ""} partagée{galleryCount > 1 ? "s" : ""} par {firstName}.
                      </h2>
                      <p className="text-sm text-muted-foreground mt-2 max-w-xl leading-relaxed">
                        Ces photos ne sont visibles que par les membres connectés de Guardiens.
                        C'est une protection pour {firstName} : elles n'apparaissent pas dans les moteurs de recherche.
                      </p>
                      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-4">
                        <Link
                          to={`/inscription?redirect=/gardiens/${id}`}
                          className="inline-flex items-center text-sm font-medium text-primary underline underline-offset-4 hover:text-primary/80 transition-colors"
                        >
                          Créer un compte pour les voir
                        </Link>
                        <Link
                          to={`/login?redirect=/gardiens/${id}`}
                          className="inline-flex items-center text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground transition-colors"
                        >
                          Déjà membre ? Connectez-vous
                        </Link>
                      </div>
                    </div>
                  </section>
                )
              ) : gallery.length > 0 ? (
                <section aria-label="Galerie" className="scroll-mt-20">
                  <div className="mb-5">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-secondary">
                      Galerie
                    </p>
                    <h2 className="font-heading text-[22px] sm:text-[26px] font-semibold text-foreground mt-1 leading-tight">
                      Quelques instants de {firstName}.
                    </h2>
                    <p className="text-sm text-muted-foreground mt-1">
                      Cliquez pour agrandir.
                    </p>
                  </div>
                  <GallerySimple visibleGallery={visibleGallery} setLightboxIdx={setLightboxIdx} />
                </section>
              ) : isOwn ? (
                <section aria-label="Galerie" className="scroll-mt-20">
                  <div className="rounded-2xl border border-dashed border-border bg-card p-5 sm:p-6">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-secondary">
                      Galerie
                    </p>
                    <h2 className="font-heading text-[22px] sm:text-[26px] font-semibold text-foreground mt-1 leading-tight">
                      Montrez-vous, c'est ce qui rassure.
                    </h2>
                    <p className="text-sm text-muted-foreground mt-2 max-w-xl leading-relaxed">
                      Un gardien avec des photos est choisi, un gardien sans photo ne l'est presque jamais.
                      Ajoutez plusieurs instants : vous avec des animaux, votre quotidien, vos expériences de garde.
                    </p>
                    <p className="text-sm text-muted-foreground mt-2 max-w-xl leading-relaxed">
                      Vos photos ne sont visibles que par les membres connectés de Guardiens.
                      Elles n'apparaissent pas dans les moteurs de recherche.
                    </p>
                    <Link
                      to="/profile"
                      className="inline-flex items-center mt-4 text-sm font-medium text-primary underline underline-offset-4 hover:text-primary/80 transition-colors"
                    >
                      Ajouter des photos à mon profil
                    </Link>
                  </div>
                </section>
              ) : null)}
            </div>
          </div>

          <div className="contents lg:flex lg:min-w-0 lg:flex-col lg:gap-[24px]">
            {lookPhone ? (
              <div className="order-2 flex flex-col gap-5">
                <SitterLookEssentials
                  animals={animalsSentence}
                  skills={[...competences, ...specialSkills].filter(Boolean)}
                />
                <div className="flex flex-col">
                  <LookFold id="quotidien" title="Son quotidien" sub={[...lifestyle.map(lifestylePublicLabel), ...preferredEnvironments.map((e) => envLabel(e))].filter(Boolean).slice(0, 4).join(", ") || "Rythme, zone, durée des gardes"}>
                    <SitterDailyCard firstName={firstName} presence={presenceLabel} rows={dailyRows}>
                      {affinityNode}
                    </SitterDailyCard>
                  </LookFold>
                  <LookFold id="parcours" title="Son parcours" sub={completedSits > 0 ? `${completedSits} garde${completedSits > 1 ? "s" : ""} sur Guardiens` : "Ses débuts sur Guardiens"} last>
                    {journeyBlock("confiance")}
                  </LookFold>
                </div>
              </div>
            ) : (
              <>
            <div className="order-2 lg:order-none empty:hidden">
              <SitterDailyCard firstName={firstName} presence={presenceLabel} rows={dailyRows}>
                {affinityNode}
              </SitterDailyCard>
            </div>
            <div className="order-4 lg:order-none">{journeyBlock("confiance")}</div>
              </>
            )}
            {(!lookPhone || (isOwner && !isOwn)) && <div className="order-6 lg:order-none empty:hidden">{contactNode}</div>}
            <div className="order-8 lg:order-none empty:hidden">{reportNode}</div>
          </div>
          </div>

          <div className="mt-[44px] md:mt-[56px]">
            <NearbySitters
              areaLabel={city ? aroundCity(city) : "du même département"}
              sitters={nearbySitters}
              moreLink={geoInfo.deptSlug && geoInfo.deptName
                ? { href: `/departement/${geoInfo.deptSlug}`, label: `Voir les gardiens en ${geoInfo.deptName}` }
                : null}
            />
          </div>
        </div>
        );
      })()}


      {/* ── ONGLET PROPRIO, flux narratif miroir vague 37 (vague 38) ── */}
      {activeTab === 'proprio' && (() => {
        // Rail droit contextuel : affinité miroir (sitter → owner) + Alma + Pouls.
        const redirectTo = `/gardiens/${id}?tab=proprio`;
        const proprioAffinityNode = !isAuthenticated
          ? <AffinityTeaserCard sitterFirstName={firstName} redirectTo={redirectTo} />
          : (isSitter && !isOwn && viewerSitter && targetOwnerAffinity)
            ? (
                <AffinitySection
                  sitterProfile={viewerSitter}
                  ownerProfile={targetOwnerAffinity as any}
                  pets={targetPets as any}
                  context="public_owner_profile_rail"
                  targetId={id}
                  showCtaForSitter={false}
                />
              )
            : null;
        // Alma proprio : une phrase dérivée de vraies données seulement.
        //   (ownerAvg est déjà calculé au niveau composant à partir des avis dérivés.)
        let proprioAlmaPhrase: string | null = null;
        if (ownerAvg >= 4.5 && ownerReviews.length >= 3) {
          proprioAlmaPhrase = `${firstName} rassure : ${ownerReviews.length} gardiens lui donnent ${formatRatingFr(ownerAvg)} sur 5.`;
        } else if (pets.length > 0 && ownerHostedSits > 0) {
          proprioAlmaPhrase = `${firstName} a déjà accueilli des gardiens pour ${pets.length > 1 ? 'ses animaux' : 'son animal'}.`;
        } else if (profile?.identity_verified) {
          proprioAlmaPhrase = `L'identité de ${firstName} a été vérifiée à partir d'une pièce officielle.`;
        }
        const proprioAlmaNode = !isOwn ? (
          <AlmaWhisperCard
            phrase={proprioAlmaPhrase}
            surface="proprio"
            signupHref={!isAuthenticated && !hasSession ? profileSignupHref("sitter", redirectTo) : null}
            actionLabel={`Créer mon compte pour écrire à ${firstName}`}
          />
        ) : null;
        // Pouls local : à partir de LOCAL_PULSE_MIN_SITTERS gardiens actifs
        // dans le département, le chiffre réel remplace le chiffre national.
        const pulseLocal =
          geoInfo.deptName && deptSitterCount != null && deptSitterCount >= LOCAL_PULSE_MIN_SITTERS
            ? [{ value: deptSitterCount, label: "gardiens actifs" }]
            : [];
        const pulseGlobal = communityPulse
          ? [
              { value: communityPulse.maisonsGardees, label: "maisons gardées avec Guardiens" },
              { value: communityPulse.totalInscrits, label: "membres actifs" },
            ]
          : [];
        const proprioRailChildren = (
          <>
            {proprioAffinityNode}
            {proprioAlmaNode}
            <CommunityPulseCard city={city || null} areaLabel={pulseAreaLabel} local={pulseLocal} global={pulseGlobal} />

            {reportNode}
          </>
        );

        // Tuiles narratives, jamais « Non renseigné »
        const tiles: StoryTileInput[] = [];
        if (pets.length > 0) {
          const speciesSet = Array.from(new Set(pets.map((p: any) => p.species).filter(Boolean)));
          const speciesLabel = speciesSet
            .map((s: any) => ANIMAL_LABELS[s as string] || s)
            .join(', ');
          tiles.push({
            key: 'animaux',
            Icon: PawPrint,
            title: `${countLabel(pets.length, "animal")} au foyer`,
            detail: speciesLabel || null,
          });
        }
        // Lot SC5 : centres d'intérêt et autres passions du propriétaire.
        const ownerAnimates: string[] = [
          ...((ownerProfile as any)?.interests ?? []),
          ...passionsOf(ownerProfile),
        ].filter(Boolean);
        // Lot de nuit (17/12/2026) : la variable locale portait le nom de la
        // fonction importée et se lisait elle-même avant d'exister (« Cannot access
        // before initialization » sur /gardiens/:id depuis RCH16).
        // Lot INF2 : le cadre en phrase (« En ville, près de la forêt »), la
        // commune est déjà dans l'en-tête (« Habite à Lyon »). Sans cadre déclaré,
        // pas de tuile : « Ville à Lyon » se lisait mal et répétait l'en-tête.
        const ownerEnvLine = envPlaceLine(ownerProfile?.environments ?? []);
        if (ownerEnvLine) {
          tiles.push({
            key: 'env',
            Icon: Home,
            title: ownerEnvLine,
            detail: 'Le cadre de la maison',
          });
        }
        if (profile?.created_at) {
          tiles.push({
            key: 'anciennete',
            Icon: CalendarClock,
            title: `Membre depuis ${anciennete(profile.created_at)}`,
            detail: ownerSitsTotal > 0
              ? `${ownerSitsTotal} annonce${ownerSitsTotal > 1 ? 's' : ''} publiée${ownerSitsTotal > 1 ? 's' : ''}`
              : null,
          });
        }

        return (
        <div data-profile-content className="profile-notebook-page py-6 md:py-8 pb-[calc(10.5rem+env(safe-area-inset-bottom))] lg:pb-8">
          <div>
            <div className="space-y-[52px] min-w-0">

              <StoryTiles tiles={tiles} />

              {/* Son mot d'accueil */}
              {(ownerProfile?.welcome_notes || bio || (ownerProfile?.competences?.length ?? 0) > 0 || ownerAnimates.length > 0 || !!wishes) && (
              <section aria-label={`Mot d'accueil de ${firstName}`} className="scroll-mt-20">
                <div className="mb-5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-secondary">
                    Bienvenue
                  </p>
                  <h2 className="font-heading text-[22px] sm:text-[26px] font-semibold text-foreground mt-1 leading-tight">
                    Son mot d'accueil.
                  </h2>
                </div>
                {ownerProfile?.welcome_notes || bio ? (
                  <div className="space-y-4 max-w-2xl">
                    {ownerProfile?.welcome_notes && (
                      <p className="text-base text-foreground leading-relaxed font-body whitespace-pre-line">
                        {sanitizeBioForPublic(ownerProfile.welcome_notes)}
                      </p>
                    )}
                    {bio && bio !== ownerProfile?.welcome_notes && (
                      <p className="text-sm text-foreground/75 leading-relaxed font-body whitespace-pre-line">
                        {bio}
                      </p>
                    )}
                  </div>
                ) : null}
                {(ownerProfile?.competences?.length ?? 0) > 0 && (
                  <div className="mt-6 space-y-2">
                    <p className="text-xs uppercase tracking-widest text-foreground/50 font-body">Savoir-faire</p>
                    <div className="flex flex-wrap gap-1.5">
                      {ownerProfile?.competences?.map((c: string) => (
                        <span key={c} className="border border-border bg-card rounded-full text-xs px-2.5 py-1 text-foreground/80 font-body">{c}</span>
                      ))}
                    </div>
                  </div>
                )}
                {ownerAnimates.length > 0 && (
                  <div className="mt-6 space-y-2" data-testid="owner-animates">
                    <p className="text-xs uppercase tracking-widest text-foreground/50 font-body">Ce qui l'anime</p>
                    <div className="flex flex-wrap gap-1.5">
                      {ownerAnimates.map((c) => (
                        <span key={c} className="bg-pastel-sage text-pastel-sage-ink rounded-full text-[13px] px-2.5 py-1 font-body">{c}</span>
                      ))}
                    </div>
                  </div>
                )}
                {wishes && (
                  <dl className="mt-6 space-y-2 font-body text-[15px]" data-testid="owner-wishes">
                    {([["Envies sur Guardiens", wishes.wishes.map((w) => w.toLowerCase()).join(", ")], ["Rêve d'aller", wishes.dream], ["Se déplace", wishes.travel]] as const).filter(([, v]) => v).map(([k, v]) => (
                      <div key={k}><dt className="inline text-foreground/60">{k} : </dt><dd className="inline text-foreground">{v}</dd></div>
                    ))}
                  </dl>
                )}
              </section>
              )}

              {/* Ses animaux */}
              {(ownerDataLoading || pets.length > 0) && (
              <section aria-label={`Animaux de ${firstName}`} className="scroll-mt-20">
                <div className="mb-5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-secondary">
                    Foyer
                  </p>
                  <h2 className="font-heading text-[22px] sm:text-[26px] font-semibold text-foreground mt-1 leading-tight">
                    Ses animaux.
                  </h2>
                </div>
                {ownerDataLoading ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" aria-busy="true">
                    {[0, 1].map((i) => (
                      <div key={i} className="flex items-center gap-3 bg-card border border-border rounded-xl p-4">
                        <Skeleton className="w-12 h-12 rounded-full shrink-0" />
                        <div className="space-y-2 flex-1">
                          <Skeleton className="h-3 w-24" />
                          <Skeleton className="h-3 w-16" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : pets.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {pets.map((pet) => {
                      const ageNum = parseInt(String(pet.age ?? ''));
                      const ageLabel = !isNaN(ageNum) ? `${ageNum} an${ageNum > 1 ? 's' : ''}` : null;
                      return (
                        <div key={pet.id} className="flex items-center gap-3 bg-card border border-border rounded-xl p-4">
                          {pet.photo_url ? (
                            <img src={avatarImageUrl(pet.photo_url, 96)} alt={pet.name} className="w-12 h-12 rounded-full object-cover shrink-0" />
                          ) : (
                            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center shrink-0">
                              <PawPrint className="w-5 h-5 text-foreground/30" aria-hidden="true" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-heading font-semibold text-foreground text-sm truncate">{pet.name}</p>
                            <p className="text-xs text-foreground/60 font-body truncate">
                              {[petSpeciesLabel(pet.species), pet.breed, ageLabel].filter(Boolean).join(' · ')}
                            </p>
                            {pet.character && (
                              <p className="text-xs text-foreground/50 font-body mt-0.5 truncate italic">{pet.character}</p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </section>
              )}

              {/* Ses annonces */}
              {(ownerDataLoading || ownerSits.length > 0) && (
              <section aria-label={`Annonces de ${firstName}`} className="scroll-mt-20">
                <div className="mb-5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-secondary">
                    Annonces
                  </p>
                  <h2 className="font-heading text-[22px] sm:text-[26px] font-semibold text-foreground mt-1 leading-tight">
                    Ses annonces.
                  </h2>
                </div>
                {ownerDataLoading ? (
                  <div className="space-y-2" aria-busy="true">
                    {[0, 1, 2].map((i) => (
                      <div key={i} className="flex items-center justify-between gap-4 bg-card border border-border rounded-xl px-4 py-3">
                        <div className="min-w-0 flex-1 space-y-2">
                          <Skeleton className="h-4 w-2/3" />
                          <Skeleton className="h-3 w-1/2" />
                        </div>
                        <Skeleton className="h-6 w-20 rounded-full" />
                      </div>
                    ))}
                  </div>
                ) : ownerSits.length > 0 ? (
                  <div className="space-y-2">
                    {(showAllOwnerSits ? ownerSits : ownerSits.slice(0, VISIBLE_COUNT)).map((sit) => {
                      const statusMap: Record<string, { label: string; style: string }> = {
                        published: { label: 'Publiée', style: 'bg-primary/10 text-primary' },
                        active: { label: 'Active', style: 'bg-primary/10 text-primary' },
                        confirmed: { label: 'Confirmée', style: 'bg-primary/10 text-primary' },
                        completed: { label: 'Terminée', style: 'bg-muted text-foreground/60' },
                        finished: { label: 'Terminée', style: 'bg-muted text-foreground/60' },
                        cancelled: { label: 'Annulée', style: 'bg-destructive/10 text-destructive' },
                        draft: { label: 'Brouillon', style: 'bg-muted text-foreground/40' },
                        archived: { label: 'Terminée', style: 'bg-muted text-foreground/40' },
                        pending: { label: 'En attente', style: 'bg-muted text-foreground/60' },
                      };
                      const s = statusMap[sit.status] ?? { label: sit.status, style: 'bg-muted text-foreground/40' };
                      const fmt = (d: string) => calendarDate(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
                      const isPast = ['completed', 'finished', 'cancelled', 'archived'].includes(sit.status);
                      const sitHref = `/annonces/${sit.slug && String(sit.slug).trim().length > 0 ? sit.slug : sit.id}`;
                      return (
                        <Link
                          key={sit.id}
                          to={sitHref}
                          className={`flex items-center gap-3 bg-card border border-border rounded-xl px-3 py-2.5 hover:border-primary/40 hover:bg-muted/30 transition-colors ${isPast ? 'opacity-60' : ''}`}
                        >
                          {sit.cover_photo_url ? (
                            <img src={sit.cover_photo_url} alt="" loading="lazy" className="w-14 h-14 rounded-lg object-cover shrink-0" />
                          ) : (
                            <div className="w-14 h-14 rounded-lg bg-muted shrink-0 flex items-center justify-center text-foreground/30">
                              <Home className="h-5 w-5" aria-hidden="true" />
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-foreground font-body truncate">{sit.title || 'Garde'}</p>
                            <p className="text-xs text-foreground/50 font-body mt-0.5 truncate">
                              {[
                                formatCityName(sit.city),
                                sit.by_period
                                  ? publicSitPeriod(sit.start_date, sit.end_date)
                                  : sit.start_date && (sit.end_date ? `du ${fmt(sit.start_date)} au ${fmt(sit.end_date)}` : fmt(sit.start_date)),
                              ].filter(Boolean).join(" · ")}
                            </p>
                          </div>
                          <span className={`text-xs font-medium px-2.5 py-1 rounded-full shrink-0 font-body whitespace-nowrap ${s.style}`}>
                            {s.label}
                          </span>
                        </Link>
                      );
                    })}
                    <div className="flex flex-col items-start gap-2 mt-2">
                      <ShowMoreBtn items={ownerSits} showAll={showAllOwnerSits} setShowAll={setShowAllOwnerSits} />
                      {showAllOwnerSits && ownerSits.length < ownerSitsTotal && (
                        <button
                          type="button"
                          onClick={loadMoreOwnerSits}
                          disabled={ownerSitsLoadingMore}
                          className="text-sm text-primary hover:underline font-body disabled:opacity-50"
                        >
                          {ownerSitsLoadingMore
                            ? 'Chargement...'
                            : `Charger ${Math.min(OWNER_SITS_PAGE_SIZE, ownerSitsTotal - ownerSits.length)} de plus`}
                        </button>
                      )}
                    </div>
                  </div>
                ) : null}
              </section>
              )}

              {/* Ses gardes passées (annonces archivées, non annulées) */}
              {archivedSits.length > 0 && (
                <section aria-label={`Gardes passées de ${firstName}`} className="scroll-mt-20">
                  <div className="mb-5">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-secondary">
                      Historique
                    </p>
                    <h2 className="font-heading text-[22px] sm:text-[26px] font-semibold text-foreground mt-1 leading-tight">
                      Ses gardes passées.
                    </h2>
                  </div>
                  <div className="space-y-2">
                    {archivedSits.map((sit: any) => {
                      const slug = sit.slug && String(sit.slug).trim().length > 0 ? sit.slug : sit.id;

                      const href = `/annonces/${slug}`;
                      return (
                        <Link
                          key={sit.id}
                          to={href}
                          className="flex items-center gap-3 bg-card border border-border rounded-xl px-3 py-2.5 opacity-70 hover:opacity-100 hover:border-primary/40 hover:bg-muted/30 transition-all"
                        >
                          {sit.cover_photo_url ? (
                            <img src={sit.cover_photo_url} alt="" loading="lazy" className="w-14 h-14 rounded-lg object-cover shrink-0" />
                          ) : (
                            <div className="w-14 h-14 rounded-lg bg-muted shrink-0 flex items-center justify-center text-foreground/30">
                              <Home className="h-5 w-5" aria-hidden="true" />
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-foreground font-body truncate">{sit.title || 'Garde'}</p>
                            {sit.city && (
                              <p className="text-xs text-foreground/50 font-body mt-0.5 truncate">
                                {formatCityName(sit.city)}
                              </p>
                            )}

                          </div>
                          <span className="text-xs font-medium px-2.5 py-1 rounded-full shrink-0 font-body whitespace-nowrap bg-muted text-foreground/60">
                            {/* Lot INF2 : le mot de la base se lisait comme « supprimée ». */}
                            Terminée
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Confiance (miroir) */}
              {((userBadges && userBadges.length > 0) || profile?.created_at) && (
                <TrustStory
                  variant="desktop"
                  title={`Ce qui rassure chez ${firstName}.`}
                  eyebrow="Confiance"
                >
                  <span id="confiance-mobile" aria-hidden="true" />
                  <div className="space-y-6">
                    {userBadges && userBadges.length > 0 && (
                      <div id="badges" className="scroll-mt-24 space-y-6">
                        <SpecialBadgeHighlight userBadges={userBadges} showObtainedMonth />
                        <BadgeRow badges={userBadges} showLabel showObtainedMonth />
                      </div>
                    )}
                    {id && <MissionBadgesReceived profileId={id} />}
                  {id && <HelpCounts userId={id} className="mt-2" />}
                    {(ownerReviews || []).length === 0 && (userBadges || []).length === 0 && ownerHostedSits === 0 ? (
                      <FreshStartStory
                        firstName={firstName}
                        createdAt={profile?.created_at}
                        lastSeenAt={profile?.last_seen_at ?? null}
                        identityVerified={!!profile?.identity_verified}
                      />
                    ) : (
                      <TrustTimeline
                        memberSince={profile?.created_at}
                        reviews={ownerReviews as any}
                        badges={(userBadges || []).map((b: any) => ({
                          badge_id: b.badge_id,
                          created_at: b.created_at,
                          count: b.count ?? 1,
                        }))}
                        completedSits={ownerHostedSits}
                        lastActivity={null}
                        firstName={firstName}
                      />
                    )}
                  </div>
                </TrustStory>
              )}

              {/* Les avis */}
              {(ownerDataLoading || ownerReviews.length > 0 || missionFeedbacks.length > 0) && (
              <section aria-label="Avis reçus" className="scroll-mt-20">
                <div className="mb-5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-secondary">
                    Avis
                  </p>
                  <h2 className="font-heading text-[22px] sm:text-[26px] font-semibold text-foreground mt-1 leading-tight">
                    {ownerReviews.length > 0
                      ? 'Ce que les gardiens racontent.'
                      : 'Avis d\'entraide reçus.'}
                  </h2>
                  {ownerReviews.length > 0 && (
                    <p className="text-sm text-muted-foreground mt-1">
                      {ownerReviews.length} retour{ownerReviews.length > 1 ? 's' : ''} · moyenne {formatRatingFr(ownerAvg)}★
                    </p>
                  )}
                </div>
                {ownerDataLoading ? (
                  <div className="space-y-3" aria-busy="true">
                    {[0, 1, 2].map((i) => (
                      <div key={i} className="bg-card border border-border rounded-xl p-4 space-y-2">
                        <div className="flex items-center gap-2.5">
                          <Skeleton className="h-8 w-8 rounded-full" />
                          <Skeleton className="h-3 w-24" />
                        </div>
                        <Skeleton className="h-3 w-full" />
                      </div>
                    ))}
                  </div>
                ) : ownerReviews.length > 0 ? (
                  <div className="space-y-3">
                    {(showAllOwnerReviews ? ownerReviews : ownerReviews.slice(0, VISIBLE_COUNT)).map((review) => {
                      const stars = Math.min(5, Math.max(0, Number(review.overall_rating) || 0));
                      return (
                        <article key={review.id} className="bg-card border border-border rounded-xl p-4 space-y-2">
                          <div className="flex items-center gap-2.5 flex-wrap">
                            {getMemberAvatarUrl(review.reviewer) ? (
                              <img src={avatarImageUrl(getMemberAvatarUrl(review.reviewer), 64)} alt={getMemberPublicFirstName(review.reviewer, 'Gardien')} className="w-8 h-8 rounded-full object-cover shrink-0" />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-muted shrink-0 flex items-center justify-center text-xs font-bold text-foreground/40">
                                {getMemberInitial(review.reviewer)}
                              </div>
                            )}
                            <span className="text-sm font-medium text-foreground font-body">{getMemberPublicFirstName(review.reviewer, 'Gardien')}</span>

                            {stars > 0 && (
                              <span className="text-xs text-primary font-body tracking-wider" aria-label={`${stars} étoiles sur 5`}>
                                {'★'.repeat(stars)}{'☆'.repeat(5 - stars)}
                              </span>
                            )}
                            <ReviewDatesText review={review} className="text-xs text-foreground/60 font-body ml-auto" />
                          </div>
                          {review.comment && (
                            <p className="text-sm text-foreground/70 font-body leading-relaxed">{review.comment}</p>
                          )}
                        </article>
                      );
                    })}
                    <ShowMoreBtn items={ownerReviews} showAll={showAllOwnerReviews} setShowAll={setShowAllOwnerReviews} />
                  </div>
                ) : null}
                {missionFeedbacks.length > 0 && (
                  <div className="mt-6 space-y-3 border-t border-border/50 pt-5">
                    <p className="text-xs uppercase tracking-widest text-foreground/50 font-body">
                      Avis d'entraide ({missionFeedbacks.length})
                    </p>
                    <div className="space-y-3">
                      {(showAllOwnerFeedbacks ? missionFeedbacks : missionFeedbacks.slice(0, VISIBLE_COUNT)).map((fb) => (
                        <article key={fb.id} className="bg-card border border-border rounded-xl p-4 space-y-2">
                          <div className="flex items-center gap-2.5 flex-wrap">
                            <div className="w-8 h-8 rounded-full bg-muted shrink-0" />
                            <span className={`text-xs px-2 py-0.5 rounded-full font-body shrink-0 ${fb.positive ? 'bg-primary/10 text-primary' : 'bg-muted text-foreground/50'}`}>
                              {fb.positive ? 'Recommande' : 'Mitigé'}
                            </span>
                            <span className="text-xs text-foreground/40 font-body ml-auto">
                              {parisDate(fb.created_at).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
                            </span>
                          </div>
                          {fb.comment && (
                            <p className="text-sm text-foreground/70 font-body leading-relaxed">{fb.comment}</p>
                          )}
                        </article>
                      ))}
                      <ShowMoreBtn items={missionFeedbacks} showAll={showAllOwnerFeedbacks} setShowAll={setShowAllOwnerFeedbacks} />
                    </div>
                  </div>
                )}
              </section>
              )}

              {/* Galerie propriétaire, uniquement si contenu */}
              {ownerGalleryPhotos.length > 0 && (
                <section aria-label="Galerie du foyer" className="scroll-mt-20">
                  <div className="mb-5">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-secondary">
                      Galerie
                    </p>
                    <h2 className="font-heading text-[22px] sm:text-[26px] font-semibold text-foreground mt-1 leading-tight">
                      Quelques instants du foyer.
                    </h2>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {ownerGalleryPhotos.map((photo, i) => (
                      <div key={photo.id} className="group relative rounded-xl overflow-hidden aspect-square">
                        <img
                          src={storageImageUrl(photo.photo_url, { width: 386, height: 386 })}
                          alt={photo.caption || `Photo ${i + 1} du foyer de ${firstName}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Zone secondaire en fin de flux, une seule fois. */}
              <ProfileRail variant="secondary">{proprioRailChildren}</ProfileRail>
            </div>
          </div>
        </div>
        );
      })()}



      {/* ── ONGLET ENTRAIDE ── */}
      {activeTab === 'entraide' && (
        <div data-profile-content className="profile-notebook-page py-[28px] md:py-[44px] pb-[calc(6rem+env(safe-area-inset-bottom))] lg:pb-[52px]">
          {/* Lot FG1 : même gabarit que l'onglet gardien, lecture à gauche,
              contact à droite sur ordinateur. */}
          <div className="flex flex-col gap-[26px] lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:items-start lg:gap-x-16">
          <div className="min-w-0 space-y-[26px] lg:space-y-10">

          <SitterLetter firstName={firstName} motivation={motivation || ""} bio={bio || ""} ownPreview={isOwn} />

          {/* Offre déclarée (opt-in), affichée même sans aucune mission réalisée. */}
          <EntraideOfferSection offer={helpOffer} firstName={firstName} city={city || null} />

          {entraideLoading && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3" aria-busy="true">
              {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-20 rounded-xl" />
              ))}
            </div>
          )}

          {!entraideLoading && (missionsPublished.length > 0 || missionsHelped.length > 0 || missionFeedbacks.length > 0 || thanksReceived > 0) && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { value: missionsPublished.length, label: missionsPublished.length > 1 ? 'Coups de main demandés' : 'Coup de main demandé' },
                { value: missionsHelped.length, label: 'Coup' + (missionsHelped.length > 1 ? 's de main donnés' : ' de main donné') },
                { value: thanksReceived, label: 'Merci' + (thanksReceived > 1 ? 's reçus' : ' reçu') },
                { value: missionFeedbacks.length, label: 'Avis reçu' + (missionFeedbacks.length > 1 ? 's' : '') },
              ].filter(({ value }) => value > 0).map(({ value, label }) => (
                <div key={label} className="bg-card border border-border rounded-xl px-4 py-4 text-center">
                  <p className="font-heading text-2xl font-bold text-foreground">{value}</p>
                  <p className="text-xs text-foreground/50 font-body mt-0.5">{label}</p>
                </div>
              ))}
            </div>
          )}

          {(entraideLoading || missionsPublished.length > 0) && (
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-widest text-foreground/50 font-body">
              Coups de main demandés{missionsPublished.length > 0 && ` (${missionsPublished.length})`}
            </p>
            {entraideLoading ? (
              <div className="space-y-2" aria-busy="true">
                {[0, 1, 2].map((i) => (<Skeleton key={i} className="h-12 rounded-xl" />))}
              </div>
            ) : missionsPublished.length > 0 ? (
              <div className="space-y-2">
                {(showAllMissionsPublished ? missionsPublished : missionsPublished.slice(0, VISIBLE_COUNT)).map((m) => {
                  const statusMap: Record<string, { label: string; style: string }> = {
                    open: { label: 'Ouverte', style: 'bg-primary/10 text-primary' },
                    matched: { label: 'Pourvue', style: 'bg-muted text-foreground/60' },
                    completed: { label: 'Terminée', style: 'bg-muted text-foreground/60' },
                    closed: { label: 'Fermée', style: 'bg-muted text-foreground/40' },
                  };
                  const s = statusMap[m.status] ?? { label: m.status ?? ',', style: 'bg-muted text-foreground/40' };
                  return (
                    <div key={m.id} className="flex items-center justify-between gap-4 bg-card border border-border rounded-xl px-4 py-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground font-body truncate">{m.title || m.category || 'Coup de main'}</p>
                        {m.exchange_offer && (
                          <p className="text-xs text-foreground/50 font-body mt-0.5 truncate italic">En échange : {m.exchange_offer}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {m.category && (
                          <span className="text-xs bg-muted text-foreground/60 px-2 py-0.5 rounded-full font-body hidden sm:inline">
                            {{ animals: "Animaux", garden: "Jardin", house: "Maison", skills: "Compétences", coups_de_main: "Coups de main" }[m.category as "animals" | "garden" | "house" | "skills" | "coups_de_main"] || m.category}
                          </span>
                        )}
                        <span className={['text-xs font-medium', 'px-2.5 py-1 rounded-full', 'font-body whitespace-nowrap', s.style].join(' ')}>{s.label}</span>
                      </div>
                    </div>
                  );
                })}
                <ShowMoreBtn items={missionsPublished} showAll={showAllMissionsPublished} setShowAll={setShowAllMissionsPublished} />
              </div>
            ) : null}
          </div>
          )}

          {(entraideLoading || missionsHelped.length > 0) && (
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-widest text-foreground/50 font-body">
              Coups de main donnés{missionsHelped.length > 0 && ` (${missionsHelped.length})`}
            </p>
            {entraideLoading ? (
              <div className="space-y-2" aria-busy="true">
                {[0, 1, 2].map((i) => (<Skeleton key={i} className="h-12 rounded-xl" />))}
              </div>
            ) : missionsHelped.length > 0 ? (
              <div className="space-y-2">
                {(showAllMissionsHelped ? missionsHelped : missionsHelped.slice(0, VISIBLE_COUNT)).map((r) => {
                  const m = r.small_missions;
                  return (
                    <div key={r.id} className="flex items-center gap-3 bg-card border border-border rounded-xl px-4 py-3">
                      <Heart className="w-4 h-4 text-primary flex-shrink-0" aria-hidden="true" />
                      <p className="text-sm font-medium text-foreground font-body truncate min-w-0">{m?.title || m?.category || 'Coup de main'}</p>
                      {r.created_at && (
                        <p className="text-xs text-foreground/40 font-body ml-auto flex-shrink-0 whitespace-nowrap">
                          {parisDate(r.created_at).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
                        </p>
                      )}
                    </div>
                  );
                })}
                <ShowMoreBtn items={missionsHelped} showAll={showAllMissionsHelped} setShowAll={setShowAllMissionsHelped} />
              </div>
            ) : null}
          </div>
          )}

          {(entraideLoading || missionFeedbacks.length > 0) && (
          <div className="space-y-3 border-t border-border/50 pt-8">
            <p className="text-xs uppercase tracking-widest text-foreground/50 font-body">
              Avis d'entraide reçus{missionFeedbacks.length > 0 && ` (${missionFeedbacks.length})`}
            </p>
            {entraideLoading ? (
              <div className="space-y-3" aria-busy="true">
                {[0, 1].map((i) => (<Skeleton key={i} className="h-20 rounded-xl" />))}
              </div>
            ) : missionFeedbacks.length > 0 ? (
              <div className="space-y-3">
                {(showAllEntraideFeedbacks ? missionFeedbacks : missionFeedbacks.slice(0, VISIBLE_COUNT)).map((fb) => (
                  <div key={fb.id} className="bg-card border border-border rounded-xl p-4 space-y-2">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <div className="w-8 h-8 rounded-full bg-muted flex-shrink-0" />
                      <span className={`text-xs px-2 py-0.5 rounded-full font-body flex-shrink-0 ${fb.positive ? 'bg-primary/10 text-primary' : 'bg-muted text-foreground/50'}`}>
                        {fb.positive ? 'Recommande' : 'Mitigé'}
                      </span>
                      <span className="text-xs text-foreground/40 font-body ml-auto">
                        {parisDate(fb.created_at).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
                      </span>
                    </div>
                    {fb.comment && (
                      <p className="text-sm text-foreground/70 font-body leading-relaxed">{fb.comment}</p>
                    )}
                  </div>
                ))}
                <ShowMoreBtn items={missionFeedbacks} showAll={showAllEntraideFeedbacks} setShowAll={setShowAllEntraideFeedbacks} />
              </div>
            ) : null}
          </div>
          )}

          </div>

          <div className="flex min-w-0 flex-col gap-[24px]">
            <SitterContactCard
              firstName={firstName}
              cta={heroCta}
              reassurance={heroCtaReassurance}
              showButton="md"
              ctaVisible={!heroCtaVisible}
              sticky={false}
              title="Un coup de main commence par un message"
              text="Vous convenez ensemble de ce qui vous arrange, et vous vous rencontrez si vous le souhaitez."
            />
            {reportNode}
          </div>
          </div>
        </div>
      )}


      </div>

      {/* ── CTA sticky mobile UNIFIÉ (vague 38) ──
          Mirroir strict du CTA hero courant (facette active), gaté par
          IntersectionObserver : n'apparaît que si le hero est hors écran.
          Un seul bloc, jamais deux CTA concurrents. */}
      {activeTab === 'gardien' && profile && !heroCtaVisible && (
        <SitterStickyBar
          firstName={firstName}
          avatarUrl={hasAvatar ? profile.avatar_url : null}
          cta={heroCta}
          avgRating={sitterRoleAvg}
          reviewCount={sitterRoleCount}
          isAvailable={isAvailable}
        />
      )}
      {activeTab !== 'gardien' && !heroCtaVisible && (() => {
        const baseCls =
          "lg:hidden fixed left-0 right-0 z-40 bg-background border-t border-border px-3 sm:px-4 pt-2.5 sm:pt-3 pb-[calc(env(safe-area-inset-bottom)+0.625rem)] shadow-lg bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px))]";
        const btnCls =
          "flex items-center justify-center bg-primary text-primary-foreground rounded-lg px-3 sm:px-4 py-3 text-[13px] sm:text-sm font-medium w-full leading-tight text-center break-words";
        const mutedCls =
          "flex items-center justify-center bg-muted text-muted-foreground rounded-lg px-4 py-3 text-sm font-medium w-full opacity-70 cursor-not-allowed";
        if (heroCta.kind === "own") return null;
        if (heroCta.kind === "muted") {
          return (
            <div className={baseCls} data-profile-contact>
              <button type="button" disabled aria-disabled="true" className={mutedCls} title={heroCta.hint}>
                {heroCta.label}
              </button>
            </div>
          );
        }
        if (heroCta.kind === "unauthenticated") {
          return (
            <div className={baseCls} data-profile-contact>
              <Link to={heroCta.signupHref} className={btnCls}>
                <span className="line-clamp-2">{heroCta.label ?? `S'inscrire pour contacter ${firstName}`}</span>
              </Link>
            </div>
          );
        }
        if (heroCta.kind === "owner") {
          return (
            <div className={baseCls} data-profile-contact>
              <button type="button" onClick={heroCta.onContact} className={btnCls}>
                <span className="line-clamp-2">{heroCta.label ?? `Contacter ${firstName}`}</span>
              </button>
            </div>
          );
        }
        return (
          <div className={baseCls} data-profile-contact>
            <button type="button" onClick={heroCta.onActivate} className={btnCls}>
              <span className="line-clamp-2">{heroCta.label ?? `Contacter ${firstName}`}</span>
            </button>
          </div>
        );
      })()}


      </>}

      <PublicFooter local={footerLocal} />

      {/* ── Lightbox ── */}
      {lightboxIdx !== null && lightboxIdx < lightboxItems.length && (
        <div
          ref={lightboxRef}
          role="dialog"
          aria-modal="true"
          aria-label={`Photo ${lightboxIdx + 1} sur ${lightboxItems.length}`}
          className="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center"
          onClick={() => setLightboxIdx(null)}
        >
          {/* Fermeture : pastille sombre semi-opaque, lisible sur toute photo. */}
          <button
            type="button"
            aria-label="Fermer la galerie"
            className="absolute top-4 right-4 sm:top-6 sm:right-6 z-10 inline-flex items-center justify-center rounded-full bg-black/60 text-white ring-1 ring-white/40 backdrop-blur-sm p-2 hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            onClick={(e) => { e.stopPropagation(); setLightboxIdx(null); }}
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
          {lightboxItems.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Photo précédente"
                className="absolute left-4 z-10 inline-flex items-center justify-center rounded-full bg-black/60 text-white ring-1 ring-white/40 backdrop-blur-sm p-2 hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                onClick={(e) => { e.stopPropagation(); setLightboxIdx(wrapIndex(lightboxIdx - 1, lightboxItems.length)); }}
              >
                <ChevronLeft className="w-7 h-7" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Photo suivante"
                className="absolute right-4 z-10 inline-flex items-center justify-center rounded-full bg-black/60 text-white ring-1 ring-white/40 backdrop-blur-sm p-2 hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                onClick={(e) => { e.stopPropagation(); setLightboxIdx(wrapIndex(lightboxIdx + 1, lightboxItems.length)); }}
              >
                <ChevronRight className="w-7 h-7" aria-hidden="true" />
              </button>
            </>
          )}
          <div className="flex flex-col items-center gap-2" onClick={(e) => e.stopPropagation()}>
            <img
              src={storageImageUrl(
                lightboxItems[lightboxIdx]?.photo_url,
                // Plafond d'ingestion du bucket source : 1024 pour les avatars,
                // 1600 pour la galerie. Au-delà, l'endpoint n'a rien à servir.
                lightboxItems[lightboxIdx]?.kind === "avatar"
                  ? { width: 1024, height: 1024, resize: "contain" }
                  : { width: 1600, height: 1600, resize: "contain" },
              )}
              alt={
                lightboxItems[lightboxIdx]?.kind === "avatar"
                  ? `Photo de profil de ${firstName || "ce gardien"}`
                  : lightboxItems[lightboxIdx]?.caption || `Photo ${lightboxIdx + 1} du profil de ${firstName || "ce gardien"}`
              }
              className="max-h-[85vh] max-w-[90vw] object-contain rounded-lg"
            />
            {lightboxItems[lightboxIdx]?.source === "guardiens" && (
              <span className="text-xs tracking-wide text-white/70">Photo prise pendant une garde</span>
            )}
          </div>
          {/* Compteur de position, discret mais toujours présent. */}
          <div
            aria-hidden="true"
            className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 text-sm text-white/90 ring-1 ring-white/20 backdrop-blur-sm"
          >
            {lightboxIdx + 1} / {lightboxItems.length}
          </div>
        </div>
      )}

      {/* Modale de sélection manuelle de l'image hero (visible si on est sur son propre profil) */}
      {auth.user?.id && id && auth.user.id === id && (
        <HeroPickerModal
          open={heroPickerOpen}
          onClose={() => setHeroPickerOpen(false)}
          userId={auth.user.id}
          currentIndex={profile?.hero_image_index ?? null}
          onSaved={(newIndex) =>
            setProfile((p: any) => (p ? { ...p, hero_image_index: newIndex } : p))
          }
        />
      )}

      <ActivateRoleDialog
        open={activateProprioIntent !== null}
        onClose={() => setActivateProprioIntent(null)}
        targetRole="proprio"
        contactContext={activateProprioIntent ?? undefined}
      />

      <ActivateRoleDialog
        open={activateGardienOpen}
        onClose={() => setActivateGardienOpen(false)}
        targetRole="gardien"
      />

      </div>
    </div>
  );
}
