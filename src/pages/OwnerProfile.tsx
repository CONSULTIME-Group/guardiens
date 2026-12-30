import { useState, useCallback, useEffect, useRef, useMemo } from "react";
import { useSearchParams } from "@/lib/router-compat";
import Head from "@/components/seo/Head";
import { useTranslation } from "@/i18n/react";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import OwnerStepIdentity from "@/components/owner-profile/OwnerStepIdentity";
import OwnerStepHousing from "@/components/owner-profile/OwnerStepHousing";
import OwnerStepAnimals from "@/components/owner-profile/OwnerStepAnimals";
import OwnerStepRules from "@/components/owner-profile/OwnerStepRules";
import OwnerStepCommunication from "@/components/owner-profile/OwnerStepCommunication";
import OwnerGallery from "@/components/owner-profile/OwnerGallery";
import OwnerAffinityBanner from "@/components/matching/OwnerAffinityBanner";

import OwnerHouseGuideForm from "@/components/owner-profile/OwnerHouseGuideForm";
import OwnerStepSkills from "@/components/owner-profile/OwnerStepSkills";
import VolunteerAvailabilityBlock from "@/components/profile/VolunteerAvailabilityBlock";

import ProfileSidebar, { type SidebarSection } from "@/components/profile/ProfileSidebar";
import ProfileSkeleton from "@/components/profile/ProfileSkeleton";
import { OWNER_SCORE_GROUP } from "@/lib/profileScoreGroups";
import ScoreBreakdown, { SCORE_GROUP_ORDER, type MatchSignal, type ScoreCriterion, type ScoreGroup, type ScoreGroupId } from "@/components/profile/ScoreBreakdown";
import ProfileProgressStrip from "@/components/profile/ProfileProgressStrip";
import TrustProfile from "@/components/profile/TrustProfile";
import { useOwnerProfile, sanitizeOwnerDraft, type OwnerProfileData } from "@/hooks/useOwnerProfile";
import { useUnsavedChanges } from "@/hooks/useUnsavedChanges";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { computeOwnerCompletion } from "@/lib/profileCompletion";
import { useIsMobile } from "@/hooks/use-mobile";
import { isLookOn } from "@/lib/lookPreview";
import { trackProfileSaved } from "@/lib/profileSaved";
import { OwnerProfileSummary, ProfileSectionHeader } from "@/components/look/OwnerProfileSummary";

const OWNER_SECTION_ALIASES: Record<string, string> = { "savoir-faire": "skills", competences: "skills", identite: "identity" };

/** Champs de la rubrique Identité ouverts par ?focus=. */
const OWNER_FOCUS_FIELDS: Record<string, string> = { bio: "#o_bio", postal_code: "#o_postal", interests: '[data-field="interests"]' };

const SECTIONS_BASE: Array<{ id: string; num: number; optional?: boolean }> = [
  { id: "identity", num: 1 },
  { id: "housing", num: 2 },
  { id: "animals", num: 3 },
  { id: "rules", num: 4, optional: true },
  { id: "communication", num: 5, optional: true },
  { id: "skills", num: 6 },
  { id: "gallery", num: 7 },
];

/**
 * Critère de score étendu : inclut la section où l'utilisateur peut le compléter.
 * Source UNIQUE de vérité, la jauge %, les sections « Complété ✓ » et les labels
 * « → champ manquant » dérivent tous de la même liste.
 */
type ScoredCriterion = ScoreCriterion & { section: string; kind: "essential" | "bonus" };

