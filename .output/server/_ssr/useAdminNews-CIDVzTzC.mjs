import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as useAdmin } from "./useAdmin-Ce4K94I0.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useAdminNews-CIDVzTzC.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var ADMIN_NEWS_PATHS = {
	listings: "/admin/listings",
	entraide: "/admin/small-missions"
};
var NEWS_DEFAULT_WINDOW_MS = 6048e5;
var ADMIN_NEWS_SEEN_EVENT = "admin-news-seen";
var storageKey = (k, userId) => `admin.news.seen.${k}:${userId}`;
/**
* Date du repère : dernière ouverture de la page, sinon 7 jours avant
* maintenant, gardée tout de suite pour que le repère (et la clé de lecture)
* ne bouge plus d'un affichage à l'autre.
*/
function readNewsSince(k, userId, now = Date.now()) {
	try {
		const v = localStorage.getItem(storageKey(k, userId));
		if (v && !Number.isNaN(Date.parse(v))) return v;
		const first = (/* @__PURE__ */ new Date(now - NEWS_DEFAULT_WINDOW_MS)).toISOString();
		localStorage.setItem(storageKey(k, userId), first);
		return first;
	} catch {
		const hour = Math.floor((now - NEWS_DEFAULT_WINDOW_MS) / 36e5) * 36e5;
		return new Date(hour).toISOString();
	}
}
/** Page de nouveautés ouverte par ce chemin, s'il y en a une. */
function newsKeyForPath(pathname) {
	for (const k of Object.keys(ADMIN_NEWS_PATHS)) {
		const p = ADMIN_NEWS_PATHS[k];
		if (pathname === p || pathname.startsWith(p + "/")) return k;
	}
	return null;
}
var prevKey = (k, userId) => `admin.news.prev.${k}:${userId}`;
/** Ouvrir la page pose le repère : le compteur s'efface. */
function markAdminNewsSeen(pathname, userId, now = Date.now()) {
	const k = newsKeyForPath(pathname);
	if (!k || !userId) return;
	try {
		const last = localStorage.getItem(storageKey(k, userId));
		if (last && !Number.isNaN(Date.parse(last)) && now - Date.parse(last) > 6e5) localStorage.setItem(prevKey(k, userId), last);
		localStorage.setItem(storageKey(k, userId), new Date(now).toISOString());
	} catch {}
	if (typeof window !== "undefined") window.dispatchEvent(new Event(ADMIN_NEWS_SEEN_EVENT));
}
/**
* Lot ADM19 : à lire au premier rendu de la page, avant que son ouverture ne
* pose le repère. Donne la date depuis laquelle une ligne compte comme
* « Nouvelle » : la fin de la visite précédente, stable pendant toute la
* visite en cours (même en quittant la page et en y revenant).
*/
function readNewsVisitSince(k, userId, now = Date.now()) {
	const seen = readNewsSince(k, userId, now);
	try {
		const prev = localStorage.getItem(prevKey(k, userId));
		if (!(now - Date.parse(seen) > 6e5) && prev && !Number.isNaN(Date.parse(prev))) return prev;
	} catch {}
	return seen;
}
/** Une annonce de garde mise en ligne depuis la date donnée (même règle que le compteur). */
function isNewListing(l, since) {
	if (!since || !l.published_at) return false;
	if (![
		"published",
		"confirmed",
		"in_progress"
	].includes(l.status ?? "")) return false;
	return Date.parse(l.published_at) >= Date.parse(since);
}
/** Un besoin d'entraide déposé depuis la date donnée (même règle que le compteur). */
function isNewMission(m, since) {
	if (!since || !m.created_at) return false;
	if (m.mission_type !== "besoin" || m.status === "cancelled" || m.hidden_at || m.moderation_hidden_at) return false;
	return Date.parse(m.created_at) >= Date.parse(since);
}
/** Texte lu pour le total des nouveautés (bouton du menu mobile). */
function newsTotalLabel(n) {
	const parts = [];
	if (n.listings && n.listings > 0) parts.push(n.listings > 1 ? `${n.listings} nouvelles annonces` : "1 nouvelle annonce");
	if (n.entraide && n.entraide > 0) parts.push(n.entraide > 1 ? `${n.entraide} nouveaux besoins d'entraide` : "1 nouveau besoin d'entraide");
	return parts.length ? `${parts.join(", ")} depuis votre dernière visite` : null;
}
async function fetchAdminNews(since) {
	const [sits, missions] = await Promise.all([supabase.from("sits").select("id", {
		count: "exact",
		head: true
	}).gte("published_at", since.listings).in("status", [
		"published",
		"confirmed",
		"in_progress"
	]), supabase.from("small_missions").select("id", {
		count: "exact",
		head: true
	}).gte("created_at", since.entraide).eq("mission_type", "besoin").neq("status", "cancelled").is("hidden_at", null).is("moderation_hidden_at", null)]);
	if (sits.error) throw sits.error;
	if (missions.error) throw missions.error;
	return {
		listings: sits.count ?? 0,
		entraide: missions.count ?? 0
	};
}
/** Texte du compteur : rien à zéro ou en échec (une information, jamais un faux 0 ni un « ? »). */
function newsText(n) {
	if (!n || n <= 0) return null;
	return n > 99 ? "99+" : String(n);
}
function newsLabel(k, n) {
	if (k === "listings") return n > 1 ? `${n} nouvelles annonces depuis votre dernière visite` : "1 nouvelle annonce depuis votre dernière visite";
	return n > 1 ? `${n} nouveaux besoins d'entraide depuis votre dernière visite` : "1 nouveau besoin d'entraide depuis votre dernière visite";
}
function useAdminNews(adminConfirmed) {
	const { user } = useAuth();
	const admin = useAdmin();
	const isAdmin = adminConfirmed ?? (admin.isAdmin && !admin.loading);
	const userId = user?.id;
	const [tick, setTick] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		const on = () => setTick((t) => t + 1);
		window.addEventListener(ADMIN_NEWS_SEEN_EVENT, on);
		return () => window.removeEventListener(ADMIN_NEWS_SEEN_EVENT, on);
	}, []);
	const since = userId ? {
		listings: readNewsSince("listings", userId),
		entraide: readNewsSince("entraide", userId)
	} : null;
	return useQuery({
		queryKey: [
			"admin-news",
			userId,
			since?.listings,
			since?.entraide,
			tick
		],
		queryFn: () => fetchAdminNews(since),
		enabled: !!since && isAdmin === true,
		staleTime: 6e4,
		refetchInterval: 12e4,
		refetchOnWindowFocus: true,
		retry: 1
	}).data ?? {};
}
//#endregion
export { newsText as a, useAdminNews as c, newsLabel as i, isNewMission as n, newsTotalLabel as o, markAdminNewsSeen as r, readNewsVisitSince as s, isNewListing as t };
