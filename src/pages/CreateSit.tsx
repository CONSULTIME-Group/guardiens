import { thankForPoints } from "@/lib/keysThanks";
import { presenceExpectedLabel } from "@/lib/profileMatchingOptions";
import { useFeatureFlag } from "@/hooks/useFeatureFlag";
import { invalidateMySits } from "@/lib/dashboardShared";
import { getAppQueryClient } from "@/lib/appQueryClient";
import { storyTarget } from "@/lib/sitStoryRoute";
import { afterPublishTarget, isDesktopViewport } from "@/lib/afterPublish";
import { clearPublishIntent } from "@/lib/postOnboardingIntent";
import { Suspense, useState, useEffect, useRef, useCallback, type MouseEvent as ReactMouseEvent } from "react";
import ExpectationSuggestions from "@/components/sits/create/ExpectationSuggestions";
import { useIsMobile } from "@/hooks/use-mobile";
import { useLocation, useNavigate, useSearchParams } from "@/lib/router-compat";
import { readFormPrefill, readPublishVia } from "@/lib/formPrefill";
import { supabase } from "@/integrations/supabase/client";
import { petSpeciesLabelLower } from "@/lib/petLabels";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import ChipSelect from "@/components/profile/ChipSelect";
import Head from "@/components/seo/Head";
import EnvironmentPills, { ENV_KEYS } from "@/components/shared/EnvironmentPills";
import { Calendar, Home, PawPrint, ShieldCheck, MessageSquare, Users, ArrowLeft, AlertCircle, Zap, Eye, ChevronRight, ChevronLeft, Check, Image as ImageIcon, Star } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Link } from "@/lib/router-compat";
import { cn } from "@/lib/utils";
import { trackFirstAction, trackEvent } from "@/lib/analytics";
import { trackCowrite } from "@/lib/alma/cowrite";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { COUNTRIES } from "@/lib/countries";
import ImproveListingButton from "@/components/ai/ImproveListingButton";
import {
  MODERATED_FIELDS,
  moderateSitFields,
  describeFieldRefusal,
  type ModeratedFieldKey,
  type FieldVerdicts,
} from "@/lib/sitFieldModeration";
import InlinePhotoUpload from "@/components/sits/create/InlinePhotoUpload";
import CreateSitSetupStep from "@/components/sits/create/CreateSitSetupStep";
import DogWalkCard from "@/components/walks/DogWalkCard";
import InlineHousingTypeChoice from "@/components/sits/create/InlineHousingTypeChoice";
import InlineProfilePlaceBlock from "@/components/sits/create/InlineProfilePlaceBlock";
import { invalidateMyOnboardingStatus } from "@/lib/myProfile";
import { buildInlineHousingInsert, HOUSING_NOTICE_TEXT, entryMissing, firstNameFromAccount, isFirstNameUsable, step0EntryErrors, type HousingNotice } from "@/lib/sitCreateEntry";
import CreateSitExpress, { type CreateSitExpressProps } from "@/components/sits/create/CreateSitExpress";
import type { AlmaPublishExtras } from "@/components/sits/create/AlmaPublish";
import { useAlmaPublishOn } from "@/hooks/useAlmaPublishOn";
import GardePublish, { type GardePublishProps } from "@/components/sits/create/GardePublish";
import { useGardeMotOn } from "@/hooks/useGardeMotOn";
import { absenceNeed, followFacts, gardeTexts, HANDOFF_PATH, leaveHandoff } from "@/lib/gardeStory";
import { readSitPrep } from "@/lib/visitorPrep";
import { almaResumes, type AlmaReturnAbout } from "@/lib/almaPublish";
import SitCreateWelcome from "@/components/sits/create/SitCreateWelcome";
import { useHideBottomNav } from "@/components/layout/ChromeVisibility";
import { readExpressParams, isExpressActive, proposeExpressTexts, mergeExpressTexts, firstValidPreset, isIsoDay } from "@/lib/sitExpress";
import { computeReadiness } from "@/lib/ownerDeparture";
import { photoUploadErrorMessage, uploadOwnerGalleryPhoto } from "@/lib/uploadOwnerGalleryPhoto";
import type { InlineHousingResult } from "@/components/sits/create/InlineHousingBlock";
import AnnouncementPreviewDialog from "@/components/sits/owner/AnnouncementPreviewDialog";
import { AlmaBubble } from "@/components/ai/alma/AlmaBubble";
import AlmaTipLine from "@/components/ai/alma/AlmaTipLine";
import { shortNoticeTip } from "@/lib/almaMoments";
import { useUnsavedChanges } from "@/hooks/useUnsavedChanges";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import PetsEditor from "@/components/pets/PetsEditor";
import { pickSmartCover } from "@/lib/pickSmartCover";
import { sortForCover, withoutAnimalPhotos } from "@/lib/coverPriority";
import { normalizeCityTyping, normalizeCityName } from "@/lib/normalizeCity";
import { readFormDraft, writeFormDraft, clearFormDraft, getFormDraftSavedAt } from "@/lib/formDraft";
import { readSitPrefill } from "@/lib/missionContentGuards";
import { shouldApplyMissionDates } from "@/lib/missionSitMode";
import { makePlainTextPasteHandler } from "@/lib/pastePlainText";
import { DEFAULT_MAX_APPLICATIONS } from "@/lib/applicationCap";
import MaxApplicationsField from "@/components/sits/owner/MaxApplicationsField";
import {
  getSitPublishBlockers,
  getBlockingBlockers,
  buildSitPublishInput,
  MAX_TITLE_LENGTH,
  joinExpectations,
  MIN_SUB_DESCRIPTION,
  type PublishBlocker,
} from "@/lib/sitPublishRules";
import { describeSitWriteError, sitWriteErrorNeedsSignal } from "@/lib/sitDbErrors";
import { isIdentityComplete, resolveSetupState } from "@/lib/setupState";
import { ensureOwnerSpace, needsOwnerSpace, OWNER_SPACE_OPENED } from "@/lib/ownerSpace";
import PublishExitDialog from "@/components/sits/owner/PublishExitDialog";
import AnimalMentionDialog from "@/components/sits/owner/AnimalMentionDialog";
import PublishPhotoPromptDialog from "@/components/sits/owner/PublishPhotoPromptDialog";
import { analyzeHomePhoto, loadHomePhotoGap, type HomePhotoGap } from "@/lib/homePhotos";
import {
  countPropertyPhotos,
  expressHasPhoto,
  shouldPromptPublishPhotos,
  propertyPhotoUrls,
  withUploadedPhoto,
} from "@/lib/publishPhotoPrompt";

import { shouldPromptAnimalMention } from "@/lib/sitAnimalMention";
import { shouldOfferPublishExitChoice, type DraftHoldReason } from "@/lib/draftHoldReasons";
import { buildAbandonMetadata, buildCloseMarker, buildReopenMetadata, CLOSE_MARKER_KEY, resolveStep0Field, type AbandonExit, type Step0Field } from "@/lib/sitCreateAbandon";
import { reportError } from "@/lib/errorLogger";
import { isBareCreateEntry, periodsOverlap, resumeRedirectFor, type LiveSitLike } from "@/lib/ownerLiveSit";
import { formatDateRangeFr } from "@/lib/formatDateRangeFr";
import { localTodayIso } from "@/lib/localDate";
import { chooseDraftSource, localResumeDateFlags, resumeDraftDates } from "@/lib/sitDraftResume";
import { lazyWithRetry } from "@/lib/lazyWithRetry";
import type { ExitIntent } from "@/lib/sitCreateAbandon";
import { calendarDate, daysBetween, daysFromToday } from "@/lib/calendarDate";

/**
 * Lot PUB1 (07/11/2026) : « Décrire en une phrase » s'ouvre ici, dans une
 * fenêtre, au lieu d'envoyer vers le tableau de bord. Ce détour passait par
 * la porte du questionnaire et ramenait au formulaire vide : 12 personnes,
 * 0 brouillon généré du 01/10 au 07/11/2026.
 */
const SitDraftFromPrompt = lazyWithRetry(() => import("@/components/dashboard/SitDraftFromPrompt"), "SitDraftFromPrompt");

type LiveSitRow = LiveSitLike & { status: string };
/** Lot P1 : choix « Préparer une autre garde » mémorisé pour la session. */
const liveChoiceKey = (userId: string) => `guardiens.create-live-choice.${userId}`;

/** Lot 1 : compte arrivée v2 (copie locale de src/lib/arrivalFlag.ts, évite un module de plus dans la coquille). */
const isArrivalV2Account = (f: { enabled: boolean; appliesSince: string | null }, created: string | null | undefined) =>
  !!(f.enabled && f.appliesSince && created) && new Date(created!).getTime() >= new Date(f.appliesSince!).getTime();


interface PropertySummary {
  id: string;
  type: string;
  environment: string | null;
  equipments: string[];
  photos: string[];
  description: string | null;
  region_highlights?: string | null;
  rooms_count: number | null;
  bedrooms_count: number | null;
}


interface PetSummary {
  id?: string;
  character?: string | null;
  name: string;
  species: string;
  breed: string | null;
  photo_url: string | null;
  walk_duration: string | null;
  alone_duration: string | null;
  medication: string | null;
  activity_level: string | null;
}

interface OwnerSummary {
  preferred_sitter_types: string[];
  presence_expected: string | null;
  experience_required: boolean | null;
  visits_allowed: string | null;
  overnight_guest: string | null;
  rules_notes: string | null;
  meeting_preference: string[];
  handover_preference: string | null;
  welcome_notes: string | null;
  news_frequency: string | null;
  news_format: string[];
  communication_notes: string | null;
  environments: string[];
}

/**
 * Valeurs d'environnement acceptées par la base pour une annonce, plafonnées à
 * trois. Toute autre valeur fait échouer la publication côté base.
 */
const ALLOWED_SIT_ENVIRONMENTS = ENV_KEYS;
const sanitizeSitEnvironments = (values: unknown[]): string[] =>
  Array.from(
    new Set(
      values
        .map((v) => String(v ?? "").toLowerCase().trim())
        .filter((v) => ALLOWED_SIT_ENVIRONMENTS.includes(v)),
    ),
  ).slice(0, 3);

const envLabels: Record<string, string> = {

  city_center: "Centre-ville", suburban: "Périurbain", countryside: "Campagne",
  mountain: "Montagne", seaside: "Bord de mer", forest: "Forêt",
};
const typeLabels: Record<string, string> = {
  apartment: "Appartement", house: "Maison", farm: "Ferme", chalet: "Chalet", other: "Autre",
};
const speciesLabels: Record<string, string> = {
  dog: "🐕 Chien", cat: "🐈 Chat", horse: "🐴 Cheval", bird: "🐦 Oiseau",
  rodent: "🐹 Rongeur", fish: "🐠 Poisson", reptile: "🦎 Reptile",
  farm_animal: "🐄 Animal de ferme", nac: "🐾 NAC",
};
const walkLabels: Record<string, string> = { none: "Aucune", "30min": "30 min/jour", "1h": "1h/jour", "2h_plus": "2h+/jour" };
const aloneLabels: Record<string, string> = { never: "Jamais seul", "2h": "2h max", "6h": "6h max", all_day: "Toute la journée" };

const openToOptions = ["Familles", "Solo", "Couples", "Retraités", "Sans préférence"];

const MIN_SITS_OPTIONS = [
  { label: "Aucune exigence", value: 0 },
  { label: "1 garde+", value: 1 },
  { label: "3 gardes+", value: 3 },
  { label: "5 gardes+", value: 5 },
];

const STEPS = [
  { id: "essentiel", label: "L'essentiel" },
  { id: "garde", label: "La garde" },
  { id: "preferences", label: "Préférences" },
];

// Correspondance explicite entre chaque bloqueur de publication et l'étape du
// parcours qui porte réellement son ancre. Sans cette table, un clic depuis
// l'étape 2 vise un noeud non monté et le bouton reste sans effet.
const BLOCKER_STEP_BY_ID: Record<string, number> = {
  title: 0,
  "title-long": 0,
  dates: 0,
  "date-past": 0,
  "date-error": 0,
  "desc-reason": 0,
  "desc-expectations": 0,
  "desc-two-fields": 0,
  city: 0,
  pets: 2,
  cover: 2,
};

const STEP_BY_ANCHOR: Record<string, number> = {
  "sit-location-field": 0,
  "title-field": 0,
  "dates-field": 0,
  "description-field": 0,
  "pets-field": 2,
  "cover-picker-title": 2,
};

const stepForBlocker = (b: { id?: string; anchor?: string }): number | null => {
  if (b.id && typeof BLOCKER_STEP_BY_ID[b.id] === "number") return BLOCKER_STEP_BY_ID[b.id];
  if (b.anchor && typeof STEP_BY_ANCHOR[b.anchor] === "number") return STEP_BY_ANCHOR[b.anchor];
  return null;
};

