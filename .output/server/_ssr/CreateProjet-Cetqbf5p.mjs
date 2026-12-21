import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, o as useNavigate$1 } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { h as useMyProfile, m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as ChevronLeft } from "../_libs/lucide-react33.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { t as Checkbox } from "./checkbox-DLkrQXTn.mjs";
import { t as PostalCodeCityFields } from "./PostalCodeCityFields-BJsEPaHh.mjs";
import { t as useIsMobile } from "./use-mobile-BHjt32rF.mjs";
import { n as logger } from "./logger-Yp1Jdho3.mjs";
import { n as useToast } from "./use-toast-KrvZ-dr_.mjs";
import { r as useHideBottomNav } from "./ChromeVisibility-CwQs55Sr.mjs";
import { t as sanitizeUserTitle } from "./sanitizeTitle-CiYUc7Aw.mjs";
import { t as readFormPrefill } from "./formPrefill-BhGaO-Ai.mjs";
import { o as sitLikeSignals, t as hasMoneyMention } from "./missionContentGuards-BNy0rHHo.mjs";
import { t as geocodeCity } from "./geocode--nw7k58q.mjs";
import { a as PROJET_OFFRE_LABELS, i as PROJET_NATURE_VALUES, n as PROJET_DURATION_LABELS, o as PROJET_SAVOIR_FAIRE, r as PROJET_NATURE_LABELS, t as HEBERGEMENT_LABELS } from "./projets-DqC7OmqL.mjs";
import { t as MissionPhotoUpload } from "./MissionPhotoUpload-TtwFGMmd.mjs";
import { n as detectContactDetails, t as contactDetailsMessage } from "./contact-details-BCrTC-ih.mjs";
import { t as stripEmojis } from "./stripEmojis-DYevLwBL.mjs";
import { i as useNearbyMembersCount, r as projetNearbyCopy } from "./nearbyMembers-DxDHqiUz.mjs";
import { c as PROJET_ENGAGEMENT_KEYS, h as projetFirstMissing, l as PROJET_ENGAGEMENT_LINES, m as placeFromProfile, o as CHANTIERS_LABEL } from "./depEntraide-_P37Jl5k.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/CreateProjet-Cetqbf5p.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Longueurs minimales. Lot SORT-CH1 (14/12/2026) : description de 150 à 60
* caractères et photo facultative (5 formulaires ouverts sur 5 abandonnés à
* l'étape 1, base du 14/12) ; la fiche reste hors de Google sous 200 caractères
* (isIndexableProjetMission) et la liste montre une aquarelle sans photo.
*/
var MIN_TITLE_LEN = 10;
var MIN_DESC_LEN = 60;
var MAX_PHOTOS = 6;
/** Durées retenues pour un projet, toutes acceptées côté base. */
var PROJET_DURATIONS = [
	"day",
	"weekend",
	"few_days",
	"several",
	"week",
	"two_weeks",
	"month_plus"
];
var HEBERGEMENTS = [
	"chambre",
	"dortoir",
	"camping",
	"aucun"
];
var MONTH_NAMES = [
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
var STEP_LABELS = [
	"Le chantier",
	"Le cadre",
	"Sur place"
];
/**
* Les douze mois à venir, en clair, pour cocher une période d'accueil sans
* bloquer sur une date ferme.
*/
function nextTwelveMonths() {
	const now = /* @__PURE__ */ new Date();
	const out = [];
	for (let i = 0; i < 12; i++) {
		const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
		const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
		out.push({
			value,
			label: `${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`
		});
	}
	return out;
}
var isoDay = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/**
* Dates déduites des mois cochés. `validate_small_mission` refuse une date de
* début passée : on retient donc le plus tardif entre le premier jour du mois
* le plus tôt et aujourd'hui.
*/
function projetDatesFromMonths(months, today = /* @__PURE__ */ new Date()) {
	if (months.length === 0) return {
		dateNeeded: null,
		endDate: null
	};
	const sorted = [...months].sort();
	const [y1, m1] = sorted[0].split("-").map(Number);
	const [y2, m2] = sorted[sorted.length - 1].split("-").map(Number);
	const first = new Date(y1, m1 - 1, 1);
	const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
	const start = first.getTime() < todayStart.getTime() ? todayStart : first;
	const end = new Date(y2, m2, 0);
	return {
		dateNeeded: isoDay(start),
		endDate: isoDay(end)
	};
}
var CreateProjet = () => {
	const { user } = useAuth();
	useHideBottomNav(useIsMobile());
	const navigate = useNavigate$1();
	const { toast } = useToast();
	const { data: myProfile } = useMyProfile(user?.id);
	const nearby = useNearbyMembersCount(myProfile?.latitude, myProfile?.longitude);
	const nearbyCopy = nearby !== null ? projetNearbyCopy(nearby) : null;
	const [step, setStep] = (0, import_react.useState)(1);
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const [searchParams] = useSearchParams();
	const prefill = (0, import_react.useMemo)(() => readFormPrefill(searchParams, {
		titleMax: 120,
		descriptionMax: 2e3,
		categories: PROJET_NATURE_VALUES
	}), []);
	const [title, setTitle] = (0, import_react.useState)(() => prefill.title);
	const [description, setDescription] = (0, import_react.useState)(() => prefill.description);
	const [photos, setPhotos] = (0, import_react.useState)([]);
	const [nature, setNature] = (0, import_react.useState)(() => prefill.category ?? "");
	const [city, setCity] = (0, import_react.useState)("");
	const [postalCode, setPostalCode] = (0, import_react.useState)("");
	const [months, setMonths] = (0, import_react.useState)([]);
	const [fixedDate, setFixedDate] = (0, import_react.useState)("");
	const [duration, setDuration] = (0, import_react.useState)("");
	const [places, setPlaces] = (0, import_react.useState)("6");
	const [attendus, setAttendus] = (0, import_react.useState)([]);
	const [transmis, setTransmis] = (0, import_react.useState)([]);
	const [hebergement, setHebergement] = (0, import_react.useState)("");
	const [repas, setRepas] = (0, import_react.useState)(false);
	const [offre, setOffre] = (0, import_react.useState)([]);
	const [apprentissage, setApprentissage] = (0, import_react.useState)("");
	const [declarations, setDeclarations] = (0, import_react.useState)({});
	const monthOptions = (0, import_react.useMemo)(() => nextTwelveMonths(), []);
	const allDeclared = PROJET_ENGAGEMENT_KEYS.every((key) => Boolean(declarations[key]));
	const setEngaged = (checked) => {
		touchField("declarations");
		const at = (/* @__PURE__ */ new Date()).toISOString();
		setDeclarations(checked ? Object.fromEntries(PROJET_ENGAGEMENT_KEYS.map((key) => [key, at])) : {});
	};
	(0, import_react.useEffect)(() => {
		const place = placeFromProfile(myProfile);
		if (!place) return;
		setCity((c) => c || place.city);
		setPostalCode((p) => p || place.postalCode);
	}, [myProfile]);
	const [missingLine, setMissingLine] = (0, import_react.useState)(null);
	const draftState = {
		title,
		description,
		nature,
		city,
		postalCode,
		months,
		duration,
		places,
		transmis,
		hebergement,
		engaged: allDeclared
	};
	const goToMissing = (forStep) => {
		const miss = projetFirstMissing(forStep, draftState, {
			title: MIN_TITLE_LEN,
			description: MIN_DESC_LEN
		});
		if (!miss) {
			setMissingLine(null);
			return false;
		}
		setMissingLine(`Il manque : ${miss.label}`);
		try {
			trackEvent("projet_submit_blocked", { metadata: {
				step: forStep,
				target: miss.id
			} });
		} catch {}
		window.setTimeout(() => {
			const el = document.getElementById(miss.id);
			el?.scrollIntoView({
				behavior: "smooth",
				block: "center"
			});
			if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) el.focus();
		}, 50);
		return true;
	};
	const step1Ready = title.trim().length >= MIN_TITLE_LEN && description.trim().length >= MIN_DESC_LEN && Boolean(nature);
	const step2Ready = city.trim().length > 0 && postalCode.trim().length > 0 && months.length > 0 && Boolean(duration) && Number(places) >= 1;
	const step3Ready = Boolean(hebergement) && transmis.length >= 1 && allDeclared;
	const submittedRef = (0, import_react.useRef)(false);
	const abandonSentRef = (0, import_react.useRef)(false);
	const stepRef = (0, import_react.useRef)(step);
	stepRef.current = step;
	const titleLenRef = (0, import_react.useRef)(title.trim().length);
	titleLenRef.current = title.trim().length;
	const lastFieldRef = (0, import_react.useRef)(null);
	const touchField = (field) => {
		lastFieldRef.current = field;
	};
	const userIdRef = (0, import_react.useRef)(user?.id ?? null);
	userIdRef.current = user?.id ?? null;
	(0, import_react.useEffect)(() => {
		try {
			trackEvent("projet_composer_opened");
		} catch {}
		const emitAbandon = (viaBeacon) => {
			if (submittedRef.current || abandonSentRef.current) return;
			abandonSentRef.current = true;
			const titleLen = titleLenRef.current;
			try {
				trackEvent("projet_composer_abandoned", {
					transport: viaBeacon ? "beacon" : void 0,
					metadata: {
						last_step: stepRef.current,
						last_field: lastFieldRef.current,
						has_title: titleLen > 0,
						title_len: titleLen,
						prefilled: Boolean(prefill.title),
						...viaBeacon ? { user_id_hint: userIdRef.current } : {}
					}
				});
			} catch {}
		};
		const onPageHide = () => emitAbandon(true);
		window.addEventListener("pagehide", onPageHide);
		return () => {
			window.removeEventListener("pagehide", onPageHide);
			emitAbandon(false);
		};
	}, []);
	const handleTitleBlur = () => {
		const len = title.trim().length;
		if (len > 0 && len < MIN_TITLE_LEN) try {
			trackEvent("projet_composer_field_abandoned", { metadata: {
				field: "title",
				length: len
			} });
		} catch {}
	};
	const handleDescBlur = () => {
		const len = description.trim().length;
		if (len > 0 && len < MIN_DESC_LEN) try {
			trackEvent("projet_composer_field_abandoned", { metadata: {
				field: "description",
				length: len
			} });
		} catch {}
	};
	const goStep2 = () => {
		if (goToMissing(1)) return;
		setMissingLine(null);
		setStep(2);
		try {
			trackEvent("projet_composer_step1_completed");
		} catch {}
	};
	const goStep3 = () => {
		if (goToMissing(2)) return;
		setMissingLine(null);
		setStep(3);
		try {
			trackEvent("projet_composer_step2_completed");
		} catch {}
	};
	const toggleMonth = (value) => {
		touchField("months");
		setMonths((prev) => prev.includes(value) ? prev.filter((m) => m !== value) : [...prev, value]);
	};
	/** Cocher un savoir-faire attendu décoche « Rien », décocher revient à « Rien ». */
	const toggleAttendu = (key) => {
		touchField("savoir_faire_attendus");
		setAttendus((prev) => prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]);
	};
	const toggleTransmis = (key) => {
		touchField("savoir_faire_transmis");
		setTransmis((prev) => prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]);
	};
	const toggleOffre = (key) => {
		touchField("offre");
		setOffre((prev) => prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]);
	};
	const handleSubmit = async () => {
		if (!user || submitting) return;
		if (!step1Ready || !step2Ready || !step3Ready) {
			const miss = projetFirstMissing(3, draftState, {
				title: MIN_TITLE_LEN,
				description: MIN_DESC_LEN
			});
			const missStep = miss ? [
				"projet-title",
				"projet-description",
				"projet-field-nature"
			].includes(miss.id) ? 1 : [
				"projet-field-place",
				"projet-field-months",
				"projet-field-duration",
				"projet-places"
			].includes(miss.id) ? 2 : 3 : 3;
			if (missStep !== step) setStep(missStep);
			goToMissing(3);
			return;
		}
		if (hasMoneyMention(title, description, apprentissage)) {
			toast({
				title: "Ici, les échanges se font en temps",
				description: "Votre texte mentionne de l'argent. Un projet participatif se mène en donnant de son temps et en transmettant un savoir-faire.",
				variant: "destructive"
			});
			setStep(1);
			return;
		}
		const contactKinds = detectContactDetails(`${title}\n${description}\n${apprentissage}`);
		if (contactKinds.length > 0) {
			supabase.rpc("report_contact_details_attempt", {
				_context: "projet_create",
				_kinds: contactKinds,
				_excerpt: `${title}\n${description}\n${apprentissage}`.slice(0, 500)
			}).then(void 0, () => {});
			toast({
				title: "Coordonnées détectées",
				description: contactDetailsMessage(contactKinds),
				variant: "destructive"
			});
			setStep(1);
			return;
		}
		sitLikeSignals(title, description, { disabled: true });
		setSubmitting(true);
		let coords = null;
		try {
			coords = await geocodeCity(city.trim());
		} catch {
			coords = null;
		}
		const derived = projetDatesFromMonths(months);
		const dateNeeded = fixedDate || derived.dateNeeded;
		const { data: inserted, error } = await supabase.from("small_missions").insert({
			user_id: user.id,
			title: stripEmojis(sanitizeUserTitle(title) || title.trim()),
			description: stripEmojis(description),
			category: "projet",
			mission_type: "besoin",
			nature_projet: nature,
			city: city.trim(),
			postal_code: postalCode.trim(),
			date_needed: dateNeeded,
			end_date: derived.endDate,
			mois_accueil: [...months].sort(),
			duration_estimate: duration,
			max_participants: Number(places),
			accepting_applications: true,
			hebergement,
			repas,
			offre,
			savoir_faire_attendus: attendus,
			savoir_faire_transmis: transmis,
			ce_que_vous_apprendrez: stripEmojis(apprentissage),
			declarations,
			photos,
			latitude: coords?.lat ?? null,
			longitude: coords?.lng ?? null
		}).select("id, slug").maybeSingle();
		setSubmitting(false);
		if (error) {
			const hint = error?.hint || "";
			const msg = String(error.message || "");
			if (hint === "account_not_active" || msg.includes("account_not_active")) {
				toast({
					title: "Compte non actif",
					description: "Contactez le support pour rétablir la publication.",
					variant: "destructive"
				});
				return;
			}
			logger.error("[CreateProjet.handleSubmit]", {
				message: msg,
				hint
			});
			toast({
				title: "Publication impossible",
				description: error.message,
				variant: "destructive"
			});
			return;
		}
		submittedRef.current = true;
		const row = inserted;
		try {
			trackEvent("projet_composer_submitted", { metadata: {
				mission_id: row?.id ?? null,
				category: "projet",
				mission_type: "besoin",
				nature_projet: nature,
				nb_transmis: transmis.length,
				nb_attendus: attendus.length,
				has_free_text: apprentissage.trim().length > 0
			} });
		} catch {}
		toast({
			title: "Votre chantier est en ligne",
			description: "Les personnes du secteur peuvent désormais le découvrir."
		});
		navigate(row?.id ? `/projets/${row.slug || row.id}` : "/projets");
	};
	/** Cases de savoir-faire, groupées par famille, lisibles sur un téléphone. */
	const renderSavoirFaire = (selected, onToggle, idPrefix) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "space-y-4",
		children: PROJET_SAVOIR_FAIRE.map((group) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground",
				children: group.family
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 gap-2",
				children: group.items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					htmlFor: `${idPrefix}-${item.key}`,
					className: "flex items-center gap-3 rounded-xl border border-border px-3 py-2 text-sm min-h-[44px] cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
						id: `${idPrefix}-${item.key}`,
						checked: selected.includes(item.key),
						onCheckedChange: () => onToggle(item.key)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.label })]
				}, item.key))
			})]
		}, group.family))
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
		title: "Publier un chantier",
		description: "Décrivez votre chantier, la période d'accueil et ce que vous transmettrez aux personnes qui viendront participer."
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		id: "main-content",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "md:sticky md:top-0 z-30 bg-background/95 backdrop-blur border-b border-border px-4 py-3",
			"data-testid": "projet-header",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-w-2xl mx-auto",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-heading text-2xl md:text-3xl font-bold text-foreground mb-3",
						children: "Publier un chantier"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between mb-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-xs font-medium text-muted-foreground",
							children: [
								"Étape ",
								step,
								" / 3"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted-foreground",
							children: STEP_LABELS[step - 1]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-1.5 bg-muted rounded-full overflow-hidden",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-full bg-primary rounded-full transition-all duration-300",
							style: { width: `${step / 3 * 100}%` }
						})
					})
				]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-2xl mx-auto px-4 py-6 space-y-6 pb-24",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => step === 1 ? navigate("/projets") : setStep(step - 1),
					className: "flex items-center gap-1 min-h-[44px] text-sm text-foreground/60 hover:text-foreground transition-colors -ml-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "h-4 w-4" }), step === 1 ? CHANTIERS_LABEL : "Étape précédente"]
				}),
				step === 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "projet-title",
									children: "Le nom du chantier"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "projet-title",
									value: title,
									onFocus: () => touchField("title"),
									onChange: (e) => {
										touchField("title");
										setTitle(e.target.value);
									},
									onBlur: handleTitleBlur,
									placeholder: "Monter un mur en pierre sèche dans le jardin"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground",
									children: [
										title.trim().length,
										" caractères, ",
										MIN_TITLE_LEN,
										" au minimum."
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "projet-description",
									children: "Ce qui se fera sur place"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									id: "projet-description",
									value: description,
									onFocus: () => touchField("description"),
									onChange: (e) => {
										touchField("description");
										setDescription(e.target.value);
									},
									onBlur: handleDescBlur,
									rows: 8,
									placeholder: "Racontez le chantier, son état d'avancement, les gestes qui seront faits et l'ambiance sur place."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground",
									children: [
										description.trim().length,
										" caractères, ",
										MIN_DESC_LEN,
										" au minimum."
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, { children: ["Photos du lieu ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-normal text-muted-foreground",
									children: "(si vous voulez)"
								})] }),
								user && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MissionPhotoUpload, {
									userId: user.id,
									photos,
									onChange: (next) => {
										touchField("photos");
										setPhotos(next);
									},
									maxPhotos: MAX_PHOTOS
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "Jusqu'à six photos. À défaut, une illustration peinte accompagne votre chantier."
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Le genre de chantier" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								id: "projet-field-nature",
								className: "flex flex-wrap gap-2",
								role: "group",
								"aria-label": "Le genre de chantier",
								children: Object.entries(PROJET_NATURE_LABELS).map(([value, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-pressed": nature === value,
									onClick: () => {
										touchField("nature");
										setNature(value);
										setMissingLine(null);
									},
									className: nature === value ? "inline-flex min-h-[44px] items-center rounded-full border border-primary bg-primary px-4 text-sm font-medium text-primary-foreground" : "inline-flex min-h-[44px] items-center rounded-full border border-border bg-card px-4 text-sm font-medium text-foreground",
									children: label
								}, value))
							})]
						}),
						nearbyCopy && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							"aria-label": "Qui verra votre chantier",
							"data-testid": "projet-nearby",
							className: `flex flex-col gap-2 rounded-2xl p-5 ${nearbyCopy.dense ? "bg-[hsl(var(--pastel-sage))] text-[hsl(var(--pastel-sage-ink))]" : "bg-[hsl(var(--pastel-honey))] text-[hsl(var(--pastel-honey-ink))]"}`,
							children: [
								nearbyCopy.figure && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-heading text-[30px] font-bold leading-tight",
									children: nearbyCopy.figure
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: nearbyCopy.figure ? "text-[15px] leading-relaxed" : "font-heading text-2xl font-bold leading-tight",
									children: nearbyCopy.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm leading-relaxed",
									children: nearbyCopy.body
								})
							]
						}),
						missingLine && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "m-0 text-center text-sm font-semibold text-[hsl(var(--pastel-honey-ink))]",
							"data-testid": "projet-missing",
							role: "status",
							children: missingLine
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							className: "w-full rounded-full",
							onClick: goStep2,
							children: "Continuer"
						})
					]
				}),
				step === 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							id: "projet-field-place",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PostalCodeCityFields, {
								city,
								postalCode,
								onChange: (partial) => {
									touchField("city");
									if (partial.city !== void 0) setCity(partial.city);
									if (partial.postal_code !== void 0) setPostalCode(partial.postal_code);
								},
								required: true,
								showRequiredMark: false
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							id: "projet-field-months",
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Mois d'accueil" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-2 gap-2",
								children: monthOptions.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm min-h-[44px]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
										checked: months.includes(m.value),
										onCheckedChange: () => toggleMonth(m.value)
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "capitalize",
										children: m.label
									})]
								}, m.value))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "projet-date",
								children: "Date ferme, si vous en avez une"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "projet-date",
								type: "date",
								value: fixedDate,
								onFocus: () => touchField("fixed_date"),
								onChange: (e) => {
									touchField("fixed_date");
									setFixedDate(e.target.value);
								}
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							id: "projet-field-duration",
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Durée du chantier" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
								value: duration,
								onValueChange: (v) => {
									touchField("duration");
									setDuration(v);
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Choisissez une durée" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: PROJET_DURATIONS.map((value) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value,
									children: PROJET_DURATION_LABELS[value]
								}, value)) })]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "projet-places",
								children: "Nombre de personnes accueillies"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "projet-places",
								type: "number",
								min: 1,
								max: 30,
								value: places,
								onFocus: () => touchField("places"),
								onChange: (e) => {
									touchField("places");
									setPlaces(e.target.value);
								}
							})]
						}),
						missingLine && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "m-0 text-center text-sm font-semibold text-[hsl(var(--pastel-honey-ink))]",
							"data-testid": "projet-missing",
							role: "status",
							children: missingLine
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							className: "w-full rounded-full",
							onClick: goStep3,
							children: "Continuer"
						})
					]
				}),
				step === 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-8",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Ce qu'il faut savoir faire" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									htmlFor: "projet-attendus-rien",
									className: "flex items-center gap-3 rounded-xl border border-border px-3 py-3 text-sm min-h-[44px] cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
										id: "projet-attendus-rien",
										checked: attendus.length === 0,
										onCheckedChange: () => {
											touchField("savoir_faire_attendus");
											setAttendus([]);
										}
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Rien, tout s'apprend sur place" })]
								}),
								renderSavoirFaire(attendus, toggleAttendu, "projet-attendus")
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							id: "projet-field-transmis",
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Ce que vous transmettez" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "Choisissez au moins un savoir-faire."
								}),
								renderSavoirFaire(transmis, toggleTransmis, "projet-transmis")
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Ce que vous offrez" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									id: "projet-field-hebergement",
									className: "space-y-2",
									children: HEBERGEMENTS.map((value) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "flex items-center gap-3 rounded-xl border border-border px-3 py-2 text-sm min-h-[44px] cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "radio",
											name: "projet-hebergement",
											value,
											checked: hebergement === value,
											onChange: () => {
												touchField("hebergement");
												setHebergement(value);
											},
											className: "h-4 w-4 accent-primary"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: HEBERGEMENT_LABELS[value] })]
									}, value))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										htmlFor: "projet-repas",
										className: "flex items-center gap-3 rounded-xl border border-border px-3 py-2 text-sm min-h-[44px] cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
											id: "projet-repas",
											checked: repas,
											onCheckedChange: (v) => {
												touchField("repas");
												setRepas(v === true);
											}
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Les repas sont partagés sur place" })]
									}), Object.entries(PROJET_OFFRE_LABELS).map(([value, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										htmlFor: `projet-offre-${value}`,
										className: "flex items-center gap-3 rounded-xl border border-border px-3 py-2 text-sm min-h-[44px] cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
											id: `projet-offre-${value}`,
											checked: offre.includes(value),
											onCheckedChange: () => toggleOffre(value)
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label })]
									}, value))]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "projet-apprentissage",
								children: "En quelques mots"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								id: "projet-apprentissage",
								value: apprentissage,
								onFocus: () => touchField("free_text"),
								onChange: (e) => {
									touchField("free_text");
									setApprentissage(e.target.value);
								},
								rows: 6,
								placeholder: "Ce que vous voulez ajouter sur l'ambiance, le rythme, ce que l'on apprend en faisant."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							id: "projet-field-engagement",
							className: "rounded-[1.5rem] border border-border bg-card p-5 space-y-3",
							"data-testid": "projet-engagement",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-heading text-lg font-bold text-foreground",
									children: "Votre engagement"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "m-0 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-foreground/85",
									children: PROJET_ENGAGEMENT_LINES.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: line }, line))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex min-h-[48px] items-center gap-3 rounded-xl bg-[hsl(var(--pastel-sage))] px-3 text-sm font-semibold text-[hsl(var(--pastel-sage-ink))] cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
										checked: allDeclared,
										onCheckedChange: (v) => {
											setEngaged(v === true);
											setMissingLine(null);
										}
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Je m'engage sur ces quatre points" })]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "m-0 rounded-2xl bg-muted/60 px-4 py-3 text-sm leading-relaxed text-foreground/85",
							"data-testid": "projet-insurance-note",
							children: "Votre assurance habitation couvre-t-elle les personnes qui viennent aider ? Un appel à votre assureur suffit à le savoir avant le jour J."
						}),
						missingLine && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "m-0 text-center text-sm font-semibold text-[hsl(var(--pastel-honey-ink))]",
							"data-testid": "projet-missing",
							role: "status",
							children: missingLine
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							className: "w-full rounded-full py-6 font-bold",
							disabled: submitting,
							onClick: handleSubmit,
							children: submitting ? "Publication en cours" : "Publier mon chantier"
						})
					]
				})
			]
		})]
	})] });
};
//#endregion
export { CreateProjet as default, projetDatesFromMonths };
