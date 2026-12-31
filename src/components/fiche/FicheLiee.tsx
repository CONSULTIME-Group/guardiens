/**
 * Lot FP2 : relie la page d'une personne aux données déjà lues par la fiche publique.
 * Les règles sont dans lib/fiche/regles, les lectures dans lib/fiche/lecture, les écrans dans FicheMembre.
 */
import { lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearchParams, Link } from "@/lib/router-compat";
import { useAuth } from "@/contexts/AuthContext";
import { useViewerOwnerForAffinity } from "@/hooks/useViewerOwnerForAffinity";
import { useAffinityWithShadow } from "@/hooks/useAffinityWithShadow";
import type { AffinityOwnerInput, AffinitySitterInput } from "@/lib/affinityScore";
import type { PublicStamp } from "@/hooks/useKeysRewards";
import type { NearbySitter } from "@/components/profile/sitter/SitterV2Sections";
import type { PublicWishes } from "@/lib/welcome";
import type { HelpOffer } from "@/lib/profileSignals";
import { trackEvent } from "@/lib/analytics";
import { avatarImageUrl } from "@/lib/storageImage";
import { envPlaceLine, envLabel } from "@/lib/environments";
import { readerRole } from "@/lib/fiche/lecteur";
import { FREQUENCY_OPTIONS, MIN_STAY_DURATION_OPTIONS, NOTICE_OPTIONS, mobilityPublicLabel } from "@/lib/mobilityOptions";
import { guardExperienceLabel, homeFactLabel, listLabel, meetingPreferenceLabel, noticeDelayLabel, passionsOf, companionsLabel } from "@/lib/sitterProfileFacts";
import { lifestylePublicLabel } from "@/lib/sitterProfileV2";
import { travelZoneLabels } from "@/lib/travelZones";
import { EMPTY_HOME, readFicheHome, readPublicSitterGallery, readReceivedApplication, type HomePhoto } from "@/lib/fiche/lecture";
import { NO_NAME, TAB_ANCHORS, animalsSentence, canAsk, contactPlan, declaredMobility, firstQuestions, guardHighlights, isAroundLately, lowerFirst, pairName, distinctTastes, livesLine, memberSinceLabel, questionDraft, sentenceUpper, signupHref, sitHref, togetherRows, withChosen, type Question } from "@/lib/fiche/regles";
import FicheMembre, { YourPage, type FicheReview } from "@/components/fiche/FicheMembre";

const FicheEcrire = lazy(() => import("@/components/fiche/FicheEcrire"));

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface FicheLieeProps {
  id: string;
  firstName: string;
  city: string | null;
  place: string | null;
  department: string | null;
  profile: any;
  sitterProfile: any | null;
  ownerProfile: any | null;
  targetOwnerAffinity: any | null;
  targetPets: any[];
  viewerSitter: AffinitySitterInput | null;
  own: boolean;
  signedIn: boolean;
  /** Session rangée dans le navigateur, pas encore vérifiée : on n'invite pas un membre à s'inscrire. */
  hasSession: boolean;
  avatarUrl: string | null;
  heroDesktop: string;
  heroMobile: string;
  bio: string;
  motivation: string;
  /** Mot d'accueil du propriétaire, coordonnées retirées. */
  welcome: string;
  animals: string[];
  certifications: string[];
  helpOffer: HelpOffer;
  wishes: PublicWishes | null;
  gallery: HomePhoto[];
  galleryCount: number;
  reviews: FicheReview[];
  grade: { level: number; commune: string | null } | null;
  stamps: PublicStamp[];
  experiences: any[];
  completedSits: number;
  nearby: NearbySitter[];
  nearbyLabel: string;
  nearbyMore: { href: string; label: string } | null;
  heroCtaVisible: boolean;
  onOpenHeroPicker: () => void;
  onBecomeOwner: () => void;
  onBecomeSitter: () => void;
  proposeSit: ReactNode;
  report: ReactNode;
}

