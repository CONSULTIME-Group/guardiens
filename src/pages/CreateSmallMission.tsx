import { clearPublishIntent, dropPublishIntentFor, rememberPublishIntent } from "@/lib/postOnboardingIntent";
import { previousPath } from "@/lib/navHistory";
import { useState, useEffect, useMemo, useRef } from "react";
import { Link, useNavigate, useSearchParams } from "@/lib/router-compat";
import { inferMissionCategory } from "@/lib/missionCategories";
import { readFormPrefill, readPublishVia } from "@/lib/formPrefill";
import { isStartedRequest } from "@/lib/arrivalDoors";
import { useTranslation } from "@/i18n/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger, DrawerClose } from "@/components/ui/drawer";
import { Calendar } from "@/components/ui/calendar";
import { format, parseISO, startOfDay } from "date-fns";
import { fr } from "date-fns/locale";
import PostalCodeCityFields from "@/components/profile/PostalCodeCityFields";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { detectContactDetails, contactDetailsMessage } from "@/lib/contactDetails";
import { useToast } from "@/hooks/use-toast";
import AlmaCoWrite from "@/components/ai/alma/AlmaCoWrite";
import { draftMissionFromPhrase } from "@/lib/alma/missionDraft";
import { cowriteEdited, trackCowrite } from "@/lib/alma/cowrite";
import { useQueryClient } from "@tanstack/react-query";
import PageMeta from "@/components/PageMeta";
import { QUESTIONS_COPY } from "@/lib/communityQuestions";
import { useAccessLevel, MIN_COMPLETION_TO_APPLY } from "@/hooks/useAccessLevel";
import { canPublishSmallMission, shouldNudgeProfileCompletion } from "@/lib/missionPublishAccess";
import MissionPhotoUpload from "@/components/missions/MissionPhotoUpload";
import { geocodeCity } from "@/lib/geocode";
import { CHILD_CARE_EXCLUDED_MESSAGE, CHILD_CARE_EXCLUDED_TITLE, isChildCareRequest } from "@/lib/missionChildCare";
import { isHomeworkHelpRequest } from "@/lib/missionHomework";
import HomeworkConditionsNote from "@/components/missions/HomeworkConditionsNote";
import { automatedRetentionNotice } from "@/lib/moderation";

// Lot J2c : un besoin retenu par un filtre automatique dit la vérification
// automatique, la règle en cause et l'examen humain sur demande (CGU 14.5).
const MONEY_RETENTION = automatedRetentionNotice("mission", {
  rule: "payment",
  facts: "votre texte mentionne de l'argent, alors que l'entraide s'échange service contre service",
});
const CHILD_CARE_RETENTION = `${CHILD_CARE_EXCLUDED_MESSAGE} ${automatedRetentionNotice("mission", {
  rule: "child_care",
  facts: "votre texte décrit une garde d'enfants",
})}`;
import { MISSION_PLACE_NOT_FOUND, officialPostalCentre, resolveMissionCoords, type Coords } from "@/lib/missionPlace";
import { trackFirstAction, trackEvent } from "@/lib/analytics";
import { recordMissionCreatedAttribution } from "@/lib/campaignAttribution";
import {
  sitLikeSignals,
  rehomingSignals,
  selfOfferSitterSignals,
  moneyWordingSignals,
  hasMoneyMention,
  writeSitPrefill,
} from "@/lib/missionContentGuards";
import {
  looksLikeMultiDaySit,
} from "@/lib/missionSitRedirect";
import {
  SIT_MODE_QUESTION_TITLE,
  SIT_MODE_OPTIONS,
  AT_HELPER_NOTE,
  SIT_MODE_AT_HOME_TITLE,
  SIT_MODE_AT_HOME_TEXT,
  SIT_MODE_PRIMARY,
  SIT_MODE_SECONDARY,
  type MissionSitMode,
  isMissionSitMode,
  shouldAskSitMode,
  reportsSitLike,
  sitCreateUrl,
  sitPrefillNote,
} from "@/lib/missionSitMode";
import { waveAudienceMessage } from "@/lib/missionAudienceMessage";
import { NEED_CHIP_PREFIX, NEED_DESC_MIN, NEED_DESC_OK, NEED_STEP2_LEAD, NEED_STEP2_TITLE, NEED_STEP_LABELS, applyChipPrefix, chipPrefixOf, needAudienceTitle, ownTitleText, placeFromProfile } from "@/lib/depEntraide";
import { useMyProfile } from "@/lib/myProfile";
import { useHideBottomNav } from "@/components/layout/ChromeVisibility";
import { AlertCircle, ChevronLeft, CalendarIcon, Check, MapPin } from "lucide-react";
import { isLookOn, pinceauProps } from "@/lib/lookPreview";
import { useIsMobile } from "@/hooks/use-mobile";
import type { MissionCategory } from "@/lib/missionCategories";
import { sanitizeUserTitle } from "@/lib/sanitizeTitle";
import { stripEmojis } from "@/lib/stripEmojis";
import { EXCHANGE_OFFER_MAX, EXCHANGE_SUGGESTIONS, FIXED_EXCHANGE_OFFER, composeExchangeOffer } from "@/lib/entraideExchange";
import { publishedReachLine } from "@/lib/entraideCopy";
import { avatarImageUrl } from "@/lib/storageImage";

import IdentityRecommendedHint from "@/components/missions/IdentityRecommendedHint";
import {
  categoryDescHelp,
  categoryTitleExample,

} from "@/lib/missionCategoryCopy";
import { durationMismatch, DURATION_LABEL } from "@/lib/missionDurationCoherence";

/** Longueurs minimales pour éviter les annonces vides ou illisibles. */
const MIN_TITLE_LEN = 10;
/** Lot ARR1 : étape 2 d'une demande commencée à l'arrivée. */
const NEED_STARTED_TITLE = "Votre demande est déjà commencée";
const NEED_STARTED_LEAD = "Adaptez-la avec vos mots, puis continuez.";
/** Lot DEP-E1 : deux lignes suffisent (60 caractères avant). */
const MIN_DESC_LEN = NEED_DESC_MIN;
const MAX_TITLE_LEN = 100;
const MAX_DESCRIPTION_PREFILL = 1000;

/**
 * Lot LIS6 (14/12/2026, maquette « Coup de main · après » du canevas v5, « Oui » de Jérémie) :
 * au téléphone avec l'allure, l'étape 1 tient en une question, un champ et des pastilles de sujet.
 */
export const LOOK_NEED_TITLE = "De quoi avez-vous besoin\u00a0?";
export const LOOK_NEED_LEAD = "Une phrase suffit. Les membres près de chez vous la reçoivent.";
export const LOOK_NEED_ALMA = "Alma peut l'écrire avec vous";
export const LOOK_NEED_CHIPS: { label: string; category: MissionCategory }[] = [
  { label: "Jardin", category: "garden" },
  { label: "Courses", category: "errand" },
  { label: "Trajet", category: "transport" },
  { label: "Animaux", category: "animals" },
  { label: "Bricolage", category: "house" },
  { label: "Jeux", category: "company" },
];

/**
 * Lot DEP-E1 : au téléphone avec l'allure, l'avancement vit dans la page, sous le retour.
 * La barre collante passait sous l'en-tête et cachait « Étape précédente ».
 */
const LookStepper = ({ current, total }: { current: number; total: number }) => (
  <div className="flex flex-col gap-2" data-testid="need-look-stepper">
    <div className="flex gap-1.5" aria-hidden="true">
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={cn("h-[5px] flex-1 rounded-full", i < current ? "bg-primary" : "bg-muted")} />
      ))}
    </div>
    <p className="m-0 text-[15px] text-muted-foreground">{current} sur {total} · {STEP_LABELS[current - 1]}</p>
  </div>
);

/* ── Stepper progress bar ── */
const STEP_LABELS = NEED_STEP_LABELS;

