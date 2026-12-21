import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { i as __exportAll } from "./heroBank-Cw4tEII8.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { m as useAuth, o as invalidateMyOnboardingStatus, r as fetchMyOwnerProfile } from "./AuthContext-DiC29hUm.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { a as INTEREST_OPTIONS, i as IDEAL_SITTER_SCORED_OPTIONS, n as HOME_AMBIANCE_SCORED_OPTIONS, o as LANGUAGE_OPTIONS, s as LIFE_PACE_OPTIONS, v as resolveAmbianceConflicts } from "./profileMatchingOptions-CXbqum9C.mjs";
import { B as useArrivalT, L as trackArrival, V as useArrivalViewed, c as Eyebrow, f as PERIOD_LABEL, m as SingleChoice, n as ARRIVAL_MAIN_LANGUAGES, p as SaveError, r as ARRIVAL_PRESENCE_OPTIONS, s as ArrivalShell, u as MultiChoice } from "./ArrivalUI-CzfNv9UU.mjs";
import { n as sanitizeRedirect } from "./safeRedirect-CR_d6YQ8.mjs";
import { t as buildAffinityWrites } from "./affinityOnboardingWrites-BRtNLmMZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ArriveeAffinites-CMt_jdma.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot ONB1 (08/11/2026) : la fin du parcours d'arrivée v2 (G3 pour un gardien,
* P3 pour un propriétaire, G1 pour l'entraide) vaut onboarding terminé. Avant ce lot, G3 n'écrivait
* ni profiles.onboarding_completed ni l'événement onboarding_completed : l'admin
* affichait 50 % d'onboarding terminé chez les gardiens du 01 au 06/11 pour
* 77 % en réalité, et l'ancienne fenêtre d'accueil se rouvrait après le parcours.
* Jamais bloquant : un échec d'écriture laisse la personne avancer.
*/
var END_SOURCE = {
	G3: "/arrivee/vous-connaitre",
	P3: "/arrivee/affinites",
	G1: "/arrivee/vous"
};
async function markArrivalOnboardingDone(userId, step, role) {
	try {
		await supabase.from("profiles").update({ onboarding_completed: true }).eq("id", userId);
	} catch {}
	trackEvent("onboarding_completed", {
		source: END_SOURCE[step],
		metadata: {
			via: "arrival_v2",
			step,
			role: role ?? null
		}
	});
}
/**
* P3, Vos affinités (lot 1). Pré-rempli depuis la base, écrit par
* buildAffinityWrites : seules les colonnes renseignées partent, chaque
* erreur est lue (comportement du lot 0).
*/
var ArriveeAffinites_exports = /* @__PURE__ */ __exportAll({
	default: () => ArriveeAffinites,
	initialLanguages: () => initialLanguages
});
var opts = (list) => list.map((v) => ({
	value: v,
	label: v
}));
/** Langues initiales : celles de la base, « Français » seulement si vide. */
var initialLanguages = (fromDb) => fromDb && fromDb.length ? fromDb : ["Français"];
function sitWhen(s) {
	if (s.start_date === "2026-12-19") return PERIOD_LABEL.noel;
	const f = (d) => (/* @__PURE__ */ new Date(`${d}T12:00:00Z`)).toLocaleDateString("fr-FR", {
		day: "numeric",
		month: "long"
	});
	if (s.start_date && s.end_date) return `du ${f(s.start_date)} au ${f(s.end_date)}`;
	return "dates à préciser";
}
var ArriveeAffinites = () => {
	const t = useArrivalT();
	const { user } = useAuth();
	const navigate = useNavigate$1();
	const [params] = useSearchParams();
	const sitId = params.get("sit");
	const redirect = sanitizeRedirect(params.get("redirect"));
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [sit, setSit] = (0, import_react.useState)(null);
	const [presence, setPresence] = (0, import_react.useState)("");
	const [ideal, setIdeal] = (0, import_react.useState)([]);
	const [pace, setPace] = (0, import_react.useState)("");
	const [languages, setLanguages] = (0, import_react.useState)(["Français"]);
	const [ambiance, setAmbiance] = (0, import_react.useState)([]);
	const [interests, setInterests] = (0, import_react.useState)([]);
	const [moreLang, setMoreLang] = (0, import_react.useState)(false);
	const [showInterests, setShowInterests] = (0, import_react.useState)(false);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [failed, setFailed] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		let cancelled = false;
		(async () => {
			const [{ data: o }, sitRes] = await Promise.all([fetchMyOwnerProfile(user.id, { fresh: true }), sitId ? supabase.from("sits").select("id, title, cover_photo_url, start_date, end_date, city").eq("id", sitId).eq("user_id", user.id).maybeSingle() : Promise.resolve({ data: null })]);
			if (cancelled) return;
			const op = o ?? {};
			setPresence(op.presence_expected || "");
			setIdeal(op.preferred_sitter_types || []);
			setPace(op.life_pace || "");
			const langs = initialLanguages(op.languages);
			setLanguages(langs);
			setMoreLang(langs.some((l) => !ARRIVAL_MAIN_LANGUAGES.includes(l)));
			setAmbiance(op.home_ambiance || []);
			setInterests(op.interests || []);
			const s = sitRes.data;
			if (s) setSit({
				id: s.id,
				title: s.title,
				cover: s.cover_photo_url,
				when: sitWhen(s),
				city: s.city || ""
			});
			setLoading(false);
		})();
		return () => {
			cancelled = true;
		};
	}, [user?.id, sitId]);
	useArrivalViewed("P3", !loading);
	const valid = !!presence && ideal.length > 0 && !!pace && languages.length > 0;
	const save = async () => {
		if (!user || !valid) return;
		setSaving(true);
		setFailed(false);
		const writes = buildAffinityWrites({
			userId: user.id,
			currentRole: user.role ?? null,
			chosenRole: user.role ?? "owner",
			needsPostal: false,
			postalCode: "",
			departementCode: null,
			showSitterBlock: false,
			showOwnerBlock: true,
			animalTypes: [],
			workDuringSit: "",
			sitterType: "",
			presenceExpected: presence,
			preferredSitterTypes: ideal,
			homeAmbiance: ambiance,
			lifePace: pace,
			interests,
			languages
		});
		if (writes.owner) {
			const { error } = await supabase.from("owner_profiles").upsert(writes.owner, { onConflict: "user_id" });
			if (error) {
				setSaving(false);
				setFailed(true);
				return;
			}
		}
		await markArrivalOnboardingDone(user.id, "P3", user.role);
		await invalidateMyOnboardingStatus(user.id);
		trackEvent("affinity_onboarding_completed", {
			source: "/arrivee/affinites",
			metadata: {
				role: user.role,
				via: "arrival_v2"
			}
		});
		trackArrival("completed", "P3");
		const qs = new URLSearchParams();
		if (sitId) qs.set("sit", sitId);
		if (redirect) qs.set("redirect", redirect);
		navigate(`/arrivee/aussi${qs.toString() ? `?${qs}` : ""}`);
	};
	if (!user || loading) return null;
	const langOptions = moreLang ? LANGUAGE_OPTIONS : ARRIVAL_MAIN_LANGUAGES;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ArrivalShell, {
		header: t("arrival.p3.header"),
		stepBar: "affinities",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex, nofollow"
			}) }),
			sit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3 rounded-xl bg-card p-3",
				"data-testid": "arrival-published",
				children: [sit.cover && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: sit.cover,
					alt: "",
					className: "h-16 w-16 shrink-0 rounded-lg object-cover"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold",
							children: t("arrival.p3.published")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted-foreground",
							children: [[sit.when, sit.city].filter(Boolean).join(" · "), "."]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: `/sits/${sit.id}`,
							className: "arrival-link text-sm",
							children: t("arrival.p3.see")
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: t("arrival.p3.eyebrow") }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-3xl font-semibold",
						children: t("arrival.p3.title")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-foreground/80",
						children: t("arrival.p3.text")
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SingleChoice, {
				id: "arrival-presence",
				label: t("arrival.p3.presence"),
				value: presence,
				onChange: setPresence,
				options: ARRIVAL_PRESENCE_OPTIONS
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MultiChoice, {
				label: t("arrival.p3.ideal"),
				options: opts(IDEAL_SITTER_SCORED_OPTIONS),
				value: ideal,
				onChange: setIdeal
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SingleChoice, {
				id: "arrival-pace",
				label: t("arrival.p3.pace"),
				value: pace,
				onChange: setPace,
				options: LIFE_PACE_OPTIONS.map((o) => ({
					value: o.value,
					label: o.label
				}))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MultiChoice, {
					label: t("arrival.p3.languages"),
					options: opts(langOptions),
					value: languages,
					onChange: setLanguages
				}), !moreLang && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "arrival-link text-sm",
					onClick: () => setMoreLang(true),
					children: t("arrival.p3.more_languages")
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MultiChoice, {
				label: t("arrival.p3.ambiance"),
				options: opts(HOME_AMBIANCE_SCORED_OPTIONS),
				value: ambiance,
				onChange: (v) => setAmbiance(resolveAmbianceConflicts(v).value)
			}),
			showInterests ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MultiChoice, {
				label: t("arrival.p3.interests"),
				options: opts(INTEREST_OPTIONS),
				value: interests,
				onChange: setInterests
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "arrival-link text-sm",
				"aria-expanded": false,
				onClick: () => setShowInterests(true),
				children: t("arrival.p3.interests")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SaveError, { show: failed }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "arrival-primary",
				disabled: !valid || saving,
				onClick: save,
				children: t("arrival.p3.save")
			})
		]
	});
};
//#endregion
export { initialLanguages as n, markArrivalOnboardingDone as r, ArriveeAffinites_exports as t };
