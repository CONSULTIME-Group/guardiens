import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as CircleAlert } from "../_libs/lucide-react36.mjs";
import { t as CircleCheck } from "../_libs/lucide-react38.mjs";
import { t as Database } from "../_libs/lucide-react54.mjs";
import { t as ExternalLink } from "../_libs/lucide-react61.mjs";
import { t as Flag } from "../_libs/lucide-react67.mjs";
import { t as Globe } from "../_libs/lucide-react72.mjs";
import { t as Info } from "../_libs/lucide-react91.mjs";
import { t as Settings } from "../_libs/lucide-react136.mjs";
import { n as invalidateFeatureFlag } from "./useFeatureFlag-DL25ql65.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as UNAVAILABLE_LABEL } from "./readError-XAr8jo_E.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { t as NOT_DELETED_FILTER } from "./useDashboardData-CuGXJXe2.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { t as Switch } from "./switch-JMM3RlDN.mjs";
import { t as Separator } from "./separator-CUD9g08h.mjs";
import { i as isPricingActive } from "./pricing-gUtb5pUh.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminSettings-CWhQ5f3b.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var MANDATORY_ONBOARDING_FLAG = "mandatory_affinity_onboarding";
var ADMIN_SIGNALS_FLAG = "admin_signals_active";
function toLocalInputValue(iso) {
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return "";
	const pad = (n) => String(n).padStart(2, "0");
	return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function fromLocalInputValue(local) {
	if (!local) return null;
	const d = new Date(local);
	return Number.isNaN(d.getTime()) ? null : d.toISOString();
}
var AdminSettings = () => {
	const [stats, setStats] = (0, import_react.useState)({
		totalUsers: 0,
		totalSits: 0,
		totalReviews: 0
	});
	const [statsError, setStatsError] = (0, import_react.useState)(false);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [mandatoryOnboarding, setMandatoryOnboarding] = (0, import_react.useState)(null);
	const [togglingFlag, setTogglingFlag] = (0, import_react.useState)(false);
	const [appliesSince, setAppliesSince] = (0, import_react.useState)(null);
	const [appliesSinceDraft, setAppliesSinceDraft] = (0, import_react.useState)("");
	const [savingAppliesSince, setSavingAppliesSince] = (0, import_react.useState)(false);
	const [signalsEnabled, setSignalsEnabled] = (0, import_react.useState)(null);
	const [togglingSignals, setTogglingSignals] = (0, import_react.useState)(false);
	const [signalsAppliesSince, setSignalsAppliesSince] = (0, import_react.useState)(null);
	const [signalsAppliesSinceDraft, setSignalsAppliesSinceDraft] = (0, import_react.useState)("");
	const [savingSignalsAppliesSince, setSavingSignalsAppliesSince] = (0, import_react.useState)(false);
	const [affinityMinCriteria, setAffinityMinCriteria] = (0, import_react.useState)(null);
	const [affinityMinScore, setAffinityMinScore] = (0, import_react.useState)(null);
	const [affinityMinCriteriaDraft, setAffinityMinCriteriaDraft] = (0, import_react.useState)("");
	const [affinityMinScoreDraft, setAffinityMinScoreDraft] = (0, import_react.useState)("");
	const [savingAffinity, setSavingAffinity] = (0, import_react.useState)(false);
	const [confirmDialog, setConfirmDialog] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		const fetchStats = async () => {
			try {
				const res = await Promise.all([
					supabase.from("profiles").select("id", {
						count: "exact",
						head: true
					}).or(NOT_DELETED_FILTER),
					supabase.from("sits").select("id", {
						count: "exact",
						head: true
					}),
					supabase.from("reviews").select("id", {
						count: "exact",
						head: true
					})
				]);
				if (res.some((r) => r.error)) {
					setStatsError(true);
					return;
				}
				const [{ count: totalUsers }, { count: totalSits }, { count: totalReviews }] = res;
				setStats({
					totalUsers: totalUsers || 0,
					totalSits: totalSits || 0,
					totalReviews: totalReviews || 0
				});
			} catch (err) {
				console.warn("AdminSettings: stats unavailable", err);
			} finally {
				setLoading(false);
			}
		};
		fetchStats();
	}, []);
	(0, import_react.useEffect)(() => {
		supabase.from("feature_flags").select("enabled, applies_since").eq("key", MANDATORY_ONBOARDING_FLAG).maybeSingle().then(({ data }) => {
			const row = data;
			setMandatoryOnboarding(!!row?.enabled);
			const iso = row?.applies_since ?? null;
			setAppliesSince(iso);
			setAppliesSinceDraft(iso ? toLocalInputValue(iso) : "");
		});
		supabase.from("feature_flags").select("enabled, applies_since").eq("key", ADMIN_SIGNALS_FLAG).maybeSingle().then(({ data }) => {
			const row = data;
			setSignalsEnabled(!!row?.enabled);
			const iso = row?.applies_since ?? null;
			setSignalsAppliesSince(iso);
			setSignalsAppliesSinceDraft(iso ? toLocalInputValue(iso) : "");
		});
		supabase.from("feature_flags").select("key, value_int").in("key", ["affinity_min_common_criteria", "affinity_min_score_percent"]).then(({ data }) => {
			for (const row of data ?? []) {
				if (row.key === "affinity_min_common_criteria") {
					const v = row.value_int ?? 2;
					setAffinityMinCriteria(v);
					setAffinityMinCriteriaDraft(String(v));
				}
				if (row.key === "affinity_min_score_percent") {
					const v = row.value_int ?? 40;
					setAffinityMinScore(v);
					setAffinityMinScoreDraft(String(v));
				}
			}
		});
	}, []);
	const saveAffinityThresholds = async () => {
		const nextCriteria = Math.max(1, Math.min(5, parseInt(affinityMinCriteriaDraft, 10) || 2));
		const nextScore = Math.max(20, Math.min(60, parseInt(affinityMinScoreDraft, 10) || 40));
		setSavingAffinity(true);
		const { data: userRes } = await supabase.auth.getUser();
		const adminId = userRes?.user?.id ?? null;
		const now = (/* @__PURE__ */ new Date()).toISOString();
		const updates = [];
		if (nextCriteria !== affinityMinCriteria) {
			updates.push(supabase.from("feature_flags").update({
				value_int: nextCriteria,
				updated_at: now,
				updated_by: adminId
			}).eq("key", "affinity_min_common_criteria"));
			if (adminId) updates.push(supabase.from("admin_action_logs").insert({
				admin_id: adminId,
				action: "feature_flag_update",
				target_type: "feature_flag",
				note: "affinity_min_common_criteria",
				metadata: {
					key: "affinity_min_common_criteria",
					old_value: affinityMinCriteria,
					new_value: nextCriteria
				}
			}));
		}
		if (nextScore !== affinityMinScore) {
			updates.push(supabase.from("feature_flags").update({
				value_int: nextScore,
				updated_at: now,
				updated_by: adminId
			}).eq("key", "affinity_min_score_percent"));
			if (adminId) updates.push(supabase.from("admin_action_logs").insert({
				admin_id: adminId,
				action: "feature_flag_update",
				target_type: "feature_flag",
				note: "affinity_min_score_percent",
				metadata: {
					key: "affinity_min_score_percent",
					old_value: affinityMinScore,
					new_value: nextScore
				}
			}));
		}
		if (updates.length === 0) {
			setSavingAffinity(false);
			toast.info("Aucun changement à enregistrer.");
			return;
		}
		const results = await Promise.all(updates);
		setSavingAffinity(false);
		if (results.some((r) => r?.error)) {
			toast.error("Impossible d'enregistrer les seuils affinité.");
			return;
		}
		setAffinityMinCriteria(nextCriteria);
		setAffinityMinScore(nextScore);
		setAffinityMinCriteriaDraft(String(nextCriteria));
		setAffinityMinScoreDraft(String(nextScore));
		toast.success("Seuils d'affinité enregistrés. Rechargez la page pour voir l'effet.");
	};
	const toggleSignalsFlag = async (next) => {
		setTogglingSignals(true);
		const previous = signalsEnabled;
		setSignalsEnabled(next);
		const { error } = await supabase.from("feature_flags").update({
			enabled: next,
			updated_at: (/* @__PURE__ */ new Date()).toISOString()
		}).eq("key", ADMIN_SIGNALS_FLAG);
		setTogglingSignals(false);
		if (error) {
			setSignalsEnabled(previous);
			toast.error("Impossible de mettre à jour le réglage.");
			return;
		}
		invalidateFeatureFlag(ADMIN_SIGNALS_FLAG);
		toast.success(next ? "Signaux admin activés." : "Signaux admin désactivés (kill-switch).");
	};
	const saveSignalsAppliesSince = async () => {
		const nextIso = fromLocalInputValue(signalsAppliesSinceDraft);
		setSavingSignalsAppliesSince(true);
		const { error } = await supabase.from("feature_flags").update({
			applies_since: nextIso,
			updated_at: (/* @__PURE__ */ new Date()).toISOString()
		}).eq("key", ADMIN_SIGNALS_FLAG);
		setSavingSignalsAppliesSince(false);
		if (error) {
			toast.error("Impossible d'enregistrer la date de bascule.");
			return;
		}
		setSignalsAppliesSince(nextIso);
		setSignalsAppliesSinceDraft(nextIso ? toLocalInputValue(nextIso) : "");
		invalidateFeatureFlag(ADMIN_SIGNALS_FLAG);
		toast.success("Date de bascule enregistrée.");
	};
	const clearSignalsAppliesSince = async () => {
		setSavingSignalsAppliesSince(true);
		const { error } = await supabase.from("feature_flags").update({
			applies_since: null,
			updated_at: (/* @__PURE__ */ new Date()).toISOString()
		}).eq("key", ADMIN_SIGNALS_FLAG);
		setSavingSignalsAppliesSince(false);
		if (error) {
			toast.error("Impossible d'effacer la date.");
			return;
		}
		setSignalsAppliesSince(null);
		setSignalsAppliesSinceDraft("");
		invalidateFeatureFlag(ADMIN_SIGNALS_FLAG);
		toast.success("Date de bascule effacée.");
	};
	const toggleMandatoryOnboarding = async (next) => {
		setTogglingFlag(true);
		const previous = mandatoryOnboarding;
		setMandatoryOnboarding(next);
		const { error } = await supabase.from("feature_flags").update({
			enabled: next,
			updated_at: (/* @__PURE__ */ new Date()).toISOString()
		}).eq("key", MANDATORY_ONBOARDING_FLAG);
		setTogglingFlag(false);
		if (error) {
			setMandatoryOnboarding(previous);
			toast.error("Impossible de mettre à jour le réglage.");
			return;
		}
		invalidateFeatureFlag(MANDATORY_ONBOARDING_FLAG);
		toast.success(next ? "Étape d'onboarding activée." : "Étape d'onboarding désactivée.");
	};
	const openAppliesSinceConfirm = async () => {
		const nextIso = fromLocalInputValue(appliesSinceDraft);
		setConfirmDialog({
			nextIso,
			impactCount: null,
			loading: true
		});
		let impactCount = 0;
		if (nextIso) {
			const { count } = await supabase.from("profiles").select("id", {
				count: "exact",
				head: true
			}).gte("created_at", nextIso);
			impactCount = count || 0;
		} else {
			const { count } = await supabase.from("profiles").select("id", {
				count: "exact",
				head: true
			});
			impactCount = count || 0;
		}
		setConfirmDialog({
			nextIso,
			impactCount,
			loading: false
		});
	};
	const openClearConfirm = async () => {
		setConfirmDialog({
			nextIso: null,
			impactCount: null,
			loading: true
		});
		const { count } = await supabase.from("profiles").select("id", {
			count: "exact",
			head: true
		});
		setConfirmDialog({
			nextIso: null,
			impactCount: count || 0,
			loading: false
		});
	};
	const confirmSaveAppliesSince = async () => {
		if (!confirmDialog) return;
		const nextIso = confirmDialog.nextIso;
		setSavingAppliesSince(true);
		const { error } = await supabase.from("feature_flags").update({
			applies_since: nextIso,
			updated_at: (/* @__PURE__ */ new Date()).toISOString()
		}).eq("key", MANDATORY_ONBOARDING_FLAG);
		setSavingAppliesSince(false);
		setConfirmDialog(null);
		if (error) {
			toast.error("Impossible d'enregistrer la date de bascule.");
			return;
		}
		setAppliesSince(nextIso);
		setAppliesSinceDraft(nextIso ? toLocalInputValue(nextIso) : "");
		invalidateFeatureFlag(MANDATORY_ONBOARDING_FLAG);
		toast.success("Date de bascule enregistrée.");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
				title: "Paramètres",
				description: "Réglages généraux de la plateforme Guardiens."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-semibold uppercase tracking-wide text-muted-foreground",
						children: "Réglages"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Valeurs réellement pilotables. Toute modification s'applique immédiatement."
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
						className: "pb-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
							className: "text-base flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, { className: "h-4 w-4" }), "Étape d'onboarding obligatoire (affinité)"]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-medium",
										children: "Activation"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground mt-1",
										children: "Après l'inscription, force les nouveaux membres à renseigner les animaux acceptés, la présence attendue et le type de gardien avant d'accéder au tableau de bord. Bascule sans redéploiement."
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
									checked: mandatoryOnboarding === true,
									disabled: mandatoryOnboarding === null || togglingFlag,
									onCheckedChange: (v) => {
										if (window.confirm(v ? "Activer l'étape d'onboarding obligatoire pour les nouveaux membres ?" : "Désactiver l'étape d'onboarding obligatoire ?")) toggleMandatoryOnboarding(v);
									},
									"aria-label": "Activer l'étape d'onboarding obligatoire"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Separator, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
										htmlFor: "applies-since",
										className: "text-sm font-medium",
										children: ["Date de bascule ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TechKey, { k: "applies_since" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: "Seuls les comptes créés à partir de cette date sont soumis au garde-fou. Laisser vide pour désactiver le filtrage par date. Reculer la date élargit aux anciens comptes."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												id: "applies-since",
												type: "datetime-local",
												value: appliesSinceDraft,
												onChange: (e) => setAppliesSinceDraft(e.target.value),
												className: "max-w-xs",
												disabled: savingAppliesSince
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "sm",
												variant: "outline",
												disabled: savingAppliesSince,
												onClick: openAppliesSinceConfirm,
												children: "Enregistrer"
											}),
											appliesSince && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "sm",
												variant: "ghost",
												disabled: savingAppliesSince,
												onClick: openClearConfirm,
												children: "Effacer"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground",
										children: [
											"Valeur actuelle :",
											" ",
											appliesSince ? new Date(appliesSince).toLocaleString("fr-FR") : "aucune (filtrage par date désactivé)"
										]
									})
								]
							})
						]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
						className: "pb-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
							className: "text-base flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, { className: "h-4 w-4" }), "Système d'alertes admin"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground mt-2",
							children: [
								"Active la persistance des signaux administrateur (cartes de signaux de la Vue d'ensemble, relances automatiques, synthèse du tableau de bord ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TechKey, { k: "admin_dashboard_snapshot" }),
								"). Désactiver coupe l'affichage des signaux et l'exécution des relances pour un retour au calme immédiat. Bascule sans redéploiement."
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-medium",
										children: "Activation"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground mt-1",
										children: [
											"Arrêt immédiat. Désactivé : les 10 relances automatiques s'arrêtent (réglage désactivé ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TechKey, { k: "flag_off" }),
											") et les cartes de signaux disparaissent de la Vue d'ensemble."
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
									checked: signalsEnabled === true,
									disabled: signalsEnabled === null || togglingSignals,
									onCheckedChange: (v) => {
										if (window.confirm(v ? "Activer les signaux admin ?" : "Désactiver les signaux admin ? Les relances automatiques s'arrêtent immédiatement.")) toggleSignalsFlag(v);
									},
									"aria-label": "Activer les signaux admin"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Separator, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
										htmlFor: "signals-applies-since",
										className: "text-sm font-medium",
										children: ["Date de bascule ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TechKey, { k: "applies_since" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: "Champ documentaire pour tracer l'activation. Laisser vide si non pertinent."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												id: "signals-applies-since",
												type: "datetime-local",
												value: signalsAppliesSinceDraft,
												onChange: (e) => setSignalsAppliesSinceDraft(e.target.value),
												className: "max-w-xs",
												disabled: savingSignalsAppliesSince
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "sm",
												variant: "outline",
												disabled: savingSignalsAppliesSince,
												onClick: saveSignalsAppliesSince,
												children: "Enregistrer"
											}),
											signalsAppliesSince && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "sm",
												variant: "ghost",
												disabled: savingSignalsAppliesSince,
												onClick: clearSignalsAppliesSince,
												children: "Effacer"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground",
										children: [
											"Valeur actuelle :",
											" ",
											signalsAppliesSince ? new Date(signalsAppliesSince).toLocaleString("fr-FR") : "aucune"
										]
									})
								]
							})
						]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
						className: "pb-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
							className: "text-base flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, { className: "h-4 w-4" }), "Seuils de matching affinité"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground mt-2",
							children: [
								"Baisser ces seuils élargit la découverte mais peut réduire la qualité perçue des rapprochements. Modifier avec précaution. Chaque changement est tracé dans le journal d'audit ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TechKey, { k: "admin_action_logs" }),
								". Prise en compte au prochain rechargement de page."
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "affinity-min-criteria",
										className: "text-sm font-medium",
										children: "Critères communs minimum"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "affinity-min-criteria",
										type: "number",
										min: 1,
										max: 5,
										value: affinityMinCriteriaDraft,
										onChange: (e) => setAffinityMinCriteriaDraft(e.target.value),
										disabled: savingAffinity || affinityMinCriteria === null,
										className: "max-w-[120px]"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: "Défaut : 2. Nombre minimum de critères communs évalués avant d'afficher un badge. Historique : 3 = 68 % des scores masqués."
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "affinity-min-score",
										className: "text-sm font-medium",
										children: "Score minimum (%)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "affinity-min-score",
										type: "number",
										min: 20,
										max: 60,
										value: affinityMinScoreDraft,
										onChange: (e) => setAffinityMinScoreDraft(e.target.value),
										disabled: savingAffinity || affinityMinScore === null,
										className: "max-w-[120px]"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: "Défaut : 40. Score en-dessous duquel le badge est masqué (signal jugé trop faible pour être affiché)."
									})
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "outline",
								onClick: saveAffinityThresholds,
								disabled: savingAffinity || affinityMinCriteria === null || affinityMinScore === null,
								children: "Enregistrer"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground",
								children: [
									"Valeurs actuelles : ",
									affinityMinCriteria ?? "…",
									" critère(s) / ",
									affinityMinScore ?? "…",
									" %."
								]
							})]
						})]
					})] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start gap-2 rounded-md border border-border bg-muted/40 p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, { className: "h-4 w-4 text-muted-foreground shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-semibold uppercase tracking-wide text-muted-foreground",
							children: "Informations"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Section indicative. Ces valeurs sont documentées ici pour référence mais ne sont pas modifiables depuis cet écran."
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
						className: "pb-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
							className: "text-base flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "h-4 w-4" }), "Plateforme"]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 md:grid-cols-2 gap-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-xs font-medium text-muted-foreground",
								children: "Nom du site"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-medium",
								children: "guardiens"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-xs font-medium text-muted-foreground",
								children: "Domaine"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-medium",
								children: "guardiens.fr"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-xs font-medium text-muted-foreground",
								children: "Domaine d'envoi email"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-medium",
								children: "guardiens.fr"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-xs font-medium text-muted-foreground",
								children: "Éditeur"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-medium",
								children: "Jérémie Martinot (EI)"
							})] })
						]
					}) })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
						className: "pb-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
							className: "text-base flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Database, { className: "h-4 w-4" }), "État de la base"]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Chargement…"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 md:grid-cols-3 gap-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-center p-3 rounded-lg bg-muted/50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xl font-bold",
									children: statsError ? UNAVAILABLE_LABEL : stats.totalUsers
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs text-muted-foreground",
									children: "Membres (comptes supprimés exclus)"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-center p-3 rounded-lg bg-muted/50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xl font-bold",
									children: statsError ? UNAVAILABLE_LABEL : stats.totalSits
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs text-muted-foreground",
									children: "Gardes créées"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-center p-3 rounded-lg bg-muted/50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xl font-bold",
									children: statsError ? UNAVAILABLE_LABEL : stats.totalReviews
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs text-muted-foreground",
									children: "Avis"
								})]
							})
						]
					}) })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
						className: "pb-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
							className: "text-base flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { className: "h-4 w-4" }), "Règles métier documentées"]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-medium",
									children: "Statut Fondateur"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "Les membres inscrits pendant la phase de lancement portent le statut Fondateur."
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "default",
									className: "text-xs",
									children: "Actif"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Separator, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-medium",
									children: "Espace propriétaire gratuit"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "L'espace propriétaire est gratuit, sans limite de durée."
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "default",
									className: "text-xs",
									children: "Actif"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Separator, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-medium",
									children: "Entraide entre membres"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "L'Entraide est ouverte à tous les membres, en illimité."
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "default",
									className: "text-xs",
									children: "Gratuit"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Separator, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-medium",
									children: "Abonnement gardien"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: isPricingActive() ? "Abonnement requis pour l'espace gardien." : "Espace gardien ouvert à tous, sans abonnement pour le moment."
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "secondary",
									className: "text-xs",
									children: isPricingActive() ? "Actif" : "Inactif"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Separator, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-medium",
									children: "Publication croisée des avis"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "Les avis ne sont publiés que lorsque les deux parties ont déposé le leur."
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "default",
									className: "text-xs",
									children: "Actif"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Separator, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-medium",
									children: "Google-Extended (Gemini)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "Autorisé, comme les robots des moteurs de recherche et des assistants (public/robots.txt)."
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "default",
									className: "text-xs",
									children: "Autorisé"
								})]
							})
						]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
						className: "pb-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
							className: "text-base flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-4 w-4" }), "Services externes"]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-3",
						children: [{
							name: "Google Analytics",
							id: "G-9JP4VR1RRP",
							status: "connecté"
						}, {
							name: "Nominatim (Géocodage)",
							id: "OpenStreetMap",
							status: "connecté"
						}].map((service) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between py-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-medium",
								children: service.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground font-mono",
								children: service.id
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: service.status === "connecté" ? "default" : "outline",
								className: `text-xs ${service.status !== "connecté" ? "border-warning text-warning" : ""}`,
								children: service.status === "connecté" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3 w-3 mr-1" }), service.status] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-3 w-3 mr-1" }), service.status] })
							})]
						}, service.name))
					}) })] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: !!confirmDialog,
				onOpenChange: (o) => !o && !savingAppliesSince && setConfirmDialog(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: confirmDialog?.nextIso ? "Appliquer cette date de bascule ?" : "Désactiver le filtrage par date ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [confirmDialog?.nextIso ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"Nouvelle date : ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: new Date(confirmDialog.nextIso).toLocaleString("fr-FR") }),
							". Tous les comptes créés à partir de cette date seront soumis au garde-fou (si le réglage est actif)."
						] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"Sans date, ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "tous les comptes" }),
							" seront soumis au garde-fou dès que le réglage est actif."
						] }), confirmDialog?.loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted-foreground",
							children: "Calcul de l'impact…"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "rounded-md border border-warning-border bg-warning-soft px-3 py-2 text-warning",
							children: [
								"Impact : ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: confirmDialog?.impactCount ?? 0 }),
								" compte",
								(confirmDialog?.impactCount ?? 0) > 1 ? "s existants seraient" : " existant serait",
								" ",
								"concerné",
								(confirmDialog?.impactCount ?? 0) > 1 ? "s" : "",
								" par le gate."
							]
						})]
					})
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
					disabled: savingAppliesSince,
					children: "Annuler"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					disabled: savingAppliesSince || confirmDialog?.loading,
					onClick: (e) => {
						e.preventDefault();
						confirmSaveAppliesSince();
					},
					children: savingAppliesSince ? "Enregistrement…" : "Confirmer"
				})] })] })
			})
		]
	});
};
/** Clé technique discrète, utile au diagnostic. */
function TechKey({ k }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
		className: "ml-1 font-mono text-[10px] text-muted-foreground/70",
		children: k
	});
}
//#endregion
export { AdminSettings as default };
