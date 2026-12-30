import { useState, useCallback, useEffect, useRef, useMemo } from "react";
import { useSearchParams } from "@/lib/router-compat";
import { useTranslation } from "@/i18n/react";
import { ArrowRight, Check, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import FormerReferences from "@/components/profile/FormerReferences";
import StepIdentity from "@/components/profile/StepIdentity";
import StepSitterProfile from "@/components/profile/StepSitterProfile";
import StepExperience from "@/components/profile/StepExperience";
import StepMobility from "@/components/profile/StepMobility";
import StepPreferences from "@/components/profile/StepPreferences";
import StepSkills from "@/components/profile/StepSkills";
import SitterGallery from "@/components/profile/SitterGallery";
import ExternalExperiences from "@/components/profile/ExternalExperiences";
import VolunteerAvailabilityBlock from "@/components/profile/VolunteerAvailabilityBlock";

import ProfileSidebar, { type SidebarSection } from "@/components/profile/ProfileSidebar";
import ProfileSkeleton from "@/components/profile/ProfileSkeleton";
import ChipSelect from "@/components/profile/ChipSelect";
import FieldRole from "@/components/profile/FieldRole";
import { SPECIAL_ANIMAL_SKILLS_OPTIONS } from "@/lib/profileMatchingOptions";
import { SITTER_SCORE_GROUP } from "@/lib/profileScoreGroups";
import ScoreBreakdown, { SCORE_GROUP_ORDER, type MatchSignal, type ScoreCriterion, type ScoreGroup, type ScoreGroupId } from "@/components/profile/ScoreBreakdown";

import { useSitterProfile, type SitterProfileData } from "@/hooks/useSitterProfile";
import { useUnsavedChanges } from "@/hooks/useUnsavedChanges";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import PageMeta from "@/components/PageMeta";
import FillSavoirFaireBanner from "@/components/profile/FillSavoirFaireBanner";
import ProfileProgressStrip from "@/components/profile/ProfileProgressStrip";
import TrustProfile from "@/components/profile/TrustProfile";
import SitterAffinityBanner from "@/components/matching/SitterAffinityBanner";
import { isRadiusDeclared } from "@/lib/searchRadius";
import { computeSitterCompletion } from "@/lib/profileCompletion";
import { OwnerProfileSummary, ProfileSectionHeader } from "@/components/look/OwnerProfileSummary";
import { useIsMobile } from "@/hooks/use-mobile";
import { isLookOn } from "@/lib/lookPreview";
import { trackProfileSaved } from "@/lib/profileSaved";

const SECTIONS_BASE: Array<{ id: string; num: number; optional?: boolean }> = [
  { id: "identity", num: 1 },
  { id: "sitter", num: 2 },
  { id: "experience", num: 3 },
  { id: "mobility", num: 4 },
  { id: "gallery", num: 5, optional: true },
  { id: "experiences", num: 6, optional: true },
  { id: "skills", num: 7 },
];

/**
 * Critère de score étendu : inclut la section où l'utilisateur peut le compléter.
 * Source UNIQUE de vérité, la jauge %, les sections « Complété ✓ » et les labels
 * « → champ manquant » dérivent tous de la même liste.
 */
type ScoredCriterion = ScoreCriterion & { section: string; kind: "essential" | "bonus" };

function sectionComplete(sectionId: string, criteria: ScoredCriterion[]): boolean {
  const essentialsForSection = criteria.filter(c => c.section === sectionId && c.kind === "essential");
  // Une section sans critère du barème (Mobilité depuis le 30/08/2026) n'a
  // plus rien à réclamer : elle est considérée comme faite.
  if (essentialsForSection.length === 0) {
    return criteria.filter(c => c.section === sectionId).every(c => c.ok);
  }
  return essentialsForSection.every(c => c.ok);
}

function missingLabelsFor(sectionId: string, criteria: ScoredCriterion[]): string[] {
  return criteria.filter(c => c.section === sectionId && !c.ok).map(c => c.label);
}

type ProfileDraft<T> = {
  updatedAt: string;
  values: Partial<T>;
};

const SECTION_PARAM_MAP: Record<string, string> = {
  identite: "identity",
  profil: "sitter",
  experience: "experience",
  competences: "skills",
  // Lot E1 : adresse unique des savoir-faire pour les deux rôles.
  "savoir-faire": "skills",
  skills: "skills",
  mobilite: "mobility",
  galerie: "gallery",
};

const SitterProfile = () => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const tp = (k: string, opts?: any) => t(`profile_page.${k}`, opts) as string;
  const SECTIONS_META = useMemo(
    () => SECTIONS_BASE.map(s => ({
      ...s,
      label: tp(`sitter_sections.${s.id}.label`),
      subtitle: tp(`sitter_sections.${s.id}.subtitle`),
    })),
    [t]
  );
  const [searchParams, setSearchParams] = useSearchParams();
  // Lot LIS16 (14/12/2026, revue de tous les écrans au téléphone) : 2,8 écrans mesurés ; au
  // téléphone avec l'allure, un sommaire puis une rubrique par écran (?section=…), comme le profil
  // propriétaire (lot LIS6).
  const lookPhone = useIsMobile() && isLookOn();
  const summaryMode = lookPhone && !searchParams.get("section") && !searchParams.get("focus");
  const {
    data, pastAnimals, loading, saving, completion, lastSyncedAt,
    saveStep, addPastAnimal, removePastAnimal, uploadAvatar,
    loadError, reload, emailVerified, hasFirstActivity,
  } = useSitterProfile();

  const [localData, setLocalData] = useState<Partial<SitterProfileData>>({});
  const [activeSection, setActiveSection] = useState("identity");
  const [isFounder, setIsFounder] = useState(false);
  const [galleryCount, setGalleryCount] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const draftKey = user ? `guardiens_sitter_profile_draft_${user.id}` : null;
  const draftHydratedRef = useRef(false);
  const lastAppliedFocusRef = useRef<string | null>(null);
  const lastAppliedSectionRef = useRef<string | null>(null);

  // Handle focus=postal_code and section= query params.
  // Réagit aussi aux changements d'URL (back/forward, ouverture en nouvel
  // onglet avec un section= différent) via comparaison de valeur, et non un
  // simple verrou booléen.
  useEffect(() => {
    if (loading) return;
    const focus = searchParams.get("focus");
    const section = searchParams.get("section");

    if (focus === "postal_code" && lastAppliedFocusRef.current !== focus) {
      lastAppliedFocusRef.current = focus;
      setActiveSection("identity");
      setTimeout(() => {
        const el = document.querySelector<HTMLInputElement>('[name="postal_code"], [data-field="postal_code"]');
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          el.focus();
          el.classList.add("ring-2", "ring-primary");
          setTimeout(() => el.classList.remove("ring-2", "ring-primary"), 3000);
        }
      }, 500);
    } else if (focus === "bio" && lastAppliedFocusRef.current !== focus) {
      // Lot ANNUL1 : l'étape « Écrire votre bio » du tableau de bord mène au
      // champ Bio, qui vit dans l'onglet Identité.
      lastAppliedFocusRef.current = focus;
      setActiveSection("identity");
      setTimeout(() => {
        const el = document.getElementById("bio") as HTMLTextAreaElement | null;
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          el.focus();
          el.classList.add("ring-2", "ring-primary");
          setTimeout(() => el.classList.remove("ring-2", "ring-primary"), 3000);
        }
      }, 500);
    } else if (focus === "interests" && lastAppliedFocusRef.current !== focus) {
      lastAppliedFocusRef.current = focus;
      setActiveSection("sitter");
      setTimeout(() => {
        const el = document.querySelector<HTMLElement>('[data-field="interests"]');
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          el.classList.add("ring-2", "ring-primary", "rounded-xl");
          setTimeout(() => el.classList.remove("ring-2", "ring-primary", "rounded-xl"), 3000);
        }
      }, 500);
    } else if ((focus === "trips" || focus === "presence") && lastAppliedFocusRef.current !== focus) {
      // Lot SC4 : liens des relances (tableau de bord, emails) vers une
      // question du bloc « Pendant la garde ».
      lastAppliedFocusRef.current = focus;
      setActiveSection("sitter");
      setTimeout(() => {
        const el = document.querySelector<HTMLElement>(`[data-field="${focus}"]`);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          el.classList.add("ring-2", "ring-primary", "rounded-xl");
          setTimeout(() => el.classList.remove("ring-2", "ring-primary", "rounded-xl"), 3000);
        }
      }, 500);
    } else if (focus === "availability" && lastAppliedFocusRef.current !== focus) {
      // Lot M2 : bouton « Dispo » de la barre basse, interrupteur « Je suis disponible ».
      lastAppliedFocusRef.current = focus;
      setActiveSection("sitter");
      setTimeout(() => {
        const el = document.getElementById("is-available-switch")?.closest<HTMLElement>("div.rounded-lg");
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          el.classList.add("ring-2", "ring-primary");
          setTimeout(() => el.classList.remove("ring-2", "ring-primary"), 3000);
        }
      }, 500);
    } else if (section && (SECTION_PARAM_MAP[section] || SECTIONS_BASE.some((s) => s.id === section)) && lastAppliedSectionRef.current !== section) {
      lastAppliedSectionRef.current = section;
      const mapped = SECTION_PARAM_MAP[section] ?? section;
      setActiveSection(mapped);
      setTimeout(() => {
        const contentEl = document.querySelector(".bg-card.rounded-xl");
        contentEl?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 300);
    }

    // Reset des refs si le param disparaît, pour réautoriser une future application.
    if (!focus) lastAppliedFocusRef.current = null;
    if (!section) lastAppliedSectionRef.current = null;
  }, [loading, searchParams]);

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("is_founder, created_at").eq("id", user.id).single().then(({ data: p }) => {
      if (p) {
        const created = p.created_at ? new Date(p.created_at) : new Date();
        setIsFounder(p.is_founder || created < new Date("2026-09-30T00:00:00Z"));
      }
    });
    supabase.from("sitter_gallery").select("id", { count: "exact", head: true }).eq("user_id", user.id).then(({ count }) => {
      setGalleryCount(count ?? 0);
    });
  }, [user]);

  useEffect(() => {
    if (!draftKey || loading || draftHydratedRef.current) return;
    draftHydratedRef.current = true;

    const rawDraft = localStorage.getItem(draftKey);
    if (!rawDraft) return;

    try {
      const parsedDraft = JSON.parse(rawDraft) as ProfileDraft<SitterProfileData>;
      if (!parsedDraft || typeof parsedDraft !== "object" || !("values" in parsedDraft) || !("updatedAt" in parsedDraft)) {
        localStorage.removeItem(draftKey);
        return;
      }

      if (lastSyncedAt && new Date(parsedDraft.updatedAt).getTime() <= new Date(lastSyncedAt).getTime()) {
        localStorage.removeItem(draftKey);
        return;
      }

      if (Object.keys(parsedDraft.values).length > 0) {
        setLocalData(parsedDraft.values);
        setDirty(true);
      }
    } catch {
      localStorage.removeItem(draftKey);
    }
  }, [draftKey, lastSyncedAt, loading]);

  useEffect(() => {
    if (!draftKey) return;
    if (Object.keys(localData).length > 0) {
      const draft: ProfileDraft<SitterProfileData> = {
        values: localData,
        updatedAt: new Date().toISOString(),
      };
      localStorage.setItem(draftKey, JSON.stringify(draft));
    } else {
      localStorage.removeItem(draftKey);
    }
  }, [draftKey, localData]);

  useEffect(() => {
    if (Object.keys(localData).length === 0) {
      setDirty(false);
    }
  }, [localData]);

  const mergedData = { ...data, ...localData } as SitterProfileData;

  const handleChange = useCallback((partial: Partial<SitterProfileData>) => {
    setLocalData(prev => ({ ...prev, ...partial }));
    setDirty(true);
    setSaved(false);
    setSaveError(false);
  }, []);

  // La contrainte de longueur de la motivation vit au niveau du champ (StepIdentity,
  // indication sous la zone de texte) et à la publication (src/lib/motivation.ts) :
  // elle ne bloque jamais l'enregistrement des autres champs de la page.
  const canSave = !saving && dirty;

  const handleSave = useCallback(async (): Promise<boolean> => {
    if (Object.keys(localData).length === 0) return true;

    // Snapshot AVANT save : la section Mobilité était-elle déjà complète ?
    // (si oui, on ne re-toaste pas inutilement à chaque clic)
    // 30 est le marqueur de silence (ancien défaut de colonne) : pas une réponse.
    const mobilityWasComplete = isRadiusDeclared(data.geographic_radius);

    const success = await saveStep(localData);
    setSaveError(!success);
    if (!success) return false;
    trackProfileSaved("sitter", activeSection, localData);

    // Track cp_recovered event when postal_code was saved via email relance
    if (
      "postal_code" in localData &&
      localData.postal_code &&
      searchParams.get("focus") === "postal_code" &&
      user
    ) {
      supabase.from("analytics_events").insert({
        user_id: user.id,
        event_type: "cp_recovered",
        source: "email_relance",
      }).then(() => {});
    }

    // Toast de confirmation spécifique à l'étape Mobilité (étape 4) :
    // déclenché uniquement si la section devient complète suite à ce save.
    if (activeSection === "mobility") {
      const merged = { ...data, ...localData } as SitterProfileData;
      const mobilityNowComplete = isRadiusDeclared(merged.geographic_radius);
      if (mobilityNowComplete && !mobilityWasComplete) {
        toast({
          title: tp("mobility_toast_title"),
          description: tp("mobility_toast_desc"),
        });
      }
    }

    setLocalData({});
    setDirty(false);
    setSaved(true);
    if (draftKey) localStorage.removeItem(draftKey);
    return true;
  }, [activeSection, data, draftKey, localData, saveStep, searchParams, user]);

  // Lot LIS16 : retour au sommaire après enregistrement des changements en cours.
  const backToSummary = async () => {
    if (dirty && !(await handleSave())) return;
    setSearchParams({});
    if (typeof window !== "undefined") window.scrollTo({ top: 0 });
  };

  const handleUploadAvatar = useCallback(async (file: File) => {
    const url = await uploadAvatar(file);
    if (!url) return null;

    setLocalData(prev => {
      if (!("avatar_url" in prev)) return prev;
      const next = { ...prev };
      delete next.avatar_url;
      return next;
    });
    setSaved(true);
    return url;
  }, [uploadAvatar]);

  // Source UNIQUE pour la jauge ET la sidebar : le barème partagé de
  // src/lib/profileCompletion.ts (miroir du SQL `calculate_profile_completion`).
  // Aucun barème local, la page ne fait qu'habiller les items du module.
  // Le rayon d'intervention reste éditable en section Mobilité, il ne rapporte
  // simplement plus de points depuis le barème du 30/08/2026.
  const completionResult = computeSitterCompletion({
    role: "sitter",
    first_name: mergedData.first_name,
    postal_code: mergedData.postal_code,
    city: mergedData.city,
    country: mergedData.country,
    avatar_url: mergedData.avatar_url || user?.avatarUrl,
    bio: mergedData.bio,
    identity_verified: !!user?.identityVerified,
    competences: mergedData.competences,
    lifestyle: mergedData.lifestyle,
    geographic_radius: mergedData.geographic_radius,
    interests: mergedData.interests,
    languages: mergedData.languages,
    life_pace: mergedData.life_pace,
    animal_types: mergedData.animal_types,
    sitter_gallery_count: galleryCount,
  });

  /**
   * Habillage local : section du formulaire, nature (pour la barre latérale),
   * groupe du panneau (lot SC1 : rassure, affine vos matchs, entraide) et
   * libellé traduit.
   */
  const SITTER_ITEM_META: Record<string, { section: string; kind: "essential" | "bonus"; labelKey: string; hint?: string }> = {
    location: { section: "identity", kind: "essential", labelKey: "criteria.name_postal" },
    avatar: { section: "identity", kind: "essential", labelKey: "criteria.avatar", hint: tp("hints.add_avatar_identity") },
    competences: { section: "skills", kind: "essential", labelKey: "criteria.skill", hint: tp("hints.tab_skills") },
    lifestyle: { section: "sitter", kind: "essential", labelKey: "criteria.lifestyle", hint: tp("hints.tab_sitter") },
    bio: { section: "identity", kind: "bonus", labelKey: "criteria.bio_50", hint: tp("hints.chars_50", { count: mergedData.bio?.length ?? 0 }) },
    affinity: { section: "sitter", kind: "bonus", labelKey: "criteria.affinity_sitter" },
    gallery: { section: "gallery", kind: "bonus", labelKey: "criteria.sitter_gallery_one", hint: tp("hints.tab_gallery") },
    identity: { section: "_score", kind: "bonus", labelKey: "criteria.identity_verified", hint: tp("hints.settings_verif") },
  };

  const scoredCriteria: (ScoredCriterion & { group: ScoreGroupId })[] = completionResult.items.map(item => {
    const meta = SITTER_ITEM_META[item.key];
    return {
      section: meta.section,
      kind: meta.kind,
      group: SITTER_SCORE_GROUP[item.key],
      label: tp(meta.labelKey),
      points: item.points,
      ok: item.ok,
      hint: meta.hint ?? item.hint,
    };
  });

  const sitterGroups: ScoreGroup[] = SCORE_GROUP_ORDER.map(id => ({
    id,
    title: tp(`score_groups.${id}`),
    criteria: scoredCriteria.filter(c => c.group === id),
  }));
  // Réponses hors jauge que le calcul d'affinité pèse double (score.ts :
  // présence et véhicule, poids 2). Elles se lisent dans le groupe « match ».
  const sitterMatchSignals: MatchSignal[] = [
    { label: tp("match_signals.presence"), effect: tp("match_signals.weighs_double"), ok: !!mergedData.work_during_sit },
    { label: tp("match_signals.trips"), effect: tp("match_signals.weighs_double_car"), ok: mergedData.has_vehicle === true || mergedData.has_vehicle === false },
  ];
  const liveScore = completionResult.score;

  const sidebarSections: SidebarSection[] = SECTIONS_META.map(s => {
    const labels = missingLabelsFor(s.id, scoredCriteria);
    return {
      ...s,
      complete: s.optional ? false : sectionComplete(s.id, scoredCriteria),
      missingCount: s.optional ? 0 : labels.length,
      missingLabels: s.optional ? [] : labels,
    };
  });

  const totalRemaining = sidebarSections
    .filter(s => !s.optional && !s.complete)
    .reduce((sum, s) => sum + s.missingCount, 0);

  // Avertit l'utilisateur s'il quitte la page avec des modifications non sauvegardées.
  useUnsavedChanges(dirty);

  // Section suivante (pour le bouton « Suivant »).
  const currentIndex = SECTIONS_META.findIndex(s => s.id === activeSection);
  const nextSection = SECTIONS_META[currentIndex + 1];

  if (loading) {
    return <ProfileSkeleton />;
  }

  if (loadError) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-card border border-border rounded-2xl p-6 text-center space-y-4">
          <h2 className="font-heading text-xl font-semibold">Profil indisponible</h2>
          <p className="text-sm text-muted-foreground">{loadError}</p>
          <Button onClick={() => reload()}>Réessayer</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <PageMeta title={tp("sitter_meta_title")} description={tp("sitter_meta_description")} noindex />

      <div className="p-4 sm:p-6 md:p-10 max-w-5xl mx-auto">
        {!lookPhone && <h1 className="sr-only">Mon profil gardien</h1>}
        {summaryMode ? (
          <OwnerProfileSummary
            role="sitter"
            firstName={mergedData.first_name}
            city={mergedData.city}
            avatarUrl={mergedData.avatar_url || user?.avatarUrl}
            onSavePhoto={handleUploadAvatar}
            score={liveScore}
            sections={sidebarSections.map((s) => ({ id: s.id, complete: s.complete, optional: s.optional, missingLabels: s.missingLabels })) as never}
            petNames={[]}
            galleryCount={galleryCount}
            identityVerified={!!user?.identityVerified}
            publicUrl={user ? `/gardiens/${user.id}` : "#"}
            onOpen={(id) => setSearchParams({ section: id })}
          />
        ) : (
        <div className="flex flex-col lg:flex-row gap-4 md:gap-8">
          {/* Left sidebar */}
          {!lookPhone && (
          <ProfileSidebar
            firstName={mergedData.first_name}
            city={mergedData.city}
            avatarUrl={mergedData.avatar_url || user?.avatarUrl}
            onSavePhoto={handleUploadAvatar}
            completion={liveScore}
            sections={sidebarSections}
            activeSection={activeSection}
            dirtySection={dirty ? activeSection : undefined}
            onSectionClick={(id) => {
              setActiveSection(id);
              // Scroll vers le contenu correspondant, utile sur mobile et quand
              // la sidebar est sticky : l'utilisateur voit immédiatement le
              // bloc de formulaire visé (ex: Mobilité & Rayon).
              requestAnimationFrame(() => {
                const el = document.getElementById("profile-section-content");
                if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
              });
            }}
            publicProfileUrl={user ? `/gardiens/${user.id}` : "#"}
            role="sitter"
            missingScoreItems={scoredCriteria
              .filter(c => !c.ok && c.points > 0)
              .map(c => ({ key: c.label, label: c.label, points: c.points, hint: c.hint }))}
            isFounder={isFounder}
            scoreBreakdown={
              <ScoreBreakdown
                role="sitter"
                total={liveScore}
                savedTotal={completion}
                isDirty={dirty}
                onReset={() => {
                  setLocalData({});
                  setDirty(false);
                  setSaved(false);
                  if (draftKey) localStorage.removeItem(draftKey);
                }}
                groups={sitterGroups}
                matchSignals={sitterMatchSignals}
                footnote={tp("score_footnote_sitter")}
              />
            }
            trustSlot={
              <TrustProfile
                emailVerified={emailVerified}
                identityVerified={!!user?.identityVerified}
                hasAvatar={!!(mergedData.avatar_url || user?.avatarUrl)}
                profileCompletion={liveScore}
                hasFirstActivity={hasFirstActivity}
                role="sitter"
              />
            }
          />
          )}

          {/* Right content */}
          <div className="flex-1 min-w-0 pb-56 md:pb-32">
            {lookPhone && <ProfileSectionHeader role="sitter" id={activeSection} onBack={() => void backToSummary()} />}
            {!lookPhone && <FillSavoirFaireBanner />}
            <div id="profile-section-content" className="bg-card rounded-2xl border border-border p-5 md:p-8 scroll-mt-24">
              {activeSection === "identity" && (
                <>
                  <StepIdentity data={mergedData} onChange={handleChange} onUploadAvatar={handleUploadAvatar} />
                  <FormerReferences references={mergedData.references_text} bio={mergedData.bio} onAdd={(bio) => handleChange({ bio })} />
                </>
              )}
              {activeSection === "sitter" && (
                <>
                  <SitterAffinityBanner context="profile_sitter_section" editHref="/profile?section=sitter" className="mb-6" />
                  <StepSitterProfile data={mergedData} onChange={handleChange} />
                  <div className="mt-8 pt-8 border-t border-border">
                    <StepPreferences data={mergedData} onChange={handleChange} />
                  </div>
                </>
              )}
              {activeSection === "experience" && (
                <StepExperience
                  data={mergedData}
                  pastAnimals={pastAnimals}
                  onChange={handleChange}
                  onAddAnimal={addPastAnimal}
                  onRemoveAnimal={removePastAnimal}
                />
              )}
              {activeSection === "mobility" && (
                <StepMobility data={mergedData} onChange={handleChange} />
              )}
              {activeSection === "gallery" && <SitterGallery />}
              {activeSection === "experiences" && <ExternalExperiences />}
              {activeSection === "skills" && (
                <>
                  <StepSkills
                    skillCategories={mergedData.skill_categories || []}
                    availableForHelp={mergedData.available_for_help || false}
                    helpsWith={mergedData.helps_with || ""}
                    competences={mergedData.competences || []}
                    proSpecialty={mergedData.pro_specialty || ""}
                    certifications={mergedData.certifications || []}
                    onChange={(partial) => handleChange(partial as any)}
                  />
                  {/* Lot SC1 : les compétences pointues avec les animaux
                      rejoignent le Savoir-faire (venues de Profil gardien). */}
                  <section className="mt-8 pt-8 border-t border-border space-y-2" aria-labelledby="lbl-special-animal-skills" data-block="competences-pointues">
                    <h3 id="lbl-special-animal-skills" className="font-heading text-lg font-semibold">Compétences pointues avec les animaux</h3>
                    <p className="text-sm text-muted-foreground">
                      Traitements, animaux âgés, comportements particuliers : ce qui rassure le propriétaire d'un animal qui demande un soin précis.
                    </p>
                    <ChipSelect
                      options={SPECIAL_ANIMAL_SKILLS_OPTIONS}
                      selected={mergedData.special_animal_skills}
                      onChange={v => handleChange({ special_animal_skills: v })}
                      ariaLabelledBy="lbl-special-animal-skills"
                    />
                    <FieldRole roles={["match", "public"]} />
                  </section>
                  <VolunteerAvailabilityBlock
                    userId={user?.id}
                    postalCode={mergedData.postal_code}
                    activeRole="sitter"
                  />
                </>
              )}


              {/* Bouton « Suivant », auto-sauvegarde puis avance. */}
              {nextSection && !lookPhone && (
                <div className="mt-8 pt-6 border-t border-border flex justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    className="gap-2 text-muted-foreground hover:text-foreground"
                    disabled={saving || (dirty && !canSave)}
                    onClick={async () => {
                      if (dirty && canSave) await handleSave();
                      setActiveSection(nextSection.id);
                      requestAnimationFrame(() => {
                        document.getElementById("profile-section-content")?.scrollIntoView({ behavior: "smooth", block: "start" });
                      });
                    }}
                  >
                    {tp("next", { label: nextSection.label })}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
        )}
      </div>

      {/* Sticky save bar, desktop : ne s'affiche que si modifications en cours, et démarre après la sidebar (256px). */}
      {!summaryMode && (!lookPhone || dirty || saving || saved) && (
      <TooltipProvider delayDuration={200}>
        <div className={`fixed left-0 right-0 z-40 bg-background/95 backdrop-blur-sm border-t border-border bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px))] md:bottom-[var(--cookie-banner-h,0px)] md:left-64 before:pointer-events-none before:content-[''] before:absolute before:left-0 before:right-0 before:-top-6 before:h-6 before:bg-gradient-to-t before:from-background before:to-transparent ${(!dirty && !saving && !saved) ? "md:hidden" : ""}`}>
          {!lookPhone && (
          <ProfileProgressStrip
            completion={liveScore}
            nextIncomplete={(() => {
              const next = sidebarSections.find(s => !s.optional && !s.complete);
              return next ? { id: next.id, label: next.label, missingCount: next.missingCount } : undefined;
            })()}
            totalRemaining={totalRemaining}
            missingScoreItems={scoredCriteria
              .filter(c => !c.ok && c.points > 0)
              .map(c => ({ key: c.label, label: c.label, points: c.points }))}
            onJumpToSection={(id) => {
              setActiveSection(id);
              requestAnimationFrame(() => {
                document.getElementById("profile-section-content")?.scrollIntoView({ behavior: "smooth", block: "start" });
              });
            }}
          />
          )}
          <div className={`py-3 px-4 md:py-4 md:px-6 flex flex-col gap-2 ${(!dirty && !saving && !saved) ? "hidden md:flex" : ""}`} style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
          <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground" aria-live="polite">
            {saved && !dirty ? (
              <span className="inline-flex items-center gap-1 text-primary">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> {tp("saved")}
              </span>
            ) : saveError && dirty ? (
              <span role="alert" className="text-destructive">{tp("save_error")}</span>
            ) : dirty ? (
              tp("dirty")
            ) : null}
          </p>
          <Tooltip>
            <TooltipTrigger asChild>
              <span tabIndex={0}>
                <Button
                  onClick={handleSave}
                  disabled={!canSave}
                  className="rounded-full px-6 gap-2"
                  size="lg"
                >
                  {saving ? (
                    <><Loader2 className="h-4 w-4 animate-spin" /> {tp("saving")}</>
                  ) : (
                    <><Check className="h-4 w-4" /> {tp("save")}</>
                  )}
                </Button>
              </span>
            </TooltipTrigger>
            {!canSave && !saving && (
              <TooltipContent side="top">
                {tp("tooltip_nothing")}
              </TooltipContent>
            )}
          </Tooltip>
          </div>
          </div>
        </div>
      </TooltipProvider>
      )}
    </div>
  );
};

export default SitterProfile;
