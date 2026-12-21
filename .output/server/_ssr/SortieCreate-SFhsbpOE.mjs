import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, o as useNavigate$1, r as Navigate, t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { h as useMyProfile, m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as Skeleton } from "./skeleton-DiZLvPFt.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { t as Checkbox } from "./checkbox-DLkrQXTn.mjs";
import { T as outingUpdateFromDraft, _ as outingDraftErrors, c as OUTING_DESCRIPTION_MAX, d as draftFromOuting, l as OUTING_PLACE_KINDS, m as minCapacityForEdit, o as OUTING_CATEGORIES, r as OUTING_ACTIVITY_LABELS, s as OUTING_COPY, t as EMPTY_OUTING_DRAFT, u as activitiesForCategory, v as outingInsertFromDraft, y as outingPath } from "./outings-qYWPA0yY.mjs";
import { r as useHideBottomNav } from "./ChromeVisibility-CwQs55Sr.mjs";
import { t as capitalizeFirstName } from "./displayName-Cn8PBXP8.mjs";
import { t as formatCityLabel } from "./cityLabel-Bs-LKAqI.mjs";
import { a as weekendChips, i as useNearbyMembersCount, n as outingNearbyCopy, t as OUTING_HOUR_CHIPS } from "./nearbyMembers-DxDHqiUz.mjs";
import { t as useOutingsEnabled } from "./useOutingsEnabled-DEeBun9T.mjs";
import { n as createOuting, o as fetchOutingBySlug, p as updateOuting } from "./outingsData-BDuefYUl.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SortieCreate-SFhsbpOE.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var chip = (on) => `min-h-11 rounded-full border px-3.5 py-2 text-sm ${on ? "border-primary bg-primary/10 font-semibold text-primary" : "border-input bg-card font-medium text-foreground"}`;
var FieldError = ({ id, message }) => message ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
	id,
	role: "alert",
	className: "text-sm font-medium text-destructive",
	children: message
}) : null;
/** Lot SORT1 : « Proposer une sortie ». */
var SortieCreate = () => {
	const { enabled, loading: gateLoading } = useOutingsEnabled();
	const { user } = useAuth();
	const { data: profile } = useMyProfile(user?.id);
	const navigate = useNavigate$1();
	const [draft, setDraft] = (0, import_react.useState)(EMPTY_OUTING_DRAFT);
	const [errors, setErrors] = (0, import_react.useState)({});
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const prefilled = (0, import_react.useRef)(false);
	const [searchParams] = useSearchParams();
	const editSlug = searchParams.get("modifier");
	const sourceSlug = editSlug || searchParams.get("depuis");
	const [source, setSource] = (0, import_react.useState)(null);
	const [sourceState, setSourceState] = (0, import_react.useState)(sourceSlug ? "loading" : "none");
	const editing = !!editSlug && sourceState === "ready" && !!source;
	const seen = (0, import_react.useRef)(false);
	useHideBottomNav(true);
	const weekend = (0, import_react.useRef)(weekendChips()).current;
	const [otherDay, setOtherDay] = (0, import_react.useState)(false);
	const [otherTime, setOtherTime] = (0, import_react.useState)(false);
	const nearby = useNearbyMembersCount(profile?.latitude, profile?.longitude);
	const lastField = (0, import_react.useRef)(null);
	const published = (0, import_react.useRef)(false);
	const abandonSent = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (!sourceSlug || !user?.id) return;
		let cancelled = false;
		fetchOutingBySlug(sourceSlug).then(({ data }) => {
			if (cancelled) return;
			if (!data || data.organizer_id !== user.id || editSlug && data.status !== "open") {
				setSourceState("refused");
				return;
			}
			prefilled.current = true;
			setSource(data);
			setDraft(draftFromOuting(data, { keepDate: !!editSlug }));
			setSourceState("ready");
		});
		return () => {
			cancelled = true;
		};
	}, [
		sourceSlug,
		editSlug,
		user?.id
	]);
	(0, import_react.useEffect)(() => {
		if (sourceSlug || prefilled.current || !profile) return;
		prefilled.current = true;
		setDraft((d) => ({
			...d,
			city: d.city || capitalizeFirstName(profile.city) || "",
			postalCode: d.postalCode || profile.postal_code || ""
		}));
	}, [profile]);
	const ideaCategory = searchParams.get("categorie");
	(0, import_react.useEffect)(() => {
		if (sourceSlug || !ideaCategory) return;
		if (OUTING_CATEGORIES.some((c) => c.value === ideaCategory)) setDraft((d) => d.category ? d : {
			...d,
			category: ideaCategory
		});
	}, [ideaCategory, sourceSlug]);
	(0, import_react.useEffect)(() => {
		if (!enabled || seen.current) return;
		seen.current = true;
		trackEvent("outing_form_opened", { metadata: { mode: editSlug ? "edit" : sourceSlug ? "repropose" : "new" } });
	}, [
		enabled,
		editSlug,
		sourceSlug
	]);
	(0, import_react.useEffect)(() => {
		if (!enabled) return;
		const emit = (viaBeacon) => {
			if (published.current || abandonSent.current) return;
			abandonSent.current = true;
			try {
				trackEvent("outing_form_abandoned", {
					transport: viaBeacon ? "beacon" : void 0,
					metadata: {
						last_field: lastField.current,
						mode: editSlug ? "edit" : sourceSlug ? "repropose" : "new"
					}
				});
			} catch {}
		};
		const onPageHide = () => emit(true);
		window.addEventListener("pagehide", onPageHide);
		return () => {
			window.removeEventListener("pagehide", onPageHide);
			emit(false);
		};
	}, [
		enabled,
		editSlug,
		sourceSlug
	]);
	if (gateLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-2xl p-5",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-12 w-full rounded-2xl" })
	});
	if (!enabled) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
		to: "/petites-missions",
		replace: true
	});
	if (sourceState === "refused") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
		to: "/sorties",
		replace: true
	});
	if (sourceState === "loading") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-2xl p-5",
		"aria-busy": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-12 w-full rounded-2xl" })
	});
	const set = (key, value) => {
		lastField.current = String(key);
		setDraft((d) => ({
			...d,
			[key]: value
		}));
	};
	const dayIsChip = weekend.some((w) => w.value === draft.date);
	const timeIsChip = OUTING_HOUR_CHIPS.some((h) => h.value === draft.time);
	const showDateInput = otherDay || !!draft.date && !dayIsChip;
	const showTimeInput = otherTime || !!draft.time && !timeIsChip;
	const profileCity = formatCityLabel(profile?.city);
	const nearbyCopy = !editing && nearby !== null ? outingNearbyCopy(nearby, profileCity) : null;
	const openSeats = Math.max(1, draft.capacity - draft.reserved);
	const submit = async (e) => {
		e.preventDefault();
		if (submitting || !user) return;
		const found = outingDraftErrors(draft);
		setErrors(found);
		const first = Object.keys(found)[0];
		if (first) {
			trackEvent("outing_submit_blocked", { metadata: { fields: Object.keys(found) } });
			document.getElementById(`outing-${first}`)?.scrollIntoView({
				behavior: "smooth",
				block: "center"
			});
			return;
		}
		if (editing && source) {
			if (draft.capacity < minCapacityForEdit(source, draft.reserved)) {
				setErrors({ capacity: OUTING_COPY.capacityFloor });
				document.getElementById("outing-capacity")?.scrollIntoView({
					behavior: "smooth",
					block: "center"
				});
				return;
			}
			setSubmitting(true);
			const result = await updateOuting(source.id, outingUpdateFromDraft(draft));
			setSubmitting(false);
			if (!result.ok) {
				if (result.error?.includes("OUTING_CAPACITY_BELOW_ATTENDEES")) setErrors({ capacity: OUTING_COPY.capacityFloor });
				else toast.error("L'enregistrement a échoué. Vérifiez votre connexion et réessayez.");
				return;
			}
			published.current = true;
			trackEvent("outing_updated", { metadata: { outing: source.id } });
			navigate(`${outingPath(source.slug)}?modifiee=1`);
			return;
		}
		setSubmitting(true);
		const { slug, error, hint } = await createOuting(outingInsertFromDraft(draft, user.id));
		setSubmitting(false);
		if (!slug) {
			if (hint === "child_care_in_outing") setErrors({ title: "La garde d'enfants a sa place ailleurs que sur Guardiens. Décrivez un moment partagé entre adultes." });
			else if (error?.includes("OUTING_DATE_PAST")) setErrors({ date: "Choisissez un jour à venir." });
			else toast.error("L'enregistrement a échoué. Vérifiez votre connexion et réessayez.");
			trackEvent("outing_publish_failed", { metadata: {
				hint: hint ?? null,
				error: (error ?? "").slice(0, 200)
			} });
			return;
		}
		published.current = true;
		trackEvent("outing_published", { metadata: {
			category: draft.category,
			place_kind: draft.placeKind,
			capacity: draft.capacity,
			free: draft.free,
			reproposed: !!source
		} });
		navigate(`${outingPath(slug)}?publiee=1`);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: submit,
		noValidate: true,
		className: "mx-auto flex w-full max-w-2xl flex-col gap-6 px-5 pb-28 pt-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
				title: "Proposer une sortie",
				description: "Proposez une sortie à places comptées près de chez vous.",
				path: "/sorties/proposer",
				noindex: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: source ? outingPath(source.slug) : "/sorties",
				className: "inline-flex min-h-11 items-center self-start text-[15px] font-medium no-underline",
				children: source ? "← Ma sortie" : "← Sorties"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-heading text-[28px] font-bold leading-tight",
					children: editing ? OUTING_COPY.editTitle : OUTING_COPY.propose
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[15px] leading-relaxed text-muted-foreground",
					children: editing ? OUTING_COPY.editIntro : source ? OUTING_COPY.reproposeIntro : OUTING_COPY.formIntro
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				id: "outing-category",
				className: "flex flex-col gap-2.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
						className: "mb-2 text-base font-semibold",
						children: "L'activité"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: OUTING_CATEGORIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-pressed": draft.category === c.value,
							onClick: () => setDraft((d) => ({
								...d,
								category: c.value,
								activity: d.activity && activitiesForCategory(c.value).includes(d.activity) ? d.activity : "",
								activityNote: d.activity === "autre" ? d.activityNote : ""
							})),
							className: chip(draft.category === c.value),
							children: c.label
						}, c.value))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldError, {
						id: "outing-category-error",
						message: errors.category
					})
				]
			}),
			draft.category && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				id: "outing-activity",
				className: "flex flex-col gap-2.5",
				"data-testid": "outing-activity",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
						className: "mb-1 text-base font-semibold",
						children: "Précisez, si vous voulez"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Les membres qui aiment la même activité retrouvent votre sortie plus vite."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: activitiesForCategory(draft.category).map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-pressed": draft.activity === a,
							onClick: () => set("activity", draft.activity === a ? "" : a),
							className: chip(draft.activity === a),
							children: OUTING_ACTIVITY_LABELS[a]
						}, a))
					}),
					draft.activity === "autre" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "outing-activity-note",
							className: "text-sm font-semibold",
							children: "L'activité, en quelques mots"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "outing-activity-note",
							value: draft.activityNote,
							maxLength: 40,
							placeholder: "Cueillette de champignons",
							onChange: (e) => set("activityNote", e.target.value),
							"aria-invalid": !!errors.activity,
							"aria-describedby": errors.activity ? "outing-activity-error" : void 0,
							className: "h-12 text-base"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldError, {
						id: "outing-activity-error",
						message: errors.activity
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "outing-title",
						className: "text-base font-semibold",
						children: "Le titre"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "outing-title",
						value: draft.title,
						maxLength: 80,
						placeholder: "Belote à quatre",
						onChange: (e) => set("title", e.target.value),
						"aria-invalid": !!errors.title,
						"aria-describedby": errors.title ? "outing-title-error" : void 0,
						className: "h-12 text-base"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldError, {
						id: "outing-title-error",
						message: errors.title
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "outing-description",
						className: "text-base font-semibold",
						children: "Quelques mots"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						id: "outing-description",
						value: draft.description,
						maxLength: OUTING_DESCRIPTION_MAX,
						rows: 4,
						placeholder: "Nous sommes trois, il nous manque un joueur. Débutants bienvenus, je fournis les cartes.",
						onChange: (e) => set("description", e.target.value),
						className: "text-base"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldError, {
						id: "outing-description-error",
						message: errors.description
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				id: "outing-date",
				className: "flex flex-col gap-2.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
						className: "mb-2 text-base font-semibold",
						children: "Le jour"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [weekend.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-pressed": !showDateInput && draft.date === w.value,
							onClick: () => {
								setOtherDay(false);
								set("date", w.value);
							},
							className: chip(!showDateInput && draft.date === w.value),
							children: w.label
						}, w.value)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-pressed": showDateInput,
							onClick: () => {
								setOtherDay(true);
								if (dayIsChip) set("date", "");
							},
							className: chip(showDateInput),
							children: "Un autre jour"
						})]
					}),
					showDateInput && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "outing-date-input",
							className: "sr-only",
							children: "Le jour"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "outing-date-input",
							type: "date",
							value: draft.date,
							onChange: (e) => set("date", e.target.value),
							"aria-invalid": !!errors.date,
							className: "h-12 text-base"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldError, {
						id: "outing-date-error",
						message: errors.date
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				id: "outing-time",
				className: "flex flex-col gap-2.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
						className: "mb-2 text-base font-semibold",
						children: "L'heure"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [OUTING_HOUR_CHIPS.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-pressed": !showTimeInput && draft.time === h.value,
							onClick: () => {
								setOtherTime(false);
								set("time", h.value);
							},
							className: chip(!showTimeInput && draft.time === h.value),
							children: h.label
						}, h.value)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-pressed": showTimeInput,
							onClick: () => {
								setOtherTime(true);
								if (timeIsChip) set("time", "");
							},
							className: chip(showTimeInput),
							children: "Une autre heure"
						})]
					}),
					showTimeInput && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "outing-time-input",
							className: "sr-only",
							children: "L'heure"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "outing-time-input",
							type: "time",
							value: draft.time,
							onChange: (e) => set("time", e.target.value),
							"aria-invalid": !!errors.time,
							className: "h-12 text-base"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldError, {
						id: "outing-time-error",
						message: errors.time
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				id: "outing-placeKind",
				className: "flex flex-col gap-2.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
						className: "mb-2 text-base font-semibold",
						children: "Où"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-3 gap-2",
						children: OUTING_PLACE_KINDS.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-pressed": draft.placeKind === p.value,
							onClick: () => set("placeKind", p.value),
							className: `min-h-12 rounded-xl border px-2 text-sm ${draft.placeKind === p.value ? "border-primary bg-primary/10 font-semibold text-primary" : "border-input bg-card font-medium"}`,
							children: p.label
						}, p.value))
					}),
					draft.placeKind && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm leading-relaxed text-muted-foreground",
						children: OUTING_PLACE_KINDS.find((p) => p.value === draft.placeKind)?.help
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldError, {
						id: "outing-placeKind-error",
						message: errors.placeKind
					}),
					draft.placeKind && draft.placeKind !== "online" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "outing-placeLabel",
										className: "text-sm font-semibold",
										children: draft.placeKind === "home" ? "Votre quartier" : "Le lieu du rendez-vous"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "outing-placeLabel",
										value: draft.placeLabel,
										maxLength: 120,
										placeholder: draft.placeKind === "home" ? "Lyon 5e, Saint-Just" : "Parc de la Tête d'Or, entrée des Enfants du Rhône",
										onChange: (e) => set("placeLabel", e.target.value),
										className: "h-12 text-base"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldError, {
										id: "outing-placeLabel-error",
										message: errors.placeLabel
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-[1fr_120px] gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-col gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "outing-city",
											className: "text-sm font-semibold",
											children: "Commune"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											id: "outing-city",
											value: draft.city,
											onChange: (e) => set("city", e.target.value),
											className: "h-12 text-base",
											autoComplete: "address-level2"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-col gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "outing-postal",
											className: "text-sm font-semibold",
											children: "Code postal"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											id: "outing-postal",
											value: draft.postalCode,
											inputMode: "numeric",
											maxLength: 10,
											onChange: (e) => set("postalCode", e.target.value),
											className: "h-12 text-base",
											autoComplete: "postal-code"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "col-span-2",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldError, {
											id: "outing-city-error",
											message: errors.city
										})
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex gap-2",
								role: "group",
								"aria-label": "Cadre",
								children: [["indoor", "En intérieur"], ["outdoor", "En extérieur"]].map(([value, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-pressed": draft.setting === value,
									onClick: () => set("setting", draft.setting === value ? "" : value),
									className: chip(draft.setting === value),
									children: label
								}, value))
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				id: "outing-capacity",
				className: "flex flex-col gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
						className: "mb-2 text-base font-semibold",
						children: "Les places"
					}),
					[[
						"capacity",
						"Nombre de personnes en tout",
						draft.capacity,
						2,
						20
					], [
						"reserved",
						"Déjà de la partie, vous compris",
						draft.reserved,
						1,
						Math.max(1, draft.capacity - 1)
					]].map(([key, label, value, min, max]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							id: `outing-${key}-label`,
							className: "text-[15px]",
							children: label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							role: "group",
							"aria-labelledby": `outing-${key}-label`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-label": "Une de moins",
									disabled: value <= min,
									onClick: () => {
										const next = Math.max(min, value - 1);
										setDraft((d) => key === "capacity" ? {
											...d,
											capacity: next,
											reserved: Math.min(d.reserved, next - 1)
										} : {
											...d,
											reserved: next
										});
									},
									className: "h-11 w-11 rounded-full border border-input bg-card text-xl disabled:opacity-40",
									children: "−"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("output", {
									className: "w-8 text-center text-lg font-semibold",
									"aria-live": "polite",
									children: value
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-label": "Une de plus",
									disabled: value >= max,
									onClick: () => setDraft((d) => ({
										...d,
										[key]: Math.min(max, value + 1)
									})),
									className: "h-11 w-11 rounded-full border border-input bg-card text-xl disabled:opacity-40",
									children: "+"
								})
							]
						})]
					}, key)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm font-semibold text-primary",
						"data-testid": "outing-open-seats",
						children: [
							openSeats,
							" ",
							openSeats > 1 ? "places à prendre" : "place à prendre",
							" sur ",
							draft.capacity
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldError, {
						id: "outing-capacity-error",
						message: errors.capacity
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				id: "outing-fee",
				className: "flex flex-col gap-2.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
						className: "mb-2 text-base font-semibold",
						children: "Participation"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-pressed": draft.free,
							onClick: () => set("free", true),
							className: chip(draft.free),
							children: "Gratuit"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-pressed": !draft.free,
							onClick: () => set("free", false),
							className: chip(!draft.free),
							children: "Un montant par personne"
						})]
					}),
					!draft.free && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "outing-fee-input",
								className: "sr-only",
								children: "Montant par personne, en euros"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "outing-fee-input",
								value: draft.fee,
								inputMode: "decimal",
								placeholder: "3",
								onChange: (e) => set("fee", e.target.value),
								className: "h-12 w-28 text-base"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-base",
								children: "€ par personne"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm leading-relaxed text-muted-foreground",
						children: OUTING_COPY.feeHelp
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldError, {
						id: "outing-fee-error",
						message: errors.fee
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-3 rounded-2xl bg-accent/30 p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm leading-relaxed",
					children: OUTING_COPY.rules
				}), !editing && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex min-h-11 items-start gap-3 text-sm leading-relaxed",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
						checked: draft.agendaConsent,
						onCheckedChange: (v) => set("agendaConsent", v === true),
						className: "mt-0.5 h-6 w-6"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: OUTING_COPY.agenda })]
				})]
			}),
			nearbyCopy && (nearbyCopy.dense ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-label": "Qui recevra votre sortie",
				"data-testid": "outing-nearby",
				className: "flex flex-col gap-2 rounded-2xl bg-[hsl(var(--pastel-sage))] p-5 text-[hsl(var(--pastel-sage-ink))]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-heading text-[30px] font-bold leading-tight",
						children: nearbyCopy.figure
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[15px] leading-relaxed",
						children: nearbyCopy.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm leading-relaxed",
						children: nearbyCopy.body
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-label": "Qui recevra votre sortie",
				"data-testid": "outing-nearby",
				className: "flex flex-col gap-2 rounded-2xl bg-[hsl(var(--pastel-honey))] p-5 text-[hsl(var(--pastel-honey-ink))]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-heading text-2xl font-bold leading-tight",
						children: nearbyCopy.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[15px] leading-relaxed",
						children: nearbyCopy.body
					}),
					draft.placeKind !== "online" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => set("placeKind", "online"),
						className: "inline-flex min-h-11 items-center self-start text-[15px] font-semibold underline underline-offset-4",
						children: "Ou la proposer en ligne"
					})
				]
			})),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "fixed inset-x-0 bottom-[var(--cookie-banner-h,0px)] z-30 border-t border-border bg-card px-5 py-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					size: "lg",
					disabled: submitting,
					className: "mx-auto flex h-[52px] w-full max-w-2xl rounded-2xl text-base",
					children: submitting ? "Enregistrement…" : editing ? "Enregistrer" : "Publier ma sortie"
				}), nearbyCopy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mx-auto mt-1.5 max-w-2xl text-center text-[13px] text-muted-foreground",
					"data-testid": "outing-nearby-footer",
					children: nearbyCopy.footer
				})]
			})
		]
	});
};
//#endregion
export { SortieCreate as default };
