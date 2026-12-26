import { saveQuietly } from "@/lib/checkedWrite";
import { fetchMySitsIndex, fetchMyProperties, invalidateMyProperties, fetchMyPets, invalidateMyPets } from "@/lib/dashboardShared";
import { fetchMyOwnerProfile, fetchMyProfile, fetchMySitterProfile } from "@/lib/myProfile";
import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { logger } from "@/lib/logger";
import { validateAvatarFile } from "@/lib/validateAvatarFile";
import { compressAvatarFile } from "@/lib/compressImage";
import { clearViewerOwnerCache } from "@/hooks/useViewerOwnerForAffinity";
import { ENV_KEYS } from "@/components/shared/EnvironmentPills";

/** Statuts prouvant qu'une annonce a été publiée. */
const OWNER_PUBLISHED_STATUSES = new Set(["published", "confirmed", "in_progress", "completed"]);

export interface OwnerProfileData {
  // Step 1 - Identity (profiles table)
  first_name: string;
  last_name: string;
  city: string;
  postal_code: string;
  country: string | null;
  bio: string;
  avatar_url: string;
  // Step 2 - Housing (properties table)
  property_type: string;
  environment: string;
  rooms_count: number;
  bedrooms_count: number;
  car_required: boolean;
  /** Lot SC4 : heure de la réponse explicite à « voiture nécessaire » (null = jamais répondu). */
  car_required_answered_at: string | null;
  accessible: boolean;
  equipments: string[];
  photos: string[];
  description: string;
  region_highlights: string;
  // Owner environments (owner_profiles table)
  environments: string[];
  // Step 4 - Expectations (owner_profiles table)
  preferred_sitter_types: string[];
  presence_expected: string;
  experience_required: boolean;
  specific_expectations: string;
  visits_allowed: string;
  overnight_guest: string;
  space_usage: string[];
  smoker_accepted: string;
  rules_notes: string;
  // Step 5 - Communication
  meeting_preference: string[];
  handover_preference: string;
  welcome_notes: string;
  news_frequency: string;
  news_format: string[];
  preferred_time: string;
  communication_notes: string;
  // Skills (from profiles table)
  skill_categories: string[];
  available_for_help: boolean;
  // Owner competences (from owner_profiles table)
  owner_competences: string[];
  owner_competences_disponible: boolean;
  owner_skill_categories: string[];
  // À propos de moi (matching), owner_profiles
  languages: string[];
  interests: string[];
  /** Autres passions en texte libre (lot SC5), écrites par OtherPassionsField. */
  other_passions: string[];
  life_pace: string;
  household_composition: string[];
  // Matching côté propriétaire
  home_ambiance: string[];
}


export interface Pet {
  id?: string;
  property_id?: string;
  species: string;
  breed: string;
  name: string;
  age: number | null;
  photo_url: string;
  character: string;
  /** Lot ANI1 : null tant que le propriétaire n'a rien choisi. */
  alone_duration: string | null;
  walk_duration: string | null;
  medication: string;
  food: string;
  special_needs: string;
  activity_level: string | null;
  owner_breed_note: string;
}

const defaultData: OwnerProfileData = {
  first_name: "", last_name: "", city: "", postal_code: "", country: "FR", bio: "", avatar_url: "",
  property_type: "", environment: "", rooms_count: 0, bedrooms_count: 0, car_required: false, car_required_answered_at: null,
  accessible: false, equipments: [], photos: [], description: "", region_highlights: "",
  environments: [],
  preferred_sitter_types: [], presence_expected: "", experience_required: false,
  specific_expectations: "", visits_allowed: "", overnight_guest: "", space_usage: [],
  smoker_accepted: "", rules_notes: "",
  meeting_preference: [], handover_preference: "", welcome_notes: "",
  news_frequency: "", news_format: [], preferred_time: "", communication_notes: "",
  skill_categories: [], available_for_help: false,
  owner_competences: [], owner_competences_disponible: false, owner_skill_categories: [],
  languages: [], interests: [], other_passions: [], life_pace: "", household_composition: [], home_ambiance: [],
};

/** Champs owner_profiles stockés en tableau de chaînes (colonnes NOT NULL côté base). */
const OWNER_ARRAY_FIELDS = [
  "home_ambiance", "household_composition", "interests", "languages",
  "preferred_sitter_types", "meeting_preference", "space_usage", "news_format",
] as const;

