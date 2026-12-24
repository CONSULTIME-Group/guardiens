import { saveOrWarn } from "@/lib/checkedWrite";
import { fetchMyProfile, fetchMySitterProfile } from "@/lib/myProfile";
import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { logger } from "@/lib/logger";
import { validateAvatarFile } from "@/lib/validateAvatarFile";
import { compressAvatarFile } from "@/lib/compressImage";
import { trackEvent } from "@/lib/analytics";
import { uploadFailureMetadata, photoFailureMessage, type UploadFailureStage } from "@/lib/uploadFailure";
import { normalizeTravelZones } from "@/lib/travelZones";

export interface SitterProfileData {
  // Step 1 - Identity (from profiles table)
  first_name: string;
  last_name: string;
  city: string;
  postal_code: string;
  // Pays (aligne avec profiles.country) : NULL ou code réel, jamais "".
  // La règle « code postal requis » ne s'applique qu'en France (parité serveur RPC).
  country: string | null;
  latitude?: number | null;
  longitude?: number | null;
  bio: string;
  avatar_url: string;
  // Step 1 - from sitter_profiles
  motivation: string;
  // Step 2
  sitter_type: string;
  accompanied_by: string;
  // Dix questions oui/non en tri-état : null = jamais répondu. Un false ne doit
  // exister que si la personne a explicitement choisi « Non » (YesNoChips).
  smoker: boolean | null;
  availability_during: string;
  lifestyle: string[];
  // Step 3
  animal_types: string[];
  experience_years: string;
  references_text: string;
  // Step 4
  has_license: boolean | null;
  has_vehicle: boolean | null;
  vehicle_type: string;
  /** 30 est le marqueur de silence (ancien défaut de colonne), pas une déclaration. */
  geographic_radius: number | null;
  /** Zones de déplacement (lot 2). null = non renseignée, jamais un opt-in implicite. */
  travel_zones: string[] | null;
  min_duration: number;
  max_duration: number;
  availability_dates: any[];
  is_available: boolean;
  min_stay_duration: string;
  preferred_frequency: string;
  min_notice: string;
  preferred_periods: string[];
  preferred_environments: string[];
  // Step 5
  strict_rules_ok: boolean | null;
  prefer_visitors: boolean | null;
  farm_animals_ok: boolean | null;
  preferences_notes: string;
  meeting_preference: string[];
  handover_preference: string;
  languages: string[];
  interests: string[];
  /** Autres passions en texte libre (lot SC5), écrites par OtherPassionsField. */
  other_passions: string[];
  // À propos de moi (matching)
  life_pace: string;
  household_composition: string[];
  // Matching avancé
  special_animal_skills: string[];
  work_during_sit: string;
  sensitivities: string[];
  // Skills
  skill_categories: string[];
  available_for_help: boolean;
  /** Phrase libre d'entraide, 200 caractères au plus. */
  helps_with: string;
  // Déclaration professionnelle et formations déclarées (table profiles)
  pro_specialty: string;
  certifications: string[];
  // Competences
  competences: string[];
  // Accompagnants pendant les gardes
  travels_with_children: boolean | null;
  travels_with_own_animals: boolean | null;
  // Step 3 - Animaux
  demanding_breeds_ok: boolean | null;
  indoor_cats_only: boolean | null;
}

export interface PastAnimal {
  id?: string;
  species: string;
  name: string;
  breed?: string;
  photo_url?: string;
}

const defaultData: SitterProfileData = {
  first_name: "", last_name: "", city: "", postal_code: "", country: "FR", bio: "", avatar_url: "",
  motivation: "",
  sitter_type: "", accompanied_by: "", smoker: null, availability_during: "", lifestyle: [],
  animal_types: [], experience_years: "", references_text: "",
  has_license: null, has_vehicle: null, vehicle_type: "", geographic_radius: null, travel_zones: null, /* jamais pré-écrit : la question attend une vraie réponse */ min_duration: 3, max_duration: 21, availability_dates: [], is_available: false,
  min_stay_duration: "flexible", preferred_frequency: "flexible", min_notice: "asap", preferred_periods: [], preferred_environments: [],
  strict_rules_ok: null, prefer_visitors: null, farm_animals_ok: null, preferences_notes: "",
  meeting_preference: [], handover_preference: "", languages: [], interests: [], other_passions: [],
  life_pace: "", household_composition: [],
  special_animal_skills: [], work_during_sit: "", sensitivities: [],
  skill_categories: [], available_for_help: false, helps_with: "",
  pro_specialty: "", certifications: [],
  competences: [],
  travels_with_children: null,
  travels_with_own_animals: null,
  demanding_breeds_ok: null,
  indoor_cats_only: null,
};

