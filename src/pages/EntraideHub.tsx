import { isPastDay } from "@/lib/calendarDate";
import LoadFailed from "@/components/shared/LoadFailed";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Link, useNavigate, useSearchParams } from "@/lib/router-compat";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { HUB_ARTICLES } from "@/lib/hubArticles";
import PageMeta from "@/components/PageMeta";
import { SECTION_OG_IMAGES } from "@/data/siteConstants";
import PageBreadcrumb from "@/components/seo/PageBreadcrumb";
import { HelperCard, NeedRow, needMetaLine, openHelperConversation, type EntraideNeed, type NeedRowState, type PublicHelper } from "@/components/entraide/EntraideCards";
import { needExcerpt } from "@/lib/needExcerpt";
import type { MissionBadgeRow } from "@/components/missions/MissionBadgesReceived";
import EntraideProofs from "@/components/entraide/EntraideProofs";
import { useAuth } from "@/contexts/AuthContext";
import { useAccessLevel } from "@/hooks/useAccessLevel";
import { supabase } from "@/integrations/supabase/client";
import { ofCity } from "@/lib/cityWords";
import { geocodeCity } from "@/lib/geocode";
import { trackEvent } from "@/lib/analytics";
import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import { MISSIONS_CITIES, MISSIONS_CITY_SLUGS } from "@/data/missionsCityContent";
import {
  HELPERS_PAGE_SIZE,
  distanceFrom,
  NEARBY_THRESHOLD_KM,
  sortByDistance,
  type Origin,
} from "@/lib/entraideHubModel";
import {
  HELPERS_FIRST_SHOWN,
  activeHelpersLabel,
  helpersMore,
  farNeedsLabel,
  farNeedsHeading,
  farNeedsOpenByDefault,
  NEEDS_SHOWN_WITHOUT_PLACE,
  helpersSectionTitle,
  needFormPath,
  type EntraideIdeaKey,
} from "@/lib/entraideIdeas";
import EntraideIdeas from "@/components/entraide/EntraideIdeas";
import LookFold from "@/components/look/LookFold";
import AssociationsTeaser from "@/components/associations/AssociationsTeaser";
import { useIsMobile } from "@/hooks/use-mobile";
import { isLookOn } from "@/lib/lookPreview";
import { respondToMission } from "@/lib/missionRespond";
import CanHelpDialog from "@/components/entraide/CanHelpDialog";
import { toast } from "sonner";
import { AIDE_HREF } from "@/lib/depEntraide";
import { capitalizeFirstName } from "@/lib/displayName";
import { sortHelpers } from "@/lib/helperDisplay";
import { countActive, loadHelpersShown, nearHelpers, readHelpers } from "@/lib/entraideHelpers";
import HelpersSignup from "@/components/entraide/HelpersSignup";
import EntraideSortiesTabs from "@/components/outings/EntraideSortiesTabs";
import { useOutingsEnabled } from "@/hooks/useOutingsEnabled";
import { HUB_SHELL, HUB_TABS, HubArticles, HubBody, HubHeader, HubSettingsLine, HubStat, HubWhy } from "@/components/outings/HubHeader";
import { ALERT_SETTINGS_PATH, useMutualAidRadiusKm } from "@/components/entraide/MutualAidRadiusLine";
import { visibleToPublic } from "../../supabase/functions/_shared/missionSensitivity.js";

const EntraideMap = lazy(() => import("@/components/entraide/EntraideMap"), "EntraideMap");

/** Lot LIS9 : au téléphone, besoins proches cinq par cinq. */
const LOOK_NEEDS_PAGE = 5;

const FAQ = [
  { question: "Comment trouver un coup de main près de chez vous ?", answer: "Indiquez votre ville : les besoins et les personnes disponibles sont classés par proximité." },
  { question: "Que faire quand le fil est calme ?", answer: "Décrivez votre besoin. Il part vers les membres disponibles les plus proches et reste visible dans le fil." },
  { question: "Faut-il payer pour utiliser l'Entraide ?", answer: "Guardiens est gratuit. Entre membres, l'échange se fait en services ou en attentions, convenus ensemble." },
  { question: "Quelle différence avec une garde de maison ?", answer: "L'Entraide répond à un besoin court et ponctuel. Une garde de maison couvre un séjour de plusieurs jours sur place." },
  // Lot ES3 (16/11/2026, conseil Entraide & sorties) : les questions que se pose un visiteur, réponses courtes et complètes.
  { question: "Quels coups de main peut-on demander ?", answer: "Le potager à arroser, les courses, un trajet, un meuble à monter, des fruits à ramasser, un chien à promener. La garde d'enfants reste en dehors de l'entraide." },
  { question: "Faut-il se rencontrer ?", answer: "La rencontre se décide entre vous, après un échange par la messagerie de Guardiens. Un coup de main peut aussi se résumer à un panier déposé ou à un trajet partagé." },
  { question: "Comment savoir à qui l'on s'adresse ?", answer: "Chaque membre a un profil avec sa présentation et les avis reçus après un échange. Vous lisez le profil, vous échangez par message, puis vous choisissez avec qui avancer." },
  { question: "Où proposer une belote ou une balade ?", answer: "Dans l'onglet Sorties : vous choisissez l'activité, le jour, le lieu et le nombre de places, et les membres proches s'inscrivent." },
] as const;

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })),
};