const StepperBar = ({ current, total }: { current: number; total: number }) => (
  <div className="sticky top-12 md:top-0 z-30 bg-background/95 backdrop-blur border-b border-border px-4 py-3">
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-muted-foreground">
          Étape {current} / {total}
        </span>
        <span className="text-xs text-muted-foreground">
          {STEP_LABELS[current - 1]}
        </span>
      </div>
      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
        <div
          className="h-full bg-primary rounded-full transition-all duration-300"
          style={{ width: `${(current / total) * 100}%` }}
        />
      </div>
    </div>
  </div>
);


const CreateSmallMission = () => {
  const { user, switchRole } = useAuth();
  const navigate = useNavigate();
  // Lot J1 : la demande en cours devient l'intention à reprendre après un détour.
  useEffect(() => { rememberPublishIntent(`${window.location.pathname}${window.location.search}`); }, []);
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const tp = (k: string, opts?: any) => t(`create_mission_page.${k}`, opts) as string;
  const { profileCompletion, identityRecommended, loading: accessLoading } = useAccessLevel();
  // Décision produit : publier une demande ou une offre ne dépend d'aucun taux
  // de complétion. Seul prérequis, être connecté. Le seuil de 40 % reste exigé
  // pour répondre au coup de main de quelqu'un d'autre (SmallMissionDetail).
  const canPublish = canPublishSmallMission(!!user);
  // Lot J1 : le lien « Compléter mon profil » affiché pendant la saisie
  // faisait quitter le formulaire (cas du 28/09). Il n'apparaît plus avant
  // la publication : l'onboarding est proposé après.
  const showCompletionNudge = false && !accessLoading && canPublish && shouldNudgeProfileCompletion(profileCompletion);

  

  // Les huit catégories viennent de la source unique : un seul libellé partout.

  const DURATIONS = useMemo(() => [
    { value: "1-2h", label: tp("dur_1_2h") },
    { value: "half_day", label: tp("dur_half_day") },
    { value: "several", label: tp("dur_several") },
    { value: "weekend", label: tp("dur_weekend") },
  ], [t]);

  const lookPhone = useIsMobile() && isLookOn();
  // Lot DEP-E1 : la barre du bas de l'espace membre se retire pendant les trois étapes (comme l'avis, FIN2b).
  useHideBottomNav(lookPhone);
  const [almaOpen, setAlmaOpen] = useState(false);
  // Nouveau modèle d'entraide : un besoin, dix personnes du coin, un « je peux ».
  // Les offres ne se publient plus, elles vivent sur le profil.
  const missionType = "besoin" as const;
  // Plus de catégorie choisie : le besoin s'écrit en clair, la proximité fait le reste.
  // Lot E6 : la catégorie est déduite du texte (visuels, filtres, invitations).
  // Déclarée après title et description, voir plus bas.
  const [photoTouched, setPhotoTouched] = useState(false);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);
  // Échappatoire après un échec d'envoi : la photo reste une exigence forte,
  // jamais un cul-de-sac qui rendrait une offre impubliable.
  const [photoWaived, setPhotoWaived] = useState(false);
  // Lot J2-A : titre et description préremplis par Alma, relus avant publication.
  const prefill = useMemo(() => readFormPrefill(searchParams, { titleMax: MAX_TITLE_LEN, descriptionMax: MAX_DESCRIPTION_PREFILL }), []); // eslint-disable-line react-hooks/exhaustive-deps
  // Lot A3 : besoin ouvert depuis Alma (?via=alma), repris à la publication.
  const publishVia = useMemo(() => readPublishVia(searchParams), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [title, setTitle] = useState(() => prefill.title);
  const [titleTouched, setTitleTouched] = useState(false);
  const [description, setDescription] = useState(() => prefill.description);
  // Lot ALMA2 : brouillon d'Alma posé dans le formulaire, pour mesurer la publication.
  const almaMissionDraftRef = useRef<{ title: string; description: string } | null>(null);
  // Lot LIS6 : une pastille de sujet choisie l'emporte sur la catégorie déduite du texte.
  const [pickedCategory, setPickedCategory] = useState<MissionCategory | null>(null);
  const category = useMemo(() => pickedCategory ?? inferMissionCategory(title, description), [pickedCategory, title, description]);
  const [descTouched, setDescTouched] = useState(false);
  // Lot ARR1 : demande déjà écrite depuis le parcours d'arrivée, ouverte à l'étape 2, besoin et détail relus ensemble.
  const started = useMemo(() => isStartedRequest(searchParams, prefill.title, prefill.description, { title: MIN_TITLE_LEN, description: MIN_DESC_LEN }), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [step, setStep] = useState(started ? 2 : 1);
  // Lot E18 (décision de Jérémie du 25/10/2026) : ligne facultative
  // « En retour, je propose », suggestions à toucher et texte libre, stockée
  // dans small_missions.exchange_offer. Vide : la fiche affiche la ligne
  // « ce que je propose volontiers » de l'auteur, sinon la phrase fixe.
  const [exchangeChips, setExchangeChips] = useState<string[]>([]);
  const [exchangeFree, setExchangeFree] = useState("");
  const toggleExchangeChip = (label: string) =>
    setExchangeChips((prev) => (prev.includes(label) ? prev.filter((c) => c !== label) : [...prev, label]));
  const exchangeOffer = useMemo(() => composeExchangeOffer(exchangeChips, exchangeFree), [exchangeChips, exchangeFree]);
  const exchangeMoney = useMemo(() => hasMoneyMention(null, null, exchangeFree), [exchangeFree]);
  const [placeTouched, setPlaceTouched] = useState(false);
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  // Lot DEP-E1 : la commune du profil est reprise ; « Modifier » rouvre les champs.
  const { data: myProfile } = useMyProfile(user?.id);
  const [placeEditing, setPlaceEditing] = useState(false);
  const [placeFromProfileUsed, setPlaceFromProfileUsed] = useState(false);
  useEffect(() => {
    if (placeFromProfileUsed || city || postalCode) return;
    const place = placeFromProfile(myProfile as Parameters<typeof placeFromProfile>[0]);
    if (!place) return;
    setCity(place.city);
    setPostalCode(place.postalCode);
    setPlaceFromProfileUsed(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [myProfile]);
  /** Lot E10 : centre de la commune choisie par le code postal. */
  const [placeCoords, setPlaceCoords] = useState<Coords | null>(null);
  const [dateNeeded, setDateNeeded] = useState("");
  const [endDate, setEndDate] = useState("");
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [endCalendarOpen, setEndCalendarOpen] = useState(false);
  const [duration, setDuration] = useState("");
  const [petSpecies, setPetSpecies] = useState("");
  const [petSize, setPetSize] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [photos, setPhotos] = useState<string[]>([]);
  // Les exemples explicites de la home peuvent initialiser le titre. Le membre
  // conserve la main sur chaque mot et sur la publication.

  // Hauteur réelle de la barre d'action fixe, exposée en variable CSS pour que
  // le conteneur défilant réserve exactement l'espace des couches fixes
  // (barre d'action plus barre de navigation basse). Sans cela, les derniers
  // contrôles du formulaire restent sous la barre en fin de défilement.
  const actionBarRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = actionBarRef.current;
    if (!el || typeof window === "undefined") return;
    const apply = () => {
      const h = Math.round(el.getBoundingClientRect().height);
      document.documentElement.style.setProperty("--mission-action-bar-h", `${h}px`);
    };
    apply();
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(apply);
      ro.observe(el);
    }
    window.addEventListener("resize", apply);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", apply);
      document.documentElement.style.removeProperty("--mission-action-bar-h");
    };
    // L'élément référencé est stable dès le montage : une seule mesure,
    // l'observateur fait le reste. Sans dépendances, l'effet se
    // réenregistrait à chaque frappe dans le formulaire.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Le titre reçoit le focus à l'ouverture, sauf sur mobile où le clavier
  // masquerait aussitôt la question posée.
  const titleRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const isDesktop = window.matchMedia?.("(min-width: 768px)")?.matches;
    if (isDesktop) titleRef.current?.focus();
  }, []);



  // Attrition composer : 5 events (opened / step1_completed / field_abandoned / submitted / abandoned)
  const submittedRef = useRef(false);
  // Miroirs par ref : le nettoyage de l'effet ne lit jamais les valeurs
  // capturées au montage (étape 1, titre vide), toujours l'état réel au
  // moment de l'abandon.
  const stepRef = useRef(step);
  stepRef.current = step;
  const titleLenRef = useRef(title.trim().length);
  titleLenRef.current = title.trim().length;
  const descLenRef = useRef(description.trim().length);
  descLenRef.current = description.trim().length;
  useEffect(() => {
    // Lot M2 : page d'origine et titre prérempli, pour lire les sorties rapides.
    const from = previousPath(window.location.pathname);
    try { trackEvent("mission_composer_opened", { metadata: { type: missionType, from, prefilled: !!prefill.title, started } }); } catch {}
    return () => {
      if (!submittedRef.current) {
        const titleLen = titleLenRef.current;
        try { trackEvent("mission_composer_abandoned", { metadata: { last_step: stepRef.current, has_title: titleLen > 0, title_len: titleLen, from } }); } catch {}
        // Lot M2 : rien d'écrit, l'intention de publication tombe.
        if (titleLen === 0 && descLenRef.current === 0) dropPublishIntentFor("/petites-missions/creer");
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTitleBlur = () => {
    setTitleTouched(true);
    if (title.trim().length > 0 && title.trim().length < MIN_TITLE_LEN) {
      try { trackEvent("mission_composer_field_abandoned", { metadata: { field: "title", length: title.trim().length } }); } catch {}
    }
  };
  const handleDescBlur = () => {
    setDescTouched(true);
    if (description.trim().length > 0 && description.trim().length < MIN_DESC_LEN) {
      try { trackEvent("mission_composer_field_abandoned", { metadata: { field: "description", length: description.trim().length } }); } catch {}
    }
  };

  /** La photo illustre le besoin, elle ne conditionne jamais sa publication. */
  const photoRequiredByRule = false;
  const photoRequired = photoRequiredByRule && !photoWaived;

  /** Étape 1 : une seule question, le titre. */
  // Lot DEP-E1 : le début posé par une pastille ne compte pas, la personne écrit la suite.
  const titleOwnLength = ownTitleText(title).length;
  const titleHasPrefix = chipPrefixOf(title) !== null;
  const titleLength = titleHasPrefix ? titleOwnLength : title.trim().length;
  const step1Valid = titleLength >= MIN_TITLE_LEN;

  /** Étape 2 : le détail, une seule question, la description. */
  const step2Valid = description.trim().length >= MIN_DESC_LEN;

  /**
   * Champs obligatoires, avec l'étape qui les porte. Source unique du toast,
   * du défilement et du renvoi vers la bonne des trois étapes.
   */
  const requiredFields = (): { id: string; label: string; step: number; invalid: boolean }[] => [
    { id: "mission-field-title", label: "Titre", step: 1, invalid: titleLength < MIN_TITLE_LEN },
    { id: "mission-field-description", label: "Description", step: 2, invalid: description.trim().length < MIN_DESC_LEN },
    { id: "mission-field-photo", label: "Photo", step: 3, invalid: photoRequired && photos.length === 0 },
    { id: "mission-field-place", label: "Ville", step: 3, invalid: !city.trim() },
    { id: "mission-field-place", label: "Code postal", step: 3, invalid: !postalCode.trim() },
  ];

  const touchStep = (s: number) => {
    if (s === 1) setTitleTouched(true);
    if (s === 2) { setDescTouched(true); }
    if (s === 3) { setPhotoTouched(true); setPlaceTouched(true); }
  };

  /**
   * Signale les champs manquants : même toast nommant les champs, même
   * défilement vers le premier champ en défaut, et renvoi vers son étape.
   */
  const reportMissing = (missing: { id: string; label: string; step: number }[]) => {
    if (missing.length === 0) return;
    toast({
      title: missing.length > 1 ? "Champs manquants" : "Champ manquant",
      description: `À compléter : ${missing.map((f) => f.label).join(", ")}.`,
      variant: "destructive",
    });
    const first = missing[0];
    touchStep(first.step);
    setStep(first.step);
    if (typeof document !== "undefined") {
      window.setTimeout(() => {
        document.getElementById(first.id)?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 50);
    }
  };

  const handleNextStep = () => {
    touchStep(step);
    if (step === 1) {
      if (step1Valid) {
        setStep(2);
        try { trackEvent("mission_composer_step1_completed"); } catch {}
        return;
      }
      // Titre présent mais trop court : le problème n'est pas un champ
      // manquant, c'est la longueur. Le toast le dit explicitement.
      if (titleLength > 0 || titleHasPrefix) {
        toast({
          title: "Titre trop court",
          description: titleHasPrefix
            ? "Finissez la phrase : ce qu'il y a à faire, et quand."
            : `Votre titre fait ${title.trim().length} caractères sur les ${MIN_TITLE_LEN} attendus. Précisez l'objet ou le moment.`,
          variant: "destructive",
        });
        window.setTimeout(() => {
          document.getElementById("mission-field-title")?.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 50);
        return;
      }
      reportMissing(requiredFields().filter((f) => f.step === 1 && f.invalid));
      return;
    }
    if (photoUploading) {
      toast({ title: tp("photo_uploading") });
      return;
    }
    if (!step1Valid) {
      // Lot ARR1 : le besoin se corrige ici, sans retour à l'étape 1.
      document.getElementById("mission-field-title")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (step2Valid) {
      setStep(3);
      try { trackEvent("mission_composer_step2_completed"); } catch {}
      return;
    }
    reportMissing(requiredFields().filter((f) => f.step === 2 && f.invalid));
  };


  /**
   * Garde-fous éditoriaux, recalculés à chaque frappe :
   * une mission qui ressemble à une garde d'animaux est invitée vers
   * /sits/create (canal dédié), une cession ou adoption d'animaux est
   * signalée à la modération. Jamais bloquant.
   */
  const sitLike = useMemo(() => sitLikeSignals(title, description), [title, description]);
  /** Garde de plusieurs jours : la question s'ouvre, la personne décide. */
  const multiDaySit = useMemo(
    () => missionType === "besoin" && looksLikeMultiDaySit(title, description, dateNeeded, endDate),
    [missionType, title, description, dateNeeded, endDate],
  );
  /** Lot E9 : la question s'ouvre aussi pour tout besoin qui parle d'animaux. */
  const titleCategory = useMemo(() => inferMissionCategory(title), [title]);
  const askSitMode = useMemo(
    () => shouldAskSitMode({ missionType, multiDay: multiDaySit, titleCategory, sitLike: !!sitLike }),
    [missionType, multiDaySit, titleCategory, sitLike],
  );
  const [sitMode, setSitMode] = useState<MissionSitMode | null>(() => {
    const mode = started ? searchParams.get("deroulement") : null;
    return isMissionSitMode(mode) ? mode : null;
  });
  // Question refermée par une modification du texte : le choix repart de zéro.
  useEffect(() => {
    if (!askSitMode) setSitMode(null);
  }, [askSitMode]);
  const [sitHomeStayConfirmed, setSitHomeStayConfirmed] = useState(false);
  const rehoming = useMemo(() => rehomingSignals(title, description), [title, description]);
  /**
   * Lot LIS10 (14/12/2026, décision de Jérémie) : une personne qui se propose comme gardienne
   * n'a pas besoin de publier un besoin, son profil de gardien suffit. Le formulaire l'y oriente
   * et ne publie pas ; modifier le texte lève l'orientation.
   */
  const selfOffer = useMemo(
    () => (missionType === "besoin" ? selfOfferSitterSignals(title, description) : null),
    [missionType, title, description],
  );
  const goSitterProfile = () => {
    void trackEvent("mission_self_offer_redirected", { metadata: { step } });
    switchRole("sitter", "autre");
    navigate("/profile");
  };
  const moneyWording = useMemo(
    () => moneyWordingSignals(title, description),
    [title, description],
  );
  // Lot J2d : conditions de l'aide aux devoirs (CGU 7.4), encadré non bloquant.
  const homeworkHelp = useMemo(
    () => isHomeworkHelpRequest(title, description),
    [title, description],
  );

  /**
   * Cohérence période / durée déclarée. Explicite, jamais bloquant : on
   * propose la durée cohérente, la personne décide.
   */
  const durationIssue = useMemo(
    () => durationMismatch(duration, dateNeeded, endDate),
    [duration, dateNeeded, endDate],
  );

  // Volume d'audience : combien de personnes seront prévenues à la publication.
  const [audienceCount, setAudienceCount] = useState<number | null>(null);
  useEffect(() => {
    if (step !== 3 || !city.trim()) {
      setAudienceCount(null);
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const coords = await resolveMissionCoords(
          { fieldCoords: placeCoords, postalCode, city },
          (query, country) => geocodeCity(query, country),
          officialPostalCentre,
        );
        if (cancelled || !coords) return;
        // Même fonction et même rayon que la vague : mission_wave_audience
        // côté moteur, mission_wave_audience_preview côté formulaire, filtres
        // identiques (available_for_help, compte actif, opt-in, rayon déclaré).
        const { data } = await supabase.rpc("mission_wave_audience_preview" as any, {
          p_lat: coords.lat,
          p_lng: coords.lng,
        });
        if (!cancelled) setAudienceCount(typeof data === "number" ? data : null);
      } catch {
        if (!cancelled) setAudienceCount(null);
      }
    }, 600);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [step, city, postalCode, placeCoords]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (selfOffer) return;
    if (hasMoneyMention(null, null, exchangeOffer)) {
      toast({ title: "Ici, on s'échange des services", description: MONEY_RETENTION, variant: "destructive" });
      setStep(2);
      return;
    }
    if (submitting) return;
    if (askSitMode && !isMissionSitMode(sitMode)) {
      toast({
        title: SIT_MODE_QUESTION_TITLE,
        description: "Choisissez le déroulement qui correspond, puis publiez.",
        variant: "destructive",
      });
      if (typeof document !== "undefined") {
        window.setTimeout(() => {
          document.getElementById("sit-mode-question")?.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 50);
      }
      return;
    }
    const missing = requiredFields().filter((f) => f.invalid);
    if (missing.length > 0) {
      reportMissing(missing);
      return;
    }

    await performSubmit();
  };

  const performSubmit = async () => {
    if (!user) return;

    // L'entraide s'échange service contre service : aucune mention d'argent,
    // sur aucun des trois champs libres. Miroir du trigger base.
    if (hasMoneyMention(title, description, exchangeOffer)) {
      toast({
        title: "Ici, on s'échange des services",
        description: MONEY_RETENTION,
        variant: "destructive",
      });
      setStep(2);
      setDescTouched(true);
      return;
    }

    // Lot E12 : la garde d'enfants est exclue de l'Entraide (CGU 7).
    if (isChildCareRequest(title, description)) {
      toast({ title: CHILD_CARE_EXCLUDED_TITLE, description: CHILD_CARE_RETENTION, variant: "destructive" });
      setStep(2);
      setDescTouched(true);
      return;
    }

    // Une annonce d'entraide est une page publique indexable : les coordonnées
    // personnelles y sont bloquantes, contrairement à la messagerie privée.
    const contactKinds = detectContactDetails(`${title}\n${description}`);
    if (contactKinds.length > 0) {
      toast({
        title: "Coordonnées détectées",
        description: automatedRetentionNotice("mission", {
          rule: "contact_details",
          facts: contactDetailsMessage(contactKinds),
        }),
        variant: "destructive",
      });
      try {
        await supabase.rpc("report_contact_details_attempt" as any, {
          _context: "small_mission_create",
          _kinds: contactKinds,
          _excerpt: `${title}\n${description}`.slice(0, 500),
        });
      } catch {
        // Signal non bloquant : l'essentiel est le refus de publication.
      }
      setStep(2);
      setDescTouched(true);
      return;
    }

    setSubmitting(true);
    // Lot E10 : sans lieu situé, personne ne serait prévenu ; on demande la commune.
    const coords = await resolveMissionCoords(
      { fieldCoords: placeCoords, postalCode, city },
      (query, country) => geocodeCity(query, country),
      officialPostalCentre,
    );
    if (!coords) {
      setSubmitting(false);
      toast({ title: "Commune à préciser", description: MISSION_PLACE_NOT_FOUND, variant: "destructive" });
      setStep(3);
      setPlaceTouched(true);
      window.setTimeout(() => {
        document.getElementById("mission-field-place")?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 50);
      return;
    }

    const cleanTitle = stripEmojis(sanitizeUserTitle(title) || title.trim());
    const cleanDescription = stripEmojis(description);
    const cleanExchange = stripEmojis(exchangeOffer).trim();

    const { data: inserted, error } = await supabase.from("small_missions").insert({
      user_id: user.id,
      title: cleanTitle,
      description: cleanDescription,
      category: category as any,
      mission_type: missionType,
      exchange_offer: cleanExchange,
      city: city.trim(),
      postal_code: postalCode.trim(),
      date_needed: dateNeeded || null,
      end_date: endDate || null,
      duration_estimate: duration || null,
      sit_mode: askSitMode && sitMode ? sitMode : null,
      pet_species: petSpecies || null,
      pet_size: petSize || null,
      photos,
      latitude: coords?.lat ?? null,
      longitude: coords?.lng ?? null,
    } as any).select("id, slug").maybeSingle();

    setSubmitting(false);
    if (error) {
      const hint = (error as any)?.hint || "";
      const msg = String(error.message || "");
      if (hint === "money_in_mutual_aid" || msg.includes("money_in_mutual_aid")) {
        toast({
          title: "Ici, on s'échange des services",
          description: MONEY_RETENTION,
          variant: "destructive",
        });
        setStep(2);
        return;
      }
      if (hint === "account_not_active" || msg.includes("account_not_active")) {
        toast({ title: "Compte non actif", description: "Contactez le support pour rétablir l'accès à l'entraide.", variant: "destructive" });
        return;
      }
      // Lot E12 : la base refuse aussi un besoin de garde d'enfants.
      if (hint === "child_care_in_mutual_aid" || msg.includes("child_care_in_mutual_aid")) {
        toast({ title: CHILD_CARE_EXCLUDED_TITLE, description: CHILD_CARE_RETENTION, variant: "destructive" });
        setStep(2);
        return;
      }
      // Lot X3b (C-09) : la base refuse aussi un besoin sans lieu situé.
      if (hint === "mission_place_missing" || msg.includes("mission_place_missing")) {
        toast({ title: "Commune à préciser", description: MISSION_PLACE_NOT_FOUND, variant: "destructive" });
        setStep(3);
        setPlaceTouched(true);
        return;
      }
      if (hint === "duplicate_small_mission" || msg.includes("duplicate_small_mission")) {
        toast({
          title: "Ce besoin est déjà en ligne",
          description: error.message,
          variant: "destructive",
        });
        setStep(1);
        setTitleTouched(true);
        return;
      }

      toast({ title: tp("toast_error_title"), description: error.message, variant: "destructive" });
      return;
    }
    try { await trackFirstAction("mission_created", { category, mission_type: missionType }); } catch {}
    const almaMissionDraft = almaMissionDraftRef.current;
    if (almaMissionDraft) {
      trackCowrite("sent", "besoin", {
        mission_id: inserted?.id ?? null,
        edited: cowriteEdited(almaMissionDraft.title, title) || cowriteEdited(almaMissionDraft.description, description),
      });
      almaMissionDraftRef.current = null;
    }
    if (typeof profileCompletion === "number" && profileCompletion < MIN_COMPLETION_TO_APPLY) {
      try { await trackEvent("mission_created_incomplete_profile", { metadata: { profile_completion: profileCompletion, mission_id: inserted?.id ?? null } }); } catch {}
    }
    if (inserted?.id) { try { await recordMissionCreatedAttribution(inserted.id); } catch {} }
    // Première vague : les dix personnes disponibles les plus proches sont
    // prévenues tout de suite, sauf la nuit où l'envoi part au matin.
    if (inserted?.id) {
      try {
        await supabase.functions.invoke("notify-mission-wave", { body: { mission_id: inserted.id } });
      } catch {
        // L'envoi est repris au passage horaire suivant : jamais bloquant.
      }
    }
    // Signaux admin éditoriaux : non bloquants, idempotents côté base.
    if (inserted?.id && (sitLike || rehoming)) {
      const mid = inserted.id;
      const metaBase = { title: cleanTitle, city: city.trim() };
      const rpc = (supabase.rpc as any).bind(supabase);
      if (sitLike && reportsSitLike(true, sitMode)) {
        rpc("report_mission_content_signal", {
          _mission_id: mid,
          _signal_type: "sit_like_mission",
          _metadata: { ...metaBase, reason: sitLike.matched.join(" + ") },
        }).then(({ error }: any) => { if (error) console.warn("signal sit_like_mission", error); });
      }
      if (rehoming) {
        rpc("report_mission_content_signal", {
          _mission_id: mid,
          _signal_type: "animal_rehoming_listing",
          _metadata: { ...metaBase, reason: rehoming.matched.join(" + ") },
        }).then(({ error }: any) => { if (error) console.warn("signal animal_rehoming_listing", error); });
        toast({
          title: "Besoin transmis pour relecture",
          description: "Notre équipe va relire votre besoin : la cession et l'adoption d'animaux passent par les associations.",
        });
      }
    }
    await queryClient.invalidateQueries({ queryKey: ["small-missions-all"] });
    submittedRef.current = true;
    try { trackEvent("mission_composer_submitted", { metadata: { mission_id: inserted?.id, category, mission_type: missionType, via: publishVia } }); } catch {}
    // Lot E18 (n° 28) : texte vrai, la première vague part tout de suite.
    toast({ title: tp("toast_published_title"), description: publishedReachLine(audienceCount), duration: 4000 });
    const insertedAny = inserted as any;
    clearPublishIntent();
    navigate(
      insertedAny?.id ? `/petites-missions/${insertedAny.slug || insertedAny.id}?published=1` : "/petites-missions",
      { state: { waveAudience: audienceCount } },
    );
  };

  return (
    <>
      <PageMeta
        title={tp("meta_title_need")}
        description={tp("meta_description")}
      />

      {(accessLoading || canPublish) && !lookPhone && (
        <StepperBar current={step} total={3} />
      )}

      <main
        id="main-content"
        className="max-w-2xl mx-auto px-4 py-6 space-y-5 md:pb-36"
        style={{
          // Réserve la hauteur cumulée des couches fixes, plus une marge de
          // confort, pour qu'aucun contrôle ne finisse sous la barre d'action.
          paddingBottom:
            "calc(var(--mission-action-bar-h, 4.5rem) + var(--bottom-nav-h, 4rem) + 2rem)",
        }}
      >
        <button
          type="button"
          onClick={() => (step === 1 ? navigate("/petites-missions") : setStep(step - 1))}
          className={lookPhone
            ? "-ml-2 flex min-h-[48px] items-center gap-1 px-2 text-[17px] font-semibold text-foreground"
            : "flex items-center gap-1 min-h-[44px] text-sm text-foreground/60 hover:text-foreground transition-colors -ml-1"}
          data-testid="mission-back"
        >
          <ChevronLeft className={lookPhone ? "h-6 w-6" : "h-4 w-4"} />
          {step === 1 ? (lookPhone ? "Entraide" : tp("back")) : "Étape précédente"}
        </button>
        {lookPhone && (accessLoading || canPublish) && <LookStepper current={step} total={3} />}


        {showCompletionNudge && (
          <div className="rounded-xl border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
            <p>
              Un profil complet reçoit plus de réponses : ajoutez une photo et quelques mots sur vous.
            </p>
            <Link to="/profile" className="mt-1 inline-block font-medium text-primary hover:underline">
              Compléter mon profil
            </Link>
          </div>
        )}

        {(accessLoading || canPublish) && (
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* ── ÉTAPE 1 au téléphone, allure « pinceau » (lot LIS6) ── */}
            {step === 1 && lookPhone && (
              <div className="flex flex-col gap-4" data-testid="need-step1-look">
                <div className="flex flex-col gap-2">
                  <h1 className="m-0 font-heading text-[28px] font-semibold leading-tight text-foreground">
                    {LOOK_NEED_TITLE}
                  </h1>
                  <p className="m-0 text-[17px] leading-relaxed text-muted-foreground">{LOOK_NEED_LEAD}</p>
                </div>
                <div className="flex flex-col gap-2">
                  <p className="m-0 text-[16px] font-semibold text-foreground">C'est plutôt…</p>
                  <div className="flex flex-wrap gap-2" role="group" aria-label="Sujet du coup de main">
                    {LOOK_NEED_CHIPS.map((chip) => {
                      const on = pickedCategory === chip.category;
                      return (
                        <button
                          key={chip.label}
                          type="button"
                          aria-pressed={on}
                          onClick={() => {
                            // Lot DEP-E1 : la pastille écrit le début de la phrase et y pose le curseur.
                            setPickedCategory(on ? null : chip.category);
                            const next = applyChipPrefix(title, on ? null : chip.label);
                            setTitle(next);
                            try { void trackEvent("need_chip_prefix", { metadata: { chip: chip.label, on: !on } }); } catch {}
                            window.setTimeout(() => {
                              const el = titleRef.current as unknown as HTMLTextAreaElement | null;
                              if (!el) return;
                              el.focus();
                              el.setSelectionRange(next.length, next.length);
                            }, 0);
                          }}
                          className={cn(
                            "inline-flex min-h-[48px] items-center rounded-full border px-4 text-[16px] font-medium",
                            on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground",
                          )}
                        >
                          {chip.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div id="mission-field-title" className="flex flex-col gap-2">
                  <label htmlFor="mission-title-input" className="text-[16px] font-semibold text-foreground">Votre phrase</label>
                  <Textarea
                    id="mission-title-input"
                    ref={titleRef as any}
                    value={title}
                    onChange={(e) => setTitle(e.target.value.replace(/\n/g, " "))}
                    onBlur={handleTitleBlur}
                    placeholder={categoryTitleExample(category, missionType)}
                    maxLength={120}
                    rows={3}
                    className="mt-1 resize-none text-[17px]"
                  />
                  {titleHasPrefix && titleLength < MIN_TITLE_LEN ? (
                    <p className="m-0 text-[15px] text-primary" data-testid="need-chip-hint">Le début est écrit, finissez la phrase à votre façon.</p>
                  ) : (titleTouched || title.trim().length > 0) && titleLength < MIN_TITLE_LEN && (
                    <p className="m-0 text-[16px] text-destructive">
                      Encore quelques mots ({titleLength}/{MIN_TITLE_LEN} caractères).
                    </p>
                  )}
                </div>
                {almaOpen ? (
                  <AlmaCoWrite
                    moment="besoin"
                    intro="Dites-le simplement, je le mets en forme."
                    placeholder="Ex : besoin d'aide pour tailler la haie samedi"
                    onDraft={async (phrase) => {
                      const res = await draftMissionFromPhrase(phrase);
                      if ("message" in res) {
                        toast({ title: "Alma", description: res.message });
                        return false;
                      }
                      setTitle(res.title.slice(0, 120));
                      setDescription(res.description);
                      setTitleTouched(true);
                      almaMissionDraftRef.current = { title: res.title, description: res.description };
                      if (res.warnings.length > 0) toast({ title: "Brouillon prêt", description: res.warnings[0] });
                      return true;
                    }}
                  />
                ) : (
                  <button type="button" onClick={() => setAlmaOpen(true)} className="flex min-h-[48px] w-fit items-center text-[17px] font-semibold text-primary underline underline-offset-4" data-testid="need-alma-link">
                    {LOOK_NEED_ALMA}
                  </button>
                )}
                <Link to="/questions?poser=1" className="flex min-h-[48px] w-fit items-center text-[16px] text-muted-foreground underline underline-offset-4" data-testid="need-form-ask-question">
                  {QUESTIONS_COPY.fromNeedForm}
                </Link>
              </div>
            )}

            {/* ── ÉTAPE 1 : une seule question ── */}
            {step === 1 && !lookPhone && (
              <>
                <div className="rounded-xl p-4 border border-primary/20 bg-primary/5 space-y-1">
                  <h1 className="font-heading font-bold text-foreground text-base">
                    {tp("encouragement_title_need")}
                  </h1>
                  <p className="text-sm text-muted-foreground">
                    {tp("encouragement_need")}
                  </p>
                  {/* Lot QDC1 (08/12/2026) : une question simple a sa place dans « Questions du coin ». */}
                  {missionType === "besoin" && (
                    <Link to="/questions?poser=1" className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline underline-offset-4" data-testid="need-form-ask-question">
                      {QUESTIONS_COPY.fromNeedForm}
                    </Link>
                  )}
                </div>


                {/* La seule question de l'étape 1 */}
                <div id="mission-field-title" className="space-y-2">
                  <Label htmlFor="mission-title-input" className="text-base font-medium">
                    {tp("title_question_need")}
                  </Label>
                  <Input
                    id="mission-title-input"
                    ref={titleRef}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    onBlur={handleTitleBlur}
                    placeholder={categoryTitleExample(category, missionType)}
                    maxLength={120}
                    className="h-12 text-base"
                  />
                  {/* Indication dès la première frappe, sans attendre la sortie du champ. */}
                  {(titleTouched || title.trim().length > 0) && title.trim().length < MIN_TITLE_LEN && (
                    <p className="text-xs text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3 w-3 shrink-0" />
                      Titre trop court ({title.trim().length}/{MIN_TITLE_LEN} caractères). Ex&nbsp;: « Ramasser les pommes du jardin samedi matin ».
                    </p>
                  )}
                </div>

                {/* Lot ALMA2 : écrire le besoin avec Alma, sous la question. */}
                <AlmaCoWrite
                  moment="besoin"
                  intro="Un coup de main au potager, un trajet, une partie de jeu de société ? Dites-le simplement, je le mets en forme."
                  placeholder="Ex : besoin d'aide pour tailler la haie samedi"
                  onDraft={async (phrase) => {
                    const res = await draftMissionFromPhrase(phrase);
                    if ("message" in res) {
                      toast({ title: "Alma", description: res.message });
                      return false;
                    }
                    setTitle(res.title.slice(0, 120));
                    setDescription(res.description);
                    setTitleTouched(true);
                    almaMissionDraftRef.current = { title: res.title, description: res.description };
                    if (res.warnings.length > 0) toast({ title: "Brouillon prêt", description: res.warnings[0] });
                    return true;
                  }}
                />
              </>
            )}

            {/* ── ÉTAPE 2 : le détail ── */}
            {step === 2 && (
              <>
                <div className="space-y-1">
                  <h2 className={lookPhone ? "m-0 font-heading text-[28px] font-semibold leading-tight" : "font-heading font-semibold text-lg"}>{started ? NEED_STARTED_TITLE : NEED_STEP2_TITLE}</h2>
                  <p className={lookPhone ? "m-0 text-[17px] leading-relaxed text-muted-foreground" : "m-0 text-sm text-muted-foreground"}>{started ? NEED_STARTED_LEAD : NEED_STEP2_LEAD}</p>
                </div>

                {/* Garde-fous éditoriaux, non bloquants */}
                {/* Lot E9 : une garde d'animaux se décide à l'étape suivante, par la
                    question « Comment ça se passe ? » (s'installer chez vous = garde). */}
                {moneyWording && (
                  <div className="rounded-xl border border-warning/40 bg-warning/10 p-4 space-y-1" role="note">
                    <p className="text-sm font-semibold text-foreground">
                      Ici, on s'échange des services
                    </p>
                    <p className="text-xs text-muted-foreground">
                      L'entraide s'échange en services et en attentions : proposez plutôt un coup de main en retour. C'est une simple relecture, vous restez libre de publier.
                    </p>
                  </div>
                )}
                {homeworkHelp && <HomeworkConditionsNote />}
                {rehoming && (
                  <div className="rounded-xl border border-warning/40 bg-warning/10 p-4 space-y-1" role="note">
                    <p className="text-sm font-semibold text-foreground">
                      La cession et l'adoption d'animaux passent par les associations
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Guardiens publie des coups de main et des gardes. Si vous publiez, notre équipe relira votre besoin.
                    </p>
                  </div>
                )}

                {started && (
                  <div id="mission-field-title" className="space-y-2">
                    <Label htmlFor="mission-title-input" className="text-sm font-medium">Votre besoin</Label>
                    <Input id="mission-title-input" value={title} onChange={(e) => setTitle(e.target.value)} onBlur={() => setTitleTouched(true)} maxLength={120} className="h-12 text-base" />
                    {titleLength < MIN_TITLE_LEN && (
                      <p className="m-0 text-sm text-destructive">Encore quelques mots ({titleLength}/{MIN_TITLE_LEN} caractères).</p>
                    )}
                  </div>
                )}

                {/* Description */}
                <div id="mission-field-description" className="space-y-2">
                  <Label htmlFor="mission-description-input" className="text-sm font-medium">
                    {tp("desc_label_need")}
                  </Label>
                  <Textarea
                    id="mission-description-input"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    onBlur={handleDescBlur}
                    placeholder={categoryDescHelp(category, missionType)}
                    rows={5}
                    className="text-base resize-none"
                  />
                  {/* Le compteur n'apparaît qu'à la première frappe : un « 0/60 »
                      à vide ressemble à une sanction avant même d'écrire. */}
                  <div className="flex items-center justify-between text-xs">
                    {description.trim().length >= MIN_DESC_LEN ? (
                      <p className={cn("m-0 flex items-center gap-1 font-semibold text-primary", lookPhone ? "text-[15px]" : "text-xs")} data-testid="need-desc-ok">
                        <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {NEED_DESC_OK}
                      </p>
                    ) : descTouched ? (
                      <p className="text-destructive flex items-center gap-1">
                        <AlertCircle className="h-3 w-3 shrink-0" />
                        Encore quelques mots : ce qu'il y a à faire, et quand.
                      </p>
                    ) : (
                      <span className="text-muted-foreground">{MIN_DESC_LEN} caractères suffisent.</span>
                    )}
                    {description.length > 0 && description.trim().length < MIN_DESC_LEN && (
                      <span className={cn("tabular-nums", descTouched && description.trim().length < MIN_DESC_LEN ? "text-destructive" : "text-muted-foreground")}>
                        {description.trim().length}/{MIN_DESC_LEN}
                      </span>
                    )}
                  </div>
                </div>

                {/* Lot E18 : « En retour, je propose », facultatif. Les suggestions
                    se touchent, la personne compose sa ligne. */}
                <fieldset id="mission-field-exchange" className="space-y-3" data-testid="exchange-offer-field">
                  <legend className="text-sm font-medium text-foreground">
                    En retour, je propose <span className="font-normal text-muted-foreground">(si vous voulez)</span>
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {EXCHANGE_SUGGESTIONS.map((label) => {
                      const pressed = exchangeChips.includes(label);
                      return (
                        <button
                          key={label}
                          type="button"
                          aria-pressed={pressed}
                          onClick={() => toggleExchangeChip(label)}
                          className={cn(
                            "min-h-11 rounded-field border px-3 text-sm font-medium transition-colors",
                            pressed ? "border-primary bg-primary/10 text-foreground" : "border-field bg-card text-foreground hover:border-primary/60",
                          )}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="mission-exchange-free" className="text-sm font-normal text-foreground">Ou en vos mots</Label>
                    <Input
                      id="mission-exchange-free"
                      value={exchangeFree}
                      maxLength={EXCHANGE_OFFER_MAX}
                      onChange={(e) => setExchangeFree(e.target.value)}
                      placeholder="Par exemple : une part de tarte aux pommes"
                      className="h-11 rounded-field border-field text-base"
                    />
                  </div>
                  {exchangeOffer && (
                    <p className="text-sm text-foreground" data-testid="exchange-offer-preview">
                      Sur votre besoin : En retour, {exchangeOffer.charAt(0).toLowerCase() + exchangeOffer.slice(1)}.
                    </p>
                  )}
                  {exchangeMoney && (
                    <p className="text-sm text-foreground" role="note">
                      Ici, on s'échange des services et des attentions : proposez plutôt un coup de main, un repas ou des légumes.
                    </p>
                  )}
                  <p className="text-sm text-muted-foreground">
                    L'entraide se vit en temps, en savoir-faire et en petites attentions. Ligne vide : votre besoin reprend ce que vous proposez volontiers sur votre profil, ou la phrase « {FIXED_EXCHANGE_OFFER.replace(/^En retour : /, "").replace(/\.$/, "")} ».
                  </p>
                </fieldset>

              </>
            )}

            {/* ── ÉTAPE 3 : où et quand ── */}
            {step === 3 && (
              <>
                <h2 className={lookPhone ? "m-0 font-heading text-[28px] font-semibold leading-tight" : "font-heading font-semibold text-lg"}>Où et quand&nbsp;?</h2>

                {/* Question de déroulement : la personne décide, jamais un blocage. */}
                {askSitMode && (
                  <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 space-y-3" role="group" aria-labelledby="sit-mode-question">
                    <p id="sit-mode-question" className="text-sm font-semibold text-foreground">{SIT_MODE_QUESTION_TITLE}</p>
                    <div className="space-y-2" role="radiogroup" aria-label={SIT_MODE_QUESTION_TITLE}>
                      {SIT_MODE_OPTIONS.map((option) => (
                        <label
                          key={option.value}
                          className={cn(
                            "flex items-start gap-3 rounded-lg border p-3 text-sm cursor-pointer transition-colors",
                            sitMode === option.value
                              ? "border-primary bg-primary/10 text-foreground"
                              : "border-border bg-card text-foreground/80 hover:border-primary/40",
                          )}
                        >
                          <input
                            type="radio"
                            name="sit-mode"
                            className="mt-0.5 accent-[hsl(var(--primary))]"
                            checked={sitMode === option.value}
                            onChange={() => {
                              setSitMode(option.value);
                              setSitHomeStayConfirmed(false);
                            }}
                          />
                          <span>{option.label}</span>
                        </label>
                      ))}
                    </div>
                    {sitMode === "at_helper" && (
                      <p className="text-xs text-muted-foreground">{AT_HELPER_NOTE}</p>
                    )}
                    {sitMode === "at_home" && !sitHomeStayConfirmed && (
                      <div className="rounded-lg border border-border bg-card p-3 space-y-2" role="note">
                        <p className="text-sm font-semibold text-foreground">{SIT_MODE_AT_HOME_TITLE}</p>
                        <p className="text-xs text-muted-foreground">{SIT_MODE_AT_HOME_TEXT} {sitPrefillNote(!!dateNeeded)}</p>
                        <div className="flex flex-wrap items-center gap-3">
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => {
                              writeSitPrefill({ title, description });
                              try { void trackEvent("mission_multi_day_sit_redirect", { metadata: { city: city.trim(), category, multi_day: multiDaySit } }); } catch {}
                              navigate(sitCreateUrl(dateNeeded, endDate));
                            }}
                          >
                            {SIT_MODE_PRIMARY}
                          </Button>
                          <button
                            type="button"
                            className="text-xs text-muted-foreground underline"
                            onClick={() => setSitHomeStayConfirmed(true)}
                          >
                            {SIT_MODE_SECONDARY}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}


                <div id="mission-field-place" className="space-y-2">
                  {placeFromProfileUsed && !placeEditing && city.trim() && postalCode.trim() ? (
                    <div className="space-y-1" data-testid="need-place-summary">
                      <p className={cn("m-0 font-semibold text-foreground", lookPhone ? "text-[16px]" : "text-sm")}>Le lieu</p>
                      <div className="flex min-h-[56px] items-center justify-between gap-3 rounded-xl border border-border bg-card pl-4 pr-1">
                        <span className="flex items-center gap-2 text-[17px] text-foreground">
                          <MapPin className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                          {city} · {postalCode}
                        </span>
                        <button type="button" onClick={() => setPlaceEditing(true)} className="min-h-[44px] px-3 text-[16px] font-semibold text-primary" data-testid="need-place-edit">
                          Modifier
                        </button>
                      </div>
                      <p className={cn("m-0 text-muted-foreground", lookPhone ? "text-[14px]" : "text-xs")}>Repris de votre profil.</p>
                    </div>
                  ) : (
                  <PostalCodeCityFields
                    city={city}
                    postalCode={postalCode}
                    onChange={(partial) => {
                      if (partial.city !== undefined) setCity(partial.city);
                      if (partial.postal_code !== undefined) setPostalCode(partial.postal_code);
                      // Lot E10 : coordonnées de la commune choisie ; toute saisie sans centre les efface.
                      if (typeof partial.latitude === "number" && typeof partial.longitude === "number") {
                        setPlaceCoords({ lat: partial.latitude, lng: partial.longitude });
                      } else if ((partial.city !== undefined && partial.city !== city) || partial.postal_code !== undefined) {
                        setPlaceCoords(null);
                      }
                    }}
                    showAbroadToggle={false}
                    required
                    showRequiredMark={false}
                    inputClassName="h-12 text-base"
                  />
                  )}
                </div>



                {/* Date, Drawer full-screen mobile */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Le jour <span className="font-normal text-muted-foreground">(si vous le savez)</span></Label>
                  <Drawer open={calendarOpen} onOpenChange={setCalendarOpen}>
                    <DrawerTrigger asChild>
                      <button
                        type="button"
                        className={cn(
                          "w-full h-12 flex items-center gap-3 px-4 rounded-xl border border-border bg-background text-left text-base transition-colors hover:border-primary/40",
                          !dateNeeded && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
                        {dateNeeded
                          ? format(parseISO(dateNeeded), "EEEE d MMMM yyyy", { locale: fr })
                          : tp("date_placeholder")}
                      </button>
                    </DrawerTrigger>
                    <DrawerContent className="max-h-[85vh]">
                      <DrawerHeader>
                        <DrawerTitle>{tp("date_label")}</DrawerTitle>
                      </DrawerHeader>
                      <div className="flex flex-col items-center pb-6 px-4 gap-4">
                        <Calendar
                          mode="single"
                          locale={fr}
                          selected={dateNeeded ? parseISO(dateNeeded) : undefined}
                          onSelect={(d) => {
                            setDateNeeded(d ? format(d, "yyyy-MM-dd") : "");
                            setCalendarOpen(false);
                          }}
                          disabled={(d) => d < startOfDay(new Date())}
                          initialFocus
                          className="pointer-events-auto"
                        />
                        {dateNeeded && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="w-full"
                            onClick={() => { setDateNeeded(""); setCalendarOpen(false); }}
                          >
                            {tp("date_clear")}
                          </Button>
                        )}
                        <DrawerClose asChild>
                          <Button variant="outline" className="w-full h-12">Fermer</Button>
                        </DrawerClose>
                      </div>
                    </DrawerContent>
                  </Drawer>
                </div>

                {/* Date de fin (optionnelle) */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Jusqu'à quand <span className="font-normal text-muted-foreground">(si besoin)</span></Label>
                  <Drawer open={endCalendarOpen} onOpenChange={setEndCalendarOpen}>
                    <DrawerTrigger asChild>
                      <button
                        type="button"
                        className={cn(
                          "w-full h-12 flex items-center gap-3 px-4 rounded-xl border border-border bg-background text-left text-base transition-colors hover:border-primary/40",
                          !endDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
                        {endDate
                          ? format(parseISO(endDate), "EEEE d MMMM yyyy", { locale: fr })
                          : "Jusqu'à quelle date ?"}
                      </button>
                    </DrawerTrigger>
                    <DrawerContent className="max-h-[85vh]">
                      <DrawerHeader><DrawerTitle>Date de fin</DrawerTitle></DrawerHeader>
                      <div className="flex flex-col items-center pb-6 px-4 gap-4">
                        <Calendar
                          mode="single"
                          locale={fr}
                          selected={endDate ? parseISO(endDate) : undefined}
                          onSelect={(d) => {
                            setEndDate(d ? format(d, "yyyy-MM-dd") : "");
                            setEndCalendarOpen(false);
                          }}
                          disabled={(d) => d < startOfDay(dateNeeded ? parseISO(dateNeeded) : new Date())}
                          initialFocus
                          className="pointer-events-auto"
                        />
                        {endDate && (
                          <Button type="button" variant="ghost" size="sm" className="w-full"
                            onClick={() => { setEndDate(""); setEndCalendarOpen(false); }}>
                            Effacer
                          </Button>
                        )}
                        <DrawerClose asChild>
                          <Button variant="outline" className="w-full h-12">Fermer</Button>
                        </DrawerClose>
                      </div>
                    </DrawerContent>
                  </Drawer>
                </div>


                <div id="mission-field-duration" className="space-y-2">

                  <p className={cn("m-0 font-medium text-foreground", lookPhone ? "text-[16px] font-semibold" : "text-sm")} id="mission-duration-label">
                    Le temps que ça prend <span className="font-normal text-muted-foreground">(si vous voulez)</span>
                  </p>
                  {/* Lot DEP-E1 : la durée devient facultative, en pastilles ; un second toucher la retire. */}
                  <div className="flex flex-wrap gap-2" role="group" aria-labelledby="mission-duration-label">
                    {DURATIONS.map((d) => {
                      const on = duration === d.value;
                      return (
                        <button
                          key={d.value}
                          type="button"
                          aria-pressed={on}
                          onClick={() => setDuration(on ? "" : d.value)}
                          className={cn(
                            "inline-flex min-h-[44px] items-center rounded-full border px-4 font-medium",
                            lookPhone ? "text-[16px]" : "text-sm",
                            on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground",
                          )}
                        >
                          {d.label}
                        </button>
                      );
                    })}
                  </div>
                  {durationIssue && (
                    <div className="rounded-xl border border-warning/40 bg-warning/10 p-3 space-y-2" role="note">
                      <p className="text-xs text-muted-foreground">{durationIssue.message}</p>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setDuration(durationIssue.suggested)}
                      >
                        Utiliser « {DURATION_LABEL[durationIssue.suggested]} »
                      </Button>
                    </div>
                  )}
                </div>

                {/* Photo, ou photo de profil sur une offre */}
                <div id="mission-field-photo" className="space-y-2">
                  <Label className="text-sm font-medium">
                    {photoRequired ? tp("photo_label") : tp("photo_label_optional")}
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    {photoRequired ? tp("photo_help_required") : tp("photo_help_optional")}
                  </p>
                  <MissionPhotoUpload
                    userId={user!.id}
                    photos={photos}
                    onChange={setPhotos}
                    onUploadingChange={setPhotoUploading}
                    onUploadError={() => setPhotoFailed(true)}
                  />
                  {photoUploading && (
                    <p className="text-xs text-muted-foreground">{tp("photo_uploading")}</p>
                  )}
                  {!photoUploading && photoTouched && photoRequired && photos.length === 0 && (
                    <p className="text-xs text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3 w-3 shrink-0" /> {tp("photo_error_required")}
                    </p>
                  )}
                  {!photoUploading && photoFailed && photoRequiredByRule && photos.length === 0 && (
                    <div className="rounded-md border border-border bg-muted/40 px-3 py-2 space-y-2">
                      <p className="text-xs text-muted-foreground">{tp("photo_failed_hint")}</p>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setPhotoWaived(true)}
                        disabled={photoWaived}
                      >
                        {photoWaived ? tp("photo_waived") : tp("photo_skip")}
                      </Button>
                    </div>
                  )}
                </div>

                {/* Lot DEP-E1 : la portée vit dans la page, avant le bouton : les personnes que la vague peut prévenir. */}
                {audienceCount !== null && (
                  <section className="rounded-2xl bg-[hsl(var(--pastel-sage))] p-5 text-[hsl(var(--pastel-sage-ink))]" data-testid="need-audience">
                    <p className="m-0 font-heading text-[24px] font-bold leading-tight">{needAudienceTitle(audienceCount)}</p>
                    <p className="m-0 mt-1 text-[16px] leading-relaxed">{waveAudienceMessage(audienceCount)}</p>
                  </section>
                )}
                {!lookPhone && title.trim() && description.trim() && (
                  <div className="space-y-2" data-testid="need-preview">
                    <p className="m-0 text-xs font-bold uppercase tracking-[0.1em] text-muted-foreground">Ce que les membres verront</p>
                    <article className="rounded-2xl border border-border bg-card p-4 space-y-1">
                      <p className="m-0 font-heading text-lg font-semibold leading-snug text-foreground">{title.trim()}</p>
                      <p className="m-0 text-sm leading-relaxed text-foreground/80 line-clamp-3">{description.trim()}</p>
                      <p className="m-0 text-xs text-muted-foreground">
                        {[city.trim(), duration ? DURATION_LABEL[duration] : null, exchangeOffer ? `En retour : ${exchangeOffer.charAt(0).toLowerCase()}${exchangeOffer.slice(1)}` : null].filter(Boolean).join(" · ")}
                      </p>
                    </article>
                  </div>
                )}

                {/* Champs de lieu manquants, nommés explicitement */}
                {placeTouched && (!city.trim() || !postalCode.trim()) && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    À compléter : {[!city.trim() ? "Ville" : null, !postalCode.trim() ? "Code postal" : null].filter(Boolean).join(", ")}.
                  </p>
                )}
              </>
            )}
          </form>
        )}
      </main>

      {/* CTA sticky au-dessus de la BottomNav */}
      {(accessLoading || canPublish) && (
        <div ref={actionBarRef} className="fixed bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px))] inset-x-0 bg-card/95 backdrop-blur border-t border-border px-4 py-3 z-40 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className="max-w-2xl mx-auto space-y-2">
            {selfOffer && (
              <div className="space-y-1 pb-1" role="note" data-testid="need-self-offer">
                <p className={lookPhone ? "m-0 text-[17px] font-semibold text-foreground" : "m-0 text-sm font-semibold text-foreground"}>
                  Vous proposez de garder des animaux ? Votre profil de gardien suffit.
                </p>
                <p className={lookPhone ? "m-0 text-[16px] text-muted-foreground" : "m-0 text-xs text-muted-foreground"}>
                  Les propriétaires près de chez vous le voient et vous écrivent. Un besoin sert à demander un coup de main pour vous.
                </p>
              </div>
            )}
            {step === 3 && identityRecommended && <IdentityRecommendedHint compact />}
            {selfOffer ? (
              <Button
                type="button"
                onClick={goSitterProfile}
                className="w-full h-12 text-base font-semibold"
                data-testid="need-self-offer-cta"
                {...(lookPhone ? pinceauProps("Compléter mon profil de gardien") : {})}
              >
                Compléter mon profil de gardien
              </Button>
            ) : step < 3 ? (
              <>
                <Button
                  type="button"
                  onClick={handleNextStep}
                  disabled={photoUploading}
                  className="w-full h-12 text-base font-semibold"
                  {...(lookPhone ? pinceauProps("Continuer") : {})}
                >
                  {photoUploading ? tp("photo_uploading") : "Continuer"}
                </Button>
              </>
            ) : (

              <Button
                type="submit"
                form=""
                onClick={handleSubmit as any}
                disabled={submitting}
                className="w-full h-12 text-base font-semibold"
                {...(lookPhone ? pinceauProps(tp("submit_need")) : {})}
              >
                {submitting
                  ? tp("submit_publishing")
                  : tp("submit_need")}
              </Button>
            )}
          </div>
        </div>
      )}

    </>
  );
};

export default CreateSmallMission;
