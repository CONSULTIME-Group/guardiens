import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { d as fetchMySmallMissionsIndex, i as fetchMyBadges, l as fetchMySitsFull, o as fetchMyEmergencyProfileId, r as fetchMyApplicationsIndex, t as cached } from "./dashboardShared-Bv48JA4P.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useAlmaEvolution-OtxKF4oC.js
var BOND_STAGES = [
	"nouvelle",
	"eveillee",
	"complice",
	"fidele"
];
/** Libellés publics. La clé « complice » reste en base, l'écran dit « Proche ». */
var BOND_STAGE_LABEL = {
	nouvelle: "Nouvelle rencontre",
	eveillee: "Éveillée",
	complice: "Proche",
	fidele: "Fidèle"
};
/** Libellé court du dock et de l'en-tête. */
var BOND_STAGE_SHORT = {
	nouvelle: "Nouvelle",
	eveillee: "Éveillée",
	complice: "Proche",
	fidele: "Fidèle"
};
/** Seuils du lien. Profil aligné sur la doctrine Y3 (40 %). */
var BOND_THRESHOLDS = {
	profileCompletionMin: 40,
	helpForFidele: 3,
	badgesForFidele: 1,
	completedSitsForFidele: 1
};
var MOMENT_KEYS = [
	"premiere_rencontre",
	"premiere_annonce",
	"premiere_candidature",
	"premiere_garde_confirmee",
	"premiere_garde_realisee",
	"premier_coup_de_main",
	"premier_avis",
	"premier_ecusson"
];
var DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
var MONTHS_FR = [
	"janvier",
	"février",
	"mars",
	"avril",
	"mai",
	"juin",
	"juillet",
	"août",
	"septembre",
	"octobre",
	"novembre",
	"décembre"
];
/** Jour de Paris d'un horodatage, ou le jour tel quel. null si illisible. */
function parisDay(value) {
	if (typeof value !== "string" || !value) return null;
	if (DAY_RE.test(value)) return value;
	const t = Date.parse(value);
	if (Number.isNaN(t)) return null;
	try {
		const parts = new Intl.DateTimeFormat("en-CA", {
			timeZone: "Europe/Paris",
			year: "numeric",
			month: "2-digit",
			day: "2-digit"
		}).formatToParts(new Date(t));
		const get = (k) => parts.find((p) => p.type === k)?.value ?? "";
		const out = `${get("year")}-${get("month")}-${get("day")}`;
		return DAY_RE.test(out) ? out : new Date(t).toISOString().slice(0, 10);
	} catch {
		return new Date(t).toISOString().slice(0, 10);
	}
}
/** « 3 septembre » ou « 3 septembre 2026 ». */
function bondDateLabel(day, withYear = true) {
	if (!day || !DAY_RE.test(day)) return "";
	const [y, m, d] = day.split("-").map(Number);
	return `${d === 1 ? "1er" : d} ${MONTHS_FR[m - 1]}${withYear ? ` ${y}` : ""}`;
}
function daysBetween(fromDay, toDay) {
	return Math.round((Date.parse(`${toDay}T00:00:00Z`) - Date.parse(`${fromDay}T00:00:00Z`)) / 864e5);
}
function earliest(rows) {
	let best = null;
	for (const r of rows) {
		if (!r.day) continue;
		if (!best || r.day < best.day) best = r;
	}
	return best;
}
var PUBLISHED_MISSION = /* @__PURE__ */ new Set([
	"open",
	"in_progress",
	"completed"
]);
var CONFIRMED_SIT = /* @__PURE__ */ new Set([
	"confirmed",
	"in_progress",
	"completed"
]);
var MOMENT_LABEL = {
	premiere_rencontre: "Notre première conversation",
	premiere_annonce: "Votre première annonce en ligne",
	premiere_candidature: "Votre première candidature envoyée",
	premiere_garde_confirmee: "Votre première garde confirmée",
	premiere_garde_realisee: "Votre première garde réalisée",
	premier_avis: "Votre premier avis reçu",
	premier_ecusson: "Votre premier écusson"
};
function computeAlmaBond(s) {
	const srv = s.server ?? {};
	const today = s.today;
	const moments = [];
	const exchanges = Math.max(0, Number(srv.alma_exchanges ?? 0) || 0);
	const firstMeeting = exchanges > 0 ? parisDay(srv.alma_first_at) : null;
	if (firstMeeting) moments.push({
		key: "premiere_rencontre",
		date: firstMeeting,
		label: MOMENT_LABEL.premiere_rencontre,
		href: null
	});
	const firstSit = earliest(s.ownSits.filter((x) => !!x.published_at).map((x) => ({
		id: x.id,
		day: parisDay(x.published_at)
	})));
	if (firstSit) moments.push({
		key: "premiere_annonce",
		date: firstSit.day,
		label: MOMENT_LABEL.premiere_annonce,
		href: `/sits/${firstSit.id}`
	});
	const firstApp = earliest(s.sentApplications.map((a) => ({ day: parisDay(a.created_at) })));
	if (firstApp) moments.push({
		key: "premiere_candidature",
		date: firstApp.day,
		label: MOMENT_LABEL.premiere_candidature,
		href: "/mes-candidatures"
	});
	const confirmedDay = parisDay(srv.first_confirmed_at);
	if (confirmedDay) moments.push({
		key: "premiere_garde_confirmee",
		date: confirmedDay,
		label: MOMENT_LABEL.premiere_garde_confirmee,
		href: srv.first_confirmed_sit_id ? `/sits/${srv.first_confirmed_sit_id}` : null
	});
	const completedCandidates = [];
	if (srv.first_completed_end) completedCandidates.push({
		day: parisDay(srv.first_completed_end),
		sitId: srv.first_completed_sit_id ?? null
	});
	for (const x of s.ownSits) if (x.status === "completed" && (x.applications ?? []).some((a) => a.status === "accepted")) completedCandidates.push({
		day: parisDay(x.end_date),
		sitId: x.id
	});
	for (const a of s.sentApplications) if (a.status === "accepted" && a.sit?.status === "completed") completedCandidates.push({
		day: parisDay(a.sit?.end_date ?? null),
		sitId: a.sit?.id ?? a.sit_id ?? null
	});
	const firstCompleted = earliest(completedCandidates.filter((c) => c.day && c.day <= today));
	if (firstCompleted) moments.push({
		key: "premiere_garde_realisee",
		date: firstCompleted.day,
		label: MOMENT_LABEL.premiere_garde_realisee,
		href: firstCompleted.sitId ? `/review/${firstCompleted.sitId}` : null
	});
	const missionDays = s.missions.filter((m) => PUBLISHED_MISSION.has(m.status)).map((m) => ({
		id: m.id,
		day: parisDay(m.created_at)
	})).filter((m) => m.day);
	missionDays.sort((a, b) => a.day.localeCompare(b.day));
	const helpDay = Number(srv.help_given ?? 0) > 0 ? parisDay(srv.first_help_at) : null;
	const firstAsked = missionDays[0] ?? null;
	if (firstAsked || helpDay) {
		const given = helpDay && (!firstAsked || helpDay < firstAsked.day);
		moments.push(given ? {
			key: "premier_coup_de_main",
			date: helpDay,
			label: "Votre premier coup de main rendu",
			href: "/petites-missions",
			variant: "rendu"
		} : {
			key: "premier_coup_de_main",
			date: firstAsked.day,
			label: "Votre premier coup de main demandé",
			href: `/petites-missions/${firstAsked.id}`,
			variant: "demande"
		});
	}
	const reviewsReceived = Math.max(0, Number(srv.reviews_received ?? 0) || 0);
	const reviewDay = reviewsReceived > 0 ? parisDay(srv.first_review_at) : null;
	if (reviewDay) moments.push({
		key: "premier_avis",
		date: reviewDay,
		label: MOMENT_LABEL.premier_avis,
		href: "/mes-avis"
	});
	const badgeRows = s.badges ?? [];
	const badgeCandidates = badgeRows.map((b) => ({ day: parisDay(b.created_at) }));
	if (Number(srv.badges ?? 0) > 0 && srv.first_badge_at) badgeCandidates.push({ day: parisDay(srv.first_badge_at) });
	const firstBadge = earliest(badgeCandidates);
	if (firstBadge) moments.push({
		key: "premier_ecusson",
		date: firstBadge.day,
		label: MOMENT_LABEL.premier_ecusson,
		href: null
	});
	moments.sort((a, b) => a.date.localeCompare(b.date) || MOMENT_KEYS.indexOf(a.key) - MOMENT_KEYS.indexOf(b.key));
	const publishedSits = s.ownSits.filter((x) => !!x.published_at || [
		"published",
		"confirmed",
		"in_progress",
		"completed"
	].includes(x.status)).length;
	const confirmedSits = s.ownSits.filter((x) => CONFIRMED_SIT.has(x.status)).length + s.sentApplications.filter((a) => a.status === "accepted" && CONFIRMED_SIT.has(a.sit?.status ?? "")).length;
	const completedSits = Math.max(Number(srv.completed_count ?? 0) || 0, completedCandidates.filter((c) => c.day && c.day <= today).length > 0 ? 1 : 0);
	const helpGiven = Math.max(0, Number(srv.help_given ?? 0) || 0);
	const badges = Math.max(badgeRows.length, Number(srv.badges ?? 0) || 0);
	const isEmergency = Boolean(s.isEmergencySitter) || Boolean(srv.emergency_since);
	const counts = {
		publishedSits,
		applications: s.sentApplications.length,
		confirmedSits,
		completedSits,
		missionsPublished: missionDays.length || s.missions.filter((m) => PUBLISHED_MISSION.has(m.status)).length,
		helpGiven,
		reviewsReceived,
		badges
	};
	const T = BOND_THRESHOLDS;
	const profileOk = s.profileCompletion === null || s.profileCompletion >= T.profileCompletionMin;
	const helpTotal = counts.missionsPublished + helpGiven;
	const isFidele = completedSits >= T.completedSitsForFidele || helpTotal >= T.helpForFidele || badges >= T.badgesForFidele || isEmergency;
	const hasEngagement = publishedSits > 0 || counts.applications > 0 || helpTotal > 0 || confirmedSits > 0 || completedSits > 0 || badges > 0;
	const stage = !profileOk ? "nouvelle" : isFidele ? "fidele" : hasEngagement ? "complice" : "eveillee";
	const dayOf = (k) => moments.find((m) => m.key === k)?.date ?? null;
	let stageSince = null;
	if (stage === "complice") stageSince = minDay([
		dayOf("premiere_annonce"),
		dayOf("premiere_candidature"),
		dayOf("premier_coup_de_main"),
		dayOf("premiere_garde_confirmee")
	]);
	else if (stage === "fidele") {
		const third = helpGiven === 0 && missionDays.length >= T.helpForFidele ? missionDays[T.helpForFidele - 1].day : null;
		stageSince = minDay([
			dayOf("premiere_garde_realisee"),
			dayOf("premier_ecusson"),
			parisDay(srv.emergency_since),
			third
		]);
	}
	const daysKnown = firstMeeting ? Math.max(0, daysBetween(firstMeeting, today)) : null;
	return {
		stage,
		stageLabel: BOND_STAGE_LABEL[stage],
		stageSince,
		memberSince: parisDay(srv.member_since),
		firstMeeting,
		daysKnown,
		exchanges,
		moments,
		next: nextStep(stage, s, counts),
		counts
	};
}
function minDay(days) {
	return days.filter((d) => !!d).sort()[0] ?? null;
}
function nextStep(stage, s, c) {
	const owner = s.activeRole === "owner";
	if (stage === "nouvelle") return {
		milestone: `Un profil rempli à ${BOND_THRESHOLDS.profileCompletionMin} % ouvre l'étape suivante : les autres membres savent alors qui vous êtes.`,
		label: "Compléter mon profil",
		href: owner ? "/owner-profile" : "/profile"
	};
	if (stage === "eveillee") return owner ? {
		milestone: "Une première annonce ou un premier coup de main demandé, et notre lien passe au stade Proche.",
		label: "Publier une annonce",
		href: "/sits/create"
	} : {
		milestone: "Une première candidature ou un coup de main proposé, et notre lien passe au stade Proche.",
		label: "Trouver une garde",
		href: "/annonces"
	};
	if (stage === "complice") {
		const upcoming = s.sentApplications.find((a) => a.status === "accepted" && (a.sit?.status === "confirmed" || a.sit?.status === "in_progress") && (a.sit?.id || a.sit_id));
		if (upcoming) return {
			milestone: "Votre garde confirmée, une fois réalisée, fera passer notre lien au stade Fidèle.",
			label: "Voir ma garde",
			href: `/sits/${upcoming.sit?.id ?? upcoming.sit_id}`
		};
		if (owner) return c.publishedSits > 0 ? {
			milestone: "Une garde réalisée, trois coups de main ou un écusson, et notre lien passe au stade Fidèle.",
			label: "Voir mes annonces",
			href: "/sits"
		} : {
			milestone: "Une garde réalisée, trois coups de main ou un écusson, et notre lien passe au stade Fidèle.",
			label: "Publier une annonce",
			href: "/sits/create"
		};
		return {
			milestone: "Une garde réalisée, trois coups de main ou un écusson, et notre lien passe au stade Fidèle.",
			label: "Trouver une garde",
			href: "/annonces"
		};
	}
	return {
		milestone: "Notre lien est au stade Fidèle. Il continue de grandir avec chaque échange que vous faites près de chez vous.",
		label: "Voir l'entraide près de chez vous",
		href: "/petites-missions"
	};
}
/** « Avec vous depuis le 3 septembre · Proche » ; l'année s'ajoute hors de l'année en cours. */
function bondHeaderLine(bond, today) {
	if (!bond) return null;
	const short = BOND_STAGE_SHORT[bond.stage];
	if (!bond.memberSince) return short;
	const sameYear = bond.memberSince.slice(0, 4) === today.slice(0, 4);
	return `Avec vous depuis le ${bondDateLabel(bond.memberSince, !sameYear)} · ${short}`;
}
var momentRuleKey = (k) => `moment:${k}`;
var stageRuleKey = (s) => `stade:${s}`;
/** Toutes les clés suivies dans alma_journal_shown, pour une lecture unique. */
var BOND_RULE_KEYS = [...MOMENT_KEYS.map(momentRuleKey), ...BOND_STAGES.map(stageRuleKey)];
var CARNET_ACTION = {
	label: "Ouvrir notre carnet",
	href: "/alma#carnet"
};
/** Texte et bouton d'un moment, dans la voix d'Alma. Aucune bulle pour la première rencontre. */
function momentCelebration(m, role) {
	const base = {
		ruleKey: momentRuleKey(m.key),
		kind: "moment",
		key: m.key
	};
	switch (m.key) {
		case "premiere_annonce": return {
			...base,
			text: "Votre première annonce est en ligne. Je la note dans notre carnet.",
			action: {
				label: "Voir mon annonce",
				href: m.href ?? "/sits"
			}
		};
		case "premiere_candidature": return {
			...base,
			text: "Votre première candidature est partie. Je la note dans notre carnet.",
			action: {
				label: "Suivre mes candidatures",
				href: "/mes-candidatures"
			}
		};
		case "premiere_garde_confirmee": return {
			...base,
			text: "Votre première garde est confirmée. Une belle page de notre carnet.",
			action: m.href ? {
				label: "Voir la garde",
				href: m.href
			} : CARNET_ACTION
		};
		case "premiere_garde_realisee": return {
			...base,
			text: "Votre première garde est réalisée. Votre avis aidera la prochaine personne à se décider.",
			action: m.href ? {
				label: "Laisser mon avis",
				href: m.href
			} : CARNET_ACTION
		};
		case "premier_coup_de_main": return m.variant === "rendu" ? {
			...base,
			text: "Votre premier coup de main est rendu. C'est ainsi que l'entraide prend racine.",
			action: {
				label: "Voir l'entraide près de chez vous",
				href: "/petites-missions"
			}
		} : {
			...base,
			text: "Votre premier coup de main est publié. Les personnes à proximité peuvent vous répondre.",
			action: {
				label: "Voir mon besoin",
				href: m.href ?? "/petites-missions"
			}
		};
		case "premier_avis": return {
			...base,
			text: "Votre premier avis est publié. Je le range dans notre carnet.",
			action: {
				label: "Lire l'avis",
				href: "/mes-avis"
			}
		};
		case "premier_ecusson": return {
			...base,
			text: "Votre premier écusson est arrivé. Je le range dans notre carnet.",
			action: CARNET_ACTION
		};
		default: return null;
	}
}
/** Texte d'un passage de stade ; le bouton mène au prochain pas réel. */
function stageCelebration(bond) {
	const base = {
		ruleKey: stageRuleKey(bond.stage),
		kind: "stade",
		key: bond.stage
	};
	const action = bond.next ? {
		label: bond.next.label,
		href: bond.next.href
	} : CARNET_ACTION;
	switch (bond.stage) {
		case "eveillee": return {
			...base,
			text: "Votre profil est prêt. Notre lien passe au stade Éveillée, place au premier geste.",
			action
		};
		case "complice": return {
			...base,
			text: "Premier geste vers la communauté : notre lien passe au stade Proche.",
			action
		};
		case "fidele": return {
			...base,
			text: "Notre lien passe au stade Fidèle. Ce que vous faites avec la communauté compte.",
			action
		};
		default: return null;
	}
}
var STAGE_RANK = {
	nouvelle: 0,
	eveillee: 1,
	complice: 2,
	fidele: 3
};
/**
* Décide la bulle du jour. Une seule par session, jamais en silence ni en
* catégorie muette, jamais un moment déjà montré, jamais un moment de plus de
* 14 jours. Un passage de stade se salue seulement si un stade inférieur a
* déjà été relevé ; le tout premier relevé se fait sans bulle.
*/
function planCelebration(i) {
	const plan = {
		celebrate: null,
		recordSilently: []
	};
	const bond = i.bond;
	if (!bond) return plan;
	const shown = new Set(i.shownKeys);
	const stageRows = BOND_STAGES.filter((st) => shown.has(stageRuleKey(st)));
	const currentStageKey = stageRuleKey(bond.stage);
	const stageIsNew = !shown.has(currentStageKey);
	const baselineMissing = stageRows.length === 0;
	if (stageIsNew && baselineMissing) plan.recordSilently.push(currentStageKey);
	if (i.frequency === "silent" || (i.mutedCategories ?? []).includes("alma_moment") || i.sessionUsed) return plan;
	const fresh = bond.moments.filter((m) => !shown.has(momentRuleKey(m.key))).filter((m) => {
		const d = daysBetween(m.date, i.today);
		return d >= 0 && d < 14;
	}).sort((a, b) => b.date.localeCompare(a.date));
	for (const m of fresh) {
		const c = momentCelebration(m, i.role);
		if (c) {
			plan.celebrate = c;
			return plan;
		}
	}
	if (stageIsNew && !baselineMissing) {
		const maxSeen = Math.max(...stageRows.map((st) => STAGE_RANK[st]));
		if (STAGE_RANK[bond.stage] > maxSeen) plan.celebrate = stageCelebration(bond);
	}
	return plan;
}
/**
* Lot A7 : signaux du lien avec Alma côté site.
*
* Les annonces, candidatures, coups de main et écussons viennent des lectures
* partagées du tableau de bord (src/lib/dashboardShared.ts, aucune lecture de
* plus) ; le reste (échanges avec Alma, garde confirmée, avis, coups de main
* rendus) vient d'une seule fonction, my_alma_bond_signals, lue à la demande.
*/
/** Jour de Paris courant. */
function todayParis() {
	return parisDay((/* @__PURE__ */ new Date()).toISOString()) ?? (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
}
/** Signaux tirés des lectures partagées, sans lecture de plus. */
async function loadCachedBondSignals(userId, activeRole, profileCompletion) {
	const [sits, apps, missions, badges, emergencyId] = await Promise.all([
		fetchMySitsFull(userId).catch(() => []),
		fetchMyApplicationsIndex(userId).catch(() => []),
		fetchMySmallMissionsIndex(userId).catch(() => []),
		fetchMyBadges(userId).catch(() => []),
		fetchMyEmergencyProfileId(userId).catch(() => null)
	]);
	return {
		today: todayParis(),
		activeRole,
		profileCompletion,
		ownSits: sits.map((s) => ({
			id: s.id,
			status: s.status,
			published_at: s.published_at ?? null,
			created_at: s.created_at ?? null,
			start_date: s.start_date ?? null,
			end_date: s.end_date ?? null,
			applications: Array.isArray(s.applications) ? s.applications : []
		})),
		sentApplications: apps.map((a) => ({
			sit_id: a.sit_id ?? null,
			status: a.status,
			created_at: a.created_at,
			sit: a.sit ? {
				id: a.sit.id ?? null,
				status: a.sit.status ?? null,
				start_date: a.sit.start_date ?? null,
				end_date: a.sit.end_date ?? null
			} : null
		})),
		missions: missions.map((m) => ({
			id: m.id,
			status: m.status,
			created_at: m.created_at ?? null
		})),
		badges: badges.map((b) => ({ created_at: b.created_at ?? null })),
		isEmergencySitter: !!emergencyId
	};
}
/** Une lecture : my_alma_bond_signals (lot A7). null si la fonction répond en erreur. */
function fetchBondServerSignals(userId) {
	return cached(["alma-bond-signals", userId], async () => {
		try {
			const { data, error } = await supabase.rpc("my_alma_bond_signals");
			if (error || !data || typeof data !== "object") return null;
			return data;
		} catch {
			return null;
		}
	});
}
/** Lien complet : lectures partagées puis signaux serveur. */
async function loadAlmaBond(userId, activeRole, profileCompletion) {
	const [signals, server] = await Promise.all([loadCachedBondSignals(userId, activeRole, profileCompletion), fetchBondServerSignals(userId)]);
	return computeAlmaBond({
		...signals,
		server
	});
}
BOND_THRESHOLDS.profileCompletionMin, BOND_THRESHOLDS.helpForFidele, BOND_THRESHOLDS.badgesForFidele, BOND_THRESHOLDS.completedSitsForFidele;
var STAGE_LABEL = BOND_STAGE_LABEL;
var STAGE_DESCRIPTION = {
	nouvelle: "Alma vient de faire votre connaissance. Racontez-lui qui vous êtes pour qu'elle vous accompagne au mieux.",
	eveillee: "Alma vous reconnaît. Votre profil est prêt, il ne manque plus qu'un premier geste vers la communauté.",
	complice: "Alma vous a vu passer à l'action. Chaque nouveau geste renforce votre lien avec les gens du coin.",
	fidele: "Alma vous connaît bien. Vous incarnez l'esprit Guardiens et inspirez les autres membres du coin."
};
function useAlmaEvolution() {
	const { user, activeRole } = useAuth();
	return useQuery({
		queryKey: [
			"alma_evolution",
			user?.id,
			activeRole
		],
		enabled: !!user?.id,
		staleTime: 3e5,
		queryFn: async () => {
			const uid = user.id;
			const role = activeRole === "owner" ? "owner" : "sitter";
			const profileCompletion = user.profileCompletion || 0;
			const identityVerified = user.identityVerified;
			const signals = await loadCachedBondSignals(uid, role, profileCompletion);
			const bond = computeAlmaBond(signals);
			return {
				stage: bond.stage,
				stageLabel: STAGE_LABEL[bond.stage],
				stageDescription: STAGE_DESCRIPTION[bond.stage],
				nextMilestone: bond.next?.milestone ?? null,
				nextActionHref: bond.next?.href ?? null,
				nextActionLabel: bond.next?.label ?? null,
				signals: {
					profileCompletion,
					identityVerified,
					publishedSitsCount: bond.counts.publishedSits,
					allSitsCount: signals.ownSits.length,
					applicationsCount: bond.counts.applications,
					missionsCount: bond.counts.missionsPublished + bond.counts.helpGiven,
					completedSitsCount: bond.counts.completedSits,
					badgesCount: bond.counts.badges,
					isEmergencySitter: Boolean(signals.isEmergencySitter),
					hasDraftSit: signals.ownSits.some((s) => s.status === "draft")
				}
			};
		}
	});
}
var ALMA_STAGES = BOND_STAGES;
var ALMA_STAGE_LABEL = STAGE_LABEL;
var ALMA_STAGE_DESCRIPTION = STAGE_DESCRIPTION;
//#endregion
export { BOND_STAGE_LABEL as a, loadAlmaBond as c, useAlmaEvolution as d, BOND_RULE_KEYS as i, planCelebration as l, ALMA_STAGE_DESCRIPTION as n, bondDateLabel as o, ALMA_STAGE_LABEL as r, bondHeaderLine as s, ALMA_STAGES as t, todayParis as u };
