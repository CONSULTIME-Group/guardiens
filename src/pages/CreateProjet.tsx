import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "@/lib/router-compat";
import { readFormPrefill } from "@/lib/formPrefill";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import PageMeta from "@/components/PageMeta";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import PostalCodeCityFields from "@/components/profile/PostalCodeCityFields";
import MissionPhotoUpload from "@/components/missions/MissionPhotoUpload";
import { geocodeCity } from "@/lib/geocode";
import { detectContactDetails, contactDetailsMessage } from "@/lib/contactDetails";
import { hasMoneyMention, sitLikeSignals } from "@/lib/missionContentGuards";
import { sanitizeUserTitle } from "@/lib/sanitizeTitle";
import { stripEmojis } from "@/lib/stripEmojis";
import {
  PROJET_NATURE_VALUES,
  PROJET_OFFRE_LABELS,
  savoirFaireLabel,
} from "@/lib/projets";
import { trackEvent } from "@/lib/analytics";
import { logger } from "@/lib/logger";
import PublishShell, { AlmaSays, PB_LINK, PbCounter, PbField, pbChip } from "@/components/publier/PublishShell";
import WorksitePoster from "@/components/publier/WorksitePoster";
import { BEDS, composeWorksite, dayPlan, isShortWorksite, needsBed, WORKSITE_ALL_SKILLS, WORKSITE_DURATIONS, WORKSITE_KINDS } from "@/lib/worksiteStory";
import { useMyProfile } from "@/lib/myProfile";
import { projetNearbyCopy, useNearbyMembersCount } from "@/lib/nearbyMembers";
import { useIsMobile } from "@/hooks/use-mobile";
import { useHideBottomNav } from "@/components/layout/ChromeVisibility";
import { PROJET_ENGAGEMENT_CHECK, PROJET_ENGAGEMENT_KEYS, PROJET_ENGAGEMENT_LINES, PROJET_INSURANCE_NOTE, placeFromProfile, projetFirstMissing } from "@/lib/depEntraide";

/**
 * Longueurs minimales. Lot SORT-CH1 (14/12/2026) : description de 150 à 60
 * caractères et photo facultative (5 formulaires ouverts sur 5 abandonnés à
 * l'étape 1, base du 14/12) ; la fiche reste hors de Google sous 200 caractères
 * (isIndexableProjetMission) et la liste montre une aquarelle sans photo.
 */
const MIN_TITLE_LEN = 10;
// Lot PUBL3 : « Le matin, le soir » dit le chantier en deux lignes, 40 caractères libellés compris.
const MIN_DESC_LEN = 40;
const MAX_PHOTOS = 6;

const MONTH_NAMES = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];

// Lot DEP-E2 (16/12/2026, « Ok go » de Jérémie) : les cinq déclarations à cocher une par une
// deviennent quatre engagements d'un seul geste (PROJET_ENGAGEMENT_KEYS de src/lib/depEntraide.ts) ;
// l'assurance devient une information (PROJET_INSURANCE_NOTE).

/** Lot PUBL3 : quatre écrans, comme les autres dépôts. */
const STEP_LABELS = ["L'idée", "Quand, combien", "L'accueil", "Relire"];
const STEP_TITLES = ["On retrousse ses manches pour quoi ?", "Quand, et à combien ?", "Et eux, ils repartent avec quoi ?", "Votre affiche"];
const LAST_STEP = 4;
const FIELD = "h-[52px] bg-card text-[17px] md:text-[17px]";
const longDay = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

/** Clés de champ suivies pour l'abandon, dans l'ordre du formulaire. */
type ProjetField =
  | "title" | "description" | "photos" | "nature"
  | "city" | "months" | "fixed_date" | "duration" | "places"
  | "savoir_faire_attendus" | "savoir_faire_transmis" | "hebergement" | "repas" | "offre"
  | "free_text" | "declarations";

