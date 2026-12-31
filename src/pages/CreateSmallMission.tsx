import { thankForPoints } from "@/lib/keysThanks";
import { clearPublishIntent, dropPublishIntentFor, rememberPublishIntent } from "@/lib/postOnboardingIntent";
import { previousPath } from "@/lib/navHistory";
import { useState, useEffect, useMemo, useRef } from "react";
import { Link, useNavigate, useSearchParams } from "@/lib/router-compat";
import { inferMissionCategory } from "@/lib/missionCategories";
import { readHandoff } from "@/lib/gardeStory";
import { readFormPrefill, readPublishVia } from "@/lib/formPrefill";
import { isStartedRequest } from "@/lib/arrivalDoors";
import { useTranslation } from "@/i18n/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import PostalCodeCityFields from "@/components/profile/PostalCodeCityFields";
import { cn } from "@/lib/utils";
import { formatFirstName } from "@/lib/formatFirstName";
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
import { canPublishSmallMission } from "@/lib/missionPublishAccess";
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
import { NEED_DESC_MIN, needAudienceTitle, placeFromProfile } from "@/lib/depEntraide";
import { useMyProfile } from "@/lib/myProfile";
import { useHideBottomNav } from "@/components/layout/ChromeVisibility";
import { MapPin } from "lucide-react";
import { sanitizeUserTitle } from "@/lib/sanitizeTitle";
import { stripEmojis } from "@/lib/stripEmojis";
import { EXCHANGE_OFFER_MAX, EXCHANGE_SUGGESTIONS, FIXED_EXCHANGE_OFFER, composeExchangeOffer } from "@/lib/entraideExchange";
import { publishedReachLine } from "@/lib/entraideCopy";
import PublishShell, { AlmaSays, PB_LINK, PbField, pbChip } from "@/components/publier/PublishShell";
import NeedPaper from "@/components/publier/NeedPaper";
import { NEED_ART } from "@/components/publier/needArt";
import { parisToday } from "@/lib/almaPublish";
import { calendarDate } from "@/lib/calendarDate";
import { seasonOf, terrainsOf } from "@/lib/publishIdeas";
import { weekendDays } from "@/lib/outingStory";
import { composeNeedText, detailLines, guessNeedKind, NEED_KINDS, NEED_MOMENTS, NEED_WHEN, needIdeas, needRemark, sitModeOfDetail, visibleDetails, whenLines, type NeedKind, type NeedWhen } from "@/lib/needStory";

import IdentityRecommendedHint from "@/components/missions/IdentityRecommendedHint";
import { durationMismatch, DURATION_LABEL } from "@/lib/missionDurationCoherence";

/** Longueurs minimales pour éviter les annonces vides ou illisibles. */
const MIN_TITLE_LEN = 10;
/** Lot ARR1 : étape 2 d'une demande commencée à l'arrivée. */
const NEED_STARTED_TITLE = "Votre demande est déjà commencée";
const NEED_STARTED_LEAD = "Ajoutez un détail, ou continuez.";
/** Lot DEP-E1 : deux lignes suffisent (60 caractères avant). */
const MIN_DESC_LEN = NEED_DESC_MIN;
const MAX_TITLE_LEN = 100;
const MAX_DESCRIPTION_PREFILL = 1000;