// Relative time helper
function relativeTime(date: Date): string {
  const seconds = Math.round((Date.now() - date.getTime()) / 1000);
  if (seconds < 5) return "à l'instant";
  if (seconds < 60) return `il y a ${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `il y a ${minutes} min`;
  return `il y a ${Math.floor(minutes / 60)} h`;
}

const FirstAnnonceTip = () => {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;
  return (
    <div className="flex items-start gap-3 rounded-lg border-l-4 border-amber-400 bg-amber-50/60 p-3 mb-6">
      <div className="flex-1">
        <p className="text-sm text-amber-900">
          Première annonce ? <a href="/actualites/rediger-bonne-annonce-house-sitting" className="text-primary underline font-medium">Lisez nos conseils pour attirer les meilleurs gardiens →</a>
        </p>
      </div>
      <button onClick={() => setDismissed(true)} className="text-amber-500 hover:text-amber-700 text-lg leading-none shrink-0" aria-label="Fermer">×</button>
    </div>
  );
};

// Step progress indicator
const StepperBar = ({ currentStep, onStepClick }: { currentStep: number; onStepClick: (i: number) => void }) => (
  <div className="sticky top-12 md:top-0 z-30 bg-background border-b border-border pt-safe">
    <div className="max-w-3xl mx-auto px-4 py-3">
      <div className="flex items-center justify-between gap-1 mb-2">
        {STEPS.map((step, i) => (
          <button
            key={step.id}
            type="button"
            onClick={() => { if (i < currentStep) onStepClick(i); }}
            className={cn(
              // Lot LIS17 : étapes touchables au doigt (16 px mesurés).
              "flex-1 min-h-11 text-center text-xs font-medium transition-colors truncate",
              i === currentStep ? "text-primary" : i < currentStep ? "text-foreground cursor-pointer" : "text-muted-foreground cursor-default"
            )}
          >
            {i < currentStep ? (
              <span className="inline-flex items-center justify-center gap-1">
                <Check className="h-3 w-3 text-primary shrink-0" />
                <span className="hidden sm:inline">{step.label}</span>
              </span>
            ) : (
              <span>{i + 1}. {step.label}</span>
            )}
          </button>
        ))}
      </div>
      {/* Progress bar */}
      <div className="h-1 bg-muted rounded-full overflow-hidden">
        <div
          className="h-full bg-primary rounded-full transition-all duration-500"
          style={{ width: `${((currentStep + 1) / STEPS.length) * 100}%` }}
        />
      </div>
    </div>
  </div>
);

// Date sheet for mobile
const DateSheet = ({
  open, onOpenChange, label, value, onChange, min
}: {
  open: boolean; onOpenChange: (v: boolean) => void;
  label: string; value: string; onChange: (v: string) => void; min?: string;
}) => {
  // Démontage strict à la fermeture : une feuille fermée mais laissée dans le
  // DOM continue de capter la saisie et écrase la date de l'autre champ.
  if (!open) return null;
  return (
  <Sheet open={open} onOpenChange={onOpenChange}>
    <SheetContent side="bottom" className="rounded-t-2xl pb-safe">
      <SheetHeader>
        <SheetTitle className="text-left">{label}</SheetTitle>
      </SheetHeader>
      <div className="mt-4 pb-4">
        <Input
          type="date"
          value={value}
          min={min}
          onChange={e => onChange(e.target.value)}
          className="h-12 text-base w-full"
          autoFocus
        />
        <Button
          className="w-full mt-4 h-12 text-base"
          onClick={() => onOpenChange(false)}
        >
          Confirmer
        </Button>
      </div>
    </SheetContent>
  </Sheet>
  );
};

// Champ de date adaptatif : feuille mobile native, input desktop direct.
const DateField = ({
  id,
  label,
  value,
  onChange,
  min,
  invalid,
  onBlur,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  min?: string;
  invalid: boolean;
  onBlur?: () => void;
}) => {
  const isMobile = useIsMobile();
  const [sheetOpen, setSheetOpen] = useState(false);
  const displayValue = value
    ? new Date(value + "T12:00:00").toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" })
    : "JJ/MM/AAAA";
  const ariaLabel = value
    ? `Date de ${label.toLowerCase()} : ${new Date(value + "T12:00:00").toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })}`
    : `Date de ${label.toLowerCase()}, non renseignée`;

  return (
    <div>
      <Label htmlFor={id} className="text-xs text-muted-foreground mb-1 block">{label}</Label>
      {isMobile ? (
        <>
          <button
            id={id}
            type="button"
            onClick={() => setSheetOpen(true)}
            aria-label={ariaLabel}
            className={cn(
              "w-full h-12 text-base rounded-md border px-3 text-left flex items-center justify-between transition-colors",
              !value ? "text-muted-foreground border-input" : "text-foreground border-input",
              invalid ? "border-destructive" : ""
            )}
            onBlur={onBlur}
          >
            <span>{displayValue}</span>
            <Calendar className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </button>
          <DateSheet
            open={sheetOpen}
            onOpenChange={setSheetOpen}
            label={`Date de ${label.toLowerCase()}`}
            value={value}
            onChange={onChange}
            min={min}
          />
        </>
      ) : (
        <Input
          id={id}
          type="date"
          value={value}
          min={min}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          className={cn(
            "w-full h-12 text-base rounded-md border px-3",
            invalid ? "border-destructive" : "border-input"
          )}
        />
      )}
    </div>
  );
};

/**
 * Une copie locale ne vaut d'être restaurée que si elle porte réellement du
 * contenu. Sans ce contrôle, un formulaire ouvert puis quitté sans saisie
 * écrase le contenu chargé depuis une annonce source et annonce à tort une
 * restauration.
 */
export function localDraftHasContent(d: Record<string, any> | null | undefined): boolean {
  if (!d) return false;
  const texts = [d.title, d.absenceReason, d.sitterExpectations, d.ownerMessage, d.dailyRoutine, d.flexibleNotes, d.startDate, d.endDate, d.coverPhotoUrl, d.sitCity];
  if (texts.some((t) => typeof t === "string" && t.trim().length > 0)) return true;
  if (Array.isArray(d.openTo) && d.openTo.length > 0) return true;
  if (Array.isArray(d.sitEnvironments) && d.sitEnvironments.length > 0) return true;
  return false;
}

// Paramètres d'URL ?debut=YYYY-MM-DD&fin=YYYY-MM-DD depuis l'email saisonnier.
// On ignore tout paramètre absent, mal formé ou dans le passé, sans message.
export function parsePrefillDate(raw: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return null;
  const [y, m, d] = trimmed.split("-").map((n) => parseInt(n, 10));
  const date = new Date(y, m - 1, d, 12, 0, 0);
  if (
    date.getFullYear() !== y ||
    date.getMonth() !== m - 1 ||
    date.getDate() !== d
  ) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (date < today) return null;
  return trimmed;
}

export const CREATE_SIT_DOC_TITLE = "Publier une annonce de garde | Guardiens";

const CreateSit = () => {
  const { user, refreshProfile, switchRole } = useAuth();
  // Lot DEP1 (16/12/2026) : l'onglet gardait le titre de /publier (« Que souhaitez-vous publier ? »).
  useEffect(() => {
    const previous = document.title;
    document.title = CREATE_SIT_DOC_TITLE;
    return () => {
      document.title = previous;
    };
  }, []);
  // Lot X2 : un compte gardien qui enregistre une annonce reçoit l'espace propriétaire.
  const { toast } = useToast();
  const ownerSpaceAskedRef = useRef(false);
  const grantOwnerSpace = () => {
    if (!user || ownerSpaceAskedRef.current || !needsOwnerSpace((user as { role?: string }).role)) return;
    ownerSpaceAskedRef.current = true;
    void ensureOwnerSpace({ userId: user.id, role: (user as { role?: string }).role, refreshProfile, switchRole })
      // Lot ROLE1 : le membre apprend que son compte a désormais deux espaces.
      .then((opened) => { if (opened) toast(OWNER_SPACE_OPENED); });
  };
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const fromSitId = searchParams.get("from");
  const republishMode = (searchParams.get("mode") as "copy" | "adapt" | null) || null;
  const republishPrompt = searchParams.get("prompt") || "";
  const draftIdParam = searchParams.get("draftId") || searchParams.get("resume");
  // Lot A3 : origine lue à l'ouverture, gardée même si l'adresse change ensuite.
  const publishViaRef = useRef(readPublishVia(searchParams));
  // Lot EXP1 : express par défaut, sauf sortie explicite ou reprise existante.
  const expressParams = readExpressParams(searchParams);
  const expressActiveRef = useRef(false);
  // Lot ALP1 : Alma accompagne la publication, une question à la fois.
  const almaPublish = useAlmaPublishOn();
  // Lot PUBL4 : la garde, un mot laissé sur la table. Éteint, rien ne change.
  const garde = useGardeMotOn();
  const [pastDates, setPastDates] = useState<{ start: string; end: string } | null>(null);
  /** Brouillon repris : décidé une fois, au premier affichage (null : pas encore). */
  const almaResumeRef = useRef<boolean | null>(null);
  const expressStepsParams = new URLSearchParams(searchParams);
  expressStepsParams.set("express", "0");
  const expressStepsHref = `${location.pathname}?${expressStepsParams.toString()}`;

  const [currentStep, setCurrentStep] = useState(0);
  // Lot PREF1 : étape affichée, lue par le nettoyage de l'effet d'analytics.
  const currentStepRef = useRef(0);
  currentStepRef.current = currentStep;
  // Lot ANN1 : « À mon domicile » choisi d'office, le tri du besoin se fait par Alma ou par ce choix.
  const [sitLocation, setSitLocation] = useState<"home" | "away" | null>("home");
  const stepStartedAtRef = useRef<number>(Date.now());
  // Lot MES1 (21/11/2026) : « étape terminée » part aussi à la publication
  // réussie. Le parcours express n'a qu'un écran et la dernière étape du
  // parcours par étapes se termine par la publication, sans changement
  // d'étape : ni l'un ni l'autre n'émettait l'événement.
  const stepFlowRef = useRef<"steps" | "express">("steps");
  const trackStepCompleted = (step: number) => {
    void trackEvent("sits_create_step_completed", {
      metadata: { step, duration_ms: Date.now() - stepStartedAtRef.current, flow: stepFlowRef.current },
    });
  };
  const publishedRef = useRef(false);
  const lastStepRef = useRef<number>(0);
  const visitedStepsRef = useRef<Set<number>>(new Set());
  const funnelStartedAtRef = useRef<number>(Date.now());
  // Préremplissage des dates depuis l'email saisonnier : une seule fois, jamais
  // après une saisie utilisateur, et jamais quand un brouillon est repris.
  const datePrefilledRef = useRef(false);
  /** Lot E9 : titre repris d'un besoin d'entraide (null sinon), pour y appliquer ?debut=&fin=. */
  const missionPrefillTitleRef = useRef<string | null>(null);
  // Écran de choix à la sortie : annonce prête, jamais publiée, sortie demandée.
  const [sitPublishedAt, setSitPublishedAt] = useState<string | null>(null);
  const [exitChoiceOpen, setExitChoiceOpen] = useState(false);
  const pendingExitRef = useRef<(() => void) | null>(null);
  const [animalMentionOpen, setAnimalMentionOpen] = useState(false);
  const animalMentionConfirmedRef = useRef(false);
  const [completionPanel, setCompletionPanel] = useState<"pets" | "photo" | null>(null);
  /** Lot PUB4 : les animaux s'ajoutent après un toucher sur « Publier », la publication reprend sur place. */
  const petsForPublishRef = useRef(false);
  const [photoPromptOpen, setPhotoPromptOpen] = useState(false);
  const [photoPromptGap, setPhotoPromptGap] = useState<HomePhotoGap | undefined>(undefined);
  const [expressPhotoTip, setExpressPhotoTip] = useState<string | null>(null);
  const photoPromptConfirmedRef = useRef(false);


  // Analytics : les events d'étape sont émis plus bas, une fois le formulaire
  // réellement affiché, sinon l'étape 0 absorbe le temps de mise en route.


  // Lot P2 : mesure de l'abandon à l'étape 0, portée par sits_create_abandoned
  // (nom du dernier champ touché, brouillon enregistré ou non, formulaire
  // affiché ou non). Jamais de valeur saisie : src/lib/sitCreateAbandon.ts.
  const step0LastFieldRef = useRef<Step0Field | null>(null);
  const draftSavedRef = useRef(false);
  const formShownRef = useRef(false);
  const abandonEmittedRef = useRef(false);
  // Lot PUB1 : motif d'une sortie décidée par un geste du formulaire, et
  // brouillon existant (lien d'URL ou brouillon repris sans paramètre).
  const exitIntentRef = useRef<ExitIntent | null>(null);
  const draftIdRef = useRef<string | null>(null);
  // Lot ALP1d : une seule création à la fois. Un second enregistrement, ou la publication,
  // attend l'identifiant du premier au lieu de créer une annonce en double.
  const creatingRef = useRef<Promise<string | null> | null>(null);
  const createdIdRef = useRef<string | null>(null);
  const publishingRef = useRef(false);
  const markExit = (intent: ExitIntent) => { exitIntentRef.current = intent; };
  const noteStep0Field = useCallback((target: EventTarget | null) => {
    const field = resolveStep0Field(target);
    if (field) step0LastFieldRef.current = field;
  }, []);

  // Analytics : abandon sans publication, au changement de route (démontage)
  // ou à la fermeture de page (pagehide hors mise en cache), une seule fois.
  useEffect(() => {
    abandonEmittedRef.current = false;
    const emit = (exit: AbandonExit) => {
      if (publishedRef.current || abandonEmittedRef.current) return;
      abandonEmittedRef.current = true;
      void trackEvent("sits_create_abandoned", {
        transport: exit === "page_close" ? "beacon" : "default",
        metadata: buildAbandonMetadata({
          step: lastStepRef.current,
          hasDraftParam: !!draftIdParam,
          exit,
          formShown: formShownRef.current,
          lastField: step0LastFieldRef.current,
          draftSaved: draftSavedRef.current,
          intent: exitIntentRef.current,
          // Au démontage, l'adresse affichée est déjà la destination.
          nextPath: typeof window !== "undefined" ? window.location.pathname : null,
          draftExists: !!draftIdRef.current,
        }),
      });
    };
    // Lot PUB2 : retour dans le même onglet après une fermeture ou un
    // rechargement, pour distinguer un rechargement d'un vrai départ.
    try {
      const marker = sessionStorage.getItem(CLOSE_MARKER_KEY);
      if (marker) {
        sessionStorage.removeItem(CLOSE_MARKER_KEY);
        const nav = (performance.getEntriesByType?.("navigation")?.[0] as PerformanceNavigationTiming | undefined)?.type;
        const reopen = buildReopenMetadata(marker, Date.now(), nav);
        if (reopen) void trackEvent("sits_create_reopened", { source: "create_sit_page", metadata: reopen });
      }
    } catch { /* stockage indisponible : aucune mesure */ }
    const onPageHide = (event: PageTransitionEvent) => {
      if (event.persisted) return;
      if (!publishedRef.current && !abandonEmittedRef.current) {
        try {
          sessionStorage.setItem(CLOSE_MARKER_KEY, JSON.stringify(buildCloseMarker(lastStepRef.current, Date.now())));
        } catch { /* stockage indisponible */ }
      }
      emit("page_close");
    };
    window.addEventListener("pagehide", onPageHide);
    return () => {
      window.removeEventListener("pagehide", onPageHide);
      emit("route_change");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  const [title, setTitle] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [flexibleDates, setFlexibleDates] = useState(false);
  const [flexibleNotes, setFlexibleNotes] = useState("");
  // La description de la garde est saisie en deux micro-questions courtes,
  // puis concaténée dans `specificExpectations` (colonne specific_expectations).
  const [specificExpectations, setSpecificExpectations] = useState("");
  const [absenceReason, setAbsenceReason] = useState("");
  const [sitterExpectations, setSitterExpectations] = useState("");
  // Séparateur et recomposition : source unique, voir src/lib/sitPublishRules.ts.

  // Un texte existant reste intégralement dans la première question. Son sens
  // ne peut pas être déduit de sa mise en forme, même avec un double saut de ligne.
  const applyExpectations = useCallback((raw: string | null | undefined) => {
    const text = raw || "";
    setAbsenceReason(text);
    setSitterExpectations("");
    setSpecificExpectations(text);
    if (text.trim()) {
      toast({
        title: "Description à compléter",
        description:
          "Votre texte a été placé dans la première question. Répartissez-le si nécessaire, puis complétez vos attentes envers le gardien.",
      });
    }
  }, [toast]);

  const updateAbsenceReason = (v: string) => {
    setAbsenceReason(v);
    setSpecificExpectations(joinExpectations(v, sitterExpectations));
  };
  const updateSitterExpectations = (v: string) => {
    setSitterExpectations(v);
    setSpecificExpectations(joinExpectations(absenceReason, v));
  };
  const [openTo, setOpenTo] = useState<string[]>([]);
  const [isUrgent, setIsUrgent] = useState(false);
  const [sitEnvironments, setSitEnvironments] = useState<string[]>([]);
  const [minGardienSits, setMinGardienSits] = useState(0);
  const [maxApplications, setMaxApplications] = useState<number | null>(DEFAULT_MAX_APPLICATIONS);
  const [ownerMessage, setOwnerMessage] = useState("");
  const [dailyRoutine, setDailyRoutine] = useState("");
  const [coverPhotoUrl, setCoverPhotoUrl] = useState<string | null>(null);
  const [smartCover, setSmartCover] = useState<string | null>(null);
  const smartCoverAttemptedRef = useRef<string>("");

  const [sitCity, setSitCity] = useState<string>("");
  const [sitCountry, setSitCountry] = useState<string>("FR");
  const [acceptsSitterPets, setAcceptsSitterPets] = useState<"yes" | "no" | "discuss">("discuss");
  const [acceptsSitterChildren, setAcceptsSitterChildren] = useState<"yes" | "no" | "discuss">("discuss");

  // Touched state for blur validation
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const touch = (field: string) => setTouched(prev => ({ ...prev, [field]: true }));


  // Relative time ticker
  const [, setTick] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => setTick(t => t + 1), 10000);
    return () => clearInterval(interval);
  }, []);

  const [property, setProperty] = useState<PropertySummary | null>(null);
  const [pets, setPets] = useState<PetSummary[]>([]);
  // Étape de mise en route : logement, animaux, photo, remplissables sur place.
  // setupEntered mémorise le passage par cet écran, setupDismissed enregistre le
  // clic sur Continuer, sinon l'écran disparaîtrait tout seul dès le dernier champ.
  const [setupEntered, setSetupEntered] = useState(false);
  const [setupDismissed, setSetupDismissed] = useState(false);
  // Entrée volontaire depuis le formulaire : le retour doit rester possible.
  const [setupVoluntary, setSetupVoluntary] = useState(false);
  const showSetupRef = useRef(false);
  const setupSuspendedRef = useRef(false);

  const [moderationVerdicts, setModerationVerdicts] = useState<FieldVerdicts>({});
  const [ownerProfile, setOwnerProfile] = useState<OwnerSummary | null>(null);
  const [ownerPhotos, setOwnerPhotos] = useState<string[]>([]);
  // Galerie sans photo d'animal, seule éligible au scoring IA de couverture.
  const [ownerPlacePhotos, setOwnerPlacePhotos] = useState<string[]>([]);
  const [profileCompletion, setProfileCompletion] = useState(0);
  const [ownerCity, setOwnerCity] = useState<string>("");
  const [ownerHasCoords, setOwnerHasCoords] = useState(false);
  // Lot ENT1 (12/11/2026) : ce qui manque au profil se demande dans l'étape 0.
  // Les champs restent à l'écran pendant la visite, même une fois remplis.
  const [cityAsked, setCityAsked] = useState(false);
  const [firstNameAsked, setFirstNameAsked] = useState(false);
  const [inlineFirstName, setInlineFirstName] = useState("");
  const [housingNotice, setHousingNotice] = useState<HousingNotice | null>(null);
  const saveAfterHousingRef = useRef(false);
  const entryStateTrackedRef = useRef(false);
  // Annonce publiée à venir (lot N7) : le parcours express la signale.
  const [upcomingPublishedSitId, setUpcomingPublishedSitId] = useState<string | null>(null);
  // Lot P1 (19/10/2026) : annonces en ligne ou gardes confirmées à venir du
  // propriétaire. Elles servent à l'écran de choix d'une entrée nue (avant
  // toute saisie, donc avant tout brouillon) et à l'alerte de dates qui se
  // recoupent.
  const [liveSits, setLiveSits] = useState<LiveSitRow[]>([]);
  const bareEntry = isBareCreateEntry(searchParams);
  const [liveChoice, setLiveChoice] = useState<"checking" | "show" | "done">(bareEntry ? "checking" : "done");
  const [ownerBio, setOwnerBio] = useState<string>("");
  // Identité minimale (prénom, code postal, pays) collectée sur place quand
  // elle manque au profil, et date d'inscription pour sit_first_publish.
  const [profileFirstName, setProfileFirstName] = useState<string>("");
  const [profilePostalCode, setProfilePostalCode] = useState<string>("");
  const [profileCountry, setProfileCountry] = useState<string>("FR");
  const [profileCreatedAt, setProfileCreatedAt] = useState<string | null>(null);
  const arrivalFlag = useFeatureFlag("arrival_v2");
  const arrivalV2Account = isArrivalV2Account(arrivalFlag, profileCreatedAt);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const todayIso = localTodayIso();
    void supabase
      .from("sits")
      .select("id, status, title, start_date, end_date")
      .eq("user_id", user.id)
      .in("status", ["published", "confirmed"])
      .order("start_date", { ascending: true })
      .then(({ data }) => {
        if (cancelled) return;
        const rows = ((data ?? []) as LiveSitRow[]).filter((s) => !s.end_date || s.end_date >= todayIso);
        setLiveSits(rows);
        setLiveChoice((prev) => {
          if (prev !== "checking") return prev;
          if (rows.length === 0) return "done";
          try {
            if (sessionStorage.getItem(liveChoiceKey(user.id)) === "other") return "done";
          } catch { /* stockage indisponible : l'écran s'affiche */ }
          return "show";
        });
      }, () => { if (!cancelled) setLiveChoice("done"); });
    return () => { cancelled = true; };
  }, [user?.id]);
  const [publishing, setPublishing] = useState(false);
  const [isRepublish, setIsRepublish] = useState(false);
  const [sourceSitTitle, setSourceSitTitle] = useState<string | null>(null);
  const [draftId, setDraftId] = useState<string | null>(null);
  draftIdRef.current = draftId;
  const [savingDraft, setSavingDraft] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  // Fiabilité de la sauvegarde distante : un échec silencieux ne doit plus
  // laisser croire que tout est enregistré.
  const [remoteSaveFailed, setRemoteSaveFailed] = useState(false);
  const [unsavedRemote, setUnsavedRemote] = useState(false);
  const saveFailCountRef = useRef(0);
  const saveFailToastShownRef = useRef(false);
  const [adaptingWithAlma, setAdaptingWithAlma] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [audienceCount, setAudienceCount] = useState<number | null>(null);
  // Volume de diffusion annoncé dans l'aperçu, calculé à l'ouverture seulement.
  useEffect(() => {
    if (!previewOpen) return;
    const target = (sitCity || ownerCity || "").trim();
    if (!target) { setAudienceCount(null); return; }
    let cancelled = false;
    (async () => {
      try {
        const { geocodeCity } = await import("@/lib/geocode");
        const coords = await geocodeCity(target, sitCountry);
        if (cancelled || !coords) return;
        const { data } = await supabase.rpc("count_eligible_sitters", {
          p_lat: coords.lat,
          p_lng: coords.lng,
          p_radius_km: 100,
        });
        if (!cancelled) setAudienceCount(typeof data === "number" ? data : null);
      } catch {
        if (!cancelled) setAudienceCount(null);
      }
    })();
    return () => { cancelled = true; };
  }, [previewOpen, sitCity, ownerCity, sitCountry]);
  const [incompleteNudgeOpen, setIncompleteNudgeOpen] = useState(false);
  const incompleteNudgeSeenRef = useRef(false);
  const hasUserEditedRef = useRef(false);
  const initialLoadedRef = useRef(false);

  // Chantier 3, Concierge IA sur /sits/create : bulle Alma proposant de
  // décrire l'absence en une phrase plutôt que de remplir manuellement.
  // Ne s'affiche que sur formulaire vierge et hors reprise de brouillon.
  const [almaBubbleDismissed, setAlmaBubbleDismissed] = useState<boolean>(() => {
    try {
      return typeof window !== "undefined"
        && localStorage.getItem("sits_create_alma_dismissed") === "1";
    } catch {
      return false;
    }
  });
  const almaBubbleSeenRef = useRef(false);
  const isFormEmpty =
    !title && !startDate && !endDate && !ownerMessage && !dailyRoutine
    && !coverPhotoUrl && !specificExpectations && openTo.length === 0
    && sitEnvironments.length === 0 && !isUrgent && !flexibleDates
    && !flexibleNotes;
  const showAlmaCreateBubble =
    !almaBubbleDismissed
    && !draftIdParam
    && !fromSitId
    && !republishMode
    && !hasUserEditedRef.current
    && isFormEmpty
    && currentStep === 0;

  // Lot ANN1 : premier écran rassurant sur un formulaire vierge. Une fois
  // affiché, il reste en place pendant la saisie de l'étape 1 (aucun saut de
  // page à la première frappe) ; un brouillon repris ne le montre pas.
  // Lot ANN1b : « vierge » se juge sur ce que le membre écrit pour cette
  // annonce. Les champs repris du profil (environnement du logement, photo de
  // couverture, ouverture aux profils) ne comptent pas.
  const nothingWritten =
    !title && !startDate && !endDate && !ownerMessage && !dailyRoutine
    && !specificExpectations && !flexibleNotes && !isUrgent && !flexibleDates;
  const welcomeEligible =
    !draftIdParam && !fromSitId && !republishMode && nothingWritten && currentStep === 0;
  const [welcomeOn, setWelcomeOn] = useState(false);
  // Lot ANN1e : sur /sits/create, la barre de navigation basse est masquée,
  // comme sur le formulaire express et le parcours d'arrivée. La barre
  // « Enregistrer / Suivant » descend au bas de l'écran (--bottom-nav-h à 0)
  // et le micro d'Alma tient dans le premier écran d'un téléphone de 700 px.
  useHideBottomNav(true);
  // Lot ANN1c : décidé une seule fois, à la fin du chargement. Le repère
  // hasUserEditedRef passe à vrai dès que le profil préremplit un champ et ne
  // dit donc rien de la saisie du membre ; l'écran ne revient jamais ensuite
  // (un titre effacé garde le formulaire en place).
  useEffect(() => {
    if (loading || almaBubbleSeenRef.current) return;
    almaBubbleSeenRef.current = true;
    if (welcomeEligible) setWelcomeOn(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading]);

  const [almaPromptOpen, setAlmaPromptOpen] = useState(false);
  // Brouillon préparé par Alma : l'adresse change (?draftId=), la fenêtre se ferme.
  useEffect(() => { setAlmaPromptOpen(false); }, [draftIdParam]);
  const handleAlmaCreateIntent = useCallback(() => {
    try {
      void trackEvent("sits_create_alma_intent_clicked", { source: "/sits/create", metadata: { inline: true } });
    } catch { /* silent */ }
    setAlmaPromptOpen(true);
  }, []);

  const handleAlmaCreateDismiss = useCallback(() => {
    try {
      localStorage.setItem("sits_create_alma_dismissed", "1");
      void trackEvent("sits_create_alma_dismissed", { source: "/sits/create" });
    } catch { /* silent */ }
    setAlmaBubbleDismissed(true);
  }, []);

  // ---------------------------------------------------------------------------
  // Filet de sécurité local du brouillon d'annonce.
  //
  // Le brouillon distant part avec un délai de 1500 ms. Une fermeture d'onglet,
  // un plantage du navigateur ou une coupure réseau pendant cette fenêtre faisait
  // perdre la saisie. On duplique donc l'état du formulaire dans le stockage
  // local toutes les 300 ms, et on le restaure au chargement s'il est plus récent
  // que le brouillon distant.
  // ---------------------------------------------------------------------------
  type SitLocalDraft = {
    title: string;
    startDate: string;
    endDate: string;
    flexibleDates: boolean;
    flexibleNotes: string;
    absenceReason: string;
    sitterExpectations: string;
    openTo: string[];
    isUrgent: boolean;
    sitEnvironments: string[];
    minGardienSits: number;
    maxApplications: number | null;
    ownerMessage: string;
    dailyRoutine: string;
    coverPhotoUrl: string | null;
    sitCity: string;
    sitCountry: string;
    acceptsSitterPets: "yes" | "no" | "discuss";
    acceptsSitterChildren: "yes" | "no" | "discuss";
    sitLocation?: "home" | "away" | null;
    currentStep?: number;
    /** Identifiant du brouillon auquel appartient cette copie locale. */
    draftId?: string | null;
    /** Lot PUB2 : updated_at serveur du brouillon au moment de l'écriture. */
    baseUpdatedAt?: string | null;
  };
  // Lot PUB2 : dernier updated_at connu du brouillon en base (lecture ou
  // enregistrement), recopié dans chaque copie locale.
  const remoteBaseRef = useRef<string | null>(null);
  const localDraftKey = user ? `sit-create:${user.id}:${draftIdParam ?? fromSitId ?? "current"}` : null;
  // Clé historique posée lors d'une première visite sans paramètre d'URL. Au
  // retour via le dashboard, l'identifiant du brouillon change la clé, la copie
  // locale doit donc être récupérée puis migrée, mais uniquement si elle
  // n'appartient à aucun autre brouillon.
  const legacyLocalDraftKey = user ? `sit-create:${user.id}:current` : null;

  // Bascule depuis l'entraide : une mission qui ressemblait à une garde
  // reprend son texte ici. Un brouillon existant fait foi, on n'écrase rien.
  useEffect(() => {
    if (!user) return;
    if (draftIdParam || fromSitId) return;
    const prefill = readSitPrefill();
    if (!prefill) return;
    if (localDraftKey) {
      const existing = readFormDraft<SitLocalDraft>(localDraftKey);
      if (existing && localDraftHasContent(existing)) return;
    }
    if (prefill.title.trim()) setTitle(prefill.title.slice(0, 120));
    if (prefill.description.trim()) applyExpectations(prefill.description);
    missionPrefillTitleRef.current = prefill.title.trim() ? prefill.title.slice(0, 120) : "";
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);
  const applyLocalDraft = useCallback((d: SitLocalDraft) => {
    setTitle(d.title ?? "");
    setStartDate(d.startDate ?? "");
    setEndDate(d.endDate ?? "");
    setFlexibleDates(!!d.flexibleDates);
    setFlexibleNotes(d.flexibleNotes ?? "");
    setAbsenceReason(d.absenceReason ?? "");
    setSitterExpectations(d.sitterExpectations ?? "");
    setSpecificExpectations(joinExpectations(d.absenceReason ?? "", d.sitterExpectations ?? ""));
    setOpenTo(Array.isArray(d.openTo) ? d.openTo : []);
    setIsUrgent(!!d.isUrgent);
    setSitEnvironments(Array.isArray(d.sitEnvironments) ? d.sitEnvironments : []);
    setMinGardienSits(d.minGardienSits ?? 0);
    setMaxApplications(d.maxApplications ?? DEFAULT_MAX_APPLICATIONS);
    setOwnerMessage(d.ownerMessage ?? "");
    setDailyRoutine(d.dailyRoutine ?? "");
    if (d.coverPhotoUrl) setCoverPhotoUrl(d.coverPhotoUrl);
    setSitCity(d.sitCity ?? "");
    setSitCountry(d.sitCountry ?? "FR");
    setAcceptsSitterPets(d.acceptsSitterPets ?? "discuss");
    setAcceptsSitterChildren(d.acceptsSitterChildren ?? "discuss");
    if (d.sitLocation) setSitLocation(d.sitLocation);
    if (typeof d.currentStep === "number" && d.currentStep > 0) {
      setCurrentStep(prev => Math.max(prev, Math.min(d.currentStep as number, STEPS.length - 1)));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [localDraftRestored, setLocalDraftRestored] = useState(false);
  const [remoteDraftResumed, setRemoteDraftResumed] = useState(false);
  // Lot ANN1 : premier écran, retiré dès qu'un brouillon est repris.
  const showWelcome = welcomeOn && currentStep === 0 && !draftIdParam && !fromSitId && !republishMode && !remoteDraftResumed && !localDraftRestored;
  // Lot L3 : « Reprendre ce brouillon avec de nouvelles dates » (Alma) ouvre
  // le brouillon à l'étape des dates, après la reprise du brouillon.
  const resumeAtDates = searchParams.get("etape") === "dates";
  useEffect(() => {
    if (!resumeAtDates) return;
    const t = window.setTimeout(() => {
      setCurrentStep(0);
      document.getElementById("dates-field")?.scrollIntoView({ block: "center" });
    }, 400);
    return () => window.clearTimeout(t);
  }, [resumeAtDates, remoteDraftResumed, localDraftRestored]);
  // Restaure la copie locale si elle est postérieure au brouillon distant.
  const restoreLocalDraftIfFresher = useCallback((remoteUpdatedAt: string | null, remoteDraftId?: string | null, sourceLoaded?: boolean) => {
    if (!localDraftKey) return;
    // Republication : le contenu de l'annonce source fait autorité, aucune copie
    // locale ne doit venir l'écraser (ni afficher un message de restauration).
    if (sourceLoaded) return;
    // Identité du brouillon réellement ouvert, paramètre d'URL ou brouillon
    // distant chargé à défaut de paramètre.
    const currentIdentity = draftIdParam ?? fromSitId ?? remoteDraftId ?? null;
    // Contamination croisée : une copie locale n'est adoptée que si elle porte
    // le même identifiant, ou aucun identifiant alors qu'aucun brouillon
    // distant n'a été chargé. La règle vaut pour toutes les provenances.
    const isAdoptable = (d: SitLocalDraft | null): d is SitLocalDraft => {
      if (!d) return false;
      if (d.draftId) return d.draftId === currentIdentity;
      return !remoteDraftId && !fromSitId;
    };
    let stored = readFormDraft<SitLocalDraft>(localDraftKey);
    let savedAt = getFormDraftSavedAt(localDraftKey) ?? 0;
    if (!isAdoptable(stored)) stored = null;
    if (!stored && legacyLocalDraftKey && legacyLocalDraftKey !== localDraftKey) {
      const legacy = readFormDraft<SitLocalDraft>(legacyLocalDraftKey);
      if (isAdoptable(legacy)) {
        stored = legacy;
        savedAt = getFormDraftSavedAt(legacyLocalDraftKey) ?? 0;
        writeFormDraft<SitLocalDraft>(localDraftKey, legacy);
        clearFormDraft(legacyLocalDraftKey);
      }
    }
    if (!stored) return;
    // Une copie locale sans aucun contenu n'a rien à restaurer : l'appliquer
    // reviendrait à vider le formulaire tout en annonçant une restauration.
    if (!localDraftHasContent(stored)) return;
    const choice = chooseDraftSource({
      remoteUpdatedAt,
      localSavedAt: savedAt,
      localBaseUpdatedAt: stored.baseUpdatedAt ?? null,
    });
    if (choice.source === "remote") {
      if (choice.reason === "remote_changed_since_copy") {
        void trackEvent("sit_draft_local_copy_discarded", {
          source: "create_sit_page",
          metadata: { sit_id: remoteDraftId ?? null, reason: choice.reason },
        });
      }
      // Le distant est plus frais, mais l'étape atteinte n'y est pas stockée.
      if (typeof stored.currentStep === "number" && stored.currentStep > 0) {
        setCurrentStep(prev => Math.max(prev, Math.min(stored!.currentStep as number, STEPS.length - 1)));
      }
      return;
    }
    applyLocalDraft(stored);
    setLocalDraftRestored(true);
    void trackEvent("sit_draft_resumed", {
      source: "create_sit_page_local",
      metadata: {
        sit_id: stored.draftId ?? remoteDraftId ?? null,
        restored_step: typeof stored.currentStep === "number" ? stored.currentStep : 0,
        // La copie locale est appliquée telle quelle : aucune date n'est retirée.
        ...localResumeDateFlags(stored.startDate, localTodayIso()),
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localDraftKey, legacyLocalDraftKey, applyLocalDraft, draftIdParam, fromSitId]);



  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const [propRes, ownerRes, profileRes, galleryRes] = await Promise.all([
        supabase.from("properties").select("*").eq("user_id", user.id).limit(1).maybeSingle(),
        supabase.from("owner_profiles").select("*").eq("user_id", user.id).maybeSingle(),
        supabase.from("profiles").select("profile_completion, city, bio, first_name, postal_code, country, created_at, latitude, longitude").eq("id", user.id).single(),
        supabase.from("owner_gallery").select("photo_url, category").eq("user_id", user.id).order("position", { ascending: true }).limit(30),
      ]);

      let sourceSitRes: { data: any } | null = null;
      if (fromSitId) {
        sourceSitRes = await supabase.from("sits").select("title, specific_expectations, open_to, environments, min_gardien_sits, flexible_dates, max_applications, owner_message, daily_routine, city, country, accepts_sitter_pets, accepts_sitter_children").eq("id", fromSitId).single();
      }

      setProfileCompletion(profileRes.data?.profile_completion || 0);
      setOwnerCity(profileRes.data?.city || "");
      setCityAsked(!(profileRes.data?.city || "").trim());
      if (!isFirstNameUsable((profileRes.data as any)?.first_name)) {
        setFirstNameAsked(true);
        // Session locale, aucune lecture réseau de plus.
        const { data: authData } = await supabase.auth.getSession();
        setInlineFirstName(((profileRes.data as any)?.first_name || "").trim() || firstNameFromAccount(authData?.session?.user?.user_metadata));
      }
      setOwnerHasCoords(typeof (profileRes.data as any)?.latitude === "number" && typeof (profileRes.data as any)?.longitude === "number");
      setOwnerBio((profileRes.data as any)?.bio || "");
      setProfileFirstName((profileRes.data as any)?.first_name || "");
      setProfilePostalCode((profileRes.data as any)?.postal_code || "");
      setProfileCreatedAt((profileRes.data as any)?.created_at ?? null);
      const profileCountryCode = ((profileRes.data as any)?.country || "FR") as string;
      setProfileCountry(profileCountryCode);
      // Une annonce créée par un membre établi hors France part de son pays :
      // sinon elle serait géocodée comme française et invisible dans la
      // recherche autour de chez lui. Brouillon repris ou copie d'annonce :
      // le pays déjà enregistré sur l'annonce prime, on n'y touche pas.
      if (profileCountryCode !== "FR" && !draftIdParam && !fromSitId) {
        setSitCountry((prev) => (prev === "FR" ? profileCountryCode : prev));
      }
      // Couverture = le lieu, jamais un animal : la galerie est réordonnée
      // selon la priorité produit (logement, jardin, puis quartier, etc.).
      setOwnerPhotos(sortForCover((galleryRes.data || []) as any[]).map((g: any) => g.photo_url));
      setOwnerPlacePhotos(sortForCover(withoutAnimalPhotos((galleryRes.data || []) as any[])).map((g: any) => g.photo_url));

      if (sourceSitRes?.data) {
        const s = sourceSitRes.data;
        setTitle(s.title || "");
        setSourceSitTitle(s.title || null);
        applyExpectations(s.specific_expectations || "");
        setOpenTo(s.open_to || []);
        // Une annonce ancienne peut porter une valeur d'environnement obsolète,
        // on applique le même filtrage que partout ailleurs.
        setSitEnvironments(sanitizeSitEnvironments(s.environments || []));
        setMinGardienSits(s.min_gardien_sits || 0);
        setFlexibleDates(s.flexible_dates || false);
        setMaxApplications(s.max_applications || null);
        setOwnerMessage(s.owner_message || "");
        setDailyRoutine(s.daily_routine || "");
        setSitCity((s as any).city || "");
        setSitCountry((s as any).country || "FR");
        setAcceptsSitterPets(((s as any).accepts_sitter_pets as any) || "discuss");
        setAcceptsSitterChildren(((s as any).accepts_sitter_children as any) || "discuss");
        setIsRepublish(true);
        // Le lieu de garde n'est pas persisté en base et seule la garde à
        // domicile est supportée : sans cela, l'étape 1 d'une republication
        // reste vide alors que le contenu a bien été copié.
        setSitLocation("home");
        try {
          trackEvent("alma_republish_bubble_seen", {
            source: "create_sit_page",
            metadata: { source_sit_id: fromSitId, mode: republishMode || "copy" },
          });
        } catch {}

        // Mode "adapt" : appelle l'edge function pour réécrire les champs texte
        // à partir du prompt utilisateur. Le formulaire reste éditable pendant l'appel.
        if (republishMode === "adapt" && republishPrompt.trim().length >= 10 && fromSitId) {
          setAdaptingWithAlma(true);
          try {
            const { data: adapted, error: adaptErr } = await supabase.functions.invoke(
              "adapt-sit-with-alma",
              { body: { sourceSitId: fromSitId, prompt: republishPrompt.trim() } },
            );
            if (adaptErr || !adapted || (adapted as any).error) {
              console.error("[CreateSit] adapt-sit-with-alma failed", adaptErr, adapted);
              const status = (adaptErr as any)?.context?.status ?? (adaptErr as any)?.status;
              const msg = status === 429
                ? "Vous avez atteint la limite d'adaptations pour cette heure, réessayez plus tard."
                : status === 402
                  ? "Les crédits de l'assistante sont épuisés pour le moment."
                  : "L'assistante n'a pas pu adapter votre annonce.";
              toast({
                variant: "destructive",
                title: "Adaptation Alma indisponible",
                description: msg + " Vous pouvez éditer manuellement.",
              });
            } else {
              const a = adapted as any;
              if (typeof a.title === "string" && a.title.length > 0) setTitle(a.title);
              if (typeof a.specific_expectations === "string") applyExpectations(a.specific_expectations);
              if (typeof a.daily_routine === "string") setDailyRoutine(a.daily_routine);
              if (typeof a.owner_message === "string") setOwnerMessage(a.owner_message);
              if (Array.isArray(a.open_to)) setOpenTo(a.open_to);
              // La base plafonne à 3 environnements et n'accepte qu'une liste
              // fermée de valeurs : on filtre avant d'appliquer, sinon la
              // publication est refusée par un contrôle en base.
              if (Array.isArray(a.environments)) setSitEnvironments(sanitizeSitEnvironments(a.environments));
              try {
                trackEvent("alma_republish_adapted", {
                  source: "create_sit_page",
                  metadata: { source_sit_id: fromSitId },
                });
              } catch {}
              toast({
                title: "Brouillon adapté",
                description: "Alma a réécrit les champs à partir de vos ajustements. Relisez avant de publier.",
              });
            }
          } catch (e) {
            // Le détail technique reste en console : l'utilisateur reçoit une
            // phrase compréhensible, jamais le texte brut du serveur.
            console.error("[CreateSit] adapt-sit-with-alma threw", e);
            toast({
              variant: "destructive",
              title: "Adaptation Alma indisponible",
              description: "L'assistante n'a pas pu adapter votre annonce. Votre brouillon reste tel quel, vous pouvez l'éditer manuellement.",
            });

          } finally {
            setAdaptingWithAlma(false);
          }
        }
      }

      let remoteDraftUpdatedAt: string | null = null;
      let remoteDraftId: string | null = null;
      if (!sourceSitRes?.data) {
        let draftRes: { data: any } | null = null;
        if (draftIdParam) {
          draftRes = await supabase.from("sits").select("*").eq("id", draftIdParam).eq("user_id", user.id).eq("status", "draft").maybeSingle();
          if (!draftRes?.data) {
            // Lot P1 : le lien ne désigne plus un brouillon (souvent un ancien
            // email de relance après publication). Seconde lecture par
            // identifiant et propriétaire, puis redirection et message neutre.
            const { data: current } = await supabase
              .from("sits").select("id, status").eq("id", draftIdParam).eq("user_id", user.id).maybeSingle();
            const redirect = resumeRedirectFor((current as { id: string; status?: string } | null) ?? null);
            toast({ title: redirect.title, description: redirect.description });
            markExit("not_a_draft");
            navigate(redirect.to, { replace: true });
            return;
          }
        } else {
          // Lot P1 : même brouillon que la carte du tableau de bord (le plus
          // récemment modifié).
          draftRes = await supabase.from("sits").select("*").eq("user_id", user.id).eq("status", "draft").order("updated_at", { ascending: false }).limit(1).maybeSingle();
        }
        if (draftRes?.data) {
          const d = draftRes.data;
          remoteDraftUpdatedAt = (d as any).updated_at || (d as any).created_at || null;
          remoteDraftId = d.id;
          remoteBaseRef.current = remoteDraftUpdatedAt;
          // Dates comparées au calendrier de l'appareil (lot PUB1) : une date
          // du jour reste valable au Chili ou en Polynésie en soirée.
          const resumed = resumeDraftDates(d.start_date, d.end_date, localTodayIso());
          const cleanStart = resumed.start;
          const cleanEnd = resumed.end;
          const datesWerePast = resumed.cleared;
          setDraftId(d.id);
          // Une annonce publiée puis dépubliée est un choix assumé : l'écran
          // de choix à la sortie ne la concerne pas.
          setSitPublishedAt((d as any).published_at ?? null);
          setTitle(d.title || "");
          setStartDate(cleanStart);
          setEndDate(cleanEnd);
          setFlexibleDates(d.flexible_dates || !!(d as any).flexibility_notes);
          setFlexibleNotes((d as any).flexibility_notes || "");
          // Restauration fidèle si les deux sous-champs bruts existent en base
          // (brouillons créés après le correctif). Sinon, repli historique.
          const rawReason: string = ((d as any).absence_reason || "").trim();
          const rawSitterExp: string = ((d as any).sitter_expectations || "").trim();
          const faithfulRestore = !!(rawReason || rawSitterExp);
          if (faithfulRestore) {
            setAbsenceReason(rawReason);
            setSitterExpectations(rawSitterExp);
            setSpecificExpectations(joinExpectations(rawReason, rawSitterExp));
          } else {
            applyExpectations(d.specific_expectations || "");
          }
          setOpenTo(d.open_to || []);
          setIsUrgent(d.is_urgent || false);
          setSitEnvironments(d.environments || []);
          setMinGardienSits(d.min_gardien_sits || 0);
          setMaxApplications(d.max_applications ?? DEFAULT_MAX_APPLICATIONS);
          setOwnerMessage(d.owner_message || "");
          setDailyRoutine(d.daily_routine || "");
          setCoverPhotoUrl(d.cover_photo_url || null);
          setSitCity((d as any).city || "");
          setSitCountry((d as any).country || "FR");
          setAcceptsSitterPets(((d as any).accepts_sitter_pets as any) || "discuss");
          setAcceptsSitterChildren(((d as any).accepts_sitter_children as any) || "discuss");
          // Le lieu de garde n'est pas persisté en base et seul le domicile est
          // réellement supporté par le formulaire : tout brouillon existant est
          // donc un brouillon à domicile. Sans cela, l'étape 1 paraît vide.
          const rawExpectations = d.specific_expectations || "";
          const hasContent = !!(d.title || rawExpectations || cleanStart || d.daily_routine || d.owner_message);
          if (hasContent) setSitLocation("home");
          // L'étape atteinte n'est pas stockée en base, on la recalcule à partir
          // du contenu pour ne pas refaire franchir l'étape 1.
          // Cas legacy (pas de sous-champs bruts en base) : une description
          // historique ne peut pas être répartie de façon fiable, on reste à l'étape 0.
          const titleOk = !!(d.title || "").trim() && (d.title || "").trim().length <= MAX_TITLE_LENGTH;
          const datesOk = !!cleanStart && !!cleanEnd && cleanEnd >= cleanStart;
          const subFieldsOk = faithfulRestore
            && rawReason.length >= MIN_SUB_DESCRIPTION
            && rawSitterExp.length >= MIN_SUB_DESCRIPTION;
          const step0Complete = titleOk && datesOk && subFieldsOk;
          if (step0Complete) setCurrentStep(prev => Math.max(prev, 1));
          if (hasContent) setRemoteDraftResumed(true);
          if (datesWerePast) setPastDates({ start: String(d.start_date ?? "").slice(0, 10), end: String(d.end_date ?? "").slice(0, 10) });
          if (draftIdParam) {
            const days = d.created_at
              ? Math.round((Date.now() - new Date(d.created_at).getTime()) / 86_400_000)
              : null;
            void trackEvent("sit_draft_resumed", {
              source: "create_sit_page",
              metadata: {
                sit_id: d.id,
                days_since_created: days,
                restored_step: step0Complete ? 1 : 0,
                dates_cleared: datesWerePast,
                had_dates: resumed.hadDates,
              },
            });
          }
        }
      }

      if (propRes.data) {
        const p = propRes.data;
        setProperty({
          id: p.id, type: p.type, environment: p.environment,
          equipments: (p as any).equipments || [], photos: (p as any).photos || [],
          description: p.description, region_highlights: (p as any).region_highlights ?? null,
          rooms_count: p.rooms_count, bedrooms_count: p.bedrooms_count,

        });
        const { data: petsData } = await supabase.from("pets").select("*").eq("property_id", p.id);
        setPets(petsData?.map(a => ({
          id: a.id, character: a.character, name: a.name, species: a.species, breed: a.breed,
          photo_url: a.photo_url, walk_duration: a.walk_duration,
          alone_duration: a.alone_duration, medication: a.medication, activity_level: a.activity_level,
        })) || []);
      }

      if (ownerRes.data) {
        const o = ownerRes.data;
        setOwnerProfile({
          preferred_sitter_types: o.preferred_sitter_types || [],
          presence_expected: o.presence_expected, experience_required: o.experience_required,
          visits_allowed: o.visits_allowed, overnight_guest: o.overnight_guest,
          rules_notes: o.rules_notes, meeting_preference: o.meeting_preference || [],
          handover_preference: o.handover_preference, welcome_notes: o.welcome_notes,
          news_frequency: o.news_frequency, news_format: o.news_format || [],
          communication_notes: o.communication_notes,
          environments: (o as any).environments || [],
        });
        if (!fromSitId && !draftIdParam) {
          setSitEnvironments(prev => (prev.length > 0 ? prev : ((o as any).environments || [])));
        }
      }
      restoreLocalDraftIfFresher(remoteDraftUpdatedAt, remoteDraftId, !!sourceSitRes?.data);
      setLoading(false);
      setTimeout(() => { initialLoadedRef.current = true; }, 300);
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, fromSitId, draftIdParam]);

  // Préremplissage des dates depuis l'email saisonnier (?debut=&fin=).
  // Le paramètre resume gagne : s'il est présent, on ignore debut/fin.
  // Le préremplissage ne s'applique qu'au premier rendu d'un formulaire vierge,
  // jamais quand un brouillon ou une annonce source est repris.
  useEffect(() => {
    if (datePrefilledRef.current) return;
    if (loading) return;
    // Lot FIN1 : « Vos prochaines dates » ouvre la copie avec les nouvelles dates.
    if (fromSitId && republishMode === "copy" && !draftIdParam && !searchParams.get("resume")) {
      const debut = parsePrefillDate(searchParams.get("debut"));
      const fin = parsePrefillDate(searchParams.get("fin"));
      if (debut || fin) {
        if (debut) setStartDate(debut);
        if (fin && (!debut || fin >= debut)) setEndDate(fin);
        datePrefilledRef.current = true;
      }
      return;
    }
    if (draftIdParam || fromSitId || republishMode || searchParams.get("resume")) return;
    // Lot E9 : texte repris d'un besoin, encore à l'écran, sans brouillon repris.
    if (shouldApplyMissionDates({
      prefillTitle: missionPrefillTitleRef.current, title, remoteDraftResumed, localDraftRestored, startDate, endDate,
    })) {
      const debut = parsePrefillDate(searchParams.get("debut"));
      const fin = parsePrefillDate(searchParams.get("fin"));
      if (debut) setStartDate(debut);
      if (fin && (!debut || fin >= debut)) setEndDate(fin);
      datePrefilledRef.current = true;
      return;
    }
    const formEmpty =
      !title && !startDate && !endDate && !ownerMessage && !dailyRoutine &&
      !coverPhotoUrl && !specificExpectations && openTo.length === 0 &&
      sitEnvironments.length === 0 && !isUrgent && !flexibleDates && !flexibleNotes;
    if (!formEmpty) return;
    const debut = parsePrefillDate(searchParams.get("debut"));
    const fin = parsePrefillDate(searchParams.get("fin"));
    if (debut) setStartDate(debut);
    if (fin && (!debut || fin >= debut)) setEndDate(fin);
    // Lot J2-A : titre et description proposés par Alma, relus avant publication.
    const alma = readFormPrefill(searchParams, { titleMax: MAX_TITLE_LENGTH, descriptionMax: 1000 });
    if (alma.title) setTitle(alma.title);
    if (alma.description) applyExpectations(alma.description);
    datePrefilledRef.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading]);

  // Auto-save draft (debounced)
  useEffect(() => {
    if (!user || !property || !initialLoadedRef.current) return;
    hasUserEditedRef.current = true;
    setUnsavedRemote(true);
    const t = setTimeout(async () => {
      await saveDraft({ silent: true });
    }, 1500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, startDate, endDate, flexibleDates, flexibleNotes, specificExpectations, openTo, isUrgent, sitEnvironments, minGardienSits, maxApplications, ownerMessage, dailyRoutine, coverPhotoUrl, sitCity, sitCountry, acceptsSitterPets, acceptsSitterChildren]);

  // Lot PUB2 : une copie locale reprise est plus récente que la base. Elle
  // part en base sans attendre une frappe, sinon l'autre appareil (ou une
  // reprise après effacement du téléphone) retrouvait l'ancienne version.
  useEffect(() => {
    if (!localDraftRestored || loading || !user || !property) return;
    const t = setTimeout(() => { void saveDraft({ silent: true }); }, 1500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localDraftRestored, loading, property]);

  // Copie locale immédiate (300 ms), indépendante du réseau et du brouillon distant.
  const [localDraftSavedAt, setLocalDraftSavedAt] = useState<number | null>(null);
  useEffect(() => {
    if (!localDraftKey || loading) return;
    // Rien n'est écrit tant que l'utilisateur n'a pas réellement saisi quelque
    // chose : un contenu simplement pré-rempli depuis une annonce source ne doit
    // pas créer de copie locale, ni afficher le badge d'enregistrement local.
    if (!initialLoadedRef.current) return;
    const snapshot: SitLocalDraft = {
      title, startDate, endDate, flexibleDates, flexibleNotes,
      absenceReason, sitterExpectations, openTo, isUrgent, sitEnvironments,
      minGardienSits, maxApplications, ownerMessage, dailyRoutine,
      coverPhotoUrl, sitCity, sitCountry, acceptsSitterPets, acceptsSitterChildren,
      sitLocation, currentStep,
      draftId: draftIdParam ?? fromSitId ?? draftId ?? null,
      baseUpdatedAt: remoteBaseRef.current,
    };
    // Aucune copie locale sur un formulaire vide : rien à sauvegarder, donc pas
    // de badge d'enregistrement local trompeur.
    if (!localDraftHasContent(snapshot)) return;
    const t = setTimeout(() => {
      // Horodatage serveur lu à l'écriture : un enregistrement terminé pendant
      // les 300 ms ne laisse pas une base périmée dans la copie.
      writeFormDraft<SitLocalDraft>(localDraftKey, { ...snapshot, baseUpdatedAt: remoteBaseRef.current });
      setLocalDraftSavedAt(Date.now());
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localDraftKey, loading, title, startDate, endDate, flexibleDates, flexibleNotes, absenceReason, sitterExpectations, openTo, isUrgent, sitEnvironments, minGardienSits, maxApplications, ownerMessage, dailyRoutine, coverPhotoUrl, sitCity, sitCountry, acceptsSitterPets, acceptsSitterChildren, sitLocation, currentStep, draftId, draftIdParam, fromSitId]);


  // Smart cover picker : scoring IA de la galerie, silencieux si quota/rate-limit.
  // Se déclenche à l'arrivée sur l'étape Préférences si le propriétaire n'a rien
  // choisi explicitement et si la galerie n'a pas déjà été scorée.
  useEffect(() => {
    if (currentStep !== 2) return;
    if (coverPhotoUrl) return;
    if (ownerPlacePhotos.length < 2) return;
    const sig = ownerPlacePhotos.slice().sort().join("|");
    if (smartCoverAttemptedRef.current === sig) return;
    smartCoverAttemptedRef.current = sig;
    const fallback = ownerPlacePhotos[0] ?? null;
    pickSmartCover(ownerPlacePhotos, fallback).then((best) => {
      if (best) setSmartCover(best);
    });
  }, [currentStep, ownerPlacePhotos, coverPhotoUrl]);

  // Garde-fou de sortie : tant qu'une modification n'est pas enregistrée à
  // distance, on prévient avant la fermeture de l'onglet.
  useUnsavedChanges(unsavedRemote);

  // Lot ENT1 : sans logement, rien ne peut s'enregistrer (sits.property_id non
  // nul). Le clic mène au bloc « Votre logement », la saisie reste en place.
  const askHousing = (notice: HousingNotice) => {
    setHousingNotice(notice);
    setPreviewOpen(false);
    setCurrentStep(0);
    setTimeout(() => {
      if (typeof document === "undefined") return;
      document.getElementById("sit-housing-field")?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 80);
  };

  const handleSaveAndExit = async () => {
    if (!property) {
      void trackEvent("sits_create_save_needs_housing", { source: "/sits/create" });
      askHousing("save");
      return;
    }
    const id = await saveDraft();
    if (id) {
      markExit("save_and_exit");
      void trackEvent("sit_draft_saved_manually", {
        source: "create_sit_page",
        metadata: { sit_id: id },
      });
      // Annonce publiable jamais publiée : quitter exige un choix explicite.
      if (offerExitChoiceIfReady(() => navigate("/dashboard"), "save_and_exit")) return;
      toast({ title: "Brouillon enregistré", description: "Vous pourrez le reprendre depuis votre tableau de bord." });
      navigate("/dashboard");
    }
  };



  /** L'annonce n'est plus un brouillon : même message et même destination qu'à l'ouverture d'un ancien lien. */
  const leaveIfHandled = async (id: string): Promise<boolean> => {
    if (!user) return false;
    const { data, error } = await supabase.from("sits").select("id, status").eq("id", id).eq("user_id", user.id).maybeSingle();
    const current = data as { id: string; status?: string } | null;
    if (error || !current?.status || current.status === "draft") return false;
    if (publishedRef.current) return true;
    publishedRef.current = true;
    if (localDraftKey) clearFormDraft(localDraftKey);
    setUnsavedRemote(false);
    const redirect = resumeRedirectFor(current as Parameters<typeof resumeRedirectFor>[0]);
    toast({ title: redirect.title, description: redirect.description });
    markExit("not_a_draft");
    navigate(redirect.to, { replace: true });
    return true;
  };

  const saveDraft = async ({ silent = false }: { silent?: boolean } = {}) => {
    if (!user || !property) return null;
    // La publication écrit la même annonce : rien ne s'enregistre pendant ni après.
    if (publishingRef.current || publishedRef.current) return createdIdRef.current ?? draftId;
    if (creatingRef.current) await creatingRef.current;
    const currentId = draftId ?? createdIdRef.current;
    // Anti-brouillon fantôme : ne pas créer de brouillon vide en base.
    // Si aucun draft existant ET aucun champ utilisateur rempli, on n'écrit rien.
    const today = localTodayIso();
    const safeStart = startDate && startDate >= today ? startDate : null;
    const safeEnd = endDate && endDate >= today && (!safeStart || endDate >= safeStart) ? endDate : null;
    const hasAnyContent = !!(
      title.trim() || safeStart || safeEnd || flexibleDates || flexibleNotes.trim()
      || specificExpectations.trim() || openTo.length > 0 || isUrgent
      || sitEnvironments.length > 0 || minGardienSits > 0
      || ownerMessage.trim() || dailyRoutine.trim() || coverPhotoUrl
      || sitCity.trim()
    );
    if (!currentId && !hasAnyContent) return null;
    setSavingDraft(true);
    let endCreation: (id: string | null) => void = () => {};
    if (!currentId) creatingRef.current = new Promise((resolve) => { endCreation = resolve; });
    try {
      const expectations = specificExpectations;
      const payload: any = {
        user_id: user.id,
        property_id: property.id,
        title: title || "",
        start_date: safeStart,
        end_date: safeEnd,
        flexible_dates: flexibleDates,
        specific_expectations: expectations,
        absence_reason: absenceReason || null,
        sitter_expectations: sitterExpectations || null,
        flexibility_notes: flexibleDates && flexibleNotes.trim() ? flexibleNotes.trim() : null,
        open_to: openTo,
        is_urgent: isUrgent,
        environments: sanitizeSitEnvironments(sitEnvironments),
        min_gardien_sits: minGardienSits,
        max_applications: maxApplications,
        owner_message: ownerMessage.trim() || null,
        daily_routine: dailyRoutine.trim() || null,
        cover_photo_url: coverPhotoUrl ?? smartCover ?? (ownerPhotos[0] || null) ?? null,

        city: sitCity.trim() || null,
        country: sitCountry.trim() || "FR",
        accepts_sitter_pets: acceptsSitterPets,
        accepts_sitter_children: acceptsSitterChildren,
      };
      // Lot PUB2 : la copie locale contient au moins ce qui vient d'être
      // enregistré, elle dérive donc de cette version serveur. Sans cela, le
      // rechargement suivant la croyait dépassée par son propre enregistrement
      // et écartait les frappes faites pendant l'envoi.
      const rebaseLocalCopy = (base: string) => {
        if (!localDraftKey) return;
        const stored = readFormDraft<SitLocalDraft>(localDraftKey);
        if (stored) writeFormDraft<SitLocalDraft>(localDraftKey, { ...stored, baseUpdatedAt: base });
      };
      const markSaved = () => {
        draftSavedRef.current = true;
        saveFailCountRef.current = 0;
        saveFailToastShownRef.current = false;
        setRemoteSaveFailed(false);
        setUnsavedRemote(false);
        setLastSavedAt(new Date());
      };
      if (currentId) {
        const { data: savedRows, error } = await supabase
          .from("sits").update(payload).eq("id", currentId).eq("status", "draft").select("updated_at");
        if (error) throw error;
        // Aucune ligne écrite : publiée ou retirée ailleurs (autre onglet, autre appareil), ou session perdue.
        if (savedRows && (savedRows as unknown[]).length === 0) {
          if (publishingRef.current || publishedRef.current) return currentId;
          if (await leaveIfHandled(currentId)) return null;
          throw new Error("draft_not_written");
        }
        const savedAt = (savedRows as Array<{ updated_at?: string | null }> | null)?.[0]?.updated_at;
        if (savedAt) {
          remoteBaseRef.current = savedAt;
          rebaseLocalCopy(savedAt);
        }
        markSaved();
        return currentId;
      } else {
        const { data, error } = await supabase.from("sits").insert({ ...payload, status: "draft" as any }).select("id, updated_at").single();
        if (error) throw error;
        const insertedAt = (data as { updated_at?: string | null }).updated_at ?? null;
        if (insertedAt) {
          remoteBaseRef.current = insertedAt;
          rebaseLocalCopy(insertedAt);
        }
        createdIdRef.current = data.id;
        endCreation(data.id);
        setDraftId(data.id);
        markSaved();
        grantOwnerSpace();
        return data.id;
      }
    } catch (e) {
      // Même en mode silencieux, l'échec doit être visible : le badge passe en
      // état d'alerte et l'événement analytique part systématiquement.
      console.error("[CreateSit] saveDraft failed", e);
      saveFailCountRef.current += 1;
      setRemoteSaveFailed(true);
      setUnsavedRemote(true);
      try {
        void trackEvent("sit_draft_autosave_failed", {
          source: "create_sit_page",
          metadata: {
            sit_id: currentId,
            step: currentStep,
            attempts: saveFailCountRef.current,
            error_message: e instanceof Error ? e.message : String((e as any)?.message ?? e),
          },
        });
      } catch { /* l'analytique ne doit jamais bloquer la saisie */ }
      if (!silent) {
        toast({ variant: "destructive", title: "Sauvegarde du brouillon impossible" });
      } else if (saveFailCountRef.current >= 3 && !saveFailToastShownRef.current) {
        saveFailToastShownRef.current = true;
        toast({
          variant: "destructive",
          title: "Enregistrement impossible",
          description: "Votre saisie n'est conservée que sur cet appareil. Ne fermez pas cet onglet avant que la sauvegarde reparte.",
        });
      }
      return null;
    } finally {
      endCreation(null);
      if (!currentId) creatingRef.current = null;
      setSavingDraft(false);
    }
  };

  const today = localTodayIso();
  // Lot DATE3 : une date illisible (année à 5 chiffres saisie dans Firefox)
  // s'affiche en erreur de champ, jamais en écran d'erreur global.
  const dateError = (startDate && !isIsoDay(startDate)) || (endDate && !isIsoDay(endDate))
    ? "Date invalide, vérifiez le jour, le mois et l'année."
    : startDate && endDate && startDate >= endDate
    ? "La date de fin doit être après la date de début."
    : startDate && startDate < today
    ? "La date de début ne peut pas être dans le passé."
    : null;

  const reasonValid = absenceReason.trim().length >= MIN_SUB_DESCRIPTION;
  const expectationsValid = sitterExpectations.trim().length >= MIN_SUB_DESCRIPTION;
  const descriptionValid = reasonValid && expectationsValid;
  const NUDGE_PROFILE_THRESHOLD = 80;

  // Règles de publication : source unique, voir src/lib/sitPublishRules.ts.
  const publishBlockers: PublishBlocker[] = getSitPublishBlockers(
    buildSitPublishInput({
      sit: {
        title,
        start_date: startDate,
        end_date: endDate,
        flexible_dates: flexibleDates,
        cover_photo_url: coverPhotoUrl,
      },
      property: property as any,
      dateError,
      twoFields: { absenceReason, sitterExpectations },
      overrides: {
        galleryPhotoCount: ownerPhotos.length,
        petCount: pets.length,
        locationCity: sitCity.trim() || ownerCity.trim() || null,
      },
    }),
    { today },
  );

  // Même filtrage que la fiche annonce : un blocage informatif ne doit jamais
  // désactiver le bouton de publication.
  const blockingPublishBlockers = getBlockingBlockers(publishBlockers);
  const canPublish = blockingPublishBlockers.length === 0;
  const titleTooLong = title.trim().length > MAX_TITLE_LENGTH;
  const hasPhoto = !publishBlockers.some((b) => b.id === "photo");

  // Écran de choix à la sortie (règle : src/lib/draftHoldReasons.ts). Une
  // annonce non publiable sort sans cet écran : la checklist des éléments
  // manquants porte ce cas, jamais ce choix.
  const offerExitChoiceIfReady = (proceed: () => void, exit: "save_and_exit" | "back_link"): boolean => {
    if (!shouldOfferPublishExitChoice({
      canPublish,
      publishedAt: sitPublishedAt,
      justPublished: publishedRef.current,
    })) return false;
    void trackEvent("sit_exit_choice_shown", {
      source: "create_sit_page",
      metadata: { sit_id: draftId, exit },
    });
    pendingExitRef.current = proceed;
    setExitChoiceOpen(true);
    return true;
  };

  const persistDraftHoldReason = async (reason: DraftHoldReason) => {
    let id = draftId;
    if (!id) id = await saveDraft({ silent: true });
    if (!id || !user) return;
    const { error } = await supabase
      .from("sits")
      .update({ draft_hold_reason: reason, draft_hold_reason_at: new Date().toISOString() })
      .eq("id", id)
      .eq("user_id", user.id);
    if (error) reportError(error, { source: "sit_draft_hold_reason", sit_id: id });
  };

  const handleExitPublishNow = async () => {
    setExitChoiceOpen(false);
    pendingExitRef.current = null;
    void trackEvent("sit_exit_choice_publish", {
      source: "create_sit_page",
      metadata: { sit_id: draftId },
    });
    await handlePublish();
  };

  const handleExitKeepDraft = (reason: DraftHoldReason | null) => {
    setExitChoiceOpen(false);
    void trackEvent("sit_exit_choice_keep_draft", {
      source: "create_sit_page",
      metadata: { sit_id: draftId, reason: reason ?? "skipped" },
    });
    if (reason) void persistDraftHoldReason(reason);
    toast({
      title: "Annonce gardée en brouillon",
      description: "Elle reste dans vos annonces, vous pouvez la publier à tout moment.",
    });
    const proceed = pendingExitRef.current;
    pendingExitRef.current = null;
    proceed?.();
  };

  // Le signal animaux n'empêche rien : un clic ajoute les animaux, l'autre
  // publie exactement comme prévu (la confirmation est mémorisée).
  const handleAnimalMentionAddPets = () => {
    setAnimalMentionOpen(false);
    void trackEvent("sit_animal_mention_add_pets", {
      source: "create_sit_page",
      metadata: { sit_id: draftId },
    });
    setPreviewOpen(false);
    petsForPublishRef.current = true;
    setCompletionPanel("pets");
  };

  const handleAnimalMentionPublishAnyway = () => {
    animalMentionConfirmedRef.current = true;
    setAnimalMentionOpen(false);
    void trackEvent("sit_animal_mention_publish_anyway", {
      source: "create_sit_page",
      metadata: { sit_id: draftId },
    });
    void handlePublish();
  };

  // Photos du logement : la recommandation ne retient personne, elle propose.
  const propertyPhotoCount = countPropertyPhotos(property?.photos);

  const handlePhotoPromptAddPhotos = () => {
    setPhotoPromptOpen(false);
    void trackEvent("sit_publish_photo_prompt_add_photos", {
      source: "create_sit_page",
      metadata: { sit_id: draftId, photo_count: propertyPhotoCount, decision: "add_photos" },
    });
    setPreviewOpen(false);
    setCompletionPanel("photo");
  };

  const handlePhotoPromptPublishAnyway = () => {
    photoPromptConfirmedRef.current = true;
    setPhotoPromptOpen(false);
    void trackEvent("sit_publish_photo_prompt_publish_anyway", {
      source: "create_sit_page",
      metadata: { sit_id: draftId, photo_count: propertyPhotoCount, decision: "publish_anyway" },
    });
    void handlePublish();
  };


  // Une photo ajoutée depuis le parcours rejoint immédiatement la galerie
  // locale, sans rechargement, pour que les bloqueurs se lèvent tout de suite.
  // Lot PUB2 : la photo rejoint aussi les photos du logement à l'écran
  // (uploadOwnerGalleryPhoto les écrit en base), sinon la recommandation de
  // publication annonçait « Votre annonce part sans photo » juste après l'ajout.
  const registerUploadedPhoto = (url: string) => {
    setOwnerPhotos((prev) => (prev.includes(url) ? prev : [...prev, url]));
    setOwnerPlacePhotos((prev) => (prev.includes(url) ? prev : [...prev, url]));
    setProperty((prev) => (prev ? { ...prev, photos: withUploadedPhoto(prev.photos, url) } : prev));
  };

  const clearFieldVerdict = (key: ModeratedFieldKey) => {
    setModerationVerdicts((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  // Verdict de modération affiché sous le champ concerné, jamais dans un toast
  // isolé qui laisserait le propriétaire chercher le passage en cause.
  const FieldModerationNotice = ({ fieldKey }: { fieldKey: ModeratedFieldKey }) => {
    const verdict = moderationVerdicts[fieldKey];
    if (!verdict || verdict.status === "ok") return null;
    const blocking = verdict.status === "block";
    return (
      <p
        className={cn(
          "text-sm mt-1 flex items-start gap-1.5",
          blocking ? "text-destructive" : "text-muted-foreground",
        )}
      >
        <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" aria-hidden="true" />
        <span>{describeFieldRefusal(verdict)}</span>
      </p>
    );
  };


  // Amène le propriétaire jusqu'au champ qui bloque réellement la publication :
  // navigation vers la bonne étape, attente du rendu, défilement, focus et
  // anneau visuel temporaire. Aucun clic ne peut rester sans effet : si l'ancre
  // reste introuvable, un message nomme l'étape concernée.
  const goToBlocker = (b: { id?: string; anchor?: string; action?: string; label?: string }) => {
    if (b.id === "photo" || b.id === "pets") {
      setPreviewOpen(false);
      setCompletionPanel(b.id);
      return;
    }
    if (b.id === "property") {
      askHousing("publish");
      return;
    }
    if (b.action) {
      markExit("blocker_action");
      navigate(b.action);
      return;
    }
    const targetStep = stepForBlocker(b);
    if (typeof targetStep === "number" && targetStep !== currentStep) {
      setCurrentStep(targetStep);
    }
    const stepLabel = typeof targetStep === "number"
      ? STEPS[targetStep]?.label ?? `étape ${targetStep + 1}`
      : null;
    if (!b.anchor || typeof document === "undefined") {
      toast({
        title: stepLabel ? `À corriger à l'étape ${stepLabel}` : "Élément à compléter",
        description: b.label,
      });
      return;
    }
    const anchor = b.anchor;
    const delays = [60, 180, 400, 800];
    let done = false;
    delays.forEach((delay, index) => {
      window.setTimeout(() => {
        if (done) return;
        const el = document.getElementById(anchor);
        if (el) {
          done = true;
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          el.classList.add("ring-2", "ring-primary", "ring-offset-2", "rounded-lg");
          window.setTimeout(() => {
            el.classList.remove("ring-2", "ring-primary", "ring-offset-2", "rounded-lg");
          }, 2200);
          const focusable = el.querySelector<HTMLElement>(
            "input, textarea, select, button, [tabindex]:not([tabindex='-1'])",
          );
          focusable?.focus({ preventScroll: true });
          return;
        }
        if (index === delays.length - 1) {
          toast({
            title: stepLabel ? `Rendez vous à l'étape ${stepLabel}` : "Élément à compléter",
            description: b.label,
          });
        }
      }, delay);
    });
  };

  const onPublishClick = () => {
    if (canPublish) return handlePublish();
    const blockerIds = getBlockingBlockers(publishBlockers).map((b) => b.id);
    void trackEvent("sit_publish_attempted", {
      source: "create_sit_page",
      metadata: { sit_id: draftId, step: currentStep, blockers: blockerIds },
    });
    const first = publishBlockers[0];
    if (!first) return undefined;
    void trackEvent("sit_publish_blocked", {
      source: "create_sit_page",
      metadata: { sit_id: draftId, step: currentStep, blockers: blockerIds },
    });
    toast({ variant: "destructive", title: "Il manque quelque chose pour publier", description: first.label });
    goToBlocker(first);
    return undefined;
  };

  const nDays = (startDate && endDate && !dateError)
    ? Math.max(1, (daysBetween(startDate, endDate) ?? 0) + 1)
    : 0;

  // Lot P1 : alerte douce, jamais bloquante, quand les dates recoupent une
  // annonce en ligne du propriétaire. Comparaison par dates, jamais par titre.
  const overlappingLiveSit = startDate
    ? liveSits.find((s) => s.id !== draftId && periodsOverlap(startDate, endDate || startDate, s.start_date, s.end_date)) ?? null
    : null;
  const overlapKey = `${startDate}|${endDate}`;
  const [overlapAckKey, setOverlapAckKey] = useState<string | null>(null);
  const overlapAcknowledged = overlapAckKey === overlapKey;
  const setOverlapAcknowledged = (v: boolean) => setOverlapAckKey(v ? overlapKey : null);

  const buildSuggestedTitle = () => {
    if (!startDate || !endDate || dateError) return "";
    const speciesCount: Record<string, number> = {};
    pets.forEach(p => { speciesCount[p.species] = (speciesCount[p.species] || 0) + 1; });
    const labelMap: Record<string, [string, string]> = {
      dog: ["chien", "chiens"], cat: ["chat", "chats"], horse: ["cheval", "chevaux"],
      bird: ["oiseau", "oiseaux"], rodent: ["rongeur", "rongeurs"], fish: ["poisson", "poissons"],
      reptile: ["reptile", "reptiles"], farm_animal: ["animal de ferme", "animaux de ferme"], nac: ["NAC", "NAC"],
    };
    const animalParts = Object.entries(speciesCount).map(([sp, n]) => {
      const [s, p] = labelMap[sp] || [sp, sp];
      return n > 1 ? `${n} ${p}` : `1 ${s}`;
    });
    const animals = animalParts.length > 0 ? animalParts.join(" et ") : "animaux";
    const cityPart = ownerCity ? ` à ${ownerCity}` : "";
    // Dates au format FR long, ex : "du 14 août au 18 août 2026"
    const monthsFR = ["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
    const start = calendarDate(startDate);
    const end = calendarDate(endDate);
    const sameYear = start.getFullYear() === end.getFullYear();
    const startLabel = `${start.getDate()} ${monthsFR[start.getMonth()]}${sameYear ? "" : ` ${start.getFullYear()}`}`;
    const endLabel = `${end.getDate()} ${monthsFR[end.getMonth()]} ${end.getFullYear()}`;
    return `Garde${cityPart ? " de maison" : ""} ${animals !== "animaux" ? `pour ${animals}` : ""}${cityPart}, du ${startLabel} au ${endLabel}`.replace(/\s+/g, " ").trim();
  };

  const showUrgent = flexibleDates || (startDate && (daysFromToday(startDate) ?? 99) <= 7);

  const handlePublish = async () => {
    void trackEvent("sit_publish_attempted", {
      source: "create_sit_page",
      metadata: {
        sit_id: draftId,
        step: currentStep,
        blockers: getBlockingBlockers(publishBlockers).map((b) => b.id),
      },
    });
    const failPublish = (blockers: string[]) => {
      void trackEvent("sit_publish_blocked", {
        source: "create_sit_page",
        metadata: { sit_id: draftId, step: currentStep, blockers },
      });
    };
    // Aucun refus muet : chaque sortie anticipée nomme précisément ce qui manque.
    if (!user) {
      failPublish(["session"]);
      toast({
        variant: "destructive",
        title: "Session expirée",
        description: "Reconnectez vous, votre brouillon est conservé.",
      });
      return;
    }
    if (!property) {
      failPublish(["property"]);
      toast({
        variant: "destructive",
        title: "Impossible de publier l'annonce",
        description: "Indiquez votre type de logement, un seul choix suffit.",
      });
      askHousing("publish");
      return;
    }
    const blocking = getBlockingBlockers(publishBlockers);
    if (blocking.length > 0) {
      failPublish(blocking.map((b) => b.id));
      setPreviewOpen(false);
      toast({
        variant: "destructive",
        title: "Il manque quelque chose pour publier",
        description: blocking.map((b) => b.label).join(" · "),
      });
      goToBlocker(blocking[0]);
      return;
    }
    // Signal « texte avec animaux, fiche sans animaux », jamais bloquant
    // (règle : src/lib/sitAnimalMention.ts). Une garde sans animaux reste
    // légitime, « Publier quand même » poursuit sans rien changer.
    if (
      !animalMentionConfirmedRef.current &&
      shouldPromptAnimalMention({ title, absenceReason, sitterExpectations }, pets.length)
    ) {
      void trackEvent("sit_animal_mention_prompt_shown", {
        source: "create_sit_page",
        metadata: { sit_id: draftId },
      });
      setAnimalMentionOpen(true);
      return;
    }
    // Recommandation de photos, jamais bloquante, sur toutes les façons de
    // publier, express compris (lot PHOTO1) : moins de trois photos, ou trois
    // photos dont aucune analysée ne montre le logement.
    // Lot PHOTO3 : l'express qui porte déjà une photo publie directement.
    const expressPhoto = coverPhotoUrl || ownerPhotos[0] || property?.photos?.[0] || null;
    if (!photoPromptConfirmedRef.current && user && !expressHasPhoto(expressActiveRef.current, expressPhoto)) {
      const gap = shouldPromptPublishPhotos(propertyPhotoCount)
        ? (propertyPhotoCount === 0 ? "no_photo" : "few")
        : await loadHomePhotoGap(user.id, propertyPhotoUrls(property?.photos));
      if (gap !== "none") {
        void trackEvent("sit_publish_photo_prompt_shown", {
          source: "create_sit_page",
          metadata: { sit_id: draftId, photo_count: propertyPhotoCount, gap, express: expressActiveRef.current },
        });
        setPhotoPromptGap(gap);
        setPhotoPromptOpen(true);
        return;
      }
    }
    if (publishingRef.current || publishedRef.current) return;
    publishingRef.current = true;
    setPublishing(true);

    try {
      // Tous les champs texte libres publiés passent la modération, champ par
      // champ, pour que le refus désigne précisément le passage en cause.
      const moderation = await moderateSitFields({
        title,
        absenceReason,
        sitterExpectations,
        dailyRoutine,
        ownerMessage,
        flexibleNotes: flexibleDates ? flexibleNotes : "",
      });
      setModerationVerdicts(moderation.verdicts);
      if (moderation.blocked.length > 0) {
        failPublish(moderation.blocked.map((key) => `moderation:${key}`));
        const firstKey = moderation.blocked[0];
        const first = MODERATED_FIELDS[firstKey];
        // En express, le verdict s'affiche sous le champ de l'écran unique.
        if (expressActiveRef.current) {
          setPublishing(false);
          return;
        }
        toast({
          variant: "destructive",
          title: `À revoir : ${first.label}`,
          description: describeFieldRefusal(moderation.verdicts[firstKey]),
        });
        goToBlocker({ id: `moderation:${firstKey}`, label: first.label, anchor: first.anchor });
        setPublishing(false);
        return;
      }
      if (moderation.warned.length > 0) {
        const firstWarn = moderation.warned[0];
        toast({
          title: "Annonce publiée avec une réserve",
          description: `${MODERATED_FIELDS[firstWarn].label} : ${describeFieldRefusal(moderation.verdicts[firstWarn])}`,
        });
      }

      const expectations = specificExpectations;

      // Filet de sécurité : si l'utilisateur n'a rien choisi et qu'aucun smart
      // cover n'a été calculé (étape survolée), on tente une dernière analyse IA.
      // Soft-fail garanti par pickSmartCover : ne bloque jamais la publication.
      let resolvedCover = coverPhotoUrl ?? smartCover;
      if (!resolvedCover && ownerPlacePhotos.length > 1) {
        resolvedCover = await pickSmartCover(ownerPlacePhotos, ownerPlacePhotos[0] ?? null);
      }
      const finalCover = resolvedCover
        ?? (ownerPhotos[0] || null)
        ?? null;

      const payload: any = {
        user_id: user.id,
        property_id: property.id,
        title,
        start_date: startDate,
        end_date: endDate,
        flexible_dates: flexibleDates,
        specific_expectations: expectations,
        // Les deux champs d'origine partent avec le texte : retouchés juste avant la
        // publication, ils revenaient à l'ancienne version si l'annonce était retirée.
        absence_reason: absenceReason || null,
        sitter_expectations: sitterExpectations || null,
        flexibility_notes: flexibleDates && flexibleNotes.trim() ? flexibleNotes.trim() : null,
        open_to: openTo,
        is_urgent: isUrgent,
        status: "published",
        // Horodatage de publication : alimente la cohorte « première session »
        // (définition SQL documentée dans src/lib/analyticsCohorts.ts).
        published_at: new Date().toISOString(),
        environments: sanitizeSitEnvironments(sitEnvironments),
        min_gardien_sits: minGardienSits,
        max_applications: maxApplications,
        owner_message: ownerMessage.trim() || null,
        daily_routine: dailyRoutine.trim() || null,
        cover_photo_url: finalCover,

        city: sitCity.trim() || null,
        country: sitCountry.trim() || "FR",
        accepts_sitter_pets: acceptsSitterPets,
        accepts_sitter_children: acceptsSitterChildren,
      };

      if (creatingRef.current) await creatingRef.current;
      const publishId = draftId ?? createdIdRef.current;
      let sitId = publishId;
      if (publishId) {
        // On relit la ligne écrite : une mise à jour qui ne touche aucune ligne
        // (brouillon déjà publié ou filtré) ne doit plus passer pour un succès.
        const { data: updated, error } = await supabase
          .from("sits").update(payload).eq("id", publishId).eq("status", "draft").select("id");
        if (error) throw error;
        if (!updated || updated.length === 0) {
          if (await leaveIfHandled(publishId)) return;
          throw new Error("Aucun brouillon correspondant n'a été mis à jour.");
        }
      } else {
        const { data: sit, error } = await supabase.from("sits").insert(payload).select("id").single();
        if (error) throw error;
        sitId = sit.id;
      }
      clearPublishIntent();
      grantOwnerSpace();


      try { await trackFirstAction("sit_created", { sit_id: sitId, is_urgent: isUrgent }); } catch {}
      if (searchParams.get("source") === "ai_prompt") {
        try {
          await trackEvent("owner_draft_from_prompt_published", {
            metadata: { sit_id: sitId, draft_id: draftId ?? null },
          });
        } catch {}
        // Lot ALMA2 : mesure commune « agir avec Alma ».
        trackCowrite("sent", "annonce", { sit_id: sitId, edited: hasUserEditedRef.current });
      }
      if (isRepublish && fromSitId && sitId) {
        try {
          await trackEvent("alma_republish_published", {
            source: "create_sit_page",
            metadata: { original_sit_id: fromSitId, new_sit_id: sitId, mode: republishMode || "copy" },
          });
        } catch {}
      }
      publishedRef.current = true;
      trackStepCompleted(currentStepRef.current);
      void thankForPoints(user?.id);
      try {
        await trackEvent("sit_publish_succeeded", {
          source: "create_sit_page",
          metadata: {
            sit_id: sitId,
            duration_ms: Date.now() - funnelStartedAtRef.current,
            resumed_draft: !!draftIdParam,
            via: publishViaRef.current ?? readPublishVia(searchParams),
            flow: stepFlowRef.current,
          },
        });
      } catch {}
      // Première publication du compte : événement de cohorte du tunnel
      // post-inscription (définition SQL dans src/lib/analyticsCohorts.ts).
      // Une annonce republiée après dépublication ne compte pas : on regarde
      // les AUTRES annonces déjà passées par une publication.
      try {
        const { count: alreadyPublished } = await supabase
          .from("sits")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id)
          .neq("id", sitId as string)
          .or("status.neq.draft,published_at.not.is.null,unpublished_at.not.is.null");
        if ((alreadyPublished ?? 0) === 0) {
          const signupMs = profileCreatedAt ? Date.parse(profileCreatedAt) : NaN;
          const minutesSinceSignup = Number.isFinite(signupMs)
            ? Math.max(0, Math.round((Date.now() - signupMs) / 60000))
            : null;
          await trackEvent("sit_first_publish", {
            source: "create_sit_page",
            metadata: {
              sit_id: sitId,
              minutes_since_signup: minutesSinceSignup,
              // Première session : publication dans les 24 h suivant
              // l'inscription, seuil aligné sur la requête de cohorte.
              first_session: minutesSinceSignup !== null ? minutesSinceSignup <= 24 * 60 : null,
              signup_source: searchParams.get("source") ?? null,
            },
          });
        }
      } catch {}
      if (localDraftKey) clearFormDraft(localDraftKey);
      if (expressActiveRef.current) {
        void trackEvent("sits_express_published", {
          source: "/sits/create",
          metadata: { period: expressParams.period, sit_id: sitId, by_default: expressParams.byDefault, alma: almaPublish.on },
        });
      }
      // Lot L5 : l'accueil relit les annonces et la question de départ.
      invalidateMySits(user.id);
      void getAppQueryClient()?.invalidateQueries({ queryKey: ["owner-departure", user.id] });
      const target = afterPublishTarget({
        sitId: sitId as string,
        express: expressActiveRef.current,
        arrivalSignup: arrivalV2Account && expressActiveRef.current && searchParams.get("source") === "signup",
        phone: !isDesktopViewport(),
      });
      // Retour au récit (lot L5) : la confirmation y est dite, sans toast en double.
      if (!target.startsWith("/dashboard")) {
        toast({ title: "Annonce publiée", description: "Les gardiens peuvent maintenant postuler." });
      }
      // Lot DEP4 : « Racontez la journée » juste après la publication ; la page
      // passe d'elle-même à la suite quand tout est déjà connu.
      navigate(storyTarget(sitId, target));
    } catch (err: any) {
      // Le texte renvoyé par la base est technique et en anglais : il reste en
      // console, l'utilisateur reçoit une phrase compréhensible.
      console.error("[CreateSit] publish failed", err);
      failPublish(["write_error"]);
      // Une erreur non prévue laisse un signal admin visible : sans cela, un
      // propriétaire peut se heurter à un mur sans que personne ne le sache.
      if (draftId && sitWriteErrorNeedsSignal(err)) {
        void supabase.rpc("signal_sit_publish_error", {
          _sit_id: draftId,
          _code: String(err?.code || "inconnu"),
          _message: String(err?.message || err),
        }).then(() => {}, () => {});
      }
      const description = describeSitWriteError(err, "publish");

      toast({
        variant: "destructive",
        title: "Impossible de publier l'annonce",
        description,
      });

    } finally {
      publishingRef.current = false;
      setPublishing(false);
      // Publication refusée ou en échec : l'enregistrement suspendu pendant l'envoi repart.
      if (!publishedRef.current) void saveDraft({ silent: true });
    }
  };

  // Validation helpers
  const fieldState = (field: string, invalid: boolean) => {
    if (!touched[field]) return "";
    return invalid ? "border-destructive focus-visible:ring-destructive" : "border-green-500 focus-visible:ring-green-500";
  };

  // Validation "au clic" pour le bouton Suivant : on marque tous les champs
  // requis de l'étape en cours comme touched pour afficher les erreurs,
  // on scrolle vers le premier champ en erreur et on bloque l'avancement.
  // Le bouton reste visuellement actif (feedback au clic, pas de disabled).
  const validateCurrentStep = (): boolean => {
    if (currentStep === 0) {
      // Le lieu de garde conditionne tout le reste de l'étape : au lieu d'un
      // bouton inerte, on renvoie au sélecteur avec un message explicite.
      if (sitLocation !== "home") {
        if (typeof document !== "undefined") {
          document.getElementById("sit-location-field")?.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        void trackEvent("sits_create_next_blocked", { source: "/sits/create", metadata: { step: 0, fields: ["sit_location"] } });
        toast({
          variant: "destructive",
          title: "Commencez par nous dire où se déroulera la garde.",
          description: "Choisissez le lieu de la garde pour continuer.",
        });
        return false;
      }
      const errors: Array<{ field: string; anchor: string }> = [];
      if (!title.trim()) errors.push({ field: "title", anchor: "title-field" });
      // Un titre repris d'une annonce existante peut dépasser la limite : le
      // contrôle appartient à l'étape, pas au seul clic final sur publier.
      if (titleTooLong) errors.push({ field: "title", anchor: "title-field" });
      if (!startDate) errors.push({ field: "startDate", anchor: "dates-field" });
      if (!endDate) errors.push({ field: "endDate", anchor: "dates-field" });
      if (dateError) errors.push({ field: "endDate", anchor: "dates-field" });
      if (!reasonValid) errors.push({ field: "descriptionReason", anchor: "description-field" });
      if (!expectationsValid) errors.push({ field: "descriptionExpectations", anchor: "description-field" });
      // Lot ENT1 : logement, commune et prénom se contrôlent ici, au clic sur
      // « Suivant », jamais pour enregistrer le brouillon.
      const entryErrors = step0EntryErrors({
        hasProperty: !!property, ownerCity, sitCity, firstName: profileFirstName,
        firstNameAsked, firstNameValue: inlineFirstName,
      });
      if (entryErrors.some((e) => e.field === "property")) setHousingNotice("next");
      // Ordre de l'écran : logement, commune, prénom, puis les champs de l'annonce.
      errors.unshift(...entryErrors);
      if (errors.length > 0) {
        void trackEvent("sits_create_next_blocked", {
          source: "/sits/create",
          metadata: { step: 0, fields: Array.from(new Set(errors.map((e) => e.field))) },
        });
        setTouched(prev => {
          const next = { ...prev };
          errors.forEach(e => { next[e.field] = true; });
          return next;
        });
        const first = errors[0];
        if (typeof document !== "undefined") {
          document.getElementById(first.anchor)?.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        return false;
      }
    }
    // Les étapes 1 et 2 n'ont pas de champs obligatoires côté UI (tous optionnels)
    // dans la version actuelle. Rien à valider ici.
    return true;
  };

  const handleNext = () => {
    if (!validateCurrentStep()) return;
    // Un prénom proposé d'office et laissé tel quel s'écrit au passage.
    if (currentStep === 0) void saveInlineFirstName();
    setCurrentStep(s => s + 1);
  };

  // Lot ENT1 : prénom écrit sur le profil à la sortie du champ.
  const saveInlineFirstName = async () => {
    const clean = inlineFirstName.trim();
    if (!user || !firstNameAsked || !isFirstNameUsable(clean) || clean === profileFirstName.trim()) return;
    const { error } = await supabase.from("profiles").update({ first_name: clean }).eq("id", user.id);
    if (error) {
      console.error("[CreateSit] first name save failed", error);
      return;
    }
    setProfileFirstName(clean);
    void invalidateMyOnboardingStatus(user.id);
    void trackEvent("sits_create_inline_identity_saved", { source: "/sits/create", metadata: { fields: ["first_name"] } });
  };

  // Prérequis vérifiés à l'entrée du flow, pas en cours de route : inutile de
  // faire remplir l'étape 0 à quelqu'un qui ne pourra pas publier au bout.
  // La décision vit dans resolveSetupState, source unique et testée.
  const setupState = resolveSetupState({
    loading,
    hasProperty: !!property,
    hasPets: pets.length > 0,
    // Lot I1 (12/10/2026) : la photo est demandée à l'étape 3, avant la
    // publication (bloc « Photo de couverture » et règle de publication),
    // jamais à l'entrée. Mesure du 12/10 sur 30 jours : 69 nouveaux comptes
    // bloqués à l'entrée, 36 partis, dont 11 arrêtés précisément sur la photo.
    // En express et en arrivée v2, c'était déjà le cas.
    hasPhoto: true,
    hasIdentity: isIdentityComplete(profileFirstName, profilePostalCode, profileCountry),
    entered: setupEntered,
    dismissed: setupDismissed,
    voluntary: setupVoluntary,
  });
  // Lot ENT1 (12/11/2026) : plus aucun contrôle d'entrée. Le formulaire
  // s'ouvre toujours, sans redirection vers l'écran P1 de l'arrivée ni ouverture
  // automatique de l'écran de mise en route, qui reste accessible par choix.
  // sits_create_preflight_blocked n'est plus émis (témoin : 0 attendu).
  const preflightSignature = setupState.missingIds.join(",");

  const showSetup = setupState.showSetup;
  // Valeur courante lisible depuis le nettoyage d'effet, pour ne pas émettre
  // d'événement d'étape au moment où l'écran de mise en route s'ouvre.
  showSetupRef.current = showSetup;
  const setupStartedAtRef = useRef<number>(Date.now());
  const setupInitialMissingRef = useRef<string[]>([]);
  const setupWasShownRef = useRef(false);

  useEffect(() => {
    if (!showSetup) {
      setupWasShownRef.current = false;
      return;
    }
    if (setupWasShownRef.current) return;
    // Chaque entrée dans l'écran repart d'un horodatage et d'une liste neufs.
    setupWasShownRef.current = true;
    setupStartedAtRef.current = Date.now();
    setupInitialMissingRef.current = preflightSignature ? preflightSignature.split(",") : [];
    void trackEvent("sits_create_setup_shown", {
      source: "/sits/create",
      metadata: { missing: setupInitialMissingRef.current, voluntary: setupVoluntary },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showSetup]);

  // Analytics d'étape : émise seulement quand le formulaire est réellement à
  // l'écran. L'ouverture de la mise en route ne clôt ni ne rouvre une étape.
  useEffect(() => {
    if (showSetupRef.current || loading) return;
    const step = currentStep;
    if (setupSuspendedRef.current) {
      // Retour depuis l'écran de mise en route : l'étape n'a jamais été quittée.
      setupSuspendedRef.current = false;
    } else {
      stepStartedAtRef.current = Date.now();
      // Lot MES1 : parcours de l'étape (par étapes ou express), lu au début
      // de l'étape et repris tel quel à sa fin.
      stepFlowRef.current = expressActiveRef.current ? "express" : "steps";
      const isBackward = step < lastStepRef.current || visitedStepsRef.current.has(step);
      void trackEvent("sits_create_step_started", { metadata: { step, is_backward: isBackward, flow: stepFlowRef.current } });
      formShownRef.current = true;
      visitedStepsRef.current.add(step);
      lastStepRef.current = step;
    }
    return () => {
      if (showSetupRef.current) {
        setupSuspendedRef.current = true;
        return;
      }
      // Lot PREF1 : « étape terminée » seulement quand la personne passe à
      // l'étape suivante. Avant, quitter la page comptait comme une étape
      // terminée et gonflait l'entonnoir (58 débuts, 34 « finies », 19 étapes 2).
      if (currentStepRef.current <= step) return;
      trackStepCompleted(step);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep, showSetup, loading]);

  const handleSetupContinue = () => {
    if (!setupState.canContinue) return;
    void trackEvent("sits_create_setup_completed", {
      source: "/sits/create",
      metadata: {
        duration_ms: Date.now() - setupStartedAtRef.current,
        filled: setupInitialMissingRef.current,
        voluntary: setupVoluntary,
      },
    });
    setSetupVoluntary(false);
    setSetupDismissed(true);
  };

  // Entrée volontaire depuis le formulaire : le retour reste toujours possible.
  const handleSetupBack = () => {
    void trackEvent("sits_create_setup_completed", {
      source: "/sits/create",
      metadata: {
        duration_ms: Date.now() - setupStartedAtRef.current,
        filled: setupInitialMissingRef.current.filter((id) => !setupState.missingIds.includes(id)),
        voluntary: true,
        returned_without_completing: !setupState.canContinue,
      },
    });
    setSetupVoluntary(false);
    setSetupDismissed(true);
  };

  // Sortie honnête quand l'écran s'ouvre par le préflight : personne ne doit
  // rester enfermé, le tableau de bord reste accessible en un clic.
  const handleSetupQuit = () => {
    void trackEvent("sits_create_setup_quit", {
      source: "/sits/create",
      metadata: { missing: setupState.missingIds },
    });
    markExit("setup_quit");
    navigate("/dashboard");
  };

  // Prénom, code postal et pays enregistrés depuis l'écran de mise en
  // route : l'état local suit l'écriture profil pour débloquer Continuer.
  const handleIdentitySaved = ({ firstName, postalCode, country }: { firstName: string; postalCode: string; country: string }) => {
    setProfileFirstName(firstName);
    setProfilePostalCode(postalCode);
    setProfileCountry(country);
    setInlineFirstName(firstName);
    // Le pays du profil amorce le pays de l'annonce tant que celui-ci est
    // resté au défaut : une annonce hors France doit être géocodée dans
    // son pays, sinon elle reste invisible dans la recherche.
    if (country !== "FR") setSitCountry((prev) => (prev === "FR" ? country : prev));
    // Commune et coordonnées relues après le géocodage du code postal.
    if (user) {
      void supabase.from("profiles").select("city, latitude, longitude").eq("id", user.id).maybeSingle().then(({ data }) => {
        if (!data) return;
        setOwnerCity((data as any).city || "");
        setOwnerHasCoords(typeof (data as any).latitude === "number" && typeof (data as any).longitude === "number");
      });
    }
  };


  // ── Parcours express (lot N5) ──────────────────────────────────────────
  // Lot ALP1 : un brouillon repris auquel il ne manque que des dates ou une photo,
  // ou déjà prêt (ALP1c), s'ouvre avec Alma. La décision tient toute la visite, même une fois complété.
  if (almaResumeRef.current === null && !loading && !almaPublish.loading && !garde.loading && !showSetup && property && draftIdParam && draftId === draftIdParam) {
    almaResumeRef.current = (almaPublish.on || garde.on) && !fromSitId && !republishMode && almaResumes(getBlockingBlockers(publishBlockers));
  }
  const expressActive = isExpressActive({
    requested: expressParams.express || (almaResumeRef.current === true && searchParams.get("express") !== "0"),
    // Lot PUBL4 : le logement se demande dans le parcours, avec les animaux.
    hasProperty: !!property || garde.on, showSetup, loading: loading || garde.loading,
  });
  const gardeActive = expressActive && garde.on;
  const almaActive = expressActive && (almaPublish.on || garde.on);
  // Dates passées retirées : Alma le dit dans sa question, les autres écrans dans un message.
  const pastDatesToldRef = useRef(false);
  useEffect(() => {
    if (!pastDates || loading || almaPublish.loading || almaActive || pastDatesToldRef.current) return;
    pastDatesToldRef.current = true;
    toast({ title: "Dates à redéfinir", description: "La date du brouillon était dépassée, à redéfinir." });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pastDates, loading, almaPublish.loading, almaActive]);
  expressActiveRef.current = expressActive;

  // Lot ENT1 : état du profil au premier affichage du formulaire, une fois par visite.
  useEffect(() => {
    if (loading || showSetup || expressActive || entryStateTrackedRef.current) return;
    entryStateTrackedRef.current = true;
    void trackEvent("sits_create_entry_state", {
      source: "/sits/create",
      metadata: {
        missing: entryMissing({ hasProperty: !!property, ownerCity, firstName: profileFirstName }),
        profile_completion: profileCompletion,
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, showSetup, expressActive]);

  // Lot ENT1 : le brouillon s'enregistre dès que le logement existe, sans
  // attendre une nouvelle frappe (le texte saisi avant le choix part en base).
  useEffect(() => {
    if (!property || !saveAfterHousingRef.current) return;
    saveAfterHousingRef.current = false;
    void saveDraft({ silent: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [property]);
  const handlePlaceSaved = (place: { city: string; postalCode: string; country: string }) => {
    if (!user) return;
    setOwnerCity(place.city);
    setProfilePostalCode(place.postalCode);
    setProfileCountry(place.country);
    if (place.country !== "FR") setSitCountry((prev) => (prev === "FR" ? place.country : prev));
    void invalidateMyOnboardingStatus(user.id);
    void trackEvent("sits_create_inline_identity_saved", { source: "/sits/create", metadata: { fields: ["city"] } });
    // Coordonnées relues après le géocodage du profil.
    setTimeout(() => {
      void supabase.from("profiles").select("latitude, longitude").eq("id", user.id).maybeSingle().then(({ data }) => {
        if (!data) return;
        setOwnerHasCoords(typeof (data as any).latitude === "number" && typeof (data as any).longitude === "number");
      });
    }, 4000);
  };
  /** La commune reste corrigeable tant que la page est ouverte. */
  const ownerCityAtOpen = useRef<boolean | null>(null);
  if (!loading && ownerCityAtOpen.current === null) ownerCityAtOpen.current = !!ownerCity.trim();
  const gardeFacts = { housing: property?.type ?? null, city: ownerCity, pets };
  const [expressUploading, setExpressUploading] = useState(false);
  const expressPrefilledRef = useRef(false);
  const expressTextEditedRef = useRef(false);
  const expressDatesTrackedRef = useRef(false);
  useEffect(() => {
    if (!expressActive || expressPrefilledRef.current) return;
    expressPrefilledRef.current = true;
    void trackEvent("sits_express_seen", {
      source: "/sits/create",
      metadata: { period: expressParams.period, sit_id: draftId, by_default: expressParams.byDefault, alma: almaPublish.on },
    });
    // Textes proposés seulement sur les champs vides ou trop courts : un
    // brouillon repris garde ce que le propriétaire a déjà écrit.
    const merged = mergeExpressTexts(
      { title, absenceReason, sitterExpectations },
      readSitPrep(searchParams) ?? (garde.on ? gardeTexts(gardeFacts) : null) ?? proposeExpressTexts({ period: expressParams.period, pets, city: ownerCity, seed: draftId ?? user?.id ?? null }),
      MIN_SUB_DESCRIPTION,
    );
    setTitle(merged.title);
    setAbsenceReason(merged.absenceReason);
    setSitterExpectations(merged.sitterExpectations);
    setSpecificExpectations(joinExpectations(merged.absenceReason, merged.sitterExpectations));
    const firstPreset = expressParams.period === "noel" ? firstValidPreset(today) : null;
    if (firstPreset && !startDate && !endDate) {
      setStartDate(firstPreset.start);
      setEndDate(firstPreset.end);
    }
    // Annonce déjà publiée à venir : bandeau et lien vers elle.
    if (user) {
      void supabase.from("sits").select("id").eq("user_id", user.id).eq("status", "published")
        .gte("end_date", today).order("start_date", { ascending: true }).limit(1)
        .then(({ data }) => { if (data?.[0]?.id && data[0].id !== draftId) setUpcomingPublishedSitId(data[0].id); });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expressActive]);
  // Lot PUBL4 : tant que le membre n'a pas touché une phrase, elle suit ses réponses (animaux, logement, commune).
  const gardeKey = JSON.stringify(gardeTexts(gardeFacts));
  const gardeTextsRef = useRef(gardeKey);
  useEffect(() => {
    const before = gardeTextsRef.current;
    gardeTextsRef.current = gardeKey;
    if (!gardeActive || before === gardeKey) return;
    const now = followFacts({ title, absenceReason, sitterExpectations }, JSON.parse(before), JSON.parse(gardeKey));
    setTitle(now.title);
    setAbsenceReason(now.absenceReason);
    setSitterExpectations(now.sitterExpectations);
    setSpecificExpectations(joinExpectations(now.absenceReason, now.sitterExpectations));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gardeKey, gardeActive]);
  const saveGardeHome: GardePublishProps["onHome"] = async ({ housing, firstName, pets: added }) => {
    if (!user) return false;
    try {
      if (firstName) {
        const { error } = await supabase.from("profiles").update({ first_name: firstName }).eq("id", user.id);
        if (error) throw error;
        setProfileFirstName(firstName);
      }
      let homeId = property?.id ?? null;
      if (!homeId && housing) {
        const { data, error } = await supabase.from("properties").insert(buildInlineHousingInsert(user.id, housing) as never)
          .select("id, type, environment, rooms_count, bedrooms_count").single();
        if (error) throw error;
        const saved = data as InlineHousingResult;
        homeId = saved.id;
        saveAfterHousingRef.current = true;
        setProperty({ ...saved, equipments: [], photos: [], description: null });
        void trackEvent("sits_create_inline_housing_saved", { source: "/sits/create", metadata: { type: saved.type } });
      }
      if (added.length > 0 && homeId) {
        const { data, error } = await supabase.from("pets").insert(added.map((a) => ({ ...a, property_id: homeId })) as never).select("*");
        if (error) throw error;
        setPets((prev) => [...prev, ...((data ?? []) as unknown as PetSummary[])]);
        void getAppQueryClient()?.invalidateQueries({ queryKey: ["pets-editor", homeId] });
        void getAppQueryClient()?.invalidateQueries({ queryKey: ["my-pets"] });
      }
      void invalidateMyOnboardingStatus(user.id);
      return true;
    } catch (e) {
      console.error("[CreateSit] garde home save failed", e);
      return false;
    }
  };
  const saveGardePortraits: GardePublishProps["onPortraits"] = async (list) => {
    for (const { id, ...change } of list) {
      const { data, error } = await supabase.from("pets").update(change).eq("id", id).select("id");
      if (error || !data?.length) {
        console.error("[CreateSit] portrait save failed", error);
        return false;
      }
      setPets((prev) => prev.map((x) => (x.id === id ? { ...x, ...change } : x)));
    }
    void getAppQueryClient()?.invalidateQueries({ queryKey: ["pets-editor", property?.id] });
    return true;
  };
  const markExpressTextEdited = () => {
    if (expressTextEditedRef.current) return;
    expressTextEditedRef.current = true;
    void trackEvent("sits_express_text_edited", { source: "/sits/create", metadata: { period: expressParams.period } });
  };
  const handleExpressPhoto = async (file: File) => {
    if (!user) return;
    setExpressUploading(true);
    try {
      const url = await uploadOwnerGalleryPhoto(user.id, file, ownerPhotos.length);
      registerUploadedPhoto(url);
      setCoverPhotoUrl(url);
      setExpressPhotoTip(null);
      void analyzeHomePhoto(user.id, url).then((r) => setExpressPhotoTip(r?.tip ?? null));
      void trackEvent("sits_express_photo_added", { source: "/sits/create", metadata: { period: expressParams.period } });
    } catch (e) {
      console.error("[CreateSit] express photo upload failed", e);
      toast({ variant: "destructive", title: photoUploadErrorMessage(e) });
    } finally {
      setExpressUploading(false);
    }
  };

  const reminderFocusHandled = useRef<string | null>(null);
  useEffect(() => {
    const focus = searchParams.get("focus");
    if (almaActive || !focus || !draftIdParam || loading || almaPublish.loading || showSetup || draftId !== draftIdParam || reminderFocusHandled.current === draftIdParam) return;
    reminderFocusHandled.current = draftIdParam;
    const blocker = publishBlockers.find(b => b.id === focus && !b.advisory);
    if (blocker) goToBlocker(blocker);
    // La reprise applique le focus une seule fois, sans déplacer la saisie ensuite.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, showSetup, draftId, draftIdParam, searchParams, almaPublish.loading]);

  /** Lot ALP1 : le brouillon est enregistré d'abord, puis la réponse, avec les droits du membre. */
  const saveAlmaReply = async (answer: AlmaReturnAbout | "solution", days?: number): Promise<{ ok: boolean; emails: boolean }> => {
    const id = await saveDraft({ silent: true });
    if (!id) return { ok: false, emails: true };
    const { data, error } = await supabase.rpc("draft_set_return", { p_sit: id, p_answer: answer, ...(days ? { p_days: days } : {}) });
    const reply = data as { state?: string; emails?: boolean } | null;
    if (error || reply?.state !== "saved") {
      console.error("[CreateSit] draft_set_return failed", error ?? reply);
      return { ok: false, emails: true };
    }
    return { ok: true, emails: reply.emails !== false };
  };

  const completionDialog = (
    <Dialog open={completionPanel !== null} onOpenChange={open => { if (!open) setCompletionPanel(null); }}>
      <DialogContent className="sm:max-w-xl max-h-[85dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{completionPanel === "pets" ? "Ajouter mes animaux" : "Ajouter des photos"}</DialogTitle>
          <DialogDescription>Votre annonce reste ouverte. Vous pourrez reprendre sa publication juste après.</DialogDescription>
        </DialogHeader>
        {completionPanel === "pets" && property && <PetsEditor propertyId={property.id} onChange={list => {
          setPets(list.map(a => ({ ...a, walk_duration: (a as any).walk_duration ?? null, alone_duration: (a as any).alone_duration ?? null, medication: (a as any).medication ?? null, activity_level: (a as any).activity_level ?? null })));
          hasUserEditedRef.current = true;
        }} />}
        {completionPanel === "photo" && user && <>
          <InlinePhotoUpload userId={user.id} nextPosition={ownerPhotos.length} onUploaded={url => {
            registerUploadedPhoto(url);
            if (!coverPhotoUrl) setCoverPhotoUrl(url);
            photoPromptConfirmedRef.current = true;
          }} />
          {ownerPhotos.length > 0 && <div className="grid grid-cols-3 gap-2">{ownerPhotos.map(url => <img key={url} src={url} alt="Photo de votre galerie" className="aspect-[4/3] w-full rounded-lg object-cover" />)}</div>}
        </>}
        {completionPanel === "pets" && petsForPublishRef.current && pets.length > 0
          ? <>
              <Button type="button" onClick={() => { petsForPublishRef.current = false; setCompletionPanel(null); void handlePublish(); }}>Publier mon annonce</Button>
              <Button type="button" variant="outline" onClick={() => { petsForPublishRef.current = false; setCompletionPanel(null); }}>Relire mon annonce</Button>
            </>
          : <Button type="button" onClick={() => setCompletionPanel(null)}>Revenir à mon annonce</Button>}
      </DialogContent>
    </Dialog>
  );

  if (loading || liveChoice === "checking" || almaPublish.loading || garde.loading) {
    return <div className="p-6 md:p-10 max-w-3xl mx-auto text-muted-foreground">Chargement...</div>;
  }

  // Lot P1 : propriétaire avec une annonce en ligne, entrée nue (bouton
  // « Publier », menu). Le choix vient avant toute saisie : aucun brouillon
  // n'est créé tant que la personne n'a pas choisi.
  if (liveChoice === "show" && liveSits.length > 0 && user) {
    const live = liveSits[0];
    const range = formatDateRangeFr(live.start_date, live.end_date);
    return (
      <div className="animate-fade-in py-8">
        <Head><meta name="robots" content="noindex, nofollow" /></Head>
        <section
          data-testid="create-live-choice"
          aria-labelledby="create-live-choice-title"
          className="px-4 max-w-xl mx-auto"
        >
          <h1 id="create-live-choice-title" className="font-heading text-2xl font-semibold text-foreground">
            Vous avez déjà une annonce en ligne
          </h1>
          <p className="mt-3 text-foreground">
            {live.title || "Votre annonce"}{range ? `, ${range}` : ""}.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Button asChild variant="outline" className="h-auto min-h-[48px] whitespace-normal">
              <Link to={`/sits/${live.id}/edit`} onClick={() => markExit("live_sit")}>Modifier mon annonce</Link>
            </Button>
            <Button
              variant="outline"
              className="h-auto min-h-[48px] whitespace-normal"
              onClick={() => {
                try { sessionStorage.setItem(liveChoiceKey(user.id), "other"); } catch { /* sans stockage, le choix vaut pour cette page */ }
                setLiveChoice("done");
              }}
            >
              Préparer une autre garde
            </Button>
          </div>
          <p className="mt-4 text-sm">
            <Link to={`/sits/${live.id}`} onClick={() => markExit("live_sit")} className="text-primary hover:underline underline-offset-4 font-medium">
              Voir mon annonce
            </Link>
          </p>
        </section>
      </div>
    );
  }

  // Le préflight n'est plus un cul de sac : c'est la première étape éditable du
  // parcours, les éléments manquants se remplissent sur place.
  if (showSetup) {

    return (
      <div className="animate-fade-in py-8">
        <Head><meta name="robots" content="noindex, nofollow" /></Head>
        <div className="px-4 max-w-3xl mx-auto">
          <Link to="/sits" className="hidden md:inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6">
            <ArrowLeft className="h-4 w-4" /> Retour à mes annonces
          </Link>
        </div>
        {user && (
          <CreateSitSetupStep
            memberRole={(user as { role?: string }).role ?? null}
            onSitterExit={() => {
              void trackEvent("sits_create_setup_sitter_exit", { source: "/sits/create", metadata: { role: (user as { role?: string }).role ?? null } });
              markExit("sitter_exit");
              navigate("/annonces?espace=gardien");
            }}
            userId={user.id}
            firstName={profileFirstName}
            postalCode={profilePostalCode}
            country={profileCountry}
            onIdentitySaved={handleIdentitySaved}
            propertyId={property?.id ?? null}
            petCount={pets.length}
            photos={ownerPhotos}
            onPropertySaved={(saved: InlineHousingResult) => {
              setProperty({
                id: saved.id,
                type: saved.type,
                environment: saved.environment,
                equipments: [],
                photos: [],
                description: null,
                rooms_count: saved.rooms_count,
                bedrooms_count: saved.bedrooms_count,
              });
            }}
            onPetsChanged={(list: any[]) => {
              setPets((list || []).map((a: any) => ({
                name: a.name, species: a.species, breed: a.breed,
                photo_url: a.photo_url, walk_duration: a.walk_duration ?? null,
                alone_duration: a.alone_duration ?? null,
                medication: a.medication ?? null,
                activity_level: a.activity_level ?? null,
              })));
            }}
            onPhotoUploaded={registerUploadedPhoto}
            photoDone={hasPhoto}
            missingLabels={setupState.missingLabels}
            onContinue={handleSetupContinue}
            onBack={setupState.canGoBack ? handleSetupBack : undefined}
            onQuit={setupState.canGoBack ? undefined : handleSetupQuit}
          />

        )}
      </div>
    );
  }



  if (expressActive) {
    const expressReadiness = computeReadiness({
      city: ownerCity,
      // La commune compte seulement avec des coordonnées réelles.
      latitude: ownerHasCoords ? 0 : null,
      hasProperty: !!property,
      pets,
      galleryPhotoCount: ownerPhotos.length,
      propertyPhotoCount: property?.photos?.length ?? 0,
      draftStartDates: [startDate || null],
    });
    const screenRefused = (["title", "absenceReason", "sitterExpectations"] as const).some((k) => moderationVerdicts[k]?.status === "block");
    const elsewhere = (["dailyRoutine", "ownerMessage", "flexibleNotes"] as const).find((k) => !(gardeActive && k === "ownerMessage") && moderationVerdicts[k]?.status === "block");
    const screen: Omit<CreateSitExpressProps, "alma"> = {
      period: expressParams.period,
      readinessPercent: expressReadiness.percent,
      propertyType: property?.type ?? null,
      city: ownerCity,
      postalCode: profilePostalCode,
      pets: pets,
      photoUrl: coverPhotoUrl || ownerPhotos[0] || property?.photos?.[0] || null,
      uploading: expressUploading,
      onPhotoFile: (f) => { void handleExpressPhoto(f); },
      photoTip: expressPhotoTip,
      startDate: startDate,
      endDate: endDate,
      onDates: (s, e, method) => {
        setStartDate(s);
        setEndDate(e);
        // Un seul événement, quand les deux dates sont valides.
        const valid = !!s && !!e && s >= today && e > s;
        if (valid && !expressDatesTrackedRef.current) {
          expressDatesTrackedRef.current = true;
          void trackEvent("sits_express_dates_picked", { source: "/sits/create", metadata: { period: expressParams.period, method } });
        }
      },
      dateError: dateError || null,
      flexibleDates: flexibleDates,
      onFlexibleDates: setFlexibleDates,
      title: title,
      onTitle: (v) => { setTitle(v); markExpressTextEdited(); },
      absenceReason: absenceReason,
      onAbsenceReason: (v) => { updateAbsenceReason(v); markExpressTextEdited(); },
      sitterExpectations: sitterExpectations,
      onSitterExpectations: (v) => { updateSitterExpectations(v); markExpressTextEdited(); },
      blocking: getBlockingBlockers(publishBlockers),
      publishing: publishing,
      onPublish: () => { void handlePublish(); },
      onBack: () => { markExit("save_and_exit"); void saveDraft({ silent: true }).finally(() => navigate("/dashboard")); },
      stepsHref: expressStepsHref,
      onSwitchToSteps: () => {
        void trackEvent("sits_express_switch_to_steps", {
          source: "/sits/create",
          metadata: { period: expressParams.period, sit_id: draftId },
        });
        void saveDraft({ silent: true }).finally(() => navigate(expressStepsHref));
      },
      moderationNotice: (key) => <FieldModerationNotice fieldKey={key} />,
      publishedSitId: upcomingPublishedSitId,
    };
    const almaExtras: AlmaPublishExtras = {
      pastDates,
      overlapSitId: overlappingLiveSit?.id ?? null,
      onComplete: () => {
        const missing = getBlockingBlockers(publishBlockers).find((b) => !/^(date|photo$|title|desc-)/.test(b.id));
        const target = missing ?? (elsewhere ? { id: `moderation:${elsewhere}`, label: MODERATED_FIELDS[elsewhere].label, anchor: MODERATED_FIELDS[elsewhere].anchor } : null);
        void saveDraft({ silent: true }).finally(() => { navigate(expressStepsHref); if (target) goToBlocker(target); });
      },
      onAddPets: () => { petsForPublishRef.current = false; setCompletionPanel("pets"); },
      textRefused: screenRefused,
      refusedElsewhere: elsewhere ? MODERATED_FIELDS[elsewhere].label.toLowerCase() : null,
      onReturn: saveAlmaReply,
      onSolution: async () => (await saveAlmaReply("solution")).ok,
      onLeave: () => { markExit("save_and_exit"); navigate("/dashboard"); },
    };
    return (
      <>
        <Head><meta name="robots" content="noindex, nofollow" /></Head>
        {gardeActive ? (
          <GardePublish
            {...screen}
            {...almaExtras}
            gardePets={pets}
            firstName={profileFirstName}
            country={profileCountry}
            hasProperty={!!property}
            resumed={almaResumeRef.current === true}
            photos={[...new Set([coverPhotoUrl, ...ownerPhotos, ...(property?.photos ?? [])].filter((u): u is string => !!u))]}
            onPickPhoto={setCoverPhotoUrl}
            place={ownerMessage}
            onPlace={(v) => { setOwnerMessage(v); clearFieldVerdict("ownerMessage"); }}
            cityField={!ownerCityAtOpen.current && user ? (
              <InlineProfilePlaceBlock
                userId={user.id}
                initialPostalCode={profilePostalCode}
                initialCountry={profileCountry}
                onSaved={handlePlaceSaved}
              />
            ) : null}
            onHome={saveGardeHome}
            onPortraits={saveGardePortraits}
            onNeed={(facon, from) => {
              void trackEvent("garde_facon", { source: "/sits/create", metadata: { facon, from } });
              leaveHandoff(absenceNeed(facon, pets, startDate, endDate));
              markExit("save_and_exit");
              // Sans brouillon, rien n'est créé : le départ se poursuit dans l'entraide.
              if (draftId) void saveDraft({ silent: true }).finally(() => navigate(HANDOFF_PATH));
              else navigate(HANDOFF_PATH);
            }}
          />
        ) : <CreateSitExpress {...screen} alma={almaActive ? almaExtras : null} />}
        {completionDialog}
        <AnimalMentionDialog
          open={animalMentionOpen}
          onOpenChange={setAnimalMentionOpen}
          onAddPets={handleAnimalMentionAddPets}
          onPublishAnyway={handleAnimalMentionPublishAnyway}
        />
        <PublishPhotoPromptDialog
          open={photoPromptOpen}
          onOpenChange={setPhotoPromptOpen}
          photoCount={propertyPhotoCount}
          gap={photoPromptGap}
          onAddPhotos={handlePhotoPromptAddPhotos}
          onPublishAnyway={handlePhotoPromptPublishAnyway}
        />
      </>
    );
  }

  // Draft label
  const draftLabel = savingDraft
    ? "Brouillon en cours d'enregistrement…"
    : remoteSaveFailed
      ? "Enregistrement impossible, votre saisie n'est conservée que sur cet appareil"
      : lastSavedAt
        ? `Brouillon enregistré · ${relativeTime(lastSavedAt)}`
        : localDraftSavedAt
          ? "Brouillon enregistré sur cet appareil"
          : draftId ? "Brouillon en cours" : null;

  // Retour desktop vers /sits : confirmation si saisie non enregistrée, puis
  // choix de sortie si l'annonce est prête à publier.
  const handleBackToSits = (e: ReactMouseEvent<HTMLAnchorElement>) => {
    if (unsavedRemote) {
      const ok = window.confirm("Des modifications ne sont pas encore enregistrées. Quitter cette page maintenant ?");
      if (!ok) {
        e.preventDefault();
        return;
      }
    }
    markExit("back_link");
    if (offerExitChoiceIfReady(() => navigate("/sits"), "back_link")) {
      e.preventDefault();
    }
  };

  return (
    <>
      <div className="animate-fade-in pb-[calc(15rem+env(safe-area-inset-bottom))] md:pb-40">
      <Head><meta name="robots" content="noindex, nofollow" /></Head>

      {/* Stepper sticky */}
      <StepperBar currentStep={currentStep} onStepClick={setCurrentStep} />

      <div className="px-4 pt-5 pb-2 max-w-3xl mx-auto">
        <Link
          to="/sits"
          className="hidden md:inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4"
          onClick={handleBackToSits}
        >
          <ArrowLeft className="h-4 w-4" /> Retour à mes annonces
        </Link>

        {!showWelcome && (
          <>
        <h1 className="font-heading text-2xl md:text-3xl font-bold mb-1">
          {isRepublish ? "Republier une annonce" : "Publier une annonce"}
        </h1>
        <p className="text-sm text-muted-foreground mb-4">
          {isRepublish
            ? "Les informations de votre précédente annonce sont pré-remplies. Ajustez les dates et détails si besoin."
            : "Les informations de votre profil sont pré-remplies. Ajoutez les détails spécifiques à cette garde."}
        </p>
          </>
        )}

        {isRepublish && (
          <div className="mb-4">
            <AlmaBubble audience="owner" variant="inline">
              {republishMode === "adapt" ? (
                <>
                  Je pars de votre annonce
                  {sourceSitTitle ? <> « <strong>{sourceSitTitle}</strong> »</> : null}
                  .{" "}
                  {adaptingWithAlma
                    ? <>Je réécris le brouillon à partir de vos ajustements, un instant…</>
                    : <>J'ai retenu ce que vous vouliez ajuster : <em className="text-muted-foreground">« {republishPrompt.slice(0, 240) || "à préciser ci-dessous"} »</em>. Reprenez la main, corrigez ce qui doit l'être, vous relisez avant de publier.</>}
                </>
              ) : (
                <>
                  Je repars de votre annonce
                  {sourceSitTitle ? <> « <strong>{sourceSitTitle}</strong> »</> : null}
                  . Ajustez uniquement les nouvelles dates et ce qui a changé, je m'occupe du reste.
                </>
              )}
            </AlmaBubble>
          </div>
        )}

        {/* Draft indicator */}
        {draftLabel && (
          <div className={cn(
            "inline-flex items-center gap-1.5 text-xs rounded-full px-2.5 py-1 mb-4",
            savingDraft
              ? "bg-muted text-muted-foreground"
              : remoteSaveFailed
                ? "bg-destructive/10 text-destructive border border-destructive/30"
                : lastSavedAt ? "bg-green-50 text-green-700 border border-green-200" : "bg-muted text-muted-foreground"
          )}
            role="status"
          >
            {remoteSaveFailed && !savingDraft && <AlertCircle className="h-3 w-3 shrink-0" />}
            {lastSavedAt && !remoteSaveFailed && !savingDraft && <Check className="h-3 w-3 shrink-0" />}
            {draftLabel}
          </div>
        )}

        {localDraftRestored && (
          <p className="text-sm text-muted-foreground bg-muted/50 rounded-lg px-3 py-2 mb-4" role="status">
            Nous avons retrouvé votre saisie en cours sur cet appareil et l'avons restaurée. Pensez à publier ou à enregistrer.
          </p>
        )}

        {remoteDraftResumed && !localDraftRestored && (
          <p className="text-sm text-muted-foreground bg-muted/50 rounded-lg px-3 py-2 mb-4" role="status">
            Nous avons retrouvé votre annonce en cours, vous reprenez là où vous vous étiez arrêté.
          </p>
        )}



        {!isRepublish && !showWelcome && <FirstAnnonceTip />}

      </div>

      {/* Lot PUB4 : le logement d'abord. Un choix, et l'annonce préparée s'ouvre. */}
      {currentStep === 0 && !property && user && sitLocation === "home" && (
        <div className="px-4 max-w-3xl mx-auto mb-8" data-testid="create-housing-first">
            <InlineHousingTypeChoice
              lead
              userId={user.id}
              notice={housingNotice ? HOUSING_NOTICE_TEXT[housingNotice] : null}
              onSaved={(saved: InlineHousingResult) => {
                setProperty({
                  id: saved.id,
                  type: saved.type,
                  environment: saved.environment,
                  equipments: [],
                  photos: [],
                  description: null,
                  rooms_count: saved.rooms_count,
                  bedrooms_count: saved.bedrooms_count,
                });
                setHousingNotice(null);
                saveAfterHousingRef.current = true;
                void invalidateMyOnboardingStatus(user.id);
                void trackEvent("sits_create_inline_housing_saved", { source: "/sits/create", metadata: { type: saved.type } });
              }}
            />
        </div>
      )}

      {showWelcome && (
        <>
          <SitCreateWelcome userId={user?.id} onLeaveForEntraide={() => markExit("mutual_aid")} />
          <div className="px-4 max-w-3xl mx-auto mb-5 border-t border-border pt-6">
            <h2 className="font-heading text-xl md:text-[22px] font-semibold text-foreground">Ou remplissez vous-même</h2>
          </div>
        </>
      )}

      {/* ===================== STEP 0 : L'ESSENTIEL ===================== */}
      {currentStep === 0 && (
        <div
          className="px-4 max-w-3xl mx-auto space-y-6"
          data-testid="create-sit-step0"
          onFocusCapture={(e) => noteStep0Field(e.target)}
          onPointerDownCapture={(e) => noteStep0Field(e.target)}
        >
          {/* ===== Filtre d'usage bloquant : garde à domicile uniquement ===== */}
          <div id="sit-location-field" className="scroll-mt-24 rounded-xl border border-primary/30 bg-primary/5 p-5">
            <p className="font-heading text-base font-semibold text-foreground mb-1">
              Où se déroulera la garde&nbsp;?
            </p>
            <p className="text-sm text-muted-foreground mb-4">
              Les annonces de garde concernent uniquement les gardes à votre domicile (le gardien reste à la maison).
            </p>
            <div className="grid sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => { if (sitLocation !== "home") void trackEvent("sits_create_location_chosen", { source: "/sits/create", metadata: { location: "home" } }); setSitLocation("home"); }}
                className={cn(
                  "text-left rounded-lg border p-3 transition-colors",
                  sitLocation === "home"
                    ? "border-primary bg-primary/10 ring-2 ring-primary/30"
                    : "border-input bg-card hover:bg-accent/40"
                )}
              >
                <p className="font-medium text-sm text-foreground">À mon domicile</p>
                <p className="text-xs text-muted-foreground mt-0.5">Le gardien reste à la maison pendant votre absence</p>
              </button>
              <button
                type="button"
                onClick={() => { if (sitLocation !== "away") void trackEvent("sits_create_location_chosen", { source: "/sits/create", metadata: { location: "away" } }); setSitLocation("away"); }}
                className={cn(
                  "text-left rounded-lg border p-3 transition-colors",
                  sitLocation === "away"
                    ? "border-primary bg-primary/10 ring-2 ring-primary/30"
                    : "border-input bg-card hover:bg-accent/40"
                )}
              >
                <p className="font-medium text-sm text-foreground">Visite, balade ou pension</p>
                <p className="text-xs text-muted-foreground mt-0.5">Un service ponctuel, à publier dans l'Entraide</p>
              </button>
            </div>

            {sitLocation === "away" && (
              <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-4">
                <p className="text-sm font-medium text-amber-900 mb-1">
                  Publier dans Coup de main
                </p>
                <p className="text-sm text-amber-900/80 mb-3">
                  Les visites, balades et pensions se publient dans notre espace Coup de main. Vous pouvez y aller quand vous le souhaitez.
                </p>
                <Button asChild size="sm">
                  <Link to="/petites-missions/creer" onClick={() => markExit("mutual_aid")}>Publier dans Coup de main</Link>
                </Button>
              </div>
            )}
          </div>

          {sitLocation !== "home" ? null : (
          <>


          {/* Lot ENT1 : commune saisie ici quand le profil n'en porte pas (lot L1),
              écrite sur le profil avec le composant de l'écran P1. */}
          {cityAsked && user && (
            <InlineProfilePlaceBlock
              userId={user.id}
              initialPostalCode={profilePostalCode}
              initialCountry={profileCountry}
              invalid={!!touched.city}
              onSaved={handlePlaceSaved}
            />
          )}

          {/* Lot ENT1 : prénom demandé ici quand le profil n'en porte pas. */}
          {firstNameAsked && (
            <div id="sit-first-name-field" data-testid="sit-first-name-field" className="scroll-mt-24">
              <Label htmlFor="sit_first_name" className="text-sm font-medium">Votre prénom</Label>
              <p className="text-xs text-muted-foreground mt-0.5 mb-1.5">
                Il accompagne votre annonce auprès des gardiens.
              </p>
              <Input
                id="sit_first_name"
                value={inlineFirstName}
                onChange={(e) => setInlineFirstName(e.target.value)}
                onBlur={() => { void saveInlineFirstName(); }}
                className={cn("h-12 text-base", touched.first_name && !isFirstNameUsable(inlineFirstName) && "border-destructive focus-visible:ring-destructive")}
                maxLength={50}
                autoComplete="given-name"
                aria-invalid={touched.first_name && !isFirstNameUsable(inlineFirstName) ? true : undefined}
              />
              {touched.first_name && !isFirstNameUsable(inlineFirstName) && (
                <p role="alert" className="mt-1.5 text-sm font-medium text-destructive">Indiquez votre prénom pour continuer</p>
              )}
            </div>
          )}

          {/* Titre */}
          <div id="title-field" className="scroll-mt-24">
            <div className="flex items-center justify-between mb-1.5">
              <Label htmlFor="title-input" className="text-sm font-medium">Titre de l'annonce *</Label>
              {nDays > 0 && pets.length > 0 && (
                <button
                  type="button"
                  onClick={() => setTitle(buildSuggestedTitle())}
                  className="text-xs text-primary hover:underline"
                >
                  Suggérer un titre
                </button>
              )}
            </div>
            <Input
              id="title-input"
              placeholder={nDays > 0 ? buildSuggestedTitle() : "Ex : Garde de 2 chats à Écully, 10 jours en août"}
              value={title}
              onChange={e => { setTitle(e.target.value); clearFieldVerdict("title"); }}
              onPaste={makePlainTextPasteHandler(setTitle)}
              onBlur={() => touch("title")}
              maxLength={MAX_TITLE_LENGTH}
              className={cn("h-12 text-base", fieldState("title", !title || titleTooLong))}
            />
            <p className="text-xs text-muted-foreground mt-1 text-right">
              {title.trim().length}/{MAX_TITLE_LENGTH}
            </p>
            <FieldModerationNotice fieldKey="title" />
            {touched.title && !title.trim() && (
              <p className="text-sm text-destructive flex items-center gap-1.5 mt-1"><AlertCircle className="h-3.5 w-3.5" /> Ajoutez un titre.</p>
            )}
            {titleTooLong && (
              <p className="text-sm text-destructive flex items-center gap-1.5 mt-1">
                <AlertCircle className="h-3.5 w-3.5" />
                Titre trop long de {title.trim().length - MAX_TITLE_LENGTH} caractères ({MAX_TITLE_LENGTH} maximum).
              </p>
            )}
          </div>

          {/* Dates */}
          <div id="dates-field" className="scroll-mt-24">
            <Label className="text-sm font-medium block mb-2">Dates de la garde *</Label>
            <div className="grid grid-cols-2 gap-3">
              <DateField
                id="start-date"
                label="Début"
                value={startDate}
                onChange={v => { setStartDate(v); touch("startDate"); }}
                min={today}
                invalid={touched.startDate && !startDate}
                onBlur={() => touch("startDate")}
              />
              <DateField
                id="end-date"
                label="Fin"
                value={endDate}
                onChange={v => { setEndDate(v); touch("endDate"); }}
                min={startDate || today}
                invalid={touched.endDate && !endDate}
                onBlur={() => touch("endDate")}
              />
            </div>
            {dateError ? (
              <p className="text-sm text-destructive flex items-center gap-1.5 mt-2">
                <AlertCircle className="h-3.5 w-3.5" /> {dateError}
              </p>
            ) : (touched.startDate || touched.endDate) && (!startDate || !endDate) ? (
              <p className="text-sm text-destructive flex items-center gap-1.5 mt-2">
                <AlertCircle className="h-3.5 w-3.5" /> Choisissez les dates de la garde.
              </p>
            ) : nDays > 0 ? (
              <p className="text-xs text-muted-foreground mt-2">
                Durée : <span className="font-medium text-foreground">{nDays} {nDays > 1 ? "jours" : "jour"}</span>
              </p>
            ) : null}
            {nDays > 0 && shortNoticeTip(startDate, today) && <AlmaTipLine className="mt-4" testId="alma-short-notice">{shortNoticeTip(startDate, today)}</AlmaTipLine>}
            {overlappingLiveSit && !overlapAcknowledged && (
              <div
                data-testid="create-dates-overlap"
                role="status"
                className="mt-3 rounded-lg border border-border bg-muted/40 p-3 text-sm text-foreground"
              >
                <p>
                  Ces dates recoupent votre annonce {formatDateRangeFr(overlappingLiveSit.start_date, overlappingLiveSit.end_date) || "en ligne"}.
                </p>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
                  <Link to={`/sits/${overlappingLiveSit.id}`} className="text-primary font-medium hover:underline underline-offset-4">
                    Voir mon annonce
                  </Link>
                  <button
                    type="button"
                    className="text-primary font-medium hover:underline underline-offset-4"
                    onClick={() => setOverlapAcknowledged(true)}
                  >
                    Garder ces dates
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Description */}
          <div id="description-field" className="scroll-mt-24">
            <div className="flex items-center justify-between gap-2 mb-1.5 flex-wrap">
              <p className="text-sm font-medium">Description de la garde *</p>
              <div className="flex items-center gap-2">
                {(() => {
                  const parts: string[] = [];
                  if (ownerProfile?.rules_notes) parts.push(`Règles de la maison : ${ownerProfile.rules_notes}`);
                  if (ownerProfile?.presence_expected) parts.push(`Présence prévue : ${presenceExpectedLabel(ownerProfile.presence_expected)}`);
                  if (ownerProfile?.visits_allowed) parts.push(`Visites pendant la garde : ${ownerProfile.visits_allowed}`);
                  const seed = parts.join("\n\n");
                  if (!seed) return null;
                  return (
                    <button
                      type="button"
                      onClick={() => {
                        if (specificExpectations.trim() && !window.confirm("Remplacer le texte actuel par les éléments de votre profil ?")) return;
                        applyExpectations(seed);
                      }}
                      className="text-xs text-primary hover:underline"
                    >
                      Reprendre depuis mon profil
                    </button>
                  );
                })()}
                <ImproveListingButton
                  title={title}
                  description={specificExpectations}
                  context={{
                    animaux: pets?.map(p => [petSpeciesLabelLower(p.species), p.breed ? `(${p.breed})` : null].filter(Boolean).join(" ")).filter(Boolean).join(", "),
                    logement: property?.type,
                    ville: sitCity || ownerCity || undefined,
                    dates: startDate && endDate ? `${startDate} à ${endDate}` : undefined,
                  }}
                  onApply={(patch) => {
                    if (patch.title) setTitle(patch.title);
                    if (patch.description) applyExpectations(patch.description);
                  }}
                />
              </div>
            </div>
            <div className="space-y-4">
              <div id="absence-reason-field" className="scroll-mt-24">
                <Label htmlFor="description-textarea" className="text-sm font-medium">
                  Pourquoi avez-vous besoin d'un gardien pour cette période ?
                </Label>
                <Textarea
                  id="description-textarea"
                  placeholder="Voyage, événement familial…"
                  value={absenceReason}
                  onChange={e => { updateAbsenceReason(e.target.value); clearFieldVerdict("absenceReason"); }}
                  onPaste={makePlainTextPasteHandler(updateAbsenceReason)}
                  onBlur={() => touch("descriptionReason")}
                  className={cn(
                    "text-base min-h-[90px] mt-1.5",
                    touched.descriptionReason && !reasonValid
                      ? "border-destructive focus-visible:ring-destructive"
                      : touched.descriptionReason && reasonValid
                        ? "border-green-500 focus-visible:ring-green-500"
                        : ""
                  )}
                  rows={3}
                />
                <p className={cn(
                  "text-xs mt-1 flex justify-between",
                  touched.descriptionReason && !reasonValid
                    ? "text-destructive"
                    : reasonValid
                      ? "text-green-600"
                      : "text-muted-foreground"
                )}>
                  <span>
                    {reasonValid
                      ? "Longueur suffisante"
                      : touched.descriptionReason && absenceReason.trim().length > 0
                        ? `Encore ${MIN_SUB_DESCRIPTION - absenceReason.trim().length} caractères`
                        : `En quelques mots (${MIN_SUB_DESCRIPTION} caractères minimum)`}
                  </span>
                  <span>{absenceReason.trim().length} / {MIN_SUB_DESCRIPTION} min.</span>
                </p>
                <FieldModerationNotice fieldKey="absenceReason" />
              </div>

              <div id="expectations-field" className="scroll-mt-24">
                <Label htmlFor="expectations-textarea" className="text-sm font-medium">
                  Qu'attendez-vous du gardien pendant votre absence ?
                </Label>
                <Textarea
                  id="expectations-textarea"
                  placeholder="Présence rassurante, sorties avec l'animal…"
                  value={sitterExpectations}
                  onChange={e => { updateSitterExpectations(e.target.value); clearFieldVerdict("sitterExpectations"); }}
                  onPaste={makePlainTextPasteHandler(updateSitterExpectations)}
                  onBlur={() => touch("descriptionExpectations")}
                  className={cn(
                    "text-base min-h-[90px] mt-1.5",
                    touched.descriptionExpectations && !expectationsValid
                      ? "border-destructive focus-visible:ring-destructive"
                      : touched.descriptionExpectations && expectationsValid
                        ? "border-green-500 focus-visible:ring-green-500"
                        : ""
                  )}
                  rows={3}
                />
                <ExpectationSuggestions
                  value={sitterExpectations}
                  onChange={(next) => { updateSitterExpectations(next); clearFieldVerdict("sitterExpectations"); touch("descriptionExpectations"); }}
                />
                <p className={cn(
                  "text-xs mt-1 flex justify-between",
                  touched.descriptionExpectations && !expectationsValid
                    ? "text-destructive"
                    : expectationsValid
                      ? "text-green-600"
                      : "text-muted-foreground"
                )}>
                  <span>
                    {expectationsValid
                      ? "Longueur suffisante"
                      : touched.descriptionExpectations && sitterExpectations.trim().length > 0
                        ? `Encore ${MIN_SUB_DESCRIPTION - sitterExpectations.trim().length} caractères`
                        : `En quelques mots (${MIN_SUB_DESCRIPTION} caractères minimum)`}
                  </span>
                  <span>{sitterExpectations.trim().length} / {MIN_SUB_DESCRIPTION} min.</span>
                </p>
                <FieldModerationNotice fieldKey="sitterExpectations" />
              </div>
            </div>
          </div>

          {/* Journée type */}
          <div id="daily-routine-field" className="scroll-mt-24">
            <Label htmlFor="daily-routine" className="text-sm font-medium">Une journée type <span className="text-muted-foreground font-normal">(optionnel)</span></Label>
            <p className="text-xs text-muted-foreground mt-0.5 mb-1.5">
              Décrivez le déroulé d'une journée, matin, midi, soir. Les gardiens adorent ce niveau de détail.
            </p>
            <Textarea
              id="daily-routine"
              placeholder={"Ex :\nMatin, Sortie du chien 30 min, gamelles, ouverture du jardin.\nMidi, Visite rapide, fontaine à recharger.\nSoir, Promenade 30 min, repas, câlins obligatoires 🥰"}
              value={dailyRoutine}
              onChange={e => { setDailyRoutine(e.target.value.slice(0, 1500)); clearFieldVerdict("dailyRoutine"); }}
              onPaste={makePlainTextPasteHandler(setDailyRoutine, { maxLength: 1500 })}
              className="text-base min-h-[120px]"
              rows={5}
            />
            <p className="text-[11px] text-muted-foreground mt-1 text-right">{dailyRoutine.length}/1500</p>
            <FieldModerationNotice fieldKey="dailyRoutine" />
          </div>

          {/* Mot de l'hôte */}
          <div id="owner-message-field" className="scroll-mt-24">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <Label htmlFor="owner-message" className="text-sm font-medium">Un mot de vous <span className="text-muted-foreground font-normal">(optionnel)</span></Label>
              {(() => {
                const parts: string[] = [];
                if (ownerBio) parts.push(ownerBio);
                if (ownerProfile?.welcome_notes) parts.push(ownerProfile.welcome_notes);
                const seed = parts.join("\n\n");
                if (!seed) return null;
                return (
                  <button
                    type="button"
                    onClick={() => {
                      if (ownerMessage.trim() && !window.confirm("Remplacer le texte actuel par les éléments de votre profil ?")) return;
                      setOwnerMessage(seed.slice(0, 800));
                    }}
                    className="text-xs text-primary hover:underline"
                  >
                    Reprendre depuis mon profil
                  </button>
                );
              })()}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5 mb-1.5">
              Un message personnel aux futurs gardiens, ce qu'ils trouveront en arrivant, ce que vous appréciez, une touche humaine.
            </p>
            <Textarea
              id="owner-message"
              placeholder="Ex : On confie nos animaux à un membre de confiance qui vivra chez nous. Vous repartirez sûrement avec des cookies maison et une connaissance fine du quartier !"
              value={ownerMessage}
              onChange={e => { setOwnerMessage(e.target.value.slice(0, 800)); clearFieldVerdict("ownerMessage"); }}
              onPaste={makePlainTextPasteHandler(setOwnerMessage, { maxLength: 800 })}
              className="text-base"
              rows={4}
            />
            <p className="text-[11px] text-muted-foreground mt-1 text-right">{ownerMessage.length}/800</p>
            <FieldModerationNotice fieldKey="ownerMessage" />
          </div>
          </>
          )}
        </div>
      )}


      {/* ===================== STEP 1 : LA GARDE ===================== */}
      {currentStep === 1 && (
        <div className="px-4 max-w-3xl mx-auto space-y-6">
          {/* Lieu de la garde */}
          <details className="rounded-lg border border-border bg-muted/30 group" open={!!(sitCity) || (!!sitCountry && sitCountry !== "FR")}>
            <summary className="cursor-pointer list-none p-4 flex items-center justify-between hover:bg-muted/40 transition-colors rounded-lg">
              <div>
                <p className="text-sm font-medium">Lieu de la garde <span className="text-muted-foreground font-normal">(optionnel)</span></p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Par défaut : {ownerCity || "votre ville de profil"}. Personnalisez si besoin (résidence secondaire, étranger…).
                </p>
              </div>
              <span className="text-xs text-muted-foreground group-open:rotate-180 transition-transform shrink-0" aria-hidden="true">▾</span>
            </summary>
            <div className="px-4 pb-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="sit_city" className="text-xs text-muted-foreground">Ville de la garde</Label>
                  <Input
                    id="sit_city"
                    value={sitCity}
                    onChange={(e) => setSitCity(normalizeCityTyping(e.target.value))}
                    onBlur={(e) => setSitCity(normalizeCityName(e.target.value))}
                    placeholder={ownerCity || "Ex : Bruxelles"}
                    className="mt-1 h-12 text-base"
                    maxLength={100}
                  />

                </div>
                <div>
                  <Label htmlFor="sit_country" className="text-xs text-muted-foreground">Pays</Label>
                  <Select value={sitCountry || "FR"} onValueChange={(v) => setSitCountry(v)}>
                    <SelectTrigger id="sit_country" className="mt-1 h-12 text-base">
                      <SelectValue placeholder="France" />
                    </SelectTrigger>
                    <SelectContent className="max-h-72">
                      {COUNTRIES.map((c) => (
                        <SelectItem key={c.code} value={c.code}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </details>

          {/* Dates flexibles */}
          <div className="flex items-start gap-3">
            <Checkbox
              id="flexible-dates"
              checked={flexibleDates}
              onCheckedChange={(v) => {
                const next = v === true;
                if (!next && flexibleNotes.trim() && !window.confirm("Désactiver les dates flexibles supprimera vos précisions. Continuer ?")) return;
                setFlexibleDates(next);
              }}
              className="mt-0.5"
            />
            <div className="flex-1">
              <label htmlFor="flexible-dates" className="text-sm font-medium cursor-pointer">
                Dates flexibles
              </label>
              <p className="text-xs text-muted-foreground mt-0.5">
                Les dates saisies restent obligatoires pour les rappels automatiques, mais vous indiquez aux gardiens que vous êtes flexible.
              </p>
            </div>
          </div>
          {flexibleDates && (
            <div id="flexible-notes-field" className="scroll-mt-24">
              <Label htmlFor="flexible-notes" className="text-sm font-medium">Précisez vos dates approximatives</Label>
              <Input
                id="flexible-notes"
                placeholder="Ex : autour du 15 août, flexible d'une semaine"
                value={flexibleNotes}
                onChange={e => { setFlexibleNotes(e.target.value); clearFieldVerdict("flexibleNotes"); }}
                onPaste={makePlainTextPasteHandler(setFlexibleNotes)}
                className="mt-1.5 h-12 text-base"
              />
              <FieldModerationNotice fieldKey="flexibleNotes" />
            </div>
          )}

          {/* Environnement */}
          <div>
            <Label className="text-sm font-medium text-foreground mb-1 block">Environnement <span className="text-muted-foreground font-normal">(optionnel)</span></Label>
            <p className="text-xs text-muted-foreground mb-3">Par défaut, on utilise l'environnement de votre profil. Vous pouvez le personnaliser pour cette annonce.</p>
            <EnvironmentPills selected={sitEnvironments} onChange={setSitEnvironments} />
          </div>

          {/* Idéale pour */}
          <div>
            <Label className="text-sm font-medium mb-1 block">Idéale pour <span className="text-muted-foreground font-normal">(optionnel)</span></Label>
            <p className="text-xs text-muted-foreground mb-3">Une indication pour les gardiens, tout le monde peut postuler.</p>
            <ChipSelect options={openToOptions} selected={openTo} onChange={setOpenTo} />
          </div>

          {/* Urgent */}
          {showUrgent && (
            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <Checkbox
                checked={isUrgent}
                onCheckedChange={(v) => setIsUrgent(v === true)}
                className="mt-0.5"
              />
              <div>
                <label className="text-sm font-medium flex items-center gap-1.5 cursor-pointer text-amber-800" onClick={() => setIsUrgent(!isUrgent)}>
                  <Zap className="h-4 w-4" /> Urgent, garde dans moins de 48 h
                </label>
                <p className="text-xs text-amber-600 mt-0.5">
                  Les gardiens d'urgence seront alertés en priorité.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===================== STEP 2 : PRÉFÉRENCES ===================== */}
      {currentStep === 2 && (
        <div className="px-4 max-w-3xl mx-auto space-y-6">
          {/* Photo de couverture (étape explicite avant publication) */}
          {(() => {
            const suggestedCover = coverPhotoUrl
              ?? smartCover
              ?? (ownerPhotos[0] || null)
              ?? null;

            if (!suggestedCover && ownerPhotos.length === 0) {
              return (
                <section aria-labelledby="cover-picker-title" className="scroll-mt-24 rounded-2xl border border-border bg-card p-4 md:p-5">
                  <h2 id="cover-picker-title" className="text-base font-semibold flex items-center gap-2">
                    <ImageIcon className="h-5 w-5 text-primary" /> Photo de couverture
                  </h2>
                  <p className="text-sm text-foreground mt-1">
                    Une photo de votre logement est nécessaire pour publier : les gardiens veulent voir où ils vont vivre. Une seule suffit, prise avec votre téléphone.
                  </p>
                  <p className="text-sm text-muted-foreground mt-1 mb-3">
                    Elle devient la couverture de votre annonce et rejoint la galerie de votre profil, sans quitter cette page.
                  </p>
                  {user && (
                    <InlinePhotoUpload
                      userId={user.id}
                      nextPosition={ownerPhotos.length}
                      onUploaded={registerUploadedPhoto}
                    />
                  )}
                </section>
              );
            }
            return (
              <section aria-labelledby="cover-picker-title" className="rounded-2xl border border-border bg-card p-4 md:p-5">
                <div className="mb-3">
                  <h2 id="cover-picker-title" className="text-base font-semibold flex items-center gap-2">
                    <ImageIcon className="h-5 w-5 text-primary" /> Photo de couverture
                  </h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    Choisissez celle qui donne le plus envie. Une suggestion est déjà pré-sélectionnée, cliquez une autre photo pour changer.
                  </p>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                  {ownerPhotos.map((url, i) => {
                    const isCover = suggestedCover === url;
                    return (
                      <button
                        key={`${url}-${i}`}
                        type="button"
                        onClick={() => setCoverPhotoUrl(url)}
                        aria-label={isCover ? "Photo de couverture actuelle" : "Définir comme photo de couverture"}
                        aria-pressed={isCover}
                        className={cn(
                          "group relative aspect-[4/3] w-full overflow-hidden rounded-lg border-2 transition-all",
                          isCover ? "border-primary ring-2 ring-primary/30" : "border-transparent hover:border-primary/50",
                        )}
                      >
                        <img src={url} alt="" loading="lazy" className="w-full h-full object-cover" />
                        {isCover && (
                          <span className="absolute bottom-0 inset-x-0 bg-primary text-primary-foreground text-[10px] font-medium py-0.5 px-1 flex items-center justify-center gap-1">
                            <Star className="h-3 w-3 fill-current" /> Couverture
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  {user && (
                    <InlinePhotoUpload
                      userId={user.id}
                      nextPosition={ownerPhotos.length}
                      label="Ajouter une photo"
                      onUploaded={registerUploadedPhoto}
                    />
                  )}
                </div>
              </section>
            );
          })()}


          {/* Expérience souhaitée */}
          <div>
            <Label className="text-sm font-medium text-foreground mb-1 block">Expérience souhaitée du gardien</Label>
            <p className="text-xs text-muted-foreground mb-3">Une préférence, les gardiens avec moins d'expérience peuvent aussi postuler.</p>
            <div className="flex flex-wrap gap-2">
              {MIN_SITS_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setMinGardienSits(opt.value)}
                  className={minGardienSits === opt.value
                    ? "bg-primary text-primary-foreground rounded-full px-3 py-2 text-sm font-medium"
                    : "border border-border rounded-full px-3 py-2 text-sm text-muted-foreground hover:border-primary transition-colors"
                  }
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Accompagnants du gardien */}
          <div className="space-y-4 rounded-xl border border-border bg-card p-4">
            <div>
              <Label className="text-sm font-medium text-foreground mb-1 block">Accompagnants du gardien</Label>
              <p className="text-xs text-muted-foreground">Ces informations aident les gardiens à mieux préparer leur candidature.</p>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-foreground">Acceptez-vous que le gardien vienne avec ses animaux ?</Label>
              <ToggleGroup
                type="single"
                value={acceptsSitterPets}
                onValueChange={(v) => { if (v === "yes" || v === "no" || v === "discuss") setAcceptsSitterPets(v); }}
                className="justify-start flex-wrap gap-2"
              >
                <ToggleGroupItem value="yes" className="rounded-full border data-[state=on]:bg-primary data-[state=on]:text-primary-foreground px-3 h-9">Oui, autorisés</ToggleGroupItem>
                <ToggleGroupItem value="no" className="rounded-full border data-[state=on]:bg-primary data-[state=on]:text-primary-foreground px-3 h-9">Non</ToggleGroupItem>
                <ToggleGroupItem value="discuss" className="rounded-full border data-[state=on]:bg-primary data-[state=on]:text-primary-foreground px-3 h-9">À discuter selon les cas</ToggleGroupItem>
              </ToggleGroup>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-foreground">Acceptez-vous que le gardien vienne avec ses enfants ?</Label>
              <ToggleGroup
                type="single"
                value={acceptsSitterChildren}
                onValueChange={(v) => { if (v === "yes" || v === "no" || v === "discuss") setAcceptsSitterChildren(v); }}
                className="justify-start flex-wrap gap-2"
              >
                <ToggleGroupItem value="yes" className="rounded-full border data-[state=on]:bg-primary data-[state=on]:text-primary-foreground px-3 h-9">Oui, autorisés</ToggleGroupItem>
                <ToggleGroupItem value="no" className="rounded-full border data-[state=on]:bg-primary data-[state=on]:text-primary-foreground px-3 h-9">Non</ToggleGroupItem>
                <ToggleGroupItem value="discuss" className="rounded-full border data-[state=on]:bg-primary data-[state=on]:text-primary-foreground px-3 h-9">À discuter selon les cas</ToggleGroupItem>
              </ToggleGroup>
            </div>
          </div>


          {/* Lot Y1 : nombre de candidatures souhaitées, 10 par défaut. */}
          <MaxApplicationsField value={maxApplications} onChange={setMaxApplications} />


          {/* Les animaux restent visibles et optionnels, comme dans les règles
              de publication : une garde de maison sans animaux est autorisée. */}
          <div
            id="pets-field"
            className="scroll-mt-24 rounded-lg border border-border bg-card p-5"
          >
            <div className="flex items-center gap-2 mb-3">
              <PawPrint className="h-4 w-4 text-primary" />
              <h3 className="font-heading text-sm font-semibold">Vos animaux, si vous en avez</h3>
            </div>
            {pets.length === 0 && (
              <p className="text-sm text-muted-foreground mb-3">
                Vous pouvez publier une garde sans animaux, pour votre maison, votre jardin ou vos plantes.
              </p>
            )}
            {property ? (
              <PetsEditor
                propertyId={property.id}
                onChange={(list) => {
                  setPets(list.map((a) => ({
                    name: a.name, species: a.species, breed: a.breed,
                    photo_url: a.photo_url, walk_duration: (a as any).walk_duration ?? null,
                    alone_duration: (a as any).alone_duration ?? null,
                    medication: (a as any).medication ?? null,
                    activity_level: (a as any).activity_level ?? null,
                  })));
                  hasUserEditedRef.current = true;
                }}
              />
            ) : (
              <div>
                <p className="text-sm text-muted-foreground mb-2">
                  Votre logement n'est pas encore décrit, c'est lui qui porte la fiche de vos animaux.
                </p>
                <Button type="button" variant="outline" onClick={() => { setSetupVoluntary(true); setSetupEntered(true); setSetupDismissed(false); }}>
                  Décrire mon logement ici
                </Button>

              </div>
            )}
          </div>

          {/* Lot CLE5b1 : la balade préférée du chien, attachée au logement. */}
          {property && sitCity && pets.some((p) => p.species === "dog" && p.name) && (
            <DogWalkCard
              propertyId={property.id}
              dogName={pets.find((p) => p.species === "dog" && p.name)!.name}
              city={sitCity}
            />
          )}

          {/* Profile summaries */}
          <details className="group">
            <summary className="cursor-pointer flex items-center justify-between p-3 rounded-xl border border-border bg-card mb-3 list-none select-none hover:bg-muted/30 transition-colors">
              <span className="font-heading text-sm font-semibold">Résumé depuis votre profil <span className="text-muted-foreground font-normal text-xs">(pré-rempli, modifiable depuis votre profil)</span></span>
              <span className="text-xs text-muted-foreground group-open:rotate-180 transition-transform" aria-hidden="true">▾</span>
            </summary>
            <div className="space-y-4">
              <SummaryCard icon={Home} title="Le logement" editLink="/profile">
                {property ? (
                  <div className="space-y-2">
                    <p className="text-sm">{[typeLabels[property.type] || property.type, property.environment ? (envLabels[property.environment] || property.environment) : null].filter(Boolean).join(" · ")}</p>
                    {property.rooms_count ? <p className="text-sm text-muted-foreground">{property.rooms_count} pièces · {property.bedrooms_count} chambres</p> : null}
                    {property.equipments.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {property.equipments.slice(0, 6).map(eq => (
                          <span key={eq} className="px-2 py-0.5 rounded-full bg-accent text-xs">{eq}</span>
                        ))}
                      </div>
                    )}
                    <div className="mt-3">
                      <p className="text-xs text-muted-foreground">
                        Photo de couverture, à choisir dans le bloc en haut de cette étape.
                      </p>
                    </div>

                  </div>
                ) : <p className="text-sm text-muted-foreground italic">Aucun logement renseigné</p>}
              </SummaryCard>





              <SummaryCard icon={ShieldCheck} title="Règles de la maison" editLink="/profile">
                {ownerProfile ? (
                  <div className="text-sm space-y-1">
                    {ownerProfile.presence_expected && <p>Présence : {presenceExpectedLabel(ownerProfile.presence_expected)}</p>}
                    {ownerProfile.visits_allowed && <p>Visites : {ownerProfile.visits_allowed}</p>}
                    {ownerProfile.overnight_guest && <p>Invités : {ownerProfile.overnight_guest}</p>}
                    {ownerProfile.rules_notes && <p className="text-muted-foreground">{ownerProfile.rules_notes}</p>}
                    {!ownerProfile.presence_expected && !ownerProfile.visits_allowed && (
                      <p className="text-muted-foreground italic">Aucune règle renseignée</p>
                    )}
                  </div>
                ) : <p className="text-sm text-muted-foreground italic">Aucune règle renseignée</p>}
              </SummaryCard>

              <SummaryCard icon={Users} title="Profil gardien souhaité" editLink="/profile">
                {ownerProfile ? (
                  <div className="text-sm space-y-1">
                    {ownerProfile.preferred_sitter_types.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {ownerProfile.preferred_sitter_types.map(t => (
                          <span key={t} className="px-2 py-0.5 rounded-full bg-accent text-xs">{t}</span>
                        ))}
                      </div>
                    )}
                    {ownerProfile.experience_required && <p>Expérience requise</p>}
                  </div>
                ) : <p className="text-sm text-muted-foreground italic">Non renseigné</p>}
              </SummaryCard>

              <SummaryCard icon={MessageSquare} title="Communication" editLink="/profile">
                {ownerProfile ? (
                  <div className="text-sm space-y-1">
                    {ownerProfile.meeting_preference.length > 0 && <p>Rencontre : {ownerProfile.meeting_preference.join(", ")}</p>}
                    {ownerProfile.handover_preference && <p>Passage de relais : {ownerProfile.handover_preference}</p>}
                    {ownerProfile.news_frequency && <p>Fréquence des nouvelles : {ownerProfile.news_frequency}</p>}
                    {ownerProfile.news_format.length > 0 && <p>Format : {ownerProfile.news_format.join(", ")}</p>}
                  </div>
                ) : <p className="text-sm text-muted-foreground italic">Non renseigné</p>}
              </SummaryCard>
            </div>
          </details>
        </div>
      )}
      </div>

      {/* ===================== CTA STICKY BOTTOM =====================
          Rendue en sœur du conteneur animate-fade-in : un ancêtre porteur
          d'un transform (même identité) deviendrait bloc conteneur des
          descendants position:fixed. */}
      <div
        className="fixed inset-x-0 bg-card border-t border-border z-40 bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px))] md:bottom-[var(--cookie-banner-h,0px)] pb-[max(1rem,env(safe-area-inset-bottom))]"
      >
        <div className="max-w-3xl mx-auto px-4 pt-3 space-y-2">
          {/* Blockers on last step only */}
          {currentStep === 2 && blockingPublishBlockers.length > 0 && (
            <div className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2">
              <p className="text-xs font-medium text-destructive mb-1">
                Il manque {blockingPublishBlockers.length} élément{blockingPublishBlockers.length > 1 ? "s" : ""} pour publier :
              </p>
              <ul className="space-y-0.5">
                {blockingPublishBlockers.map((b) => (
                  <li key={b.id} className="text-xs text-destructive flex items-start gap-1.5">
                    <AlertCircle className="h-3 w-3 mt-0.5 shrink-0" />
                    <span>{b.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex gap-2">
            {/* Back / Save draft */}
            {currentStep === 0 ? (
              <Button
                type="button"
                variant="outline"
                className="h-12 px-4 shrink-0 text-base"
                onClick={handleSaveAndExit}
                disabled={savingDraft}
              >
                {savingDraft ? "Sauvegarde…" : <><span className="hidden sm:inline">Enregistrer & quitter</span><span className="sm:hidden">Enregistrer</span></>}
              </Button>
            ) : (
              <>
                <Button
                  type="button"
                  variant="outline"
                  className="h-12 px-4 shrink-0 gap-1.5 text-base"
                  onClick={() => setCurrentStep(s => s - 1)}
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span className="hidden sm:inline">Précédent</span>
                </Button>
                {/* Sauvegarder et partir reste accessible à toutes les étapes. */}
                <Button
                  type="button"
                  variant="ghost"
                  className="h-12 px-3 shrink-0 text-sm"
                  onClick={handleSaveAndExit}
                  disabled={savingDraft}
                >
                  {savingDraft ? "Sauvegarde…" : <><span className="hidden sm:inline">Enregistrer & quitter</span><span className="sm:hidden">Enregistrer</span></>}
                </Button>
              </>
            )}


            {/* Preview (last step, desktop) : toujours accessible, la modale
                gère elle-même le blocage de la publication. */}
            {currentStep === 2 && (
              // Lot PUB3 : sur téléphone, le bouton principal ouvre déjà l'aperçu.
              // Les quatre boutons côte à côte poussaient « Aperçu & publier »
              // hors de l'écran (x = 347 sur 360 px, recette du 08/11/2026).
              <Button
                type="button"
                variant="outline"
                className="h-12 px-4 shrink-0 gap-2 hidden sm:inline-flex text-base"
                onClick={() => setPreviewOpen(true)}
              >
                <Eye className="h-4 w-4" />
                Aperçu
              </Button>
            )}

            {/* Next / Publish */}
            {currentStep < 2 ? (
              <Button
                type="button"
                className="flex-1 h-12 text-base font-semibold gap-1.5"
                onClick={handleNext}
                disabled={currentStep === 0 && sitLocation !== "home"}
              >
                Suivant
                <ChevronRight className="h-4 w-4" />
              </Button>


            ) : (
              <Button
                onClick={() => {
                  // Nudge non bloquant si profil < 80 % : on ouvre une modale
                  // qui laisse le choix "Publier maintenant" ou "Compléter d'abord".
                  if (canPublish && profileCompletion < NUDGE_PROFILE_THRESHOLD) {
                    if (!incompleteNudgeSeenRef.current) {
                      incompleteNudgeSeenRef.current = true;
                      trackEvent("owner_publish_with_incomplete_profile_modal_seen", {
                        metadata: { profile_completion: profileCompletion },
                      });
                    }
                    setIncompleteNudgeOpen(true);
                    return;
                  }
                  setPreviewOpen(true);
                }}
                disabled={publishing}
                className="flex-1 h-12 text-base font-semibold bg-primary text-primary-foreground hover:bg-primary/90"
              >
                {publishing ? "Publication en cours…" : canPublish ? "Aperçu & publier" : "Aperçu"}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Modale nudge non bloquante : profil complété entre 40 % et 80 %.
          Le clic "Publier maintenant" enchaîne sur l'aperçu classique. */}
      <AlertDialog open={incompleteNudgeOpen} onOpenChange={setIncompleteNudgeOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Vous pouvez publier maintenant, votre profil sera complété plus tard
            </AlertDialogTitle>
            <AlertDialogDescription>
              Votre profil est complété à {profileCompletion} %. Vous pouvez remplir les
              informations manquantes après avoir publié. Les gardiens verront votre annonce
              et pourront candidater.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                setIncompleteNudgeOpen(false);
                markExit("profile");
                navigate("/profile");
              }}
            >
              Compléter d'abord mon profil
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                trackEvent("owner_publish_with_incomplete_profile_confirmed", {
                  metadata: { profile_completion: profileCompletion },
                });
                setIncompleteNudgeOpen(false);
                setPreviewOpen(true);
              }}
            >
              Publier maintenant
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <PublishExitDialog
        open={exitChoiceOpen}
        onOpenChange={(open) => {
          setExitChoiceOpen(open);
          // Fermer sans choisir (croix, clic à l'extérieur) annule la sortie :
          // le propriétaire reste sur son formulaire.
          if (!open) pendingExitRef.current = null;
        }}
        publishing={publishing}
        onPublishNow={handleExitPublishNow}
        onKeepDraft={handleExitKeepDraft}
      />

      {completionDialog}
      <Dialog open={almaPromptOpen} onOpenChange={setAlmaPromptOpen}>
        <DialogContent className="sm:max-w-xl max-h-[85dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Décrire votre absence en une phrase</DialogTitle>
            <DialogDescription>Alma prépare le brouillon ici, vous le relisez dans ce formulaire avant de publier.</DialogDescription>
          </DialogHeader>
          {almaPromptOpen && (
            <Suspense fallback={<p className="text-sm text-muted-foreground">Chargement…</p>}>
              <SitDraftFromPrompt />
            </Suspense>
          )}
          <Button type="button" variant="outline" onClick={() => setAlmaPromptOpen(false)}>Remplir moi-même le formulaire</Button>
        </DialogContent>
      </Dialog>
      <AnimalMentionDialog
        open={animalMentionOpen}
        onOpenChange={setAnimalMentionOpen}
        onAddPets={handleAnimalMentionAddPets}
        onPublishAnyway={handleAnimalMentionPublishAnyway}
      />

      <PublishPhotoPromptDialog
        open={photoPromptOpen}
        onOpenChange={setPhotoPromptOpen}
        photoCount={propertyPhotoCount}
        gap={photoPromptGap}
        onAddPhotos={handlePhotoPromptAddPhotos}
        onPublishAnyway={handlePhotoPromptPublishAnyway}
      />


      <AnnouncementPreviewDialog
        blockers={publishBlockers}
        onResolveBlocker={(b) => {
          setPreviewOpen(false);
          goToBlocker(b);
        }}
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        audienceCount={audienceCount}
        onConfirmPublish={async () => { await handlePublish(); }}
        publishing={publishing}
        canPublish={!!canPublish}
        title={title}
        startDate={startDate}
        endDate={endDate}
        flexibleDates={flexibleDates}
        city={(sitCity || ownerCity || "").trim()}
        country={sitCountry}
        specificExpectations={specificExpectations}
        ownerMessage={ownerMessage}
        dailyRoutine={dailyRoutine}
        coverPhotoUrl={coverPhotoUrl}
        ownerPhotos={ownerPhotos}
        pets={pets.map(p => ({ name: p.name, species: p.species, photo_url: p.photo_url }))}
        propertyType={property?.type ?? null}
        environments={sitEnvironments.map(e => envLabels[e] || e)}
        isUrgent={isUrgent}
      />
    </>
  );
};

const SummaryCard = ({ icon: Icon, title, editLink, children }: {
  icon: React.ElementType; title: string; editLink?: string; children: React.ReactNode;
}) => (
  <div className="bg-card rounded-lg border border-border p-5">
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4 text-primary" />
        <h3 className="font-heading text-sm font-semibold">{title}</h3>
      </div>
      {editLink ? <Link to={editLink} className="text-xs text-primary hover:underline">Modifier dans mon profil</Link> : null}
    </div>
    {children}

  </div>
);

export default CreateSit;
