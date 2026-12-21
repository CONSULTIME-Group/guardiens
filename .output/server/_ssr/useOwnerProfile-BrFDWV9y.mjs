import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { a as fetchMySitterProfile, i as fetchMyProfile, m as useAuth, r as fetchMyOwnerProfile } from "./AuthContext-DiC29hUm.mjs";
import { n as logger } from "./logger-Yp1Jdho3.mjs";
import { n as useToast } from "./use-toast-KrvZ-dr_.mjs";
import { c as fetchMyProperties, h as invalidateMyProperties, m as invalidateMyPets, s as fetchMyPets, u as fetchMySitsIndex } from "./dashboardShared-Bv48JA4P.mjs";
import { r as compressAvatarFile } from "./compressImage-BmVg-5mv.mjs";
import { t as clearViewerOwnerCache } from "./useViewerOwnerForAffinity-DQiTOAk4.mjs";
import { t as ENV_KEYS } from "./EnvironmentPills-DkuW9XnX.mjs";
import { t as validateAvatarFile } from "./validateAvatarFile-CRqIe1WM.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useOwnerProfile-BrFDWV9y.js
var import_react = /* @__PURE__ */ __toESM(require_react());
/** Statuts prouvant qu'une annonce a été publiée. */
var OWNER_PUBLISHED_STATUSES = /* @__PURE__ */ new Set([
	"published",
	"confirmed",
	"in_progress",
	"completed"
]);
var defaultData = {
	first_name: "",
	last_name: "",
	city: "",
	postal_code: "",
	country: "FR",
	bio: "",
	avatar_url: "",
	property_type: "",
	environment: "",
	rooms_count: 0,
	bedrooms_count: 0,
	car_required: false,
	car_required_answered_at: null,
	accessible: false,
	equipments: [],
	photos: [],
	description: "",
	region_highlights: "",
	environments: [],
	preferred_sitter_types: [],
	presence_expected: "",
	experience_required: false,
	specific_expectations: "",
	visits_allowed: "",
	overnight_guest: "",
	space_usage: [],
	smoker_accepted: "",
	rules_notes: "",
	meeting_preference: [],
	handover_preference: "",
	welcome_notes: "",
	news_frequency: "",
	news_format: [],
	preferred_time: "",
	communication_notes: "",
	skill_categories: [],
	available_for_help: false,
	owner_competences: [],
	owner_competences_disponible: false,
	owner_skill_categories: [],
	languages: [],
	interests: [],
	other_passions: [],
	life_pace: "",
	household_composition: [],
	home_ambiance: []
};
/** Champs owner_profiles stockés en tableau de chaînes (colonnes NOT NULL côté base). */
var OWNER_ARRAY_FIELDS = [
	"home_ambiance",
	"household_composition",
	"interests",
	"languages",
	"preferred_sitter_types",
	"meeting_preference",
	"space_usage",
	"news_format"
];
/** Champs owner_profiles stockés en texte : null interdit, chaîne vide acceptée. */
var OWNER_TEXT_FIELDS = [
	"presence_expected",
	"specific_expectations",
	"visits_allowed",
	"overnight_guest",
	"smoker_accepted",
	"rules_notes",
	"handover_preference",
	"welcome_notes",
	"news_frequency",
	"preferred_time",
	"communication_notes",
	"life_pace"
];
var toStringArray = (value, limit) => {
	const cleaned = (Array.isArray(value) ? value : []).filter((v) => typeof v === "string").map((v) => v.trim()).filter((v) => v.length > 0);
	const unique = Array.from(new Set(cleaned));
	return typeof limit === "number" ? unique.slice(0, limit) : unique;
};
/**
* Neutralise toute valeur qui ferait échouer l'écriture owner_profiles :
* clés undefined, environnements hors référentiel ou au-delà de 3,
* compétences au-delà de 10, colonnes NOT NULL reçues à null.
*/
function sanitizeOwnerUpdate(update) {
	const out = {};
	Object.entries(update ?? {}).forEach(([key, value]) => {
		if (value === void 0) return;
		out[key] = value;
	});
	if ("environments" in out) out.environments = toStringArray(out.environments, void 0).filter((v) => ENV_KEYS.includes(v)).slice(0, 3);
	if ("competences" in out) out.competences = toStringArray(out.competences, 10);
	OWNER_ARRAY_FIELDS.forEach((field) => {
		if (field in out) out[field] = toStringArray(out[field]);
	});
	OWNER_TEXT_FIELDS.forEach((field) => {
		if (field in out && (out[field] === null || out[field] === void 0)) out[field] = "";
	});
	return out;
}
/**
* Nettoie un brouillon localStorage : retire les clés inconnues de
* OwnerProfileData et applique les mêmes règles de normalisation.
*/
function sanitizeOwnerDraft(values) {
	if (!values || typeof values !== "object") return {};
	const known = Object.keys(defaultData);
	const filtered = {};
	Object.entries(values).forEach(([key, value]) => {
		if (known.includes(key)) filtered[key] = value;
	});
	const sanitized = sanitizeOwnerUpdate(filtered);
	if ("owner_competences" in sanitized) sanitized.owner_competences = toStringArray(sanitized.owner_competences, 10);
	return sanitized;
}
function useOwnerProfile() {
	const { user, refreshProfile } = useAuth();
	const { toast } = useToast();
	const [data, setData] = (0, import_react.useState)(defaultData);
	const [pets, setPets] = (0, import_react.useState)([]);
	const [propertyId, setPropertyId] = (0, import_react.useState)(null);
	const [ownerProfileId, setOwnerProfileId] = (0, import_react.useState)(null);
	const [lastSyncedAt, setLastSyncedAt] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [loadError, setLoadError] = (0, import_react.useState)(null);
	const [emailVerified, setEmailVerified] = (0, import_react.useState)(false);
	const [hasFirstActivity, setHasFirstActivity] = (0, import_react.useState)(false);
	const fetchData = (0, import_react.useCallback)(async (opts) => {
		if (!user) return;
		if (!opts?.silent) setLoading(true);
		setLoadError(null);
		let profileRes;
		let propertyRes;
		let ownerRes;
		let sitterRes;
		try {
			[profileRes, propertyRes, ownerRes, sitterRes] = await Promise.all([
				fetchMyProfile(user.id, { fresh: true }),
				fetchMyProperties(user.id, { fresh: true }).then((rows) => ({
					data: rows[0] ?? null,
					error: null
				})).catch((error) => ({
					data: null,
					error
				})),
				fetchMyOwnerProfile(user.id, { fresh: true }),
				fetchMySitterProfile(user.id, { fresh: true })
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
		const ownerCompetences = (o?.competences || []).length > 0 ? o.competences : sitter?.competences || [];
		setData({
			first_name: p?.first_name || "",
			last_name: p?.last_name || "",
			city: p?.city || "",
			postal_code: p?.postal_code || "",
			country: p?.country || "FR",
			bio: p?.bio || "",
			avatar_url: p?.avatar_url || "",
			property_type: prop?.type || "",
			environment: prop?.environment || "",
			rooms_count: prop?.rooms_count || 0,
			bedrooms_count: prop?.bedrooms_count || 0,
			car_required: prop?.car_required || false,
			car_required_answered_at: prop?.car_required_answered_at ?? null,
			accessible: prop?.accessible || false,
			equipments: prop?.equipments || [],
			photos: prop?.photos || [],
			description: prop?.description || "",
			region_highlights: prop?.region_highlights || "",
			environments: o?.environments || [],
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
			skill_categories: p?.skill_categories || [],
			available_for_help: p?.available_for_help || false,
			owner_competences: ownerCompetences,
			owner_competences_disponible: o?.competences_disponible ?? sitter?.competences_disponible ?? false,
			owner_skill_categories: p?.skill_categories || [],
			languages: o?.languages || [],
			interests: o?.interests || [],
			other_passions: o?.other_passions || [],
			life_pace: o?.life_pace || "",
			household_composition: o?.household_composition || [],
			home_ambiance: o?.home_ambiance || []
		});
		setLastSyncedAt([p?.updated_at, o?.updated_at].filter((value) => Boolean(value)).sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0] ?? null);
		if (prop) {
			setPropertyId(prop.id);
			const petsData = (await fetchMyPets(user.id, { fresh: true }).catch(() => [])).filter((a) => a.property_id === prop.id);
			setPets(petsData?.map((a) => ({
				id: a.id,
				property_id: a.property_id,
				species: a.species,
				breed: a.breed || "",
				name: a.name,
				age: a.age,
				photo_url: a.photo_url || "",
				character: a.character || "",
				alone_duration: a.alone_duration || null,
				walk_duration: a.walk_duration || null,
				medication: a.medication || "",
				food: a.food || "",
				special_needs: a.special_needs || "",
				activity_level: a.activity_level || null,
				owner_breed_note: a.owner_breed_note || ""
			})) || []);
		} else {
			setPropertyId(null);
			setPets([]);
		}
		setOwnerProfileId(o?.id ?? null);
		if (!opts?.silent) setLoading(false);
	}, [user]);
	(0, import_react.useEffect)(() => {
		fetchData();
	}, [fetchData]);
	const [completion, setCompletion] = (0, import_react.useState)(0);
	const refreshCompletion = (0, import_react.useCallback)(async () => {
		if (!user) return;
		const { data: row } = await fetchMyProfile(user.id, { fresh: true });
		setCompletion(row?.profile_completion || 0);
	}, [user]);
	(0, import_react.useEffect)(() => {
		refreshCompletion();
	}, [refreshCompletion]);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		(async () => {
			const { data: { session } } = await supabase.auth.getSession();
			if (!cancelled) setEmailVerified(!!session?.user?.email_confirmed_at);
		})();
		return () => {
			cancelled = true;
		};
	}, [user]);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		let cancelled = false;
		(async () => {
			const rows = await fetchMySitsIndex(user.id).catch(() => []);
			if (!cancelled) setHasFirstActivity(rows.some((r) => OWNER_PUBLISHED_STATUSES.has(r.status)));
		})();
		return () => {
			cancelled = true;
		};
	}, [user]);
	const saveStep = (0, import_react.useCallback)(async (stepData) => {
		if (!user) return false;
		setSaving(true);
		const previousData = data;
		const newData = {
			...data,
			...stepData
		};
		setData(newData);
		try {
			const profileFields = [
				"first_name",
				"last_name",
				"city",
				"postal_code",
				"country",
				"bio",
				"avatar_url",
				"skill_categories",
				"available_for_help"
			];
			const profileUpdate = {};
			profileFields.forEach((f) => {
				if (f in stepData) profileUpdate[f] = stepData[f];
			});
			if ("country" in profileUpdate) profileUpdate.country = (profileUpdate.country || "").trim() || null;
			if ("owner_skill_categories" in stepData) profileUpdate.skill_categories = stepData.owner_skill_categories;
			if (Object.keys(profileUpdate).length > 0) {
				const { error } = await supabase.from("profiles").update(profileUpdate).eq("id", user.id);
				if (error) throw error;
			}
			const propFieldMap = {
				property_type: "type",
				environment: "environment",
				rooms_count: "rooms_count",
				bedrooms_count: "bedrooms_count",
				car_required: "car_required",
				accessible: "accessible",
				equipments: "equipments",
				description: "description",
				region_highlights: "region_highlights"
			};
			const propUpdate = {};
			Object.entries(propFieldMap).forEach(([local, db]) => {
				if (local in stepData) propUpdate[db] = stepData[local];
			});
			if (Object.keys(propUpdate).length > 0) if (propertyId) {
				const { error } = await supabase.from("properties").update(propUpdate).eq("id", propertyId);
				invalidateMyProperties(user.id);
				if (error) throw error;
				if ("car_required_answered_at" in stepData) await supabase.from("properties").update({ car_required_answered_at: stepData.car_required_answered_at }).eq("id", propertyId);
			} else {
				const { data: newProp, error } = await supabase.from("properties").insert({
					...propUpdate,
					user_id: user.id
				}).select("id").single();
				invalidateMyProperties(user.id);
				if (error) throw error;
				if (newProp) setPropertyId(newProp.id);
				if (newProp && "car_required_answered_at" in stepData) await supabase.from("properties").update({ car_required_answered_at: stepData.car_required_answered_at }).eq("id", newProp.id);
			}
			const ownerFields = [
				"preferred_sitter_types",
				"presence_expected",
				"experience_required",
				"specific_expectations",
				"visits_allowed",
				"overnight_guest",
				"space_usage",
				"smoker_accepted",
				"rules_notes",
				"meeting_preference",
				"handover_preference",
				"welcome_notes",
				"news_frequency",
				"news_format",
				"preferred_time",
				"communication_notes",
				"environments",
				"languages",
				"interests",
				"life_pace",
				"household_composition",
				"home_ambiance"
			];
			const ownerUpdate = {};
			ownerFields.forEach((f) => {
				if (f in stepData) ownerUpdate[f] = stepData[f];
			});
			if ("owner_competences" in stepData) ownerUpdate.competences = stepData.owner_competences;
			if ("owner_competences_disponible" in stepData) ownerUpdate.competences_disponible = stepData.owner_competences_disponible;
			const ownerPayload = sanitizeOwnerUpdate(ownerUpdate);
			if (Object.keys(ownerPayload).length > 0) if (ownerProfileId) {
				const { error } = await supabase.from("owner_profiles").update(ownerPayload).eq("id", ownerProfileId);
				if (error) throw error;
			} else {
				const { data: newOwner, error } = await supabase.from("owner_profiles").insert({
					...ownerPayload,
					user_id: user.id
				}).select("id").single();
				if (error) throw error;
				if (newOwner) setOwnerProfileId(newOwner.id);
			}
			await supabase.rpc("calculate_profile_completion", { p_user_id: user.id });
			clearViewerOwnerCache(user.id);
			await fetchData({ silent: true });
			await refreshCompletion();
			await refreshProfile();
			toast({
				title: "Sauvegardé",
				description: "Vos modifications ont été enregistrées."
			});
			return true;
		} catch (error) {
			const err = error;
			logger.error("Failed to save owner profile", {
				error: String(error),
				code: err?.code ?? null,
				message: err?.message ?? null,
				details: err?.details ?? null,
				hint: err?.hint ?? null
			});
			setData(previousData);
			const description = (err?.message ?? "").trim() || "Impossible de sauvegarder.";
			toast({
				variant: "destructive",
				title: "Erreur",
				description
			});
			return false;
		} finally {
			setSaving(false);
		}
	}, [
		user,
		data,
		pets.length,
		propertyId,
		ownerProfileId,
		fetchData,
		refreshCompletion,
		refreshProfile,
		toast
	]);
	const SPECIES_VALUES = [
		"dog",
		"cat",
		"horse",
		"bird",
		"rodent",
		"fish",
		"reptile",
		"farm_animal",
		"nac"
	];
	const ALONE_VALUES = [
		"never",
		"2h",
		"6h",
		"all_day"
	];
	const WALK_VALUES = [
		"none",
		"30min",
		"1h",
		"2h_plus"
	];
	const ACTIVITY_VALUES = [
		"calm",
		"moderate",
		"sportive"
	];
	const sanitizePet = (pet) => {
		const species = SPECIES_VALUES.includes(pet.species) ? pet.species : "dog";
		const pick = (v, allowed) => v && allowed.includes(v) ? v : null;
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
			owner_breed_note: pet.owner_breed_note ?? ""
		};
	};
	return {
		data,
		pets,
		loading,
		saving,
		propertyId,
		lastSyncedAt,
		saveStep,
		addPet: (0, import_react.useCallback)(async (pet) => {
			if (!user) {
				toast({
					variant: "destructive",
					title: "Non connecté",
					description: "Veuillez vous reconnecter."
				});
				return;
			}
			let currentPropId = propertyId;
			if (!currentPropId) {
				const { data: newProp, error: propError } = await supabase.from("properties").insert({ user_id: user.id }).select("id").single();
				invalidateMyProperties(user.id);
				if (propError || !newProp) {
					logger.error("Failed to create property before pet insert", { error: String(propError) });
					toast({
						variant: "destructive",
						title: "Erreur",
						description: "Impossible de créer votre logement. Réessayez."
					});
					return;
				}
				currentPropId = newProp.id;
				setPropertyId(newProp.id);
			}
			const payload = {
				property_id: currentPropId,
				...sanitizePet(pet)
			};
			const { data: created, error } = await supabase.from("pets").insert(payload).select().single();
			invalidateMyPets(user.id);
			if (error || !created) {
				logger.error("Failed to insert pet", {
					error: String(error),
					payload
				});
				toast({
					variant: "destructive",
					title: "Impossible d'ajouter l'animal",
					description: error?.message || "Veuillez réessayer dans un instant."
				});
				return;
			}
			setPets((prev) => [...prev, {
				...pet,
				...sanitizePet(pet),
				id: created.id,
				property_id: currentPropId
			}]);
			if (user) clearViewerOwnerCache(user.id);
		}, [
			propertyId,
			user,
			toast
		]),
		updatePet: (0, import_react.useCallback)(async (pet) => {
			if (!pet.id) return;
			const payload = sanitizePet(pet);
			const { error } = await supabase.from("pets").update(payload).eq("id", pet.id);
			invalidateMyPets(user.id);
			if (error) {
				logger.error("Failed to update pet", {
					error: String(error),
					payload
				});
				toast({
					variant: "destructive",
					title: "Impossible de mettre à jour l'animal",
					description: error.message || "Veuillez réessayer."
				});
				return;
			}
			setPets((prev) => prev.map((p) => p.id === pet.id ? {
				...pet,
				...payload
			} : p));
			if (user) clearViewerOwnerCache(user.id);
		}, [toast, user]),
		removePet: (0, import_react.useCallback)(async (id) => {
			const { error } = await supabase.from("pets").delete().eq("id", id);
			invalidateMyPets(user.id);
			if (error) {
				logger.error("Failed to delete pet", { error: String(error) });
				toast({
					variant: "destructive",
					title: "Impossible de supprimer l'animal",
					description: error.message || "Veuillez réessayer."
				});
				return;
			}
			setPets((prev) => prev.filter((p) => p.id !== id));
			if (user) clearViewerOwnerCache(user.id);
		}, [toast, user]),
		uploadPhoto: (0, import_react.useCallback)(async (file, bucket) => {
			if (!user) return null;
			let toUpload = file;
			if (bucket === "avatars") {
				const check = validateAvatarFile(file);
				if (check.ok === false) {
					toast({
						variant: "destructive",
						title: "Photo refusée",
						description: check.reason
					});
					return null;
				}
				try {
					toUpload = await compressAvatarFile(file);
				} catch (err) {
					logger.error("Owner avatar compression failed", { error: String(err) });
					toast({
						variant: "destructive",
						title: "Erreur",
						description: "Impossible de traiter cette image."
					});
					return null;
				}
			}
			const ext = toUpload.name.split(".").pop() || "jpg";
			const path = bucket === "avatars" ? `${user.id}/avatar-${Date.now()}.${ext}` : `${user.id}/${Date.now()}.${ext}`;
			const { error } = await supabase.storage.from(bucket).upload(path, toUpload, {
				upsert: false,
				contentType: toUpload.type || void 0
			});
			if (error) {
				toast({
					variant: "destructive",
					title: "Erreur",
					description: "Upload échoué."
				});
				return null;
			}
			const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(path);
			const publicUrl = urlData.publicUrl;
			if (bucket === "avatars") {
				const nextData = {
					...data,
					avatar_url: publicUrl
				};
				const { error: updateError } = await supabase.from("profiles").update({ avatar_url: publicUrl }).eq("id", user.id);
				if (updateError) {
					logger.error("Failed to persist owner avatar", { error: String(updateError) });
					toast({
						variant: "destructive",
						title: "Erreur",
						description: "Photo envoyée mais non sauvegardée."
					});
					return null;
				}
				setData(nextData);
				await supabase.rpc("calculate_profile_completion", { p_user_id: user.id });
				await refreshCompletion();
				await refreshProfile();
			}
			return publicUrl;
		}, [
			user,
			toast,
			data,
			refreshCompletion,
			refreshProfile
		]),
		completion,
		loadError,
		reload: () => fetchData(),
		emailVerified,
		hasFirstActivity
	};
}
//#endregion
export { useOwnerProfile as n, sanitizeOwnerDraft as t };
