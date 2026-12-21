import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, o as useNavigate$1 } from "./router-compat-DEGK96FF.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { a as fetchMySitterProfile, i as fetchMyProfile, m as useAuth, o as invalidateMyOnboardingStatus, r as fetchMyOwnerProfile } from "./AuthContext-DiC29hUm.mjs";
import { t as Check } from "../_libs/lucide-react31.mjs";
import { r as useFeatureFlag } from "./useFeatureFlag-DL25ql65.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { i as CardHeader, n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { a as snoozeAffinityOnboarding, o as useAffinityOnboardingStatus, t as clearAffinitySnooze } from "./onboardingGateRules-BNUoTaKK.mjs";
import { o as resolvePostOnboardingTarget } from "./postOnboardingIntent-DXCAwzu7.mjs";
import { _ as presenceExpectedLabel, a as INTEREST_OPTIONS, f as SITTER_ANIMAL_TYPES_OPTIONS, h as WORK_DURING_SIT_OPTIONS, i as IDEAL_SITTER_SCORED_OPTIONS, l as PRESENCE_EXPECTED_OPTIONS, n as HOME_AMBIANCE_SCORED_OPTIONS, o as LANGUAGE_OPTIONS, p as SITTER_TYPE_OPTIONS, s as LIFE_PACE_OPTIONS, t as HOME_AMBIANCE_ENVIRONMENT_OPTIONS, v as resolveAmbianceConflicts } from "./profileMatchingOptions-CXbqum9C.mjs";
import { n as sanitizeRedirect } from "./safeRedirect-CR_d6YQ8.mjs";
import { t as buildAffinityWrites } from "./affinityOnboardingWrites-BRtNLmMZ.mjs";
import { t as departmentCodeFromPostal } from "./postalDepartment-FRyuJImT.mjs";
import { t as ChipSelect } from "./ChipSelect-CxcT3Aqa.mjs";
import { a as recordDeclaredSource, n as DECLARED_SOURCE_VALUES, t as DECLARED_SOURCE_LABELS } from "./declaredSource-DFVbpfDk.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/OnboardingAffinity-YaXdTKaA.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot SRC4 : question facultative « Comment avez-vous connu Guardiens ? ».
* Une seule réponse, un clic pour choisir, un second clic pour retirer.
*/
function DeclaredSourceQuestion({ value, onChange, disabled = false }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-3",
		"aria-labelledby": "declared-source-heading",
		"data-testid": "declared-source-question",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-1",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "declared-source-heading",
				className: "font-heading text-lg font-semibold",
				children: "Comment avez-vous connu Guardiens ?"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Facultatif, une seule réponse. Elle nous aide à savoir où parler de Guardiens."
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			role: "radiogroup",
			"aria-labelledby": "declared-source-heading",
			className: "flex flex-wrap gap-2",
			children: DECLARED_SOURCE_VALUES.map((option) => {
				const selected = value === option;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					role: "radio",
					"aria-checked": selected,
					disabled,
					onClick: () => onChange(selected ? null : option),
					className: cn("inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 py-2 text-sm transition-colors", selected ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-foreground hover:bg-muted", disabled && "opacity-60"),
					children: [selected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
						className: "h-4 w-4",
						"aria-hidden": "true"
					}), DECLARED_SOURCE_LABELS[option]]
				}, option);
			})
		})]
	});
}
/**
* Étape d'onboarding OBLIGATOIRE (post-inscription) captant les champs
* qui alimentent le score d'affinité :
*  - Gardien : animal_types, work_during_sit, sitter_type
*  - Propriétaire : presence_expected, preferred_sitter_types
*
* Contrôlée par le flag `mandatory_affinity_onboarding` en base.
* Si le rôle n'est pas encore fixé (pas de sélection à l'inscription),
* on demande d'abord "faire garder / garder / les deux" en une question.
*
* Instrumentation : onboarding_shown, onboarding_role_selected,
* onboarding_completed, onboarding_abandoned (unload / logout partiels).
*
* Réutilise les listes d'options centralisées dans profileMatchingOptions.
*/
var OnboardingAffinity = () => {
	const navigate = useNavigate$1();
	const [searchParams] = useSearchParams();
	const { user, refreshProfile, logout } = useAuth();
	const { enabled: flagEnabled, loading: flagLoading } = useFeatureFlag("mandatory_affinity_onboarding");
	const status = useAffinityOnboardingStatus();
	const [declaredSource, setDeclaredSource] = (0, import_react.useState)(null);
	const exitTarget = resolvePostOnboardingTarget(sanitizeRedirect(searchParams.get("redirect")), "/dashboard");
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [chosenRole, setChosenRole] = (0, import_react.useState)(() => user?.role ?? null);
	const [askRole, setAskRole] = (0, import_react.useState)(false);
	const [animalTypes, setAnimalTypes] = (0, import_react.useState)([]);
	const [workDuringSit, setWorkDuringSit] = (0, import_react.useState)("");
	const [sitterType, setSitterType] = (0, import_react.useState)("");
	const [presenceExpected, setPresenceExpected] = (0, import_react.useState)("");
	const [preferredSitterTypes, setPreferredSitterTypes] = (0, import_react.useState)([]);
	const [homeAmbiance, setHomeAmbiance] = (0, import_react.useState)([]);
	const handleAmbianceChange = (v) => {
		const r = resolveAmbianceConflicts(v);
		if (r.removed.length > 0) toast.info(`« ${r.removed.join(" », « ")} » retiré${r.removed.length > 1 ? "s" : ""} : ambiance opposée à votre dernier choix.`);
		setHomeAmbiance(r.value);
	};
	const [lifePace, setLifePace] = (0, import_react.useState)("");
	const [interests, setInterests] = (0, import_react.useState)([]);
	const [languages, setLanguages] = (0, import_react.useState)(["Français"]);
	const [postalCode, setPostalCode] = (0, import_react.useState)("");
	const [saveError, setSaveError] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!user?.id) return;
		let cancelled = false;
		const keep = (cur, next, empty) => empty(cur) && !empty(next) ? next : cur;
		const arr = (v) => Array.isArray(v) ? v : [];
		const str = (v) => typeof v === "string" ? v : "";
		const noArr = (v) => v.length === 0;
		const noStr = (v) => v === "";
		Promise.all([
			fetchMySitterProfile(user.id, { fresh: true }),
			fetchMyOwnerProfile(user.id, { fresh: true }),
			fetchMyProfile(user.id)
		]).then(([s, o, p]) => {
			if (cancelled) return;
			const sp = s.data ?? {};
			const op = o.data ?? {};
			setAnimalTypes((c) => keep(c, arr(sp.animal_types), noArr));
			setWorkDuringSit((c) => keep(c, str(sp.work_during_sit), noStr));
			setSitterType((c) => keep(c, str(sp.sitter_type), noStr));
			setPresenceExpected((c) => keep(c, str(op.presence_expected), noStr));
			setPreferredSitterTypes((c) => keep(c, arr(op.preferred_sitter_types), noArr));
			setHomeAmbiance((c) => keep(c, arr(op.home_ambiance), noArr));
			setLifePace((c) => keep(c, str(sp.life_pace) || str(op.life_pace), noStr));
			const dbInterests = arr(sp.interests).length ? arr(sp.interests) : arr(op.interests);
			setInterests((c) => keep(c, dbInterests, noArr));
			const dbLanguages = arr(sp.languages).length ? arr(sp.languages) : arr(op.languages);
			if (dbLanguages.length) setLanguages((c) => c.length === 1 && c[0] === "Français" ? dbLanguages : keep(c, dbLanguages, noArr));
			setPostalCode((c) => keep(c, str(p.data?.postal_code), noStr));
		});
		return () => {
			cancelled = true;
		};
	}, [user?.id]);
	const needsPostal = status.needsPostal;
	const postalClean = postalCode.trim();
	const postalValid = /^\d{5}$/.test(postalClean);
	const postalFormatError = needsPostal && postalClean !== "" && !postalValid;
	const shownTrackedRef = (0, import_react.useRef)(false);
	const completedRef = (0, import_react.useRef)(false);
	const abandonedEmittedRef = (0, import_react.useRef)(false);
	const startedAtRef = (0, import_react.useRef)(null);
	const lastStepRef = (0, import_react.useRef)({
		index: 0,
		name: "role_or_form"
	});
	const currentStepRef = (0, import_react.useRef)("role_or_form");
	(0, import_react.useEffect)(() => {
		if (!user) return;
		if (!user.role) setAskRole(true);
		else setChosenRole(user.role);
	}, [user]);
	(0, import_react.useEffect)(() => {
		if (flagLoading || status.loading) return;
		if (!user) {
			navigate("/login", { replace: true });
			return;
		}
		if (!flagEnabled || !status.needsOnboarding) navigate(exitTarget, { replace: true });
	}, [
		flagLoading,
		flagEnabled,
		status.loading,
		status.needsOnboarding,
		user,
		navigate,
		exitTarget
	]);
	(0, import_react.useEffect)(() => {
		if (shownTrackedRef.current) return;
		if (flagLoading || status.loading || !user || !flagEnabled || !status.needsOnboarding) return;
		shownTrackedRef.current = true;
		startedAtRef.current = Date.now();
		trackEvent("onboarding_shown", {
			source: "/onboarding/affinity",
			metadata: {
				role: user.role ?? null,
				needs_sitter: status.needsSitter,
				needs_owner: status.needsOwner,
				needs_postal: status.needsPostal
			}
		});
		trackEvent("affinity_onboarding_started", {
			source: "/onboarding/affinity",
			metadata: {
				role: user.role ?? null,
				profile_created_at: status.profileCreatedAt,
				needs_sitter: status.needsSitter,
				needs_owner: status.needsOwner,
				needs_postal: status.needsPostal
			}
		});
	}, [
		flagLoading,
		flagEnabled,
		status.loading,
		status.needsSitter,
		status.needsOwner,
		status.needsPostal,
		status.needsOnboarding,
		status.profileCreatedAt,
		user
	]);
	const emitAbandoned = (reason, transport = "default") => {
		if (!shownTrackedRef.current) return;
		if (completedRef.current || abandonedEmittedRef.current) return;
		abandonedEmittedRef.current = true;
		const duration = startedAtRef.current ? Math.round((Date.now() - startedAtRef.current) / 1e3) : 0;
		trackEvent("onboarding_abandoned", {
			source: "/onboarding/affinity",
			transport,
			metadata: {
				reason,
				step: currentStepRef.current,
				role: chosenRole,
				needs_sitter: status.needsSitter,
				needs_owner: status.needsOwner,
				needs_postal: status.needsPostal,
				user_id_hint: user?.id ?? null
			}
		});
		trackEvent("affinity_onboarding_abandoned", {
			source: "/onboarding/affinity",
			transport,
			metadata: {
				reason,
				step: currentStepRef.current,
				role: chosenRole,
				last_step_index: lastStepRef.current.index,
				last_step_name: lastStepRef.current.name,
				duration_seconds: duration,
				needs_sitter: status.needsSitter,
				needs_owner: status.needsOwner,
				needs_postal: status.needsPostal,
				user_id_hint: user?.id ?? null
			}
		});
	};
	const emitAbandonedRef = (0, import_react.useRef)(emitAbandoned);
	emitAbandonedRef.current = emitAbandoned;
	(0, import_react.useEffect)(() => {
		const onPageHide = (event) => {
			if (event.persisted) return;
			emitAbandonedRef.current("page_unload", "beacon");
		};
		window.addEventListener("pagehide", onPageHide);
		return () => {
			window.removeEventListener("pagehide", onPageHide);
			emitAbandonedRef.current("navigate_away");
		};
	}, []);
	const showSitterBlock = (0, import_react.useMemo)(() => status.needsSitter && (chosenRole === "sitter" || chosenRole === "both"), [status.needsSitter, chosenRole]);
	const showOwnerBlock = (0, import_react.useMemo)(() => status.needsOwner && (chosenRole === "owner" || chosenRole === "both"), [status.needsOwner, chosenRole]);
	const showSharedBlock = showSitterBlock || showOwnerBlock || needsPostal;
	const showAffinityFields = showSitterBlock || showOwnerBlock;
	const missingFields = (0, import_react.useMemo)(() => {
		const missing = [];
		if (askRole && !chosenRole) missing.push("choisir ce que vous venez faire");
		if (showSitterBlock) {
			if (animalTypes.length === 0) missing.push("les animaux que vous acceptez");
			if (!workDuringSit) missing.push("votre situation pendant la garde");
			if (!sitterType) missing.push("votre profil de gardien");
		}
		if (showOwnerBlock) {
			if (!presenceExpected) missing.push("la présence attendue du gardien");
			if (preferredSitterTypes.length === 0) missing.push("le profil de gardien idéal");
		}
		if (showSitterBlock || showOwnerBlock) {
			if (!lifePace) missing.push("votre rythme de vie");
			if (languages.length === 0) missing.push("au moins une langue parlée");
		}
		if (needsPostal && !postalValid) missing.push("votre code postal");
		return missing;
	}, [
		askRole,
		chosenRole,
		showSitterBlock,
		showOwnerBlock,
		animalTypes,
		workDuringSit,
		sitterType,
		presenceExpected,
		preferredSitterTypes,
		lifePace,
		languages,
		needsPostal,
		postalValid
	]);
	const canSubmit = (0, import_react.useMemo)(() => showSharedBlock && missingFields.length === 0, [showSharedBlock, missingFields]);
	(0, import_react.useEffect)(() => {
		let step = "role_or_form";
		if (askRole && !chosenRole) step = "role_pick";
		else if (showSitterBlock && (animalTypes.length === 0 || !workDuringSit || !sitterType)) step = "sitter_form";
		else if (showOwnerBlock && (!presenceExpected || preferredSitterTypes.length === 0)) step = "owner_form";
		else if (needsPostal && !postalValid) step = "postal_form";
		else if (showSharedBlock) step = "form_ready";
		currentStepRef.current = step;
	}, [
		askRole,
		chosenRole,
		showSitterBlock,
		showOwnerBlock,
		showSharedBlock,
		animalTypes,
		workDuringSit,
		sitterType,
		presenceExpected,
		preferredSitterTypes,
		needsPostal,
		postalValid
	]);
	const handleRolePick = (r) => {
		setChosenRole(r);
		setAskRole(false);
		lastStepRef.current = {
			index: 1,
			name: "role_selected"
		};
		trackEvent("onboarding_role_selected", {
			source: "/onboarding/affinity",
			metadata: { role: r }
		});
		trackEvent("affinity_onboarding_role_selected", {
			source: "/onboarding/affinity",
			metadata: { role: r }
		});
		trackEvent("affinity_onboarding_step_completed", {
			source: "/onboarding/affinity",
			metadata: {
				step_index: 0,
				step_name: "choose_role"
			}
		});
	};
	const handleSubmit = async () => {
		if (!user || !chosenRole) return;
		setSaving(true);
		setSaveError(false);
		try {
			const writes = buildAffinityWrites({
				userId: user.id,
				currentRole: user.role ?? null,
				chosenRole,
				needsPostal,
				postalCode: postalClean,
				departementCode: needsPostal ? departmentCodeFromPostal(postalClean) : null,
				showSitterBlock,
				showOwnerBlock,
				animalTypes,
				workDuringSit,
				sitterType,
				presenceExpected,
				preferredSitterTypes,
				homeAmbiance,
				lifePace,
				interests,
				languages
			});
			if (writes.profile) {
				const { error } = await supabase.from("profiles").update(writes.profile).eq("id", user.id);
				if (error) throw error;
			}
			if (writes.sitter) {
				const { error } = await supabase.from("sitter_profiles").upsert(writes.sitter, { onConflict: "user_id" });
				if (error) throw error;
			}
			if (writes.owner) {
				const { error } = await supabase.from("owner_profiles").upsert(writes.owner, { onConflict: "user_id" });
				if (error) throw error;
			}
			if (declaredSource) {
				const recorded = await recordDeclaredSource(supabase, declaredSource, "accueil");
				trackEvent("declared_source_answered", {
					source: "/onboarding/affinity",
					metadata: {
						answer: declaredSource,
						recorded
					}
				});
			}
			completedRef.current = true;
			await invalidateMyOnboardingStatus(user.id);
			const duration = startedAtRef.current ? Math.round((Date.now() - startedAtRef.current) / 1e3) : 0;
			const totalSteps = (showSitterBlock ? 3 : 0) + (showOwnerBlock ? 2 : 0);
			trackEvent("onboarding_completed", {
				source: "/onboarding/affinity",
				metadata: { role: chosenRole }
			});
			trackEvent("affinity_onboarding_step_completed", {
				source: "/onboarding/affinity",
				metadata: {
					step_index: 99,
					step_name: "form_submitted"
				}
			});
			trackEvent("affinity_onboarding_completed", {
				source: "/onboarding/affinity",
				metadata: {
					role: chosenRole,
					total_steps: totalSteps,
					duration_seconds: duration
				}
			});
			await refreshProfile();
			await status.refresh();
			clearAffinitySnooze();
			toast.success("C'est noté, vous pourrez compléter votre profil ensuite.");
			navigate(exitTarget, { replace: true });
		} catch (e) {
			console.error("OnboardingAffinity: save failed", e);
			setSaveError(true);
		} finally {
			setSaving(false);
		}
	};
	if (!user || flagLoading || status.loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		id: "main-content",
		className: "min-h-[100svh] flex items-center justify-center text-muted-foreground",
		children: "Chargement..."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		id: "main-content",
		className: "min-h-[100svh] bg-background flex items-start md:items-center justify-center px-4 py-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Head, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("title", { children: "Bienvenue, une dernière étape | Guardiens" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
			name: "robots",
			content: "noindex, nofollow"
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "w-full max-w-2xl",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-heading text-2xl font-semibold leading-none tracking-tight",
					children: "Une dernière étape avant de commencer"
				}), showAffinityFields ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Ces informations nous servent uniquement à calculer votre score d'affinité et à vous proposer les meilleures correspondances. Des choix à cocher, tout reste modifiable."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Il nous manque une seule information pour vous proposer des gardiens et des annonces près de chez vous."
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-8",
				children: [
					askRole && !chosenRole && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							className: "text-sm font-medium",
							children: "Que venez-vous faire sur Guardiens ?"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-3 sm:grid-cols-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									className: "h-auto py-4",
									onClick: () => handleRolePick("owner"),
									children: "Faire garder"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									className: "h-auto py-4",
									onClick: () => handleRolePick("sitter"),
									children: "Garder"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									className: "h-auto py-4",
									onClick: () => handleRolePick("both"),
									children: "Les deux"
								})
							]
						})]
					}),
					showSitterBlock && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "space-y-5",
						"aria-labelledby": "sitter-heading",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: "sitter-heading",
								className: "font-heading text-lg font-semibold",
								children: "Vos préférences pour garder"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									id: "lbl-animal-types",
									children: "Quels animaux acceptez-vous ?"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipSelect, {
									options: SITTER_ANIMAL_TYPES_OPTIONS,
									selected: animalTypes,
									onChange: setAnimalTypes,
									ariaLabelledBy: "lbl-animal-types"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "work-during-sit",
									children: "Votre situation pendant la garde"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
									value: workDuringSit,
									onValueChange: setWorkDuringSit,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
										id: "work-during-sit",
										className: "rounded-lg h-12",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Choisir" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: WORK_DURING_SIT_OPTIONS.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: o.value,
										children: o.label
									}, o.value)) })]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "sitter-type",
									children: "Votre profil de gardien"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
									value: sitterType,
									onValueChange: setSitterType,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
										id: "sitter-type",
										className: "rounded-lg h-12",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Choisir" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: SITTER_TYPE_OPTIONS.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: t,
										children: t
									}, t)) })]
								})]
							})
						]
					}),
					showOwnerBlock && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "space-y-5",
						"aria-labelledby": "owner-heading",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: "owner-heading",
								className: "font-heading text-lg font-semibold",
								children: "Vos préférences pour faire garder"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "presence-expected",
									children: "Votre présence attendue du gardien"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
									value: presenceExpected,
									onValueChange: setPresenceExpected,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
										id: "presence-expected",
										className: "rounded-lg h-12",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Choisir" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: PRESENCE_EXPECTED_OPTIONS.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: p,
										children: presenceExpectedLabel(p)
									}, p)) })]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									id: "lbl-preferred-sitter",
									children: "Le gardien idéal pour vous"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipSelect, {
									options: IDEAL_SITTER_SCORED_OPTIONS,
									selected: preferredSitterTypes,
									onChange: setPreferredSitterTypes,
									ariaLabelledBy: "lbl-preferred-sitter"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										id: "lbl-ambiance",
										children: "Comment décririez-vous l'ambiance chez vous ?"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: "« Sportif outdoor » est exclusif avec « Calme et posé » et « Cocon casanier »."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipSelect, {
										options: HOME_AMBIANCE_SCORED_OPTIONS,
										selected: homeAmbiance,
										onChange: handleAmbianceChange,
										ariaLabelledBy: "lbl-ambiance"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										id: "lbl-environment",
										children: "Votre environnement"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: "Pour que les gardiens se projettent : affiché sur votre fiche, sans effet sur le score d'affinité."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipSelect, {
										options: HOME_AMBIANCE_ENVIRONMENT_OPTIONS,
										selected: homeAmbiance,
										onChange: handleAmbianceChange,
										ariaLabelledBy: "lbl-environment"
									})
								]
							})
						]
					}),
					showSharedBlock && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "space-y-5",
						"aria-labelledby": "shared-heading",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: "shared-heading",
								className: "font-heading text-lg font-semibold",
								children: showAffinityFields ? "Pour affiner votre affinité" : "Où êtes-vous ?"
							}),
							needsPostal && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "postal-code",
										children: "Votre code postal"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: "Il sert à vous proposer des gardiens et des annonces réellement près de chez vous."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "postal-code",
										value: postalCode,
										onChange: (e) => setPostalCode(e.target.value),
										placeholder: "Ex. 69001 ou 97410",
										inputMode: "numeric",
										autoComplete: "postal-code",
										maxLength: 5,
										className: "rounded-lg h-12",
										"aria-invalid": postalFormatError || void 0,
										"aria-describedby": postalFormatError ? "postal-code-error" : void 0
									}),
									postalFormatError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										id: "postal-code-error",
										role: "alert",
										className: "text-xs text-destructive",
										children: "Format attendu : 5 chiffres, par exemple 69001, ou 97410 pour la Réunion."
									})
								]
							}),
							showAffinityFields && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										id: "lbl-life-pace",
										children: "Quel est votre rythme de vie ?"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										role: "radiogroup",
										"aria-labelledby": "lbl-life-pace",
										className: "flex flex-wrap gap-2",
										children: LIFE_PACE_OPTIONS.map((o) => {
											const active = lifePace === o.value;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												role: "radio",
												"aria-checked": active,
												onClick: () => setLifePace(o.value),
												className: `inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-full border text-sm transition-colors ${active ? "bg-primary text-primary-foreground border-primary" : "bg-background text-foreground border-border hover:bg-accent"}`,
												title: o.description,
												children: o.label
											}, o.value);
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										id: "lbl-interests",
										children: "Vos centres d'intérêt (3 minimum recommandés)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipSelect, {
										options: INTEREST_OPTIONS,
										selected: interests,
										onChange: setInterests,
										ariaLabelledBy: "lbl-interests"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										id: "lbl-languages",
										children: "Les langues que vous parlez"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipSelect, {
										options: LANGUAGE_OPTIONS,
										selected: languages,
										onChange: setLanguages,
										ariaLabelledBy: "lbl-languages"
									})]
								})
							] })
						]
					}),
					chosenRole && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DeclaredSourceQuestion, {
						value: declaredSource,
						onChange: setDeclaredSource,
						disabled: saving
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2 pt-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col sm:flex-row gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										onClick: handleSubmit,
										disabled: !canSubmit || saving,
										className: "flex-1",
										"aria-describedby": !canSubmit ? "onboarding-missing" : void 0,
										children: saving ? "Enregistrement..." : "Accéder à mon espace"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "outline",
										onClick: () => {
											emitAbandonedRef.current("later");
											snoozeAffinityOnboarding();
											navigate(exitTarget, { replace: true });
										},
										className: "sm:w-auto",
										children: "Plus tard"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "ghost",
										onClick: async () => {
											emitAbandonedRef.current("close_button");
											await logout();
											navigate("/login", { replace: true });
										},
										className: "sm:w-auto",
										children: "Se déconnecter"
									})
								]
							}),
							saveError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								role: "alert",
								className: "text-sm text-destructive",
								children: "L'enregistrement n'a pas abouti. Vos réponses sont gardées, réessayez."
							}),
							!canSubmit && missingFields.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								id: "onboarding-missing",
								role: "status",
								"aria-live": "polite",
								className: "text-xs text-muted-foreground",
								children: [
									"Pour continuer, indiquez encore\xA0: ",
									missingFields.join(", "),
									"."
								]
							})
						]
					})
				]
			})] })
		})]
	});
};
//#endregion
export { OnboardingAffinity as default };