/**
 * Les douze mois à venir, en clair, pour cocher une période d'accueil sans
 * bloquer sur une date ferme.
 */
function nextTwelveMonths(): Array<{ value: string; label: string }> {
  const now = new Date();
  const out: Array<{ value: string; label: string }> = [];
  // Un mois qui finit dans la semaine ne se propose plus.
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const from = lastDay - now.getDate() < 7 ? 1 : 0;
  for (let i = from; i < from + 12; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    out.push({ value, label: `${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}` });
  }
  return out;
}

const isoDay = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/**
 * Dates déduites des mois cochés. `validate_small_mission` refuse une date de
 * début passée : on retient donc le plus tardif entre le premier jour du mois
 * le plus tôt et aujourd'hui.
 */
export function projetDatesFromMonths(
  months: string[],
  today: Date = new Date(),
): { dateNeeded: string | null; endDate: string | null } {
  if (months.length === 0) return { dateNeeded: null, endDate: null };
  const sorted = [...months].sort();
  const [y1, m1] = sorted[0].split("-").map(Number);
  const [y2, m2] = sorted[sorted.length - 1].split("-").map(Number);
  const first = new Date(y1, m1 - 1, 1);
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const start = first.getTime() < todayStart.getTime() ? todayStart : first;
  const end = new Date(y2, m2, 0);
  return { dateNeeded: isoDay(start), endDate: isoDay(end) };
}

