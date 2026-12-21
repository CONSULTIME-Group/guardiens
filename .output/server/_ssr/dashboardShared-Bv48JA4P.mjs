import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { r as getAppQueryClient } from "./appQueryClient-4f2i5rmK.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/dashboardShared-Bv48JA4P.js
/**
* Lectures partagées du tableau de bord (lot P1b).
*
* Plusieurs blocs (Alma, pastilles de navigation, action prioritaire,
* profil propriétaire) lisent les mêmes listes du membre connecté : ses
* annonces, ses coups de main, ses candidatures, ses écussons, sa fiche
* d'urgence. Chaque liste est lue une seule fois, en version « index »
* (colonnes légères), et partagée par le cache React Query. Chaque
* lecteur dérive ensuite ce dont il a besoin.
*
* Hors application (tests sans client enregistré), chaque appel relit.
*/
var DASHBOARD_SHARED_STALE_MS = 6e4;
/**
* Logements et animaux : écrits depuis plusieurs écrans. Fenêtre courte,
* juste assez pour dédoublonner le chargement d'une page.
*/
var HOME_SHARED_STALE_MS = 1e4;
/** Lecture mise en cache partagée (réutilisée par lib/ownerSpaceReads, lot P4). */
async function cached(key, fn) {
	const client = getAppQueryClient();
	if (!client) return fn();
	return client.fetchQuery({
		queryKey: key,
		queryFn: fn,
		staleTime: DASHBOARD_SHARED_STALE_MS
	});
}
/**
* Lot P3 : annonces complètes du membre (avec candidatures), lues une seule
* fois. Le tableau de bord propriétaire les affiche, l'index en dérive.
* `fresh` force une relecture (bouton Réessayer, retour sur l'onglet).
*/
function fetchMySitsFull(userId, opts) {
	const key = ["my-sits-full", userId];
	if (opts?.fresh) getAppQueryClient()?.removeQueries({
		queryKey: key,
		exact: true
	});
	return cached(key, async () => {
		const { data, error } = await supabase.from("sits").select("*, applications(id, status, sitter_id, guide_read_at)").eq("user_id", userId).order("created_at", { ascending: false });
		if (error) throw error;
		return data ?? [];
	});
}
/**
* Lot L5 : après une publication, l'accueil relit les annonces (sinon le récit
* raconterait encore le brouillon pendant la fenêtre de 60 s du cache).
*/
function invalidateMySits(userId) {
	getAppQueryClient()?.removeQueries({
		queryKey: ["my-sits-full", userId],
		exact: true
	});
}
/** Lot L8 : après une candidature envoyée, l'accueil gardien relit ses candidatures. */
function invalidateMySentApplications(userId) {
	getAppQueryClient()?.removeQueries({
		queryKey: ["my-applications-index", userId],
		exact: true
	});
}
/** Lot L6 : après une réponse à une candidature, l'accueil relit les candidatures et les annonces. */
function invalidateMyApplications(userId) {
	getAppQueryClient()?.removeQueries({
		queryKey: ["applications-on-my-sits", userId],
		exact: true
	});
	invalidateMySits(userId);
}
var ts = (v) => v ? Date.parse(v) || 0 : 0;
/** Annonces du membre, triées updated_at desc puis created_at desc. */
async function fetchMySitsIndex(userId) {
	return (await fetchMySitsFull(userId)).map((r) => ({
		id: r.id,
		status: r.status,
		start_date: r.start_date ?? null,
		updated_at: r.updated_at ?? null,
		created_at: r.created_at ?? null
	})).sort((a, b) => {
		const ua = a.updated_at ? ts(a.updated_at) : -Infinity;
		const ub = b.updated_at ? ts(b.updated_at) : -Infinity;
		if (ub !== ua) return ub - ua;
		return ts(b.created_at) - ts(a.created_at);
	});
}
/** Coups de main publiés par le membre (tous statuts, réponses incluses), plus récents d'abord. */
function fetchMySmallMissionsIndex(userId) {
	return cached(["my-small-missions-index", userId], async () => {
		const { data, error } = await supabase.from("small_missions").select("id, title, category, slug, city, date_needed, status, created_at, updated_at, close_reason, user_id, small_mission_responses(id, status)").eq("user_id", userId).order("created_at", { ascending: false });
		if (error) throw error;
		return data ?? [];
	});
}
/** Candidatures envoyées par le membre, annonce jointe, plus récentes d'abord. */
function fetchMyApplicationsIndex(userId) {
	return cached(["my-applications-index", userId], async () => {
		const { data, error } = await supabase.from("applications").select("*, sit:sits(id, title, city, start_date, end_date, status, user_id, property_id, properties:property_id(photos))").eq("sitter_id", userId).order("created_at", { ascending: false });
		if (error) throw error;
		return data ?? [];
	});
}
/** Écussons du membre, plus récents d'abord. */
function fetchMyBadges(userId) {
	return cached(["my-badges", userId], async () => {
		const { data, error } = await supabase.from("badge_attributions").select("id, badge_id, created_at").eq("user_id", userId).order("created_at", { ascending: false });
		if (error) throw error;
		return data ?? [];
	});
}
/** Fiche gardien d'urgence du membre (identifiant seul), ou null. */
function fetchMyEmergencyProfileId(userId) {
	return cached(["my-emergency-profile-id", userId], async () => {
		const { data, error } = await supabase.from("emergency_sitter_profiles").select("id").eq("user_id", userId).maybeSingle();
		if (error) throw error;
		return data?.id ?? null;
	});
}
/** Logements du membre (toutes colonnes), plus anciens d'abord. */
function fetchMyProperties(userId, opts) {
	const run = async () => {
		const { data, error } = await supabase.from("properties").select("*").eq("user_id", userId).order("created_at", { ascending: true });
		if (error) throw error;
		return data ?? [];
	};
	const client = getAppQueryClient();
	if (!client) return run();
	return client.fetchQuery({
		queryKey: ["my-properties", userId],
		queryFn: run,
		staleTime: opts?.fresh ? 0 : HOME_SHARED_STALE_MS
	});
}
/** Invalide les logements partagés après une écriture. */
function invalidateMyProperties(userId) {
	getAppQueryClient()?.invalidateQueries({ queryKey: ["my-properties", userId] });
}
/** Conversations du membre (identifiants seuls). */
function fetchMyConversationsIndex(userId) {
	return cached(["my-conversations-index", userId], async () => {
		const { data, error } = await supabase.from("conversations").select("id, small_mission_id").or(`owner_id.eq.${userId},sitter_id.eq.${userId}`);
		if (error) throw error;
		return data ?? [];
	});
}
var OPEN_PUBLISHED_SITS_SELECT = "id, title, city, start_date, end_date, user_id, property_id, status, created_at, is_urgent, cover_photo_url, accepts_sitter_pets, accepts_sitter_children, departement_code, environments, accepting_applications, properties:property_id(photos, type, environment, cover_photo_url)";
/**
* Annonces publiées non terminées des autres membres, plus récentes d'abord
* (lot P1b). Partagée par « Annonces autour » et le classement « Pour vous »
* du gardien : une seule lecture au lieu de trois (liste, compte, vivier).
* Aucun filtre ajouté : chaque lecteur applique ses propres conditions.
*/
function fetchOpenPublishedSits(userId) {
	const todayIso = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	return cached([
		"open-published-sits",
		userId,
		todayIso
	], async () => {
		const { data, error } = await supabase.from("sits").select(OPEN_PUBLISHED_SITS_SELECT).eq("status", "published").neq("user_id", userId).gte("end_date", todayIso).order("created_at", { ascending: false }).limit(500);
		return {
			rows: data ?? [],
			error: error ?? null
		};
	});
}
/** Animaux de tous les logements du membre (toutes colonnes). */
function fetchMyPets(userId, opts) {
	const run = async () => {
		const ids = (await fetchMyProperties(userId)).map((p) => p.id).filter(Boolean);
		if (ids.length === 0) return [];
		const { data, error } = await supabase.from("pets").select("*").in("property_id", ids);
		if (error) throw error;
		return data ?? [];
	};
	const client = getAppQueryClient();
	if (!client) return run();
	return client.fetchQuery({
		queryKey: ["my-pets", userId],
		queryFn: run,
		staleTime: opts?.fresh ? 0 : HOME_SHARED_STALE_MS
	});
}
function invalidateMyPets(userId) {
	getAppQueryClient()?.invalidateQueries({ queryKey: ["my-pets", userId] });
}
/**
* Candidatures reçues sur les annonces du membre, plus récentes d'abord,
* avec les politiques accompagnants de l'annonce (contexte d'affinité).
*/
function fetchApplicationsOnMySits(userId) {
	return cached(["applications-on-my-sits", userId], async () => {
		const ids = (await fetchMySitsIndex(userId)).map((s) => s.id);
		if (ids.length === 0) return [];
		const { data, error } = await supabase.from("applications").select("*, sit:sits(title, start_date, end_date, accepts_sitter_pets, accepts_sitter_children)").in("sit_id", ids).order("created_at", { ascending: false }).limit(500);
		if (error) throw error;
		return data ?? [];
	});
}
//#endregion
export { invalidateMySits as _, fetchMyConversationsIndex as a, fetchMyProperties as c, fetchMySmallMissionsIndex as d, fetchOpenPublishedSits as f, invalidateMySentApplications as g, invalidateMyProperties as h, fetchMyBadges as i, fetchMySitsFull as l, invalidateMyPets as m, fetchApplicationsOnMySits as n, fetchMyEmergencyProfileId as o, invalidateMyApplications as p, fetchMyApplicationsIndex as r, fetchMyPets as s, cached as t, fetchMySitsIndex as u };