const HOW_STEPS = [
  "Vous décrivez le coup de main et le moment qui vous convient.",
  "Votre demande part vers les personnes disponibles les plus proches, dix à la fois.",
  "Quelqu'un répond « Je peux », vous convenez ensemble du moment et d'un service ou d'une attention en retour.",
] as const;

/**
 * Lot E4 : en-tête unique, visiteur et membre. Un seul bouton plein
 * (« Demander un coup de main ») ; « Proposer mon aide » en second plan.
 * Lot SORT11 : même squelette que les onglets Sorties et Chantiers
 * (HubHeader), le chiffre en une ligne courte sous le bouton.
 */
export const EntraideHubIntro = ({ activeCount, showHelp, onNeed, onHelp, children, statHref = "#entraide-helpers-title" }: {
  /** Lot ES1 (décision 5 du conseil du 16/11) : personnes prêtes à aider actives sur 30 jours, dans le rayon quand le lieu est connu. */
  activeCount: number | null;
  showHelp: boolean;
  onNeed: () => void;
  onHelp: () => void;
  children?: React.ReactNode;
  /** Lot LIS9 : au téléphone, la liste des personnes est repliée, le chiffre ne pointe plus vers elle. */
  statHref?: string;
}) => {
  // Lot ENT-MOB1 puis ES1 : « Proposer mon aide » est un lien au bout de la ligne du chiffre, à toutes les largeurs.
  const helpLink = showHelp ? (
    <button type="button" onClick={onHelp} className="inline-flex min-h-11 shrink-0 items-center text-sm font-semibold text-primary underline-offset-4 hover:underline md:text-base" data-testid="entraide-help-link">
      Proposer mon aide
    </button>
  ) : null;
  return (
    <HubHeader
      title="Entraide près de chez vous"
      phrase="Des coups de main entre gens du coin, gratuits entre membres : un potager, des courses, un trajet. Vous dites ce qu'il vous faut, les personnes proches répondent."
      phraseShort="Un potager, des courses, un trajet : dites ce qu'il vous faut."
      actions={<Button size="lg" className="h-[52px] rounded-2xl text-base sm:h-12" onClick={onNeed}>Demander un coup de main</Button>}
      stat={activeCount !== null && activeCount > 0
        ? <HubStat value={activeCount} label={activeHelpersLabel(activeCount)} href={statHref || undefined} aside={helpLink} />
        : helpLink ? <div className="flex justify-end md:justify-start">{helpLink}</div> : null}
    >
      {children}
    </HubHeader>
  );
};

export const EntraideHowItWorks = () => (
  // Lot ES1 : avant la liste au téléphone, en tête de la colonne de droite à partir de 1 024 px.
  <section className="rounded-2xl border border-border bg-card p-4 sm:p-5" aria-labelledby="entraide-how-title">
    <h2 id="entraide-how-title" className="font-heading text-xl font-semibold text-foreground lg:text-lg">Comment ça se passe</h2>
    <ol className="mt-4 grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
      {HOW_STEPS.map((step, index) => (
        <li key={step} className="flex gap-3 text-sm leading-relaxed text-muted-foreground">
          <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary font-heading text-sm font-semibold text-secondary-foreground">{index + 1}</span>
          <span>{step}</span>
        </li>
      ))}
    </ol>
  </section>
);

