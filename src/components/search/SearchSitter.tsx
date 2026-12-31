import { saveOrWarn } from "@/lib/checkedWrite";
import { calendarDate, daysBetween } from "@/lib/calendarDate";
import { useState, useEffect, useCallback, useMemo, useRef, Suspense, Fragment, type ReactNode } from "react";
import { lazyWithRetry } from "@/lib/lazyWithRetry";

import { sitHasPhotos } from "@/lib/cardFacts";
import InviteToMySitButton from "@/components/sits/owner/InviteToMySitButton";
import { Sprout, PawPrint, GraduationCap, Handshake as HandshakeIcon, LayoutGrid, Map as MapIcon, SlidersHorizontal, Loader2, Home, Wrench } from "lucide-react";
import { Link, useSearchParams, useNavigate, useLocation } from "@/lib/router-compat";
import { useTranslation } from "@/i18n/react";
import { sitPath } from "@/lib/sitUrl";

const SearchMapView = lazyWithRetry(() => import("@/components/search/SearchMapView"), "SearchMapView");

/** Clé d'un lieu de garde : commune, pays et département (Montreuil 93 / 62). */
const sitCoordsKey = (s: any): string | null => {
  const k0 = sitGeocodeKeyString(s);
  return k0 ? `${k0}::${resolveSitPlace(s).dept ?? ""}` : null;
};

/**
 * Coordonnées vérifiées des lieux de garde (lot L1) : commune géocodée, point
 * retenu seulement si son département est celui du lieu. Les appels d'un même
 * instant partent groupés (geocodeCity, lot H3).
 */
async function locateSitPlaces(items: any[], allowNetwork = true): Promise<Map<string, { lat: number; lng: number }>> {
  const run = startLocateSitPlaces(items, allowNetwork);
  await run.done;
  return run.coordsByKey;
}

/**
 * Lot perf 9 : même règle que locateSitPlaces, sans attendre le réseau.
 * coordsByKey se remplit au fil des réponses ; done se résout quand tous les
 * lieux à chercher ont répondu (jamais de rejet).
 */
function startLocateSitPlaces(items: any[], allowNetwork = true): { coordsByKey: Map<string, { lat: number; lng: number }>; done: Promise<void>; frenchDone: Promise<void> } {
  const coordsByKey = new Map<string, { lat: number; lng: number }>();
  const keys = new Map<string, { city: string; country: string | null; place: ReturnType<typeof resolveSitPlace> }>();
  items.forEach((s) => {
    const g = sitGeocodeKey(s);
    const k = sitCoordsKey(s);
    if (!g || !k || coordsByKey.has(k)) return;
    // Lot H4 : lieu tiré du profil du propriétaire, déjà situé par le profil
    // (centre officiel de la commune du code postal, arrondi à 0,01°) : aucun
    // appel réseau. Seuls les lieux sans coordonnées passent au géocodage.
    const point = profilePlacePoint(s);
    if (point) { coordsByKey.set(k, point); keys.delete(k); return; }
    keys.set(k, { ...g, place: resolveSitPlace(s) });
  });
  if (!allowNetwork || keys.size === 0) return { coordsByKey, done: Promise.resolve(), frenchDone: Promise.resolve() };
  const french: Promise<void>[] = [];
  const all = [...keys.entries()].map(([k, g]) => {
    const job = (async () => {
    const c = await geocodeCity(g.city, g.country);
    if (!c) return;
    const check = g.place.country === "FR" && g.place.dept
      ? checkGeocodedPoint(g.place, await communeDeptFromCoords(c.lat, c.lng))
      : "not_applicable";
    // Point discordant ou invérifiable : jamais une coordonnée vérifiée.
    if (pointUsable(check)) coordsByKey.set(k, { lat: c.lat, lng: c.lng });
    })();
    // Lot perf 15 : un lieu hors de France n'entre dans aucune zone française,
    // la liste ne l'attend pas (il arrive par la seconde passe).
    if (!g.place.country || g.place.country === "FR") french.push(job);
    return job;
  });
  const settle = (jobs: Promise<void>[]) => Promise.allSettled(jobs).then(() => undefined);
  return { coordsByKey, done: settle(all), frenchDone: settle(french) };
}
import SearchListingCard from "@/components/search/listing/SearchListingCard";
import AffinityMissingCTA from "@/components/matching/AffinityMissingCTA";

import { DEMO_SITS, DEMO_MISSIONS, DEMO_MEMBERS, interleaveDemos, auditInterleave } from "@/data/demoListings";
import { normalize } from "@/lib/normalize";
import { publicFirstName } from "@/lib/displayName";
import { normalizeSkillKey, tokenizeSkillPhrases } from "@/lib/skills/tokenize";
import { supabase } from "@/integrations/supabase/client";
import { readPagesOneByOne } from "@/lib/sitterSearchEnrichment";
import { pickPlaceCover } from "@/lib/coverPriority";
import { useAuth } from "@/contexts/AuthContext";
import { useIsMobile } from "@/hooks/use-mobile";
import { Button } from "@/components/ui/button";
import { AdvancedFiltersSheet } from "@/components/search/header/AdvancedFiltersSheet";
import { SearchEmptyState } from "@/components/search/listing/SearchEmptyState";
import { AlmaEmptySearchBubble } from "@/components/ai/alma/AlmaEmptySearchBubble";
import { SitterDiscoveryBanner } from "@/components/search/SitterDiscoveryBanner";
import { OutOfZoneBanner } from "@/components/search/listing/OutOfZoneBanner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, MapPin, Lock, Sparkles, Globe2, X, AlertCircle, RefreshCw } from "lucide-react";
import { format, differenceInHours } from "date-fns";
import { fr } from "date-fns/locale";
import { geocodeCity, haversineDistance } from "@/lib/geocode";
import { LOCATE_BUDGET_MS, hasNewCoords, settleWithin } from "@/lib/settleWithin";
import { endBootListings, takeListingsPrefetch } from "@/lib/listingsPrefetch";
import { fetchIntlOpenSits, intlCountryCounts, carryOverParams, DEST_WORLD, DEST_ABROAD } from "@/lib/intlSitSearch";
import DestinationCountrySelect from "@/components/search/DestinationCountrySelect";
import { profilePlacePoint } from "@/lib/sitPlacePoint";
import { markMilestone, perfViewElapsed, setViewExtra, skipMilestones } from "@/lib/perfMarks";
import { diffSearchInputs, formatTriggers, searchKey, triggerMotif, type SearchInputs } from "@/lib/searchTrigger";
import { NEAREST_OUTSIDE_SHOWN, NEAREST_OUTSIDE_THRESHOLD, nearestTierOf, pickNearestOutside, type NearestTier } from "@/lib/nearestOutsideZone";
import { NearestOutsideSection } from "@/components/search/listing/NearestOutsideSection";
import AlertActionLine from "@/components/search/listing/AlertActionLine";
import OwnerVisitorLine from "@/components/search/listing/OwnerVisitorLine";
import { isRadiusDeclared } from "@/lib/searchRadius";
import { itemListPlace, itemListSpecies } from "@/lib/itemListFacts";
import { ownerPublishHref } from "@/lib/almaVisitorSearch";
import { settleComplements, reportComplementFailures } from "@/lib/complementReads";
import { PUBLIC_OPEN_SITS, VISITOR_OPEN_SIT_COLUMNS } from "@/lib/publicOpenSits";
import { checkGeocodedPoint, communeDeptFromCoords, pointUsable, fetchAllPages, fetchInChunks, isEndedSit, isFrancePlace, isOpenSit, isPastSit, isWithinRadius, parisTodayIso, resolveSitPlace, sitGeocodeKey, sitGeocodeKeyString } from "@/lib/sitSearchRules";
import { sanitizeBioForCard } from "@/lib/sanitizeBio";
import { useSubscriptionAccess } from "@/hooks/useSubscriptionAccess";
import FavoriteButton from "@/components/shared/FavoriteButton";
import { getDeptCode, DEPT_NAMES } from "@/lib/departments";
import { getRegionCode, REGION_NAMES, DEPT_TO_REGION } from "@/lib/regions";
import { trackEvent } from "@/lib/analytics";
import { ENVIRONMENTS, sitEnvKeys, toEnvKeys } from "@/lib/environments";
// ReachReassuranceBanner retiré : redondant avec le sélecteur Zone.
import LocationPickerPopover from "@/components/search/header/LocationPickerPopover";
import { isLookOn } from "@/lib/lookPreview";
import ZonePickerPopover from "@/components/search/header/ZonePickerPopover";
import DatesPickerPopover from "@/components/search/header/DatesPickerPopover";
import AnimalsPickerPopover from "@/components/search/header/AnimalsPickerPopover";
import { useEmptyStateBreakdown } from "@/hooks/search/useEmptyStateBreakdown";
import { useSearchAlert } from "@/hooks/search/useSearchAlert";
import { shouldResumeVisitorAlert, visitorSearchRedirect, visitorSectorSignupUrl, VISITOR_ALERT_PARAM } from "@/lib/almaVisitorSearch";
import { useSearchUserProfile } from "@/hooks/search/useSearchUserProfile";
import { PRICING_IS_ACTIVE } from "@/config/pricing";
import { avatarImageUrl } from "@/lib/storageImage";
import { usePublicGrades } from "@/hooks/useKeysGrades";
const animalChipToSpecies: Record<string, string> = {
 Chiens: "dog", Chats: "cat", Chevaux: "horse", Oiseaux: "bird",
 "Animaux de ferme": "farm_animal", NAC: "nac",
};



/**
 * Lot RCH4 puis RCH10 : tranche de distance d'une garde (0 : moins de 30 km,
 * 1 : de 30 à 100 km, 2 : au-delà ou distance inconnue).
 */
export const distanceBandOf = (r: any): 0 | 1 | 2 => (typeof r.distance !== "number" ? 2 : r.distance < 30 ? 0 : r.distance <= 100 ? 1 : 2);
/** Lot REC1 : une ville est connue, et aucune garde ouverte n'est à moins de 30 km. */
export const noSitNearby = (list: any[]): boolean => {
  const open = list.filter((r) => !r.is_demo && !r.isAssigned && !r.isCompleted && !r.isPast);
  return open.some((r) => typeof r.distance === "number") && !open.some((r) => distanceBandOf(r) === 0);
};

/** Lot RCH10 : nombre de colonnes de la grille des gardes (sm 2, lg 3, xl 4). */
function useGridColumns(): number {
  const read = () => {
    if (typeof window === "undefined" || !window.matchMedia) return 1;
    if (window.matchMedia("(min-width: 1280px)").matches) return 4;
    if (window.matchMedia("(min-width: 1024px)").matches) return 3;
    if (window.matchMedia("(min-width: 640px)").matches) return 2;
    return 1;
  };
  const [cols, setCols] = useState(read);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const queries = ["(min-width: 1280px)", "(min-width: 1024px)", "(min-width: 640px)"].map((q) => window.matchMedia(q));
    const onChange = () => setCols(read());
    queries.forEach((m) => m.addEventListener?.("change", onChange));
    return () => queries.forEach((m) => m.removeEventListener?.("change", onChange));
  }, []);
  return cols;
}

type SortOption = "closest" | "recent" | "rating";
type SearchTab = "sits" | "missions";
type MissionSubTab = "published" | "members";
type ViewMode = "list" | "map";
type HousingFilter = "all" | "house" | "apartment" | "farm";
type ZoneMode = "radius" | "dept" | "region" | "france";

interface SearchSitterProps {
  /**
   * "internal" (par défaut) = expérience dashboard sitter complète (onglets
   * Annonces/Coup de main, catégories partagées, démos, bandeaux découverte,
   * affichage des annonces passées en grisé).
   * "public" = page /annonces : un seul onglet Annonces, pas de catégories
   * missions, pas de démos, pas de SitterDiscoveryBanner (redondant avec
   * OutOfZoneBanner), annonces passées masquées.
   */
  mode?: "internal" | "public";
  /**
   * Appelé après rendu à chaque changement de l'état courant de la liste :
   * chargement, erreur, ou annonces réelles effectivement affichées (démos
   * exclues, même plafond et même ordre que la grille, chemin via sitPath).
   * Permet à /annonces d'aligner sa liste JSON-LD sur les cartes visibles.
   */
  onShownListChange?: (state: ShownListState) => void;
  /**
   * Lot SSR-D (20/12/2026) : cartes des annonces lues par le serveur (HTML de bootCardHtml),
   * montrées à la place des formes d'attente tant que la première recherche n'a pas abouti.
   */
  seedCardsHtml?: string;
  /**
   * Lots MEN1 et REC1 : ce qui se passe tout près. En tête (first) quand aucune garde ouverte n'est à moins
   * de 30 km de la ville choisie, sous la liste sinon.
   */
  nearby?: (first: boolean) => ReactNode;
}

export type ShownListState = {
  status: "loading" | "ready" | "error";
  /** Lot RCH7 : place (commune de la garde) et species (« 2 chats ») pour l'ItemList. */
  items: { id?: string; path: string; title: string | null; place?: string | null; species?: string | null }[];
};