export default function FicheLiee(given: FicheLieeProps) {
  const o = { ...given, firstName: pairName(given.firstName.trim()) || NO_NAME };
  const auth = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const viewerId = auth?.user?.id ?? null;
  const role = readerRole(o.signedIn, auth?.activeRole);

  // Le serveur lit comme un visiteur ; un membre relit, avec les dates exactes.
  const { data: homeData } = useQuery({
    queryKey: ["fiche-home", o.id, o.signedIn ? "membre" : "visiteur"],
    staleTime: 60_000,
    queryFn: () => readFicheHome(o.id),
  });
  const home = homeData ?? EMPTY_HOME;
  const { data: openPhotos } = useQuery({
    queryKey: ["fiche-photos", o.id],
    enabled: !o.hasSession && o.galleryCount > 0,
    staleTime: 60_000,
    queryFn: () => readPublicSitterGallery(o.id),
  });
  const { data: application } = useQuery({
    queryKey: ["fiche-candidature", viewerId, o.id],
    enabled: !!viewerId && !o.own && !!o.sitterProfile,
    queryFn: () => readReceivedApplication(viewerId!, o.id),
  });

  const { owner: viewerOwner } = useViewerOwnerForAffinity();
  const asOwner = role === "owner" && !o.own && !!o.sitterProfile;
  const asSitter = role === "sitter" && !o.own && !!o.targetOwnerAffinity;
  const { full } = useAffinityWithShadow(
    asOwner ? viewerOwner : asSitter ? ({ ...o.targetOwnerAffinity, pets: o.targetPets } as AffinityOwnerInput) : null,
    asOwner ? (o.sitterProfile as AffinitySitterInput) : asSitter ? o.viewerSitter : null,
    { context: "public_profile_fiche", targetId: o.id, enabled: asOwner || asSitter },
  );

  // Anciennes adresses d'onglet : elles amènent à la bonne partie de la page.
  const anchor = TAB_ANCHORS[params.get("tab") ?? ""] ?? null;
  const ready = !!homeData;
  useEffect(() => {
    if (!anchor || !ready || window.location.hash) return;
    const t = setTimeout(() => document.getElementById(anchor)?.scrollIntoView({ block: "start" }), 200);
    return () => clearTimeout(t);
  }, [anchor, ready]);

  const sp = o.sitterProfile;
  const op = o.ownerProfile;
  const sitting = !!sp && o.profile?.role !== "owner";
  const petNames = home.pets.map((p) => p.name ?? "").filter(Boolean);
  const plan = contactPlan({
    own: o.own, signedIn: o.signedIn || o.hasSession, viewerRole: role,
    sits: sitting, owns: !!op, helps: o.helpOffer.offered, openSitId: home.sit?.id ?? null,
  });

  const tastes = distinctTastes([...(sp?.interests ?? []), ...(op?.interests ?? []), ...passionsOf(sp), ...passionsOf(op)].map((v: string) => v?.trim()).filter((v: string) => v && v !== "Autre")) as string[];
  const lovesParts = [
    tastes.length > 0 ? `Aime\u00a0: ${tastes.map((t) => t.toLowerCase()).join(", ")}.` : "",
    o.wishes?.dream ? `Rêve d'aller ${o.wishes.dream.charAt(0).toLowerCase()}${o.wishes.dream.slice(1)}.` : "",
  ].filter(Boolean);

  const texts = [o.motivation, o.welcome, o.bio].map((t) => (t ?? "").trim()).filter(Boolean);
  const bio = texts.filter((t, i) => !texts.some((u, j) => j !== i && (u.length > t.length || (u === t && j < i)) && u.includes(t)));

  const animals = o.animals.some((a) => a.toLowerCase() === "tous") ? "Tous les animaux" : sentenceUpper(o.animals.join(", ").toLowerCase()).replace(/\bnac\b/gi, "NAC");
  const facts = sitting ? [
    { label: "Expérience", text: o.animals.length === 0 ? guardExperienceLabel(sp.guard_experience) : "" },
    { label: "Lieux préférés", text: (sp.preferred_environments ?? []).map((e: string) => envLabel(e)).join(", ") },
    { label: "Où garder", text: travelZoneLabels(sp.travel_zones).join(", ") },
    { label: "Durée des gardes", text: mobilityPublicLabel(MIN_STAY_DURATION_OPTIONS, declaredMobility("min_stay_duration", sp.min_stay_duration)) },
    { label: "Rythme", text: mobilityPublicLabel(FREQUENCY_OPTIONS, declaredMobility("preferred_frequency", sp.preferred_frequency)) },
    { label: "Délai pour prévenir", text: declaredMobility("min_notice", sp.min_notice) ? noticeDelayLabel(NOTICE_OPTIONS.find((n) => n.value === sp.min_notice)?.label) : "" },
    { label: "Avant la garde", text: meetingPreferenceLabel(sp.meeting_preference) },
    { label: "Se déplace", text: o.wishes?.travel || (sp.has_vehicle ? "En voiture" : "") },
    { label: "Langues", text: listLabel(sp.languages, ["Autre"]) },
    { label: "Cadre de vie", text: home.pets.length + home.photos.length === 0 ? envPlaceLine(op?.environments ?? []) ?? "" : "" },
    { label: "À la maison", text: homeFactLabel(sp.own_animals, null) },
    { label: "Vient avec", text: companionsLabel(sp) },
  ].map((f) => ({ label: f.label, text: f.text ?? "" })).filter((f) => f.text) : [];

  const highlights = sitting ? guardHighlights({
    animals: o.animals, experience: guardExperienceLabel(sp.guard_experience), presence: sp.work_during_sit,
    lifestyle: (sp.lifestyle ?? []).map(lifestylePublicLabel).map((l: string, i: number) => (i === 0 ? l : lowerFirst(l))).join(", "), skills: [...(sp.competences ?? []), ...(sp.special_animal_skills ?? [])],
  }) : [];
  const together = togetherRows({ openSit: !!home.sit, petNames, sits: sitting, animals, help: o.helpOffer.categories.map((c) => c.label), helpOffered: o.helpOffer.offered, tastes });

  const chosen = params.get("question");
  const questions = withChosen(canAsk(plan)
    ? firstQuestions({
        firstName: o.firstName, petNames,
        sits: sitting, owns: !!op && !home.sit && home.pets.length > 0,
        walks: /chien|balad|promen|randonn|march/i.test([...tastes, ...o.animals].join(" ")),
        experienced: o.completedSits > 0 || o.experiences.length > 0, readerIsSitter: role === "sitter",
      })
    : [], chosen);

  const around = home.around ?? isAroundLately(o.profile?.last_seen_at);
  const sum = o.reviews.reduce((s, r) => s + (Number(r.overall_rating) || 0), 0);
  const signupTo = signupHref(o.id);

  const write = async (q: Question | null) => {
    if (plan.kind === "own" || plan.kind === "signup" || plan.kind === "sit" || !ready) return;
    if (plan.kind === "become_owner") return o.onBecomeOwner();
    if (plan.kind === "become_sitter") return o.onBecomeSitter();
    void trackEvent("fiche_question_clicked", { source: "public_profile", metadata: { profile: o.id, question: q?.key ?? "bouton", plan: plan.kind } });
    const { startConversation } = await import("@/lib/conversation");
    const { conversationId, error } = await startConversation({
      otherUserId: o.id,
      context: plan.kind === "help" ? "helper_inquiry" : plan.kind === "pitch" ? "owner_pitch" : "sitter_inquiry",
    });
    if (conversationId) {
      navigate(`/messages?c=${conversationId}${q ? `&draft=${encodeURIComponent(questionDraft(o.firstName, q))}&choisie=1` : ""}`);
      return;
    }
    const { toast } = await import("sonner");
    toast.error(error?.includes("propositions spontanées")
      ? `${sentenceUpper(o.firstName)} reçoit les messages par ses annonces. Ajoutez sa page à vos favoris pour la retrouver.`
      : "Impossible d'ouvrir la conversation. Réessayez dans un instant.");
  };

  // Retour d'inscription avec une question choisie : la fenêtre s'ouvre, la question est en tête.
  const [writing, setWriting] = useState(false);
  const [opened, setOpened] = useState(false);
  const openWrite = () => { setOpened(true); setWriting(true); };
  const resume = !!chosen && o.signedIn && ready && canAsk(plan) && around;
  useEffect(() => { if (resume) { setOpened(true); setWriting(true); } }, [resume]);
  const asks = canAsk(plan) && around && questions.length > 0;
  const askHref = (q: Question) => (plan.kind === "signup" ? signupHref(o.id, q.key) : null);

  const barLabel = application ? "Répondre" : "Écrire";
  const barCls = "inline-flex min-h-12 items-center rounded-full bg-primary px-[22px] font-medium text-primary-foreground";
  return (
    <>
      <FicheMembre
        id={o.id} firstName={o.firstName} city={o.city} lives={livesLine(o.place, o.department, petNames)}
        avatarUrl={o.avatarUrl} heroDesktop={o.heroDesktop} heroMobile={o.heroMobile} own={o.own} signedIn={o.signedIn}
        plan={plan} signupTo={signupTo} onWrite={(q) => void write(q)}
        onAsk={askHref} onOpenWrite={openWrite} onOpenHeroPicker={o.onOpenHeroPicker}
        identityVerified={!!o.profile?.identity_verified}
        rating={{ avg: o.reviews.length ? Math.round((sum / o.reviews.length) * 10) / 10 : 0, count: o.reviews.length }}
        grade={o.grade} available={sitting && !!sp.is_available} certifications={o.certifications}
        since={memberSinceLabel(o.profile?.created_at)} bio={bio} loves={lovesParts.join(" ")}
        home={home} homeLine={envPlaceLine(op?.environments ?? []) ?? ""}
        sits={sitting} keeps={animalsSentence(o.animals)} highlights={highlights} facts={facts}
        sitterPhotos={o.hasSession ? o.gallery.slice(0, 12) : openPhotos ?? []}
        lockedPhotos={!o.hasSession && (openPhotos?.length ?? 0) === 0 ? o.galleryCount : 0}
        together={together}
        reviews={o.reviews} stamps={o.stamps} experiences={o.experiences}
        questions={questions} around={around}
        nearby={o.nearby} nearbyLabel={o.nearbyLabel} nearbyMore={o.nearbyMore}
        affinity={full ? { result: full, displayScore: full.score } : null} application={application ?? null}
        proposeSit={o.proposeSit} report={o.report}
      />
      {opened && <Suspense fallback={null}><FicheEcrire firstName={o.firstName} open={writing} onOpenChange={setWriting} signedIn={plan.kind !== "signup"} questions={questions} proposals={together} onAsk={askHref} onWrite={(q) => void write(q)} /></Suspense>}
      {!o.signedIn && !o.hasSession && <YourPage to="/inscription" />}
      {!o.own && !o.heroCtaVisible && (
        <div data-sitter-sticky-bar className="fixed inset-x-0 bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px))] z-40 flex items-center gap-3 border-t border-border bg-card px-4 pb-[calc(12px+env(safe-area-inset-bottom))] pt-3 lg:hidden">
          {o.avatarUrl && <img src={avatarImageUrl(o.avatarUrl, 88)} alt="" width={44} height={44} className="h-11 w-11 rounded-full object-cover" />}
          <span className="min-w-0 flex-1 truncate text-[18px] font-semibold">{sentenceUpper(o.firstName)}</span>
          {application ? <Link to={`/candidatures/${application.id}`} className={barCls}>{barLabel}</Link>
            : plan.kind === "sit" && home.sit ? <Link to={sitHref(home.sit)} className={barCls}>Voir l'annonce</Link>
            : asks ? <button type="button" className={barCls} onClick={openWrite}>{barLabel}</button>
            : plan.kind === "signup" ? <Link to={signupTo} className={barCls}>{barLabel}</Link>
              : <button type="button" className={barCls} onClick={() => void write(null)}>{barLabel}</button>}
        </div>
      )}
    </>
  );
}