export const EntraideFaq = () => (
  <section className="mt-12 border-t border-border pt-8" aria-labelledby="entraide-faq-title">
    <h2 id="entraide-faq-title" className="font-heading text-2xl font-semibold text-foreground">Questions fréquentes</h2>
    <Accordion type="single" collapsible className="mt-5 space-y-2">
      {FAQ.map((item, index) => (
        <AccordionItem key={item.question} value={`faq-${index}`} className="rounded-lg border border-border bg-card px-4">
          <AccordionTrigger className="text-left font-semibold">{item.question}</AccordionTrigger>
          <AccordionContent className="leading-relaxed text-muted-foreground">{item.answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  </section>
);

interface MemberProfile {
  city: string | null;
  latitude: number | null;
  longitude: number | null;
  available_for_help: boolean;
}

const EMPTY_NEEDS: EntraideNeed[] = [];
const EMPTY_HELPERS: PublicHelper[] = [];

const EntraideHub = () => {
  const { isAuthenticated, user } = useAuth();
  const { enabled: outingsOn } = useOutingsEnabled();
  const { canApplyMissions } = useAccessLevel();
  const navigate = useNavigate();
  const [city, setCity] = useState("");
  const [searchedOrigin, setSearchedOrigin] = useState<Origin>(null);
  const [searchedCity, setSearchedCity] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  // Liste par défaut partout, mobile et ordinateur, connecté ou non.
  const [mapOpen, setMapOpen] = useState(false);
  const [profile, setProfile] = useState<MemberProfile | null>(null);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [myResponses, setMyResponses] = useState<Set<string>>(new Set());
  const [responding, setResponding] = useState<string | null>(null);
  const [confirmNeed, setConfirmNeed] = useState<EntraideNeed | null>(null);
  const [confirmFirstName, setConfirmFirstName] = useState<string | null>(null);
  const [helpersShown, setHelpersShown] = useState(HELPERS_FIRST_SHOWN);
  // Lot E11 : null tant que le membre n'a pas choisi ; sinon son choix.
  const [farOpen, setFarOpen] = useState<boolean | null>(null);
  // Lot LIS9 (14/12/2026, maquettes « v7 · Entraide au téléphone », canevas
  // https://claude.ai/artifact/LGSuGz8vnMmcFQ4nk7guZo) : au téléphone avec l'allure, une ligne
  // par besoin, cinq besoins proches puis « Voir les N suivants », le reste replié.
  const lookPhone = useIsMobile() && isLookOn();
  const [lookNearShown, setLookNearShown] = useState(LOOK_NEEDS_PAGE);
  const [searchParams, setSearchParams] = useSearchParams();
  const [placeOpen, setPlaceOpen] = useState(false);
  const radiusKm = useMutualAidRadiusKm(!isAuthenticated ? false : profileLoaded ? profile?.available_for_help === true : null);

  // Lot SSR-B : lecture par useQuery (la meme pour tous les visiteurs), rendue par le serveur.
  const { data: hubData, isPending: needsPending, isError: hubFailed, refetch: reloadHub } = useQuery({
    queryKey: ["entraide-hub"],
    queryFn: async (): Promise<{ needs: EntraideNeed[] }> => {
      const [needsResult, countsResult] = await Promise.all([
        supabase.from("public_small_missions").select("id, user_id, slug, title, description, city, category, date_needed, end_date, latitude, longitude, photos, sit_mode").eq("status", "open").eq("mission_type", "besoin").order("created_at", { ascending: false }),
        supabase.from("public_mission_response_counts").select("mission_id, response_count"),
      ]);
      if (needsResult.error) throw needsResult.error;
      const responseCounts = new Map((countsResult.data || []).map((row) => [row.mission_id, row.response_count || 0]));
      // Les projets participatifs ont leur propre page (/projets).
      const openNeeds = (needsResult.data || []).filter((row) => {
        if (row.category === "projet") return false;
        const date = row.end_date || row.date_needed;
        return !date || !isPastDay(date);
      });
      // Portraits des auteurs d'annonces sans photo : une seule lecture groupée
      // sur la vue publique (l'auteur n'est pas forcément un aidant).
      const authorIds = [...new Set(openNeeds.filter((row) => !row.photos?.[0] && row.user_id).map((row) => row.user_id as string))];
      const authors = new Map<string, { avatar_url: string | null; first_name: string | null }>();
      if (authorIds.length > 0) {
        const { data: authorRows } = await supabase.from("public_profiles").select("id, first_name, avatar_url").in("id", authorIds);
        for (const row of authorRows || []) if (row.id) authors.set(row.id, { avatar_url: row.avatar_url, first_name: row.first_name });
      }
      return {
        needs: openNeeds.map((row) => {
          const author = row.user_id ? authors.get(row.user_id) : undefined;
          return { ...row, response_count: responseCounts.get(row.id) || 0, author_avatar_url: author?.avatar_url ?? null, author_first_name: author?.first_name ?? null };
        }) as EntraideNeed[],
      };
    },
  });
  const needs = hubData?.needs ?? EMPTY_NEEDS;
  // Lot DATA4 : toute la liste pour un membre ; sans compte, ce que la page affiche (plus bas, le lieu connu).
  const { data: memberHelpers, isLoading: memberHelpersLoading } = useQuery({ queryKey: ["entraide-helpers"], queryFn: readHelpers, enabled: isAuthenticated });
  const helpers = memberHelpers ?? EMPTY_HELPERS;

  // Membre connecté : origine et réponses déjà données, deux lectures.
  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    const load = async () => {
      const [profileResult, responsesResult] = await Promise.all([
        supabase.from("profiles").select("city, latitude, longitude, available_for_help").eq("id", user.id).maybeSingle(),
        supabase.from("small_mission_responses").select("mission_id").eq("responder_id", user.id).in("status", ["pending", "accepted"]),
      ]);
      if (cancelled) return;
      if (profileResult.data) setProfile(profileResult.data as MemberProfile);
      setProfileLoaded(true);
      setMyResponses(new Set((responsesResult.data || []).map((row) => row.mission_id)));
    };
    void load();
    return () => { cancelled = true; };
  }, [user?.id]);

  // Identité stable de l'origine : sans ce useMemo, chaque rendu produit un
  // nouveau tableau, ce qui relance les tris, les requêtes groupées et boucle.
  const origin: Origin = useMemo(() => {
    if (searchedOrigin) return searchedOrigin;
    if (profile?.latitude !== null && profile?.latitude !== undefined && profile?.longitude !== null && profile?.longitude !== undefined) {
      return [profile.latitude, profile.longitude];
    }
    return null;
  }, [searchedOrigin, profile?.latitude, profile?.longitude]);

  const { data: shown, isLoading: shownLoading } = useQuery({
    queryKey: ["entraide-helpers-shown", origin?.[0] ?? null, origin?.[1] ?? null],
    queryFn: () => loadHelpersShown(origin),
    enabled: !isAuthenticated,
    placeholderData: keepPreviousData,
  });
  const loading = needsPending || (isAuthenticated ? memberHelpersLoading : shownLoading);

  const originCity = capitalizeFirstName(searchedCity || profile?.city) || null;

  const needDistance = useCallback((need: EntraideNeed) => distanceFrom(origin, need.latitude, need.longitude), [origin]);
  const helperDistance = useCallback((helper: PublicHelper) => distanceFrom(origin, helper.latitude_approx, helper.longitude_approx), [origin]);

  const sortedNeeds = useMemo(
    () => {
      // Lot ES-S : un besoin qui dit une détresse personnelle reste entre membres connectés.
      const shown = needs.filter((need) => visibleToPublic(need, isAuthenticated));
      return origin ? sortByDistance(shown, needDistance) : shown;
    },
    [needs, origin, needDistance, isAuthenticated],
  );
  const sortedHelpers = useMemo(
    () => {
      const otherHelpers = user?.id ? helpers.filter((helper) => helper.id !== user.id) : helpers;
      // Lot E3 : celles et ceux qui disent pour quoi ils peuvent aider d'abord, puis la distance.
      return sortHelpers(otherHelpers, origin ? helperDistance : null);
    },
    [helpers, origin, helperDistance, user?.id],
  );
  const visibleHelpers = useMemo<(PublicHelper & { distance?: number | null })[]>(
    () => (isAuthenticated ? sortedHelpers.slice(0, helpersShown) : shown?.helpers ?? EMPTY_HELPERS),
    [isAuthenticated, sortedHelpers, helpersShown, shown],
  );

  // Compteurs et écussons des personnes affichées, une requête groupée chacune.
  const visibleHelperIds = useMemo(() => visibleHelpers.map((helper) => helper.id).join(","), [visibleHelpers]);
  const { data: helperExtras } = useQuery({
    queryKey: ["entraide-hub-helper-extras", visibleHelperIds],
    enabled: visibleHelperIds.length > 0,
    queryFn: async () => {
      const ids = visibleHelperIds.split(",");
      const [countsResult, badgesResult] = await Promise.all([
        supabase.from("public_help_counts").select("user_id, given_count, received_count").in("user_id", ids),
        supabase.from("profile_mission_badges" as never).select("user_id, badge_key, earned_count, last_earned_at").in("user_id", ids),
      ]);
      return {
        counts: (countsResult.data || []).map((row) => ({ user_id: row.user_id as string, given_count: row.given_count, received_count: row.received_count })),
        badges: (badgesResult.data || []) as unknown as (MissionBadgeRow & { user_id: string })[],
      };
    },
  });
  const counts = useMemo(
    () => new Map((helperExtras?.counts ?? []).map((row) => [row.user_id, { given_count: row.given_count, received_count: row.received_count }])),
    [helperExtras],
  );
  const badges = useMemo(() => {
    const grouped = new Map<string, MissionBadgeRow[]>();
    for (const row of helperExtras?.badges ?? []) grouped.set(row.user_id, [...(grouped.get(row.user_id) || []), row]);
    return grouped;
  }, [helperExtras]);

  // Lot E4 : besoins proches d'abord, les autres repliés sous « Plus loin ».
  const nearNeeds = useMemo(
    () => (origin
      ? sortedNeeds.filter((need) => { const d = needDistance(need); return d !== null && d <= NEARBY_THRESHOLD_KM; })
      : sortedNeeds.slice(0, NEEDS_SHOWN_WITHOUT_PLACE)),
    [sortedNeeds, origin, needDistance],
  );
  const farNeeds = useMemo(
    () => sortedNeeds.filter((need) => !nearNeeds.includes(need)),
    [sortedNeeds, nearNeeds],
  );
  // Lot E11 : peu de besoins proches, les autres s'affichent d'emblée sous un titre.
  const farDefaultOpen = farNeedsOpenByDefault(origin !== null, nearNeeds.length);
  const farShown = farDefaultOpen || farOpen === true;
  // Membre : on attend son profil (son lieu) avant d'afficher chiffres et besoins.
  const originPending = isAuthenticated && !profileLoaded;
  const pageLoading = loading || originPending;
  const sectorQuiet = origin !== null && !pageLoading && nearNeeds.length === 0;
  const membersNear = useMemo(() => nearHelpers(sortedHelpers, origin), [sortedHelpers, origin]);
  const nearHelpersCount = isAuthenticated ? membersNear.length : shown?.near ?? 0;
  // Lot ES1 (décision 5 du conseil du 16/11) : le chiffre affiché compte les personnes actives sur 30 jours.
  const activeHelpersCount = useMemo(() => (isAuthenticated ? countActive(membersNear) : shown?.active ?? 0), [isAuthenticated, membersNear, shown]);
  // « vous » quand la position est connue sans nom de ville.
  const placeCity = origin ? originCity || "vous" : null;
  const helpersMoreAction = !isAuthenticated ? null : helpersMore(helpersShown, nearHelpersCount, sortedHelpers.length, HELPERS_PAGE_SIZE);

  // Lot E4 : retour d'inscription depuis « Écrire à X » (?contact=<id>).
  useEffect(() => {
    const contactId = searchParams.get("contact");
    if (!contactId || !isAuthenticated || loading) return;
    const next = new URLSearchParams(searchParams);
    next.delete("contact");
    setSearchParams(next, { replace: true });
    const helper = helpers.find((row) => row.id === contactId);
    if (helper && helper.id !== user?.id) void openHelperConversation(helper, navigate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, isAuthenticated, loading, helpers]);

  const locate = async (wanted: string = city) => {
    if (wanted.trim().length < 2 || locating) return;
    setLocating(true);
    const result = await geocodeCity(wanted, "FR");
    setLocating(false);
    if (result) {
      setSearchedOrigin([result.lat, result.lng]);
      setSearchedCity(wanted.trim());
      setHelpersShown(HELPERS_FIRST_SHOWN);
      setFarOpen(null);
    }
  };

  // Lot MEN1 : la ville choisie sur la page Annonces suit jusqu'ici (?ville=).
  const carriedCity = searchParams.get("ville");
  useEffect(() => {
    if (!carriedCity) return;
    setCity(carriedCity);
    void locate(carriedCity);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [carriedCity]);

  const goNeed = () => navigate(needFormPath(isAuthenticated));
  const pickIdea = (key: EntraideIdeaKey, label: string) => {
    // Lot M1 : tile_id stable (clé de l'idée) et page d'origine du clic.
    void trackEvent("entraide_idea_tile_clicked", {
      metadata: {
        tile_id: key,
        source: typeof window !== "undefined" ? window.location.pathname : null,
        idea: key,
        authenticated: isAuthenticated,
      },
    });
    navigate(needFormPath(isAuthenticated, label));
  };
  // Lot DEP-E3 (16/12/2026) : « Proposer mon aide » ouvre la carte d'entraide (/ma-ligne) au lieu
  // de cocher une case sans rien montrer. L'enregistrement de la carte coche aussi available_for_help
  // (fonction ma-ligne). 1 023 membres avaient la case, 188 avaient écrit leur phrase.
  const goHelp = () => {
    void trackEvent("mission_can_help", { metadata: { source: "hub", action: "helper_card_opened" } });
    if (!isAuthenticated || !user?.id) {
      navigate(`/inscription?redirect=${encodeURIComponent(AIDE_HREF)}`);
      return;
    }
    navigate(AIDE_HREF);
  };


  const needState = (need: EntraideNeed): NeedRowState => {
    if (user?.id && need.user_id === user.id) return "own";
    if (myResponses.has(need.id)) return "responded";
    return "default";
  };

  const detailPath = (need: EntraideNeed) => `/petites-missions/${need.slug || need.id}`;

  const canHelp = async (need: EntraideNeed) => {
    if (!isAuthenticated || !user?.id) {
      navigate(`/inscription?redirect=${encodeURIComponent(detailPath(need))}`);
      return;
    }
    if (!canApplyMissions) {
      navigate(detailPath(need));
      return;
    }
    setConfirmFirstName(null);
    setConfirmNeed(need);
    if (need.user_id) {
      const { data } = await supabase.from("public_profiles").select("first_name").eq("id", need.user_id).maybeSingle();
      setConfirmFirstName(capitalizeFirstName((data as { first_name?: string | null } | null)?.first_name) || null);
    }
  };

  const sendCanHelp = async (need: EntraideNeed, message: string, exchangeDate: string | null = null) => {
    if (!user?.id || responding) return;
    setResponding(need.id);
    void trackEvent("mission_can_help", { metadata: { mission_id: need.id, source: "hub_list" } });
    const outcome = await respondToMission({ missionId: need.id, userId: user.id, message, exchangeDate });
    setResponding(null);
    setConfirmNeed(null);
    switch (outcome.kind) {
      case "sent":
        setMyResponses((prev) => new Set(prev).add(need.id));
        toast.success("Réponse envoyée. La personne qui demande va être prévenue.");
        break;
      case "duplicate":
        setMyResponses((prev) => new Set(prev).add(need.id));
        toast.info("Vous avez déjà proposé votre aide pour ce besoin.");
        break;
      case "closed":
        toast.error("Ce besoin est clôturé. Il accepte de nouvelles réponses plus tard.");
        break;
      case "own_mission":
        toast.info("Ce besoin est le vôtre.");
        break;
      case "account_not_active":
        toast.error("Contactez le support pour rétablir l'accès à l'entraide.");
        break;
      case "cap_reached":
        toast.info("5 personnes ont déjà proposé leur aide. Une place se libérera si l'auteur en décline une.");
        break;
      case "missing":
        toast.error("Ce besoin est introuvable.");
        break;
      default:
        toast.error("Réessayez dans un instant.");
    }
  };

  const locationField = (
    <div className="flex max-w-md gap-2">
      <Input value={city} onChange={(event) => setCity(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") void locate(); }} placeholder="Votre ville" aria-label="Votre ville" className="min-w-0" />
      <Button type="button" variant="outline" onClick={() => void locate()} disabled={locating}>{locating ? "Recherche..." : "Afficher"}</Button>
    </div>
  );

  const helpersAfter = helpersMoreAction ? (
    <Button variant="outline" className="mt-5" onClick={() => setHelpersShown(helpersMoreAction.next)}>
      {helpersMoreAction.label}
    </Button>
  ) : !isAuthenticated && shown ? (
    <HelpersSignup
      near={shown.near}
      total={shown.total}
      shownNear={shown.helpers.filter((h) => h.distance !== null && h.distance <= NEARBY_THRESHOLD_KM).length}
      shown={shown.helpers.length}
      city={placeCity}
      back={originCity ? `/petites-missions?ville=${encodeURIComponent(originCity)}` : "/petites-missions"}
    />
  ) : null;

  const lookRow = (need: EntraideNeed): "help" | "detail" =>
    isAuthenticated && canApplyMissions && needState(need) === "default" ? "help" : "detail";
  const renderNeed = (need: EntraideNeed) => (
    <NeedRow
      key={need.id}
      need={need}
      distance={needDistance(need)}
      state={needState(need)}
      pending={responding === need.id}
      onCanHelp={() => void canHelp(need)}
      look={lookPhone ? lookRow(need) : null}
    />
  );
  const lookNear = lookPhone ? nearNeeds.slice(0, lookNearShown) : nearNeeds;
  const lookNearRest = lookPhone ? nearNeeds.length - lookNear.length : 0;
  const viewToggle = lookPhone ? (
    <button type="button" onClick={() => setMapOpen(!mapOpen)} className="inline-flex min-h-11 shrink-0 items-center text-[17px] font-semibold text-primary" data-testid="entraide-look-map">
      {mapOpen ? "Voir la liste" : "Voir la carte"}
    </button>
  ) : (
    <div className="flex justify-end">
      <div className="inline-grid grid-cols-2 rounded-lg border border-border bg-muted p-1" role="group" aria-label="Affichage des résultats">
        <Button type="button" variant={!mapOpen ? "default" : "ghost"} size="sm" onClick={() => setMapOpen(false)}>Liste</Button>
        <Button type="button" variant={mapOpen ? "default" : "ghost"} size="sm" onClick={() => setMapOpen(true)}>Carte</Button>
      </div>
    </div>
  );

  return (
    <>
      <PageMeta
        title="Entraide et sorties près de chez vous | Guardiens"
        description="Coups de main entre gens du coin (potager, courses, trajets) et sorties à plusieurs (belote, balade, randonnée) près de chez vous. Guardiens est gratuit."
        path="/petites-missions"
        ready={!pageLoading}
        jsonLd={[faqSchema]}
        image={SECTION_OG_IMAGES.entraide.url}
        imageAlt={SECTION_OG_IMAGES.entraide.alt}
      />
      <div className="min-w-0 bg-background pb-24">
        <div className={HUB_SHELL}>
          {/* Lot ENT-MOB1 : fil d'Ariane visible à partir de 768 px, son JSON-LD reste servi partout. */}
          <div className="hidden md:block"><PageBreadcrumb items={[{ label: "Entraide & sorties" }]} /></div>
          {/* Lot SORT1 : sous-onglets Entraide et Sorties, quand la rubrique est ouverte. */}
          {outingsOn && <div className={HUB_TABS}><EntraideSortiesTabs active="entraide" /></div>}
          <EntraideHubIntro
            activeCount={pageLoading ? null : activeHelpersCount}
            showHelp={!isAuthenticated || (profileLoaded && profile?.available_for_help !== true)}
            onNeed={goNeed}
            onHelp={goHelp}
            statHref={lookPhone ? "" : undefined}
          >
            {/* Lot ES1 : lieu et rayon sur une ligne à toutes les largeurs ; sans lieu, la ligne ouvre le champ ville. */}
            {originPending ? null : (
              <>
                <HubSettingsLine
                  summary={origin
                    ? <>Autour <b className="font-semibold">{originCity ? ofCity(originCity) : "de votre position"}</b>{radiusKm !== null && <>, <b className="font-semibold">{radiusKm} km</b></>}</>
                    : <>Autour de <b className="font-semibold">votre ville</b></>}
                  action={placeOpen ? "Fermer" : origin ? "Changer" : "Choisir"}
                  onClick={() => setPlaceOpen((open) => !open)}
                  expanded={placeOpen}
                />
                {placeOpen && locationField}
                {placeOpen && origin && radiusKm !== null && (
                  <Link to={ALERT_SETTINGS_PATH} className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline-offset-4 hover:underline">
                    Changer le rayon des besoins reçus ({radiusKm} km)
                  </Link>
                )}
              </>
            )}
          </EntraideHubIntro>

          <HubBody
            before={!isAuthenticated && !lookPhone ? <EntraideHowItWorks /> : undefined}
            after={lookPhone ? undefined : <EntraideIdeas onPick={pickIdea} />}
            list={
          <section aria-labelledby="entraide-needs-title">
            <div className="flex items-center justify-between gap-3 sm:items-end">
              <div className="min-w-0">
                <h2 id="entraide-needs-title" className="font-heading text-xl font-semibold text-foreground sm:text-2xl">Besoins ouverts</h2>
                {placeCity && <p className="hidden text-sm text-muted-foreground sm:block">Autour {ofCity(placeCity)}</p>}
              </div>
              {viewToggle}
            </div>

            {mapOpen && (
              <div className="mt-3">
                <Suspense fallback={<div className="h-[360px] animate-pulse rounded-lg bg-muted" />}>
                  <EntraideMap needs={sortedNeeds} helpers={sortedHelpers} sectors={isAuthenticated ? undefined : shown?.sectors ?? []} focus={origin} />
                </Suspense>
              </div>
            )}

            {pageLoading ? (
              <div className="mt-5 space-y-3" aria-busy="true">{[0, 1, 2, 3].map((item) => <div key={item} className="h-[96px] animate-pulse rounded-lg bg-muted" />)}</div>
            ) : hubFailed ? (
              <LoadFailed className="mt-5" what="Les coups de main n'ont pas pu s'afficher." onRetry={() => void reloadHub()} />
            ) : mapOpen ? null : (
              <>
                {sectorQuiet ? (
                  <div className="mt-5 rounded-lg border border-border bg-card p-5">
                    <p className="font-heading text-lg font-semibold text-foreground">
                      {placeCity ? `Le fil est calme autour ${ofCity(placeCity)} aujourd'hui` : "Le fil est calme dans votre secteur aujourd'hui"}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">Votre demande sera la première du secteur. Elle part vers les personnes disponibles les plus proches, dix à la fois.</p>
                    <Button variant="outline" className="mt-3" onClick={goNeed}>Écrire ma demande</Button>
                  </div>
                ) : nearNeeds.length > 0 ? (
                  <>
                    <ul className={lookPhone ? "mt-1" : "mt-5 space-y-3"}>
                      {lookNear.map(renderNeed)}
                    </ul>
                    {lookNearRest > 0 && (
                      <button type="button" onClick={() => setLookNearShown((n) => n + LOOK_NEEDS_PAGE)} className="flex min-h-[54px] w-full items-center border-b border-border text-left text-[17px] font-semibold text-primary" data-testid="entraide-look-more">
                        {lookNearRest === 1 ? "Voir le besoin suivant" : `Voir les ${Math.min(lookNearRest, LOOK_NEEDS_PAGE)} suivants`}
                      </button>
                    )}
                  </>
                ) : (
                  <p className="mt-5 rounded-lg border border-border p-5 text-sm text-muted-foreground">Le prochain besoin apparaîtra ici. Les personnes disponibles restent visibles plus bas.</p>
                )}

                {farNeeds.length > 0 && lookPhone && !(nearNeeds.length === 0 && origin !== null) ? (
                  <LookFold
                    id="ailleurs"
                    title={origin ? "Ailleurs en France" : "Les autres besoins"}
                    sub={origin ? `${farNeeds.length === 1 ? "1 besoin" : `${farNeeds.length} besoins`}, pour qui passe par là` : (farNeeds.length === 1 ? "1 besoin ouvert en France" : `${farNeeds.length} besoins ouverts en France`)}
                  >
                    <ul>{farNeeds.map(renderNeed)}</ul>
                  </LookFold>
                ) : farNeeds.length > 0 && (
                  <div className="mt-8">
                    {farDefaultOpen ? (
                      <div>
                        <h3 className="font-heading text-lg font-semibold text-foreground">{farNeedsHeading(farNeeds.length)}</h3>
                        <p className="text-sm text-muted-foreground">Pour celles et ceux qui passent par là.</p>
                      </div>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        aria-expanded={farShown}
                        aria-controls="entraide-far-needs"
                        onClick={() => setFarOpen(!farShown)}
                        className="h-auto whitespace-normal py-2 text-left"
                      >
                        {farNeedsLabel(farNeeds.length, origin !== null)}
                      </Button>
                    )}
                    <ul id="entraide-far-needs" hidden={!farShown} className={lookPhone ? "mt-1" : "mt-3 space-y-3"}>
                      {farNeeds.map(renderNeed)}
                    </ul>
                  </div>
                )}
              </>
            )}
          </section>
            }
          />

          {lookPhone ? (
            <div className="mt-2" data-testid="entraide-look-folds">
              <LookFold id="personnes" title={nearHelpersCount === 1 ? "1 personne prête à aider" : `${nearHelpersCount} personnes prêtes à aider`} sub={placeCity && placeCity !== "vous" ? `À moins de 30 km ${ofCity(placeCity)}` : "Ce qu'elles savent faire"}>
                <section aria-labelledby="entraide-helpers-title">
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">Le pouls de la communauté</p>
            <h2 id="entraide-helpers-title" className="mt-1 font-heading text-2xl font-semibold text-foreground">{helpersSectionTitle(nearHelpersCount, placeCity)}</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Aider, c'est aussi se faire du bien.
              {profile?.available_for_help === true && (
                <>
                  {" "}Vous en faites partie :{" "}
                  <Link to="/profile?section=savoir-faire" className="font-semibold text-primary underline underline-offset-4">mettre à jour mes savoir-faire</Link>.
                </>
              )}
            </p>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {visibleHelpers.map((helper) => (
                <HelperCard
                  key={helper.id}
                  helper={helper}
                  distance={helper.distance ?? helperDistance(helper)}
                  showDistance={origin !== null}
                  counts={counts.get(helper.id) ?? null}
                  badgeRows={badges.get(helper.id) ?? []}
                />
              ))}
            </div>
            {helpersAfter}
          </section>
              </LookFold>
              {!isAuthenticated && <LookFold id="comment" title="Comment ça se passe" sub="Vous demandez, quelqu'un répond"><EntraideHowItWorks /></LookFold>}
              <LookFold id="idees" title="Une idée pour commencer" sub="Arroser le potager, faire les courses, un trajet"><EntraideIdeas onPick={pickIdea} /></LookFold>
              <EntraideProofs origin={origin} look />
              <LookFold id="loin" title="Pour aller plus loin" sub={`${HUB_ARTICLES.entraide.length} ${HUB_ARTICLES.entraide.length > 1 ? "articles" : "article"}`} last={isAuthenticated}>
                <HubWhy />
                <HubArticles articles={HUB_ARTICLES.entraide} />
              </LookFold>
              {!isAuthenticated && (
                <>
                  <LookFold id="villes" title="Dans votre ville" sub={`${MISSIONS_CITY_SLUGS.slice(0, 3).map((slug) => MISSIONS_CITIES[slug].cityName).join(", ")} et ${MISSIONS_CITY_SLUGS.length - 3} autres villes`}>
                    <nav aria-label="Entraide dans votre ville" className="text-[17px] leading-relaxed">
                      {MISSIONS_CITY_SLUGS.map((slug, index) => (
                        <span key={slug}>
                          {index > 0 && ", "}
                          <Link to={`/petites-missions/${slug}`} className="font-semibold text-primary underline-offset-4 hover:underline">{MISSIONS_CITIES[slug].cityName}</Link>
                        </span>
                      ))}
                    </nav>
                  </LookFold>
                  <LookFold id="faq" title="Questions fréquentes" sub={`${FAQ.length} questions`} last><EntraideFaq /></LookFold>
                </>
              )}
            </div>
          ) : (
            <>
          <section className="mt-14" aria-labelledby="entraide-helpers-title">
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">Le pouls de la communauté</p>
            <h2 id="entraide-helpers-title" className="mt-1 font-heading text-2xl font-semibold text-foreground">{helpersSectionTitle(nearHelpersCount, placeCity)}</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Aider, c'est aussi se faire du bien.
              {profile?.available_for_help === true && (
                <>
                  {" "}Vous en faites partie :{" "}
                  <Link to="/profile?section=savoir-faire" className="font-semibold text-primary underline underline-offset-4">mettre à jour mes savoir-faire</Link>.
                </>
              )}
            </p>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {visibleHelpers.map((helper) => (
                <HelperCard
                  key={helper.id}
                  helper={helper}
                  distance={helper.distance ?? helperDistance(helper)}
                  showDistance={origin !== null}
                  counts={counts.get(helper.id) ?? null}
                  badgeRows={badges.get(helper.id) ?? []}
                />
              ))}
            </div>
            {helpersAfter}
          </section>

          <EntraideProofs origin={origin} />

          <HubWhy />

          <HubArticles articles={HUB_ARTICLES.entraide} />

          {/* Lot SORT13 : liens par ville et questions fréquentes servent à qui arrive de l'extérieur. */}
          {!isAuthenticated && (
            <>
            <nav className="mt-10 border-y border-border py-4 text-sm text-muted-foreground" aria-label="Entraide dans votre ville">
              <span>Dans votre ville : </span>
              {MISSIONS_CITY_SLUGS.map((slug, index) => (
                <span key={slug}>
                  {index > 0 && ", "}
                  <Link to={`/petites-missions/${slug}`} className="font-semibold text-primary underline-offset-4 hover:underline">{MISSIONS_CITIES[slug].cityName}</Link>
                </span>
              ))}
            </nav>
              <EntraideFaq />
            </>
          )}
            </>
          )}
          <AssociationsTeaser className="mt-10 border-t border-border pt-8" />
          <CanHelpDialog
            open={confirmNeed !== null}
            firstName={confirmFirstName}
            needTitle={confirmNeed?.title || ""}
            needMeta={confirmNeed ? needMetaLine(confirmNeed, needDistance(confirmNeed)) : null}
            needDescription={confirmNeed ? needExcerpt(confirmNeed.description, confirmNeed.title) : null}
            detailPath={confirmNeed ? detailPath(confirmNeed) : null}
            sending={responding !== null}
            onCancel={() => setConfirmNeed(null)}
            needDateNeeded={confirmNeed?.date_needed ?? null}
            needEndDate={confirmNeed?.end_date ?? null}
            onSend={(message, exchangeDate) => { if (confirmNeed) void sendCanHelp(confirmNeed, message, exchangeDate); }}
          />
        </div>
      </div>
    </>
  );
};

export default EntraideHub;