/** Champs owner_profiles stockés en texte : null interdit, chaîne vide acceptée. */
const OWNER_TEXT_FIELDS = [
  "presence_expected", "specific_expectations", "visits_allowed", "overnight_guest",
  "smoker_accepted", "rules_notes", "handover_preference", "welcome_notes",
  "news_frequency", "preferred_time", "communication_notes", "life_pace",
] as const;

const toStringArray = (value: unknown, limit?: number): string[] => {
  const arr = Array.isArray(value) ? value : [];
  const cleaned = arr
    .filter((v): v is string => typeof v === "string")
    .map(v => v.trim())
    .filter(v => v.length > 0);
  const unique = Array.from(new Set(cleaned));
  return typeof limit === "number" ? unique.slice(0, limit) : unique;
};

/**
 * Neutralise toute valeur qui ferait échouer l'écriture owner_profiles :
 * clés undefined, environnements hors référentiel ou au-delà de 3,
 * compétences au-delà de 10, colonnes NOT NULL reçues à null.
 */
export function sanitizeOwnerUpdate(update: Record<string, any>): Record<string, any> {
  const out: Record<string, any> = {};

  Object.entries(update ?? {}).forEach(([key, value]) => {
    if (value === undefined) return;
    out[key] = value;
  });

  if ("environments" in out) {
    out.environments = toStringArray(out.environments, undefined)
      .filter(v => ENV_KEYS.includes(v))
      .slice(0, 3);
  }
  if ("competences" in out) {
    out.competences = toStringArray(out.competences, 10);
  }
  OWNER_ARRAY_FIELDS.forEach(field => {
    if (field in out) out[field] = toStringArray(out[field]);
  });
  OWNER_TEXT_FIELDS.forEach(field => {
    if (field in out && (out[field] === null || out[field] === undefined)) out[field] = "";
  });

  return out;
}

/**
 * Nettoie un brouillon localStorage : retire les clés inconnues de
 * OwnerProfileData et applique les mêmes règles de normalisation.
 */
export function sanitizeOwnerDraft(values: unknown): Partial<OwnerProfileData> {
  if (!values || typeof values !== "object") return {};
  const known = Object.keys(defaultData);
  const filtered: Record<string, any> = {};
  Object.entries(values as Record<string, any>).forEach(([key, value]) => {
    if (known.includes(key)) filtered[key] = value;
  });
  const sanitized = sanitizeOwnerUpdate(filtered) as Record<string, any>;
  if ("owner_competences" in sanitized) {
    sanitized.owner_competences = toStringArray(sanitized.owner_competences, 10);
  }
  return sanitized as Partial<OwnerProfileData>;
}

/**
 * `recentCopy` (lot TDB1, tableau de bord) : une copie lue il y a moins de 10 s suffit, l'ouverture
 * de l'accueil ne relit pas trois fois le même profil. L'écran d'édition relit toujours la base.
 */