const CreateProjet = () => {
  const { user } = useAuth();
  // Lot DEP-E2b (recette du 17/12 à 390 px) : la barre du bas couvrait le formulaire et le bouton.
  useHideBottomNav(useIsMobile());
  const navigate = useNavigate();
  const { toast } = useToast();
  const { data: myProfile } = useMyProfile(user?.id);
  const nearby = useNearbyMembersCount(myProfile?.latitude, myProfile?.longitude);
  const nearbyCopy = nearby !== null ? projetNearbyCopy(nearby) : null;

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  // Étape 1
  // Lot J2-A : titre, description et nature préremplis par Alma. Les
  // déclarations de la charte restent à cocher par le porteur.
  const [searchParams] = useSearchParams();
  const prefill = useMemo(() => readFormPrefill(searchParams, { titleMax: 120, descriptionMax: 2000, categories: PROJET_NATURE_VALUES }), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [title, setTitle] = useState(() => prefill.title);
  const [before, setBefore] = useState("");
  const [after, setAfter] = useState("");
  const [words, setWords] = useState(() => prefill.description);
  const [moreDurations, setMoreDurations] = useState(false);
  const [photos, setPhotos] = useState<string[]>([]);
  const [nature, setNature] = useState(() => prefill.category ?? "");

  // Étape 2
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [months, setMonths] = useState<string[]>([]);
  const [fixedDate, setFixedDate] = useState("");
  const [hasDate, setHasDate] = useState(false);
  const [allMonths, setAllMonths] = useState(false);
  const [placeEditing, setPlaceEditing] = useState(false);
  const [duration, setDuration] = useState("");
  const [places, setPlaces] = useState(6);

  // Étape 3
  const [attendus, setAttendus] = useState<string[]>([]);
  const [transmis, setTransmis] = useState<string[]>([]);
  const [hebergement, setHebergement] = useState("");
  const [repas, setRepas] = useState(false);
  const [plan, setPlan] = useState(false);
  const [basics, setBasics] = useState(false);
  const [allSkills, setAllSkills] = useState(false);
  const [offre, setOffre] = useState<string[]>([]);
  const [apprentissage, setApprentissage] = useState("");
  const [declarations, setDeclarations] = useState<Record<string, string>>({});

  const monthOptions = useMemo(() => nextTwelveMonths(), []);
  const kindOf = nature ? WORKSITE_KINDS[nature] : undefined;
  // Une date arrêtée remplace les mois ; sans nuit sur place, aucun couchage à préciser.
  const hostMonths = hasDate ? (fixedDate ? [fixedDate.slice(0, 7)] : []) : months;
  const bed = needsBed(duration) ? hebergement : "aucun";
  const description = composeWorksite({ before, after, words, day: hasDate && fixedDate ? longDay(fixedDate) : "", plan, meal: repas });
  // Lot DEP-E2 : quatre engagements cochés d'un seul geste ; l'assurance devient une information.
  const allDeclared = PROJET_ENGAGEMENT_KEYS.every((key) => Boolean(declarations[key]));
  const setEngaged = (checked: boolean) => {
    touchField("declarations");
    const at = new Date().toISOString();
    setDeclarations(checked ? Object.fromEntries(PROJET_ENGAGEMENT_KEYS.map((key) => [key, at])) : {});
  };

  // Lot DEP-E2 : la commune du profil est reprise à l'étape 2.
  useEffect(() => {
    const place = placeFromProfile(myProfile as Parameters<typeof placeFromProfile>[0]);
    if (!place) return;
    setCity((c) => c || place.city);
    setPostalCode((p) => p || place.postalCode);
  }, [myProfile]);

  // Lot DEP-E2 : le bouton reste actif et mène au premier manque.
  const [missingLine, setMissingLine] = useState<string | null>(null);
  const draftState = { title, description, nature, city, postalCode, months: hostMonths, duration, places: String(places), transmis, hebergement: bed, engaged: allDeclared };
  const goToMissing = (forStep: number): boolean => {
    const miss = projetFirstMissing(forStep, draftState, { title: MIN_TITLE_LEN, description: MIN_DESC_LEN });
    if (!miss) { setMissingLine(null); return false; }
    setMissingLine(`Il manque : ${miss.label}`);
    try { trackEvent("projet_submit_blocked", { metadata: { step: forStep, target: miss.id } }); } catch { /* ignore */ }
    window.setTimeout(() => {
      const el = document.getElementById(miss.id);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) el.focus();
    }, 50);
    return true;
  };

  // ─── Instrumentation, mêmes règles que le composeur d'entraide ───
  // Miroirs par ref : l'abandon lit l'état réel au moment du départ, jamais
  // les valeurs capturées au montage.
  const submittedRef = useRef(false);
  const abandonSentRef = useRef(false);
  const stepRef = useRef(step);
  stepRef.current = step;
  const titleLenRef = useRef(title.trim().length);
  titleLenRef.current = title.trim().length;
  const lastFieldRef = useRef<ProjetField | null>(null);
  const touchField = (field: ProjetField) => { lastFieldRef.current = field; };

  const userIdRef = useRef<string | null>(user?.id ?? null);
  userIdRef.current = user?.id ?? null;

  useEffect(() => {
    try { trackEvent("projet_composer_opened"); } catch { /* ignore */ }
    const emitAbandon = (viaBeacon: boolean) => {
      if (submittedRef.current || abandonSentRef.current) return;
      abandonSentRef.current = true;
      const titleLen = titleLenRef.current;
      try {
        trackEvent("projet_composer_abandoned", {
          // Sur pagehide, la page meurt avant la lecture de session et
          // l'insertion : seul un envoi par balise passe, d'où l'identifiant
          // transmis en métadonnée.
          transport: viaBeacon ? "beacon" : undefined,
          metadata: {
            last_step: stepRef.current,
            last_field: lastFieldRef.current,
            has_title: titleLen > 0,
            title_len: titleLen,
            prefilled: Boolean(prefill.title),
            ...(viaBeacon ? { user_id_hint: userIdRef.current } : {}),
          },
        });
      } catch { /* ignore */ }
    };
    // Fermeture d'onglet ou passage en arrière-plan sur mobile : le démontage
    // n'a pas lieu, pagehide prend le relais. Le garde évite le doublon.
    const onPageHide = () => emitAbandon(true);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      window.removeEventListener("pagehide", onPageHide);
      emitAbandon(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTitleBlur = () => {
    const len = title.trim().length;
    if (len > 0 && len < MIN_TITLE_LEN) {
      try { trackEvent("projet_composer_field_abandoned", { metadata: { field: "title", length: len } }); } catch { /* ignore */ }
    }
  };
  const next = () => {
    if (goToMissing(step)) return;
    setMissingLine(null);
    // Mêmes noms d'événements qu'avant PUBL3, une étape de plus.
    try { trackEvent(step === 1 ? "projet_composer_step1_completed" : step === 2 ? "projet_composer_step2_completed" : "projet_composer_step3_completed"); } catch { /* ignore */ }
    setStep(step + 1);
  };

  const toggleMonth = (value: string) => {
    touchField("months");
    setMonths((prev) => (prev.includes(value) ? prev.filter((m) => m !== value) : [...prev, value]));
  };

  /** Cocher un savoir-faire attendu décoche « Rien », décocher revient à « Rien ». */
  const toggleAttendu = (key: string) => {
    touchField("savoir_faire_attendus");
    setAttendus((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  };
  const toggleTransmis = (key: string) => {
    touchField("savoir_faire_transmis");
    setTransmis((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  };
  const toggleOffre = (key: string) => {
    touchField("offre");
    setOffre((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  };

  const handleSubmit = async () => {
    if (!user || submitting) return;
    const miss = projetFirstMissing(LAST_STEP, draftState, { title: MIN_TITLE_LEN, description: MIN_DESC_LEN });
    if (miss) {
      // Un manque se corrige là où il se demande.
      if (miss.step !== step) setStep(miss.step);
      goToMissing(LAST_STEP);
      return;
    }

    // Le garde-fou monétaire reste actif sur un projet : les échanges se font
    // en temps et en savoir-faire.
    if (hasMoneyMention(title, description, apprentissage)) {
      toast({
        title: "Ici, les échanges se font en temps",
        description:
          "Votre texte mentionne de l'argent. Un projet participatif se mène en donnant de son temps et en transmettant un savoir-faire.",
        variant: "destructive",
      });
      setStep(1);
      return;
    }

    const contactKinds = detectContactDetails(`${title}\n${description}\n${apprentissage}`);
    if (contactKinds.length > 0) {
      // Signal non bloquant, en tâche de fond : l'essentiel reste le refus.
      void supabase
        .rpc("report_contact_details_attempt" as any, {
          _context: "projet_create",
          _kinds: contactKinds,
          _excerpt: `${title}\n${description}\n${apprentissage}`.slice(0, 500),
        })
        .then(undefined, () => { /* ignore */ });
      toast({ title: "Coordonnées détectées", description: contactDetailsMessage(contactKinds), variant: "destructive" });
      setStep(1);
      return;
    }

    // Règle « garde d'animaux déguisée » neutralisée ici : un abri pour les
    // poules est un chantier, la bascule vers une annonce de garde n'a pas
    // lieu d'être. L'entraide garde la règle active.
    void sitLikeSignals(title, description, { disabled: true });

    setSubmitting(true);
    let coords: { lat: number; lng: number } | null = null;
    try { coords = await geocodeCity(city.trim()); } catch { coords = null; }

    const derived = projetDatesFromMonths(hostMonths);
    const dateNeeded = (hasDate && fixedDate) || derived.dateNeeded;

    const { data: inserted, error } = await supabase
      .from("small_missions")
      .insert({
        user_id: user.id,
        title: stripEmojis(sanitizeUserTitle(title) || title.trim()),
        description: stripEmojis(description),
        category: "projet" as any,
        // L'enum mission_type n'a que deux valeurs, un projet passe par la catégorie.
        mission_type: "besoin" as any,
        nature_projet: nature,
        city: city.trim(),
        postal_code: postalCode.trim(),
        date_needed: dateNeeded,
        end_date: derived.endDate,
        mois_accueil: [...hostMonths].sort(),
        duration_estimate: duration,
        max_participants: places,
        accepting_applications: true,
        hebergement: bed,
        repas,
        offre,
        savoir_faire_attendus: basics ? attendus : [],
        savoir_faire_transmis: transmis,
        ce_que_vous_apprendrez: stripEmojis(apprentissage),
        declarations,
        photos,
        latitude: coords?.lat ?? null,
        longitude: coords?.lng ?? null,
      } as any)
      .select("id, slug")
      .maybeSingle();

    setSubmitting(false);

    if (error) {
      const hint = (error as any)?.hint || "";
      const msg = String(error.message || "");
      if (hint === "account_not_active" || msg.includes("account_not_active")) {
        toast({ title: "Compte non actif", description: "Contactez le support pour rétablir la publication.", variant: "destructive" });
        return;
      }
      logger.error("[CreateProjet.handleSubmit]", { message: msg, hint });
      toast({ title: "Publication impossible", description: error.message, variant: "destructive" });
      return;
    }

    submittedRef.current = true;
    const row = inserted as any;
    try {
      trackEvent("projet_composer_submitted", {
        metadata: {
          // Lot M1 : mêmes clés que mission_composer_submitted.
          mission_id: row?.id ?? null,
          category: "projet",
          mission_type: "besoin",
          nature_projet: nature,
          nb_transmis: transmis.length,
          nb_attendus: basics ? attendus.length : 0,
          has_free_text: apprentissage.trim().length > 0,
        },
      });
    } catch { /* ignore */ }

    toast({ title: "Votre chantier est en ligne", description: "Les personnes du secteur peuvent désormais le découvrir." });
    navigate(row?.id ? `/projets/${row.slug || row.id}` : "/projets");
  };

  const example = kindOf?.example;
  const untouched = !title.trim() && !before.trim() && !after.trim();
  const skillKeys = allSkills || !kindOf ? WORKSITE_ALL_SKILLS : [...new Set([...kindOf.skills, ...transmis, ...attendus])];
  const skillChips = (selected: string[], onToggle: (key: string) => void) => (
    <div className="flex flex-wrap gap-2">
      {skillKeys.map((k) => <button key={k} type="button" aria-pressed={selected.includes(k)} className={pbChip(selected.includes(k))} onClick={() => { onToggle(k); setMissingLine(null); }}>{savoirFaireLabel(k)}</button>)}
    </div>
  );
  const moreSkills = !allSkills && skillKeys.length < WORKSITE_ALL_SKILLS.length && <button type="button" className={PB_LINK} onClick={() => setAllSkills(true)}>D'autres savoir-faire</button>;
  const monthsShown = allMonths ? monthOptions : monthOptions.slice(0, 6);
  const monthNames = monthOptions.filter((m) => months.includes(m.value)).map((m) => m.label.replace(/ \d{4}$/, "")).join(" ou ");
  const asCoup = `/petites-missions/creer?${new URLSearchParams({ ...(title.trim() ? { titre: title.trim() } : {}), ...(words.trim() ? { description: words.trim() } : {}) })}`;
  const paper = (
    <WorksitePoster
      title={title} art={kindOf?.art ?? null} before={before} after={after} city={city.trim()} places={places} plan={plan} meal={repas} step={step}
      when={hasDate ? (fixedDate ? longDay(fixedDate) : "") : monthNames} duration={WORKSITE_DURATIONS.find((d) => d.value === duration)?.label ?? ""}
      skills={transmis.map((k) => savoirFaireLabel(k) ?? "").filter(Boolean)}
      offers={[repas ? "Le repas" : "", ...offre.map((o) => PROJET_OFFRE_LABELS[o] ?? ""), needsBed(duration) && hebergement && hebergement !== "aucun" ? BEDS.find((b) => b.value === hebergement)?.label ?? "" : ""].filter(Boolean)}
    />
  );
  const actions = (
    <>
      {missingLine && <p className="m-0 text-[16px] font-semibold text-[hsl(var(--pastel-honey-ink))]" data-testid="projet-missing" role="status">{missingLine}</p>}
      {step < LAST_STEP
        ? <Button type="button" size="lg" className="h-[54px] text-lg" onClick={next}>Continuer</Button>
        : <Button type="button" size="lg" className="h-[54px] text-lg" disabled={submitting} onClick={handleSubmit}>{submitting ? "Publication en cours" : "Publier mon chantier"}</Button>}
    </>
  );

  return (
    <>
      <PageMeta
        title="Publier un chantier"
        description="Décrivez votre chantier, la période d'accueil et ce que vous transmettrez aux personnes qui viendront participer."
      />
      <PublishShell
        mood="chantier" name="Votre chantier" stepKey={String(step)} step={{ at: step, of: LAST_STEP, label: STEP_LABELS[step - 1] }} title={STEP_TITLES[step - 1]}
        back={{ label: step === 1 ? "Publier" : "Retour", onClick: () => { setMissingLine(null); if (step === 1) navigate("/publier"); else setStep(step - 1); } }}
        paper={paper} peek={step < LAST_STEP ? { open: "Voir l'affiche", close: "Cacher l'affiche" } : undefined} actions={actions}
      >
        {step === 1 && (
          <>
            <PbField label="Le genre de chantier" id="projet-field-nature">
              <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
                {PROJET_NATURE_VALUES.filter((v) => WORKSITE_KINDS[v]).map((v) => (
                  <button key={v} type="button" aria-pressed={nature === v} className="pb-tile" onClick={() => { touchField("nature"); setNature(v); setMissingLine(null); }}>
                    <img src={WORKSITE_KINDS[v].art} alt="" /><span>{WORKSITE_KINDS[v].label}</span>
                  </button>
                ))}
              </div>
            </PbField>
            <PbField label="En une phrase">
              <Input id="projet-title" aria-label="Le nom du chantier" value={title} maxLength={120} className={FIELD} placeholder={example?.title ?? "Monter un mur en pierre sèche"}
                onFocus={() => touchField("title")} onChange={(e) => { touchField("title"); setTitle(e.target.value); }} onBlur={handleTitleBlur} />
              {example && untouched && (
                <button type="button" className={PB_LINK} onClick={() => { touchField("title"); setTitle(example.title); setBefore(example.before); setAfter(example.after); }}>Partir de « {example.title} »</button>
              )}
            </PbField>
            <div className="grid gap-4 md:grid-cols-2">
              <PbField label="Le matin"><Input id="projet-description" aria-label="Le matin" value={before} maxLength={120} className={FIELD} placeholder={example?.before ?? "un tas de pierres"} onFocus={() => touchField("description")} onChange={(e) => setBefore(e.target.value)} /></PbField>
              <PbField label="Le soir"><Input aria-label="Le soir" value={after} maxLength={120} className={FIELD} placeholder={example?.after ?? "un mur, à peu près droit"} onFocus={() => touchField("description")} onChange={(e) => setAfter(e.target.value)} /></PbField>
            </div>
            <PbField label="Quelques mots de plus" hint={before.trim() && after.trim() ? "(facultatif)" : undefined}>
              <Textarea aria-label="Quelques mots de plus" value={words} rows={3} maxLength={1500} className="bg-card text-[17px] md:text-[17px]" placeholder="Où vous en êtes, les gestes à faire, ce qui rend le lieu agréable." onFocus={() => touchField("description")} onChange={(e) => setWords(e.target.value)} />
            </PbField>
            <PbField label="Combien de temps ?" id="projet-field-duration">
              <div className="flex flex-wrap gap-2">
                {WORKSITE_DURATIONS.filter((d) => !d.more || moreDurations || d.value === duration).map((d) => <button key={d.value} type="button" aria-pressed={duration === d.value} className={pbChip(duration === d.value)} onClick={() => { touchField("duration"); setDuration(d.value); setMissingLine(null); }}>{d.label}</button>)}
              </div>
              {!moreDurations && <button type="button" className={PB_LINK} onClick={() => setMoreDurations(true)}>Une autre durée</button>}
              {isShortWorksite(duration) && (
                <p className="m-0 mt-3 text-[17px]" role="note"><b className="font-semibold">Une ou deux personnes suffiraient ?</b> Un coup de main est plus rapide à publier. <button type="button" className={PB_LINK} onClick={() => navigate(asCoup)}>En faire un coup de main</button></p>
              )}
            </PbField>
            <PbField label="Photos du lieu" hint="(si vous voulez)">
              {user && <MissionPhotoUpload userId={user.id} photos={photos} onChange={(list: string[]) => { touchField("photos"); setPhotos(list); }} maxPhotos={MAX_PHOTOS} />}
            </PbField>
          </>
        )}

        {step === 2 && (
          <>
            <PbField label={hasDate ? "Le jour" : "Les mois possibles"} id="projet-field-months">
              {hasDate ? (
                <Input type="date" aria-label="Le jour" min={isoDay(new Date())} value={fixedDate} className={`${FIELD} max-w-[260px]`} onChange={(e) => { touchField("fixed_date"); setFixedDate(e.target.value); setMissingLine(null); }} />
              ) : (
                <div className="flex flex-wrap gap-2">
                  {monthsShown.map((m) => <button key={m.value} type="button" aria-pressed={months.includes(m.value)} className={`${pbChip(months.includes(m.value))} first-letter:uppercase`} onClick={() => { toggleMonth(m.value); setMissingLine(null); }}>{m.label}</button>)}
                </div>
              )}
              <div className="flex flex-wrap gap-x-6">
                {!hasDate && !allMonths && <button type="button" className={PB_LINK} onClick={() => setAllMonths(true)}>Plus tard dans l'année</button>}
                <button type="button" className={PB_LINK} onClick={() => { setHasDate(!hasDate); setMissingLine(null); }}>{hasDate ? "Proposer plutôt des mois" : "J'ai déjà une date"}</button>
              </div>
            </PbField>
            <div id="projet-places"><PbCounter label="Personnes à accueillir" value={places} min={1} max={30} onChange={(n) => { touchField("places"); setPlaces(n); }} /></div>
            <PbField label="Où ?" id="projet-field-place">
              {city.trim() && postalCode.trim() && !placeEditing ? (
                <p className="m-0 flex min-h-[52px] items-center text-[18px]">{city}, {postalCode}<button type="button" onClick={() => setPlaceEditing(true)} className={`${PB_LINK} ml-4`}>Modifier</button></p>
              ) : (
                <PostalCodeCityFields
                  city={city} postalCode={postalCode} required showRequiredMark={false} inputClassName={FIELD}
                  onChange={(partial: { city?: string; postal_code?: string }) => {
                    touchField("city"); setPlaceEditing(true);
                    if (partial.city !== undefined) setCity(partial.city);
                    if (partial.postal_code !== undefined) setPostalCode(partial.postal_code);
                  }}
                />
              )}
              <p className="m-0 text-[16px] text-foreground/75">Seule la commune s'affiche.</p>
            </PbField>
          </>
        )}

        {step === 3 && (
          <>
            <PbField label="Ce que vous transmettez" id="projet-field-transmis">{skillChips(transmis, toggleTransmis)}{moreSkills}</PbField>
            <PbField label="Vous offrez" hint="(si vous voulez)">
              <div className="flex flex-wrap gap-2">
                <button type="button" aria-pressed={repas} className={pbChip(repas)} onClick={() => { touchField("repas"); setRepas(!repas); }}>Le repas</button>
                {Object.entries(PROJET_OFFRE_LABELS).map(([v, label]) => <button key={v} type="button" aria-pressed={offre.includes(v)} className={pbChip(offre.includes(v))} onClick={() => toggleOffre(v)}>{label}</button>)}
              </div>
            </PbField>
            <AlmaSays>{repas ? "On vient pour le chantier. On reste pour la tablée." : ""}</AlmaSays>
            {needsBed(duration) && (
              <PbField label="Pour dormir" id="projet-field-hebergement">
                <div className="flex flex-wrap gap-2">{BEDS.map((b) => <button key={b.value} type="button" aria-pressed={hebergement === b.value} className={pbChip(hebergement === b.value)} onClick={() => { touchField("hebergement"); setHebergement(b.value); setMissingLine(null); }}>{b.label}</button>)}</div>
              </PbField>
            )}
            <PbField label="Il faut savoir">
              <div className="flex flex-wrap gap-2">
                <button type="button" aria-pressed={!basics} className={pbChip(!basics)} onClick={() => { touchField("savoir_faire_attendus"); setBasics(false); }}>Rien, tout s'apprend sur place</button>
                <button type="button" aria-pressed={basics} className={pbChip(basics)} onClick={() => { touchField("savoir_faire_attendus"); setBasics(true); }}>Quelques bases</button>
              </div>
              {basics && <div className="mt-3">{skillChips(attendus, toggleAttendu)}</div>}
            </PbField>
            <PbField label="Le déroulé de la journée" hint="(facultatif)">
              <button type="button" aria-pressed={plan} className={`${pbChip(plan)} text-left`} onClick={() => setPlan(!plan)}>{dayPlan(repas)}</button>
            </PbField>
            <PbField label="Ce qu'on apprend, avec vos mots" hint="(facultatif)">
              <Input id="projet-apprentissage" aria-label="Ce qu'on apprend, avec vos mots" value={apprentissage} maxLength={300} className={FIELD} placeholder="Choisir et poser la pierre" onFocus={() => touchField("free_text")} onChange={(e) => { touchField("free_text"); setApprentissage(e.target.value); }} />
            </PbField>
          </>
        )}

        {step === LAST_STEP && (
          <>
            <div className="pb-inline">{paper}</div>
            <div className="flex flex-wrap gap-x-6">
              {STEP_LABELS.slice(0, 3).map((l, i) => <button key={l} type="button" className={PB_LINK} onClick={() => setStep(i + 1)}>{l}</button>)}
            </div>
            {nearbyCopy && (
              <section aria-label="Qui verra votre chantier" data-testid="projet-nearby" className="rounded-2xl bg-pastel-sage px-5 py-4 text-pastel-sage-ink">
                {nearbyCopy.figure && <p className="m-0 font-heading text-[24px] font-semibold">{nearbyCopy.figure}</p>}
                <p className="m-0 text-[17px]">{nearbyCopy.title}</p>
                <p className="m-0 mt-1 text-[16px]">{nearbyCopy.body}</p>
              </section>
            )}
            <section id="projet-field-engagement" className="flex flex-col gap-3" data-testid="projet-engagement">
              <h2 className="m-0 font-heading text-[22px] font-semibold">Avant de publier</h2>
              <ul className="m-0 list-disc space-y-1.5 pl-5 text-[17px] leading-relaxed">{PROJET_ENGAGEMENT_LINES.map((line) => <li key={line}>{line}</li>)}</ul>
              <label className="flex min-h-[52px] cursor-pointer items-center gap-3 rounded-xl bg-pastel-sage px-4 text-[17px] font-semibold text-pastel-sage-ink">
                <Checkbox checked={allDeclared} onCheckedChange={(v) => { setEngaged(v === true); setMissingLine(null); }} />
                <span>{PROJET_ENGAGEMENT_CHECK}</span>
              </label>
            </section>
            <p className="m-0 text-[16px] leading-relaxed text-foreground/75" data-testid="projet-insurance-note">{PROJET_INSURANCE_NOTE}</p>
          </>
        )}
      </PublishShell>
    </>
  );
};

export default CreateProjet;