/** Lot PUBL2 : besoin, détails, quand et où, relecture. */
const NEED_STEPS = ["Le besoin", "Les détails", "Quand et où", "Relire"] as const;
const LAST_STEP = NEED_STEPS.length;
const IDEAS_PAGE = 6;
const FIELD = "h-[52px] bg-card text-[17px] md:text-[17px]";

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
  // de complétion. Seul prérequis, être connecté. Le seuil de 30 % reste exigé
  // pour répondre au coup de main de quelqu'un d'autre (SmallMissionDetail).
  const canPublish = canPublishSmallMission(!!user);
  // Lot J1 : aucun lien « Compléter mon profil » pendant la saisie, il faisait quitter le
  // formulaire (cas du 28/09). L'onboarding est proposé après la publication.

  

  // Les huit catégories viennent de la source unique : un seul libellé partout.

  const DURATIONS = useMemo(() => [
    { value: "1-2h", label: tp("dur_1_2h") },
    { value: "half_day", label: tp("dur_half_day") },
    { value: "several", label: tp("dur_several") },
    { value: "weekend", label: tp("dur_weekend") },
  ], [t]);

  // Lot DEP-E1 : la barre du bas de l'espace membre se retire pendant les étapes (comme l'avis, FIN2b).
  useHideBottomNav(true);
  const [almaOpen, setAlmaOpen] = useState(false);
  // Nouveau modèle d'entraide : un besoin, dix personnes du coin, un « je peux ».
  // Les offres ne se publient plus, elles vivent sur le profil.
  const missionType = "besoin" as const;
  // Plus de catégorie choisie : le besoin s'écrit en clair, la proximité fait le reste.
  // Lot E6 : la catégorie est déduite du texte (visuels, filtres, invitations).
  // Déclarée après title et description, voir plus bas.
  const [photoUploading, setPhotoUploading] = useState(false);
  // Lot J2-A : titre et description préremplis par Alma, relus avant publication.
  // Lot PUBL4 : départ commencé côté garde, où la personne préfère un passage ou un accueil. Ses réponses suivent.
  const absence = useMemo(() => readHandoff(searchParams), []); // eslint-disable-line react-hooks/exhaustive-deps
  const prefill = useMemo(() => absence ? { title: absence.title.slice(0, MAX_TITLE_LEN), description: absence.words } : readFormPrefill(searchParams, { titleMax: MAX_TITLE_LEN, descriptionMax: MAX_DESCRIPTION_PREFILL }), []); // eslint-disable-line react-hooks/exhaustive-deps
  // Lot A3 : besoin ouvert depuis Alma (?via=alma), repris à la publication.
  const publishVia = useMemo(() => readPublishVia(searchParams), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [title, setTitle] = useState(() => prefill.title);
  const [titleTouched, setTitleTouched] = useState(false);
  // Lot PUBL2 : la description réunit les mots de la personne et les réponses touchées.
  const [words, setWords] = useState(() => prefill.description);
  const [pickedKind, setPickedKind] = useState<NeedKind | null>(absence?.animal ? "animal" : null);
  const kind = useMemo(() => pickedKind ?? guessNeedKind(title), [pickedKind, title]);
  const [details, setDetails] = useState<Record<string, string>>(absence?.mode === "at_helper" ? { ani: "L'accueillir chez vous" } : {});
  const [when, setWhen] = useState<NeedWhen>(absence?.start ? "jour" : "");
  const [moment, setMoment] = useState("");
  const answers = useMemo(() => detailLines(kind, details), [kind, details]);
  const description = useMemo(() => composeNeedText(words, [...answers, ...whenLines(when, moment)]), [words, answers, when, moment]);
  // Lot ALMA2 : brouillon d'Alma posé dans le formulaire, pour mesurer la publication.
  const almaMissionDraftRef = useRef<{ title: string; description: string } | null>(null);
  // Lot LIS6 : un sujet choisi l'emporte sur la catégorie déduite du texte.
  const category = useMemo(() => (pickedKind && NEED_KINDS[pickedKind].category) || inferMissionCategory(title, description), [pickedKind, title, description]);
  const [descTouched, setDescTouched] = useState(false);
  // Lot ARR1 : demande déjà écrite depuis le parcours d'arrivée, ouverte à l'étape 2, besoin et détail relus ensemble.
  const started = useMemo(() => isStartedRequest(searchParams, prefill.title, prefill.description, { title: MIN_TITLE_LEN, description: MIN_DESC_LEN }), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [step, setStep] = useState(started || absence ? 2 : 1);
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
  const [dateNeeded, setDateNeeded] = useState(absence?.start ?? "");
  const [endDate, setEndDate] = useState(absence?.end ?? "");
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [endCalendarOpen, setEndCalendarOpen] = useState(false);
  const [duration, setDuration] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [photos, setPhotos] = useState<string[]>([]);
  // Les exemples explicites de la home peuvent initialiser le titre. Le membre
  // conserve la main sur chaque mot et sur la publication.

  // Le titre reçoit le focus à l'ouverture, sauf sur mobile où le clavier
  // masquerait aussitôt la question posée.
  const titleRef = useRef<HTMLTextAreaElement | null>(null);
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

  /** Étape 1 : une seule question, le titre. */
  const titleLength = title.trim().length;
  const step1Valid = titleLength >= MIN_TITLE_LEN;

  /** Étape 2 : le détail, une seule question, la description. */
  const step2Valid = answers.length > 0 || words.trim().length >= MIN_DESC_LEN;

  /**
   * Champs obligatoires, avec l'étape qui les porte. Source unique du toast,
   * du défilement et du renvoi vers la bonne des trois étapes.
   */
  const requiredFields = (): { id: string; label: string; step: number; invalid: boolean }[] => [
    { id: "mission-field-title", label: "Titre", step: 1, invalid: titleLength < MIN_TITLE_LEN },
    { id: "mission-field-description", label: "Un détail au moins", step: 2, invalid: !step2Valid },
    { id: "mission-field-place", label: "Ville", step: 3, invalid: !city.trim() },
    { id: "mission-field-place", label: "Code postal", step: 3, invalid: !postalCode.trim() },
  ];

  const touchStep = (s: number) => {
    if (s === 1) setTitleTouched(true);
    if (s === 2) { setDescTouched(true); }
    if (s === 3) { setPlaceTouched(true); }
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
      if (titleLength > 0) {
        toast({
          title: "Titre trop court",
          description: `Votre titre fait ${title.trim().length} caractères sur les ${MIN_TITLE_LEN} attendus. Précisez l'objet ou le moment.`,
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
      if (step === 2) {
        setStep(3);
        try { trackEvent("mission_composer_step2_completed"); } catch {}
        return;
      }
      const place = requiredFields().filter((f) => f.step === 3 && f.invalid);
      if (place.length > 0) { reportMissing(place); return; }
      if (when === "jour" && !dateNeeded) {
        toast({ title: "Le jour manque", description: "Choisissez un jour, ou « Quand on peut ».", variant: "destructive" });
        return;
      }
      if (!sitQuestionAnswered()) return;
      setStep(LAST_STEP);
      try { trackEvent("mission_composer_step3_completed"); } catch {}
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
    () => kind === "animal" || shouldAskSitMode({ missionType, multiDay: multiDaySit, titleCategory, sitLike: !!sitLike }),
    [kind, missionType, multiDaySit, titleCategory, sitLike],
  );
  const [sitMode, setSitMode] = useState<MissionSitMode | null>(() => {
    if (absence) return absence.mode;
    const mode = started ? searchParams.get("deroulement") : null;
    return isMissionSitMode(mode) ? mode : null;
  });
  // Question refermée par une modification du texte : le choix repart de zéro.
  useEffect(() => {
    if (!askSitMode) setSitMode(null);
  }, [askSitMode]);
  const [sitHomeStayConfirmed, setSitHomeStayConfirmed] = useState(false);
  // Lot PUBL2 : « Que faut-il faire ? » répond déjà à la question du déroulement.
  const setDetail = (key: string, value: string) => {
    setDetails((d) => ({ ...d, [key]: d[key] === value ? "" : value }));
    if (key !== "ani") return;
    setSitMode(details.ani === value ? null : sitModeOfDetail(kind, value));
    setSitHomeStayConfirmed(false);
  };
  /** Retoucher sa phrase garde les réponses ; l'effacer, ou changer de sujet, les retire. */
  const writeTitle = (next: string) => {
    const cleared = !next.trim();
    if (cleared) setPickedKind(null);
    if (cleared || (!pickedKind && guessNeedKind(next) !== kind)) { setDetails({}); setSitMode(null); }
    setTitle(next);
  };
  const sitQuestionAnswered = (): boolean => {
    if (!askSitMode || isMissionSitMode(sitMode)) return true;
    toast({ title: SIT_MODE_QUESTION_TITLE, description: "Choisissez le déroulement qui correspond, puis continuez.", variant: "destructive" });
    window.setTimeout(() => document.getElementById("sit-mode-question")?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
    return false;
  };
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
    if (step < 3 || !city.trim()) {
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
      setStep(LAST_STEP);
      return;
    }
    if (submitting) return;
    if (!sitQuestionAnswered()) { setStep(3); return; }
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
      setStep(LAST_STEP);
      setDescTouched(true);
      return;
    }

    // Lot E12 : la garde d'enfants est exclue de l'Entraide (CGU 7).
    if (isChildCareRequest(title, description)) {
      toast({ title: CHILD_CARE_EXCLUDED_TITLE, description: CHILD_CARE_RETENTION, variant: "destructive" });
      setStep(LAST_STEP);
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
      setStep(LAST_STEP);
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
        setStep(LAST_STEP);
        return;
      }
      if (hint === "account_not_active" || msg.includes("account_not_active")) {
        toast({ title: "Compte non actif", description: "Contactez le support pour rétablir l'accès à l'entraide.", variant: "destructive" });
        return;
      }
      // Lot E12 : la base refuse aussi un besoin de garde d'enfants.
      if (hint === "child_care_in_mutual_aid" || msg.includes("child_care_in_mutual_aid")) {
        toast({ title: CHILD_CARE_EXCLUDED_TITLE, description: CHILD_CARE_RETENTION, variant: "destructive" });
        setStep(LAST_STEP);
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
        setStep(LAST_STEP);
        return;
      }

      // Lot DUREE1 : seuls les refus écrits par nos règles (P0001) sont lisibles par un membre.
      toast({
        title: tp("toast_error_title"),
        description: error.code === "P0001" ? error.message : "La publication a échoué de notre côté. Votre texte est gardé : réessayez dans un instant, ou écrivez-nous depuis la page Contact.",
        variant: "destructive",
      });
      return;
    }
    void thankForPoints(user?.id);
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

  /** Garde-fous éditoriaux, non bloquants. */
  const notes = (
    <>
      {moneyWording && <p className="m-0 rounded-2xl bg-pastel-honey px-5 py-4 text-[16px]" role="note"><b className="font-semibold">Ici, on s'échange des services.</b> Proposez plutôt un coup de main en retour. C'est une simple relecture, vous restez libre de publier.</p>}
      {homeworkHelp && <HomeworkConditionsNote />}
      {rehoming && <p className="m-0 rounded-2xl bg-pastel-honey px-5 py-4 text-[16px]" role="note"><b className="font-semibold">La cession et l'adoption d'animaux passent par les associations.</b> Si vous publiez, notre équipe relira votre besoin.</p>}
    </>
  );
  /** Rester à la maison est une garde : la personne décide, jamais un blocage. */
  const homeStayNote = () => sitHomeStayConfirmed ? null : (
    <div className="rounded-2xl bg-pastel-sage px-5 py-4 text-pastel-sage-ink" role="note" data-testid="need-home-stay">
      <p className="m-0 text-[17px] font-semibold">{SIT_MODE_AT_HOME_TITLE}</p>
      <p className="m-0 mt-1 text-[16px]">{SIT_MODE_AT_HOME_TEXT} {sitPrefillNote(!!dateNeeded)}</p>
      <div className="mt-1 flex flex-wrap gap-x-6">
        <button
          type="button"
          className={PB_LINK}
          onClick={() => {
            writeSitPrefill({ title, description });
            try { void trackEvent("mission_multi_day_sit_redirect", { metadata: { city: city.trim(), category, multi_day: multiDaySit } }); } catch {}
            navigate(sitCreateUrl(dateNeeded, endDate));
          }}
        >
          {SIT_MODE_PRIMARY}
        </button>
        <button type="button" className="min-h-11 text-[16px] underline underline-offset-4" onClick={() => setSitHomeStayConfirmed(true)}>{SIT_MODE_SECONDARY}</button>
      </div>
    </div>
  );
  const ideaPlace = myProfile as { city?: string | null; postal_code?: string | null } | null | undefined;
  const today = useRef(parisToday()).current;
  const days = useRef(weekendDays()).current;
  const [ideaKind, setIdeaKind] = useState<NeedKind | null>(null);
  const [ideaPage, setIdeaPage] = useState(0);
  const [otherDay, setOtherDay] = useState(false);
  const [longer, setLonger] = useState(false);
  const ideas = useMemo(
    () => needIdeas(seasonOf(today, ideaPlace?.postal_code), terrainsOf(ideaPlace?.postal_code, ideaPlace?.city), ideaKind),
    [today, ideaPlace?.postal_code, ideaPlace?.city, ideaKind],
  );
  const kinds = useMemo(() => (Object.keys(NEED_KINDS) as NeedKind[]).filter((k) => needIdeas(seasonOf(today, ideaPlace?.postal_code), terrainsOf(ideaPlace?.postal_code, ideaPlace?.city), k).length > 0), [today, ideaPlace?.postal_code, ideaPlace?.city]);
  const ideaPages = Math.max(1, Math.ceil(ideas.length / IDEAS_PAGE));
  const picked = ideas.find((i) => i.text === title.trim());
  const dayText = when === "jour" && dateNeeded
    ? `${calendarDate(dateNeeded).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}${endDate ? ` au ${calendarDate(endDate).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}` : ""}`
    : "";
  const goBack = () => (step === 1 ? navigate(previousPath("/petites-missions/creer") === "/publier" ? "/publier" : "/petites-missions") : setStep(step - 1));

  const paper = (
    <NeedPaper
      title={title} words={words} lines={answers} art={picked ? NEED_ART[picked.art] : title.trim() ? NEED_ART[NEED_KINDS[kind].art] : null}
      when={[dayText, ...whenLines(when, moment)].filter(Boolean).join(". ")} duration={duration ? DURATIONS.find((d) => d.value === duration)?.label ?? "" : ""}
      city={city.trim()} exchange={exchangeOffer} firstName={formatFirstName(user?.firstName)} step={step}
    />
  );

  const selfOfferNote = selfOffer && (
    <div className="flex flex-col gap-1" role="note" data-testid="need-self-offer">
      <p className="m-0 text-[17px] font-semibold">Vous proposez de garder des animaux ? Votre profil de gardien suffit.</p>
      <p className="m-0 text-[16px] text-foreground/75">Les propriétaires près de chez vous le voient et vous écrivent. Un besoin sert à demander un coup de main pour vous.</p>
    </div>
  );
  const actions = selfOffer ? (
    <>
      {selfOfferNote}
      <Button type="button" size="lg" onClick={goSitterProfile} className="h-[54px] text-lg" data-testid="need-self-offer-cta">Compléter mon profil de gardien</Button>
    </>
  ) : step < LAST_STEP ? (
    <Button type="button" size="lg" onClick={handleNextStep} disabled={photoUploading} className="h-[54px] text-lg">
      {photoUploading ? tp("photo_uploading") : "Continuer"}
    </Button>
  ) : (
    <>
      <Button type="button" size="lg" onClick={handleSubmit as any} disabled={submitting} aria-busy={submitting || undefined} className="h-[54px] text-lg">
        {submitting ? tp("submit_publishing") : "Afficher mon mot"}
      </Button>
      <span className="text-[16px] text-foreground/75">C'est gratuit. Vous choisissez qui vient.</span>
    </>
  );

  if (!accessLoading && !canPublish) return <PageMeta title={tp("meta_title_need")} description={tp("meta_description")} />;

  return (
    <>
      <PageMeta
        title={tp("meta_title_need")}
        description={tp("meta_description")}
      />
      <PublishShell
        mood="coup" name="Votre coup de main" stepKey={String(step)} step={{ at: step, of: LAST_STEP, label: NEED_STEPS[step - 1] }}
        back={{ label: step === 1 ? "Publier" : "Retour", onClick: goBack }} paper={paper} actions={actions}
        peek={step < LAST_STEP ? { open: "Voir mon mot", close: "Cacher mon mot" } : undefined}
        title={step === 1 ? "Qu'est-ce qui vous résiste ?" : step === 2 ? (started ? NEED_STARTED_TITLE : NEED_KINDS[kind].question) : step === 3 ? "Ça vous arrange quand ?" : "Et pour dire merci ?"}
        lead={step === 2 && started ? NEED_STARTED_LEAD : undefined}
      >
        {step === 1 && (
          <>
            <PbField label="Votre phrase" id="mission-field-title" error={titleTouched && titleLength < MIN_TITLE_LEN ? `Encore quelques mots (${titleLength}/${MIN_TITLE_LEN} caractères).` : undefined}>
              <Textarea
                id="mission-title-input" ref={titleRef} aria-label="Votre besoin en une phrase" value={title} rows={2} maxLength={120}
                placeholder="J'aurais besoin d'un coup de main pour…" className="resize-none bg-card text-[19px] md:text-[19px]"
                onChange={(e) => writeTitle(e.target.value.replace(/\n/g, " "))} onBlur={handleTitleBlur}
              />
            </PbField>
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
                  setWords(res.description);
                  setPickedKind(null);
                  setDetails({});
                  setTitleTouched(true);
                  almaMissionDraftRef.current = { title: res.title, description: res.description };
                  if (res.warnings.length > 0) toast({ title: "Brouillon prêt", description: res.warnings[0] });
                  return true;
                }}
              />
            ) : (
              <button type="button" onClick={() => setAlmaOpen(true)} className={`${PB_LINK} self-start`} data-testid="need-alma-link">Alma peut l'écrire avec vous</button>
            )}
            <div className="flex flex-col gap-3">
              <h2 className="m-0 text-[18px] font-semibold">En ce moment, ça pourrait être</h2>
              <div className="pb-moods" role="group" aria-label="Sujet du coup de main">
                {([null, ...kinds] as Array<NeedKind | null>).map((k) => (
                  <button key={k ?? "tout"} type="button" aria-pressed={ideaKind === k} className={pbChip(ideaKind === k)} onClick={() => { setIdeaKind(k); setIdeaPage(0); }}>{k ? NEED_KINDS[k].label : "Tout"}</button>
                ))}
              </div>
              <div className="pb-ideas pb-tiles" data-testid="need-ideas">
                {ideas.slice((ideaPage % ideaPages) * IDEAS_PAGE, (ideaPage % ideaPages) * IDEAS_PAGE + IDEAS_PAGE).map((i) => (
                  <button key={i.text} type="button" className="pb-idea" aria-pressed={title.trim() === i.text} onClick={() => { setTitle(i.text); setPickedKind(i.kind); setDetails(i.details ?? {}); setSitMode(sitModeOfDetail(i.kind, i.details?.ani)); setTitleTouched(false); }}>
                    <img src={NEED_ART[i.art]} alt="" loading="lazy" /><span className="text-[17px] leading-snug">{i.text}</span>
                  </button>
                ))}
              </div>
              {ideaPages > 1 && <button type="button" className={`${PB_LINK} self-start`} onClick={() => setIdeaPage((n) => n + 1)}>D'autres idées</button>}
            </div>
            <Link to="/questions?poser=1" className="inline-flex min-h-11 items-center self-start text-[16px] text-foreground/75 underline underline-offset-4" data-testid="need-form-ask-question">{QUESTIONS_COPY.fromNeedForm}</Link>
          </>
        )}

        {step === 2 && (
          <>
            <PbField label="C'est plutôt">
              <div className="pb-moods" role="group" aria-label="Le sujet">
                {(Object.keys(NEED_KINDS) as NeedKind[]).map((k) => <button key={k} type="button" aria-pressed={kind === k} className={pbChip(kind === k)} onClick={() => { if (k === kind) return; setPickedKind(k); setDetails({}); setSitMode(null); }}>{NEED_KINDS[k].label}</button>)}
              </div>
            </PbField>
            {visibleDetails(kind, details).map((f) => (
              <PbField key={`${kind}-${f.key}`} label={f.label} hint={f.hint ? `(${f.hint})` : undefined}>
                {f.options ? (
                  <div className="flex flex-wrap gap-2">{f.options.map((o) => <button key={o} type="button" aria-pressed={details[f.key] === o} className={pbChip(details[f.key] === o)} onClick={() => setDetail(f.key, o)}>{o}</button>)}</div>
                ) : (
                  <Input value={details[f.key] ?? ""} maxLength={80} aria-label={f.label} placeholder={f.placeholder} onChange={(e) => setDetails((d) => ({ ...d, [f.key]: e.target.value }))} className={FIELD} />
                )}
              </PbField>
            ))}
            {kind === "animal" && sitMode === "at_home" && homeStayNote()}
            {kind === "papiers" && <p className="m-0 text-[17px] text-foreground/75">Gardez vos mots de passe pour vous : la personne vous guide, vous tapez.</p>}
            <AlmaSays>{needRemark(kind, details)}</AlmaSays>
            <PbField label="Quelques mots de plus" hint={answers.length > 0 ? "(facultatif)" : undefined} id="mission-field-description" error={descTouched && !step2Valid ? "Touchez une réponse, ou écrivez une phrase : ce qu'il y a à faire." : undefined}>
              <Textarea id="mission-description-input" aria-label="Quelques mots de plus" value={words} rows={3} maxLength={MAX_DESCRIPTION_PREFILL} onChange={(e) => setWords(e.target.value)} onBlur={handleDescBlur} placeholder="Ce qui aide à se décider." className="bg-card text-[17px] md:text-[17px]" />
            </PbField>
            {notes}
          </>
        )}

        {step === 3 && (
          <>
            <PbField label="Le jour">
              <div className="flex flex-wrap gap-2">
                {NEED_WHEN.map((w) => <button key={w.value} type="button" aria-pressed={when === w.value} className={pbChip(when === w.value)} onClick={() => { const next = when === w.value ? "" : w.value; setWhen(next); if (next !== "jour") { setDateNeeded(""); setEndDate(""); setLonger(false); } if (next === "libre") setMoment(""); }}>{w.label}</button>)}
              </div>
              {when === "jour" && (
                <div className="mt-3 flex flex-col gap-3">
                  <div className="flex flex-wrap gap-2">
                    {days.map((d) => <button key={d.value} type="button" aria-pressed={!otherDay && dateNeeded === d.value} className={pbChip(!otherDay && dateNeeded === d.value)} onClick={() => { setOtherDay(false); setDateNeeded(d.value); if (endDate && endDate < d.value) setEndDate(""); }}>{d.label}</button>)}
                    <button type="button" aria-pressed={otherDay} className={pbChip(otherDay)} onClick={() => { setOtherDay(true); setDateNeeded(""); }}>Un autre jour</button>
                  </div>
                  {otherDay && <Input type="date" aria-label="Le jour" min={today} value={dateNeeded} onChange={(e) => { setDateNeeded(e.target.value); if (endDate && endDate < e.target.value) setEndDate(""); }} className={`${FIELD} max-w-[260px]`} />}
                  {dateNeeded && (longer
                    ? <label className="text-[16px] font-medium">Jusqu'au<Input type="date" min={dateNeeded} value={endDate} onChange={(e) => setEndDate(e.target.value)} className={`${FIELD} mt-1.5 max-w-[260px]`} /></label>
                    : <button type="button" className={`${PB_LINK} self-start`} onClick={() => setLonger(true)}>Sur plusieurs jours</button>)}
                </div>
              )}
            </PbField>
            {when === "libre" ? <AlmaSays>« Quand on peut », c'est souvent là qu'on trouve.</AlmaSays> : (
              <PbField label="Le moment">
                <div className="flex flex-wrap gap-2">{NEED_MOMENTS.map((m) => <button key={m} type="button" aria-pressed={moment === m} className={pbChip(moment === m)} onClick={() => setMoment(moment === m ? "" : m)}>{m}</button>)}</div>
              </PbField>
            )}
            {kind !== "outil" && (
              <PbField label="Le temps que ça prend" id="mission-field-duration">
                <div className="flex flex-wrap gap-2">{DURATIONS.map((d) => <button key={d.value} type="button" aria-pressed={duration === d.value} className={pbChip(duration === d.value)} onClick={() => setDuration(duration === d.value ? "" : d.value)}>{d.label}</button>)}</div>
                {durationIssue && (
                  <p className="m-0 mt-3 text-[16px]" role="note">{durationIssue.message} <button type="button" className={PB_LINK} onClick={() => setDuration(durationIssue.suggested)}>Utiliser « {DURATION_LABEL[durationIssue.suggested]} »</button></p>
                )}
              </PbField>
            )}
            {askSitMode && (kind !== "animal" || !details.ani) && (
              <PbField label={SIT_MODE_QUESTION_TITLE} id="sit-mode-question">
                <div className="flex flex-wrap gap-2">
                  {SIT_MODE_OPTIONS.map((o) => <button key={o.value} type="button" aria-pressed={sitMode === o.value} className={pbChip(sitMode === o.value)} onClick={() => { setSitMode(o.value); setSitHomeStayConfirmed(false); }}>{o.label}</button>)}
                </div>
                {sitMode === "at_helper" && <p className="m-0 mt-2 text-[16px] text-foreground/75">{AT_HELPER_NOTE}</p>}
                {sitMode === "at_home" && <div className="mt-3">{homeStayNote()}</div>}
              </PbField>
            )}
            <PbField label="Où ?" id="mission-field-place" error={placeTouched && (!city.trim() || !postalCode.trim()) ? `À compléter : ${[!city.trim() ? "Ville" : null, !postalCode.trim() ? "Code postal" : null].filter(Boolean).join(", ")}.` : undefined}>
              {placeFromProfileUsed && !placeEditing && city.trim() && postalCode.trim() ? (
                <p className="m-0 flex min-h-[52px] items-center gap-2 text-[18px]" data-testid="need-place-summary">
                  <MapPin className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />{city}, {postalCode}
                  <button type="button" onClick={() => setPlaceEditing(true)} className={`${PB_LINK} ml-3`} data-testid="need-place-edit">Modifier</button>
                </p>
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
                  inputClassName={FIELD}
                />
              )}
              <p className="m-0 mt-1 text-[16px] text-foreground/75">Seule la commune s'affiche. Vous donnez l'adresse à la personne que vous choisissez.</p>
            </PbField>
            <PbField label="Une photo" hint="(si vous voulez)" id="mission-field-photo">
              <MissionPhotoUpload userId={user!.id} photos={photos} onChange={setPhotos} onUploadingChange={setPhotoUploading} />
              {photoUploading && <p className="m-0 text-[16px] text-foreground/75">{tp("photo_uploading")}</p>}
            </PbField>
          </>
        )}

        {step === LAST_STEP && (
          <>
            <div id="mission-field-exchange" className="flex flex-col gap-3" data-testid="exchange-offer-field">
              <div className="flex flex-wrap gap-2" role="group" aria-label="En retour, je propose">
                {EXCHANGE_SUGGESTIONS.map((label) => {
                  const pressed = exchangeChips.includes(label);
                  return <button key={label} type="button" aria-pressed={pressed} onClick={() => toggleExchangeChip(label)} className={pbChip(pressed)}>{label}</button>;
                })}
              </div>
              <Input id="mission-exchange-free" aria-label="Ou en vos mots" value={exchangeFree} maxLength={EXCHANGE_OFFER_MAX} onChange={(e) => setExchangeFree(e.target.value)} placeholder="Ou en vos mots : une part de tarte aux pommes" className={FIELD} />
              {exchangeMoney && <p className="m-0 text-[16px]" role="note">Ici, on s'échange des services et des attentions : proposez plutôt un coup de main, un repas ou des légumes.</p>}
              <p className="m-0 text-[16px] text-foreground/75">{exchangeOffer ? "C'est largement assez." : "Un vrai merci suffit aussi."} Tout se fait sans argent, dans un sens comme dans l'autre.</p>
            </div>
            <div className="pb-inline">{paper}</div>
            <PbField label="Votre phrase" id="mission-field-title" error={titleLength < MIN_TITLE_LEN ? `Encore quelques mots (${titleLength}/${MIN_TITLE_LEN} caractères).` : undefined}>
              <Input aria-label="Votre phrase" value={title} maxLength={120} onChange={(e) => { if (!pickedKind) setPickedKind(kind); setTitle(e.target.value); }} className={FIELD} />
            </PbField>
            <PbField label="Quelques mots de plus" hint="(facultatif)">
              <Textarea aria-label="Quelques mots de plus" value={words} rows={3} maxLength={MAX_DESCRIPTION_PREFILL} onChange={(e) => setWords(e.target.value)} className="bg-card text-[17px] md:text-[17px]" />
            </PbField>
            <div className="flex flex-wrap gap-x-6">
              <button type="button" className={PB_LINK} onClick={() => setStep(2)}>Les détails</button>
              <button type="button" className={PB_LINK} onClick={() => setStep(3)}>Le jour et le lieu</button>
            </div>
            {notes}
            {/* Lot DEP-E1 : la portée vit dans la page, avant le bouton : les personnes que la vague peut prévenir. */}
            {audienceCount !== null && (
              <section className="rounded-2xl bg-pastel-sage px-5 py-4 text-pastel-sage-ink" data-testid="need-audience">
                <p className="m-0 font-heading text-[22px] font-semibold leading-tight">{needAudienceTitle(audienceCount)}</p>
                <p className="m-0 mt-1 text-[16px] leading-relaxed">{waveAudienceMessage(audienceCount)}</p>
              </section>
            )}
            {identityRecommended && <IdentityRecommendedHint compact />}
          </>
        )}
      </PublishShell>
    </>
  );
};

export default CreateSmallMission;
