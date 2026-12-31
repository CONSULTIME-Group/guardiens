import { saveQuietly } from "@/lib/checkedWrite";
import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "@/lib/router-compat";
import { afterApplyTarget, isDesktopViewport } from "@/lib/afterPublish";
import { invalidateMySentApplications } from "@/lib/dashboardShared";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { storageImageUrl } from "@/lib/storageImage";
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
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { shouldWarnPricing } from "@/lib/pricingDetection";
import { PricingAuthorWarning } from "@/components/pricing/PricingNotices";
import { useAccessLevel } from "@/hooks/useAccessLevel";
import { toast } from "@/hooks/use-toast";
import { Send, Star, MapPin, Shield, ShieldCheck } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { trackFirstAction, trackEvent } from "@/lib/analytics";
import { readDigestAttribution, clearDigestAttribution } from "@/lib/digestAttribution";

import AlmaBubble from "@/components/ai/alma/AlmaBubble";
import AlmaTipLine from "@/components/ai/alma/AlmaTipLine";
import { dayQuestion } from "@/lib/almaMoments";
import { cowriteEdited, trackCowrite } from "@/lib/alma/cowrite";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle } from "lucide-react";
import { detectRestrictionInText } from "@/lib/detectRestriction";
import { isLlmRefusal } from "@/lib/detectLlmRefusal";
import { moderateContent, describeRetainedText, RETENTION_TITLE } from "@/lib/moderation";
import { publicFirstName } from "@/lib/displayName";
import { asksSentence, type SitAsk } from "@/lib/fiche1";
import { answeredCount, answerSentences, composeLetter, EMPTY_ANSWERS, noteFromLetter, readLetterDraft, sitWindow, storeLetterDraft, useWrittenLetter, type LetterContext } from "@/lib/writtenLetter";
import WrittenLetter from "@/components/sits/WrittenLetter";
import { applicationOpening, clearStoredAlmaLetter, readStoredAlmaLetter, readWrittenDraft, storeAlmaLetter, storeWrittenDraft } from "@/lib/applicationOpening";
import AffinityBadge from "@/components/matching/AffinityBadge";
import PhotoPrint from "@/components/photo/PhotoPrint";
import { useMemberPhoto } from "@/components/photo/useMemberPhoto";
import LookFold from "@/components/look/LookFold";
import { queElide } from "@/lib/elision";
import { isLookOn, pinceauProps } from "@/lib/lookPreview";
import { useIsMobile } from "@/hooks/use-mobile";
import { afterSheet, useCloseOnBack } from "@/lib/sheetBackClose";
import { applicationIdeas } from "@/lib/applicationIdeas";
import { formatFirstName } from "@/lib/formatFirstName";
import TripsPrompt from "@/components/sits/TripsPrompt";
import type { TripsColumns } from "@/lib/trips";
import { computeAffinityResultFull, type AffinityOwnerInput, type AffinitySitterInput, type AffinityResult } from "@/lib/affinityScore";
import { describeSitClosedError, SIT_CLOSED_NOTICE, type SitClosedNotice } from "@/lib/applicationCap";


interface ApplicationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sitId: string;
  ownerId: string;
  ownerFirstName: string;
  petNames: string[];
  city: string;
  startDate: string;
  endDate: string;
  onSuccess: () => void;
  /** Vrai si la page d'annonce affiche déjà l'invitation à vérifier l'identité. */
  hideIdentityHint?: boolean;
  /**
   * Lot L8 : sur téléphone, après l'envoi, retour au récit de l'accueil
   * (« Votre mot est chez Laurence », frise sur Réponse). Sur ordinateur,
   * le gardien reste sur l'annonce.
   */
  returnToStory?: boolean;
  /**
   * Lot REC3 : le gardien a une candidature annulée sur cette annonce. Son
   * message précédent est repris et l'envoi passe par reapply_to_sit.
   */
  reapply?: boolean;
  /**
   * Lot FICHE1 : questions choisies sur la fiche (« À voir avec {prénom} »),
   * ajoutées au mot prérempli en une phrase tant que le texte n'est pas touché.
   */
  questions?: string[];
  /** Lot POST2 : ce que l'annonce ne dit pas encore, proposé en questions à toucher. */
  askOptions?: SitAsk[];
  petSpecies?: (string | null | undefined)[];
}

