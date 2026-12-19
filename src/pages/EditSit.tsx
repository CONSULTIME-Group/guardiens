import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { cn } from "@/lib/utils";
import { useParams, Link, useNavigate, useSearchParams } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import Head from "@/components/seo/Head";
import ChipSelect from "@/components/profile/ChipSelect";
import {
  ArrowLeft,
  AlertCircle,
  Zap,
  ArrowRight,
  Eye,
  Lock,
  RotateCcw,
} from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import SitPhotoManager from "@/components/sits/owner/SitPhotoManager";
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
import { getSitPublishBlockers, buildSitPublishInput, MAX_TITLE_LENGTH } from "@/lib/sitPublishRules";
import { DEFAULT_MAX_APPLICATIONS } from "@/lib/applicationCap";
import MaxApplicationsField from "@/components/sits/owner/MaxApplicationsField";
import { daysFromToday } from "@/lib/calendarDate";

/** Carte de section pour grouper visuellement les champs d'édition. */
const SectionCard = ({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) => (
  <section className="rounded-2xl border border-border bg-card p-5 md:p-6">
    <div className="mb-4">
      <h2 className="font-heading font-semibold text-base">{title}</h2>
      {description && (
        <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
      )}
    </div>
    <div className="space-y-5">{children}</div>
  </section>
);

const openToOptions = ["Familles", "Solo", "Couples", "Retraités", "Sans préférence"];
const FLEXIBLE_MONTHS = ["Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre"];
const FLEXIBLE_DURATIONS = ["Week-end", "1 semaine", "2 semaines", "1 mois+"];
const MIN_SITS_OPTIONS = [
  { label: "Aucune exigence", value: 0 },
  { label: "1 garde+", value: 1 },
  { label: "3 gardes+", value: 3 },
  { label: "5 gardes+", value: 5 },
];

const MAX_DESC_LENGTH = 2000;

/**
 * Ancienne convention : la flexibilité était concaténée à la description après
 * un `\n\n`, qui est exactement le séparateur des deux sous-champs de
 * description. Cette expression ne sert plus qu'à nettoyer l'existant à la
 * lecture ; la flexibilité est désormais stockée dans `flexibility_notes`.
 */
const FLEX_REGEX = /\n*(?:Flexibilité|Dates flexibles)\s*:\s*(.+?)(?=\n\n|$)/i;

/**
 * Analyse une note de flexibilité. Le format structuré « Mois : … · Durée : … »
 * est reconnu, tout le reste est conservé tel quel comme texte libre : une note
 * saisie à la main par un propriétaire ne doit jamais être perdue.
 */
function parseFlexNote(payload: string): { months: string[]; duration: string; free: string } {
  const monthsMatch = payload.match(/Mois\s*:\s*([^·]+)/i);
  const durationMatch = payload.match(/Durée\s*:\s*([^·]+)/i);
  const free = payload
    .replace(/Mois\s*:\s*[^·]+/i, "")
    .replace(/Durée\s*:\s*[^·]+/i, "")
    .split("·")
    .map((s) => s.trim())
    .filter(Boolean)
    .join(" · ");
  return {
    months: monthsMatch
      ? monthsMatch[1].split(",").map((s) => s.trim()).filter(Boolean)
      : [],
    duration: durationMatch ? durationMatch[1].trim() : "",
    free,
  };
}

/** Extrait la flexibilité héritée du corps de la description, et la retire. */
function parseFlexibility(
  text: string,
): { months: string[]; duration: string; free: string; clean: string } {
  const match = text.match(FLEX_REGEX);
  if (!match) return { months: [], duration: "", free: "", clean: text };
  const parsed = parseFlexNote(match[1] || "");
  return { ...parsed, clean: text.replace(FLEX_REGEX, "").trim() };
}

/** Sérialise la flexibilité pour la colonne dédiée. */
function buildFlexNote(months: string[], duration: string, free: string): string | null {
  const note = [
    months.length > 0 ? `Mois : ${months.join(", ")}` : "",
    duration ? `Durée : ${duration}` : "",
    free.trim(),
  ]
    .filter(Boolean)
    .join(" · ");
  return note || null;
}


const LOCKED_STATUSES = new Set(["archived", "cancelled", "expired", "completed"]);

const EditSit = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  // Lot I2 : seul un retour interne vers une fiche gardien est accepté.
  const retourParam = searchParams.get("retour");
  const proposalReturn = retourParam && /^\/gardiens\/[0-9a-f-]{36}\?proposer=[0-9a-f-]{36}$/i.test(retourParam)
    ? retourParam
    : null;

  const [title, setTitle] = useState("");
  const [titleTouched, setTitleTouched] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [datesTouched, setDatesTouched] = useState(false);
  const [flexibleDates, setFlexibleDates] = useState(false);
  const [flexibleMonths, setFlexibleMonths] = useState<string[]>([]);
  const [flexibleDuration, setFlexibleDuration] = useState("");
  const [flexibleFreeNote, setFlexibleFreeNote] = useState("");

  const [specificExpectations, setSpecificExpectations] = useState("");
  const [descTouched, setDescTouched] = useState(false);
  const [openTo, setOpenTo] = useState<string[]>([]);
  const [isUrgent, setIsUrgent] = useState(false);
  const [minGardienSits, setMinGardienSits] = useState(0);
  /** Lot Y1 : nombre de candidatures souhaitées, réglable et relevable. */
  const [maxApplications, setMaxApplications] = useState<number | null>(DEFAULT_MAX_APPLICATIONS);
  const [liveApplications, setLiveApplications] = useState<number | null>(null);
  const [sitStatus, setSitStatus] = useState("");
  const [coverPhotoUrl, setCoverPhotoUrl] = useState<string | null>(null);
  const [ownerGallery, setOwnerGallery] = useState<{ id: string; photo_url: string; category?: string | null }[]>([]);


  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDatesOpen, setConfirmDatesOpen] = useState(false);

  const initialSnapshot = useRef<string>("");
  const initialStartDateRef = useRef("");
  /** Textes tels que chargés en base, pour ne pas bloquer sur du vocabulaire préexistant. */
  const initialTitleRef = useRef("");
  const initialDescRef = useRef("");


  useEffect(() => {
    if (!id || !user) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setLoadError(null);
      const { data, error } = await supabase
        .from("sits")
        .select("*")
        .eq("id", id)
        .eq("user_id", user.id)
        .maybeSingle();
      if (cancelled) return;
      if (error) {
        setLoadError("Impossible de charger l'annonce. Vérifiez votre connexion et réessayez.");
        setLoading(false);
        return;
      }
      if (!data) {
        navigate("/sits");
        return;
      }
      const rawExp = data.specific_expectations || "";
      // La flexibilité vient de sa colonne dédiée ; on ne retombe sur la
      // description que pour les annonces antérieures à cette séparation.
      // Le texte libre hérité est migré dans la note, jamais jeté.
      const legacy = parseFlexibility(rawExp);
      const storedNote = ((data as any).flexibility_notes as string | null) || "";
      const stored = storedNote ? parseFlexNote(storedNote) : null;
      const months = stored ? stored.months : legacy.months;
      const duration = stored ? stored.duration : legacy.duration;
      const freeNote = stored && stored.free ? stored.free : legacy.free;
      const clean = legacy.clean;
      setTitle(data.title || "");
      initialTitleRef.current = data.title || "";

      setStartDate(data.start_date || "");
      initialStartDateRef.current = data.start_date || "";
      setEndDate(data.end_date || "");
      setFlexibleDates(data.flexible_dates || !!(months.length || duration || freeNote));
      setFlexibleMonths(months);
      setFlexibleDuration(duration);
      setFlexibleFreeNote(freeNote);

      setSpecificExpectations(clean);
      initialDescRef.current = clean;

      setOpenTo((data.open_to as string[]) || []);
      setIsUrgent(data.is_urgent || false);
      setMinGardienSits((data as any).min_gardien_sits || 0);
      const loadedMax = ((data as any).max_applications as number | null) ?? null;
      setMaxApplications(loadedMax);
      supabase
        .rpc("get_sit_application_counts", { p_sit_id: data.id })
        .then(({ data: countRows }) => {
          if (cancelled) return;
          setLiveApplications((countRows as any)?.[0]?.app_count ?? null);
        });
      setSitStatus(data.status || "");
      setCoverPhotoUrl(((data as any).cover_photo_url as string | null) ?? null);
      // Charge la galerie propriétaire (owner_gallery) pour permettre le choix
      // de la photo de couverture depuis la page d'édition, en parallèle du
      // reste des états locaux.
      supabase
        .from("owner_gallery")
        .select("id, photo_url, category")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true })
        .then(({ data: gallery }) => {
          if (cancelled) return;
          setOwnerGallery((gallery || []) as { id: string; photo_url: string; category?: string | null }[]);
        });
      initialSnapshot.current = JSON.stringify({
        title: data.title || "",
        startDate: data.start_date || "",
        endDate: data.end_date || "",
        flexibleDates: data.flexible_dates || !!(months.length || duration || freeNote),
        flexibleMonths: months,
        flexibleDuration: duration,
        flexibleFreeNote: freeNote,

        specificExpectations: clean,
        openTo: (data.open_to as string[]) || [],
        isUrgent: data.is_urgent || false,
        minGardienSits: (data as any).min_gardien_sits || 0,
        maxApplications: loadedMax,
      });
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [id, user, navigate]);

  const dateError = startDate && endDate && startDate >= endDate
    ? "La date de fin doit être après la date de début." : null;

  const trimmedTitle = title.trim();
  const trimmedDesc = specificExpectations.trim();
  /**
   * Texte réellement écrit en base : le bloc de flexibilité est retiré à
   * l'enregistrement, la validation et le compteur doivent donc porter sur ce
   * texte, sinon la contrainte de longueur côté base rejette silencieusement.
   */
  const inlineFlexibility = useMemo(() => parseFlexibility(trimmedDesc), [trimmedDesc]);
  const persistedDesc = inlineFlexibility.clean.trim();

  /**
   * Les règles de contenu viennent de la source unique `sitPublishRules`.
   * Cette page ne porte plus ses propres seuils : on ne retient que les
   * bloquants dont elle détient les champs (titre, dates, description).
   */
  const formBlockers = useMemo(() => {
    const owned = new Set(["title", "dates", "date-past", "date-error", "desc-reason", "desc-expectations"]);
    return getSitPublishBlockers(
      buildSitPublishInput({
        sit: {
          title: trimmedTitle,
          start_date: startDate,
          end_date: endDate,
          flexible_dates: flexibleDates,
        },
        dateError,
        // Champs hors de ce formulaire, neutralisés pour ne pas produire de bruit.
        overrides: {
          specificExpectations: persistedDesc,
          hasProperty: true,
          galleryPhotoCount: 1,
          petCount: 1,
        },
      }),
    ).filter((b) => {
      if (!owned.has(b.id)) return false;
      // Une garde déjà commencée doit rester modifiable : le blocage de date
      // passée ne s'applique que si le propriétaire change lui-même la date de
      // début. Comparaison sur l'identifiant, jamais sur le libellé.
      if (b.id === "date-past" && startDate === initialStartDateRef.current) return false;
      return true;
    });

  }, [trimmedTitle, startDate, endDate, flexibleDates, dateError, persistedDesc]);


  const descBlocker = formBlockers.find((b) => b.id.startsWith("desc-")) || null;

  const titleValid = trimmedTitle.length >= 3 && trimmedTitle.length <= MAX_TITLE_LENGTH;
  const isLocked = LOCKED_STATUSES.has(sitStatus);
  /**
   * Sur un brouillon, la contrainte de contenu ne s'applique pas en base : les
   * règles de publication informent, elles n'interdisent pas d'enregistrer.
   * Sans cela, un brouillon sans description ne peut plus corriger son titre.
   */
  const isDraftSit = sitStatus === "draft";
  const savingBlockers = isDraftSit ? [] : formBlockers;

  const FORBIDDEN_REGEX = /\b(voisin(?:e|s|es)?|voisinage|AURA|Auvergne[\s-]Rh[oô]ne[\s-]Alpes)\b/i;
  const forbiddenInTitle = FORBIDDEN_REGEX.test(title);
  const forbiddenInDesc = FORBIDDEN_REGEX.test(specificExpectations);
  /**
   * Vocabulaire préexistant : ce texte a pu être injecté par le produit lui
   * même (règles de maison recopiées) et le formulaire de création n'applique
   * pas ce filtre. Le signaler oui, interdire tout enregistrement non.
   * Le filtre reste bloquant sur un mot que le propriétaire vient de saisir.
   */
  const titleForbiddenPreexisting = FORBIDDEN_REGEX.test(initialTitleRef.current);
  const descForbiddenPreexisting = FORBIDDEN_REGEX.test(initialDescRef.current);
  const forbiddenTitleBlocking = forbiddenInTitle && !titleForbiddenPreexisting;
  const forbiddenDescBlocking = forbiddenInDesc && !descForbiddenPreexisting;
  const hasForbidden = forbiddenTitleBlocking || forbiddenDescBlocking;

  const canSave =
    !isLocked && titleValid && savingBlockers.length === 0 && !hasForbidden;


  const isConfirmed = sitStatus === "confirmed" || sitStatus === "in_progress";

  const showUrgent =
    !isConfirmed &&
    (flexibleDates ||
      (startDate && (daysFromToday(startDate) ?? 99) <= 2));

  useEffect(() => {
    if (!showUrgent && isUrgent) setIsUrgent(false);
  }, [showUrgent, isUrgent]);

  const currentSnapshot = useMemo(
    () =>
      JSON.stringify({
        title, startDate, endDate, flexibleDates, flexibleMonths,
        flexibleDuration, flexibleFreeNote, specificExpectations, openTo, isUrgent, minGardienSits,
        maxApplications,
      }),
    [title, startDate, endDate, flexibleDates, flexibleMonths, flexibleDuration,
      flexibleFreeNote, specificExpectations, openTo, isUrgent, minGardienSits, maxApplications],
  );

  const isDirty = !loading && currentSnapshot !== initialSnapshot.current;

  useEffect(() => {
    if (!isDirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  const persist = useCallback(async () => {
    if (!user || !id || !canSave) return;
    setSaving(true);

    // La flexibilité n'est jamais concaténée à la description : le `\n\n`
    // servirait alors de séparateur des deux sous-champs de description.
    const expectations = persistedDesc;
    const hasInlineFlexibility = Boolean(
      inlineFlexibility.months.length || inlineFlexibility.duration || inlineFlexibility.free,
    );
    const savedFlexibleDates = flexibleDates || hasInlineFlexibility;
    const flexNote = savedFlexibleDates
      ? buildFlexNote(
          inlineFlexibility.months.length ? inlineFlexibility.months : flexibleMonths,
          inlineFlexibility.duration || flexibleDuration,
          inlineFlexibility.free || flexibleFreeNote,
        )
      : null;


    const { error } = await supabase
      .from("sits")
      .update({
        title: trimmedTitle,
        // Colonnes de type date : une chaîne vide déclenche une erreur Postgres.
        start_date: startDate || null,
        end_date: endDate || null,
        flexible_dates: savedFlexibleDates,
        flexibility_notes: flexNote,
        specific_expectations: expectations,
        open_to: openTo,
        is_urgent: isUrgent,
        min_gardien_sits: minGardienSits,
        // Lot Y1 : seule la valeur change, l'ouverture reste au propriétaire.
        max_applications: maxApplications,
      } as any)
      .eq("id", id)
      .eq("user_id", user.id);
    setSaving(false);
    if (error) {
      toast({ variant: "destructive", title: "Erreur", description: "Impossible de sauvegarder." });
      return;
    }
    initialSnapshot.current = currentSnapshot;
    toast({ title: "Annonce mise à jour" });
    // Lot I2 : retour vers la fiche du gardien à qui la garde va être proposée.
    navigate(proposalReturn ?? `/sits/${id}`);
  }, [
    user, id, canSave, persistedDesc, trimmedTitle, startDate, endDate,
    flexibleDates, flexibleMonths, flexibleDuration, flexibleFreeNote, inlineFlexibility, openTo, isUrgent,
    minGardienSits, maxApplications, currentSnapshot, navigate, toast, proposalReturn,
  ]);


  const handleSave = () => {
    if (!canSave) return;
    if (isConfirmed && !flexibleDates && (startDate || endDate)) {
      setConfirmDatesOpen(true);
      return;
    }
    persist();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (canSave && !saving) handleSave();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canSave, saving, isConfirmed, flexibleDates, startDate, endDate]);

  if (loading) {
    return <div className="p-6 md:p-10 text-muted-foreground">Chargement…</div>;
  }
  if (loadError) {
    return (
      <div className="p-6 md:p-10 max-w-3xl mx-auto">
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-center">
          <AlertCircle className="h-6 w-6 text-destructive mx-auto mb-2" />
          <p className="text-sm text-destructive font-medium mb-3">{loadError}</p>
          <Button variant="outline" onClick={() => window.location.reload()}>
            Réessayer
          </Button>
        </div>
      </div>
    );
  }

  /* Bloquants affichables inline, issus de la source unique de règles */
  const saveBlockerMsg = isLocked
    ? "Annonce verrouillée"
    : !isDirty
      ? "Aucune modification à enregistrer"
      : !titleValid
        ? trimmedTitle.length > MAX_TITLE_LENGTH
          ? `Titre trop long de ${trimmedTitle.length - MAX_TITLE_LENGTH} caractères (${MAX_TITLE_LENGTH} maximum)`
          : "Titre trop court (3 caractères minimum)"
        : savingBlockers.length > 0
          ? savingBlockers[0].label
          : hasForbidden
            ? "Vocabulaire non autorisé dans le titre ou la description"
            : null;

  return (
    <>
    <div className="px-4 md:px-10 py-6 max-w-3xl mx-auto pb-36">
      <Head>
        <meta name="robots" content="noindex, nofollow" />
        <title>Modifier mon annonce</title>
      </Head>

      <div className="flex items-center justify-between gap-3 mb-6">
        <button
          type="button"
          onClick={() => {
            if (isDirty && !confirm("Vous avez des modifications non sauvegardées. Quitter sans enregistrer ?")) return;
            navigate(`/sits/${id}`);
          }}
          className="hidden md:inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Retour à l'annonce
        </button>
        <Button
          variant="ghost"
          size="sm"
          className="gap-1.5 text-xs"
          onClick={() => {
            if (isDirty && !confirm("Vous avez des modifications non sauvegardées. Quitter sans enregistrer ?")) return;
            navigate(`/sits/${id}`);
          }}
        >
          <Eye className="h-3.5 w-3.5" /> Aperçu public
        </Button>
      </div>

      <h1 className="font-heading text-2xl md:text-3xl font-bold mb-2">Modifier l'annonce</h1>
      <p className="text-muted-foreground mb-6 text-sm">
        Modifiez les informations spécifiques à cette garde. Le logement et les animaux se gèrent
        depuis votre profil.
      </p>

      {isLocked && (
        <div className="mb-6 rounded-xl border border-border bg-muted/40 p-4 flex items-start gap-3">
          <Lock className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
          <div className="text-sm">
            <p className="font-medium">Annonce verrouillée</p>
            <p className="text-muted-foreground text-xs mt-0.5">
              Cette annonce est {sitStatus === "archived" ? "archivée" : sitStatus === "cancelled" ? "annulée" : sitStatus === "expired" ? "expirée" : "terminée"} et ne peut plus être modifiée.
            </p>
            {/* Sortie utile : reprendre le contenu dans une nouvelle annonce,
                même geste que "Republier" sur la fiche. */}
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="default" size="sm" asChild className="h-11 gap-2">
                <Link to={`/sits/create?from=${id}&mode=copy`}>
                  <RotateCcw className="h-3.5 w-3.5" />
                  Republier cette annonce
                </Link>
              </Button>
              <Button variant="outline" size="sm" asChild className="h-11">
                <Link to={`/sits/${id}`}>Voir la fiche</Link>
              </Button>
            </div>
          </div>
        </div>
      )}

      {isConfirmed && !isLocked && (
        <div className="mb-6 rounded-xl border border-warning-border bg-warning-soft p-4 flex items-start gap-3">
          <AlertCircle className="h-4 w-4 text-warning mt-0.5 shrink-0" />
          <div className="text-sm">
            <p className="font-medium text-warning-foreground">
              Garde {sitStatus === "in_progress" ? "en cours" : "confirmée"}
            </p>
            <p className="text-warning-foreground/80 text-xs mt-0.5">
              Si vous changez les dates, le gardien reçoit une notification avec les nouvelles
              dates, rappelées aussi dans votre conversation. Pour les autres changements, un mot
              dans la messagerie l'aide à suivre.
            </p>
          </div>
        </div>
      )}

      <fieldset disabled={isLocked} className="contents">
        <div className="space-y-5">
          {/* SECTION 1 : L'essentiel */}
          <SectionCard
            title="L'essentiel"
            description="Le titre et les dates de votre garde."
          >
            <div>
              <Label htmlFor="sit-title" className="text-sm font-medium">
                Titre de l'annonce
              </Label>
              <Input
                id="sit-title"
                value={title}
                /* Jamais de troncature à la saisie : un titre trop long reste
                   visible en entier, le dépassement est signalé et le
                   propriétaire coupe lui-même où il le souhaite. */
                onChange={(e) => setTitle(e.target.value)}
                onBlur={() => setTitleTouched(true)}
                disabled={isLocked}
                className="mt-1.5 h-12 text-base"
              />
              {(titleTouched || trimmedTitle.length > MAX_TITLE_LENGTH) && !titleValid && trimmedTitle.length > 0 && (
                <p className="text-xs text-destructive mt-1.5 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  {trimmedTitle.length > MAX_TITLE_LENGTH
                    ? `Le titre dépasse de ${trimmedTitle.length - MAX_TITLE_LENGTH} caractères la limite de ${MAX_TITLE_LENGTH}.`
                    : "Le titre doit contenir au moins 3 caractères."}
                </p>
              )}
              {forbiddenInTitle && (
                <p
                  className={cn(
                    "text-xs mt-1.5 flex items-center gap-1",
                    forbiddenTitleBlocking ? "text-destructive" : "text-muted-foreground",
                  )}
                >
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  {forbiddenTitleBlocking
                    ? "Mot non autorisé. Préférez « gardien » ou « personne de confiance »."
                    : "Ce texte contient un mot que nous préférons éviter. Remplacez-le par « gardien » ou « personne de confiance » quand vous le pourrez, l'enregistrement reste possible."}
                </p>
              )}

              <p className="text-xs text-muted-foreground mt-1 text-right">
                {trimmedTitle.length}/{MAX_TITLE_LENGTH}
              </p>
            </div>

            <div>
              <Label className="text-sm font-medium mb-2 block">
                Dates de la garde
              </Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="sit-start" className="text-xs text-muted-foreground">
                    Date de début
                  </Label>
                  <Input
                    id="sit-start"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    onBlur={() => setDatesTouched(true)}
                    min={new Date().toISOString().slice(0, 10)}
                    disabled={isLocked}
                    className="mt-1.5 h-12 text-base"
                  />
                </div>
                <div>
                  <Label htmlFor="sit-end" className="text-xs text-muted-foreground">
                    Date de fin
                  </Label>
                  <Input
                    id="sit-end"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    onBlur={() => setDatesTouched(true)}
                    min={startDate || undefined}
                    disabled={isLocked}
                    className="mt-1.5 h-12 text-base"
                  />
                </div>
              </div>
              {datesTouched && dateError && (
                <p className="text-sm text-destructive flex items-center gap-1.5 mt-2">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" /> {dateError}
                </p>
              )}
              {datesTouched && !dateError && !(startDate && endDate) && (
                <p className="text-sm text-destructive flex items-center gap-1.5 mt-2">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" /> Une date de début et une date de
                  fin sont nécessaires.
                </p>
              )}

              {/*
                La flexibilité enrichit l'annonce, elle ne remplace jamais les
                dates : les gardiens et les alertes ont besoin d'une période.
              */}
              <div className="mt-4 flex items-start gap-3 rounded-xl border border-border p-4">
                <Checkbox
                  id="sit-flexible"
                  disabled={isLocked}
                  checked={flexibleDates}
                  onCheckedChange={(v) => {
                    const next = v === true;
                    const hasNotes = flexibleMonths.length > 0 || !!flexibleDuration || !!flexibleFreeNote.trim();
                    if (!next && hasNotes && !window.confirm("Désactiver les dates flexibles supprimera vos précisions. Continuer ?")) return;
                    setFlexibleDates(next);
                  }}
                  className="mt-0.5"
                />
                <div className="min-w-0">
                  <Label htmlFor="sit-flexible" className="text-sm font-medium cursor-pointer">
                    Mes dates sont flexibles
                  </Label>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Précisez les mois et la durée qui vous conviennent. Les dates ci-dessus restent
                    nécessaires, elles servent de repère aux gardiens.
                  </p>
                </div>
              </div>

              {flexibleDates && (
                <div className="space-y-4 mt-4">
                  <div>
                    <p className="text-xs text-muted-foreground mb-2">Quel mois ?</p>
                    <div className="grid grid-cols-3 gap-2">
                      {FLEXIBLE_MONTHS.map((m) => (
                        <button
                          key={m}
                          type="button"
                          disabled={isLocked}
                          onClick={() =>
                            setFlexibleMonths((prev) =>
                              prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m],
                            )
                          }
                          className={
                            flexibleMonths.includes(m)
                              ? "bg-primary text-primary-foreground rounded-full px-3 py-2 text-sm font-medium"
                              : "border border-border rounded-full px-3 py-2 text-sm text-muted-foreground hover:border-primary transition-colors"
                          }
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-2">Combien de temps ?</p>
                    <div className="flex flex-wrap gap-2">
                      {FLEXIBLE_DURATIONS.map((d) => (
                        <button
                          key={d}
                          type="button"
                          disabled={isLocked}
                          onClick={() =>
                            setFlexibleDuration((prev) => (prev === d ? "" : d))
                          }
                          className={
                            flexibleDuration === d
                              ? "bg-primary text-primary-foreground rounded-full px-3 py-2 text-sm font-medium"
                              : "border border-border rounded-full px-3 py-2 text-sm text-muted-foreground hover:border-primary transition-colors"
                          }
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="sit-flexible-note" className="text-xs text-muted-foreground">
                      Précisez vos dates approximatives
                    </Label>
                    <Textarea
                      id="sit-flexible-note"
                      placeholder="Ex : arrivée entre le 3 et le 5, départ possible après le 16."
                      value={flexibleFreeNote}
                      onChange={(e) => setFlexibleFreeNote(e.target.value.slice(0, 300))}
                      disabled={isLocked}
                      rows={2}
                      maxLength={300}
                      className="mt-1.5 text-base resize-none"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Ce texte s'affiche à côté des dates, dans l'annonce.
                    </p>
                  </div>
                </div>

              )}
            </div>
          </SectionCard>

          {/* SECTION 2 : Description */}
          <SectionCard
            title="Description de la garde"
            description="Ce qui rend cette garde unique."
          >
            <div>
              <Textarea
                placeholder="Décrivez ce qui est particulier à cette garde…"
                value={specificExpectations}
                onChange={(e) =>
                  setSpecificExpectations(e.target.value.slice(0, MAX_DESC_LENGTH))
                }
                onBlur={() => setDescTouched(true)}
                disabled={isLocked}
                rows={5}
                maxLength={MAX_DESC_LENGTH}
                className="text-base resize-none"
              />
              <p
                className={cn(
                  "text-xs mt-1.5",
                  descTouched && descBlocker ? "text-destructive" : "text-muted-foreground",
                )}
              >
                {descBlocker
                  ? descBlocker.label
                  : `${persistedDesc.length} caractères, minimum atteint.`}

              </p>
              {forbiddenInDesc && (
                <p
                  className={cn(
                    "text-xs mt-1 flex items-center gap-1",
                    forbiddenDescBlocking ? "text-destructive" : "text-muted-foreground",
                  )}
                >
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  {forbiddenDescBlocking
                    ? "Mot non autorisé. Préférez « gardien » ou « personne de confiance »."
                    : "Ce texte contient un mot que nous préférons éviter. Remplacez-le par « gardien » ou « personne de confiance » quand vous le pourrez, l'enregistrement reste possible."}
                </p>
              )}

            </div>
          </SectionCard>

          {/* SECTION 3 : Profil de gardien souhaité */}
          <SectionCard
            title="Gardien recherché"
            description="Préférences indicatives, tous les profils peuvent postuler."
          >
            <div>
              <Label className="text-sm font-medium mb-2 block">Idéale pour</Label>
              <ChipSelect
                options={openToOptions}
                selected={openTo}
                disabled={isLocked}
                onChange={(next) => {
                  const SP = "Sans préférence";
                  const justAddedSP = next.includes(SP) && !openTo.includes(SP);
                  if (justAddedSP) return setOpenTo([SP]);
                  if (next.length > 1 && next.includes(SP)) return setOpenTo(next.filter((o) => o !== SP));
                  setOpenTo(next);
                }}
              />
            </div>

            <div>
              <Label className="text-sm font-medium mb-2 block">Expérience souhaitée</Label>
              <div className="flex flex-wrap gap-2">
                {MIN_SITS_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={isLocked}
                    onClick={() => setMinGardienSits(opt.value)}
                    className={
                      minGardienSits === opt.value
                        ? "bg-primary text-primary-foreground rounded-full px-4 py-2 text-sm font-medium"
                        : "border border-border rounded-full px-4 py-2 text-sm text-muted-foreground hover:border-primary transition-colors"
                    }
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <MaxApplicationsField
              value={maxApplications}
              onChange={setMaxApplications}
              disabled={isLocked}
              liveApplications={liveApplications}
            />

            {showUrgent && (
              <div className="flex items-start gap-3 rounded-xl border border-warning-border bg-warning-soft p-4">
                <Checkbox
                  id="sit-urgent"
                  disabled={isLocked}
                  checked={isUrgent}
                  onCheckedChange={(v) => setIsUrgent(v === true)}
                  className="mt-0.5"
                />
                <div>
                  <Label
                    htmlFor="sit-urgent"
                    className="text-sm font-medium flex items-center gap-1.5 cursor-pointer text-warning-foreground"
                  >
                    <Zap className="h-4 w-4" /> Urgent
                  </Label>
                  <p className="text-xs text-warning-foreground/80 mt-0.5">
                    Les gardiens disponibles rapidement seront alertés en priorité.
                  </p>
                </div>
              </div>
            )}
          </SectionCard>

          {/* SECTION 4 : Photos */}
          <SectionCard
            title="Photos et couverture"
            description="Choisissez la photo de couverture qui apparaîtra sur la carte publique de cette annonce."
          >
            {id && user ? (
              <SitPhotoManager
                sitId={id}
                ownerId={user.id}
                initialCoverPhotoUrl={coverPhotoUrl}
                initialGallery={ownerGallery}
                disabled={isLocked}
                onCoverChange={(url) => setCoverPhotoUrl(url)}
              />
            ) : null}
            <Link to="/owner-profile">
              <Button variant="outline" size="sm" className="gap-1.5">
                Gérer ma galerie sur le profil <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </SectionCard>
        </div>
      </fieldset>

      {/* Lot SUPPR2 (15/11/2026) : dépublier et supprimer vivent sur la fiche,
          dans « Gérer cette garde » ; le formulaire y mène directement. */}
      <div className="mt-6 rounded-xl border border-border bg-muted/30 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3" data-testid="edit-sit-remove-link">
        <p className="text-sm text-muted-foreground">Retirer cette annonce : dépublier ou supprimer se fait depuis sa fiche.</p>
        <Link to={`/sits/${id}#gerer-cette-garde`} className="inline-flex min-h-11 items-center justify-center rounded-full border border-border bg-background px-4 text-sm font-medium hover:border-primary">
          Dépublier ou supprimer l'annonce
        </Link>
      </div>

      {/* Confirmation : modification de dates sur garde confirmée */}
      <AlertDialog open={confirmDatesOpen} onOpenChange={setConfirmDatesOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Modifier les dates d'une garde confirmée ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette garde est confirmée. À l'enregistrement, le gardien reçoit une notification
              avec les nouvelles dates, rappelées aussi dans votre conversation.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setConfirmDatesOpen(false);
                persist();
              }}
            >
              Continuer et enregistrer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
      {/* CTA barre sticky au-dessus de la BottomNav */}
      <div className="fixed bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px))] inset-x-0 bg-card/95 backdrop-blur border-t border-border p-3 z-40 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="max-w-3xl mx-auto space-y-2">
          {saveBlockerMsg && isDirty && (
            <p className="text-xs text-destructive text-center">{saveBlockerMsg}</p>
          )}
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="h-12 flex-1 text-sm"
              onClick={() => {
                if (isDirty && !confirm("Vous avez des modifications non sauvegardées. Quitter sans enregistrer ?")) return;
                navigate(`/sits/${id}`);
              }}
            >
              Annuler
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving || !canSave || !isDirty}
              className="h-12 flex-1 text-sm font-semibold"
            >
              {saving ? "Enregistrement…" : "Enregistrer"}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
};

export default EditSit;
