import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as startOfWeek } from "../_libs/date-fns5.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { t as endOfWeek } from "../_libs/date-fns10.mjs";
import { t as subWeeks } from "../_libs/date-fns33.mjs";
import { n as reportAdminReadError, t as UNAVAILABLE_LABEL } from "./readError-XAr8jo_E.mjs";
import { t as fetchAllRows } from "./fetchAllRows-DXLshja5.mjs";
import { a as postalToDept } from "./departments-DVbRxmXx.mjs";
import { r as loadReadyDrafts } from "./draftReadiness-DCNAJEE6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useDashboardData-CuGXJXe2.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var SIT_STATUS_FR = {
	draft: "brouillon",
	published: "publiée",
	confirmed: "confirmée",
	in_progress: "en cours",
	completed: "terminée",
	cancelled: "annulée",
	archived: "archivée",
	expired: "expirée"
};
function statusChangeActivity(oldStatus, newStatus) {
	if (newStatus === "published") return {
		kind: "publication",
		verb: "a publié"
	};
	if (oldStatus !== "published") return null;
	if (newStatus === "confirmed") return {
		kind: "confirmation",
		verb: "a confirmé la garde"
	};
	if (newStatus === "expired") return {
		kind: "expiration",
		verb: "a vu expirer l'annonce"
	};
	if (newStatus === "draft") return {
		kind: "brouillon",
		verb: "a remis en brouillon"
	};
	return {
		kind: "depublication",
		verb: `a retiré l'annonce (${SIT_STATUS_FR[newStatus] ?? "autre statut"})`
	};
}
/** Comptes supprimés exclus de tous les compteurs de membres (lot A10). */
var NOT_DELETED_FILTER = "account_status.is.null,account_status.neq.deleted";
/**
* Lot A13 : chiffres clés, trois lectures seulement. Les gardes en cours et
* confirmées sont lues en une requête (statuts in_progress et confirmed),
* puis comptées ici. Les annonces en ligne viennent de admin_liquidity_snapshot.
*/
function useKeyFigures() {
	return useQuery({
		queryKey: ["admin_overview_key_figures"],
		staleTime: 3e4,
		queryFn: async () => {
			const oneWeekAgo = (/* @__PURE__ */ new Date(Date.now() - 6048e5)).toISOString();
			const twoWeeksAgo = (/* @__PURE__ */ new Date(Date.now() - 12096e5)).toISOString();
			const [total, week, sits, prevWeek] = await Promise.all([
				supabase.from("profiles").select("id", {
					count: "exact",
					head: true
				}).or(NOT_DELETED_FILTER),
				supabase.from("profiles").select("id, first_name, role, created_at", { count: "exact" }).gte("created_at", oneWeekAgo).or(NOT_DELETED_FILTER).order("created_at", { ascending: false }).limit(5),
				supabase.from("sits").select("status").in("status", ["in_progress", "confirmed"]),
				supabase.from("profiles").select("id", {
					count: "exact",
					head: true
				}).gte("created_at", twoWeeksAgo).lt("created_at", oneWeekAgo).or(NOT_DELETED_FILTER)
			]);
			const failed = [
				total,
				week,
				sits,
				prevWeek
			].find((r) => r.error);
			if (failed) {
				reportAdminReadError("Vue d'ensemble : chiffres clés", failed.error);
				throw failed.error;
			}
			const rows = sits.data ?? [];
			return {
				totalUsers: total.count ?? 0,
				newThisWeek: week.count ?? 0,
				newPrevWeek: prevWeek.count ?? 0,
				ongoingSits: rows.filter((r) => r.status === "in_progress").length,
				confirmedUpcoming: rows.filter((r) => r.status === "confirmed").length,
				recentSignups: (week.data ?? []).map((p) => ({
					id: `profile-${p.id}`,
					text: `${p.first_name || "Quelqu'un"} s'est inscrit(e) (${p.role === "owner" ? "propriétaire" : p.role === "both" ? "propriétaire et gardien" : "gardien"})`,
					time: p.created_at,
					link: "/admin/users",
					type: "inscription"
				}))
			};
		}
	});
}
function useListingFlow() {
	return useQuery({
		queryKey: ["admin_overview_listing_flow"],
		staleTime: 6e4,
		queryFn: async () => {
			const now = Date.now();
			const d7 = (/* @__PURE__ */ new Date(now - 6048e5)).toISOString();
			const d14 = (/* @__PURE__ */ new Date(now - 12096e5)).toISOString();
			const [last, prev] = await Promise.all([supabase.from("sits").select("id", {
				count: "exact",
				head: true
			}).gte("published_at", d7), supabase.from("sits").select("id", {
				count: "exact",
				head: true
			}).gte("published_at", d14).lt("published_at", d7)]);
			const failed = [last, prev].find((r) => r.error);
			if (failed) {
				reportAdminReadError("Vue d'ensemble : publications", failed.error);
				throw failed.error;
			}
			const ready = await loadReadyDrafts(supabase);
			return {
				publishedLast7d: last.count ?? 0,
				publishedPrev7d: prev.count ?? 0,
				readyDrafts: ready.length
			};
		}
	});
}
/** Activité récente : quatre lectures, indépendantes des chiffres clés. */
function useRecentActivity() {
	return useQuery({
		queryKey: ["admin_overview_activity"],
		staleTime: 3e4,
		queryFn: async () => {
			const results = await Promise.all([
				supabase.from("reviews").select("id, overall_rating, created_at, reviewer:profiles!reviews_reviewer_id_fkey(first_name), reviewee:profiles!reviews_reviewee_id_fkey(first_name)").order("created_at", { ascending: false }).limit(5),
				supabase.rpc("admin_get_recent_applications_activity", { p_limit: 5 }),
				supabase.rpc("admin_get_recent_sit_status_changes", { p_limit: 8 }),
				supabase.rpc("admin_get_recent_account_deletions", { p_limit: 5 })
			]);
			const failed = results.find((r) => r.error);
			if (failed) {
				reportAdminReadError("Vue d'ensemble : activité récente", failed.error);
				throw failed.error;
			}
			const [{ data: recentReviews }, { data: recentApplications }, { data: recentStatusChanges }, { data: recentDeletions }] = results;
			return buildActivity({
				recentReviews,
				recentApplications,
				recentStatusChanges,
				recentDeletions
			});
		}
	});
}
function buildActivity({ recentReviews, recentApplications, recentStatusChanges, recentDeletions }) {
	const activityItems = [];
	(recentStatusChanges || []).forEach((h) => {
		const ownerName = h.owner_first_name || "Un propriétaire";
		const city = h.owner_city ? ` à ${h.owner_city}` : "";
		const title = h.sit_title ? ` « ${h.sit_title} »` : "";
		const act = statusChangeActivity(h.old_status ?? null, h.new_status);
		if (!act) return;
		activityItems.push({
			id: `status-${h.id}`,
			text: `${ownerName} ${act.verb}${title}${city}`,
			time: h.changed_at,
			link: `/admin/listings`,
			type: act.kind
		});
	});
	(recentReviews || []).forEach((r) => {
		const reviewerName = r.reviewer?.first_name || "Quelqu'un";
		const revieweeName = r.reviewee?.first_name || "un membre";
		activityItems.push({
			id: `review-${r.id}`,
			text: `${reviewerName} a laissé un avis ${r.overall_rating}/5 à ${revieweeName}`,
			time: r.created_at,
			link: `/admin/reviews`,
			type: "avis"
		});
	});
	(recentApplications || []).forEach((a) => {
		activityItems.push({
			id: `app-${a.id}`,
			text: `Nouvelle candidature de ${a.sitter_first_name || "Un gardien"} pour ${a.sit_title || "une garde"}`,
			time: a.created_at,
			link: `/admin/sits-management`,
			type: "candidature"
		});
	});
	(recentDeletions || []).forEach((d) => {
		const name = d.first_name || "Un membre";
		const city = d.city ? ` (${d.city})` : "";
		const scheduled = d.scheduled_for ? new Date(d.scheduled_for) : null;
		const daysLeft = scheduled ? Math.max(0, Math.ceil((scheduled.getTime() - Date.now()) / 864e5)) : null;
		const suffix = d.status === "pending" && daysLeft !== null ? `, suppression effective dans ${daysLeft}j` : d.status === "cancelled" ? ", annulée" : d.status === "completed" ? ", finalisée" : "";
		activityItems.push({
			id: `del-${d.id}`,
			text: `${name}${city} a demandé la suppression de son compte${suffix}`,
			time: d.requested_at,
			link: `/admin/demandes-suppression`,
			type: "suppression"
		});
	});
	activityItems.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
	return activityItems.slice(0, 12);
}
/** Tendances : lecture complète de profiles, lancée seulement quand `enabled`. */
function useDashboardTrends(enabled) {
	const [state, setState] = (0, import_react.useState)({
		loading: false,
		error: null,
		weeklySignups: [],
		deptData: [],
		partial: false
	});
	(0, import_react.useEffect)(() => {
		if (!enabled) return;
		let cancelled = false;
		setState((s) => ({
			...s,
			loading: true,
			error: null
		}));
		(async () => {
			try {
				const profilesRes = await fetchAllRows((from, to) => supabase.from("profiles").select("created_at, role, id, postal_code").or(NOT_DELETED_FILTER).order("id").range(from, to));
				const profilesData = profilesRes.rows;
				const weeks = [];
				for (let i = 11; i >= 0; i--) {
					const weekStart = startOfWeek(subWeeks(/* @__PURE__ */ new Date(), i), { weekStartsOn: 1 });
					const weekEnd = endOfWeek(subWeeks(/* @__PURE__ */ new Date(), i), { weekStartsOn: 1 });
					const weekProfiles = profilesData.filter((p) => {
						const d = new Date(p.created_at);
						return d >= weekStart && d <= weekEnd;
					});
					weeks.push({
						week: format(weekStart, "d MMM", { locale: fr }),
						sitters: weekProfiles.filter((p) => p.role === "sitter" || p.role === "both").length,
						owners: weekProfiles.filter((p) => p.role === "owner" || p.role === "both").length
					});
				}
				const deptMap = {};
				profilesData.forEach((p) => {
					const dept = postalToDept(p.postal_code);
					deptMap[dept] = (deptMap[dept] || 0) + 1;
				});
				const nonRenseigne = deptMap["Non renseigné"] || 0;
				delete deptMap["Non renseigné"];
				const sorted = Object.entries(deptMap).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([dept, count]) => ({
					dept,
					count
				}));
				if (nonRenseigne > 0) sorted.push({
					dept: "Non renseigné",
					count: nonRenseigne
				});
				if (!cancelled) setState({
					loading: false,
					error: null,
					weeklySignups: weeks,
					deptData: sorted,
					partial: profilesRes.truncated
				});
			} catch (e) {
				reportAdminReadError("Vue d'ensemble : tendances", e);
				if (!cancelled) setState((s) => ({
					...s,
					loading: false,
					error: UNAVAILABLE_LABEL
				}));
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [enabled]);
	return state;
}
//#endregion
export { useRecentActivity as a, useListingFlow as i, useDashboardTrends as n, useKeyFigures as r, NOT_DELETED_FILTER as t };