export function useOwnerProfile({ recentCopy = false }: { recentCopy?: boolean } = {}) {
  const readOpts = recentCopy ? { maxAgeMs: 10_000 } : { fresh: true };
  const { user, refreshProfile } = useAuth();
  const { toast } = useToast();
  const [data, setData] = useState<OwnerProfileData>(defaultData);
  const [pets, setPets] = useState<Pet[]>([]);
  const [propertyId, setPropertyId] = useState<string | null>(null);
  const [ownerProfileId, setOwnerProfileId] = useState<string | null>(null);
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
    let propertyRes: any;
    let ownerRes: any;
    let sitterRes: any;
    try {
      [profileRes, propertyRes, ownerRes, sitterRes] = await Promise.all([
        fetchMyProfile(user.id!, readOpts),
        fetchMyProperties(user.id!, { fresh: true }).then((rows) => ({ data: rows[0] ?? null, error: null })).catch((error) => ({ data: null, error })),
        fetchMyOwnerProfile(user.id!, readOpts),
        fetchMySitterProfile(user.id!, readOpts),
      ]);
      if (profileRes.error) throw profileRes.error;
      if (propertyRes.error) throw propertyRes.error;
      if (ownerRes.error) throw ownerRes.error;
      if (sitterRes.error) throw sitterRes.error;
    } catch (err) {
      logger.error("Failed to load owner profile", { error: String(err) });
      setLoadError("Impossible de charger votre profil. Vérifiez votre connexion.");
      if (!opts?.silent) setLoading(false);
      return;
    }

    const p = profileRes.data;
    const prop = propertyRes.data;
    const o = ownerRes.data;
    const sitter = sitterRes.data;

    // If owner has no competences yet, pre-populate from sitter profile
    const ownerCompetences = ((o as any)?.competences || []).length > 0
      ? (o as any).competences
      : ((sitter as any)?.competences || []);

    setData({
      first_name: p?.first_name || "", last_name: p?.last_name || "",
      city: p?.city || "", postal_code: p?.postal_code || "",
      country: (p as any)?.country || "FR",
      bio: p?.bio || "", avatar_url: p?.avatar_url || "",
      property_type: prop?.type || "", environment: prop?.environment || "",
      rooms_count: prop?.rooms_count || 0, bedrooms_count: prop?.bedrooms_count || 0,
      car_required: prop?.car_required || false, car_required_answered_at: (prop as any)?.car_required_answered_at ?? null, accessible: prop?.accessible || false,
      equipments: (prop as any)?.equipments || [], photos: (prop as any)?.photos || [],
      description: prop?.description || "", region_highlights: prop?.region_highlights || "",
      environments: (o as any)?.environments || [],
      preferred_sitter_types: o?.preferred_sitter_types || [],
      presence_expected: o?.presence_expected || "",
      experience_required: o?.experience_required || false,
      specific_expectations: o?.specific_expectations || "",
      visits_allowed: o?.visits_allowed || "",
      overnight_guest: o?.overnight_guest || "",
      space_usage: o?.space_usage || [],
      smoker_accepted: o?.smoker_accepted || "",
      rules_notes: o?.rules_notes || "",
      meeting_preference: o?.meeting_preference || [],
      handover_preference: o?.handover_preference || "",
      welcome_notes: o?.welcome_notes || "",
      news_frequency: o?.news_frequency || "",
      news_format: o?.news_format || [],
      preferred_time: o?.preferred_time || "",
      communication_notes: o?.communication_notes || "",
      skill_categories: (p as any)?.skill_categories || [],
      available_for_help: (p as any)?.available_for_help || false,
      owner_competences: ownerCompetences,
      owner_competences_disponible: (o as any)?.competences_disponible ?? (sitter as any)?.competences_disponible ?? false,
      owner_skill_categories: (p as any)?.skill_categories || [],
      languages: (o as any)?.languages || [],
      interests: (o as any)?.interests || [],
      other_passions: (o as any)?.other_passions || [],
      life_pace: (o as any)?.life_pace || "",
      household_composition: (o as any)?.household_composition || [],
      home_ambiance: (o as any)?.home_ambiance || [],
    });

    setLastSyncedAt(
      [p?.updated_at, o?.updated_at]
        .filter((value): value is string => Boolean(value))
        .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0] ?? null,
    );

    if (prop) {
      setPropertyId(prop.id);
      const petsData = (await fetchMyPets(user.id!, { fresh: true }).catch(() => [])).filter((a: any) => a.property_id === prop.id);
      setPets(petsData?.map(a => ({
        id: a.id, property_id: a.property_id, species: a.species, breed: a.breed || "",
        name: a.name, age: a.age, photo_url: a.photo_url || "", character: a.character || "",
        alone_duration: a.alone_duration || null, walk_duration: a.walk_duration || null,
        medication: a.medication || "", food: a.food || "", special_needs: a.special_needs || "",
        activity_level: a.activity_level || null,
        owner_breed_note: (a as any).owner_breed_note || "",
      })) || []);
    } else {
      setPropertyId(null);
      setPets([]);
    }
    setOwnerProfileId(o?.id ?? null);

    if (!opts?.silent) setLoading(false);
  }, [user]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Canonical score from profiles.profile_completion (RPC calculate_profile_completion).
  // Local computeCompletion was removed to avoid divergence with the dashboard.
  const [completion, setCompletion] = useState<number>(0);
  const refreshCompletion = useCallback(async () => {
    if (!user) return;
    const { data: row } = await fetchMyProfile(user.id!, readOpts);
    setCompletion(row?.profile_completion || 0);
  }, [user]);
  useEffect(() => { refreshCompletion(); }, [refreshCompletion]);

  // Vérification email : lu depuis la session (email_confirmed_at).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      // Lot P1b : session locale, aucun appel réseau.
      const { data: { session } } = await supabase.auth.getSession();
      if (!cancelled) setEmailVerified(!!session?.user?.email_confirmed_at);
    })();
    return () => { cancelled = true; };
  }, [user]);

  // Première activité proprio (lot L3) : au moins une annonce réellement
  // publiée (OWNER_PUBLISHED_STATUSES), jamais un brouillon ni une annulation.
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      const rows = await fetchMySitsIndex(user.id!).catch(() => []);
      if (!cancelled) setHasFirstActivity(rows.some((r) => OWNER_PUBLISHED_STATUSES.has(r.status)));
    })();
    return () => { cancelled = true; };
  }, [user]);



  const saveStep = useCallback(async (stepData: Partial<OwnerProfileData>): Promise<boolean> => {
    if (!user) return false;
    setSaving(true);
    const previousData = data;
    const newData = { ...data, ...stepData };
    setData(newData);

    try {
      // Profile fields
      const profileFields = ["first_name", "last_name", "city", "postal_code", "country", "bio", "avatar_url", "skill_categories", "available_for_help"] as const;
      const profileUpdate: any = {};
      profileFields.forEach(f => { if (f in stepData) profileUpdate[f] = (stepData as any)[f]; });
      // Un pays vide ne s'écrit jamais : NULL ou code réel (parité du score client/serveur).
      if ("country" in profileUpdate) profileUpdate.country = (profileUpdate.country || "").trim() || null;
      // Owner skill categories alias → canonical profiles.skill_categories
      if ("owner_skill_categories" in stepData) {
        profileUpdate.skill_categories = (stepData as any).owner_skill_categories;
      }
      // profile_completion is recomputed server-side via RPC after writes (canonical barème)
      if (Object.keys(profileUpdate).length > 0) {
        const { error } = await supabase.from("profiles").update(profileUpdate).eq("id", user.id);
        if (error) throw error;
      }

      // Property fields
      const propFieldMap: Record<string, string> = {
        property_type: "type", environment: "environment",
        rooms_count: "rooms_count", bedrooms_count: "bedrooms_count",
        car_required: "car_required", accessible: "accessible",
        // Lot L2 : photos gérées par la Galerie seule (owner_gallery), jamais par ce formulaire.
        equipments: "equipments",
        description: "description", region_highlights: "region_highlights",
      };
      const propUpdate: any = {};
      Object.entries(propFieldMap).forEach(([local, db]) => {
        if (local in stepData) propUpdate[db] = (stepData as any)[local];
      });
      if (Object.keys(propUpdate).length > 0) {
        if (propertyId) {
          const { error } = await supabase.from("properties").update(propUpdate).eq("id", propertyId);
          invalidateMyProperties(user.id!);
          if (error) throw error;
          // Lot SC4 : heure de la réponse « voiture nécessaire », écrite à
          // part. Avant la migration 0132 la colonne manque : l'écriture
          // échoue sans jamais bloquer l'enregistrement du logement.
          if ("car_required_answered_at" in stepData) {
            await saveQuietly(supabase
              .from("properties")
              .update({ car_required_answered_at: (stepData as any).car_required_answered_at } as any)
              .eq("id", propertyId), "voiture-reponse");
          }
        } else {
          const { data: newProp, error } = await supabase
            .from("properties").insert({ ...propUpdate, user_id: user.id }).select("id").single();
          invalidateMyProperties(user.id!);
          if (error) throw error;
          if (newProp) setPropertyId(newProp.id);
          // Lot SC4 : heure de la réponse « voiture nécessaire », comme à la mise à jour.
          if (newProp && "car_required_answered_at" in stepData) {
            await saveQuietly(supabase
              .from("properties")
              .update({ car_required_answered_at: (stepData as any).car_required_answered_at } as any)
              .eq("id", newProp.id), "voiture-reponse");
          }
        }
      }

      // Owner profile fields
      const ownerFields = [
        "preferred_sitter_types", "presence_expected", "experience_required",
        "specific_expectations", "visits_allowed", "overnight_guest", "space_usage",
        "smoker_accepted", "rules_notes", "meeting_preference", "handover_preference",
        "welcome_notes", "news_frequency", "news_format", "preferred_time", "communication_notes",
        "environments",
        "languages", "interests", "life_pace", "household_composition", "home_ambiance",
      ] as const;

      const ownerUpdate: any = {};
      ownerFields.forEach(f => { if (f in stepData) ownerUpdate[f] = (stepData as any)[f]; });
      // Map owner-specific competence fields
      if ("owner_competences" in stepData) ownerUpdate.competences = (stepData as any).owner_competences;
      if ("owner_competences_disponible" in stepData) ownerUpdate.competences_disponible = (stepData as any).owner_competences_disponible;
      const ownerPayload = sanitizeOwnerUpdate(ownerUpdate);
      if (Object.keys(ownerPayload).length > 0) {
        if (ownerProfileId) {
          const { error } = await supabase.from("owner_profiles").update(ownerPayload as any).eq("id", ownerProfileId);
          if (error) throw error;
        } else {
          const { data: newOwner, error } = await supabase
            .from("owner_profiles").insert({ ...ownerPayload, user_id: user.id }).select("id").single();
          if (error) throw error;
          if (newOwner) setOwnerProfileId(newOwner.id);
        }
      }

      // Recompute canonical completion server-side and refresh local + global state
      await supabase.rpc("calculate_profile_completion", { p_user_id: user.id });
      // Invalide le cache d'affinité (owner profile + pets ont pu changer).
      clearViewerOwnerCache(user.id);
      // Re-fetch fresh data from DB so the sidebar reflects committed state immediately.
      await fetchData({ silent: true });
      await refreshCompletion();
      await refreshProfile();

      toast({ title: "Sauvegardé", description: "Vos modifications ont été enregistrées." });
      return true;
    } catch (error) {
      const err = error as { message?: string; code?: string; details?: string; hint?: string };
      logger.error("Failed to save owner profile", {
        error: String(error),
        code: err?.code ?? null,
        message: err?.message ?? null,
        details: err?.details ?? null,
        hint: err?.hint ?? null,
      });
      setData(previousData);
      const description = (err?.message ?? "").trim() || "Impossible de sauvegarder.";
      toast({ variant: "destructive", title: "Erreur", description });
      return false;
    } finally {
      setSaving(false);
    }
  }, [user, data, pets.length, propertyId, ownerProfileId, fetchData, refreshCompletion, refreshProfile, toast]);

  // Whitelists pour neutraliser toute valeur invalide envoyée aux enums Postgres
  const SPECIES_VALUES = ["dog", "cat", "horse", "bird", "rodent", "fish", "reptile", "farm_animal", "nac"] as const;
  const ALONE_VALUES = ["never", "2h", "6h", "all_day"] as const;
  const WALK_VALUES = ["none", "30min", "1h", "2h_plus"] as const;
  const ACTIVITY_VALUES = ["calm", "moderate", "sportive"] as const;

  const sanitizePet = (pet: Pet) => {
    const species = (SPECIES_VALUES as readonly string[]).includes(pet.species) ? pet.species : "dog";
    // Lot ANI1 : une valeur absente ou inconnue reste vide, jamais une valeur
    // par défaut que le propriétaire n'a pas choisie.
    const pick = (v: string | null, allowed: readonly string[]) => (v && allowed.includes(v) ? v : null);
    const alone = pick(pet.alone_duration, ALONE_VALUES);
    const walk = pick(pet.walk_duration, WALK_VALUES);
    const activity = pick(pet.activity_level, ACTIVITY_VALUES);
    const ageNum = typeof pet.age === "number" && Number.isFinite(pet.age) ? pet.age : null;
    return {
      species,
      breed: pet.breed ?? "",
      name: (pet.name ?? "").trim(),
      age: ageNum,
      photo_url: pet.photo_url ? pet.photo_url : null,
      character: pet.character ?? "",
      alone_duration: alone,
      walk_duration: walk,
      medication: pet.medication ?? "",
      food: pet.food ?? "",
      special_needs: pet.special_needs ?? "",
      activity_level: activity,
      owner_breed_note: pet.owner_breed_note ?? "",
    };
  };

  const addPet = useCallback(async (pet: Pet) => {
    if (!user) {
      toast({ variant: "destructive", title: "Non connecté", description: "Veuillez vous reconnecter." });
      return;
    }
    let currentPropId = propertyId;
    if (!currentPropId) {
      const { data: newProp, error: propError } = await supabase
        .from("properties").insert({ user_id: user.id }).select("id").single();
      invalidateMyProperties(user.id!);
      if (propError || !newProp) {
        logger.error("Failed to create property before pet insert", { error: String(propError) });
        toast({ variant: "destructive", title: "Erreur", description: "Impossible de créer votre logement. Réessayez." });
        return;
      }
      currentPropId = newProp.id;
      setPropertyId(newProp.id);
    }

    const payload = { property_id: currentPropId, ...sanitizePet(pet) };
    const { data: created, error } = await supabase
      .from("pets")
      .insert(payload as any)
      .select()
      .single();
    invalidateMyPets(user.id!);

    if (error || !created) {
      logger.error("Failed to insert pet", { error: String(error), payload });
      toast({
        variant: "destructive",
        title: "Impossible d'ajouter l'animal",
        description: error?.message || "Veuillez réessayer dans un instant.",
      });
      return;
    }
    setPets(prev => [...prev, { ...pet, ...sanitizePet(pet), id: created.id, property_id: currentPropId! } as Pet]);
    if (user) clearViewerOwnerCache(user.id);
  }, [propertyId, user, toast]);

  const updatePet = useCallback(async (pet: Pet) => {
    if (!pet.id) return;
    const payload = sanitizePet(pet);
    const { error } = await supabase.from("pets").update(payload as any).eq("id", pet.id);
    invalidateMyPets(user!.id!);
    if (error) {
      logger.error("Failed to update pet", { error: String(error), payload });
      toast({
        variant: "destructive",
        title: "Impossible de mettre à jour l'animal",
        description: error.message || "Veuillez réessayer.",
      });
      return;
    }
    setPets(prev => prev.map(p => p.id === pet.id ? ({ ...pet, ...payload } as Pet) : p));
    if (user) clearViewerOwnerCache(user.id);
  }, [toast, user]);

  const removePet = useCallback(async (id: string) => {
    const { error } = await supabase.from("pets").delete().eq("id", id);
    invalidateMyPets(user!.id!);
    if (error) {
      logger.error("Failed to delete pet", { error: String(error) });
      toast({
        variant: "destructive",
        title: "Impossible de supprimer l'animal",
        description: error.message || "Veuillez réessayer.",
      });
      return;
    }
    setPets(prev => prev.filter(p => p.id !== id));
    if (user) clearViewerOwnerCache(user.id);
  }, [toast, user]);


  const uploadPhoto = useCallback(async (file: File, bucket: string): Promise<string | null> => {
    if (!user) return null;

    // Bucket avatars : validation stricte type/poids + compression avant upload.
    let toUpload: File = file;
    if (bucket === "avatars") {
      const check = validateAvatarFile(file);
      if (check.ok === false) {
        toast({ variant: "destructive", title: "Photo refusée", description: check.reason });
        return null;
      }
      try {
        toUpload = await compressAvatarFile(file);
      } catch (err) {
        logger.error("Owner avatar compression failed", { error: String(err) });
        toast({ variant: "destructive", title: "Erreur", description: "Impossible de traiter cette image." });
        return null;
      }
    }

    const ext = toUpload.name.split(".").pop() || "jpg";
    const path = bucket === "avatars"
      ? `${user.id}/avatar-${Date.now()}.${ext}`
      : `${user.id}/${Date.now()}.${ext}`;
    const { error } = await supabase.storage
      .from(bucket)
      .upload(path, toUpload, { upsert: false, contentType: toUpload.type || undefined });
    if (error) { toast({ variant: "destructive", title: "Erreur", description: "Upload échoué." }); return null; }
    const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(path);
    const publicUrl = urlData.publicUrl;

    if (bucket === "avatars") {
      const nextData = { ...data, avatar_url: publicUrl };
      const { error: updateError } = await supabase
        .from("profiles")
        .update({ avatar_url: publicUrl })
        .eq("id", user.id);

      if (updateError) {
        logger.error("Failed to persist owner avatar", { error: String(updateError) });
        toast({ variant: "destructive", title: "Erreur", description: "Photo envoyée mais non sauvegardée." });
        return null;
      }

      setData(nextData);
      await supabase.rpc("calculate_profile_completion", { p_user_id: user.id });
      await refreshCompletion();
      await refreshProfile();
    }

    return publicUrl;
  }, [user, toast, data, refreshCompletion, refreshProfile]);

  return {
    data, pets, loading, saving, propertyId, lastSyncedAt,
    saveStep, addPet, updatePet, removePet, uploadPhoto,
    completion,
    loadError,
    reload: () => fetchData(),
    emailVerified,
    hasFirstActivity,
  };
}