export function useSitterProfile() {
  const { user, refreshProfile } = useAuth();
  const { toast } = useToast();
  const [data, setData] = useState<SitterProfileData>(defaultData);
  const [pastAnimals, setPastAnimals] = useState<PastAnimal[]>([]);
  const [sitterProfileId, setSitterProfileId] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [emailVerified, setEmailVerified] = useState(false);
  const [hasFirstActivity, setHasFirstActivity] = useState(false);

  const fetchData = useCallback(async (opts?: { silent?: boolean }) => {
    if (!user) return;
    if (!opts?.silent) setLoading(true);
    setLoadError(null);

    let profileRes: any;
    let sitterRes: any;
    try {
      [profileRes, sitterRes] = await Promise.all([
        fetchMyProfile(user.id!, { fresh: true }),
        fetchMySitterProfile(user.id!, { fresh: true }),
      ]);
      if (profileRes.error) throw profileRes.error;
      if (sitterRes.error) throw sitterRes.error;
    } catch (err) {
      logger.error("Failed to load sitter profile", { error: String(err) });
      setLoadError("Impossible de charger votre profil. Vérifiez votre connexion.");
      if (!opts?.silent) setLoading(false);
      return;
    }

    const p = profileRes.data;
    const s = sitterRes.data;
    // Première activité gardien (lot L3) : une garde RÉALISÉE
    // (profiles.completed_sits_count, calculé serveur), jamais une candidature.
    setHasFirstActivity(((p as any)?.completed_sits_count ?? 0) > 0);

    const merged: SitterProfileData = {
      first_name: p?.first_name || "",
      last_name: p?.last_name || "",
      city: p?.city || "",
      postal_code: p?.postal_code || "",
      country: (p as any)?.country || "FR",
      latitude: (p as any)?.latitude ?? null,
      longitude: (p as any)?.longitude ?? null,
      bio: p?.bio || "",
      avatar_url: p?.avatar_url || "",
      motivation: s?.motivation || "",
      sitter_type: s?.sitter_type || "",
      accompanied_by: s?.accompanied_by || "",
      smoker: s?.smoker ?? null,
      availability_during: s?.availability_during || "",
      lifestyle: s?.lifestyle || [],
      animal_types: s?.animal_types || [],
      experience_years: s?.experience_years || "",
      references_text: s?.references_text || "",
      has_license: s?.has_license ?? null,
      has_vehicle: s?.has_vehicle ?? null,
      vehicle_type: (s as any)?.vehicle_type || "",
      geographic_radius: s?.geographic_radius ?? null,
      travel_zones: normalizeTravelZones((s as any)?.travel_zones),
      min_duration: s?.min_duration || 3,
      max_duration: s?.max_duration || 21,
      availability_dates: (s?.availability_dates as any[]) || [],
      is_available: s?.is_available || false,
       strict_rules_ok: s?.strict_rules_ok ?? null,
       min_stay_duration: (s as any)?.min_stay_duration || "flexible",
       preferred_frequency: (s as any)?.preferred_frequency || "flexible",
       min_notice: (s as any)?.min_notice || "asap",
       preferred_periods: (s as any)?.preferred_periods || [],
       preferred_environments: (s as any)?.preferred_environments || [],
      prefer_visitors: s?.prefer_visitors ?? null,
      farm_animals_ok: s?.farm_animals_ok ?? null,
      preferences_notes: s?.preferences_notes || "",
      meeting_preference: s?.meeting_preference || [],
      handover_preference: s?.handover_preference || "",
      languages: s?.languages || [],
      interests: s?.interests || [],
      other_passions: (s as any)?.other_passions || [],
      life_pace: (s as any)?.life_pace || "",
      household_composition: (s as any)?.household_composition || [],
      special_animal_skills: (s as any)?.special_animal_skills || [],
      work_during_sit: (s as any)?.work_during_sit || "",
      sensitivities: (s as any)?.sensitivities || [],
      skill_categories: (p as any)?.skill_categories || [],
      available_for_help: (p as any)?.available_for_help || false,
      helps_with: (p as any)?.helps_with || "",
      pro_specialty: (p as any)?.pro_specialty || "",
      certifications: (p as any)?.certifications || [],
      competences: (s as any)?.competences || [],
      travels_with_children: (s as any)?.travels_with_children ?? null,
      travels_with_own_animals: (s as any)?.travels_with_own_animals ?? null,
      // Tri-état : null = jamais répondu, jamais un « non » implicite.
      demanding_breeds_ok: s?.demanding_breeds_ok ?? null,
      indoor_cats_only: s?.indoor_cats_only ?? null,
      // Step 3, Animaux (nouveaux champs persistés)
      ...( {
        dog_sizes_accepted: (s as any)?.dog_sizes_accepted || [],
        own_animals: (s as any)?.own_animals || [],
        guard_experience: (s as any)?.guard_experience || "",
      } as any),
    };

    setData(merged);
    setLastSyncedAt(
      [p?.updated_at, s?.updated_at]
        .filter((value): value is string => Boolean(value))
        .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0] ?? null,
    );

    if (s) {
      setSitterProfileId(s.id);
      const { data: animals } = await supabase
        .from("past_animals")
        .select("*")
        .eq("sitter_profile_id", s.id);
      setPastAnimals(animals?.map(a => ({ id: a.id, species: a.species, name: a.name, breed: (a as any).breed || undefined, photo_url: a.photo_url || undefined })) || []);
    } else {
      setSitterProfileId(null);
      setPastAnimals([]);
    }

    if (!opts?.silent) setLoading(false);
  }, [user]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Backfill géoloc silencieux : si l'utilisateur a code postal + ville mais
  // pas de lat/lng (cas legacy d'avant l'ajout du `centre` dans usePostalCodeCity),
  // on les récupère via geo.api.gouv.fr et on met à jour. Sinon le tri par
  // distance reste cassé sans que l'utilisateur comprenne pourquoi.
  useEffect(() => {
    const needsBackfill =
      !!user &&
      !!data.postal_code &&
      /^\d{5}$/.test(data.postal_code) &&
      !!data.city &&
      (data.latitude == null || data.longitude == null);
    if (!needsBackfill) return;

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(
          `https://geo.api.gouv.fr/communes?codePostal=${data.postal_code}&fields=nom,centre&limit=20`,
        );
        if (!res.ok) return;
        const arr: { nom: string; centre?: { coordinates: [number, number] } }[] = await res.json();
        const match =
          arr.find((c) => c.nom.toLowerCase() === data.city.toLowerCase()) ||
          arr[0];
        if (!match?.centre?.coordinates || cancelled) return;
        const [lng, lat] = match.centre.coordinates;
        const { error } = await supabase
          .from("profiles")
          .update({ latitude: lat, longitude: lng })
          .eq("id", user.id);
        if (!error && !cancelled) {
          setData((prev) => ({ ...prev, latitude: lat, longitude: lng }));
        }
      } catch {
        // silencieux, on retentera au prochain chargement
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user, data.postal_code, data.city, data.latitude, data.longitude]);

  // Canonical score: read from profiles.profile_completion (computed server-side
  // by the calculate_profile_completion RPC). Local computeCompletion was removed
  // because it diverged from the SQL barème (showed 66% in profile vs 40% in dashboard).
  const [completion, setCompletion] = useState<number>(0);
  const refreshCompletion = useCallback(async () => {
    if (!user) return;
    const { data: row } = await fetchMyProfile(user.id!, { fresh: true });
    setCompletion(row?.profile_completion || 0);
  }, [user]);
  useEffect(() => { refreshCompletion(); }, [refreshCompletion]);

  // Vérification email : lecture du vrai `email_confirmed_at` sur la session,
  // au lieu du booléen codé en dur qui trompait TrustProfile.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const authUser = (await (supabase.auth as any).getSession?.())?.data?.session?.user ?? null; // P1b : session locale
      if (!cancelled) setEmailVerified(!!authUser?.email_confirmed_at);
    })();
    return () => { cancelled = true; };
  }, [user]);


  const saveStep = useCallback(async (stepData: Partial<SitterProfileData>): Promise<boolean> => {
    if (!user) return false;
    setSaving(true);
    const previousData = data;

    const newData = { ...data, ...stepData };
    setData(newData);

    try {
      // Save profile fields
      // `pro_specialty` est écrit ici, `pro_status` jamais : il est dérivé
      // côté base par le déclencheur, toute écriture directe serait rejetée.
      const profileFields = ["first_name", "last_name", "city", "postal_code", "country", "latitude", "longitude", "bio", "avatar_url", "skill_categories", "available_for_help", "helps_with", "pro_specialty", "certifications"] as const;
      const profileUpdate: any = {};
      profileFields.forEach(f => { if (f in stepData) profileUpdate[f] = (stepData as any)[f]; });
      // Un pays vide ne s'écrit jamais : NULL ou code réel (parité du score client/serveur).
      if ("country" in profileUpdate) profileUpdate.country = (profileUpdate.country || "").trim() || null;

      // profile_completion is recomputed server-side via RPC after writes (canonical barème)

      if (Object.keys(profileUpdate).length > 0) {
        const { error } = await supabase.from("profiles").update(profileUpdate).eq("id", user.id);
        if (error) throw error;
      }

      // Save sitter profile fields
      const sitterFields = [
        "motivation", "sitter_type", "accompanied_by", "smoker", "availability_during",
        "lifestyle", "animal_types", "experience_years", "references_text",
        "has_license", "has_vehicle", "vehicle_type", "geographic_radius", "travel_zones", "min_duration", "max_duration",
        "availability_dates", "is_available", "strict_rules_ok", "prefer_visitors", "farm_animals_ok",
        "preferences_notes", "meeting_preference", "handover_preference",
        "languages", "interests", "competences",
        "life_pace", "household_composition",
        "special_animal_skills", "work_during_sit", "sensitivities",
        "min_stay_duration", "preferred_frequency", "min_notice", "preferred_periods", "preferred_environments",
        // Step 3, Animaux (étaient dans le formulaire mais perdus à la sauvegarde)
        "dog_sizes_accepted", "demanding_breeds_ok", "indoor_cats_only", "own_animals", "guard_experience",
        // Accompagnants
        "travels_with_children", "travels_with_own_animals",
      ] as const;

      const sitterUpdate: any = {};
      sitterFields.forEach(f => { if (f in stepData) sitterUpdate[f] = (stepData as any)[f]; });
      if ("travel_zones" in sitterUpdate) sitterUpdate.travel_zones = normalizeTravelZones(sitterUpdate.travel_zones);

      if (Object.keys(sitterUpdate).length > 0) {
        if (sitterProfileId) {
          const { error } = await supabase.from("sitter_profiles").update(sitterUpdate).eq("id", sitterProfileId);
          if (error) throw error;
        } else {
          const { data: newProfile, error } = await supabase
            .from("sitter_profiles")
            .insert({ ...sitterUpdate, user_id: user.id })
            .select("id")
            .single();
          if (error) throw error;
          if (newProfile) setSitterProfileId(newProfile.id);
        }
        // Lot PUB-R1 : la bascule de disponibilité n'était mesurée nulle part.
        if ("is_available" in sitterUpdate && !!sitterUpdate.is_available !== !!previousData.is_available) {
          void trackEvent("sitter_availability_toggled", {
            source: "profile",
            metadata: { on: !!sitterUpdate.is_available, source: "profile" },
          });
        }
      }

      // Recompute canonical completion server-side and refresh local + global state
      await supabase.rpc("calculate_profile_completion", { p_user_id: user.id });
      // Re-fetch fresh data from DB so the sidebar / live missing-fields reflect the
      // committed state immediately (no manual refresh needed after toggling switches).
      await fetchData({ silent: true });
      await refreshCompletion();
      await refreshProfile();

      toast({ title: "Sauvegardé", description: "Vos modifications ont été enregistrées." });
      return true;
    } catch (error) {
      logger.error("Failed to save sitter profile", { error: String(error) });
      setData(previousData);
      toast({ variant: "destructive", title: "Erreur", description: "Impossible de sauvegarder." });
      return false;
    } finally {
      setSaving(false);
    }
  }, [user, data, sitterProfileId, fetchData, refreshCompletion, refreshProfile, toast]);

  const addPastAnimal = useCallback(async (animal: PastAnimal) => {
    if (!user) return;

    // Auto-create sitter_profiles row if missing, sinon le bouton "Ajouter
    // cet animal" échouait silencieusement pour les nouveaux comptes qui
    // n'avaient pas encore sauvegardé l'onglet "Profil gardien".
    let profileId = sitterProfileId;
    if (!profileId) {
      const { data: created, error: createErr } = await supabase
        .from("sitter_profiles")
        .insert({ user_id: user.id })
        .select("id")
        .single();
      if (createErr || !created) {
        toast({ variant: "destructive", title: "Erreur", description: "Impossible de créer votre profil gardien." });
        return;
      }
      profileId = created.id;
      setSitterProfileId(profileId);
    }

    const { data: created, error } = await supabase
      .from("past_animals")
      .insert({
        sitter_profile_id: profileId,
        species: animal.species,
        name: animal.name,
        photo_url: animal.photo_url || null,
        breed: animal.breed || null,
      } as any)
      .select()
      .single();
    if (error || !created) {
      toast({ variant: "destructive", title: "Erreur", description: "Impossible d'ajouter cet animal." });
      return;
    }
    setPastAnimals(prev => [...prev, { id: created.id, species: created.species, name: created.name, breed: (created as any).breed || undefined, photo_url: created.photo_url || undefined }]);
    toast({ title: "Animal ajouté", description: `${created.name} a été ajouté à vos expériences.` });
  }, [user, sitterProfileId, toast]);

  const removePastAnimal = useCallback(async (id: string) => {
    const deleted = await saveOrWarn(supabase.from("past_animals").delete().eq("id", id), "animal-suppression", "Animal non supprimé. Réessayez dans un instant.");
    if (deleted) setPastAnimals(prev => prev.filter(a => a.id !== id));
  }, []);

  const uploadAvatar = useCallback(async (file: File): Promise<string | null> => {
    if (!user) return null;
    // Lot PHOTO5 : chaque échec de la photo de profil laisse une trace (avant ce lot, refus et échecs d'envoi étaient muets).
    const traceFailure = (stage: UploadFailureStage, error: unknown) => {
      void trackEvent("avatar_upload_failed", {
        metadata: { ...uploadFailureMetadata(file, stage, error), surface: "sitter_profile" },
      });
    };
    void trackEvent("avatar_file_selected", {
      metadata: { ext: file.name.split(".").pop()?.toLowerCase() || "unknown", size_kb: Math.round(file.size / 1024), surface: "sitter_profile" },
    });

    // 1) Validation client (type + poids) alignée sur le bucket `avatars`.
    const check = validateAvatarFile(file);
    if (check.ok === false) {
      traceFailure("validate", check.reason);
      toast({ variant: "destructive", title: "Photo refusée", description: check.reason });
      return null;
    }

    // 2) Compression avatar (webp/jpg, max 1024 px, ~300 ko). Convertit HEIC en JPG.
    let toUpload: File;
    try {
      toUpload = await compressAvatarFile(file);
    } catch (err) {
      logger.error("Sitter avatar compression failed", { error: String(err) });
      traceFailure("compress", err);
      toast({ variant: "destructive", title: "Photo de profil", description: photoFailureMessage(err, "Impossible de traiter cette image.") });
      return null;
    }

    const ext = toUpload.name.split(".").pop() || "jpg";
    const path = `${user.id}/avatar-${Date.now()}.${ext}`;
    const { error } = await supabase.storage
      .from("avatars")
      .upload(path, toUpload, { upsert: false, contentType: toUpload.type });
    if (error) {
      traceFailure("upload", error);
      toast({ variant: "destructive", title: "Erreur", description: "Impossible de télécharger la photo." });
      return null;
    }
    const { data: urlData } = supabase.storage.from("avatars").getPublicUrl(path);
    const publicUrl = urlData.publicUrl;
    const nextData = { ...data, avatar_url: publicUrl };
    const { error: updateError } = await supabase
      .from("profiles")
      .update({ avatar_url: publicUrl })
      .eq("id", user.id);

    if (updateError) {
      logger.error("Failed to persist sitter avatar", { error: String(updateError) });
      traceFailure("persist", updateError);
      toast({ variant: "destructive", title: "Erreur", description: "Photo envoyée mais non sauvegardée." });
      return null;
    }

    setData(nextData);
    await supabase.rpc("calculate_profile_completion", { p_user_id: user.id });
    await refreshCompletion();
    await refreshProfile();
    return publicUrl;
  }, [user, toast, data, refreshCompletion, refreshProfile]);

  return {
    data, pastAnimals, loading, saving, sitterProfileId, lastSyncedAt,
    saveStep, addPastAnimal, removePastAnimal, uploadAvatar,
    completion,
    loadError,
    reload: () => fetchData(),
    emailVerified,
    hasFirstActivity,
  };
}