function sectionComplete(sectionId: string, criteria: ScoredCriterion[]): boolean {
  const essentialsForSection = criteria.filter(c => c.section === sectionId && c.kind === "essential");
  // Lot PRF1 : même règle que côté gardien. Les savoir-faire n'ont qu'un bonus :
  // la rubrique restait « à faire » avec un profil à 100 %.
  if (essentialsForSection.length === 0) {
    const all = criteria.filter(c => c.section === sectionId);
    return all.length > 0 && all.every(c => c.ok);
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

const OwnerProfilePage = () => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const tp = (k: string, opts?: any) => t(`profile_page.${k}`, opts) as string;
  const SECTIONS_META = useMemo(
    () => SECTIONS_BASE.map(s => ({
      ...s,
      label: tp(`owner_sections.${s.id}.label`),
      subtitle: tp(`owner_sections.${s.id}.subtitle`),
    })),
    [t]
  );
  const {
    data, pets, loading, saving, completion, lastSyncedAt,
    saveStep, addPet, updatePet, removePet, uploadPhoto,
    loadError, reload, emailVerified, hasFirstActivity,
  } = useOwnerProfile();

  const [localData, setLocalData] = useState<Partial<OwnerProfileData>>({});
  const [activeSection, setActiveSection] = useState("identity");
  const [galleryCount, setGalleryCount] = useState(0);
  const [searchParams, setSearchParams] = useSearchParams();
  // Lot LIS6 : au téléphone avec l'allure, un sommaire puis une rubrique par écran (?section=…).
  const isMobile = useIsMobile();
  const lookPhone = isMobile && isLookOn();
  const sectionParam = searchParams.get("section");
  const focusParam = searchParams.get("focus");
  const summaryMode = lookPhone && !sectionParam && !focusParam;
  const lastAppliedSectionRef = useRef<string | null>(null);

  // Ouvre directement la section ciblée par ?section= (CTA dashboard, emails).
  // Bornée aux ids déclarés dans SECTIONS_BASE pour éviter tout setState invalide.
  useEffect(() => {
    if (loading) return;
    const section = searchParams.get("section");
    if (!section) {
      lastAppliedSectionRef.current = null;
      return;
    }
    // Lot E1 : adresse unique des savoir-faire pour les deux rôles.
    const target = OWNER_SECTION_ALIASES[section] ?? section;
    const valid = SECTIONS_BASE.some(s => s.id === target);
    if (valid && lastAppliedSectionRef.current !== section) {
      lastAppliedSectionRef.current = section;
      setActiveSection(target);
      requestAnimationFrame(() => {
        document.getElementById("profile-section-content")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }, [loading, searchParams]);

  // Lot PRF1 : les liens vers un champ (?focus=) existaient côté gardien seulement.
  useEffect(() => {
    const field = focusParam ? OWNER_FOCUS_FIELDS[focusParam] : undefined;
    if (loading || !field) return;
    setActiveSection("identity");
    const timer = setTimeout(() => {
      const el = document.querySelector<HTMLElement>(field);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      if (el && /^(INPUT|TEXTAREA)$/.test(el.tagName)) el.focus({ preventScroll: true });
    }, 500);
    return () => clearTimeout(timer);
  }, [loading, focusParam]);

  // Compte les photos dans owner_gallery (source de vérité unique).
  useEffect(() => {
    if (!user) return;
    let mounted = true;
    const fetchCount = async () => {
      const { count } = await supabase
        .from("owner_gallery")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id);
      if (mounted) setGalleryCount(count || 0);
    };
    fetchCount();
    const handler = () => fetchCount();
    window.addEventListener("owner-gallery:changed", handler);
    return () => { mounted = false; window.removeEventListener("owner-gallery:changed", handler); };
  }, [user]);
  const [dirty, setDirty] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const draftKey = user ? `guardiens_owner_profile_draft_${user.id}` : null;
  const draftHydratedRef = useRef(false);

  const mergedData = { ...data, ...localData } as OwnerProfileData;

  const handleChange = useCallback((partial: Partial<OwnerProfileData>) => {
    setLocalData(prev => ({ ...prev, ...partial }));
    setDirty(true);
    setSaved(false);
    setSaveError(false);
  }, []);

  // Permet aux composants enfants (ex. OwnerStepHousing) de demander un changement de section.
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (typeof detail === "string") setActiveSection(detail);
    };
    window.addEventListener("owner-profile:goto-section", handler);
    return () => window.removeEventListener("owner-profile:goto-section", handler);
  }, []);

  useEffect(() => {
    if (!draftKey || loading || draftHydratedRef.current) return;
    draftHydratedRef.current = true;

    const rawDraft = localStorage.getItem(draftKey);
    if (!rawDraft) return;

    try {
      const parsedDraft = JSON.parse(rawDraft) as ProfileDraft<OwnerProfileData>;
      if (!parsedDraft || typeof parsedDraft !== "object" || !("values" in parsedDraft) || !("updatedAt" in parsedDraft)) {
        localStorage.removeItem(draftKey);
        return;
      }

      if (lastSyncedAt && new Date(parsedDraft.updatedAt).getTime() <= new Date(lastSyncedAt).getTime()) {
        localStorage.removeItem(draftKey);
        return;
      }

      const cleanedDraft = sanitizeOwnerDraft(parsedDraft.values);
      if (Object.keys(cleanedDraft).length > 0) {
        setLocalData(cleanedDraft);
        setDirty(true);
      } else {
        localStorage.removeItem(draftKey);
      }
    } catch {
      localStorage.removeItem(draftKey);
    }
  }, [draftKey, lastSyncedAt, loading]);

  useEffect(() => {
    if (!draftKey) return;
    if (Object.keys(localData).length > 0) {
      const draft: ProfileDraft<OwnerProfileData> = {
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

  const handleSave = useCallback(async () => {
    if (Object.keys(localData).length === 0) return true;
    const success = await saveStep(localData);
    setSaveError(!success);
    if (!success) return false;
    trackProfileSaved("owner", activeSection, localData);
    setLocalData({});
    setDirty(false);
    setSaved(true);
    if (draftKey) localStorage.removeItem(draftKey);
    return true;
  }, [activeSection, draftKey, localData, saveStep]);

  // Lot LIS6 : retour au sommaire depuis une rubrique, après enregistrement des changements en cours.
  const backToSummary = async () => {
    // Échec d'enregistrement : on reste sur la rubrique, le message d'erreur de la barre s'affiche.
    if (dirty && !(await handleSave())) return;
    setSearchParams({});
    if (typeof window !== "undefined") window.scrollTo({ top: 0 });
  };

  const handleUploadPhoto = useCallback(async (file: File, bucket: string) => {
    const url = await uploadPhoto(file, bucket);
    if (!url || bucket !== "avatars") return url;

    setLocalData(prev => {
      if (!("avatar_url" in prev)) return prev;
      const next = { ...prev };
      delete next.avatar_url;
      return next;
    });
    setSaved(true);
    return url;
  }, [uploadPhoto]);

  // Source UNIQUE pour la jauge ET la sidebar : le barème partagé de
  // src/lib/profileCompletion.ts (miroir du SQL `calculate_profile_completion`).
  // Aucun barème local, la page ne fait qu'habiller les items du module.
  const completionResult = computeOwnerCompletion({
    role: "owner",
    first_name: mergedData.first_name,
    postal_code: mergedData.postal_code,
    city: mergedData.city,
    country: mergedData.country,
    avatar_url: mergedData.avatar_url || user?.avatarUrl,
    bio: mergedData.bio,
    identity_verified: !!user?.identityVerified,
    owner_competences: mergedData.owner_competences,
    has_pet: pets.length > 0,
    property_description: mergedData.description,
    has_owner_gallery: galleryCount > 0,
    interests: mergedData.interests,
    languages: mergedData.languages,
    life_pace: mergedData.life_pace,
    home_ambiance: mergedData.home_ambiance,
    preferred_sitter_types: mergedData.preferred_sitter_types,
  });

  const affinityChecks = [
    (mergedData.interests?.length ?? 0) >= 3,
    (mergedData.languages?.length ?? 0) > 0,
    !!mergedData.life_pace,
    (mergedData.home_ambiance?.length ?? 0) > 0,
    (mergedData.preferred_sitter_types?.length ?? 0) > 0,
  ];
  const affinityCount = affinityChecks.filter(Boolean).length;
  // Affinité côté Identité : intérêts, langues, rythme de vie (édités dans Identity).
  const identityAffinityOk = affinityChecks[0] && affinityChecks[1] && affinityChecks[2];
  // Affinité côté Attentes & règles : ambiance du foyer, gardien idéal (édités dans Rules).
  const rulesAffinityOk = affinityChecks[3] && affinityChecks[4];

  /**
   * Habillage local : section du formulaire, nature (pour la barre latérale),
   * groupe du panneau (lot SC1 : rassure, affine vos matchs, entraide) et
   * libellé traduit.
   */
  const OWNER_ITEM_META: Record<string, { section: string; kind: "essential" | "bonus"; labelKey: string; hint?: string }> = {
    location: { section: "identity", kind: "essential", labelKey: "criteria.name_postal" },
    avatar: { section: "identity", kind: "essential", labelKey: "criteria.avatar", hint: tp("hints.tab_identity") },
    pet: { section: "animals", kind: "essential", labelKey: "criteria.pet", hint: tp("hints.tab_animals") },
    property_desc: { section: "housing", kind: "essential", labelKey: "criteria.housing_desc", hint: tp("hints.chars_50", { count: mergedData.description?.length ?? 0 }) },
    gallery: { section: "gallery", kind: "essential", labelKey: "criteria.gallery_one", hint: tp("hints.tab_gallery") },
    bio: { section: "identity", kind: "bonus", labelKey: "criteria.bio_50", hint: tp("hints.chars_50", { count: mergedData.bio?.length ?? 0 }) },
    owner_competences: { section: "skills", kind: "bonus", labelKey: "criteria.owner_skill", hint: tp("hints.tab_skills") },
    // section "_score" volontairement hors SECTIONS_META : porte les points,
    // les deux lignes à 0 point ci-dessous portent l'attribution par section.
    affinity: { section: "_score", kind: "bonus", labelKey: "criteria.affinity" },
    identity: { section: "_score", kind: "bonus", labelKey: "criteria.identity_verified", hint: tp("hints.settings_verif") },
  };

  const scoredCriteria: (ScoredCriterion & { group?: ScoreGroupId })[] = [
    ...completionResult.items.map(item => {
      const meta = OWNER_ITEM_META[item.key];
      return {
        section: meta.section,
        kind: meta.kind,
        group: OWNER_SCORE_GROUP[item.key],
        label: tp(meta.labelKey),
        points: item.points,
        ok: item.ok,
        hint: meta.hint ?? item.hint,
      };
    }),
    // Lignes à 0 point : attribution par section pour la barre latérale,
    // absentes du panneau (le critère « affinity » porte déjà les points).
    { section: "identity", kind: "bonus" as const, label: tp("criteria.affinity_identity"), points: 0,
      ok: identityAffinityOk, hint: tp("hints.tab_identity") },
    { section: "rules", kind: "bonus" as const, label: tp("criteria.affinity_rules"), points: 0,
      ok: rulesAffinityOk },
  ];

  const ownerBonuses = scoredCriteria.filter(c => c.kind === "bonus");
  const ownerGroups: ScoreGroup[] = SCORE_GROUP_ORDER.map(id => ({
    id,
    title: tp(`score_groups.${id}`),
    criteria: scoredCriteria.filter(c => c.group === id),
  }));
  // Réponse hors jauge que le calcul d'affinité pèse double (score.ts, poids 2).
  const ownerMatchSignals: MatchSignal[] = [
    { label: tp("match_signals.presence_expected"), effect: tp("match_signals.weighs_double_owner"), ok: !!mergedData.presence_expected },
  ];
  const liveScore = completionResult.score;

  const sidebarSections: SidebarSection[] = SECTIONS_META.map(s => {
    const labels = missingLabelsFor(s.id, scoredCriteria);
    // Sections optionnelles : "complete" si au moins un bonus rempli, sinon neutre.
    const sectionBonuses = scoredCriteria.filter(c => c.section === s.id && c.kind === "bonus");
    const optionalDone = s.optional && sectionBonuses.length > 0 && sectionBonuses.some(c => c.ok);
    return {
      ...s,
      complete: s.optional ? !!optionalDone : sectionComplete(s.id, scoredCriteria),
      missingCount: s.optional ? 0 : labels.filter(l => !ownerBonuses.find(b => b.label === l)).length,
      missingLabels: s.optional ? [] : labels,
    };
  });

  const totalRemaining = sidebarSections
    .filter(s => !s.optional && !s.complete)
    .reduce((sum, s) => sum + s.missingCount, 0);

  // Avertit l'utilisateur s'il quitte la page avec des modifications non sauvegardées.
  useUnsavedChanges(dirty);

  // Section suivante (pour le bouton « Suivant »), ignore les sections déjà complètes.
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
      <Head><meta name="robots" content="noindex, nofollow" /></Head>
      <div className="p-4 sm:p-6 md:p-10 max-w-5xl mx-auto">
        {!lookPhone && <h1 className="sr-only">Mon profil propriétaire</h1>}
        {summaryMode ? (
          <OwnerProfileSummary
            firstName={mergedData.first_name}
            city={mergedData.city}
            avatarUrl={mergedData.avatar_url || user?.avatarUrl}
            onSavePhoto={(file) => handleUploadPhoto(file, "avatars")}
            score={liveScore}
            sections={sidebarSections.map((s) => ({ id: s.id, complete: s.complete, optional: s.optional, missingLabels: s.missingLabels })) as never}
            petNames={pets.map((p: any) => p?.name ?? "")}
            galleryCount={galleryCount}
            identityVerified={!!user?.identityVerified}
            publicUrl={user ? `/gardiens/${user.id}?tab=proprio` : "#"}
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
            onSavePhoto={(file) => handleUploadPhoto(file, "avatars")}
            completion={liveScore}
            sections={sidebarSections}
            activeSection={activeSection}
            dirtySection={dirty ? activeSection : undefined}
            onSectionClick={(id) => {
              setActiveSection(id);
              requestAnimationFrame(() => {
                const el = document.getElementById("profile-section-content");
                if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
              });
            }}
            publicProfileUrl={user ? `/gardiens/${user.id}?tab=proprio` : "#"}
            role="owner"
            missingScoreItems={scoredCriteria
              .filter(c => !c.ok && c.points > 0)
              .map(c => ({ key: c.label, label: c.label, points: c.points, hint: c.hint }))}
            scoreBreakdown={
              <ScoreBreakdown
                role="owner"
                total={liveScore}
                savedTotal={completion}
                isDirty={dirty}
                onReset={() => {
                  setLocalData({});
                  setDirty(false);
                  setSaved(false);
                  if (draftKey) localStorage.removeItem(draftKey);
                }}
                groups={ownerGroups}
                matchSignals={ownerMatchSignals}
                footnote={tp("score_footnote_owner")}
              />
            }
            trustSlot={
              <TrustProfile
                emailVerified={emailVerified}
                identityVerified={!!user?.identityVerified}
                hasAvatar={!!(mergedData.avatar_url || user?.avatarUrl)}
                profileCompletion={liveScore}
                hasFirstActivity={hasFirstActivity}
                role="owner"
              />
            }
          />
          )}

          {/* Right content */}
          <div className="flex-1 min-w-0 pb-56 md:pb-32">
            {lookPhone && <ProfileSectionHeader id={activeSection} onBack={() => void backToSummary()} />}
            <div id="profile-section-content" className="bg-card rounded-2xl border border-border p-5 md:p-8 scroll-mt-24">
              {activeSection === "identity" && <OwnerStepIdentity data={mergedData} onChange={handleChange} onUploadPhoto={handleUploadPhoto} />}
              {activeSection === "housing" && <OwnerStepHousing data={mergedData} onChange={handleChange} onUploadPhoto={uploadPhoto} />}
              {activeSection === "animals" && <OwnerStepAnimals pets={pets} onAddPet={addPet} onUpdatePet={updatePet} onRemovePet={removePet} />}
              {activeSection === "rules" && (
                <>
                  <OwnerAffinityBanner context="profile_owner_section" editHref="/owner-profile?section=rules" className="mb-6" />
                  <OwnerStepRules data={mergedData} onChange={handleChange} />
                </>
              )}
              {activeSection === "communication" && (
                <div className="space-y-8">
                  <OwnerStepCommunication data={mergedData} onChange={handleChange} />
                  <div className="border-t border-border pt-6">
                    <OwnerHouseGuideForm />
                  </div>
                </div>
              )}
              {activeSection === "skills" && (
                <>
                  <OwnerStepSkills
                    competences={mergedData.owner_competences || []}
                    competencesDisponible={mergedData.available_for_help === true}
                    skillCategories={mergedData.owner_skill_categories || []}
                    onChange={(partial) => handleChange(partial as any)}
                  />
                  <VolunteerAvailabilityBlock
                    userId={user?.id}
                    postalCode={mergedData.postal_code}
                    activeRole="owner"
                  />
                </>
              )}

              {activeSection === "gallery" && <OwnerGallery />}

              {/* Bouton « Suivant », auto-sauvegarde puis avance dans la liste. */}
              {nextSection && !lookPhone && (
                <div className="mt-8 pt-6 border-t border-border flex justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    className="gap-2 text-muted-foreground hover:text-foreground"
                    onClick={async () => {
                      if (dirty) await handleSave();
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

      {/* Sticky save bar, mobile : visible en permanence (avec strip de progression).
          Desktop : ne s'affiche que si modifications en cours, et démarre après la sidebar (256px). */}
      {!summaryMode && (!lookPhone || dirty || saving || saved) && (
      <TooltipProvider delayDuration={200}>
        <div className={`fixed bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px))] md:bottom-[var(--cookie-banner-h,0px)] left-0 right-0 md:left-64 z-40 bg-background/95 backdrop-blur-sm border-t border-border before:pointer-events-none before:content-[''] before:absolute before:left-0 before:right-0 before:-top-6 before:h-6 before:bg-gradient-to-t before:from-background before:to-transparent ${(!dirty && !saving && !saved) ? (liveScore >= 100 ? "hidden" : "md:hidden") : ""}`}>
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
          <div style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }} className={`py-3 px-4 md:py-4 md:px-6 items-center justify-between gap-3 ${(!dirty && !saving && !saved) ? "hidden md:flex" : "flex"}`}>
          <p className="text-xs text-muted-foreground" aria-live="polite">
            {saved && !dirty ? (
              <span className="inline-flex items-center gap-1 text-primary">
                <Check className="h-3.5 w-3.5" aria-hidden="true" /> {tp("saved")}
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
                  disabled={saving || !dirty}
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
            {!dirty && !saving && (
              <TooltipContent side="top">
                {tp("tooltip_nothing")}
              </TooltipContent>
            )}
          </Tooltip>
          </div>
        </div>
      </TooltipProvider>
      )}
    </div>
  );
};

export default OwnerProfilePage;