const SearchSitter = ({ mode = "internal", onShownListChange, seedCardsHtml, nearby }: SearchSitterProps = {}) => {
  const isPublic = mode === "public";
 const { user, loading: authLoading } = useAuth();
 const { hasAccess } = useSubscriptionAccess();
 const isMobile = useIsMobile();
 const { t } = useTranslation();
 const navigate = useNavigate();
 const [searchParams, setSearchParams] = useSearchParams();
 const [tab, setTab] = useState<SearchTab>("sits");
 const [missionSubTab, setMissionSubTab] = useState<MissionSubTab>("published");
 const [missionTypeFilter, setMissionTypeFilter] = useState<"all" | "besoin" | "offre">("all");
 const [missionCategoryFilter, setMissionCategoryFilter] = useState<"all" | "garden" | "animals" | "skills" | "house">("all");
 const [rawAvailableMembers, setRawAvailableMembers] = useState<any[]>([]);
 const [city, setCity] = useState(() => searchParams.get("ville") || "");
 const [radius, setRadius] = useState(() => {
  const r = parseInt(searchParams.get("rayon") || "", 10);
  return [Number.isFinite(r) && r > 0 && r <= 200 ? r : 15];
 });
 const [zoneMode, setZoneMode] = useState<ZoneMode>(() => {
 // Lot SSR-G : même départ sur le serveur et dans le navigateur (l'adresse est connue des deux).
 // Param URL ?zone=france, utilisé depuis le dashboard pour ouvrir la
 // recherche directement en mode élargi (« annonces plus loin »).
 // Aucune persistance localStorage : la zone n'est retenue d'une session à
 // l'autre que si elle est explicitement demandée dans l'URL.
 const urlZone = searchParams.get("zone");
 if (urlZone === "radius" || urlZone === "dept" || urlZone === "region" || urlZone === "france") return urlZone;
 // Lot RCH4 (décision 1 de Jérémie) : par défaut, toute la France triée par
 // distance ; un rayon demandé dans l'URL (?rayon=) garde le rayon.
 if (searchParams.get("rayon")) return "radius";
 return "france";
 });
 const [densityCounts, setDensityCounts] = useState<{ radius: number; dept: number; region: number; france: number }>({ radius: 0, dept: 0, region: 0, france: 0 });
 // Zone et rayon ne changent que sur un geste du membre (aucun élargissement automatique).
 // Lot perf 19 : un geste du membre qui change la zone, le rayon, le lieu ou
 // les dates est noté avant la recherche qu'il déclenche (GESTURE_CARD).
 const gestureRef = useRef<{ name: string; at: number } | null>(null);
 const noteGesture = (name: string) => {
  gestureRef.current = { name, at: typeof performance !== "undefined" ? performance.now() : 0 };
 };
 const setZoneModeByUser = (m: ZoneMode) => { noteGesture(`zone_${m}`); setZoneMode(m); };
 const setRadiusByUser = (v: number[]) => { noteGesture("radius"); setRadius(v); };
 const [userPostalCode, setUserPostalCode] = useState<string | null>(null);
 const [startDate, setStartDate] = useState(() => searchParams.get("debut") || "");
 const [endDate, setEndDate] = useState(() => searchParams.get("fin") || "");
 const [animalTypes, setAnimalTypes] = useState<string[]>(() => {
  const a = searchParams.get("animaux");
  return a ? a.split(",").map((s) => s.trim()).filter(Boolean) : [];
 });
 const [housingTypes, setHousingTypes] = useState<HousingFilter[]>([]);
 const [duration, setDuration] = useState("all");
 const [verifiedOnly, setVerifiedOnly] = useState(false);
 const [withPhotosOnly, setWithPhotosOnly] = useState(false);
 const [visibleCount, setVisibleCount] = useState(12);
 const [emergencyOnly, setEmergencyOnly] = useState(searchParams.get("emergency") === "true");
 // Mode test démos : ?testDemos=1 dans l'URL active un panneau de diagnostic
 // qui vérifie la présence + l'intercalation des annonces d'exemple sur tous
 // les types de recherche (gardes, missions, membres). N'a aucun effet sur la
 // logique de tri/filtre, purement instrumental.
 const testDemoMode = searchParams.get("testDemos") === "1";
 // Historique de vérification (mode test), une ligne par changement de filtre clé
 type DemoCheckRow = {
 ts: number;
 trigger: "city" | "startDate" | "endDate" | "sort" | "tab";
 tab: string;
 city: string;
 startDate: string;
 endDate: string;
 sort: string;
 real: number;
 demo: number;
 positions: number[];
 interleaveOk: boolean;
 };
 const [demoCheckHistory, setDemoCheckHistory] = useState<DemoCheckRow[]>([]);

 const [sort, setSort] = useState<SortOption>(() => {
  const s = searchParams.get("tri");
  return s === "recent" || s === "rating" || s === "closest" ? s : "closest";
 });
 const [viewMode, setViewMode] = useState<ViewMode>("list");
 // Lot RCH10 : filtre de distance de la liste France (null : toutes).
 const [distanceBand, setDistanceBand] = useState<0 | 1 | 2 | null>(null);
 const gridColumns = useGridColumns();
 const [cityPostalCode, setCityPostalCode] = useState<string | null>(null);

 // rawResults = jeu brut rapatrié par le fetch réseau (sits enrichis, missions enrichies).
 // Les filtres purement clients (avec véhicule, vérifié, photos, animaux, durée, urgence, tri…)
 // sont appliqués en mémoire via useMemo plus bas, sans refetch ni géocodage.
 const [rawResults, setRawResults] = useState<any[]>([]);
 const rawResultsRef = useRef<any[]>(rawResults);
 rawResultsRef.current = rawResults;
 // Lot H3 : à l'ouverture de la carte, situer les annonces d'une recherche sans
 // point (liste déjà affichée). Une nouvelle recherche entre-temps l'emporte.
 const locatingMapRef = useRef<any[] | null>(null);
 useEffect(() => {
  if (viewMode !== "map") return;
  const items = deferredMapItemsRef.current;
  if (!items || items.length === 0 || locatingMapRef.current === items) return;
  locatingMapRef.current = items;
  void locateSitPlaces(items).then((coordsByKey) => {
   if (locatingMapRef.current === items) locatingMapRef.current = null;
   if (rawResultsRef.current !== items || deferredMapItemsRef.current !== items) return;
   deferredMapItemsRef.current = null;
   const coordsMap = new Map<string, { lat: number; lng: number }>();
   items.forEach((sit: any) => {
    const k = sitCoordsKey(sit);
    const co = k ? coordsByKey.get(k) : null;
    if (co) coordsMap.set(sit.id, co);
   });
   setResultCoords(coordsMap);
  });
 }, [viewMode, rawResults]);
 const [resultCoords, setResultCoords] = useState<Map<string, { lat: number; lng: number }>>(new Map());
 // Lot H3 : annonces dont la carte attend ses coordonnées (recherche sans point).
 const deferredMapItemsRef = useRef<any[] | null>(null);
 const [searching, setLoading] = useState(false);
 // Lot perf 19c : réserve des gardes ouvertes les plus proches hors du rayon.
 const [nearestPool, setNearestPool] = useState<any[]>([]);
 // Lot perf 19d : en rayon, le département de référence arrive après la liste ;
 // les paliers des gardes proches sont recalculés à son arrivée.
 const nearestRefDeptRef = useRef<{ gen: number; dept: string | null } | null>(null);
 const retierNearest = (list: any[], dept: string | null) =>
  list.map((s: any) => ({ ...s, nearestTier: nearestTierOf(s.locationDept, dept) }));
  const [searchError, setSearchError] = useState<string | null>(null);
 // Vrai quand la requête serveur a atteint le plafond (jeu potentiellement tronqué → tri distance/affinité partiel).
 const [resultsTruncated, setResultsTruncated] = useState(false);
 const [userCity, setUserCity] = useState("");
 const [profileSettled, setProfileSettled] = useState(false);
 const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
 const [sitterEligible, setSitterEligible] = useState(false);
 const [userCompletedSits, setUserCompletedSits] = useState(0);
 const [sitterProfile, setSitterProfile] = useState<any>(null);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
 const initialLoadDone = useRef(false);
 // Lot perf 2 : numéro de la recherche en cours ; un résultat tardif d'une
 // recherche remplacée n'est jamais appliqué.
 const searchGenRef = useRef(0);
 // Compteurs département et région en attente du département de référence
 // (rayon affiché sans l'attendre) : la mesure d'impression attend.
 const [deptCountsPending, setDeptCountsPending] = useState(false);
 // null = lecture en échec : lien sans chiffre, jamais un 0 présenté comme compté.
 const [intlCount, setIntlCount] = useState<number | null>(0);
 const [intlCounts, setIntlCounts] = useState<Array<{ code: string; name: string; count: number }>>([]);
 // Lot L1 : la ville saisie n'a pas pu être située, ou le rayon a dû se replier
 // sur le département faute de coordonnées. Signalé à l'écran, jamais silencieux.
 const [geocodeFailedCity, setGeocodeFailedCity] = useState<string | null>(null);
 const [unlocatedCount, setUnlocatedCount] = useState(0);
 // Zone demandée mais référence (position, département, région) introuvable :
 // aucun résultat local, message et élargissement explicites.
 const [zoneRefMissing, setZoneRefMissing] = useState(false);
 // Zone réellement appliquée au dernier calcul (peut différer de zoneMode si la
 // référence manque) : le libellé du compteur la suit.
 const [appliedZone, setAppliedZone] = useState<"radius" | "dept" | "region" | "france">("france");
 useEffect(() => {
   let cancelled = false;
   (async () => {
     // Lot L2 : moteur international partagé (lieu du propriétaire).
     try {
       const rows = await fetchIntlOpenSits();
       if (!cancelled) { setIntlCount(rows.length); setIntlCounts(intlCountryCounts(rows)); }
     } catch (e) {
       console.error("[SearchSitter] intl count", e);
       if (!cancelled) setIntlCount(null);
     }
   })();
   return () => { cancelled = true; };
 }, []);

 // Pill popover states
 const [editingCity, setEditingCity] = useState(false);
 const [cityInput, setCityInput] = useState("");
 const [citySuggestions, setCitySuggestions] = useState<{ nom: string; codesPostaux?: string[] }[]>([]);
 // Vrai dès que l'utilisateur a touché au champ de lieu (saisie, sélection,
 // géolocalisation) ou qu'un lien profond a imposé une ville. Empêche le
 // chargement asynchrone du profil d'écraser la saisie en cours.
 const cityTouchedRef = useRef<boolean>(!!searchParams.get("ville"));

  
 const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
 const [filterSheetOpen, setFilterSheetOpen] = useState(false);

 // Environment (visual only for now)
 const [environments, setEnvironments] = useState<string[]>([]);
 // Lot RCH16 : clés de l'annonce (ville, campagne…), seul vocabulaire.
 const envOptions = ENVIRONMENTS.map(({ key, label }) => ({ key, label }));

 // Le rayon et le mode de zone ont leur propre puce visible, ils ne sont pas
 // comptés ici (sinon compteur à 1 sans contrôle correspondant dans le panneau).
 const activeFiltersCount =
  housingTypes.length +
  environments.length +
  (verifiedOnly ? 1 : 0) +
  (withPhotosOnly ? 1 : 0) +
  animalTypes.length +
  (startDate ? 1 : 0) +
  (endDate ? 1 : 0) +
   (duration !== "all" ? 1 : 0) +
   (emergencyOnly ? 1 : 0);
 const hasActiveFilters = activeFiltersCount > 0;

 // ─── City autocomplete via geo.api.gouv.fr ───
 // Comportement unifié : on normalise (sans accents/casse) côté client puis
 // on aiguille vers l'endpoint pertinent, `codePostal` pour 5 chiffres,
 // `nom` sinon (l'API gère le fuzzy ascii).
 const citySearchTimeout = useRef<NodeJS.Timeout | null>(null);
 const handleCityInputChange = (val: string) => {
 cityTouchedRef.current = true;
 setCityInput(val);
 if (citySearchTimeout.current) clearTimeout(citySearchTimeout.current);
 const q = normalize(val);
 if (q.length < 2) { setCitySuggestions([]); return; }
 citySearchTimeout.current = setTimeout(async () => {
 try {
 const isCp = /^\d{5}$/.test(q);
 const url = isCp
 ? `https://geo.api.gouv.fr/communes?codePostal=${encodeURIComponent(q)}&fields=nom,codesPostaux&limit=8`
 : `https://geo.api.gouv.fr/communes?nom=${encodeURIComponent(q)}&fields=nom,codesPostaux&boost=population&limit=8`;
 const res = await fetch(url);
 const data: { nom: string; codesPostaux?: string[] }[] = await res.json();
 // Tri local : correspondance exacte (sans accents) > préfixe > contient
 // Conserve l'ordre d'origine (pertinence/population) à rang égal
 const rank = (nom: string) => {
 const n = normalize(nom);
 if (n === q) return 0;
 if (n.startsWith(q)) return 1;
 if (n.includes(q)) return 2;
 return 3;
 };
 const sorted = (data || [])
.map((c, i) => ({ c, i, r: rank(c.nom) }))
.sort((a, b) => a.r - b.r || a.i - b.i)
.map(({ c }) => c);
 setCitySuggestions(sorted);
 } catch { setCitySuggestions([]); }
 }, 250);
 };

 const handleCitySelect = (name: string, postalCode?: string) => {
 noteGesture("city");
 cityTouchedRef.current = true;
 setCityInput(name);
 setCity(name);
 setCityPostalCode(postalCode ?? null);
 setCitySuggestions([]);
 setEditingCity(false);
 };

 // ─── Suggestions département & région (locales, dérivées de la saisie) ───
 // (normalize est importé depuis @/lib/normalize, comportement unifié partout)

 // Renvoie un code postal "représentatif" du département (pour piloter le mode Zone)
 const deptToRefPostalCode = (dept: string): string => {
 if (dept === "2A") return "20000";
 if (dept === "2B") return "20200";
 if (dept.startsWith("97")) return `${dept}00`;
 return `${dept}000`;
 };

 // Extrait un code département depuis la saisie : "69", "069", "69000", "75012", "2A"…
 const extractDeptCodeFromInput = (raw: string): string | null => {
 const v = raw.trim().toUpperCase().replace(/\s+/g, "");
 if (/^2[AB]$/.test(v)) return v;
 if (/^2[AB]\d{3}$/.test(v)) return v.slice(0, 2); // 2A001, 2B200
 if (/^\d{5}$/.test(v)) {
 // Code postal → DOM (97x) ou métropole (2 premiers chiffres)
 if (v.startsWith("97") || v.startsWith("98")) return v.slice(0, 3);
 // Corse : 200xx/201xx → 2A, 202xx-206xx → 2B (approx)
 if (v.startsWith("20")) {
 const n = parseInt(v.slice(2), 10);
 return n < 200 ? "2A" : "2B";
 }
 return v.slice(0, 2);
 }
 if (/^\d{1,3}$/.test(v)) {
 const n = parseInt(v, 10);
 // 1-95 = métropole, 971-976 = DOM
 if ((n >= 1 && n <= 95) || (n >= 971 && n <= 976)) {
 return v.length === 1 ? `0${v}` : v;
 }
 }
 return null;
 };

 const primaryDeptCode = extractDeptCodeFromInput(cityInput);

 const deptSuggestions = (() => {
 const q = normalize(cityInput.trim());
 if (q.length < 2 && !primaryDeptCode) return [] as { code: string; name: string; isPrimary?: boolean }[];

 const matches: { code: string; name: string; isPrimary?: boolean }[] = [];
 const seen = new Set<string>();

 // 1. Match prioritaire via CP/numéro extrait
 if (primaryDeptCode && DEPT_NAMES[primaryDeptCode]) {
 matches.push({ code: primaryDeptCode, name: DEPT_NAMES[primaryDeptCode], isPrimary: true });
 seen.add(primaryDeptCode);
 }

 // 2. Match texte / code partiel
 Object.entries(DEPT_NAMES).forEach(([code, name]) => {
 if (seen.has(code)) return;
 const nName = normalize(name);
 if (code.toLowerCase().startsWith(q) || nName.includes(q)) {
 matches.push({ code, name });
 seen.add(code);
 }
 });

 return matches.slice(0, 4);
 })();

 const regionSuggestions = (() => {
 const q = normalize(cityInput.trim());
 if (q.length < 2) return [] as { code: string; name: string }[];
 return Object.entries(REGION_NAMES)
.filter(([, name]) => normalize(name).includes(q))
.slice(0, 3)
.map(([code, name]) => ({ code, name }));
 })();

 const handleDeptSelect = (deptCode: string) => {
 noteGesture("dept");
 cityTouchedRef.current = true;
 const name = DEPT_NAMES[deptCode] || deptCode;
 const refCp = deptToRefPostalCode(deptCode);
 setCityInput(`${deptCode} · ${name}`);
 setCity(name);
 setCityPostalCode(refCp);
 setCitySuggestions([]);
 setZoneMode("dept");
 setEditingCity(false);
 };

 const handleRegionSelect = (regionCode: string) => {
 noteGesture("region");
 cityTouchedRef.current = true;
 const name = REGION_NAMES[regionCode] || regionCode;
 // CP de référence : premier département de la région
 const firstDept = Object.entries(DEPT_TO_REGION).find(([, r]) => r === regionCode)?.[0];
 const refCp = firstDept ? deptToRefPostalCode(firstDept) : null;
 setCityInput(name);
 setCity(name);
 setCityPostalCode(refCp);
 setCitySuggestions([]);
 setZoneMode("region");
 setEditingCity(false);
 };

 const handleGeolocation = () => {
 if (!navigator.geolocation) return;
 navigator.geolocation.getCurrentPosition(async (pos) => {
 noteGesture("geolocation");
 const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
 setUserCoords(coords);
 try {
 const res = await fetch(`https://geo.api.gouv.fr/communes?lat=${coords.lat}&lon=${coords.lng}&fields=nom&limit=1`);
 const data = await res.json();
 if (data?.[0]?.nom) {
 cityTouchedRef.current = true;
 setCityInput(data[0].nom);
 setCity(data[0].nom);
 setUserCity(data[0].nom);
 }
 } catch { /* silently fail */ }
 setEditingCity(false);
 });
 };

 // Load user profile & eligibility
 useSearchUserProfile({
  userId: user?.id,
  setUserCity,
  setUserPostalCode,
  setSitterProfile,
  setUserCoords,
  setUserCompletedSits,
  setSitterEligible,
  setCity,
  setCityInput,
  canPrefillCity: () => !cityTouchedRef.current,
  onSettled: () => setProfileSettled(true),
 });

 // À chaque ouverture du sélecteur de lieu, la saisie repart de la valeur
 // métier courante (jamais d'un libellé composite) et les suggestions sont
 // vidées, sinon la nouvelle frappe se concatène à l'ancienne.
 useEffect(() => {
  if (!editingCity) return;
  setCityInput(city);
  setCitySuggestions([]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
 }, [editingCity]);




 // État courant des cartes réellement rendues, relayé au parent après
 // commit à chaque changement (Voir plus, filtre, nouvelle recherche).
 const [firstSearchSettled, setFirstSearchSettled] = useState(false);
 // Lot SSR-D (20/12/2026) : avant la première recherche aboutie, la liste est en attente, jamais
 // vide. Le rendu serveur s'arrête à cet état : il écrivait « Aucune annonce » dans le HTML.
 const loading = searching || !firstSearchSettled;

 // Auto-search when filters change (debounced)
 const doSearch = useCallback(async () => {
 const gen = ++searchGenRef.current;
 try {
 setLoading(true);
  setSearchError(null);
  setResultsTruncated(false);
  setDeptCountsPending(false);
 // Lot perf 2 : les lectures des annonces partent tout de suite, en même
 // temps que le géocodage de la ville cherchée (elles n'en dépendent pas).
 const sitBase = tab === "sits" ? takeOrLoadSitBase() : null;
 let searchCoords = userCoords;
 setGeocodeFailedCity(null);
 if (city && city !== userCity) {
 const coords = await geocodeCity(city);
 // Échec de géocodage : aucune distance calculée depuis l'ancienne position,
 // message visible (lot L1, jamais de repli silencieux).
 if (coords) searchCoords = coords;
 else { searchCoords = null; setGeocodeFailedCity(city); }
 }
 if (tab === "sits" && sitBase) {
 // Département de référence cherché dès que le point est connu, pendant
 // les lectures (lot perf 2).
 await searchSits(searchCoords, sitBase, startRefDept(searchCoords), gen);
 } else {
 if (missionSubTab === "members") {
 await searchAvailableMembers(searchCoords);
 } else {
 await searchMissions(searchCoords);
 }
 }
 } catch {
   // Exception inattendue (géocodage, réseau) : erreur explicite, jamais
   // un chargement infini ni une liste vide présentée comme un résultat.
   setSearchError("La recherche n'a pas abouti.");
 } finally {
   // Lot perf 19 : dernière recherche aboutie (GESTURE_CARD attend la sienne).
   if (searchGenRef.current === gen) settledGenRef.current = gen;
   setLoading(false);
   setFirstSearchSettled(true);
 }
 // Déps FETCH RÉSEAU uniquement : sous-onglets, ville/lieu, rayon, zone, dates.
 // Les filtres purement clients (housing, verified, animaux, durée, urgence, tri…)
 // sont appliqués par le useMemo `results`/`availableMembers` sans refetch.
 }, [tab, missionSubTab, city, radius, zoneMode, startDate, endDate, userCoords, userCity, userPostalCode]);

 // Lot perf 19 : une recherche ne repart que si un paramètre réseau a changé
 // depuis la dernière lancée (searchKey) ; chaque recherche note son motif.
 useEffect(() => {
 if (!initialLoadDone.current) return;
 if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
 searchTimeoutRef.current = setTimeout(() => {
  const inputs = currentSearchInputs();
  const key = searchKey(inputs);
  const gesture = gestureRef.current;
  gestureRef.current = null;
  if (key === lastSearchKeyRef.current) {
   sameKeyRef.current += 1;
   setViewExtra({ same_key: sameKeyRef.current });
   return;
  }
  const prev = lastSearchInputsRef.current;
  let motif = prev ? triggerMotif(diffSearchInputs(prev, inputs)) : "";
  if (firstSearchAsVisitorRef.current && user) {
   firstSearchAsVisitorRef.current = false;
   motif = motif ? `auth+${motif}` : "auth";
  }
  recordSearchLaunch(inputs, motif || "other");
  if (gesture) {
   pendingGestureRef.current = { name: gesture.name, at: gesture.at, gen: searchGenRef.current + 1 };
   setViewExtra({ gesture: gesture.name });
  }
  doSearch();
 }, 400);
 return () => { if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current); };
  }, [doSearch]);

 // Tri commun aux sits et missions, appliqué dans le useMemo `results` ci-dessous.
 const sortResults = (items: any[], sortBy: SortOption) => {
 const sorted = [...items];
 if (sortBy === "closest") sorted.sort((a, b) => (a.distance ?? 9999) - (b.distance ?? 9999));
 else if (sortBy === "recent") sorted.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
 else if (sortBy === "rating") sorted.sort((a, b) => parseFloat(b.avgRating || "0") - parseFloat(a.avgRating || "0"));
  sorted.sort((a, b) => Number(!!a.isAssigned || !!a.isCompleted || !!a.isPast) - Number(!!b.isAssigned || !!b.isCompleted || !!b.isPast));
  sorted.sort((a, b) => Number(!!a.isCompleted || !!a.isPast) - Number(!!b.isCompleted || !!b.isPast));
 return sorted;
 };

 // Le changement de tri ne relance plus aucune requête : le useMemo `results` re-trie instantanément le jeu déjà en mémoire.
 const handleSortChange = (newSort: SortOption) => { setSort(newSort); };

 // Dérivé mémoïsé : applique tous les filtres CLIENTS + le tri + les démos sur
 // les jeux bruts (rawResults / rawAvailableMembers) sans refetch ni géocodage.
 // Filtres du membre appliqués aux gardes (liste du rayon et section des
 // gardes les plus proches, lot perf 19c).
 const applySitClientFilters = (list: any[]) => {
     let final = list.slice();
     if (housingTypes.length > 0) final = final.filter((s: any) => housingTypes.includes(s.property?.type));
     if (withPhotosOnly) final = final.filter((s: any) => sitHasPhotos(s));
     if (duration !== "all") {
       final = final.filter((s: any) => {
         if (!s.start_date || !s.end_date) return true;
         const days = daysBetween(s.start_date, s.end_date) ?? 0;
         switch (duration) { case "short": return days < 7; case "medium": return days >= 7 && days <= 21; case "long": return days > 21; default: return true; }
       });
     }
     if (emergencyOnly) final = final.filter((s: any) => s.is_urgent === true);
     if (verifiedOnly) final = final.filter((s: any) => s.owner?.identity_verified);
     if (animalTypes.length > 0) {
       const wantedSpecies = animalTypes.map(a => animalChipToSpecies[a]).filter(Boolean);
       final = final.filter((s: any) => (s.pets || []).some((p: any) => wantedSpecies.includes(p.species)));
     }
     // Filtre « expérience du propriétaire » retiré (vague 51) : il portait sur
     // les avis reçus par le propriétaire, quasi inexistants en base, et vidait
     // la liste dans tous les cas.

     // Les annonces passées ou attribuées restent visibles pour les visiteurs
     // non connectés : elles montrent l'activité réelle de la communauté. Elles
     // restent regroupées à part et hors du compteur d'annonces disponibles.
     if (environments.length > 0) {
       final = final.filter((item: any) => {
         const envs = toEnvKeys(item.environments || []);
         return envs.some((e) => environments.includes(e));
       });
     }
     return final;
 };
 const isInactiveSit = (r: any) => !!(r.isAssigned || r.isCompleted || r.isPast);
 const nearestFiltered = useMemo(
   () => (tab === "sits" && appliedZone === "radius" ? applySitClientFilters(nearestPool).filter((s: any) => !isInactiveSit(s)) : []),
   // eslint-disable-next-line react-hooks/exhaustive-deps
   [tab, appliedZone, nearestPool, housingTypes, withPhotosOnly, duration, emergencyOnly, verifiedOnly, animalTypes, environments],
 );
 const results = useMemo(() => {
   if (tab === "sits") {
     // Lot RCH3 : les annonces fermées (pourvues, terminées, passées) restent
     // lues mais ne s'affichent plus, ni en liste, ni sur la carte, ni dans l'ItemList.
     let final = applySitClientFilters(rawResults).filter((s: any) => !isInactiveSit(s));
     final = sortResults(final, sort);
     const realCount = final.length;
     // Lot perf 19c : quand des gardes réelles proches s'affichent sous un
     // rayon presque vide, aucune annonce d'exemple n'est mêlée à la liste.
     const openInRadius = final.filter((s: any) => !isInactiveSit(s)).length;
     const nearestComing = openInRadius < NEAREST_OUTSIDE_THRESHOLD && nearestFiltered.length > 0;
     const demoCadence = realCount === 0 ? 3 : realCount <= 3 ? 99 : 6;
     // Lot RCH4 : plus aucune annonce d'exemple mêlée aux gardes réelles.
     const demoLimit = 0;
     void nearestComing; void isPublic;
     return interleaveDemos(final, DEMO_SITS.slice(0, demoLimit), demoCadence);
   }
   if (missionSubTab === "members") return [];
   let final = rawResults.slice();
   if (missionTypeFilter !== "all") final = final.filter((m: any) => (m.mission_type ?? "besoin") === missionTypeFilter);
   if (missionCategoryFilter !== "all") final = final.filter((m: any) => m.category === missionCategoryFilter);
   if (verifiedOnly) final = final.filter((m: any) => m.owner?.identity_verified);
   if (sort === "closest") final.sort((a: any, b: any) => (a.distance ?? 9999) - (b.distance ?? 9999));
   else if (sort === "recent") final.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
   return interleaveDemos(final, DEMO_MISSIONS, 3);
 }, [tab, missionSubTab, rawResults, housingTypes, withPhotosOnly, duration, emergencyOnly, verifiedOnly, animalTypes, isPublic, environments, sort, missionTypeFilter, missionCategoryFilter, nearestFiltered]);
 // Lot CLE11 : grade du propriétaire sur la carte d'une garde (une lecture pour la liste ; affiché, jamais classé).
 const ownerGrades = usePublicGrades(tab === "sits" ? results.map((r: any) => r?.user_id) : []);
 // Lot perf 19c : section affichée sous un rayon de moins de 3 gardes ouvertes.
 const nearestShown = useMemo(() => {
   if (nearestFiltered.length === 0) return [];
   const openInRadius = results.filter((r: any) => !r.is_demo && !isInactiveSit(r)).length;
   return openInRadius < NEAREST_OUTSIDE_THRESHOLD ? nearestFiltered.slice(0, NEAREST_OUTSIDE_SHOWN) : [];
   // eslint-disable-next-line react-hooks/exhaustive-deps
 }, [nearestFiltered, results]);
 // Lot RCH10 : tranches de distance disponibles (France entière, distances
 // connues) ; le filtre s'applique à la liste comme à la carte.
 const bandsAvailable = tab === "sits" && appliedZone === "france" && results.some((r: any) => !r.is_demo && typeof r.distance === "number");
 const bandLabels = [t("search_results.band_near"), t("search_results.band_mid"), t("search_results.band_far")];
 useEffect(() => { if (!bandsAvailable && distanceBand !== null) setDistanceBand(null); }, [bandsAvailable, distanceBand]);
 // Lot REC1 : la recherche montre toute la France, la plus proche d'abord ; « rien ici » se lit donc à la distance.
 const nothingNear = noSitNearby(results);
 const mapResults = useMemo(
   () => (bandsAvailable && distanceBand !== null ? results.filter((r: any) => distanceBandOf(r) === distanceBand) : results),
   [bandsAvailable, distanceBand, results],
 );
 const lastListKeyRef = useRef("");
 useEffect(() => {
   if (!onShownListChange) return;
   let state: ShownListState;
   if (!firstSearchSettled || loading) state = { status: "loading", items: [] };
   else if (searchError) state = { status: "error", items: [] };
   else {
     // Miroir exact de la grille rendue plus bas : disponibles plafonnées à
     // visibleCount, puis passées/attribuées ; démos exclues.
     const real = tab === "sits" ? mapResults.filter((r: any) => !r.is_demo) : [];
     const isInactive = (r: any) => r.isAssigned || r.isCompleted || r.isPast;
     const shown = [...real.filter((r: any) => !isInactive(r)).slice(0, visibleCount), ...real.filter(isInactive)];
     state = { status: "ready", items: shown.map((r: any) => ({ id: r.id, path: sitPath(r), title: r.title ?? null, place: itemListPlace(r), species: itemListSpecies(r) })) };
   }
   const key = state.status + JSON.stringify(state.items);
   if (key === lastListKeyRef.current) return;
   lastListKeyRef.current = key;
   onShownListChange(state);
 }, [firstSearchSettled, loading, searchError, tab, results, mapResults, visibleCount, onShownListChange]);

 // Lot perf 1 : jalon FIRST_CARD (première vraie carte affichée), mesuré chez
 // les visiteurs, navigation interne comprise (src/lib/perfMarks.ts).
 useEffect(() => {
   if (!firstSearchSettled || loading) return;
   // Lot perf 4 : la vraie liste est là, le premier affichage du HTML s'efface.
   endBootListings();
   // Réponse sans carte à mesurer : la vue ne compte pas comme un abandon.
   if (searchError) { skipMilestones("error"); return; }
   if (tab !== "sits") { skipMilestones("other_tab"); return; }
   const radiusCount = results.filter((r: any) => !r.is_demo).length;
   // Lot perf 19c : sous un rayon vide, les gardes les plus proches affichées
   // comptent comme cartes (card_source nearest).
   const realCount = radiusCount > 0 ? radiusCount : nearestShown.length;
   const at = typeof performance !== "undefined" ? performance.now() : 0;
   const extra = { with_point: !!(city || userCoords), sits_loaded: rawResults.length, searches: searchGenRef.current, card_source: radiusCount > 0 ? "radius" : "nearest", ...searchPhasesRef.current };
   // Lot perf 19 : fin de la première recherche de la vue (le premier jalon
   // compte seul), avec son issue.
   markMilestone("FIRST_RESULT", extra, at, { attr: { outcome: realCount > 0 ? "cards" : "empty" } });
   // Carte après un geste : seulement une fois la recherche du geste aboutie.
   const pending = pendingGestureRef.current;
   if (pending && settledGenRef.current >= pending.gen) {
     pendingGestureRef.current = null;
     if (realCount > 0) markMilestone("GESTURE_CARD", { gesture: pending.name, sits_loaded: rawResults.length }, at, { since: pending.at });
   }
   if (realCount === 0) { skipMilestones("empty"); return; }
   markMilestone("FIRST_CARD", extra, at);
 }, [tab, firstSearchSettled, loading, searchError, results, rawResults.length, city, userCoords, nearestShown]);

 const availableMembers = useMemo(() => {
   if (!(tab === "missions" && missionSubTab === "members")) return [];
   let items = rawAvailableMembers.slice();
   const catToSkill: Record<string, string> = { garden: "jardin", animals: "animaux", skills: "competences", house: "coups_de_main" };
   if (missionCategoryFilter !== "all") {
     const skillKey = catToSkill[missionCategoryFilter];
     items = items.filter((m: any) => m.skill_categories?.includes(skillKey));
   }
   if (sort === "closest") items.sort((a: any, b: any) => (a.distance ?? 9999) - (b.distance ?? 9999));
   else if (sort === "rating") items.sort((a: any, b: any) => parseFloat(b.avgRating || "0") - parseFloat(a.avgRating || "0"));
   const skillRank = (m: any) => {
     const hasSpecificSkills =
       tokenizeSkillPhrases(m.custom_skills || []).length > 0 ||
       tokenizeSkillPhrases(m.competences || []).length > 0 ||
       !!m.specialty_label;
     const hasAvatar = !!m.avatar_url;
     if (hasSpecificSkills && hasAvatar) return 0;
     if (hasSpecificSkills) return 1;
     if (hasAvatar) return 2;
     return 3;
   };
   items.sort((a: any, b: any) => skillRank(a) - skillRank(b));
   const showDemoMembers = missionCategoryFilter === "all" || missionCategoryFilter === "skills";
   if (showDemoMembers) items = interleaveDemos(items, DEMO_MEMBERS as any[], 3);
   return items;
 }, [tab, missionSubTab, rawAvailableMembers, missionCategoryFilter, sort]);


 // Lot perf 19b : pendant une recherche suivante, la liste déjà affichée reste
 // à l'écran (aria-busy, « Recherche en cours ») ; les squelettes ne servent
 // qu'avant la première réponse de la vue.
 const hasShownList = firstSearchSettled && !searchError && (
   tab === "missions" && missionSubTab === "members" ? availableMembers.length > 0 : results.length > 0
 );
 const [keptList, setKeptList] = useState(false);
 useEffect(() => {
   if (!loading) setKeptList(hasShownList);
 }, [loading, hasShownList]);
 const refreshing = loading && keptList;
 const listTopRef = useRef<HTMLDivElement | null>(null);
 const scrollOnResultRef = useRef(false);
 useEffect(() => {
   if (loading || !scrollOnResultRef.current) return;
   scrollOnResultRef.current = false;
   const el = listTopRef.current;
   if (el && typeof el.getBoundingClientRect === "function" && el.getBoundingClientRect().top < 0) {
     el.scrollIntoView?.({ block: "start" });
   }
 }, [loading]);

  // Lot perf 5 : les lectures des annonces partent à l'ouverture de la page,
  // sans attendre la session ni le profil du membre ; les recherches des
  // 20 premières secondes aux mêmes dates les reprennent (la recherche avec le
  // point du membre suit souvent de peu la première).
  const earlyBaseRef = useRef<{ key: string; at: number; p: Promise<SitBase> } | null>(null);
  // Lot perf 15 : phases de la première carte, envoyées avec FIRST_CARD.
  const searchPhasesRef = useRef<Record<string, number>>({});
  // Lot perf 19 : clé et paramètres de la dernière recherche lancée, motifs
  // des recherches de la vue, relances évitées, geste en attente de sa carte.
  const lastSearchKeyRef = useRef<string | null>(null);
  const lastSearchInputsRef = useRef<SearchInputs | null>(null);
  const triggersRef = useRef<string[]>([]);
  const sameKeyRef = useRef(0);
  const firstSearchAsVisitorRef = useRef(false);
  const settledGenRef = useRef(0);
  const pendingGestureRef = useRef<{ name: string; at: number; gen: number } | null>(null);
  const currentSearchInputs = (): SearchInputs => ({ tab, missionSubTab, city, radius, zoneMode, startDate, endDate, userCoords, userCity, userPostalCode });
  const recordSearchLaunch = (inputs: SearchInputs, motif: string) => {
   lastSearchKeyRef.current = searchKey(inputs);
   lastSearchInputsRef.current = inputs;
   triggersRef.current = [...triggersRef.current, `${triggersRef.current.length + 1}:${motif}`];
   // Lot perf 19b : la liste gardée remonte en haut seulement pour un autre lieu.
   scrollOnResultRef.current = /(^|\+)(city|radius|zone)(\+|$)/.test(motif);
   setViewExtra({ triggers: formatTriggers(triggersRef.current) });
  };
  const sitBaseKey = () => `${isPublic}|${startDate}|${endDate}`;
  const takeOrLoadSitBase = (): Promise<SitBase> => {
   const early = earlyBaseRef.current;
   if (early && early.key === sitBaseKey() && Date.now() - early.at < 20_000) return early.p;
   earlyBaseRef.current = null;
   return loadSitBase();
  };
  useEffect(() => {
   if (tab !== "sits" || initialLoadDone.current) return;
   searchPhasesRef.current.mount_ms = perfViewElapsed();
   const p = loadSitBase();
   void p.then(() => { searchPhasesRef.current.base_ms = perfViewElapsed(); });
   earlyBaseRef.current = { key: sitBaseKey(), at: Date.now(), p };
   // Une lecture en échec n'est jamais reprise : « Réessayer » relit.
   void p.then((b) => { if (b.error && earlyBaseRef.current?.p === p) earlyBaseRef.current = null; });
   // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
  if (initialLoadDone.current) return;
  // Anon visitors: fire search immediately (no profile coords to wait for), SEO + signup conversion (Nomador model)
  // Lot perf 15 : un membre attend la lecture de son profil, une seule recherche
  // part avec son point (les annonces, elles, sont déjà en lecture, lot perf 5).
  if (authLoading) return;
  if (!user || userCoords || profileSettled) {
  initialLoadDone.current = true;
  searchPhasesRef.current.search_start_ms = perfViewElapsed();
  // Lot perf 19 : première recherche de la vue ; partie sans membre connecté
  // (repli d'authentification), la suivante portera le motif « auth ».
  firstSearchAsVisitorRef.current = !user;
  recordSearchLaunch(currentSearchInputs(), "init");
  doSearch();
  }
   }, [userCoords, user, profileSettled, authLoading]);



 // Sync filters → URL params (shareable URLs for SEO + UX)
 useEffect(() => {
  if (!initialLoadDone.current) return;
  const next = new URLSearchParams(searchParams);
  const setOrDel = (key: string, value: string | null | undefined) => {
   if (value) next.set(key, value); else next.delete(key);
  };
  setOrDel("ville", city || null);
  setOrDel("rayon", radius[0] !== 15 ? String(radius[0]) : null);
  setOrDel("debut", startDate || null);
  setOrDel("fin", endDate || null);
   setOrDel("animaux", animalTypes.length ? animalTypes.join(",") : null);
   setOrDel("emergency", emergencyOnly ? "true" : null);
   setOrDel("tri", sort !== "closest" ? sort : null);
   const a = next.toString();
   const b = searchParams.toString();
   if (a !== b) setSearchParams(next, { replace: true });
   // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [city, radius, startDate, endDate, animalTypes, emergencyOnly, sort]);

 // ─── Mode test démos : snapshot à chaque changement de filtre clé ───
 const lastDemoFiltersRef = useRef<{ city: string; startDate: string; endDate: string; sort: string; tab: string } | null>(null);
 useEffect(() => {
 if (!testDemoMode) return;
 if (loading) return; // attendre fin de la recherche
 const inMembersTab = tab === "missions" && missionSubTab === "members";
 const list = inMembersTab ? availableMembers : results;
 const tabKey = inMembersTab ? "members" : tab;
 const prev = lastDemoFiltersRef.current;
 let trigger: DemoCheckRow["trigger"] | null = null;
 if (!prev) trigger = "tab";
 else if (prev.tab !== tabKey) trigger = "tab";
 else if (prev.city !== city) trigger = "city";
 else if (prev.startDate !== startDate) trigger = "startDate";
 else if (prev.endDate !== endDate) trigger = "endDate";
 else if (prev.sort !== sort) trigger = "sort";
 if (!trigger) return;
 lastDemoFiltersRef.current = { city, startDate, endDate, sort, tab: tabKey };

 const positions = list
.map((it: any, i: number) => (it?.is_demo ? i + 1 : -1))
.filter((i) => i !== -1);
 const real = list.length - positions.length;
 const interleaveOk = inMembersTab
 ? true
 : positions.length === 0
 ? real === 0
 : positions.every((pos) => {
 const idx = pos - 1;
 if (real >= 3) return (idx + 1) % 4 === 0 || idx >= real;
 return idx >= real;
 });

 setDemoCheckHistory((h) =>
 [
 {
 ts: Date.now(),
 trigger: trigger!,
 tab: tabKey,
 city,
 startDate,
 endDate,
 sort,
 real,
 demo: positions.length,
 positions,
 interleaveOk,
 },
...h,
 ].slice(0, 15),
 );
 }, [testDemoMode, loading, results, availableMembers, tab, missionSubTab, city, startDate, endDate, sort]);


 // Lot L1 : plus aucun élargissement automatique de zone. Un rayon vide
 // affiche le bandeau hors zone avec ses boutons d'élargissement explicites.

 // Lot RCH1 (14/11/2026) : même règle d'affichage pour le bandeau et pour sa
 // mesure. Avant, l'impression partait dès que la France comptait plus
 // d'annonces que le rayon, bandeau affiché ou non (806 impressions de
 // visiteurs sans ville en 30 jours, liste France à l'écran).
 const outOfZoneShown = nearestShown.length === 0 && !searchError && viewMode !== "map" && tab === "sits" && !loading && zoneMode !== "france" && appliedZone !== "france" && densityCounts.france > (zoneMode === "dept" ? densityCounts.dept : zoneMode === "region" ? densityCounts.region : densityCounts.radius);

 // Track out-of-zone banner impression (déduplique par tab+zoneMode dans la session)
 const outOfZoneTrackedRef = useRef<Set<string>>(new Set());
  useEffect(() => {
 if (!outOfZoneShown || deptCountsPending) return;
 const delta = densityCounts.france - densityCounts.radius;
 if (delta <= 0) return;
 const key = `${tab}|${zoneMode}|${delta}`;
 if (outOfZoneTrackedRef.current.has(key)) return;
 outOfZoneTrackedRef.current.add(key);
 trackEvent("search_outofzone_impression", {
 source: "search_outofzone",
 metadata: {
 tab,
 zone_mode: zoneMode,
 radius_km: radius[0],
 count_radius: densityCounts.radius,
 count_dept: densityCounts.dept,
 count_region: densityCounts.region,
 count_france: densityCounts.france,
 delta,
 has_local: densityCounts.radius > 0,
 city: city || null,
 },
 });
 }, [outOfZoneShown, loading, deptCountsPending, tab, zoneMode, userPostalCode, densityCounts, radius, city]);

 const { crossTabCount, launchModeCount, nearbyZones, nearbyRegions } = useEmptyStateBreakdown({
  loading,
  hasResults: results.length > 0,
  tab,
  cityPostalCode,
  userPostalCode,
 });


 // Lot A6 : visiteur avéré (session lue, aucun compte). Toute demande d'alerte
 // part vers l'inscription gardien avec retour à cette recherche.
 const location = useLocation();
 const isVisitor = !user && !authLoading;
 const visitorSearchPath = visitorSearchRedirect(location.pathname, location.search, zoneMode);

 // Lot RCH5 : distance déclarée par le gardien (30 = silence, doctrine affinité).
 const declaredRadiusKm = isRadiusDeclared(sitterProfile?.geographic_radius) ? Number(sitterProfile.geographic_radius) : null;
 const { alertCreated, isCreatingAlert, handleCreateAlert } = useSearchAlert({
  city,
  cityPostalCode,
   userPostalCode,
  radius,
  setRadius,
   zoneMode,
   resetKeys: [city, radius, zoneMode],
   visitorSignupUrl: isVisitor ? visitorSectorSignupUrl(visitorSearchPath) : null,
   homeCity: userCity || null,
   declaredRadiusKm: declaredRadiusKm,
 });

 // Lot A6 : retour d'inscription depuis « Recevoir les annonces de ce secteur ».
 // L'alerte du secteur est créée une seule fois, puis le marqueur quitte l'URL.
 const visitorAlertResumedRef = useRef(false);
 useEffect(() => {
  if (visitorAlertResumedRef.current) return;
  const alertParam = searchParams.get(VISITOR_ALERT_PARAM);
  if (alertParam !== "1" || !user) return;
  visitorAlertResumedRef.current = true;
  const next = new URLSearchParams(searchParams);
  next.delete(VISITOR_ALERT_PARAM);
  setSearchParams(next, { replace: true });
  if (shouldResumeVisitorAlert({ isMember: true, alertParam, zoneMode, city })) {
   void handleCreateAlert();
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
 }, [user, searchParams]);


 // Reference postal code for dept/region zone modes (selected city if available, else user CP)
 const getZoneRefPostalCode = (): string | null => cityPostalCode ?? userPostalCode;
 const normalizeRefDept = (d: string | null): string | null => (d ? (/^\d$/.test(d) ? `0${d}` : d.toUpperCase()) : null);

  /**
   * Lot L1 (décision du 10/10/2026) : zone calculée sur la localisation du
   * PROPRIÉTAIRE (profil public : ville, pays, département), repli sur
   * l'annonce seulement si elle manque (resolveSitPlace). France = FR strict.
   */
  /**
   * Département de référence de la recherche : code postal de la ville
   * choisie ; sinon, pour une ville saisie ou reçue par lien sans code postal,
   * département de sa position géocodée ; sinon code postal du profil.
   * Lot perf 2 : lancé dès que le point est connu, pendant les lectures.
   */
  const startRefDept = (searchCoords: { lat: number; lng: number } | null): Promise<string | null> => {
   const cityGiven = !!city && city !== userCity;
   if (cityPostalCode) return Promise.resolve(getDeptCode(cityPostalCode));
   if (cityGiven) {
     return searchCoords
       ? communeDeptFromCoords(searchCoords.lat, searchCoords.lng).then(normalizeRefDept, () => null)
       : Promise.resolve(null);
   }
   return Promise.resolve(getDeptCode(userPostalCode));
  };

  const filterSitsByLocation = async (
   items: any[],
   searchCoords: { lat: number; lng: number } | null,
   today: string,
   refDeptPromise: Promise<string | null>,
   gen: number,
   preLocated?: Map<string, { lat: number; lng: number }>,
  ) => {
   // Lot H3 : sans point de recherche, aucun appel réseau avant la liste ;
   // la carte situe les lieux restants à son ouverture (effet plus bas).
   // Lot H4 : les lieux tirés du profil du propriétaire sont situés sans appel.
   // Lot perf 9 : avec un point, la liste attend le géocodage LOCATE_BUDGET_MS
   // au plus ; un lieu plus lent arrive par une seconde passe (late).
   let coordsByKey: Map<string, { lat: number; lng: number }>;
   let late: Promise<Map<string, { lat: number; lng: number }>> | null = null;
   if (preLocated) {
     coordsByKey = preLocated;
   } else {
     const run = startLocateSitPlaces(items, !!searchCoords);
     await settleWithin(run.frenchDone, LOCATE_BUDGET_MS);
     coordsByKey = new Map(run.coordsByKey);
     // Seconde passe sans réseau : hasNewCoords l'écarte si rien n'est arrivé.
     late = run.done.then(() => new Map(run.coordsByKey));
   }
   const placeOf = (s: any) => resolveSitPlace(s);
   const coordsOf = (s: any) => {
     const k = sitCoordsKey(s);
     return k ? coordsByKey.get(k) ?? null : null;
   };

   const french = items.filter((s) => isFrancePlace(s));
  const frenchOpen = french.filter((s) => isOpenSit(s, today));
  // Lot perf 2 : en rayon, la liste ne dépend que du point ; le département de
  // référence ne sert qu'aux compteurs département et région, complétés à son
  // arrivée. Les autres zones l'attendent.
  const PENDING = Symbol("pending");
  const refDeptOrPending: string | null | typeof PENDING = zoneMode === "radius"
    ? await Promise.race([refDeptPromise, Promise.resolve(PENDING)])
    : await refDeptPromise;
  const refDept = refDeptOrPending === PENDING ? null : refDeptOrPending;
  // Recherche remplacée entre-temps : elle n'écrit plus rien.
  if (searchGenRef.current !== gen) return null;
  const refRegion = getRegionCode(refDept);
  const hasReference = !!(city || userCity);
  // Rayon : seulement les coordonnées vérifiées à distance <= rayon. Une annonce
  // sans commune situable n'est jamais comptée dans un rayon.
  const inRadius = (s: any) => {
    const co = coordsOf(s);
    if (!co || !searchCoords) return false;
    return isWithinRadius(haversineDistance(searchCoords.lat, searchCoords.lng, co.lat, co.lng), radius[0]);
  };
  const inDept = (s: any) => !!refDept && placeOf(s).dept === refDept;
  const inRegion = (s: any) => !!refRegion && getRegionCode(placeOf(s).dept) === refRegion;
  const radiusCount = searchCoords ? frenchOpen.filter(inRadius).length : 0;
  // Compteurs département et région, et annonces du département sans commune
  // situable (rayon seulement).
  const applyDeptCounts = (rd: string | null, applied: string) => {
    const rr = getRegionCode(rd);
    setDensityCounts({
      radius: radiusCount,
      dept: rd ? frenchOpen.filter((s) => placeOf(s).dept === rd).length : 0,
      region: rr ? frenchOpen.filter((s) => getRegionCode(placeOf(s).dept) === rr).length : 0,
      france: frenchOpen.length,
    });
    setUnlocatedCount(applied === "radius" && rd ? frenchOpen.filter((s) => !coordsOf(s) && placeOf(s).dept === rd).length : 0);
  };

  let filtered = french;
  let applied: "radius" | "dept" | "region" | "france" = "france";
  if (zoneMode === "radius") {
    if (searchCoords) { filtered = french.filter(inRadius); applied = "radius"; }
    else if (hasReference) {
      // Ville demandée mais non située : aucun résultat local confirmable,
      // jamais de repli silencieux vers le département ou la France.
      filtered = []; applied = "radius";
    }
    // Aucune ville ni profil situé : pas de référence, France entière affichée
    // avec l'invitation visible à renseigner une ville.
  } else if (zoneMode === "dept") {
    if (refDept) { filtered = french.filter(inDept); applied = "dept"; }
    else if (hasReference) { filtered = []; applied = "dept"; }
  } else if (zoneMode === "region") {
    if (refRegion) { filtered = french.filter(inRegion); applied = "region"; }
    else if (hasReference) { filtered = []; applied = "region"; }
  }
  setZoneRefMissing(hasReference && (zoneMode === "radius" ? !searchCoords : zoneMode === "dept" ? !refDept : zoneMode === "region" ? !refRegion : false));
  // Annonces ouvertes du département de référence sans coordonnées vérifiées :
  // jamais dans le rayon, signalées pour un élargissement explicite.
  applyDeptCounts(refDept, applied);
  if (refDeptOrPending === PENDING) {
    setDeptCountsPending(true);
    void refDeptPromise.then((rd) => {
      if (searchGenRef.current !== gen) return;
      applyDeptCounts(rd, applied);
      setDeptCountsPending(false);
      nearestRefDeptRef.current = { gen, dept: rd };
      setNearestPool((prev) => retierNearest(prev, rd));
    });
  } else {
    setDeptCountsPending(false);
  }
  setAppliedZone(applied);
  const decorate = (s: any) => {
    const pl = placeOf(s);
    return { ...s, locationCity: pl.city, locationCountry: pl.country, locationDept: pl.dept, locationSource: pl.source };
  };
  // Lot perf 19c : gardes ouvertes les plus proches hors du rayon, calculées
  // sur les annonces et coordonnées déjà en mémoire (aucune lecture). Réserve
  // de 30 avant les filtres du membre, 6 affichées au plus.
  const nearest = applied === "radius" && searchCoords
    ? pickNearestOutside(frenchOpen, coordsOf, (s: any) => placeOf(s).dept, searchCoords, radius[0], refDept, 30)
        .map((n) => ({ ...decorate(n.sit), nearestTier: n.tier as NearestTier }))
    : [];
  return { items: filtered.map(decorate), coordsOf, coordsByKey, late, nearest };
 };

   /**
    * Lot perf 2 : toutes les lectures d'annonces en deux salves, sans attendre
    * le point de recherche. Salve 1 : annonces ouvertes et fermées. Salve 2,
    * en parallèle : propriétaires, galeries, animaux, avis, écussons, profils
    * propriétaires (identifiants tirés de la salve 1). Jamais de rejet : une
    * erreur revient avec le message affiché.
    */
   type SitBase = { error: string | null; items: any[]; truncated: boolean; petsRows: any[]; reviewsRows: any[]; badgesRows: any[]; ownerProfRows: any[] };
   const loadSitBase = async (): Promise<SitBase> => {
   const empty: SitBase = { error: null, items: [], truncated: false, petsRows: [], reviewsRows: [], badgesRows: [], ownerProfRows: [] };
   try {
   // On inclut les statuts passés (expired / completed / cancelled / archived)
   // ainsi que les annonces dépubliées (draft + unpublished_at) pour la
   // transparence côté membre connecté : elles s'affichent grisées avec un
   // libellé explicite et ne sont pas actionnables.
    // On rapatrie aussi les annonces internationales, mais filterByLocation les
    // écarte des zones françaises (rayon / dept / région). Elles s'affichent en
    // mode « Toute la France » et sur la page dédiée /annonces/international.
     const SIT_COLUMNS = "id, user_id, property_id, title, slug, status, city, country, departement_code, start_date, end_date, created_at, published_at, unpublished_at, environments, is_urgent, cover_photo_url, accepting_applications, max_applications, property:properties!sits_property_id_fkey(type, environment, photos, cover_photo_url)";

    // Lot L1 : plus de plafond de 500. Lecture paginée stable (created_at puis id),
    // pages de 1 000 jusqu'à la dernière page incomplète. Les compteurs sont
    // calculés sur ce jeu complet, avec les mêmes règles que la liste.
    // Lot RGPD2 (08/12/2026) : un visiteur lit la vue publique (période à la
    // place des dates exactes, mêmes noms de colonnes) ; un membre connecté
    // garde la table et les dates exactes.
    const visitorRead = !user;
    const openPage = (from: number, to: number) => {
      if (visitorRead) {
        let v = (supabase.from(PUBLIC_OPEN_SITS as any) as any)
          .select(VISITOR_OPEN_SIT_COLUMNS)
          .eq("status", "published");
        if (startDate) v = v.gte("period_end", startDate);
        if (endDate) v = v.lte("period_start", endDate);
        return v.order("created_at", { ascending: false }).order("id", { ascending: true }).range(from, to) as any;
      }
      let q = supabase
        .from("sits")
        // Projection explicite, pas d'étoile (modération et champs longs exclus).
        .select(SIT_COLUMNS)
        .or(isPublic
          ? "status.eq.published"
          : "status.eq.published,and(status.eq.draft,unpublished_at.not.is.null)");
      if (startDate) q = q.gte("end_date", startDate);
      if (endDate) q = q.lte("start_date", endDate);
      return q.order("created_at", { ascending: false }).order("id", { ascending: true }).range(from, to) as any;
    };
    // Lignes fermées : vue réduite public_closed_sits (sans date ni coordonnée),
    // jamais filtrées par dates.
    const closedPage = (from: number, to: number) =>
      supabase
        .from("public_closed_sits")
        .select("id, user_id, title, slug, status, city, country, departement_code, cover_photo_url")
        .order("id", { ascending: true })
        .range(from, to) as any;

    // Lot perf 3 : visiteur sans dates, les lectures lancées par le HTML
    // pendant le téléchargement du code sont reprises telles quelles.
    const pre = await takeListingsPrefetch(isPublic && !user && !startDate && !endDate);
    const asPage = (rows: any[]) => ({ rows, error: null, truncated: false });
    const asChunk = (data: any[]) => ({ data, error: null, truncated: false });
    const [openRes, closedRes] = pre
      ? [asPage(pre.open), asPage(pre.closed)]
      : await Promise.all([fetchAllPages<any>(openPage), fetchAllPages<any>(closedPage)]);
    if (openRes.error) {
      console.error("[SearchSitter] Erreur chargement annonces:", openRes.error);
      return { ...empty, error: "Impossible de charger les annonces." };
    }
    if (closedRes.error) {
      console.error("[SearchSitter] Erreur chargement annonces fermées:", closedRes.error);
    }
    // Un membre ne voit pas ses propres annonces dans la liste des gardes.
    let items = [...openRes.rows, ...closedRes.rows].filter((s: any) => !user?.id || s.user_id !== user.id);
    const truncated = openRes.truncated || closedRes.truncated;

   // Lectures .in() découpées et paginées (fetchInChunks) : aucune borne
   // PostgREST de 1 000 lignes ni URL trop longue au-delà de 150 identifiants.
   const ownerIds = Array.from(new Set(items.map((s: any) => s.user_id).filter(Boolean)));
   const propertyIds = Array.from(new Set(items.map((s: any) => s.property_id).filter(Boolean)));
   const [ownersRes, galleryRes, petsRes, reviewsRes, badgesRes, ownerProfRes] = pre
     ? [asChunk(pre.owners), asChunk(pre.gallery), asChunk(pre.pets), asChunk(pre.reviews), asChunk(pre.badges), asChunk(pre.ownerProfs)]
     : await Promise.all([
     fetchInChunks<any>(ownerIds, (chunk, from, to) => supabase
       .from("public_profiles")
       .select("id, first_name, avatar_url, city, postal_code, departement_code, country, identity_verified, is_founder, latitude_approx, longitude_approx")
       .in("id", chunk).order("id", { ascending: true }).range(from, to) as any),
     fetchInChunks<any>(ownerIds, (chunk, from, to) => supabase
       .from("owner_gallery")
       .select("id, user_id, photo_url, position, category")
       .in("user_id", chunk).order("id", { ascending: true }).range(from, to) as any),
     fetchInChunks<any>(propertyIds, (chunk, from, to) =>
       (supabase.from("public_pets" as any) as any).select("id, species, name, special_needs, property_id").in("property_id", chunk).order("id", { ascending: true }).range(from, to) as any),
     fetchInChunks<any>(ownerIds, (chunk, from, to) =>
       supabase.from("reviews").select("id, overall_rating, reviewee_id").in("reviewee_id", chunk).eq("published", true).order("id", { ascending: true }).range(from, to) as any),
     fetchInChunks<any>(ownerIds, (chunk, from, to) =>
       supabase.from("public_badge_attributions").select("id, badge_id, user_id").in("user_id", chunk).order("id", { ascending: true }).range(from, to) as any),
     fetchInChunks<any>(ownerIds, (chunk, from, to) =>
       supabase.from("public_owner_profiles").select("user_id, environments, preferred_sitter_types, home_ambiance, languages, interests, life_pace, presence_expected").in("user_id", chunk).order("user_id", { ascending: true }).range(from, to) as any),
   ]);
   // Lot BAS2 (16/11/2026) : seule la lecture des annonces peut afficher une
   // erreur. Fiches des propriétaires, photos du logement, animaux, avis,
   // écussons et profils propriétaires sont des compléments : une source en
   // erreur reste vide, la liste s'affiche, et l'erreur part une fois par
   // chargement dans le journal, sans message à l'écran.
   const { rows: comp, failed: compFailed } = settleComplements({
     public_profiles: ownersRes,
     owner_gallery: galleryRes,
     public_pets: petsRes,
     reviews: reviewsRes,
     public_badge_attributions: badgesRes,
     public_owner_profiles: ownerProfRes,
   });
   reportComplementFailures("SearchSitter", compFailed);
   const galleryRows = [...comp.owner_gallery].sort((a: any, b: any) => (a.position ?? 0) - (b.position ?? 0));
   const ownerMap = new Map(comp.public_profiles.map((o: any) => [o.id, o]));
   // Repli d'affichage : on retient la photo de LIEU la mieux placée
   // (logement, jardin, puis quartier), jamais une photo d'animal en priorité.
   const galleryByOwner = new Map<string, any[]>();
   galleryRows.forEach((g: any) => {
     if (!g?.user_id || !g?.photo_url) return;
     const arr = galleryByOwner.get(g.user_id) || [];
     arr.push(g);
     galleryByOwner.set(g.user_id, arr);
   });
   const galleryFirstMap = new Map<string, string>();
   galleryByOwner.forEach((rows, ownerId) => {
     const best = pickPlaceCover(rows);
     if (best) galleryFirstMap.set(ownerId, best);
   });
   if (ownerIds.length > 0) {
     items = items.map((s: any) => ({
       ...s,
       owner: ownerMap.get(s.user_id) || null,
       ownerGalleryFirstPhoto: galleryFirstMap.get(s.user_id) || null,
     }));
   }
   return { error: null, items, truncated, petsRows: comp.public_pets, reviewsRows: comp.reviews, badgesRows: comp.public_badge_attributions, ownerProfRows: comp.public_owner_profiles };
   } catch (e) {
     console.error("[SearchSitter] Erreur chargement annonces:", e);
     return { ...empty, error: "Impossible de charger les annonces." };
   }
   };

   const searchSits = async (
    searchCoords: { lat: number; lng: number } | null,
    basePromise: Promise<SitBase>,
    refDeptPromise: Promise<string | null>,
    gen: number,
    preLocated?: Map<string, { lat: number; lng: number }>,
   ) => {
   const base = await basePromise;
   if (searchGenRef.current !== gen) return;
   if (base.error) {
     setSearchError(base.error);
     return;
   }
   setResultsTruncated(base.truncated);
   let items = base.items;
   // Mark assigned/past sits (will be rendered greyed-out, non-clickable).
   // Lot L1 : date du jour à Paris, date de fin incluse.
   const todayIso = parisTodayIso();
   items = items.map((s: any) => {
     const isCompleted = s.status === "completed";
     const isCancelled = s.status === "cancelled";
     const isArchived = s.status === "archived";
     const isUnpublished = s.status === "draft" && !!s.unpublished_at;
     const isExpired = s.status === "published" && isEndedSit(s, todayIso);
     return {
       ...s,
       isAssigned: s.status === "confirmed" || s.status === "in_progress",
       isCompleted,
       isArchived,
       isUnpublished,
       isExpired,
       // Même règle que les compteurs (isOpenSit) : tout ce qui n'est pas ouvert
       // est grisé, sauf pourvue (confirmée/en cours) ; terminée garde isCompleted.
       isPast: !isCompleted && isPastSit(s, todayIso),
     };
   });
  const located = await filterSitsByLocation(items, searchCoords, todayIso, refDeptPromise, gen, preLocated);
  if (!located) return;
  const { items: locFiltered, coordsOf } = located;
  // Lot perf 9 : seconde passe, sans réseau, quand un lieu plus lent que
  // LOCATE_BUDGET_MS a été situé après l'affichage. Une recherche remplacée
  // entre-temps ne l'écrit pas.
  if (located.late) {
    const shown = located.coordsByKey;
    void located.late.then((full) => {
      if (searchGenRef.current !== gen || !hasNewCoords(full, shown)) return;
      void searchSits(searchCoords, basePromise, refDeptPromise, gen, full);
    });
  }

  items = locFiltered;

  const petsByProperty = new Map<string, any[]>();
  base.petsRows.forEach((p: any) => {
    if (!p?.property_id) return;
    const arr = petsByProperty.get(p.property_id) || [];
    arr.push(p);
    petsByProperty.set(p.property_id, arr);
  });
  const reviewAggByUser = new Map<string, { sum: number; count: number }>();
  base.reviewsRows.forEach((r: any) => {
    if (!r?.reviewee_id) return;
    const cur = reviewAggByUser.get(r.reviewee_id) || { sum: 0, count: 0 };
    cur.sum += r.overall_rating || 0;
    cur.count += 1;
    reviewAggByUser.set(r.reviewee_id, cur);
  });
  const badgesByUser = new Map<string, any[]>();
  base.badgesRows.forEach((b: any) => {
    if (!b?.user_id) return;
    const arr = badgesByUser.get(b.user_id) || [];
    arr.push(b);
    badgesByUser.set(b.user_id, arr);
  });
  const ownerProfByUser = new Map<string, any>();
  base.ownerProfRows.forEach((o: any) => {
    if (o?.user_id) ownerProfByUser.set(o.user_id, o);
  });

  const coordsMap = new Map<string, { lat: number; lng: number }>();
  const enrichSit = (sit: any) => {
    const pets = petsByProperty.get(sit.property_id) || [];
    const agg = reviewAggByUser.get(sit.user_id);
    const avgRating = agg && agg.count > 0 ? (agg.sum / agg.count).toFixed(1) : null;
    const ownerBadges = badgesByUser.get(sit.user_id) || [];
    const ownerProf = ownerProfByUser.get(sit.user_id) || null;
    const badgeCounts = new Map<string, number>();
    ownerBadges.forEach((b: any) => badgeCounts.set(b.badge_id, (badgeCounts.get(b.badge_id) || 0) + 1));
    const topBadges = Array.from(badgeCounts.entries()).map(([badge_id, count]) => ({ badge_key: badge_id, count })).sort((a, b) => b.count - a.count).slice(0, 2);
    // Distance au lieu de garde géocodé (commune de l'annonce), jamais inventée.
    const placeCoords = coordsOf(sit);
    const dist = searchCoords && placeCoords ? haversineDistance(searchCoords.lat, searchCoords.lng, placeCoords.lat, placeCoords.lng) : null;
    // Lot RCH4 : « Nouvelle » et « Publiée il y a » seulement si published_at est renseigné.
    const isNew = !!sit.published_at && differenceInHours(new Date(), new Date(sit.published_at)) < 48;
    const days = sit.start_date && sit.end_date ? (daysBetween(sit.start_date, sit.end_date) ?? 0) : 0;
    const sitEnvs: string[] = (sit as any).environments || [];
    const ownerEnvs: string[] = (ownerProf as any)?.environments || [];
    // Lot RCH16 : annonce, sinon profil propriétaire, sinon logement, en clés uniques.
    const resolvedEnvs = sitEnvKeys(sitEnvs, ownerEnvs, (sit as any).property?.environment ?? null);

    return { ...sit, pets, avgRating, reviewCount: agg?.count || 0, topBadges, distance: dist, isNew, durationDays: days, environments: resolvedEnvs, ownerEnvironments: ownerEnvs, ownerMatch: ownerProf };
  };
  const enriched = items.map((sit: any) => {
    // Carte : centre approximatif de la commune de l'annonce, aucune adresse.
    const placeCoords = coordsOf(sit);
    if (placeCoords) coordsMap.set(sit.id, placeCoords);
    return enrichSit(sit);
  });
  const nearestEnriched = located.nearest.map((sit: any) => enrichSit(sit));

  // Lot perf 2 : une recherche remplacée entre-temps n'écrase pas la suivante.
  if (searchGenRef.current !== gen) return;
  setResultCoords(coordsMap);
  // Lot H3 : carte à situer à son ouverture quand la recherche n'avait pas de point.
  deferredMapItemsRef.current = !searchCoords && enriched.some((sit: any) => !coordsMap.has(sit.id) && sitCoordsKey(sit)) ? enriched : null;
  setRawResults(enriched);
  const knownRef = nearestRefDeptRef.current;
  setNearestPool(knownRef && knownRef.gen === gen ? retierNearest(nearestEnriched, knownRef.dept) : nearestEnriched);
  setRawAvailableMembers([]);
  // Seconde passe (lot perf 9) : le « Voir plus » déjà ouvert reste ouvert.
  if (!preLocated) setVisibleCount(12);
 };


   const searchMissions = async (searchCoords: { lat: number; lng: number } | null) => {
   const query = (supabase as any)
     .from("public_small_missions")
     .select("*")
     .order("created_at", { ascending: false });
   const countQuery = (supabase as any)
     .from("public_small_missions")
     .select("*", { count: "exact", head: true });

   const [{ data, error: missionsError }, { count: missionsFranceCount, error: missionsCountError }] = await Promise.all([
     query,
     countQuery,
   ]);
   if (missionsError) {
     console.error("[SearchSitter] Erreur chargement missions:", missionsError);
     setSearchError("Impossible de charger les coups de main.");
     return;
   }
   if (missionsCountError) {
     console.error("[SearchSitter] Erreur comptage missions:", missionsCountError);
   }
   let items = data || [];
  // Les « offres » sont des disponibilités de membres : elles doivent vivre dans
  // l'onglet Membres disponibles, pas dans le flux des demandes publiées.
  items = items.filter((m: any) => (m.mission_type ?? "besoin") !== "offre");
  // Hydrate owner via public_profiles (anon n'a pas accès à la table profiles
  // utilisée par le FK embed PostgREST).
  const ownerIds = Array.from(new Set<string>(items.map((m: any) => m.user_id).filter(Boolean)));
  if (ownerIds.length > 0) {
    const { data: owners, error: ownersError } = await supabase
      .from("public_profiles")
      .select("id, first_name, avatar_url, city, postal_code, identity_verified, is_founder")
      .in("id", ownerIds);
    // Lot BAS2 : la fiche des personnes qui publient est un complément, une
    // lecture en échec laisse la liste s'afficher sans prénom ni photo.
    const { rows: missionComp, failed: missionCompFailed } = settleComplements({
      public_profiles: { data: owners, error: ownersError },
    });
    reportComplementFailures("SearchSitter missions", missionCompFailed);
    const ownerMap = new Map<string, any>(missionComp.public_profiles.map((o: any) => [o.id, o]));
    items = items.map((m: any) => ({ ...m, owner: ownerMap.get(m.user_id) || null }));
  }
  // Note: missionTypeFilter / missionCategoryFilter / verifiedOnly / sort / demos
  // sont appliqués côté client dans le useMemo `results` (aucun refetch).

  const getMissionCity = (m: any) => m.city || m.owner?.city;
  const getMissionPostalCode = (m: any) => m.postal_code || m.owner?.postal_code;
  const cityCoords = new Map<string, { lat: number; lng: number }>();
  const uniqueCities = [...new Set(items.filter((m: any) => !(m.latitude && m.longitude)).map(getMissionCity).filter(Boolean))] as string[];
  await Promise.all(uniqueCities.map(async (c) => {
    const coords = await geocodeCity(c);
    if (coords) cityCoords.set(c, { lat: coords.lat, lng: coords.lng });
  }));
  const getMissionCoords = (m: any): { lat: number; lng: number } | null => {
    if (m.latitude && m.longitude) return { lat: m.latitude, lng: m.longitude };
    const cityName = getMissionCity(m);
    return cityName ? cityCoords.get(cityName) || null : null;
  };
  const refDept = getDeptCode(getZoneRefPostalCode());
  const refRegion = getRegionCode(refDept);
  const radiusCount = searchCoords ? items.filter((m: any) => {
    const coords = getMissionCoords(m);
    return coords ? haversineDistance(searchCoords.lat, searchCoords.lng, coords.lat, coords.lng) <= radius[0] : false;
  }).length : items.length;
  const deptCount = refDept ? items.filter((m: any) => getDeptCode(getMissionPostalCode(m)) === refDept).length : 0;
  const regionCount = refRegion ? items.filter((m: any) => getRegionCode(getDeptCode(getMissionPostalCode(m))) === refRegion).length : 0;
   setDensityCounts({ radius: radiusCount, dept: deptCount, region: regionCount, france: missionsFranceCount ?? items.length });

  if (zoneMode === "radius" && searchCoords) {
    items = items.filter((m: any) => {
      const coords = getMissionCoords(m);
      return coords ? haversineDistance(searchCoords.lat, searchCoords.lng, coords.lat, coords.lng) <= radius[0] : false;
    });
  } else if (zoneMode === "dept" && refDept) {
    items = items.filter((m: any) => getDeptCode(getMissionPostalCode(m)) === refDept);
  } else if (zoneMode === "region" && refRegion) {
    items = items.filter((m: any) => getRegionCode(getDeptCode(getMissionPostalCode(m))) === refRegion);
  }

  items = items.map((m: any) => {
    const coords = searchCoords ? getMissionCoords(m) : null;
    const dist = searchCoords && coords ? haversineDistance(searchCoords.lat, searchCoords.lng, coords.lat, coords.lng) : null;
    return { ...m, distance: dist, isNew: differenceInHours(new Date(), new Date(m.created_at)) < 48 } as any;
  });
  setRawResults(items);
  setRawAvailableMembers([]);
  setVisibleCount(12);
  };

 const searchAvailableMembers = async (searchCoords: { lat: number; lng: number } | null) => {
 // 1) Profils opt-in « available_for_help »
 const { data: optInData, error: optInError } = await readPagesOneByOne((from, to) => supabase
.from("public_profiles")
.select("id, first_name, avatar_url, city, postal_code, bio, skill_categories, custom_skills, available_for_help, is_founder")
.eq("available_for_help", true)
.not("skill_categories", "eq", "{}")
.order("id", { ascending: true })
.range(from, to));
 if (optInError) {
   console.error("[SearchSitter] Erreur chargement membres opt-in:", optInError);
   setSearchError("Impossible de charger les membres disponibles.");
   return;
 }

 // 2) Auteurs ayant publié une « offre » de coup de main encore ouverte
 //    -> considérés disponibles de fait, même sans opt-in available_for_help
 const { data: offreMissions, error: offreError } = await (supabase as any)
   .from("public_small_missions")
    .select("id, user_id, title, category, city, postal_code, created_at")
   .eq("mission_type", "offre");
 if (offreError) {
   console.error("[SearchSitter] Erreur chargement offres:", offreError);
   setSearchError("Impossible de charger les offres de coup de main.");
   return;
 }
 const offreAuthorIds = Array.from(new Set<string>((offreMissions || []).map((m: any) => m.user_id))).filter(Boolean);
 const offreCatsByUser = new Map<string, Set<string>>();
  const offresByUser = new Map<string, any[]>();
 (offreMissions || []).forEach((m: any) => {
   if (!m.user_id) return;
   const set = offreCatsByUser.get(m.user_id) || new Set<string>();
   if (m.category) set.add(m.category);
   offreCatsByUser.set(m.user_id, set);
    const rows = offresByUser.get(m.user_id) || [];
    rows.push(m);
    rows.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    offresByUser.set(m.user_id, rows);
 });
 let offreProfiles: any[] = [];
 if (offreAuthorIds.length > 0) {
    const { data, error: offreProfilesError } = await supabase
      .from("public_profiles")
       .select("id, first_name, avatar_url, city, postal_code, bio, skill_categories, custom_skills, available_for_help, is_founder")
      .in("id", offreAuthorIds);
    if (offreProfilesError) {
      console.error("[SearchSitter] Erreur hydratation auteurs d'offres:", offreProfilesError);
      setSearchError("Impossible de charger les auteurs d'offres.");
      return;
    }
   const catToSkillKey: Record<string, string> = { garden: "jardin", animals: "animaux", skills: "competences", house: "coups_de_main" };
   offreProfiles = (data || []).map((p: any) => {
     const cats = offreCatsByUser.get(p.id);
      const publishedOffres = offresByUser.get(p.id) || [];
      const primaryOffre = publishedOffres[0] || null;
     const mergedCats = new Set<string>(p.skill_categories || []);
     cats?.forEach((c) => { const k = catToSkillKey[c]; if (k) mergedCats.add(k); });
      return {
        ...p,
        city: p.city || primaryOffre?.city,
        postal_code: p.postal_code || primaryOffre?.postal_code,
        skill_categories: Array.from(mergedCats),
        has_published_offre: true,
        primary_offre: primaryOffre,
        published_offres: publishedOffres,
      };
   });
 }

 // Fusion (dédoublonnée), en excluant l'utilisateur courant
 const mergedMap = new Map<string, any>();
 [...(optInData || []), ...offreProfiles].forEach((p: any) => {
   if (!p?.id || p.id === user?.id) return;
   const existing = mergedMap.get(p.id);
   mergedMap.set(p.id, existing ? { ...existing, ...p, has_published_offre: existing.has_published_offre || p.has_published_offre } : p);
 });
 let items = Array.from(mergedMap.values());
 const catToSkill: Record<string, string> = { garden: "jardin", animals: "animaux", skills: "competences", house: "coups_de_main" };
 if (missionCategoryFilter !== "all") {
 const skillKey = catToSkill[missionCategoryFilter];
 items = items.filter((m: any) => m.skill_categories?.includes(skillKey));
 }
  const getMemberCity = (m: any) => m.city || m.primary_offre?.city;
  const getMemberPostalCode = (m: any) => m.postal_code || m.primary_offre?.postal_code;
  const refDept = getDeptCode(getZoneRefPostalCode());
  const refRegion = getRegionCode(refDept);
  const cityCoords = new Map<string, { lat: number; lng: number }>();
  let radiusCount = items.length;

  if (zoneMode !== "france" && (zoneMode === "radius" || sort === "closest") && searchCoords) {
    const uniqueCities = [...new Set(items.map(getMemberCity).filter(Boolean))] as string[];
    await Promise.all(uniqueCities.map(async (c) => {
      const coords = await geocodeCity(c);
      if (coords) cityCoords.set(c, { lat: coords.lat, lng: coords.lng });
    }));
    radiusCount = items.filter((m: any) => {
      const cityName = getMemberCity(m);
      const coords = cityName ? cityCoords.get(cityName) : null;
      return coords ? haversineDistance(searchCoords.lat, searchCoords.lng, coords.lat, coords.lng) <= radius[0] : false;
    }).length;
  }

  const deptCount = refDept ? items.filter((m: any) => getDeptCode(getMemberPostalCode(m)) === refDept).length : 0;
  const regionCount = refRegion ? items.filter((m: any) => getRegionCode(getDeptCode(getMemberPostalCode(m))) === refRegion).length : 0;
  setDensityCounts({ radius: radiusCount, dept: deptCount, region: regionCount, france: items.length });

  if (zoneMode === "radius" && searchCoords) {
    items = items.filter((m: any) => {
      const cityName = getMemberCity(m);
      const coords = cityName ? cityCoords.get(cityName) : null;
      return coords ? haversineDistance(searchCoords.lat, searchCoords.lng, coords.lat, coords.lng) <= radius[0] : false;
    });
  } else if (zoneMode === "dept" && refDept) {
    items = items.filter((m: any) => getDeptCode(getMemberPostalCode(m)) === refDept);
  } else if (zoneMode === "region" && refRegion) {
    items = items.filter((m: any) => getRegionCode(getDeptCode(getMemberPostalCode(m))) === refRegion);
  }

  items = items.map((m: any) => {
    const cityName = getMemberCity(m);
    const coords = cityName ? cityCoords.get(cityName) : null;
    const dist = searchCoords && coords ? haversineDistance(searchCoords.lat, searchCoords.lng, coords.lat, coords.lng) : null;
    return { ...m, distance: dist };
  });
 const memberIds = items.map((m: any) => m.id);
 if (memberIds.length > 0) {
   const { data: sitterProfiles, error: sitterProfilesError } = await fetchInChunks<any>(memberIds, (chunk, from, to) => supabase
     .from("public_sitter_profiles")
     .select("user_id, competences")
     .in("user_id", chunk).order("user_id", { ascending: true }).range(from, to) as any);
   if (sitterProfilesError) {
     console.error("[SearchSitter] Erreur chargement profils gardiens (membres):", sitterProfilesError);
     setSearchError("Impossible de charger les compétences des membres.");
     return;
   }
   const competenceMap = new Map<string, string[]>();
   (sitterProfiles || []).forEach((sp: any) => {
     if (sp.competences?.length) competenceMap.set(sp.user_id, sp.competences);
   });
  const { data: reviews, error: reviewsError } = await supabase.from("reviews").select("reviewee_id, overall_rating").in("reviewee_id", memberIds).eq("published", true);
  if (reviewsError) {
    console.error("[SearchSitter] Erreur chargement avis (membres):", reviewsError);
    setSearchError("Impossible de charger les avis des membres.");
    return;
  }
  const reviewMap = new Map<string, { count: number; total: number }>();
  (reviews || []).forEach((r: any) => {
  const cur = reviewMap.get(r.reviewee_id) || { count: 0, total: 0 };
  reviewMap.set(r.reviewee_id, { count: cur.count + 1, total: cur.total + r.overall_rating });
  });
  const { data: apps, error: appsError } = await supabase.from("applications").select("sitter_id").in("sitter_id", memberIds).eq("status", "accepted");
  if (appsError) {
    console.error("[SearchSitter] Erreur chargement candidatures (membres):", appsError);
    setSearchError("Impossible de charger l'historique des membres.");
    return;
  }
 const sitsMap = new Map<string, number>();
 (apps || []).forEach((a: any) => { sitsMap.set(a.sitter_id, (sitsMap.get(a.sitter_id) || 0) + 1); });
 items = items.map((m: any) => {
 const rev = reviewMap.get(m.id);
  return {...m, competences: competenceMap.get(m.id) || [], avgRating: rev ? (rev.total / rev.count).toFixed(1) : null, reviewCount: rev?.count || 0, sitsCount: sitsMap.get(m.id) || 0 };
 });
 }
  // Note: tri (closest/rating), skillRank et démos sont désormais appliqués côté
  // client dans le useMemo `availableMembers` (aucun refetch au changement).
  setRawAvailableMembers(items);
  setRawResults([]);
 };

 const formatDate = (d: string | null) => d ? format(calendarDate(d), "d MMM", { locale: fr }) : "";


 const handleActivateAvailable = async () => {
 if (!user) return;
 const saved = await saveOrWarn(supabase.from("sitter_profiles").update({ is_available: true }).eq("user_id", user.id), "disponibilite");
 if (!saved) return;
 window.location.reload();
 };

 const handleCityConfirm = () => {
 cityTouchedRef.current = true;
 setCity(cityInput);
 setEditingCity(false);
 setCitySuggestions([]);
 };

 const toggleAnimalFilter = (animal: string) => {
 setAnimalTypes(prev => prev.includes(animal) ? prev.filter(a => a !== animal) : [...prev, animal]);
 };

 const toggleHousingType = (t: HousingFilter) => {
 setHousingTypes(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]);
 };

 const toggleEnv = (e: string) => {
 setEnvironments(prev => {
 const next = prev.includes(e) ? prev.filter(x => x !== e) : prev.length < 3 ? [...prev, e] : prev;
 if (next !== prev) {
 try { void trackEvent("search_environment_filter", { source: "search_list", metadata: { env: e, on: next.includes(e), selected: next } }); } catch { /* mesure facultative */ }
 }
 return next;
 });
 };

 const resetFilters = () => {
 noteGesture("reset_filters");
 setHousingTypes([]);
 setVerifiedOnly(false);
 setWithPhotosOnly(false);
 setEnvironments([]);
 setAnimalTypes([]);
 setStartDate("");
 setEndDate("");
  setDuration("all");
  setEmergencyOnly(false);
  setRadius([15]);
  setZoneMode("france");
  };

 const animalsLabel = animalTypes.length > 0 ? animalTypes.join(" · ") : "Animaux";
 const datesLabel = startDate && endDate
 ? `${format(calendarDate(startDate), "d MMM", { locale: fr })} → ${format(calendarDate(endDate), "d MMM", { locale: fr })}`
 : "Dates";

 // Compteur "annonces disponibles" : on EXCLUT les démos, les attribuées et les terminées
 // pour ne pas surévaluer l'offre réelle.
 const availableSitsCount = results.filter((r: any) => !r.isAssigned && !r.isCompleted && !r.isPast && !r.is_demo).length;
 const availableSitsCountForDrawer = tab === "sits" ? availableSitsCount : results.filter((r: any) => !r.is_demo).length;
 const demoCount = results.filter((r: any) => r.is_demo).length;
 const resultCount = tab === "missions" && missionSubTab === "members" ? availableMembers.length : availableSitsCount;
 // Lot RCH4 : France entière avec un point (ville cherchée ou profil situé) :
 // distance de la garde ouverte la plus proche, en tête de la ligne d'état.
 const nearestFranceKm = (() => {
   if (tab !== "sits" || appliedZone !== "france") return null;
   const ds = results.filter((r: any) => !r.is_demo && !isInactiveSit(r) && typeof r.distance === "number").map((r: any) => r.distance as number);
   return ds.length > 0 ? Math.max(1, Math.round(Math.min(...ds))) : null;
 })();
  // hasNoLocalRealMissions retiré : OutOfZoneBanner couvre déjà ce cas.
 const countLabel = searchError
 ? "Recherche indisponible"
 : tab === "missions" && missionSubTab === "members"
 ? t("search_results.count_members", { count: resultCount })
  : resultCount === 0 && demoCount > 0
  ? t("search_results.count_demo", { count: demoCount })
 // Lot RCH2 (14/11/2026) : sous un rayon vide, la ligne dit la distance de
 // la garde la plus proche affichée dessous, plus jamais « Aucune annonce
 // ouverte près de {ville} » au-dessus d'une garde à 17 km.
 : resultCount === 0 && tab === "sits" && appliedZone === "radius" && nearestShown.length > 0 && typeof nearestShown[0]?.distance === "number"
 ? t("search_results.count_calm_radius", { radius: radius[0], km: Math.max(1, Math.round(nearestShown[0].distance)) })
 : resultCount === 0
 ? (city ? t("search_results.count_none_city", { city }) : t("search_results.count_none"))
 : tab !== "sits"
 ? (city ? t("search_results.count_available_near", { count: resultCount }) : t("search_results.count_available_fr", { count: resultCount }))
 // Lot L1 : le libellé suit la zone réellement appliquée, jamais « près de
 // vous » en France entière ni quand la ville n'a pas pu être située.
 : appliedZone === "radius"
 ? t("search_results.count_available_near", { count: resultCount })
 : appliedZone === "dept"
 ? t("search_results.count_available_dept", { count: resultCount })
 : appliedZone === "region"
 ? t("search_results.count_available_region", { count: resultCount })
 : nearestFranceKm !== null
 ? t("search_results.count_france_nearest", { count: resultCount, km: nearestFranceKm })
 : t("search_results.count_available_fr", { count: resultCount });

 // ─── Pill style ───
 // Lot L2 : choix du pays de destination. France = moteur L1 de cette page ;
 // autre choix = recherche internationale, dates et animaux conservés,
 // ville, zone et rayon effacés (incompatibles).
 const onDestinationChange = (v: string) => {
   if (v === "FR") return;
   const carry = carryOverParams(new URLSearchParams({ debut: startDate, fin: endDate, animaux: animalTypes.join(",") }), "intl");
   if (v !== DEST_ABROAD) carry.set("pays", v === DEST_WORLD ? DEST_WORLD : v);
   const q = carry.toString();
   navigate(`/annonces/international${q ? `?${q}` : ""}`);
 };
 const destinationSelect = (cls: string) => tab === "sits" ? (
   <DestinationCountrySelect value="FR" onChange={onDestinationChange} counts={intlCounts} triggerClassName={cls} />
 ) : null;
 /* Lot LIS2 : allure « pinceau » au téléphone, le contenu d'abord : la ville, « Filtres » qui ouvre le reste, « Carte » dans la ligne du compte. */
 const lookBar = isMobile && tab === "sits" && isLookOn();
 const pillClass = "snap-start flex items-center gap-2 px-4 py-2 min-h-11 rounded-full border border-border bg-card cursor-pointer hover:border-primary transition-colors text-sm whitespace-nowrap shrink-0";

   // ─── Card renderer ───
  const renderCard = (item: any, listIndex?: number) => (
    <SearchListingCard
      key={item.id}
      item={item}
      listIndex={listIndex}
      tab={tab}
      // Lot RCH4 : « hors zone » n'a de sens que dans un rayon.
      radius={appliedZone === "radius" ? radius[0] : undefined}
      hasAccess={hasAccess}
      testDemoMode={testDemoMode}
      formatDate={formatDate}
      viewerSitterProfile={sitterProfile}
      ownerGradeLevel={tab === "sits" ? ownerGrades[item?.user_id]?.level ?? null : null}
    />
  );


 // Lot RCH10 : filtre de distance, au-dessus de la grille comme de la vue
 // « Liste et carte » (le filtre s'applique aux deux).
 const activeAllForBands = results.filter((r: any) => !r.is_demo && !r.isAssigned && !r.isCompleted && !r.isPast);
 const bandFilterBar = !bandsAvailable ? null : (
   <div className="mb-5 flex gap-2 overflow-x-auto no-scrollbar" role="group" aria-label={t("search_results.band_filter_label")} data-testid="distance-band-filter">
     {([null, 0, 1, 2] as const).map((b) => {
       const count = b === null ? activeAllForBands.length : activeAllForBands.filter((r: any) => distanceBandOf(r) === b).length;
       if (b !== null && count === 0) return null;
       const on = distanceBand === b;
       return (
         <button
           key={String(b)}
           type="button"
           aria-pressed={on}
           onClick={() => {
             setDistanceBand(b);
             setVisibleCount(12);
             try { void trackEvent("search_distance_band_changed", { source: "search_list", metadata: { band: b, count } }); } catch { /* mesure facultative */ }
           }}
           className={`inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 text-sm whitespace-nowrap transition-colors ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:border-primary"}`}
           data-testid={`distance-band-${b === null ? "all" : b}`}
         >
           {b === null ? t("search_results.band_all", { count }) : `${bandLabels[b]} (${count})`}
         </button>
       );
     })}
   </div>
 );

 // ─── Render ───
  // Visiteurs non connectés : annonces visibles (consultation libre pour conversion).
  // Sitters connectés sans abo : overlay premium maintenu.
  // Overlay neutralisé tant que PRICING_IS_ACTIVE = false (promesse d'accès complet).
  const isSitterLocked = PRICING_IS_ACTIVE && !!user && !hasAccess && tab === "sits";

 return (
 <>
 {/* Réserve basse : la barre de navigation est déjà compensée par le body,
     on ajoute ici la hauteur du bouton flottant « Carte » pour que la dernière
     carte et le bandeau de retour au rayon initial restent lisibles. */}
 <div className="animate-fade-in relative pb-24 sm:pb-0">
 {/* Premium overlay for non-subscribed sitters on sits tab */}
 {isSitterLocked && (
 <div className="absolute inset-0 z-30 bg-background/80 backdrop-blur-sm flex items-center justify-center">
 <div className="text-center space-y-4 max-w-sm mx-auto p-6">
 <Lock className="h-8 w-8 mx-auto text-muted-foreground" />
 <p className="font-heading font-semibold text-lg text-foreground">Espace gardien</p>
 <p className="text-sm text-muted-foreground">Activez votre espace gardien pour rechercher et postuler aux gardes.</p>
 <Link to="/mon-abonnement">
 <Button>Activer mon espace gardien →</Button>
 </Link>
 </div>
 </div>
 )}
 {/* ─── En-tête onglet ─── (masqué en mode public : /annonces est dédiée gardes)
     L'onglet « Coup de main » a été retiré : les missions et l'entraide
     vivent dans le hub dédié /petites-missions pour éviter la confusion
     entre recherche de gardes et entraide communautaire. */}
 {/* Migration douce : ancien state "missions" forcé sur "sits" via effet */}
 {!isPublic && (
   <div className="px-4 sm:px-6 pt-3 sm:pt-4 border-b border-border flex items-center justify-between gap-3">
     <h2 className="text-sm font-semibold text-foreground pb-2">Annonces de garde</h2>
     <Link
       to="/petites-missions"
       className="text-xs text-primary hover:underline pb-2 shrink-0"
     >
       Coup de main & entraide →
     </Link>
   </div>
 )}

 {/* Mission sub-tabs */}
 {!isPublic && tab === "missions" && (
 <div className="px-6 pt-3">
 <div className="flex gap-2">
 <button
 onClick={() => setMissionSubTab("published")}
 className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${missionSubTab === "published" ? "bg-foreground text-background" : "bg-card text-muted-foreground border border-border hover:bg-accent"}`}
 >
 Missions publiées
 </button>
 <button
 onClick={() => setMissionSubTab("members")}
 className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${missionSubTab === "members" ? "bg-foreground text-background" : "bg-card text-muted-foreground border border-border hover:bg-accent"}`}
 >
 Membres disponibles
 </button>
 </div>
 </div>
 )}

 {/* Catégories partagées (Gardes + Missions)
     Masquées en mode public sur l'onglet sits : ces catégories
     ("Maison / Jardins / Bricolage / Animaux") sont pensées pour les
     missions, pas pour les annonces de garde où elles induisent en erreur. */}
 {tab === "missions" && (
 <div className="px-6 pt-3">
 <div className="flex flex-wrap gap-2">
				{([
					{ key: "all" as const, label: "Tout", icon: null },
					{ key: "house" as const, label: "Maison", icon: Home },
					{ key: "garden" as const, label: "Jardins", icon: Sprout },
					{ key: "skills" as const, label: "Bricolage", icon: Wrench },
					{ key: "animals" as const, label: "Animaux", icon: PawPrint },
				]).map(({ key, label, icon: Icon }) => (
 <button
 key={key}
  onClick={() => setMissionCategoryFilter(key)}
 className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors ${
 missionCategoryFilter === key
 ? "bg-foreground text-background border-foreground"
 : "bg-card text-muted-foreground border-border"
 }`}
 >
 {Icon && <Icon className="h-3 w-3" />}
 {label}
 </button>
 ))}
 </div>
 </div>
 )}
  {/* Réassurance périmètre retirée : redondante avec le sélecteur Zone (radius / dept / France). */}

  {/* ─── Sticky search bar ─── */}
  <div className="search-sticky-offset sticky z-[1100] bg-background border-b-2 border-border shadow-sm">
   {/* Mobile compact bar (carte uniquement) : un résumé + bouton qui replie/déplie les filtres */}
   {isMobile && viewMode === "map" && !lookBar && (
    <button
     type="button"
     onClick={() => setMobileFiltersOpen(o => !o)}
     aria-expanded={mobileFiltersOpen}
     aria-controls="search-filter-pills"
     className="w-full flex items-center justify-between gap-2 px-4 py-2.5 text-left border-b border-border/60"
    >
     <span className="flex items-center gap-2 text-sm font-medium text-foreground min-w-0">
      <MapPin className="h-4 w-4 text-primary shrink-0" />
      <span className="truncate">{city || "Lieu"} · {datesLabel}</span>
      {hasActiveFilters && !mobileFiltersOpen && (
       <span className="ml-1 inline-flex items-center rounded-full bg-accent text-accent-foreground px-2 py-0.5 text-[11px] font-semibold shrink-0">
        {activeFiltersCount} filtre{activeFiltersCount > 1 ? "s" : ""} actif{activeFiltersCount > 1 ? "s" : ""}
       </span>
      )}
     </span>
     <span className="ml-2 inline-flex items-center gap-1.5 rounded-full bg-primary text-primary-foreground px-3 py-1.5 text-xs font-semibold shrink-0">
      <SlidersHorizontal className="h-3.5 w-3.5" />
      {mobileFiltersOpen ? "Fermer" : "Filtres"}
     </span>
    </button>
   )}
    {/* ─── Hero search bar (desktop) ─── Champ ville dominant.
        Une seule instance du sélecteur de lieu est montée : le rendu est
        conditionné en JavaScript (isMobile), jamais masqué en CSS, sinon le
        portail du popover produisait deux contenus ouverts simultanément. */}
    {!isMobile && (
    <div className="flex items-center gap-3 px-6 pt-4 pb-2">
      {destinationSelect("h-auto w-56 rounded-2xl border border-border bg-card px-5 py-4 text-left shadow-sm")}
      <div className="flex-1 min-w-0">
        <LocationPickerPopover
          open={editingCity}
          onOpenChange={setEditingCity}
          triggerClassName="w-full flex items-center gap-3 rounded-2xl border border-border bg-card hover:border-primary transition-colors px-5 py-4 text-left shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          city={city}
          cityInput={cityInput}
          onCityInputChange={handleCityInputChange}
          onCityConfirm={handleCityConfirm}
          citySuggestions={citySuggestions}
          deptSuggestions={deptSuggestions}
          regionSuggestions={regionSuggestions}
          primaryDeptCode={primaryDeptCode}
          onCitySelect={handleCitySelect}
          onDeptSelect={handleDeptSelect}
          onRegionSelect={handleRegionSelect}
          onGeolocate={handleGeolocation}
        />
      </div>
      {loading && (
        <div className="shrink-0 flex items-center gap-2 text-sm text-muted-foreground px-2">
          <Loader2 className="h-4 w-4 animate-spin" />
          Recherche…
        </div>
      )}
    </div>
    )}

    {lookBar && (
      <div className="flex items-center gap-2 px-4 pt-3 pb-2" data-testid="look-search-bar">
        <div className="min-w-0 flex-1">
          <LocationPickerPopover
    open={editingCity}
    onOpenChange={setEditingCity}
    triggerClassName="flex w-full min-h-12 items-center gap-2 rounded-xl border border-border bg-card px-4 text-left text-[16px] font-semibold"
    emptyLabel="Choisir ma ville"
    city={city}
    cityInput={cityInput}
    onCityInputChange={handleCityInputChange}
    onCityConfirm={handleCityConfirm}
    citySuggestions={citySuggestions}
    deptSuggestions={deptSuggestions}
    regionSuggestions={regionSuggestions}
    primaryDeptCode={primaryDeptCode}
    onCitySelect={handleCitySelect}
    onDeptSelect={handleDeptSelect}
    onRegionSelect={handleRegionSelect}
    onGeolocate={handleGeolocation}
          />
        </div>
        <button
          type="button"
          onClick={() => setMobileFiltersOpen(o => !o)}
          aria-expanded={mobileFiltersOpen}
          aria-controls="search-filter-pills"
          data-testid="look-filters-toggle"
          className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-xl border border-border bg-card px-4 text-[16px] font-semibold text-foreground"
        >
          <SlidersHorizontal className="h-4 w-4 text-primary" aria-hidden="true" />
          {mobileFiltersOpen ? "Fermer" : "Filtres"}
          {hasActiveFilters && !mobileFiltersOpen && (
            <span className="rounded-full bg-primary px-[7px] text-[12px] leading-[20px] text-primary-foreground">{activeFiltersCount}</span>
          )}
        </button>
      </div>
    )}
    {isMobile && tab === "sits" && (!lookBar || mobileFiltersOpen) && (
      <div className="px-6 pt-3">{destinationSelect("w-full h-11 rounded-full border border-border bg-card px-4 text-sm")}</div>
    )}
    <div
     id="search-filter-pills"
     className={`relative -mr-6 sm:mr-0 ${(isMobile && viewMode === "map" && !mobileFiltersOpen) || (lookBar && !mobileFiltersOpen) ? "hidden" : ""}`}
    >
    <div className="flex flex-row items-center gap-2 px-6 py-3 overflow-x-auto no-scrollbar scroll-fade-r sm:[mask-image:none] pr-10 sm:pr-6 snap-x snap-mandatory scroll-px-6 overscroll-x-contain">
  {/* Location pill (mobile uniquement, sur desktop le champ ville hero est au-dessus ; avec l'allure, la ville est dans la barre du haut) */}
  {isMobile && !lookBar && (
  <LocationPickerPopover
    open={editingCity}
    onOpenChange={setEditingCity}
    triggerClassName={pillClass}
    city={city}
    cityInput={cityInput}
    onCityInputChange={handleCityInputChange}
    onCityConfirm={handleCityConfirm}
    citySuggestions={citySuggestions}
    deptSuggestions={deptSuggestions}
    regionSuggestions={regionSuggestions}
    primaryDeptCode={primaryDeptCode}
    onCitySelect={handleCitySelect}
    onDeptSelect={handleDeptSelect}
    onRegionSelect={handleRegionSelect}
    onGeolocate={handleGeolocation}
  />
  )}



   {/* Zone pill (radius / dept / region / france) : accessible aussi aux visiteurs anonymes pour régler le rayon. */}
      <ZonePickerPopover
        pillClass={pillClass}
        zoneMode={zoneMode}
        setZoneMode={setZoneModeByUser}
        radius={radius}
        setRadius={setRadiusByUser}
        userPostalCode={getZoneRefPostalCode()}
        densityCounts={densityCounts}
        regionCode={getRegionCode(getDeptCode(getZoneRefPostalCode()))}
        regionName={(() => {
          const rc = getRegionCode(getDeptCode(getZoneRefPostalCode()));
          return rc ? REGION_NAMES[rc] ?? null : null;
        })()}
      />

   {/* Dates pill */}
   <DatesPickerPopover
     pillClass={pillClass}
     datesLabel={datesLabel}
     startDate={startDate}
     endDate={endDate}
     setStartDate={setStartDate}
     setEndDate={setEndDate}
   />
 
 {/* Animals picker : réexposé sur l'onglet Annonces pour permettre l'AJOUT
     du filtre animal (les chips actives en dessous n'offrent que le retrait). */}
 {tab === "sits" && (
   <AnimalsPickerPopover
     pillClass={pillClass}
     animalsLabel={animalsLabel}
     animalTypes={animalTypes}
     toggleAnimalFilter={toggleAnimalFilter}
   />
 )}

 {/* Toggle Urgence : n'expose que sur l'onglet Annonces (colonne sits.is_urgent). */}
 {tab === "sits" && (
   <button
     type="button"
     onClick={() => setEmergencyOnly(v => !v)}
     aria-pressed={emergencyOnly}
     className={`${pillClass} ${emergencyOnly ? "!bg-primary/10 !border-primary !text-primary" : ""}`}
     title="Afficher uniquement les gardes signalées comme urgentes"
   >
     <span>Urgent</span>
   </button>
 )}

    {/* Pill "Vérifié" retirée : accessible dans le sheet Filtres. La chip d'actif ci-dessous suffit. */}

   {/* Advanced filters pill, type de logement / environnement, désactivé hors connexion */}
   {/* Lot RCH10 : au téléphone, « Filtres » ouvre la rangée de pastilles
       (la fin de la rangée défile hors écran). */}
   <div
     className={`max-sm:order-first ${!user ? "opacity-60 pointer-events-none" : ""}`}
     aria-disabled={!user}
     title={!user ? "Connectez-vous pour affiner par type de logement et environnement" : undefined}
   >
      <AdvancedFiltersSheet
        open={filterSheetOpen}
        onOpenChange={setFilterSheetOpen}
        pillClass={pillClass}
        hasActiveFilters={hasActiveFilters}
        activeFiltersCount={activeFiltersCount}

        resetFilters={resetFilters}
        housingTypes={housingTypes}
        toggleHousingType={toggleHousingType}
        envOptions={envOptions}
        environments={environments}
        toggleEnv={toggleEnv}
        verifiedOnly={verifiedOnly}
        setVerifiedOnly={setVerifiedOnly}
        withPhotosOnly={withPhotosOnly}
        setWithPhotosOnly={setWithPhotosOnly}
         duration={duration as any}
         setDuration={setDuration as any}
         currentResultsCount={searchError ? undefined : availableSitsCountForDrawer}
        loading={loading}
        onApply={() => {
          doSearch();
          setFilterSheetOpen(false);
        }}
      />
    </div>
   {/* ─── Chips filtres actifs avec dismiss X ─── */}
   {animalTypes.map((animal) => (
     <span key={animal} className="snap-start inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full bg-primary/10 border border-primary text-primary text-xs font-semibold shrink-0 whitespace-nowrap">
       {animal}
       <button
         aria-label={`Retirer ${animal}`}
         onClick={() => toggleAnimalFilter(animal)}
         className="rounded-full hover:bg-primary/20 p-0.5"
       >
         <X className="h-3 w-3" />
       </button>
     </span>
   ))}
   {verifiedOnly && (
     <span className="snap-start inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full bg-primary/10 border border-primary text-primary text-xs font-semibold shrink-0 whitespace-nowrap">
       Vérifié
       <button aria-label="Retirer filtre Vérifié" onClick={() => setVerifiedOnly(false)} className="rounded-full hover:bg-primary/20 p-0.5">
         <X className="h-3 w-3" />
       </button>
     </span>
   )}
   <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-background to-transparent sm:hidden" />
   </div>
   </div>

 {/* ─── Sort bar + view toggle (sticky avec les pills pour cohérence visuelle) ─── */}
 <div className="flex justify-between items-center gap-2 px-4 sm:px-6 py-2 border-t border-border/60 bg-background flex-nowrap">
 <div className="flex items-center gap-2 min-w-0 flex-1">
 <span role="status" aria-live="polite" className="text-sm text-foreground/80 line-clamp-2 flex-1 min-w-0" title={countLabel}>{refreshing ? t("search_results.refreshing") : loading ? t("search_results.searching") : countLabel}</span>
 {/* Lot LIS2 : avec l'allure au téléphone, le tri rejoint les filtres repliés. */}
 {(!lookBar || mobileFiltersOpen) && (
 <Select value={sort} onValueChange={(v) => handleSortChange(v as SortOption)}>
 <SelectTrigger className="h-11 sm:h-8 w-auto gap-1.5 rounded-full border-border bg-card px-3 text-xs shrink-0">
 <span className="text-muted-foreground hidden sm:inline">{t("search_results.sort_label")}&nbsp;</span>
 <SelectValue />
 </SelectTrigger>
 <SelectContent align="start">
 <SelectItem value="closest">{t("search_results.sort_closest")}</SelectItem>
 <SelectItem value="recent">{t("search_results.sort_recent")}</SelectItem>
 <SelectItem value="rating">{t("search_results.sort_rating")}</SelectItem>
 </SelectContent>
 </Select>
 )}
 </div>
   {/* Lien "Français à l'étranger" retiré du toolbar, trop peu utilisé pour occuper cette place. Déplacé en fin de résultats. */}
  {/* Bouton « Créer une alerte » retiré du toolbar : l'empty state et OutOfZoneBanner exposent déjà ce CTA au bon moment. */}
  {lookBar && availableSitsCount > 0 && (
   <button
    type="button"
    onClick={() => setViewMode(viewMode === "list" ? "map" : "list")}
    data-testid="look-view-toggle"
    className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-[15px] font-semibold text-foreground"
    aria-label={viewMode === "list" ? "Voir la carte" : "Voir la liste"}
   >
    {viewMode === "list" ? <><MapIcon className="h-4 w-4 text-primary" aria-hidden="true" />Carte</> : <><LayoutGrid className="h-4 w-4 text-primary" aria-hidden="true" />Liste</>}
   </button>
  )}
  <div className="hidden sm:flex border border-border rounded-lg overflow-hidden shrink-0">
 <button
 onClick={() => setViewMode("list")}
 aria-pressed={viewMode === "list"}
 data-testid="view-toggle-grid"
 className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors ${viewMode === "list" ? "bg-primary text-primary-foreground" : "bg-card text-foreground hover:bg-accent"}`}
 >
 <LayoutGrid className="h-4 w-4" aria-hidden="true" />
 {t("search_results.view_grid_label")}
 </button>
 <button
 onClick={() => setViewMode("map")}
 aria-pressed={viewMode === "map"}
 data-testid="view-toggle-split"
 className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors ${viewMode === "map" ? "bg-primary text-primary-foreground" : "bg-card text-foreground hover:bg-accent"}`}
 >
 <MapIcon className="h-4 w-4" aria-hidden="true" />
 {t("search_results.view_split_label")}
 </button>
 </div>
 </div>
 </div>

 {/* Densité supprimée, déjà visible dans le sélecteur de Zone et le bandeau hors-zone */}

    {/* ─── Out-of-zone banner ─── PRIORITÉ 1 : quand il s'affiche, il masque
         SitterDiscoveryBanner et AffinityMissingCTA (une seule bannière au-dessus des résultats). */}
    {(() => {
      // En vue carte, ce bandeau pousse la carte hors du viewport : il reste
      // réservé à la vue liste.
      const showOutOfZone = outOfZoneShown;
      return showOutOfZone ? (
        <OutOfZoneBanner
          zoneMode={zoneMode}
          setZoneMode={(m: ZoneMode) => { noteGesture(`outofzone_${m}`); setZoneMode(m); }}
          densityCounts={densityCounts}
          radius={radius}
          city={city}
          alertCreated={alertCreated}
          isCreatingAlert={isCreatingAlert}
          handleCreateAlert={handleCreateAlert}
          navigate={navigate}
          trackEvent={trackEvent as (name: string, payload: any) => void}
        />
      ) : null;
    })()}

  {/* Bandeau troncature : le serveur a renvoyé le maximum (500), le tri distance/affinité peut être partiel. */}
  {resultsTruncated && !loading && !searchError && (
    <div className="mx-6 mt-4 bg-muted/60 border border-border rounded-lg p-3 text-sm text-muted-foreground">
      Beaucoup de résultats dans cette zone. Affinez votre recherche (ville, rayon) pour un classement par distance plus fiable.
    </div>
  )}

  {tab === "sits" && !loading && !searchError && geocodeFailedCity && (
    <div role="status" className="mx-6 mt-4 bg-muted/60 border border-border rounded-lg p-3 text-sm text-muted-foreground flex flex-col sm:flex-row sm:items-center gap-3">
      <p className="flex-1 min-w-0">
        Nous n'avons pas pu situer « {geocodeFailedCity} ». {zoneRefMissing
          ? (appliedZone === "radius" ? "Aucune annonce ne peut être confirmée dans ce rayon, aucune distance n'est calculée." : "Aucune annonce locale ne peut être confirmée, aucune distance n'est calculée.")
          : appliedZone === "dept"
          ? "Les distances ne sont pas calculées, les annonces sont cherchées dans le département choisi."
          : appliedZone === "region"
          ? "Les distances ne sont pas calculées, les annonces sont cherchées dans la région choisie."
          : "Les distances ne sont pas calculées."}
      </p>
      {zoneRefMissing && (
        <Button size="sm" variant="outline" className="shrink-0 bg-card" onClick={() => setZoneModeByUser("france")}>
          Voir toute la France
        </Button>
      )}
    </div>
  )}
  {tab === "sits" && !loading && !searchError && !geocodeFailedCity && zoneRefMissing && (
    <div role="status" className="mx-6 mt-4 bg-muted/60 border border-border rounded-lg p-3 text-sm text-muted-foreground flex flex-col sm:flex-row sm:items-center gap-3">
      <p className="flex-1 min-w-0">
        Nous n'avons pas pu déterminer {appliedZone === "region" ? "la région" : appliedZone === "dept" ? "le département" : "la position"} de « {city || userCity} ». Aucune annonce locale ne peut être confirmée.
      </p>
      <Button size="sm" variant="outline" className="shrink-0 bg-card" onClick={() => setZoneModeByUser("france")}>
        Voir toute la France
      </Button>
    </div>
  )}
  {tab === "sits" && !loading && !searchError && !geocodeFailedCity && appliedZone === "radius" && unlocatedCount > 0 && (
    <div role="status" className="mx-6 mt-4 bg-muted/60 border border-border rounded-lg p-3 text-sm text-muted-foreground flex flex-col sm:flex-row sm:items-center gap-3">
      <p className="flex-1 min-w-0">
        {unlocatedCount === 1
          ? "1 annonce de votre département n'a pas de commune situable : elle n'est pas comptée dans le rayon."
          : `${unlocatedCount} annonces de votre département n'ont pas de commune situable : elles ne sont pas comptées dans le rayon.`}
      </p>
      <Button size="sm" variant="outline" className="shrink-0 bg-card" onClick={() => setZoneModeByUser("dept")}>
        Voir le département
      </Button>
    </div>
  )}

  {/* hasNoLocalRealMissions banner retiré : OutOfZoneBanner couvre déjà l'élargissement de zone. */}

 {/* ─── No city warning ─── (masqué si OutOfZoneBanner déjà visible pour éviter l'empilement) */}
 {/* Lot VIL4 : une ville déjà cherchée (page ville, accueil) ne redemande pas la ville du profil. */}
 {!userCity && !city && !(tab === "sits" && !loading && zoneMode !== "france" && densityCounts.france > densityCounts.radius) && (
 <div className="mx-6 mt-4 bg-accent border border-border rounded-lg p-3 text-sm">
 <MapPin className="inline h-4 w-4 mr-1.5 text-primary" />
 <Link to="/profile" className="text-primary underline">Renseignez votre ville</Link> pour voir les gardes près de chez vous.
 </div>
 )}

 {/* ─── Mode test démos (?testDemos=1), panneau diagnostique ─── */}
 {testDemoMode && (() => {
 const inMembersTab = tab === "missions" && missionSubTab === "members";
 const list = inMembersTab ? availableMembers : results;
 const demoIndices = list.map((it: any, i: number) => (it?.is_demo ? i : -1)).filter((i) => i !== -1);
 const realCount = list.length - demoIndices.length;
 const allHaveBadge = demoIndices.every((i) => !!list[i]?.is_demo);

 // ─── Audit STRICT : 1 démo toutes les 3 vraies annonces ───
 // Détecte toute violation causée par un filtre, un tri ou une pagination
 // appliqué APRÈS l'intercalation.
 const audit = auditInterleave(list, 3);
 const observedPositions = audit.observedPositions;
 const expectedPositions = audit.expectedPositions;
 const missingPositions = audit.missingPositions;
 const unexpectedPositions = audit.unexpectedPositions;
 const strictInterleaveOk = inMembersTab ? true : audit.ok;
 const interleaveOk = strictInterleaveOk;
 // Pour l'affichage récap : nb de démos intercalées vs en surplus en fin
 const slotsByRule = realCount >= 3 ? Math.floor(realCount / 3) : 0;
 const interleavedExpectedCount = Math.min(slotsByRule, demoIndices.length);
 const trailingDemosCount = Math.max(0, demoIndices.length - interleavedExpectedCount);
 const expectedInterleavedPositions = expectedPositions.slice(0, interleavedExpectedCount);
 const tabLabel = tab === "sits" ? "Gardes" : inMembersTab ? "Membres dispo" : "Missions";
 const availableDemos = tab === "sits" ? DEMO_SITS.length : !inMembersTab ? DEMO_MISSIONS.length : 0;


 return (
 <div
 className={`mx-6 mt-4 rounded-lg border-2 border-dashed p-4 text-sm space-y-2 ${
 !inMembersTab && !strictInterleaveOk
 ? "border-red-500 bg-red-50"
 : "border-amber-400 bg-amber-50"
 }`}
 data-testid="demo-test-panel"
 data-demo-count={demoIndices.length}
 data-real-count={realCount}
 data-interleave-ok={interleaveOk ? "true" : "false"}
 data-strict-interleave-ok={strictInterleaveOk ? "true" : "false"}
 data-expected-positions={expectedPositions.join(",")}
 data-observed-positions={observedPositions.join(",")}
 data-missing-positions={missingPositions.join(",")}
 data-unexpected-positions={unexpectedPositions.join(",")}
 >
 <div className="flex items-center justify-between flex-wrap gap-2">
 <p className="font-mono font-bold text-amber-900 flex items-center gap-2">
 <Sparkles className="h-4 w-4" /> MODE TEST DÉMOS, Onglet&nbsp;: <span className="bg-amber-200 px-2 py-0.5 rounded">{tabLabel}</span>
 </p>
 <Link to={window.location.pathname} className="text-xs text-amber-800 underline hover:no-underline">Désactiver</Link>
 </div>
 {/* Légende du surlignage des cartes (DEMO ambré / REAL bleu) */}
 <div
 className="flex flex-wrap items-center gap-4 text-[11px] text-amber-900/90 bg-white/60 rounded px-3 py-2 border border-amber-200"
 data-testid="demo-test-legend"
 >
 <span className="font-mono font-semibold uppercase tracking-wide">Légende&nbsp;:</span>
 <span className="inline-flex items-center">
 <span className="test-legend-swatch test-legend-swatch--demo" aria-hidden="true" />
 Carte démo (anneau ambré + pastille « DEMO »)
 </span>
 <span className="inline-flex items-center">
 <span className="test-legend-swatch test-legend-swatch--real" aria-hidden="true" />
 Carte réelle (anneau bleu + pastille « REAL »)
 </span>
 <span className="text-muted-foreground">
 La pastille en haut à gauche affiche la position dans la liste (#1, #2, …).
 </span>
 </div>
 <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs font-mono">
 <div className="bg-white rounded p-2 border border-amber-200">
 <div className="text-muted-foreground">Total liste</div>
 <div className="text-lg font-bold text-foreground">{list.length}</div>
 </div>
 <div className="bg-white rounded p-2 border border-amber-200">
 <div className="text-muted-foreground">Vraies annonces</div>
 <div className="text-lg font-bold text-sky-700">{realCount}</div>
 </div>
 <div className="bg-white rounded p-2 border border-amber-200">
 <div className="text-muted-foreground">Démos affichées</div>
 <div className="text-lg font-bold text-amber-700">{demoIndices.length}</div>
 </div>
 <div className="bg-white rounded p-2 border border-amber-200">
 <div className="text-muted-foreground">Démos disponibles</div>
 <div className="text-lg font-bold text-foreground">{availableDemos}</div>
 </div>
 </div>
 <ul className="text-xs space-y-1 pt-1">
 <li className="flex items-center gap-2">
 <span className={inMembersTab ? "text-sky-600" : demoIndices.length > 0 ? "text-emerald-600" : "text-red-600"}>
 {inMembersTab ? "ℹ️" : demoIndices.length > 0 ? "✅" : "❌"}
 </span>
 <span>
 {inMembersTab
 ? "Onglet membres : aucune démo attendue (profils réels uniquement)."
 : demoIndices.length > 0
 ? `Démos visibles aux positions : ${demoIndices.map((i) => `#${i + 1}`).join(", ")}`
 : "Aucune démo détectée, vérifier interleaveDemos()"}
 </span>
 </li>
 {!inMembersTab && (
 <li className="flex items-center gap-2">
 <span className={allHaveBadge ? "text-emerald-600" : "text-red-600"}>{allHaveBadge ? "✅" : "❌"}</span>
 <span>Badge « Annonce d'exemple » présent sur toutes les démos</span>
 </li>
 )}
 {!inMembersTab && (
 <li className="flex items-center gap-2" data-testid="demo-test-assertion-interleave">
 <span className={strictInterleaveOk ? "text-emerald-600" : "text-red-600 font-bold"}>
 {strictInterleaveOk ? "✅" : "❌"}
 </span>
 <span className={strictInterleaveOk ? "" : "text-red-700 font-semibold"}>
 Intercalation stricte&nbsp;:{" "}
 {strictInterleaveOk
 ? realCount >= 3
 ? "1 démo toutes les 3 vraies annonces (positions 4, 8, 12…)"
 : "trop peu de vraies annonces, démos placées en fin de liste"
 : `règle violée, ${missingPositions.length} manquante(s), ${unexpectedPositions.length} hors-règle (voir détails ci-dessous)`}
 </span>
 </li>
 )}
 <li className="flex items-center gap-2 text-muted-foreground">
 <span>🎨</span>
 <span>Chaque carte est encadrée et numérotée&nbsp;: <span className="text-amber-700 font-semibold">DEMO</span> en jaune, <span className="text-sky-700 font-semibold">REAL</span> en bleu.</span>
 </li>
 </ul>

 {/* Tableau de vérification par filtre, historique des changements */}
 <div className="pt-2 border-t border-amber-200">
 <div className="flex items-center justify-between mb-1.5">
 <p className="text-xs font-mono font-bold text-amber-900">
 📊 Historique vérification ({demoCheckHistory.length})
 </p>
 {demoCheckHistory.length > 0 && (
 <button
 onClick={() => setDemoCheckHistory([])}
 className="text-[11px] text-amber-800 underline hover:no-underline"
 >
 Réinitialiser
 </button>
 )}
 </div>
 {demoCheckHistory.length === 0 ? (
 <p className="text-[11px] text-amber-800/70 italic">
 Changez la ville, les dates, le tri ou l'onglet pour voir l'historique des vérifications s'enrichir ici.
 </p>
 ) : (
 <div className="overflow-x-auto rounded border border-amber-200 bg-white">
 <table className="w-full text-[11px] font-mono">
 <thead className="bg-amber-100/70 text-amber-900">
 <tr>
 <th className="text-left px-2 py-1">Heure</th>
 <th className="text-left px-2 py-1">Trigger</th>
 <th className="text-left px-2 py-1">Onglet</th>
 <th className="text-left px-2 py-1">Ville</th>
 <th className="text-left px-2 py-1">Dates</th>
 <th className="text-left px-2 py-1">Tri</th>
 <th className="text-right px-2 py-1">Réelles</th>
 <th className="text-right px-2 py-1">Démos</th>
 <th className="text-left px-2 py-1">Positions</th>
 <th className="text-center px-2 py-1">OK ?</th>
 </tr>
 </thead>
 <tbody>
 {demoCheckHistory.map((row, idx) => {
 const time = new Date(row.ts).toLocaleTimeString("fr-FR", {
 hour: "2-digit",
 minute: "2-digit",
 second: "2-digit",
 });
 const dates =
 row.startDate || row.endDate
 ? `${row.startDate || "…"} → ${row.endDate || "…"}`
 : ",";
 return (
 <tr
 key={`${row.ts}-${idx}`}
 className={
 idx === 0
 ? "bg-amber-50/80 border-b border-amber-100"
 : "border-b border-amber-50"
 }
 >
 <td className="px-2 py-1 text-muted-foreground whitespace-nowrap">{time}</td>
 <td className="px-2 py-1">
 <span className="bg-amber-200/70 px-1.5 py-0.5 rounded">{row.trigger}</span>
 </td>
 <td className="px-2 py-1">{row.tab}</td>
 <td className="px-2 py-1 max-w-[120px] truncate" title={row.city || ","}>
 {row.city || ","}
 </td>
 <td className="px-2 py-1 whitespace-nowrap">{dates}</td>
 <td className="px-2 py-1">{row.sort}</td>
 <td className="px-2 py-1 text-right text-sky-700 font-semibold">{row.real}</td>
 <td className="px-2 py-1 text-right text-amber-700 font-semibold">{row.demo}</td>
 <td className="px-2 py-1 text-muted-foreground">
 {row.positions.length > 0 ? row.positions.map((p) => `#${p}`).join(", ") : ","}
 </td>
 <td className="px-2 py-1 text-center">
 {row.tab === "members" ? (
 <span className="text-sky-600" title="Onglet membres : aucune démo attendue">ℹ️</span>
 ) : row.interleaveOk ? (
 <span className="text-emerald-600">✅</span>
 ) : (
 <span className="text-red-600" title="Intercalation cassée">❌</span>
 )}
 </td>
 </tr>
 );
 })}
 </tbody>
 </table>
 </div>
 )}
 </div>

 {/* ─── ÉCHEC : intercalation strictement non conforme ─── */}
 {!inMembersTab && !strictInterleaveOk && (
 <div
 className="rounded-md border-2 border-red-500 bg-white p-3 text-xs space-y-2 shadow-sm"
 data-testid="demo-test-failure"
 role="alert"
 aria-live="polite"
 >
 <p className="font-mono font-bold text-red-700 flex items-center gap-2 text-sm">
 <span aria-hidden="true">❌</span>
 ÉCHEC INTERCALATION, la règle « 1 démo toutes les 3 vraies annonces » n'est pas respectée
 </p>
 <p className="text-red-900/80">
 Cause possible&nbsp;: changement de filtre, pagination ou tri qui réordonne la liste après{" "}
 <code className="bg-red-100 px-1 rounded">interleaveDemos()</code>.
 </p>
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono">
 <div className="bg-red-50 rounded p-2 border border-red-200">
 <div className="text-red-700/70 text-[10px] uppercase tracking-wide">Positions attendues</div>
 <div className="text-red-900 font-semibold">
 {expectedPositions.length > 0 ? expectedPositions.map((p) => `#${p}`).join(", ") : ","}
 </div>
 </div>
 <div className="bg-red-50 rounded p-2 border border-red-200">
 <div className="text-red-700/70 text-[10px] uppercase tracking-wide">Positions observées</div>
 <div className="text-red-900 font-semibold">
 {observedPositions.length > 0 ? observedPositions.map((p) => `#${p}`).join(", ") : ","}
 </div>
 </div>
 {missingPositions.length > 0 && (
 <div className="bg-red-50 rounded p-2 border border-red-200">
 <div className="text-red-700/70 text-[10px] uppercase tracking-wide">Démos manquantes</div>
 <div className="text-red-900 font-semibold" data-testid="demo-test-missing">
 {missingPositions.map((p) => `#${p}`).join(", ")}
 </div>
 </div>
 )}
 {unexpectedPositions.length > 0 && (
 <div className="bg-red-50 rounded p-2 border border-red-200">
 <div className="text-red-700/70 text-[10px] uppercase tracking-wide">Démos hors-règle</div>
 <div className="text-red-900 font-semibold" data-testid="demo-test-unexpected">
 {unexpectedPositions.map((p) => `#${p}`).join(", ")}
 </div>
 </div>
 )}
 </div>
 <p className="text-red-900/70 text-[11px] pt-1 border-t border-red-200">
 Règle&nbsp;: pour <strong>{realCount}</strong> vraies annonces, on attend{" "}
 <strong>{expectedInterleavedPositions.length}</strong> démo(s) intercalée(s) aux positions{" "}
 {expectedInterleavedPositions.length > 0
 ? expectedInterleavedPositions.map((p) => `#${p}`).join(", ")
 : ","}
 {trailingDemosCount > 0 && (
 <> + <strong>{trailingDemosCount}</strong> démo(s) en fin de liste.</>
 )}
 </p>
 </div>
 )}

 <p className="text-[11px] text-amber-800/80 pt-1 border-t border-amber-200">
 Astuce&nbsp;: changez d'onglet (Gardes / Missions / Membres) et de filtres pour vérifier que les démos restent visibles partout. Ajoutez <code className="bg-white px-1 rounded">?testDemos=1</code> à n'importe quelle URL de recherche pour réactiver ce mode.
 </p>
 </div>
 );
 })()}

 {/* ─── Content ─── */}
 {viewMode === "list" ? (
 <div
   ref={listTopRef}
   className={refreshing ? "p-6 opacity-60 transition-opacity" : "p-6"}
   aria-busy={refreshing ? true : undefined}
   data-testid="search-list"
 >
 {searchError ? (
   <SearchErrorAlert message={searchError} onRetry={() => { void doSearch(); }} />
 ) : loading && !refreshing && !firstSearchSettled && seedCardsHtml && tab === "sits" ? (
  <div
    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 lg:gap-x-8 gap-y-8 sm:gap-y-10"
    data-testid="search-seed-cards"
    suppressHydrationWarning
    dangerouslySetInnerHTML={{ __html: seedCardsHtml }}
  />
 ) : loading && !refreshing ? (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-6 sm:gap-y-10">
    {Array.from({ length: 6 }).map((_, i) => (
      <div key={i} className="space-y-3">
        <Skeleton className="aspect-[4/3] w-full rounded-xl" />
        <Skeleton className="h-4 w-3/4 rounded" />
        <Skeleton className="h-3 w-1/2 rounded" />
      </div>
    ))}
  </div>
 ) : tab === "missions" && missionSubTab === "members" ? (
 availableMembers.length === 0 ? (
 <div className="text-center py-16 space-y-3">
 <Search className="h-12 w-12 mx-auto text-primary/30" />
 <p className="font-heading font-semibold text-lg text-foreground">Aucun membre disponible dans ce rayon</p>
 <p className="text-sm text-muted-foreground">Élargissez votre rayon de recherche.</p>
 </div>
 ) : (() => {
 const activePublishers = availableMembers.filter((m: any) => m.has_published_offre && !m.is_demo);
 const complementary = availableMembers.filter((m: any) => !m.has_published_offre || m.is_demo);
 const renderCard = (member: any) => {
 const memberFirstName = publicFirstName(member.first_name) || "Membre";
 const skillMeta: Record<string, { label: string; icon: typeof Sprout }> = {
 jardin: { label: "Jardin", icon: Sprout },
 animaux: { label: "Animaux", icon: PawPrint },
 competences: { label: "Compétences", icon: GraduationCap },
 coups_de_main: { label: "Coups de main", icon: HandshakeIcon },
 };
 const skills: string[] = member.skill_categories || [];
 const visibleSkills = skills.slice(0, 2);
 const extraCount = skills.length - 2;
  const activeOfferTitle = member.primary_offre?.title;
 const seenSpecialSkills = new Set<string>();
 const specialSkills = [
 ...(member.specialty_label ? [member.specialty_label] : []),
 ...tokenizeSkillPhrases(member.custom_skills || []),
 ...tokenizeSkillPhrases(member.competences || []),
 ].filter((label: string) => {
 const key = normalizeSkillKey(label);
 if (!key || seenSpecialSkills.has(key)) return false;
 seenSpecialSkills.add(key);
 return true;
 });
 return (
 <div key={member.id} className={`bg-card rounded-2xl border p-4 flex items-center gap-4 ${member.is_demo ? "border-amber-300/70 border-dashed" : member.has_published_offre ? "border-primary/40 ring-1 ring-primary/20" : "border-border"}`}>
 {member.avatar_url ? (
 <img src={avatarImageUrl(member.avatar_url, 96)} alt="" className="w-12 h-12 rounded-full object-cover shrink-0" loading="lazy" />
 ) : (
 <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center text-sm font-bold shrink-0 text-foreground">
 {memberFirstName.charAt(0) || "?"}
 </div>
 )}
 <div className="flex-1 min-w-0">
 <div className="flex items-center gap-2 flex-wrap">
 <p className="text-base font-heading font-semibold text-foreground">{memberFirstName}</p>
 
 {member.has_published_offre && (
 <span className="text-[10px] font-semibold uppercase tracking-wider bg-primary/15 text-primary rounded-full px-2 py-0.5">
  Offre active
 </span>
 )}
 </div>
 {member.city && <p className="text-xs text-muted-foreground">{member.city}{member.distance != null ? ` · à ${Math.round(member.distance)} km` : ""}</p>}
  {activeOfferTitle && (
  <p className="text-[13px] font-semibold text-foreground mt-1 line-clamp-2">{activeOfferTitle}</p>
  )}
 {member.specialty_label && (
 <p className="text-[13px] font-semibold text-amber-700 mt-1">{member.specialty_label}</p>
 )}
 {member.specialty_description && (
 <p className="text-xs text-muted-foreground italic line-clamp-2 mt-0.5">{member.specialty_description}</p>
 )}
 {!member.specialty_description && member.bio && (
 <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{sanitizeBioForCard(member.bio)}</p>
 )}
 <div className="flex flex-wrap gap-1.5 mt-1.5">
 {visibleSkills.map((s: string) => {
 const meta = skillMeta[s];
 if (!meta) return null;
 const Icon = meta.icon;
 return (
 <span key={s} className="flex items-center gap-1 bg-primary/10 text-primary rounded-full text-xs px-3 py-1">
 <Icon className="h-3 w-3" />{meta.label}
 </span>
 );
 })}
 {extraCount > 0 && <span className="text-xs text-muted-foreground self-center">+{extraCount}</span>}
 </div>
 {specialSkills.length > 0 && (
 <div className="flex flex-wrap gap-1.5 mt-1.5">
 {specialSkills.slice(0, 3).map((skill: string) => (
 <span key={skill} className="rounded-full border border-accent bg-accent/50 text-accent-foreground text-xs px-2.5 py-0.5">
 {skill}
 </span>
 ))}
 {specialSkills.length > 3 && <span className="text-xs text-muted-foreground self-center">+{specialSkills.length - 3}</span>}
 </div>
 )}
 {(member.avgRating || member.sitsCount > 0) && (
 <p className="text-xs text-muted-foreground mt-1">
 {member.avgRating && <>★ {member.avgRating}</>}
 {member.sitsCount > 0 && <> · {member.sitsCount} garde{member.sitsCount > 1 ? "s" : ""}</>}
 </p>
 )}
 </div>
 <div className="flex flex-col items-end gap-2 shrink-0">
 {member.is_demo ? (
 <span className="text-[10px] font-semibold uppercase tracking-wider bg-amber-100 text-amber-800 rounded-full px-2 py-1">
 Exemple
 </span>
 ) : (
 <>
 <span onClick={(e) => e.stopPropagation()}>
 <FavoriteButton targetType="sitter" targetId={member.id} size="sm" />
 </span>
 <span onClick={(e) => e.stopPropagation()}>
 <InviteToMySitButton sitter={{ id: member.id, first_name: memberFirstName }} />
 </span>
 <Link
 to={`/gardiens/${member.id}`}
 className="text-sm text-primary font-semibold hover:underline"
 >
 Voir le profil →
 </Link>
 </>
 )}
 </div>
 </div>
 );
 };
 return (
 <div className="space-y-6">
 {activePublishers.length > 0 && (
 <div className="space-y-3">
 <div className="flex items-baseline justify-between gap-3">
 <h3 className="font-heading font-semibold text-foreground text-base">
 Membres avec une offre publiée
 <span className="ml-2 text-xs font-normal text-muted-foreground">({activePublishers.length})</span>
 </h3>
 <p className="text-xs text-muted-foreground italic">Annonces actives de coup de main</p>
 </div>
 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
 {activePublishers.map(renderCard)}
 </div>
 </div>
 )}
 {complementary.length > 0 && (
 <details className="group rounded-2xl border border-border bg-muted/30 open:bg-transparent">
 <summary className="cursor-pointer list-none px-4 py-3 flex items-center justify-between gap-3">
 <div>
 <p className="font-heading font-semibold text-foreground text-sm">
 {activePublishers.length > 0 ? "Autres membres déclarés disponibles" : "Membres déclarés disponibles"}
 <span className="ml-2 text-xs font-normal text-muted-foreground">({complementary.length})</span>
 </p>
 <p className="text-xs text-muted-foreground">Pas d'annonce active, mais ouverts à être contactés.</p>
 </div>
 <span className="text-xs text-primary font-semibold group-open:hidden">Afficher ▾</span>
 <span className="text-xs text-primary font-semibold hidden group-open:inline">Masquer ▴</span>
 </summary>
 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 pt-2">
 {complementary.map(renderCard)}
 </div>
 </details>
 )}
 </div>
 );
 })()
  ) : results.length === 0 ? (
    <>
      {nearby?.(true)}
      {nearestShown.length === 0 && (
      <AlmaEmptySearchBubble
        hasFilters={hasActiveFilters}
        radius={radius[0]}
        zoneMode={zoneMode}
        activeFilters={{
          emergencyOnly,
          verifiedOnly,
          withPhotosOnly,
          environments,
          housingTypes,
          animalTypes,
          startDate,
          endDate,
          duration,
        }}
        onExpandToRegion={() => {
          noteGesture("alma_region");
          setZoneMode("region");
          setRadius([100]);
        }}
        onOpenAlert={() => { void handleCreateAlert(); }}
        isVisitor={isVisitor}
        visitorSearchPath={visitorSearchPath}
        onRelaxFilter={(filter) => {
          if (filter === "emergencyOnly") setEmergencyOnly(false);
          else if (filter === "verifiedOnly") setVerifiedOnly(false);
          else if (filter === "withPhotosOnly") setWithPhotosOnly(false);
          else if (filter === "environments") setEnvironments([]);
          else if (filter === "housingType") setHousingTypes([]);
          else if (filter === "animalTypes") setAnimalTypes([]);
          else if (filter === "dates") { setStartDate(""); setEndDate(""); }
          else if (filter === "duration") setDuration("all");
        }}
      />
      )}
      <SearchEmptyState
        tab={tab}
        setTab={setTab}
        zoneMode={zoneMode}
        setZoneMode={(m: ZoneMode) => { noteGesture(`empty_${m}`); setZoneMode(m); }}
        densityCounts={densityCounts}
        nearbyRegions={nearbyRegions}
        nearbyZones={nearbyZones}
        launchModeCount={launchModeCount}
        crossTabCount={crossTabCount}
        city={city}
        alertCreated={alertCreated}
        isCreatingAlert={isCreatingAlert}
        handleCreateAlert={handleCreateAlert}
        sitterProfile={sitterProfile}
        handleActivateAvailable={handleActivateAvailable}
        trackEvent={trackEvent as (name: string, payload: any) => void}
      />
    </>
  ) : (
  <>
    {(() => {
      // Priorité UNIQUE : OutOfZoneBanner > SitterDiscoveryBanner > AffinityMissingCTA.
      // Une seule bannière au-dessus des résultats pour éviter l'empilement.
      const outOfZoneVisible = tab === "sits" && !loading && zoneMode !== "france" && densityCounts.france > densityCounts.radius;
      const showDiscovery = !isPublic && tab === "sits" && !outOfZoneVisible;
      const showAffinity = tab === "sits" && !!user && !!sitterProfile && !outOfZoneVisible && !showDiscovery;
      return (
        <>
          {showDiscovery && (
            <SitterDiscoveryBanner
              totalFrance={densityCounts.france}
              totalRadius={densityCounts.radius}
              zoneMode={zoneMode}
              city={city}
              alertCreated={alertCreated}
              isCreatingAlert={isCreatingAlert}
              onCreateAlert={handleCreateAlert}
              isAvailable={!!sitterProfile?.is_available}
              onActivateAvailable={handleActivateAvailable}
              onExpandToFrance={() => {
                trackEvent("search_empty_action", { source: "discovery_banner", metadata: { action: "expand_to_france", from: zoneMode, radius_count: densityCounts.radius, france_count: densityCounts.france } });
                noteGesture("discovery_france");
                setZoneMode("france");
              }}
            />
          )}
          {showAffinity && (
            <div className="mb-4">
              <AffinityMissingCTA
                side="sitter"
                profile={sitterProfile}
                context="search_listing"
                scope="list"
              />
            </div>
          )}
        </>
      );
    })()}

    {tab === "missions" ? (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
        {results.map((item, idx) => renderCard(item, idx))}
      </div>
    ) : (() => {
      // Lot RCH3 : seules les gardes ouvertes sont rendues.
      const activeAllReal = results.filter((r: any) => !r.is_demo && !r.isAssigned && !r.isCompleted && !r.isPast);
      // Lot RCH10 : filtre de distance appliqué avant la pagination.
      const bandFilterOn = bandsAvailable && distanceBand !== null;
      const activeReal = bandFilterOn ? activeAllReal.filter((r: any) => distanceBandOf(r) === distanceBand) : activeAllReal;
      const visibleActive = activeReal.slice(0, visibleCount);
      const hasMore = visibleActive.length < activeReal.length;
      // Lot LIS15 : au téléphone avec l'allure, les gardes sont des lignes, sans écart entre elles.
      const gridCls = lookBar ? "grid grid-cols-1" : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 lg:gap-x-8 gap-y-8 sm:gap-y-10";
      let globalIdx = 0;
      return (
        <>
          {nothingNear && nearby?.(true)}
          {visibleActive.length > 0 && (
            <section className="mb-10">
              {(() => {
                // Lot RCH4 : France entière avec un point, gardes triées par
                // distance et groupées sous trois intertitres.
                const grouped = bandsAvailable;
                // Lot RCH5 : ligne d'alerte après le premier groupe de cartes.
                const alertLine = (
                  <AlertActionLine
                    key="alert-line"
                    userId={user?.id ?? null}
                    visitorSignupHref={isVisitor ? visitorSectorSignupUrl(visitorSearchPath) : null}
                    declaredRadiusKm={declaredRadiusKm}
                    homeCity={userCity || null}
                  />
                );
                // Lot RCH6 (décision 5) : visiteur, une ligne propriétaire après le premier groupe.
                const ownerLine = isVisitor ? (
                  <OwnerVisitorLine
                    key="owner-line"
                    city={city || null}
                    href={city ? `/recherche-gardiens?ville=${encodeURIComponent(city)}` : ownerPublishHref(true, "annonces")}
                  />
                ) : null;
                if (!grouped) {
                  return <><div className={gridCls}>{visibleActive.map((item) => renderCard(item, globalIdx++))}</div>{alertLine}{ownerLine}</>;
                }
                // Lot RCH10 (30/11/2026, décision de Jérémie) : une seule grille,
                // sans intertitres. Les tranches de distance deviennent un filtre
                // avec compteurs (au-dessus de la liste) ; la ligne d'alerte prend
                // toute la largeur après la première rangée, la ligne
                // propriétaire après la deuxième.
                const cells: React.JSX.Element[] = [];
                const shownCards = visibleActive;
                let alertPlaced = false;
                let ownerPlaced = false;
                shownCards.forEach((item, i) => {
                  cells.push(<Fragment key={`card-${item.id}`}>{renderCard(item, globalIdx++)}</Fragment>);
                  if (!alertPlaced && i + 1 === gridColumns) { alertPlaced = true; cells.push(<div key="alert-cell" className="col-span-full -my-2 [&>*]:my-0">{alertLine}</div>); }
                  if (ownerLine && !ownerPlaced && i + 1 === gridColumns * 2) { ownerPlaced = true; cells.push(<div key="owner-cell" className="col-span-full -my-2 [&>*]:my-0">{ownerLine}</div>); }
                });
                if (!alertPlaced) cells.push(<div key="alert-cell" className="col-span-full -my-2 [&>*]:my-0">{alertLine}</div>);
                if (ownerLine && !ownerPlaced) cells.push(<div key="owner-cell" className="col-span-full -my-2 [&>*]:my-0">{ownerLine}</div>);
                return (
                  <>
                    {bandFilterBar}
                    <div className={gridCls} data-testid="distance-grid">{cells}</div>
                  </>
                );
              })()}
              {hasMore && (
                <div className="mt-8 flex justify-center">
                  <button
                    onClick={() => setVisibleCount((c) => c + 12)}
                    className="rounded-full border border-border bg-card hover:bg-accent hover:border-primary/40 px-6 py-2.5 text-sm font-medium text-foreground transition-colors"
                  >
                    {t("search_results.load_more", { count: activeReal.length - visibleActive.length })}
                  </button>
                </div>
              )}
            </section>
          )}
          {!nothingNear && nearby?.(false)}
        </>
      );
    })()}

     {/* Lien "Français à l'étranger" en pied de résultats (déplacé depuis le toolbar) */}
     {/* Lot RECH1 : quand les gardes les plus proches ouvrent la page, ce lien leur laisse la première place. */}
     {tab === "sits" && (intlCount === null || intlCount > 0) && !loading && results.length > 0 && !(nearestShown.length > 0 && !results.some((r: any) => !r.is_demo && !r.isAssigned && !r.isCompleted && !r.isPast)) && (
       <div className="mt-8 flex justify-center">
         <Link
           to="/annonces/international"
           className="inline-flex items-center gap-2 rounded-full border border-border bg-card hover:bg-accent hover:border-primary/40 text-sm text-foreground px-4 py-2 transition-colors"
           aria-label={intlCount === null ? t("search_results.intl_link_nocount") : t("search_results.intl_link_aria", { count: intlCount })}
         >
           <Globe2 className="h-4 w-4 text-muted-foreground" />
           <span>{intlCount === null ? t("search_results.intl_link_nocount") : t("search_results.intl_link", { count: intlCount })}</span>
         </Link>
       </div>
     )}
  </>
  )}
 {tab === "sits" && !searchError && !(loading && !refreshing) && nearestShown.length > 0 && (
   <NearestOutsideSection
     items={nearestShown}
     radiusKm={radius[0]}
     franceCount={densityCounts.france}
     // La photo de la première carte compte (FIRST_CARD_PHOTO) seulement quand
     // le rayon n'en montre aucune.
     renderCard={(item: any, idx: number) => renderCard(item, idx === 0 && results.filter((r: any) => !r.is_demo && !r.isAssigned && !r.isCompleted && !r.isPast).length === 0 ? 0 : undefined)}
     onSeeFrance={() => {
       trackEvent("search_outofzone_click", { source: "nearest_outside", metadata: { action: "expand_zone", to: "france", previous_mode: zoneMode, count_radius: densityCounts.radius, count_france: densityCounts.france } });
       setZoneModeByUser("france");
     }}
     trackEvent={trackEvent as (name: string, payload: any) => void}
   />
 )}
 </div>
 ) : (
 /* ─── Map view ─── */
 searchError ? (
 <div className="p-6"><SearchErrorAlert message={searchError} onRetry={() => { void doSearch(); }} /></div>
 ) : (
 <>
 {bandFilterBar && <div className="px-4 sm:px-6 pt-4 [&>*]:mb-3">{bandFilterBar}</div>}
 <Suspense fallback={<div className="flex items-center justify-center h-[calc(100vh-200px)]"><p className="text-muted-foreground">{t("search_results.map_loading")}</p></div>}>
 <SearchMapView
 results={mapResults}
 resultCoords={resultCoords}
 userCoords={userCoords}
 hasAccess={hasAccess}
 isLoggedIn={!!user}
 formatDate={formatDate}
 tab={tab}
 sitterEligible={sitterEligible}
 renderCard={renderCard}
 />
 </Suspense>
 </>
 )
 )}

 </div>
  {/* ─── FAB mobile toggle carte/liste ─── */}
   {/* FAB masqué en état vide : rien à afficher sur la carte, il ne ferait que
        chevaucher les CTA de l'empty state. */}
   {/* En vue carte, le dock d'Alma occupe le bas de l'écran : le bouton monte
       au dessus de lui plutôt que de masquer le dock, car le dock n'est pas
       piloté par ChromeVisibility et le masquer toucherait un comportement
       partagé aux autres pages. */}
   {/* Lot BAS3 : la carte « Vous venez de Facebook ? » publie sa place dans
       --fb-card-h (0px fermée), le bouton se pose au-dessus d'elle. */}
   {isMobile && tab === "sits" && availableSitsCount > 0 && !lookBar && (
    <div className={`fixed left-1/2 -translate-x-1/2 z-[1200] sm:hidden ${viewMode === "map" ? "bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px)+var(--fb-card-h,0px)+9.5rem+env(safe-area-inset-bottom))]" : "bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px)+var(--fb-card-h,0px)+14px+env(safe-area-inset-bottom))]"}`}>
      <button
        onClick={() => setViewMode(viewMode === "list" ? "map" : "list")}
        className="inline-flex items-center gap-2 rounded-full bg-foreground text-background shadow-xl px-5 py-3 text-sm font-semibold transition-transform active:scale-95"
        aria-label={viewMode === "list" ? "Voir la carte" : "Voir la liste"}
      >
        {viewMode === "list" ? (
          <><MapIcon className="h-4 w-4" />Carte</>
        ) : (
          <><LayoutGrid className="h-4 w-4" />Liste</>
        )}
      </button>
    </div>
  )}
 </>
 );
};

export default SearchSitter;

/** Panne de recherche : même encart en liste et en carte, jamais un faux état vide. Réessayer relance avec les critères courants. */
function SearchErrorAlert({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (

   <div
     role="alert"
     className="max-w-2xl mx-auto my-8 rounded-2xl border border-destructive/40 bg-destructive/5 p-6 text-center space-y-3"
   >
     <AlertCircle className="h-10 w-10 mx-auto text-destructive" aria-hidden="true" />
     <h2 className="font-heading text-lg font-semibold text-foreground">
       Une erreur est survenue lors de la recherche
     </h2>
     <p className="text-sm text-muted-foreground">
       {message} Vérifiez votre connexion, puis réessayez.
     </p>
     <Button
       type="button"
       variant="outline"
       onClick={onRetry}
       className="gap-2"
     >
       <RefreshCw className="h-4 w-4" aria-hidden="true" />
       Réessayer
     </Button>
   </div>
  );
}