const ApplicationModal = ({
  open, onOpenChange, sitId, ownerId, ownerFirstName,
  petNames, city, startDate, endDate, onSuccess, hideIdentityHint = false, returnToStory = false, reapply = false,
  questions, askOptions = [], petSpecies = [],
}: ApplicationModalProps) => {
  const { user, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const { identityRecommended } = useAccessLevel();
  const lookPhone = useIsMobile() && isLookOn();
  // Lot CAND2 : texte complet, sans ligne vide à la place de la présentation.
  // La présentation du gardien (commune, gardes réalisées) s'ajoute quand son
  // profil est lu, tant que le texte n'a pas été touché.
  const [introFacts, setIntroFacts] = useState<{ sitterCity?: string | null; completedSits?: number | null }>({});
  const [companionParagraph, setCompanionParagraph] = useState("");
  const asks = asksSentence(questions ?? []);
  const autoMessage =
    applicationOpening({ ownerFirstName, petNames, city, startDate, endDate, ...introFacts }) +
    (asks ? `\n\n${asks}` : "") +
    companionParagraph;
  // Lot CAND2 : un brouillon d'Alma généré pour cette annonce dans la session
  // est repris si la fenêtre est remontée (avant, l'envoi se comptait « sans
  // brouillon » : 5 cas du 10/11 au 10/12/2026).
  const [storedAlmaLetter] = useState(() => readStoredAlmaLetter(sitId));

  // Lot POST1 : le mot déjà écrit pour cette annonce passe avant le reste.
  const [writtenDraft] = useState(() => readWrittenDraft(sitId));
  const [message, setMessage] = useState(writtenDraft ?? storedAlmaLetter ?? autoMessage);
  /**
   * Lot CAND2 : vrai dès que le texte ne vient plus du gabarit (saisie,
   * brouillon d'Alma, message d'une candidature reprise). Tant qu'il est
   * faux, le texte suit le gabarit complété (prénom, présentation).
   */
  const touchedRef = useRef(storedAlmaLetter !== null || writtenDraft !== null);
  useEffect(() => {
    if (!touchedRef.current) setMessage(autoMessage);
  }, [autoMessage]);
  // Lot POST2 : le gardien écrit, derrière l'interrupteur candidature_ecrite. Un texte commencé dans
  // l'ancienne fenêtre y reste : l'écran ne change pas sous les doigts.
  const letterFlag = useWrittenLetter();
  const [oldTextKept, setOldTextKept] = useState(storedAlmaLetter !== null || writtenDraft !== null);
  const letterOn = letterFlag.on && !oldTextKept;
  const [letterDraft] = useState(() => readLetterDraft(sitId));
  const [note, setNote] = useState(letterDraft.note);
  const [answers, setAnswers] = useState(letterDraft.answers);
  const [almaVersion, setAlmaVersion] = useState<string | null>(null);
  const [nudged, setNudged] = useState(false);
  useEffect(() => {
    if (letterOn) storeLetterDraft(sitId, note, answers);
  }, [letterOn, sitId, note, answers]);
  useEffect(() => {
    if (touchedRef.current && !letterOn) storeWrittenDraft(sitId, message);
  }, [message, sitId, letterOn]);
  // Lot REC3 : le message de la candidature annulée est repris à l'ouverture.
  useEffect(() => {
    if (!open || !reapply || !user) return;
    let cancelled = false;
    void supabase
      .from("applications")
      .select("message")
      .eq("sit_id", sitId)
      .eq("sitter_id", user.id)
      .eq("status", "cancelled")
      .maybeSingle()
      .then(({ data }) => {
        const previous = (data as { message?: string | null } | null)?.message;
        if (!cancelled && previous && previous.trim() && !touchedRef.current) {
          touchedRef.current = true;
          setMessage(previous);
          setNote((cur) => cur || noteFromLetter(previous));
        }
      });
    return () => { cancelled = true; };
  }, [open, reapply, user, sitId]);
  const [sending, setSending] = useState(false);
  const [sitterInfo, setSitterInfo] = useState<any>(null);
  const photoSavedRef = useRef(false);
  const photo = useMemberPhoto("application", {
    keepAccount: true,
    onSaved: (url) => {
      photoSavedRef.current = true;
      setSitterInfo((cur: any) => (cur ? { ...cur, profile: { ...cur.profile, avatar_url: url } } : cur));
    },
  });
  // Lot PHOTO7 : le compte est relu à la fermeture, pour ne pas recharger l'annonce pendant l'écriture du mot.
  useEffect(() => {
    if (open || !photoSavedRef.current) return;
    photoSavedRef.current = false;
    void refreshProfile();
  }, [open, refreshProfile]);
  const [almaLoading, setAlmaLoading] = useState(false);
  const [almaDismissed, setAlmaDismissed] = useState(() => storedAlmaLetter !== null);
  const [almaUsed, setAlmaUsed] = useState(() => storedAlmaLetter !== null);
  const [almaDraftText, setAlmaDraftText] = useState<string | null>(() => storedAlmaLetter);
  const [unpersonalizedConfirmOpen, setUnpersonalizedConfirmOpen] = useState(false);
  /**
   * Lot Y1 : annonce complète ou close au moment de l'envoi. Le message reste
   * dans la fenêtre de candidature, avec une sortie vers la recherche.
   */
  const [closedNotice, setClosedNotice] = useState<SitClosedNotice | null>(null);
  useEffect(() => {
    if (open) setClosedNotice(null);
  }, [open, sitId]);
  // Lot POST1 : « Retour » du téléphone referme la fenêtre, l'annonce reste à l'écran.
  useCloseOnBack(open && lookPhone && !closedNotice, () => onOpenChange(false));
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  /**
   * Verrou synchrone anti double soumission. L'état `sending` n'est posé
   * qu'après plusieurs `await` (import dynamique, modération), ce qui laissait
   * passer un second clic et créait des candidatures en double.
   */
  const sendingRef = useRef(false);
  const almaSeenRef = useRef(false);
  const [companionWarning, setCompanionWarning] = useState<{
    text: string;
    petsMismatch: boolean;
    childrenMismatch: boolean;
    ownAnimalsLabel: string;
  } | null>(null);
  const letterContext: LetterContext = {
    window: sitWindow(startDate, endDate),
    sitterCity: introFacts.sitterCity,
    sitCity: city,
    askOptions,
    companions: companionWarning
      ? [
          companionWarning.petsMismatch ? `mes animaux${companionWarning.ownAnimalsLabel ? ` (${companionWarning.ownAnimalsLabel})` : ""}` : "",
          companionWarning.childrenMismatch ? "mes enfants" : "",
        ].filter(Boolean).join(" et ")
      : null,
  };
  const letterSentences = answerSentences(answers, letterContext);
  /** Le texte qui part : celui de l'ancienne fenêtre, ou le mot du gardien et ses réponses. */
  const outgoing = letterOn ? composeLetter(formatFirstName(publicFirstName(ownerFirstName)), note, letterSentences) : message;
  const prefillAppliedRef = useRef(false);
  const [affinity, setAffinity] = useState<AffinityResult | null>(null);
  /** Lot SC3 : voiture requise et réponse du gardien, pour la question des trajets. */
  const [tripsCtx, setTripsCtx] = useState<{ carRequired: boolean | null; cols: TripsColumns } | null>(null);


  // Load current user's sitter profile info for preview
  useEffect(() => {
    if (!user || !open) return;
    const load = async () => {
      const [profileRes, sitterRes, reviewRes, badgeRes, galleryRes, sitRes, ownerAffRes] = await Promise.all([
        supabase.from("profiles").select("first_name, avatar_url, city, identity_verified, pro_status, completed_sits_count").eq("id", user.id).single(),
        // Projection complète des 16 champs d'AffinitySitterInput : parité
        // des entrées verrouillée par affinity-input-parity.test.ts.
        supabase.from("sitter_profiles").select("experience_years, animal_types, own_animals, travels_with_children, travels_with_own_animals, life_pace, lifestyle, availability_during, has_vehicle, has_license, farm_animals_ok, languages, interests, work_during_sit, sensitivities, special_animal_skills, sitter_type").eq("user_id", user.id).maybeSingle(),
        supabase.from("reviews").select("overall_rating").eq("reviewee_id", user.id).eq("published", true),
        supabase.from("badge_attributions").select("badge_id").eq("user_id", user.id),
        supabase.from("sitter_gallery").select("photo_url").eq("user_id", user.id).limit(4),
        supabase.from("sits").select("accepts_sitter_pets, accepts_sitter_children, owner_message, specific_expectations, property_id").eq("id", sitId).maybeSingle(),
        supabase.from("public_owner_profiles").select("preferred_sitter_types, home_ambiance, languages, interests, life_pace, presence_expected").eq("user_id", ownerId).maybeSingle(),
      ]);

      const reviews = reviewRes.data || [];
      const avgRating = reviews.length > 0
        ? (reviews.reduce((s: number, r: any) => s + r.overall_rating, 0) / reviews.length).toFixed(1)
        : null;

      const badgeMap = new Map<string, number>();
      (badgeRes.data || []).forEach((b: any) => badgeMap.set(b.badge_id, (badgeMap.get(b.badge_id) || 0) + 1));
      const badgeCounts = Array.from(badgeMap.entries())
        .map(([badge_key, count]) => ({ badge_key, count }))
        .sort((a, b) => b.count - a.count);

      // Lot CAND2 : présentation du gardien (commune, gardes réalisées) dans
      // le texte d'ouverture, tant qu'il n'a pas été touché.
      {
        const me = (profileRes.data ?? {}) as { city?: string | null; completed_sits_count?: number | null };
        setIntroFacts({ sitterCity: me.city, completedSits: me.completed_sits_count });
      }

      setSitterInfo({
        profile: profileRes.data,
        sitterProfile: sitterRes.data,
        avgRating,
        reviewCount: reviews.length,
        badgeCounts,
        gallery: galleryRes.data || [],
      });

      // Détection mismatch accompagnants
      const sp: any = sitterRes.data || {};
      const sit: any = sitRes.data || {};
      const own: string[] = Array.isArray(sp.own_animals) ? sp.own_animals : [];
      const ownAnimalsDetail = own
        .filter((s: string) => s && s.toLowerCase() !== "non")
        .map((s: string) => s.replace(/^Oui[\s,\-\u2014]*/i, "").trim())
        .filter(Boolean)
        .join(", ");
      const acceptsPets = (sit.accepts_sitter_pets as string) || "discuss";
      const acceptsKids = (sit.accepts_sitter_children as string) || "discuss";
      const restrictiveText = `${sit.owner_message || ""}\n${sit.specific_expectations || ""}`;
      const petsRestricted =
        acceptsPets === "no" ||
        (acceptsPets === "discuss" && detectRestrictionInText(restrictiveText, "pets"));
      const kidsRestricted =
        acceptsKids === "no" ||
        (acceptsPets === "discuss" && detectRestrictionInText(restrictiveText, "children")) ||
        (acceptsKids === "discuss" && detectRestrictionInText(restrictiveText, "children"));
      const petsMismatch = !!sp.travels_with_own_animals && petsRestricted;
      const childrenMismatch = !!sp.travels_with_children && kidsRestricted;

      if (petsMismatch || childrenMismatch) {
        const parts: string[] = [];
        if (petsMismatch) {
          parts.push(
            `Cette annonce n'accepte pas les gardiens qui viennent avec leurs animaux. Votre profil indique que vous voyagez avec ${ownAnimalsDetail || "vos animaux"}.`,
          );
        }
        if (childrenMismatch) {
          parts.push(
            "Cette annonce n'accepte pas les gardiens qui viennent avec leurs enfants. Votre profil indique que vous voyagez parfois avec vos enfants.",
          );
        }
        parts.push("Vous pouvez tout de même postuler pour en discuter avec le propriétaire.");
        setCompanionWarning({
          text: parts.join(" "),
          petsMismatch,
          childrenMismatch,
          ownAnimalsLabel: ownAnimalsDetail,
        });

        if (!prefillAppliedRef.current) {
          prefillAppliedRef.current = true;
          const companionsList: string[] = [];
          if (petsMismatch) companionsList.push(`mes animaux${ownAnimalsDetail ? ` (${ownAnimalsDetail})` : ""}`);
          if (childrenMismatch) companionsList.push("mes enfants");
          const companions = companionsList.join(" et ");
          const paragraph = `\n\nJe précise que je voyage habituellement avec ${companions}. J'en discuterai volontiers avec vous pour trouver une solution qui convienne à chacun.`;
          if (touchedRef.current) {
            setMessage((prev) => (prev.includes("Je précise que je voyage") ? prev : `${prev.trimEnd()}${paragraph}`));
          } else {
            setCompanionParagraph(paragraph);
          }
        }
      } else {
        setCompanionWarning(null);
      }

      // Score d'affinité (badge tête de modale)
      try {
        const ownerAff = (ownerAffRes.data as any) || null;
        const propertyId = (sitRes.data as any)?.property_id || null;
        let pets: any[] = [];
        let carRequired: boolean | null = null;
        if (propertyId) {
          // Projection complète : animaux (species, special_needs, breed) et
          // voiture requise. Parité des entrées verrouillée par
          // affinity-input-parity.test.ts.
          const [{ data: petsData }, { data: propertyRow }] = await Promise.all([
            // Lot Y2 (P3-10) : candidature sur une annonce publiée, les
            // animaux se lisent par public_pets (pets réservé aux parties).
            (supabase as any)
              .from("public_pets" as any)
              .select("species, special_needs, breed")
              .eq("property_id", propertyId),
            supabase
              .from("properties")
              .select("car_required")
              .eq("id", propertyId)
              .maybeSingle(),
          ]);
          pets = petsData || [];
          carRequired = (propertyRow as any)?.car_required ?? null;
        }
        setTripsCtx({
          carRequired,
          cols: { has_license: (sp as any).has_license ?? null, has_vehicle: (sp as any).has_vehicle ?? null },
        });
        if (ownerAff && sitterRes.data) {
          const ownerInput: AffinityOwnerInput = {
            ...ownerAff,
            pets,
            accepts_sitter_pets: (sitRes.data as any)?.accepts_sitter_pets ?? null,
            accepts_sitter_children: (sitRes.data as any)?.accepts_sitter_children ?? null,
            car_required: carRequired,
            // Distance du couple : la modale ne projette ni les coordonnées
            // de l'annonce ni celles du gardien. null explicite, critère
            // hors dénominateur, jamais pénalisant.
            distance_km: null,
          };
          const sitterInput: AffinitySitterInput = sitterRes.data as any;
          setAffinity(computeAffinityResultFull(ownerInput, sitterInput));
        } else {
          setAffinity(null);
        }
      } catch {
        setAffinity(null);
      }
    };
    load();
  }, [user, open, sitId]);

  // Alma Pass 1 : impression de la bulle lettre candidature (1×/ouverture)
  useEffect(() => {
    if (open && !letterFlag.loading && !almaSeenRef.current) {
      almaSeenRef.current = true;
      if (letterOn) {
        void trackEvent("application_letter_opened", { metadata: { sit_id: sitId, phone: lookPhone, resumed: !!note.trim() || answeredCount(answers) > 0 } });
      } else {
        void trackEvent("alma_application_bubble_seen", { metadata: { sit_id: sitId } });
        trackCowrite("shown", "candidature", { sit_id: sitId });
      }
    }
    if (!open) {
      almaSeenRef.current = false;
      prefillAppliedRef.current = false;
      setCompanionWarning(null);
      setNudged(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une seule mesure par ouverture
  }, [open, sitId, letterFlag.loading]);


  const doSendInner = async (viaUneditedDraft = false) => {
    if (!user || !outgoing.trim()) return;

    // Garde-fou anti-refus IA : ne jamais envoyer un message qui ressemble à
    // une réponse d'échec du générateur (ex : "Je suis désolée, mais je ne
    // peux pas rédiger..."). Voir bug P0 du 15/07/2026.
    // Import statique (lot ERRFIX du 30/11) : après une publication, un import
    // dynamique d'un fichier retiré se résolvait à vide et levait « Cannot
    // destructure property 'isLlmRefusal' ».
    if (isLlmRefusal(outgoing)) {
      toast({
        title: "Message à retravailler",
        description: "Le brouillon ressemble à une réponse d'assistant IA en échec. Récrivez quelques phrases personnelles avant d'envoyer.",
        variant: "destructive",
      });
      return;
    }

    // Modération pré-envoi (content_type "message" : les coordonnées sont autorisées,
    // seule une proposition de paiement direct est interceptée).
    {
      const verdict = await moderateContent("message", outgoing.trim());
      if (verdict.status === "block") {
        // Lot J2c : décision automatique, règle en cause, examen humain sur demande.
        toast({
          title: RETENTION_TITLE.application,
          description: describeRetainedText("application", verdict),
          variant: "destructive",
        });
        return;
      }
    }

    if (viaUneditedDraft) {
      try {
        await trackEvent("application_sent_unedited_draft", { metadata: { sit_id: sitId } });
      } catch {}
    }

    setSending(true);


    // Garde-fou : vérifier que l'annonce accepte encore les candidatures
    const { data: sitCheck } = await supabase
      .from("sits")
      .select("status, accepting_applications, max_applications")
      .eq("id", sitId)
      .single();
    if (!sitCheck || sitCheck.status !== "published" || !sitCheck.accepting_applications) {
      setSending(false);
      setClosedNotice(SIT_CLOSED_NOTICE);
      return;
    }

    // Lot REC3 : une candidature annulée est remplacée par reapply_to_sit, qui
    // repasse par toutes les règles d'une nouvelle candidature.
    const { data: created, error } = reapply
      ? await (supabase.rpc as any)("reapply_to_sit", { p_sit_id: sitId, p_message: outgoing.trim() }).then(
          (r: { data: string | null; error: any }) => ({ data: r.data ? { id: r.data } : null, error: r.error }),
        )
      : await supabase
          .from("applications")
          .insert({
            sit_id: sitId,
            sitter_id: user.id,
            message: outgoing.trim(),
            status: "pending",
          })
          .select("id")
          .single();
    if (error) {
      setSending(false);
      // 23505 : la contrainte d'unicité (sit_id, sitter_id) a intercepté une
      // seconde soumission. La candidature existe déjà, ce n'est pas une erreur.
      if ((error as { code?: string }).code === "23505") {
        toast({
          title: "Candidature déjà envoyée",
          description: "Vous avez déjà postulé à cette annonce.",
        });
        onOpenChange(false);
        onSuccess();
        return;
      }
      // Lot X3a (B-05), Y1 : garde serveur trg_guard_application_sit_open,
      // annonce close ou complète entre l'ouverture du formulaire et l'envoi.
      // Le message SIT_CLOSED est traduit et reste affiché dans la fenêtre.
      const sitClosed = describeSitClosedError((error as { message?: string }).message);
      if (sitClosed) {
        setClosedNotice(sitClosed);
        return;
      }
      // Garde serveur (trg_guard_application_min_completion) : sous 30 %, refus explicite.
      if (String((error as { message?: string }).message ?? "").includes("PROFILE_INCOMPLETE")) {
        toast({
          title: "Profil à compléter",
          description: "Complétez votre profil jusqu'à 30 % pour pouvoir candidater. Vous pouvez déjà consulter toutes les annonces.",
          variant: "destructive",
        });
        return;
      }
      toast({ title: "Erreur", description: "Impossible d'envoyer la candidature.", variant: "destructive" });
      return;
    }
    // Alma Pass 1 : mesurer l'usage du brouillon Alma vs rédaction manuelle
    try {
      await trackEvent(almaUsed ? "alma_application_sent_with_draft" : "alma_application_sent_without_draft", {
        metadata: { sit_id: sitId },
      });
    } catch {}
    // Lot CAND2 : le brouillon d'Alma de cette annonce est parti.
    clearStoredAlmaLetter(sitId);
    storeWrittenDraft(sitId, "");
    if (letterOn) {
      storeLetterDraft(sitId, "", EMPTY_ANSWERS);
      void trackEvent("application_letter_sent", {
        metadata: { sit_id: sitId, phone: lookPhone, note_length: note.trim().length, answers: answeredCount(answers), alma: almaVersion !== null },
      });
      if (almaVersion) trackCowrite("sent", "candidature", { sit_id: sitId, mode: "relecture", edited: cowriteEdited(almaVersion, note) });
    }
    // Lot ALMA2 : mesure commune « agir avec Alma ».
    if (almaUsed) trackCowrite("sent", "candidature", { sit_id: sitId, edited: cowriteEdited(almaDraftText, message) });
    try {
      await trackEvent("application_submitted", {
        source: "modal",
        metadata: {
          source: "modal",
          used_alma_draft: almaUsed,
          message_length: outgoing.trim().length,
          sit_id: sitId,
        },
      });
    } catch {}
    const digestAttr = readDigestAttribution(sitId);

    try {
      await trackFirstAction("application_sent", {
        sit_id: sitId,
        from_digest: !!digestAttr,
        digest_email_id: digestAttr?.email_id ?? null,
      });
    } catch {}
    if (digestAttr) {
      try {
        await trackEvent("sitter_digest_apply_from_email", {
          source: "ApplicationModal",
          metadata: {
            sit_id: sitId,
            application_id: created?.id ?? null,
            email_id: digestAttr.email_id ?? null,
          },
        });
      } catch {}
      clearDigestAttribution();
    }

    // La notification in-app ET l'email au propriétaire sont désormais envoyés
    // côté serveur par le trigger `on_new_application` (SECURITY DEFINER), qui
    // seul peut lire l'email du propriétaire (RLS bloque la lecture côté client).
    // Le trigger choisit automatiquement entre "first-application-received" et
    // "new-application" selon l'historique du propriétaire, avec la clé
    // d'idempotence `first-application-{app_id}` ou `new-application-{app_id}`.


    // Lot X3a (B-05) : la fermeture au plafond est faite côté serveur
    // (trg_close_sit_when_application_cap_reached). L'écriture depuis le
    // navigateur du gardien était refusée par la RLS de sits, sans erreur.

    // Candidature à une garde, RPC atomique (context: sit_application)
    const { data: convId, error: convErr } = await supabase.rpc("get_or_create_conversation", {
      p_other_user_id: ownerId,
      p_context_type: "sit_application",
      p_sit_id: sitId,
      p_small_mission_id: null as never,
    });

    // Le mot est aussi dans la candidature : le propriétaire le lit même si la messagerie échoue.
    if (!convErr && convId) {
      await saveQuietly(supabase.from("messages").insert({
        conversation_id: convId as string, sender_id: user.id, content: outgoing.trim(),
      }), "mot-de-candidature");
    }

    setSending(false);
    // Lot L8 : l'accueil relit les candidatures du gardien (récit « candidature envoyée »).
    invalidateMySentApplications(user.id);
    const storyTarget = returnToStory ? afterApplyTarget({ firstName: ownerFirstName, phone: !isDesktopViewport() }) : null;
    if (!storyTarget) {
      toast({
        title: "Candidature envoyée !",
        description: "Vous serez notifié quand le propriétaire répondra.",
      });
    }
    onOpenChange(false);
    onSuccess();
    if (storyTarget) afterSheet(() => navigate(storyTarget));
  };

  /**
   * Point d'entrée unique de l'envoi, protégé par un verrou synchrone :
   * un second clic pendant l'envoi (double clic, double événement tactile,
   * ou deux boutons distincts) est ignoré.
   */
  const doSend = async (viaUneditedDraft = false) => {
    if (sendingRef.current) return;
    sendingRef.current = true;
    try {
      await doSendInner(viaUneditedDraft);
    } finally {
      sendingRef.current = false;
    }
  };

  const handleSend = () => {
    if (!user || !outgoing.trim() || sending || sendingRef.current) return;
    if (letterOn) {
      // Sans un mot, une invitation d'abord ; un second appui envoie.
      if (!note.trim() && !nudged) {
        setNudged(true);
        void trackEvent("application_letter_nudged", { metadata: { sit_id: sitId, answers: answeredCount(answers) } });
        window.setTimeout(() => document.querySelector('[data-testid="letter-nudge"]')?.scrollIntoView?.({ block: "center" }), 0);
        return;
      }
      void doSend(false);
      return;
    }
    const trimmed = message.trim();
    if (almaDraftText && trimmed === almaDraftText.trim()) {
      setUnpersonalizedConfirmOpen(true);
      return;
    }
    void doSend(false);
  };

  const p = sitterInfo?.profile;

  if (closedNotice) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-md" data-testid="application-closed-notice">
          <DialogHeader>
            <DialogTitle className="font-heading">{closedNotice.title}</DialogTitle>
            <DialogDescription>{closedNotice.description}</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>Fermer</Button>
            <Button asChild>
              <Link to="/recherche" onClick={() => onOpenChange(false)}>Voir d'autres gardes</Link>
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // Brouillon d'Alma (bulle à l'ordinateur, lien au téléphone avec l'allure).
  const draftWithAlma = async () => {
                        setAlmaLoading(true);
                        try {
                          const { data, error } = await supabase.functions.invoke("draft-application-letter", { body: { sit_id: sitId } });
                          if (error) throw error;
                          if ((data as any)?.error) throw new Error((data as any).error);
                          const draft = (data as any)?.draft as string;
                          if (!draft) throw new Error("Aucun brouillon reçu");
                          touchedRef.current = true;
                          setOldTextKept(true);
                          setMessage(draft);
                          setAlmaDraftText(draft);
                          storeAlmaLetter(sitId, draft);
                          setAlmaUsed(true);
                          setAlmaDismissed(true);
                          await trackEvent("alma_application_letter_generated", { metadata: { sit_id: sitId } });
                          trackCowrite("used", "candidature", { sit_id: sitId });
                          toast({ title: "Brouillon Alma prêt", description: "Vous pouvez relire et personnaliser avant d'envoyer." });
                        } catch (e: any) {
                          toast({ title: "Alma indisponible", description: e?.message || "Réessayez dans un instant.", variant: "destructive" });
                        } finally {
                          setAlmaLoading(false);
                        }
  };

  // Lot LIS8 (14/12/2026, maquette « Candidature · après » du canevas v6) : au téléphone avec l'allure,
  // un écran plein au prénom du propriétaire, des phrases à ajouter d'un toucher, l'aperçu replié.
  const ownerName = formatFirstName(publicFirstName(ownerFirstName)) || "le propriétaire";
  const addIdea = (text: string) => {
    touchedRef.current = true;
    setOldTextKept(true);
    setMessage((m) => `${m.replace(/\s+$/, "")}\n\n${text}`);
    void trackEvent("application_idea_added", { metadata: { sit_id: sitId } });
    window.setTimeout(() => {
      const el = textareaRef.current;
      if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    }, 0);
  };
  const lookIdeas = applicationIdeas(startDate, endDate);
  // Lot CON1 : conseil d'Alma à un gardien encore sans avis, une fois son brouillon proposé, pris ou écarté.
  const question = dayQuestion(petNames);
  const showFirstTip = !!sitterInfo && sitterInfo.reviewCount === 0 && (lookPhone || almaDismissed) && !message.includes(question);

  const companionNotice = companionWarning && (
          <Alert className="mt-1 border-warning/40 bg-warning/10 text-foreground">
            <AlertTriangle className="h-4 w-4 text-warning" />
            <AlertDescription className="text-sm">
              {companionWarning.text}
            </AlertDescription>
          </Alert>
        );
  const reminders = (
    <>
        {(sitterInfo?.profile?.pro_status === "declared" || sitterInfo?.profile?.pro_status === "verified") && (
          <div className="mt-2 rounded-xl border border-border bg-accent/40 p-4">
            <p className="text-sm text-foreground">
              Votre statut professionnel sera visible par le propriétaire. Une garde sur Guardiens se fait sans échange d'argent, la maison contre la présence, et vos prestations rémunérées se traitent en dehors de la plateforme.
            </p>
          </div>
        )}

        {/* Lot PHOTO7 : rappel facultatif, l'envoi reste possible sans photo. */}
        {p && !p.avatar_url && (
          <div className="flex items-center gap-4 rounded-2xl bg-[hsl(var(--hero-paper))] p-4" data-testid="application-photo-reminder">
            <PhotoPrint width={42} />
            <div className="min-w-0">
              <p className="m-0 text-[16px] leading-snug">{ownerName} aimera voir à qui sa maison est confiée. C'est facultatif.</p>
              <button type="button" onClick={photo.pick} disabled={photo.preparing} className="inline-flex min-h-[44px] items-center text-[16px] font-semibold text-primary underline underline-offset-4 disabled:opacity-50">Ajouter ma photo</button>
            </div>
          </div>
        )}
    </>
  );

  if (letterOn) {
    return (
        <WrittenLetter
          open={open}
          onOpenChange={onOpenChange}
          phone={lookPhone}
          sitId={sitId}
          owner={formatFirstName(publicFirstName(ownerFirstName))}
          petNames={petNames}
          petSpecies={petSpecies}
          context={letterContext}
          note={note}
          onNote={setNote}
          answers={answers}
          onAnswers={setAnswers}
          onAlmaTaken={setAlmaVersion}
          nudged={nudged}
          sending={sending}
          onSend={handleSend}
          above={companionNotice}
          underNote={shouldWarnPricing(note, sitterInfo?.profile?.pro_status) && <PricingAuthorWarning />}
          below={<>
            {reminders}
            {identityRecommended && !hideIdentityHint && (
              <Link to="/settings?section=security&src=application_modal" className="flex min-h-[44px] items-center text-[16px] text-foreground underline underline-offset-4">
                Vérifier mon identité rassure les propriétaires
              </Link>
            )}
            {photo.node}
          </>}
        />
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={lookPhone
        ? "left-0 top-0 h-[100dvh] max-h-none w-full max-w-none translate-x-0 translate-y-0 overflow-y-auto overflow-x-hidden rounded-none p-5 pb-0 grid-cols-[minmax(0,1fr)] content-start gap-4"
        : "max-w-2xl max-h-[90vh] overflow-y-auto overflow-x-hidden grid-cols-[minmax(0,1fr)]"} data-testid={lookPhone ? "application-look" : undefined}>
        {lookPhone ? (
          <DialogHeader className="pr-8 text-left">
            <p className="m-0 text-[14px] font-bold uppercase tracking-[0.12em] text-[#8A5D3B]">Postuler</p>
            <DialogTitle className="font-heading text-[28px] font-semibold leading-tight">Votre candidature à {ownerName}</DialogTitle>
            <DialogDescription className="text-[17px] leading-relaxed text-foreground/85">
              {ownerName} le lit avec votre profil. Une rencontre avant la garde reste possible si vous le souhaitez tous les deux.
            </DialogDescription>
          </DialogHeader>
        ) : (
        <DialogHeader>
          <DialogTitle className="font-heading">Postuler à cette garde</DialogTitle>
          <DialogDescription>Le propriétaire verra votre profil ci-dessous en plus de votre message.</DialogDescription>
        </DialogHeader>
        )}

        {affinity && !lookPhone && (
          <div className="flex items-center gap-2 flex-wrap mt-1">
            <AffinityBadge
              result={affinity}
              size="md"
              trackingContext="application_modal"
              trackingId={sitId}
            />
            <span className="text-xs text-muted-foreground">
              Votre affinité avec ce propriétaire
            </span>
          </div>
        )}


        {/* Lot LIS8b : au téléphone, la question des trajets est posée sur la fiche (SitCarNeed), pas dans la candidature. */}
        {user && tripsCtx && !lookPhone && (
          <TripsPrompt
            userId={user.id}
            carRequired={tripsCtx.carRequired}
            columns={tripsCtx.cols}
            context="application"
            sitId={sitId}
            // Le badge d'affinité garde sa valeur jusqu'à la prochaine
            // ouverture : la réponse se confirme en mots, jamais par un
            // chiffre qui bouge sous les yeux du gardien.
            onAnswered={(cols) => setTripsCtx((cur) => (cur ? { ...cur, cols } : cur))}
          />
        )}

        {companionNotice}

        {identityRecommended && !hideIdentityHint && lookPhone && (
          <Link to="/settings?section=security&src=application_modal" className="order-last flex min-h-[48px] items-center gap-2 text-[16px] text-foreground underline underline-offset-4" data-testid="application-look-identity">
            <ShieldCheck className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
            Vérifier mon identité rassure les propriétaires
          </Link>
        )}
        {identityRecommended && !hideIdentityHint && !lookPhone && (
          <div
            className="rounded-lg p-3 flex items-start gap-2.5 mt-1"
            style={{
              backgroundColor: "hsl(40 33% 96%)",
              borderLeft: "3px solid hsl(153 42% 30%)",
            }}
          >
            <ShieldCheck className="h-4 w-4 text-primary mt-0.5 shrink-0" />
            <div className="space-y-1 flex-1">
              <p className="text-xs font-semibold text-foreground">
                Conseil, vérifiez votre identité pour être plus souvent retenu
              </p>
              <p className="text-xs text-muted-foreground">
                L'écusson « Identité vérifiée » rassure les propriétaires. Vous pouvez postuler dès maintenant et vérifier votre identité plus tard.
              </p>
              <Link to="/settings?section=security&src=application_modal" className="text-xs text-primary font-medium hover:underline inline-block mt-0.5">
                Vérifier mon identité (1 min) →
              </Link>
            </div>
          </div>
        )}

        <div className="grid grid-cols-[minmax(0,1fr)] md:grid-cols-[minmax(0,1fr)_220px] gap-4">
          {/* Left: message */}
          <div className="space-y-3">
            <label htmlFor="application-message" className={lookPhone ? "sr-only" : "text-sm font-medium"}>Votre message</label>
            {!almaDismissed && !lookPhone && (
              <AlmaBubble
                audience="sitter"
                variant="inline"
                loading={almaLoading}
                onDismiss={() => setAlmaDismissed(true)}
                actions={
                  <>
                    <Button
                      type="button"
                      size="sm"
                      className="h-auto min-h-[44px] whitespace-normal text-left"
                      onClick={() => void draftWithAlma()}
                      disabled={almaLoading}
                    >
                      Oui, écrire un brouillon
                    </Button>
                    <Button type="button" size="sm" variant="ghost" className="h-auto min-h-[44px] whitespace-normal text-left" onClick={() => setAlmaDismissed(true)}>
                      Non, je préfère écrire moi-même
                    </Button>
                  </>
                }
              >
                Je peux vous suggérer un début de lettre à partir de votre bio et de cette annonce. Vous gardez le contrôle.
              </AlmaBubble>
            )}
            {almaUsed && !almaDismissed && (
              <p className="text-[10px] font-medium text-primary/80 uppercase tracking-wider">Brouillon Alma, à personnaliser</p>
            )}
            <Textarea
              ref={textareaRef}
              id="application-message"
              value={message}
              onChange={(e) => {
                touchedRef.current = true;
                setOldTextKept(true);
                setMessage(e.target.value);
              }}
              rows={lookPhone ? 9 : 10}
              className={lookPhone ? "resize-none text-[17px] leading-relaxed" : "resize-none"}
              placeholder="Votre message de candidature..."
              aria-describedby="application-message-help"
            />
            {/* Lot RCH5 : le propriétaire choisit d'abord le candidat le plus proche (6 fois sur 7, base du 14/11/2026). */}
            {lookPhone && (
              <div className="flex flex-col gap-2" data-testid="application-look-ideas">
                <p className="m-0 text-[17px] font-semibold text-foreground">Ajoutez une phrase</p>
                <div className="flex flex-wrap gap-2">
                  {lookIdeas.map((idea) => (
                    <button key={idea.label} type="button" onClick={() => addIdea(idea.text)} className="inline-flex min-h-[46px] items-center rounded-xl border-[1.5px] border-dashed border-[#CFC4B3] bg-card px-3.5 text-[16px] font-semibold text-foreground">
                      + {idea.label}
                    </button>
                  ))}
                </div>
                {!almaUsed && (
                  <button type="button" onClick={() => void draftWithAlma()} disabled={almaLoading} className="flex min-h-[48px] w-fit items-center text-[17px] font-semibold text-primary underline underline-offset-4" data-testid="application-look-alma">
                    {almaLoading ? "Alma écrit…" : "Alma peut l'écrire avec vous"}
                  </button>
                )}
              </div>
            )}
            {showFirstTip && (
              <AlmaTipLine testId="alma-first-application" action={
                <button type="button" onClick={() => addIdea(question)} className="flex min-h-11 items-center text-left font-semibold text-primary underline underline-offset-4">Ajouter ma question</button>
              }>
                Pas encore d'avis ? Des propriétaires choisissent des gardiens qui n'en ont aucun. Demandez à quoi ressemble une journée habituelle : votre question lancera la conversation.
              </AlmaTipLine>
            )}
            <p id="application-message-help" className={lookPhone ? "sr-only" : "text-xs text-muted-foreground"} data-testid="application-message-help">
              Présentez-vous, dites d'où vous venez, comment vous arrivez et à quelle date. Une rencontre avant la garde reste possible, si vous le souhaitez tous les deux.
            </p>
            {shouldWarnPricing(message, sitterInfo?.profile?.pro_status) && <PricingAuthorWarning />}
            {almaUsed && (
              <p className="text-xs text-muted-foreground">Brouillon Alma inséré, à personnaliser avant envoi.</p>
            )}
          </div>


          {/* Right: profile preview */}
          {sitterInfo && (lookPhone ? (node: React.ReactNode) => <LookFold id="apercu" title={`Ce ${queElide(ownerName)} verra`} sub="Votre photo, votre ville, votre expérience" last>{node}</LookFold> : (node: React.ReactNode) => node)(
            <div className="bg-accent/50 rounded-xl p-4 space-y-3 h-fit">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">
                Ce que le proprio verra
              </p>

              <div className="flex items-center gap-2.5">
                <Avatar className="h-11 w-11">
                  <AvatarImage src={p?.avatar_url} />
                  <AvatarFallback className="font-semibold bg-primary/10 text-primary">
                    {publicFirstName(p?.first_name).charAt(0) || "?"}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-medium text-sm">{publicFirstName(p?.first_name)}</span>
                    {p?.identity_verified && (
                      <Shield className="h-3.5 w-3.5 text-primary" />
                    )}
                  </div>
                  {p?.city && (
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> {p.city}
                    </span>
                  )}
                </div>
              </div>

              {/* Rating */}
              {sitterInfo.avgRating && (
                <div className="flex items-center gap-1.5 text-sm">
                  <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                  <span className="font-semibold">{sitterInfo.avgRating}</span>
                  <span className="text-xs text-muted-foreground">({sitterInfo.reviewCount} avis)</span>
                </div>
              )}

              {/* Experience */}
              {sitterInfo.sitterProfile?.experience_years && (
                <p className="text-xs text-muted-foreground">
                  {sitterInfo.sitterProfile.experience_years} d'expérience
                </p>
              )}

              {/* Badges */}
              {/* Badges, migration en cours */}

              {/* Mini gallery */}
              {sitterInfo.gallery.length > 0 && (
                <div className="grid grid-cols-2 gap-1 rounded-lg overflow-hidden">
                  {sitterInfo.gallery.slice(0, 4).map((g: any, i: number) => (
                    <img
                      key={i}
                      src={storageImageUrl(g.photo_url, { width: 310, height: 64 })}
                      alt=""
                      className="w-full h-16 object-cover"
                    />
                  ))}
                </div>
              )}

              {!sitterInfo.avgRating && sitterInfo.badgeCounts.length === 0 && (
                <p className="text-xs text-muted-foreground italic">
                  Complétez votre profil pour rassurer les propriétaires !
                </p>
              )}
            </div>
          )}
        </div>

        {reminders}
        {photo.node}

        {lookPhone ? (
          <div className="sticky bottom-0 -mx-5 border-t border-border bg-background px-5 pb-[calc(env(safe-area-inset-bottom)+14px)] pt-3">
            <Button onClick={handleSend} disabled={sending || !message.trim()} size="lg" className="w-full" {...pinceauProps("Envoyer ma candidature")}>
              {sending ? "Envoi..." : "Envoyer ma candidature"}
            </Button>
          </div>
        ) : (
        <div className="flex justify-end gap-2 mt-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
          <Button onClick={handleSend} disabled={sending || !message.trim()} className="gap-2">
            <Send className="h-4 w-4" />
            {sending ? "Envoi..." : "Envoyer ma candidature"}
          </Button>
        </div>
        )}
      </DialogContent>

      <AlertDialog open={unpersonalizedConfirmOpen} onOpenChange={setUnpersonalizedConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Un mot personnel fait la différence</AlertDialogTitle>
            <AlertDialogDescription>
              Ce message est le brouillon d'Alma tel quel. Les propriétaires choisissent d'abord une personne : une phrase personnelle augmente vos chances d'être choisi(e).
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                setUnpersonalizedConfirmOpen(false);
                setTimeout(() => textareaRef.current?.focus(), 50);
              }}
            >
              Personnaliser mon message
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setUnpersonalizedConfirmOpen(false);
                void doSend(true);
              }}
            >
              Envoyer quand même
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Dialog>
  );
};

export default ApplicationModal;
