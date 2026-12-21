import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { r as isLookOn } from "./lookPreview-BVTqDLEb.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { o as useTranslation } from "./react-DN1aXhBb.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { a as fetchMySitterProfile, i as fetchMyProfile, m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as ArrowRight } from "../_libs/lucide-react6.mjs";
import { t as Briefcase } from "../_libs/lucide-react18.mjs";
import { t as Camera } from "../_libs/lucide-react26.mjs";
import { t as Check } from "../_libs/lucide-react31.mjs";
import { t as ChevronDown } from "../_libs/lucide-react32.mjs";
import { t as CircleCheck } from "../_libs/lucide-react38.mjs";
import { t as CircleX } from "../_libs/lucide-react43.mjs";
import { t as Clock } from "../_libs/lucide-react46.mjs";
import { t as Image } from "../_libs/lucide-react89.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as Plus } from "../_libs/lucide-react124.mjs";
import { t as Upload } from "../_libs/lucide-react157.mjs";
import { t as X } from "../_libs/lucide-react167.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, s as DialogTrigger, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { r as getDeptCode } from "./departments-DVbRxmXx.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { t as Checkbox } from "./checkbox-DLkrQXTn.mjs";
import { t as PostalCodeCityFields } from "./PostalCodeCityFields-BJsEPaHh.mjs";
import { i as TooltipTrigger, n as TooltipContent, r as TooltipProvider, t as Tooltip } from "./tooltip-qyu3b7-h.mjs";
import { t as Switch } from "./switch-JMM3RlDN.mjs";
import { t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
import { n as AvatarFallback, r as AvatarImage, t as Avatar } from "./avatar-CNkpB1gL.mjs";
import { t as useIsMobile } from "./use-mobile-BHjt32rF.mjs";
import { t as toast$1 } from "./use-toast-KrvZ-dr_.mjs";
import { n as computeSitterCompletion } from "./profileCompletion-N2kb8Hz2.mjs";
import { a as compressImageFile, i as compressGalleryFile, l as uploadFailureMetadata } from "./compressImage-BmVg-5mv.mjs";
import { t as AffinityMissingCTA } from "./AffinityMissingCTA-DN3ZJjp5.mjs";
import { t as AlmaBubble } from "./AlmaBubble-CoBQSNt3.mjs";
import { t as FieldRole } from "./FieldRole-DZ12ug8H.mjs";
import { t as TripsQuestion } from "./TripsQuestion-BW_de2sl.mjs";
import { a as INTEREST_OPTIONS, d as SENSITIVITY_LABELS, f as SITTER_ANIMAL_TYPES_OPTIONS, h as WORK_DURING_SIT_OPTIONS, m as SPECIAL_ANIMAL_SKILLS_OPTIONS, o as LANGUAGE_OPTIONS, p as SITTER_TYPE_OPTIONS, s as LIFE_PACE_OPTIONS, u as SENSITIVITIES_OPTIONS } from "./profileMatchingOptions-CXbqum9C.mjs";
import { n as deriveCategoriesFromCompetences, r as groupByCategory, t as SKILL_CATEGORIES } from "./categories-D1okexcP.mjs";
import "../_i18n-ns_upload-Ub4lVG8p.mjs";
import { i as getRegionCode } from "./regions-BuYAf9np.mjs";
import { t as safeUUID } from "./uuid-DJIradAG.mjs";
import { t as ChipSelect } from "./ChipSelect-CxcT3Aqa.mjs";
import { t as ENVIRONMENTS } from "./environments-DF4QaIEu.mjs";
import { t as useUnsavedChanges } from "./useUnsavedChanges-BRVNdquG.mjs";
import { t as MatchingExplainer } from "./lookDashboard-DwDZERc9.mjs";
import { t as useViewerSitterForAffinity } from "./useViewerSitterForAffinity-Bd7T3a9K.mjs";
import { i as isRadiusDeclared, t as RADIUS_CHOICE_OPTIONS } from "./search-radius-DHZ6kSIs.mjs";
import { n as fetchValidatedCompetenceLabels, t as CompetenceAutocomplete } from "./CompetenceAutocomplete-B3PHUzai.mjs";
import { a as PlaceMismatchNotice, c as ProfileSidebar, d as SITTER_SCORE_GROUP, f as ScoreBreakdown, h as VolunteerAvailabilityBlock, i as OwnerProfileSummary, l as RadioChipGroup, m as TrustProfile, o as ProfileProgressStrip, p as SectionBadge, r as OtherPassionsField, s as ProfileSectionHeader, t as HintBubble, u as SCORE_GROUP_ORDER } from "./OwnerProfileSummary-D1ztTJDs.mjs";
import { t as ProfileSkeleton } from "./ProfileSkeleton-DvkEPQkK.mjs";
import { a as countryName, n as FR_REGION_LABELS, r as KNOWN_COUNTRY_CODES, s as normalizeTravelZones, t as CONTINENT_LABELS } from "./travelZones-0zOOsyxn.mjs";
import { i as NOTICE_OPTIONS, n as FREQUENCY_OPTIONS, r as MIN_STAY_DURATION_OPTIONS, t as CERTIFICATION_DOMAINS } from "./mobilityOptions-CVvEBlFw.mjs";
import { n as SitterGallery, r as useSitterProfile, t as GenerateBioButton } from "./useSitterProfile-DXDLHe4u.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SitterProfile-DCKK8x-y.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Alma Pass 1, Chantier 3 : bulle motivation sitter.
* Apparaît quand motivation < 50 caractères et propose 3 brouillons via l'edge
* function existante `generate-bio-drafts` (le prompt system persona reste côté serveur).
* Tutoiement (audience sitter).
*/
function AlmaMotivationBubble({ currentValue, onPick }) {
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [drafts, setDrafts] = (0, import_react.useState)([]);
	const [dismissed, setDismissed] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		trackEvent("alma_bio_bubble_seen", { metadata: { field: "motivation" } });
	}, []);
	if (dismissed) return null;
	const generate = async () => {
		setLoading(true);
		try {
			const { data, error } = await supabase.functions.invoke("generate-bio-drafts", { body: { answers: {
				experience: currentValue || "à compléter",
				animals: "à compléter",
				motivation: currentValue || "envie de garder des animaux et des maisons",
				availability: "",
				style: ""
			} } });
			if (error) throw error;
			if (data?.error) throw new Error(data.error);
			const list = data?.drafts || [];
			setDrafts(list);
			await trackEvent("alma_bio_drafts_generated", { metadata: { count: list.length } });
		} catch (e) {
			const status = e?.context?.status ?? e?.status;
			const description = status === 402 ? "Les crédits IA sont épuisés pour le moment, réessayez plus tard." : status === 429 ? "Trop de demandes en même temps, réessayez dans un instant." : e?.message || "Réessayez plus tard.";
			toast$1({
				title: "Alma indisponible",
				description,
				variant: "destructive"
			});
		} finally {
			setLoading(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mt-3",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaBubble, {
			audience: "sitter",
			variant: "inline",
			loading,
			onDismiss: () => setDismissed(true),
			actions: drafts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				size: "sm",
				onClick: generate,
				disabled: loading,
				children: "Générer un brouillon avec Alma"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				size: "sm",
				variant: "ghost",
				onClick: () => setDismissed(true),
				children: "Non merci"
			})] }) : null,
			children: drafts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Votre motivation fait moins de 50 caractères. Je vous propose 3 versions à partir de vos réponses. Vous choisissez, vous ajustez." }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Voici 3 propositions. Cliquez sur celle qui vous ressemble le plus." }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-2",
					children: drafts.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							onPick(d.text);
							trackEvent("alma_bio_draft_selected", { metadata: {
								draft_index: i,
								tone: d.tone
							} });
							setDismissed(true);
							toast$1({
								title: "Brouillon inséré",
								description: "Vous pouvez le modifier librement."
							});
						},
						className: "w-full text-left rounded-lg border border-border p-2.5 hover:border-primary transition",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] uppercase tracking-wider text-primary font-semibold",
							children: d.tone
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs mt-1 whitespace-pre-wrap text-foreground/80",
							children: d.text
						})]
					}, i))
				})]
			})
		})
	});
}
var StepIdentity = ({ data, onChange, onUploadAvatar }) => {
	const fileRef = (0, import_react.useRef)(null);
	const [uploading, setUploading] = (0, import_react.useState)(false);
	const handleAvatarChange = async (e) => {
		const input = e.currentTarget;
		const file = input.files?.[0];
		if (!file) return;
		setUploading(true);
		try {
			await onUploadAvatar(file);
		} finally {
			input.value = "";
			setUploading(false);
		}
	};
	const motivationLen = (data.motivation || "").length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col items-center gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							trackEvent("avatar_picker_opened", { metadata: { surface: "profile_identity" } });
							fileRef.current?.click();
						},
						className: "w-28 h-28 rounded-full bg-muted border-2 border-dashed border-border flex items-center justify-center overflow-hidden hover:border-primary transition-colors",
						children: data.avatar_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: avatarImageUrl(data.avatar_url, 112),
							alt: "Avatar",
							className: "w-full h-full object-cover"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-8 h-8 text-muted-foreground" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						ref: fileRef,
						type: "file",
						accept: "image/*",
						className: "hidden",
						onChange: handleAvatarChange
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-sm text-muted-foreground",
						children: uploading ? "Envoi en cours..." : data.avatar_url ? "Modifier votre photo de profil" : "Ajouter une photo de profil"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HintBubble, { children: "Les propriétaires regardent votre photo avant tout le reste : à profil équivalent, elle vous fait passer devant dans leur classement." })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "first_name",
							children: "Prénom"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "first_name",
							value: data.first_name,
							onChange: (e) => onChange({ first_name: e.target.value }),
							className: "rounded-lg h-12",
							maxLength: 100
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Seul votre prénom est affiché publiquement. Inutile d'y ajouter votre nom de famille, le champ suivant est prévu pour cela."
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "last_name",
						children: "Nom"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "last_name",
						value: data.last_name,
						onChange: (e) => onChange({ last_name: e.target.value }),
						className: "rounded-lg h-12",
						maxLength: 100
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlaceMismatchNotice, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PostalCodeCityFields, {
				city: data.city,
				postalCode: data.postal_code,
				country: data.country,
				onChange
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "bio",
							children: "Bio"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GenerateBioButton, { onPick: (text) => onChange({ bio: text }) })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						id: "bio",
						value: data.bio,
						onChange: (e) => onChange({ bio: e.target.value }),
						placeholder: "Parlez de vous, de votre parcours, de ce qui vous passionne...",
						className: "rounded-lg min-h-[120px]",
						maxLength: 2e3
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Les numéros de téléphone et les adresses email saisis ici sont masqués automatiquement sur votre profil public. Pour les transmettre à un gardien, utilisez la messagerie."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "motivation",
						className: "text-sm font-medium text-foreground",
						children: "Votre motivation"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground mb-2",
						children: "C'est la première chose que les propriétaires lisent. Soyez concret : parlez de votre rapport aux animaux, d'une garde mémorable, de ce que vous aimez dans le house-sitting."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						id: "motivation",
						value: data.motivation,
						onChange: (e) => onChange({ motivation: e.target.value }),
						placeholder: "Ex : J'ai grandi avec des chiens et des chats. Depuis 3 ans je garde des maisons près de chez moi, ma meilleure garde était chez une famille avec deux golden retrievers. Je donne des nouvelles chaque soir avec photos.",
						className: "rounded-lg min-h-[150px]",
						maxLength: 2e3
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: cn("text-xs text-right", motivationLen < 50 && "text-destructive", motivationLen >= 50 && motivationLen <= 200 && "text-amber-600", motivationLen > 200 && "text-primary"),
						children: motivationLen < 50 ? `${motivationLen}/50 minimum` : motivationLen <= 200 ? `${motivationLen} car., Bien, mais un peu plus serait idéal` : `${motivationLen} caractères`
					}),
					motivationLen > 0 && motivationLen < 50 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-destructive",
						children: "Ce champ doit contenir au moins 50 caractères pour rassurer les proprios."
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaMotivationBubble, {
						currentValue: data.motivation || "",
						onPick: (text) => onChange({ motivation: text })
					})] })
				]
			})
		]
	});
};
var YES_NO_OPTIONS = [{
	value: "yes",
	label: "Oui"
}, {
	value: "no",
	label: "Non"
}];
/**
* Question oui/non à réponse EXPLICITE.
*
* Un interrupteur (Switch) écrit un « non » implicite dès que la page est
* sauvegardée sans que la question ait été lue : le profil enregistre alors
* une réponse que la personne n'a jamais donnée. Ici, rien n'est présélectionné
* (null), et seul un clic écrit un vrai Oui ou un vrai Non. Cliquer l'option
* déjà choisie retire la réponse (retour à null).
*/
var YesNoChips = ({ value, onChange, ariaLabelledBy, ariaLabel, disabled }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioChipGroup, {
	options: [...YES_NO_OPTIONS],
	value: value === true ? "yes" : value === false ? "no" : "",
	onChange: (v) => onChange(v === "yes" ? true : v === "no" ? false : null),
	ariaLabelledBy,
	ariaLabel,
	disabled
});
var SITTER_TYPES = SITTER_TYPE_OPTIONS;
var AVAILABILITY_OPTIONS = [
	"100% en congés",
	"En télétravail",
	"Flexible"
];
var LIFESTYLE_OPTIONS = [
	"Sportif / grandes balades",
	"Joueur",
	"Tranquille / casanier",
	"Lève-tôt",
	"Couche-tard"
];
var StepSitterProfile = ({ data, onChange }) => {
	const showAccompanied = data.sitter_type === "Couple" || data.sitter_type === "Famille";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-5 rounded-[20px] border border-border bg-card p-4 shadow-sm",
				"aria-labelledby": "lbl-during-sit",
				"data-block": "pendant-la-garde",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionBadge, {
							icon: "home",
							tone: "sky"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							id: "lbl-during-sit",
							className: "font-heading text-xl font-semibold",
							children: "Pendant la garde"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						"data-field": "presence",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "work-during-sit-trigger",
								className: "text-base",
								children: "Votre présence pendant la garde"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
								value: data.work_during_sit,
								onValueChange: (v) => onChange({ work_during_sit: v }),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
									id: "work-during-sit-trigger",
									className: "rounded-lg h-12",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Choisir" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: WORK_DURING_SIT_OPTIONS.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: o.value,
									children: o.label
								}, o.value)) })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldRole, { roles: ["match_double", "public"] })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TripsQuestion, {
						value: {
							has_license: data.has_license,
							has_vehicle: data.has_vehicle
						},
						onChange: (cols) => onChange(cols),
						roleLine: "Compte double sur les annonces où une voiture est nécessaire.",
						roles: ["public"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "sitter-type-trigger",
					children: "Type de gardien"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
					value: data.sitter_type,
					onValueChange: (v) => onChange({ sitter_type: v }),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
						id: "sitter-type-trigger",
						className: "rounded-lg h-12",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Choisir" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: SITTER_TYPES.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
						value: t,
						children: t
					}, t)) })]
				})]
			}),
			showAccompanied && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "accompanied_by",
					children: "Accompagné de"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					id: "accompanied_by",
					value: data.accompanied_by,
					onChange: (e) => onChange({ accompanied_by: e.target.value }),
					placeholder: "Conjoint, enfants, précisez les âges si applicable",
					className: "rounded-lg h-12",
					maxLength: 200
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					id: "lbl-smoker",
					children: "Fumeur"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(YesNoChips, {
					ariaLabelledBy: "lbl-smoker",
					value: data.smoker,
					onChange: (v) => onChange({ smoker: v })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "availability-during-trigger",
					children: "Disponibilité pendant le séjour"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
					value: data.availability_during,
					onValueChange: (v) => onChange({ availability_during: v }),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
						id: "availability-during-trigger",
						className: "rounded-lg h-12",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Choisir" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: AVAILABILITY_OPTIONS.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
						value: o,
						children: o
					}, o)) })]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between rounded-lg border border-primary/20 bg-primary/5 p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "is-available-switch",
					className: "text-base font-semibold",
					children: "Je suis disponible"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground mt-0.5",
					children: "Activez pour apparaître dans les résultats de recherche avec un badge vert."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
					id: "is-available-switch",
					checked: data.is_available,
					onCheckedChange: (v) => onChange({ is_available: v })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-4 rounded-[20px] border border-border bg-card p-4 shadow-sm",
				"aria-labelledby": "lbl-rhythm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionBadge, {
							icon: "clock",
							tone: "honey"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							id: "lbl-rhythm",
							className: "font-heading text-xl font-semibold",
							children: "Votre rythme"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "life-pace-trigger",
								className: "text-base",
								children: "Rythme de vie"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
								value: data.life_pace,
								onValueChange: (v) => onChange({ life_pace: v }),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
									id: "life-pace-trigger",
									className: "rounded-lg h-12",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Choisir" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: LIFE_PACE_OPTIONS.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
									value: o.value,
									children: [
										o.label,
										" · ",
										o.description
									]
								}, o.value)) })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldRole, { roles: ["match", "public"] })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								id: "lbl-lifestyle",
								className: "text-base",
								children: "Vos habitudes"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipSelect, {
								options: LIFESTYLE_OPTIONS,
								selected: data.lifestyle,
								onChange: (v) => onChange({ lifestyle: v }),
								ariaLabelledBy: "lbl-lifestyle"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HintBubble, { children: "Ces informations aident les propriétaires à vous choisir. Plus c'est précis, mieux c'est." })
						]
					})
				]
			})
		]
	});
};
var ANIMAL_TYPES = SITTER_ANIMAL_TYPES_OPTIONS;
var EXPERIENCE_OPTIONS = [
	"Débutant",
	"1-3 ans",
	"3-5 ans",
	"5+ ans"
];
var SPECIES_OPTIONS = [
	"Chien",
	"Chat",
	"Cheval",
	"Oiseau",
	"Animal de ferme",
	"NAC"
];
var OWN_ANIMALS = [
	"Oui, chien",
	"Oui, chat",
	"Oui, autre",
	"Non"
];
var GUARD_EXPERIENCE = [
	"Première fois",
	"1-5 gardes",
	"5-20 gardes",
	"20+ gardes"
];
var StepExperience = ({ data, pastAnimals, onChange, onAddAnimal, onRemoveAnimal }) => {
	const { user } = useAuth();
	const { t } = useTranslation();
	const [newSpecies, setNewSpecies] = (0, import_react.useState)("");
	const [newName, setNewName] = (0, import_react.useState)("");
	const [newBreed, setNewBreed] = (0, import_react.useState)("");
	const [newPhotoFile, setNewPhotoFile] = (0, import_react.useState)(null);
	const [newPhotoPreview, setNewPhotoPreview] = (0, import_react.useState)(null);
	const [adding, setAdding] = (0, import_react.useState)(false);
	const fileInputRef = (0, import_react.useRef)(null);
	const handlePhotoSelect = (e) => {
		const file = e.target.files?.[0];
		if (!file) return;
		if (file.size > 5242880) {
			toast.error("La photo ne doit pas dépasser 5 Mo");
			return;
		}
		setNewPhotoFile(file);
		setNewPhotoPreview(URL.createObjectURL(file));
	};
	const uploadAnimalPhoto = async (file) => {
		if (!user) return null;
		const fail = (stage, error) => {
			trackEvent("experience_photo_upload_failed", { metadata: uploadFailureMetadata(file, stage, error) });
			toast.error(t("upload.photo_failed"));
			return null;
		};
		let toUpload;
		try {
			toUpload = await compressGalleryFile(file);
		} catch (err) {
			return fail("compress", err);
		}
		const ext = toUpload.name.split(".").pop();
		const path = `${user.id}/past-animals/${safeUUID()}.${ext}`;
		const { error } = await supabase.storage.from("sitter-gallery").upload(path, toUpload, { upsert: false });
		if (error) return fail("upload", error);
		const { data: urlData } = supabase.storage.from("sitter-gallery").getPublicUrl(path);
		return urlData.publicUrl;
	};
	const handleAdd = async () => {
		if (!newSpecies || !newName.trim()) return;
		setAdding(true);
		let photoUrl;
		if (newPhotoFile) {
			const url = await uploadAnimalPhoto(newPhotoFile);
			if (url) photoUrl = url;
		}
		await onAddAnimal({
			species: newSpecies,
			name: newName.trim(),
			breed: newBreed.trim() || void 0,
			photo_url: photoUrl
		});
		setNewSpecies("");
		setNewName("");
		setNewBreed("");
		setNewPhotoFile(null);
		setNewPhotoPreview(null);
		setAdding(false);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					id: "lbl-animal-types",
					children: "Types d'animaux gérés"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipSelect, {
					options: ANIMAL_TYPES,
					selected: data.animal_types,
					ariaLabelledBy: "lbl-animal-types",
					onChange: (v) => {
						const prev = data.animal_types;
						const added = v.find((x) => !prev.includes(x));
						if (added === "Tous") onChange({ animal_types: ["Tous"] });
						else if (added && prev.includes("Tous")) onChange({ animal_types: [added] });
						else onChange({ animal_types: v.filter((x) => x !== "Tous") });
					}
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					id: "lbl-own-animals",
					children: "Avez-vous des animaux chez vous ?"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipSelect, {
					options: OWN_ANIMALS,
					selected: data.own_animals || [],
					onChange: (v) => onChange({ own_animals: v }),
					ariaLabelledBy: "lbl-own-animals"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2 rounded-xl border border-border bg-card p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Accompagnants pendant les gardes" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Aide les propriétaires à voir si leur annonce vous convient."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2 py-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							id: "lbl-travels-animals",
							className: "text-sm font-normal",
							children: "Je voyage avec mes animaux pour mes gardes"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(YesNoChips, {
							ariaLabelledBy: "lbl-travels-animals",
							value: data.travels_with_own_animals,
							onChange: (v) => onChange({ travels_with_own_animals: v })
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2 py-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							id: "lbl-travels-children",
							className: "text-sm font-normal",
							children: "Je voyage parfois avec mes enfants pour mes gardes"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(YesNoChips, {
							ariaLabelledBy: "lbl-travels-children",
							value: data.travels_with_children,
							onChange: (v) => onChange({ travels_with_children: v })
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						id: "lbl-guard-exp",
						children: "Gardes avec animaux réalisées"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioChipGroup, {
						options: GUARD_EXPERIENCE,
						value: data.guard_experience || "",
						onChange: (v) => onChange({ guard_experience: v }),
						ariaLabelledBy: "lbl-guard-exp"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldRole, { roles: ["public"] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "experience-years-trigger",
					children: "Années d'expérience"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
					value: data.experience_years,
					onValueChange: (v) => onChange({ experience_years: v }),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
						id: "experience-years-trigger",
						className: "rounded-lg h-12",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Choisir" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: EXPERIENCE_OPTIONS.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
						value: o,
						children: o
					}, o)) })]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "references-text",
					children: "Références / gardes passées"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					id: "references-text",
					value: data.references_text,
					onChange: (e) => onChange({ references_text: e.target.value }),
					placeholder: "Décrivez vos expériences précédentes : nombre de gardes, types d'animaux, durées...",
					className: "rounded-lg min-h-[120px]",
					maxLength: 3e3
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Animaux gardés par le passé" }),
					pastAnimals.map((animal) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3 bg-muted/50 rounded-xl p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
								className: "h-12 w-12 rounded-lg shrink-0",
								children: [animal.photo_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
									src: animal.photo_url,
									alt: animal.name,
									className: "object-cover"
								}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, {
									className: "rounded-lg bg-muted text-muted-foreground",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image, { className: "h-5 w-5" })
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex-1 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-sm font-medium",
										children: animal.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full",
										children: animal.species
									})]
								}), animal.breed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted-foreground",
									children: animal.breed
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => animal.id && onRemoveAnimal(animal.id),
								className: "text-muted-foreground hover:text-destructive shrink-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
							})
						]
					}, animal.id)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "border border-dashed border-border rounded-xl p-4 space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-end gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										className: "text-xs text-muted-foreground mb-1",
										children: "Espèce *"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
										value: newSpecies,
										onValueChange: setNewSpecies,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
											className: "rounded-lg h-10",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Espèce" })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: SPECIES_OPTIONS.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value: s,
											children: s
										}, s)) })]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										className: "text-xs text-muted-foreground mb-1",
										children: "Nom *"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: newName,
										onChange: (e) => setNewName(e.target.value),
										placeholder: "Ex: Luna",
										className: "rounded-lg h-10",
										maxLength: 50
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-end gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										className: "text-xs text-muted-foreground mb-1",
										children: "Race (optionnel)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: newBreed,
										onChange: (e) => setNewBreed(e.target.value),
										placeholder: "Ex: Labrador, Siamois...",
										className: "rounded-lg h-10",
										maxLength: 100
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										ref: fileInputRef,
										type: "file",
										accept: "image/*",
										className: "hidden",
										onChange: handlePhotoSelect
									}), newPhotoPreview ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => fileInputRef.current?.click(),
										className: "relative",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar, {
											className: "h-10 w-10 rounded-lg",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
												src: newPhotoPreview,
												className: "object-cover"
											})
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "absolute inset-0 bg-black/30 rounded-lg flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "h-4 w-4 text-white" })
										})]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										type: "button",
										variant: "outline",
										size: "icon",
										className: "h-10 w-10 rounded-lg",
										onClick: () => fileInputRef.current?.click(),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "h-4 w-4" })
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								variant: "outline",
								size: "sm",
								onClick: handleAdd,
								disabled: adding || !newSpecies || !newName.trim(),
								className: "w-full",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4 mr-1" }), " Ajouter cet animal"]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HintBubble, { children: "Chaque animal que vous ajoutez ici est une preuve concrète de votre expérience. Ajoutez une photo pour rassurer les propriétaires !" })
				]
			})
		]
	});
};
var PERIOD_OPTIONS = [
	"Toute l'année",
	"Été",
	"Hiver",
	"Vacances scolaires",
	"Week-ends"
];
var ENVIRONMENT_OPTIONS = ENVIRONMENTS.map((e) => e.label);
var StepMobility = ({ data, onChange }) => {
	const radiusChoices = new Set(RADIUS_CHOICE_OPTIONS);
	if (isRadiusDeclared(data.geographic_radius)) radiusChoices.add(data.geographic_radius);
	const radiusOptions = [...radiusChoices].sort((a, b) => a - b).map((km) => ({
		value: String(km),
		label: `${km} km`
	}));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						id: "lbl-radius",
						children: "Jusqu'à quelle distance acceptez-vous de vous déplacer pour une garde ?"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioChipGroup, {
						ariaLabelledBy: "lbl-radius",
						options: radiusOptions,
						value: isRadiusDeclared(data.geographic_radius) ? String(data.geographic_radius) : "",
						onChange: (v) => onChange({ geographic_radius: v === "" ? null : Number(v) })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HintBubble, { children: "Sans réponse, nous retenons 100 km autour de chez vous. Choisissez la distance qui vous convient vraiment : elle sert à vous proposer les gardes à votre portée." })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TravelZonesField, {
				data,
				onChange
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						id: "lbl-min-stay",
						children: "Durée minimum souhaitée"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioChipGroup, {
						ariaLabelledBy: "lbl-min-stay",
						options: MIN_STAY_DURATION_OPTIONS,
						value: data.min_stay_duration || "",
						onChange: (v) => onChange({ min_stay_duration: v })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Nous vous montrons les annonces qui correspondent à cette durée minimum."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					id: "lbl-frequency",
					children: "Fréquence souhaitée"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioChipGroup, {
					ariaLabelledBy: "lbl-frequency",
					options: FREQUENCY_OPTIONS,
					value: data.preferred_frequency || "",
					onChange: (v) => onChange({ preferred_frequency: v })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					id: "lbl-notice",
					children: "Préavis minimum"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioChipGroup, {
					ariaLabelledBy: "lbl-notice",
					options: NOTICE_OPTIONS,
					value: data.min_notice || "",
					onChange: (v) => onChange({ min_notice: v })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Période de l'année" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipSelect, {
					options: PERIOD_OPTIONS,
					selected: data.preferred_periods,
					onChange: (v) => {
						if (v.length <= 3) onChange({ preferred_periods: v });
					}
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Environnements préférés" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipSelect, {
						options: ENVIRONMENT_OPTIONS,
						selected: data.preferred_environments,
						onChange: (v) => {
							if (v.length <= 3) onChange({ preferred_environments: v });
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Vos préférences, pas une contrainte. Cela aide les propriétaires à vous choisir."
					})
				]
			})
		]
	});
};
/**
* Lot 2 : où le gardien accepte d'aller. Choix explicites et combinables ;
* aucune case cochée = mobilité non renseignée (null), jamais un opt-in.
*/
var TravelZonesField = ({ data, onChange }) => {
	const zones = data.travel_zones ?? [];
	const has = (t) => zones.includes(t);
	const set = (next) => onChange({ travel_zones: normalizeTravelZones(next) });
	const toggle = (t) => set(has(t) ? zones.filter((z) => z !== t) : [...zones, t]);
	const home = (data.country || "FR").toUpperCase();
	const homeRegion = home === "FR" ? getRegionCode(getDeptCode(data.postal_code || null)) : null;
	const regionToken = homeRegion && FR_REGION_LABELS[homeRegion] ? `region:FR-${homeRegion}` : null;
	const otherCountries = zones.filter((z) => z.startsWith("country:") && z !== `country:${home}`);
	const countryOptions = KNOWN_COUNTRY_CODES.filter((c) => c !== home && !has(`country:${c}`)).map((c) => ({
		c,
		n: countryName(c)
	})).sort((a, b) => a.n.localeCompare(b.n, "fr"));
	const chip = (t, label) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		"aria-pressed": has(t),
		onClick: () => toggle(t),
		className: `min-h-11 rounded-full border px-4 py-2 text-sm transition-colors ${has(t) ? "border-primary bg-primary/10 text-primary font-medium" : "border-border bg-card text-foreground hover:border-primary"}`,
		children: label
	}, t);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
				id: "lbl-travel-zones",
				children: "Où acceptez-vous de partir en garde ?"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: "Plusieurs choix possibles. Les propriétaires de ces zones pourront vous trouver."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "group",
				"aria-labelledby": "lbl-travel-zones",
				className: "flex flex-wrap gap-2",
				children: [
					chip("local", "Près de chez moi (mon rayon)"),
					regionToken && chip(regionToken, `Toute ma région (${FR_REGION_LABELS[homeRegion]})`),
					chip(`country:${home}`, `${countryName(home)} entière`),
					chip("world", "Le monde entier")
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-medium text-foreground pt-1",
				children: "Continents"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: Object.keys(CONTINENT_LABELS).map((c) => chip(`continent:${c}`, CONTINENT_LABELS[c]))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-medium text-foreground pt-1",
				children: "Pays précis"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [otherCountries.map((t) => chip(t, countryName(t.slice(8)))), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					"aria-label": "Ajouter un pays",
					className: "min-h-11 rounded-full border border-border bg-card px-3 text-base",
					value: "",
					onChange: (e) => {
						if (e.target.value) set([...zones, `country:${e.target.value}`]);
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "",
						children: "Ajouter un pays"
					}), countryOptions.map(({ c, n }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: c,
						children: n
					}, c))]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HintBubble, { children: zones.length === 0 ? "Sans réponse, votre fiche indique « Mobilité non renseignée »." : "Vos disponibilités restent à part : ces zones disent seulement où vous pouvez aller." })
		]
	});
};
var MEETING_OPTIONS = [
	"Dîner/apéro avant",
	"Visite la veille",
	"Passage le jour même",
	"Visio avant",
	"Échange messagerie suffit",
	"S'adapte au propriétaire"
];
var HANDOVER_OPTIONS = [
	"La veille avec nuit commune",
	"Le jour du départ",
	"À distance OK",
	"S'adapte"
];
/**
* Indicateur de progression pour les centres d'intérêt.
* 0 = vide (rouge doux), 1-2 = en cours (ambre), >=3 = complet (success).
* Cible : 3 centres d'intérêt minimum pour un matching d'affinité utile.
*/
var INTERESTS_TARGET = 3;
var InterestsProgress = ({ count }) => {
	const pct = Math.min(100, Math.round(count / INTERESTS_TARGET * 100));
	const status = count >= INTERESTS_TARGET ? "complete" : count > 0 ? "partial" : "empty";
	const tone = status === "complete" ? "text-success border-success/30 bg-success/10" : status === "partial" ? "text-warning border-warning/30 bg-warning/10" : "text-muted-foreground border-border bg-muted/40";
	const label = status === "complete" ? `Complet · ${count}/${INTERESTS_TARGET}+` : status === "partial" ? `${count}/${INTERESTS_TARGET} pour une bonne affinité` : `Aucun · visez ${INTERESTS_TARGET}+`;
	const handleClick = () => {
		trackEvent("interests_focus_click", {
			source: "indicator",
			metadata: {
				count,
				status
			}
		});
		const el = document.getElementById("interests-chips");
		if (el) {
			el.scrollIntoView({
				behavior: "smooth",
				block: "center"
			});
			el.querySelector("button, [role='button']")?.focus();
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick: handleClick,
		"aria-label": `Centres d'intérêt : ${label}. Cliquez pour modifier.`,
		className: "flex items-center gap-2 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 hover:opacity-80 transition-opacity",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			role: "progressbar",
			"aria-valuenow": count,
			"aria-valuemin": 0,
			"aria-valuemax": INTERESTS_TARGET,
			className: "hidden sm:block h-1.5 w-20 rounded-full bg-muted overflow-hidden",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `h-full transition-[width] duration-300 ${status === "complete" ? "bg-success" : status === "partial" ? "bg-warning" : "bg-muted-foreground/30"}`,
				style: { width: `${pct}%` }
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: `text-[11px] font-medium rounded-full border px-2 py-0.5 ${tone}`,
			children: label
		})]
	});
};
var StepPreferences = ({ data, onChange }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "space-y-6",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "font-heading text-lg font-semibold mt-2",
			children: "Préférences de garde"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MatchingExplainer, {
			role: "sitter",
			variant: "inline"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
				id: "lbl-prefer-visitors",
				children: "Je préfère les propriétaires qui autorisent les visites"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(YesNoChips, {
				ariaLabelledBy: "lbl-prefer-visitors",
				value: data.prefer_visitors,
				onChange: (v) => onChange({ prefer_visitors: v })
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
				id: "lbl-farm-animals",
				children: "J'accepte les gardes avec beaucoup d'animaux ou animaux de ferme"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(YesNoChips, {
				ariaLabelledBy: "lbl-farm-animals",
				value: data.farm_animals_ok,
				onChange: (v) => onChange({ farm_animals_ok: v })
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Précisions" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
				value: data.preferences_notes,
				onChange: (e) => onChange({ preferences_notes: e.target.value }),
				placeholder: "Précisez vos préférences...",
				className: "rounded-lg min-h-[80px]",
				maxLength: 1e3
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "font-heading text-lg font-semibold mt-4",
			children: "Comment j'aime arriver"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Rencontre souhaitée" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipSelect, {
				options: MEETING_OPTIONS,
				selected: data.meeting_preference,
				onChange: (v) => onChange({ meeting_preference: v })
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Passage de relais préféré" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
				value: data.handover_preference,
				onValueChange: (v) => onChange({ handover_preference: v }),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
					className: "rounded-lg h-12",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Choisir" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: HANDOVER_OPTIONS.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
					value: o,
					children: o
				}, o)) })]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "font-heading text-lg font-semibold mt-4",
			children: "À propos de moi"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground -mt-3",
			children: "Aide les propriétaires à voir si vous matchez avec eux et leurs animaux."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Langues parlées" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipSelect, {
				options: LANGUAGE_OPTIONS,
				selected: data.languages,
				onChange: (v) => onChange({ languages: v })
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2 scroll-mt-24 p-2 -m-2 transition-shadow",
			"data-field": "interests",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-3 flex-wrap",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "interests-chips",
					children: "Centres d'intérêt"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InterestsProgress, { count: data.interests?.length ?? 0 })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				id: "interests-chips",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipSelect, {
					options: INTEREST_OPTIONS,
					selected: data.interests,
					onChange: (v) => onChange({ interests: v })
				})
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OtherPassionsField, {
			table: "sitter_profiles",
			initial: data.other_passions ?? []
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "font-heading text-lg font-semibold mt-4",
			children: "Mes limites"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					id: "lbl-sensitivities",
					className: "text-base",
					children: "Je préfère éviter"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Les annonces concernées restent visibles, plus bas dans vos suggestions."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipSelect, {
					options: SENSITIVITIES_OPTIONS,
					labels: SENSITIVITY_LABELS,
					selected: data.sensitivities,
					onChange: (v) => onChange({ sensitivities: v }),
					ariaLabelledBy: "lbl-sensitivities"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldRole, { roles: ["match"] })
			]
		})
	]
});
/**
* Spécialités de la déclaration professionnelle, saisies depuis le profil.
*
* Les clés `petsitter_pro` et `other` sont historiques et déjà utilisées par
* des membres déclarés : les retirer leur ferait perdre leur statut.
*
* La valeur écrite alimente `profiles.pro_specialty`. Le statut `pro_status`
* en est dérivé côté base par déclencheur, il ne s'écrit jamais depuis ici.
*/
var PRO_DECLARATION_OPTIONS = [
	{
		value: "petsitter_pro",
		label: "Pet-sitter ou pension"
	},
	{
		value: "veterinaire",
		label: "Vétérinaire ou auxiliaire"
	},
	{
		value: "educateur",
		label: "Éducateur ou comportementaliste"
	},
	{
		value: "toiletteur",
		label: "Toiletteur"
	},
	{
		value: "osteopathe",
		label: "Ostéopathe"
	},
	{
		value: "transporteur",
		label: "Transport d'animaux"
	},
	{
		value: "other",
		label: "Autre"
	}
];
var PRO_DECLARATION_NOTICE = "Cette déclaration nous indique que vous exercez à titre professionnel. Guardiens reste un réseau entre particuliers, et votre fiche garde la même présentation que les autres.";
/**
* Mécanique 2026 : l'utilisateur ne déclare QUE des compétences spécifiques.
* Les 4 catégories DB sont dérivées automatiquement à chaque modification,
* ce qui supprime le bruit du « tout le monde coche tout » qui rendait le
* filtre de recherche inutile.
*/
var StepSkills = ({ availableForHelp, helpsWith = "", competences = [], proSpecialty = "", certifications = [], onChange }) => {
	const [validatedLabels, setValidatedLabels] = (0, import_react.useState)([]);
	const [isPro, setIsPro] = (0, import_react.useState)(!!proSpecialty);
	const [openDomains, setOpenDomains] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		if (proSpecialty) setIsPro(true);
	}, [proSpecialty]);
	const certCapReached = certifications.length >= 3;
	const toggleCertification = (0, import_react.useCallback)((value) => {
		const has = certifications.includes(value);
		if (!has && certifications.length >= 3) return;
		onChange({ certifications: has ? certifications.filter((c) => c !== value) : [...certifications, value] });
	}, [certifications, onChange]);
	const toggleDomain = (0, import_react.useCallback)((key) => {
		setOpenDomains((prev) => prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]);
	}, []);
	(0, import_react.useEffect)(() => {
		fetchValidatedCompetenceLabels().then(setValidatedLabels);
	}, []);
	const pushUpdate = (0, import_react.useCallback)((nextCompetences) => {
		const partial = {
			competences: nextCompetences,
			skill_categories: deriveCategoriesFromCompetences(nextCompetences)
		};
		if (nextCompetences.length > 0 && !availableForHelp) partial.available_for_help = true;
		onChange(partial);
	}, [availableForHelp, onChange]);
	const handleAddCompetence = (0, import_react.useCallback)((label) => {
		if (competences.includes(label)) return;
		pushUpdate([...competences, label]);
	}, [competences, pushUpdate]);
	const handleRemoveCompetence = (0, import_react.useCallback)((label) => {
		pushUpdate(competences.filter((c) => c !== label));
	}, [competences, pushUpdate]);
	const grouped = (0, import_react.useMemo)(() => groupByCategory(competences), [competences]);
	const derivedKeys = (0, import_react.useMemo)(() => deriveCategoriesFromCompetences(competences), [competences]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "text-sm font-heading font-semibold uppercase tracking-widest text-muted-foreground",
				children: "Ce que vous savez faire"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground mt-1",
				children: "Décrivez des compétences concrètes. Plus c'est précis, plus vous serez sollicité pour des coups de main qui vous correspondent."
			})] }),
			derivedKeys.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-border bg-muted/30 p-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs uppercase tracking-wider text-muted-foreground mb-2",
					children: "Vous apparaissez dans"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-1.5",
					children: SKILL_CATEGORIES.filter((c) => derivedKeys.includes(c.key)).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "rounded-full bg-primary/10 text-primary text-xs font-medium px-3 py-1",
						children: [c.label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ml-1.5 opacity-60",
							children: grouped[c.key].length
						})]
					}, c.key))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompetenceAutocomplete, {
				competences,
				validatedLabels,
				activeCategory: null,
				onAdd: handleAddCompetence,
				onRemove: handleRemoveCompetence
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "border-t border-border pt-4 space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "profile-helps-with",
						className: "text-sm",
						children: "Ce que je propose volontiers"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Ce que vous aimez faire pour les gens du coin, en échange d'un merci ou d'un service."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						id: "profile-helps-with",
						value: helpsWith,
						maxLength: 200,
						rows: 3,
						placeholder: "Ex : promener un chien, dépanner en bricolage, arroser des plantes.",
						onChange: (e) => onChange({ helps_with: e.target.value.slice(0, 200) }),
						className: "resize-none"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground tabular-nums",
						children: [helpsWith.length, "/200"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between py-2 border-t border-border pt-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 pr-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						className: "text-sm",
						children: "Visible dans le feed d'entraide"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground mt-0.5",
						children: availableForHelp ? "Vos compétences peuvent être proposées en échange." : "Vos compétences restent enregistrées mais masquées."
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
					checked: availableForHelp,
					onCheckedChange: (v) => onChange({ available_for_help: v })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "border-t border-border pt-4 space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
						id: "pro-declaration",
						checked: isPro,
						onCheckedChange: (v) => {
							const next = v === true;
							setIsPro(next);
							if (!next) onChange({ pro_specialty: null });
						}
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "pro-declaration",
							className: "text-sm",
							children: "Je suis un professionnel de l'animalier"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground mt-1",
							children: PRO_DECLARATION_NOTICE
						})]
					})]
				}), isPro && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5 sm:max-w-md",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						className: "text-sm",
						children: "Spécialité"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: proSpecialty || void 0,
						onValueChange: (v) => onChange({ pro_specialty: v }),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Sélectionner" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: PRO_DECLARATION_OPTIONS.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: o.value,
							children: o.label
						}, o.value)) })]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "border-t border-border pt-4 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-sm font-heading font-semibold uppercase tracking-widest text-muted-foreground",
						children: "Formations et certifications"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground mt-1",
						children: "Ce que vous cochez ici apparaît sur votre fiche publique, sous la mention « déclarées ». Vous pouvez en afficher trois au maximum."
					})] }),
					certCapReached && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Vous avez atteint le maximum de trois. Décochez-en une pour en choisir une autre."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-2",
						children: CERTIFICATION_DOMAINS.map((domain) => {
							const open = openDomains.includes(domain.key);
							const selectedHere = domain.options.filter((o) => certifications.includes(o.value)).length;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-border",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => toggleDomain(domain.key),
									"aria-expanded": open,
									className: "flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [domain.label, selectedHere > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "ml-2 text-xs text-primary",
										children: selectedHere
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
										className: cn("h-4 w-4 transition-transform", open && "rotate-180"),
										"aria-hidden": "true"
									})]
								}), open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-2 border-t border-border px-4 py-3",
									children: domain.options.map((o) => {
										const checked = certifications.includes(o.value);
										const locked = !checked && certCapReached;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-start gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
												id: `cert-${o.value}`,
												checked,
												disabled: locked,
												onCheckedChange: () => toggleCertification(o.value)
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: `cert-${o.value}`,
												className: cn("text-sm font-normal leading-snug", locked && "text-muted-foreground"),
												children: o.label
											})]
										}, o.value);
									})
								})]
							}, domain.key);
						})
					})
				]
			})
		]
	});
};
var platformOptions = [
	"Rover",
	"TrustedHouseSitters",
	"Nomador",
	"Emprunte Mon Toutou",
	"Bouche à oreille",
	"Autre"
];
var statusConfig = {
	pending: {
		icon: Clock,
		label: "En attente de vérification",
		className: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
	},
	verified: {
		icon: CircleCheck,
		label: "Expérience vérifiée",
		className: "bg-primary/10 text-primary"
	},
	rejected: {
		icon: CircleX,
		label: "Rejetée",
		className: "bg-destructive/10 text-destructive"
	}
};
var ExternalExperiences = () => {
	const { user } = useAuth();
	const [experiences, setExperiences] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [dialogOpen, setDialogOpen] = (0, import_react.useState)(false);
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const [platform, setPlatform] = (0, import_react.useState)("");
	const [screenshots, setScreenshots] = (0, import_react.useState)([]);
	const [summary, setSummary] = (0, import_react.useState)("");
	const [animalTypes, setAnimalTypes] = (0, import_react.useState)("");
	const [city, setCity] = (0, import_react.useState)("");
	const [country, setCountry] = (0, import_react.useState)("");
	const [duration, setDuration] = (0, import_react.useState)("");
	const [expDate, setExpDate] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (!user) return;
		supabase.from("external_experiences").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).then(({ data }) => {
			setExperiences(data || []);
			setLoading(false);
		});
	}, [user]);
	const resetForm = () => {
		setPlatform("");
		setScreenshots([]);
		setSummary("");
		setAnimalTypes("");
		setCity("");
		setCountry("");
		setDuration("");
		setExpDate("");
	};
	const handleSubmit = async () => {
		if (!user || !platform || !summary || screenshots.length === 0) {
			toast.error("Veuillez remplir tous les champs obligatoires.");
			return;
		}
		if (summary.length > 300) {
			toast.error("Le résumé ne doit pas dépasser 300 caractères.");
			return;
		}
		for (const file of screenshots) {
			if (file.size > 5242880) {
				toast.error("Chaque screenshot ne doit pas dépasser 5 Mo.");
				return;
			}
			if (![
				"image/jpeg",
				"image/png",
				"image/webp"
			].includes(file.type)) {
				toast.error("Format de screenshot non supporté. Utilisez JPG ou PNG.");
				return;
			}
		}
		setSubmitting(true);
		try {
			const urls = [];
			for (const rawFile of screenshots.slice(0, 3)) {
				const file = await compressImageFile(rawFile, 5, 2048);
				const ext = file.name.split(".").pop();
				const path = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
				const { error: upErr } = await supabase.storage.from("experience-screenshots").upload(path, file);
				if (upErr) throw upErr;
				urls.push(path);
			}
			const { data, error } = await supabase.from("external_experiences").insert({
				user_id: user.id,
				platform_name: platform,
				screenshot_urls: urls,
				summary,
				animal_types: animalTypes,
				city: city || null,
				country: country || null,
				duration,
				experience_date: expDate
			}).select().single();
			if (error) throw error;
			setExperiences((prev) => [data, ...prev]);
			resetForm();
			setDialogOpen(false);
			toast.success("Expérience soumise pour vérification !");
		} catch (err) {
			toast.error(err.message || "Erreur lors de la soumission. Vérifiez vos fichiers et réessayez.");
		} finally {
			setSubmitting(false);
		}
	};
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "text-muted-foreground text-sm py-8 text-center",
		children: "Chargement..."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-heading text-xl font-bold",
				children: "Expériences passées"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Vos gardes passées ailleurs comptent aussi."
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
				open: dialogOpen,
				onOpenChange: setDialogOpen,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						className: "gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), " Ajouter une expérience"]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-lg max-h-[85vh] overflow-y-auto",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Ajouter une expérience externe" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Plateforme *" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
									value: platform,
									onValueChange: setPlatform,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Choisir une plateforme" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: platformOptions.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: p,
										children: p
									}, p)) })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground mt-1",
									children: "Le nom de la plateforme reste entre nous. Votre expérience s'affichera publiquement comme vérifiée, sans mention de la marque."
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Screenshot de l'avis * (1-3 images, JPG/PNG, max 5 Mo chacune)" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									type: "file",
									accept: "image/jpeg,image/png",
									multiple: true,
									onChange: (e) => setScreenshots(Array.from(e.target.files || []).slice(0, 3))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground mt-1",
									children: "Faites une capture d'écran de l'avis que vous avez reçu sur l'autre plateforme."
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, { children: ["Résumé de l'expérience * ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-muted-foreground font-normal",
								children: [
									"(",
									summary.length,
									"/300)"
								]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								value: summary,
								onChange: (e) => setSummary(e.target.value.slice(0, 300)),
								rows: 4,
								maxLength: 300,
								placeholder: "Décrivez cette garde en quelques phrases : quels animaux, combien de temps, ce que vous avez aimé."
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Animaux gardés *" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: animalTypes,
								onChange: (e) => setAnimalTypes(e.target.value),
								placeholder: "2 labradors + 1 chat"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Ville" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: city,
									onChange: (e) => setCity(e.target.value),
									placeholder: "Megève"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Pays" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: country,
									onChange: (e) => setCountry(e.target.value),
									placeholder: "France"
								})] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Durée *" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: duration,
									onChange: (e) => setDuration(e.target.value),
									placeholder: "3 semaines"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Date approximative" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									type: "month",
									value: expDate,
									onChange: (e) => setExpDate(e.target.value)
								})] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								onClick: handleSubmit,
								disabled: !platform || !summary || screenshots.length === 0 || !animalTypes || !duration || submitting,
								className: "w-full",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "h-4 w-4 mr-2" }),
									" ",
									submitting ? "Envoi en cours..." : "Soumettre pour vérification"
								]
							})
						]
					})]
				})]
			})]
		}), experiences.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "text-center py-12 text-muted-foreground",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Briefcase, { className: "h-10 w-10 mx-auto mb-3 opacity-30" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: "Vous avez gardé des maisons avant Guardiens ? Ces expériences ont de la valeur, ajoutez-les ici."
			})]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "space-y-3",
			children: experiences.map((exp) => {
				const status = statusConfig[exp.verification_status];
				const StatusIcon = status.icon;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 rounded-xl bg-card border border-border space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center justify-between",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium text-sm",
									children: exp.platform_name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: `inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${status.className}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusIcon, { className: "h-3 w-3" }),
										" ",
										status.label
									]
								})]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: exp.summary
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2 text-xs text-muted-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: exp.animal_types }),
								exp.city && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"· ",
									exp.city,
									exp.country ? `, ${exp.country}` : ""
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["· ", exp.duration] }),
								exp.experience_date && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["· ", exp.experience_date] })
							]
						}),
						exp.verification_status === "rejected" && exp.admin_note && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-destructive",
							children: ["Motif : ", exp.admin_note]
						})
					]
				}, exp.id);
			})
		})]
	});
};
/**
* Bannière /profile : invite le gardien disponible pour l'entraide à
* remplir 2 à 3 savoir-faire (sitter_profiles.competences).
*
* Conditions d'affichage :
*  - utilisateur connecté
*  - profil avec `available_for_help = true`
*  - moins de 2 savoir-faire dans `sitter_profiles.competences` (lot E1)
*
* Nudge passif, masquable 30 jours (localStorage). Le bouton ouvre la
* section des savoir-faire du profil (/profile?section=savoir-faire).
*/
var SNOOZE_KEY = "fill_savoir_faire_banner_snoozed_until";
var FillSavoirFaireBanner = () => {
	const { user } = useAuth();
	const [show, setShow] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!user?.id) return;
		try {
			const until = localStorage.getItem(SNOOZE_KEY);
			if (until && Date.now() < parseInt(until, 10)) return;
		} catch {}
		let cancelled = false;
		(async () => {
			const [{ data }, { data: sitter }] = await Promise.all([fetchMyProfile(user.id), fetchMySitterProfile(user.id)]);
			if (cancelled || !data) return;
			const filled = (Array.isArray(sitter?.competences) ? sitter.competences : []).filter((s) => typeof s === "string" && s.trim().length > 0).length;
			if (data.available_for_help && filled < 2) setShow(true);
		})();
		return () => {
			cancelled = true;
		};
	}, [user?.id]);
	if (!show) return null;
	const handleDismiss = () => {
		try {
			const until = Date.now() + 2592e6;
			localStorage.setItem(SNOOZE_KEY, String(until));
		} catch {}
		setShow(false);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "status",
		className: "relative mb-4 rounded-2xl bg-gradient-to-br from-primary/8 via-card to-warning/10 ring-1 ring-primary/20 p-4 sm:p-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			onClick: handleDismiss,
			"aria-label": "Masquer pendant 30 jours",
			className: "absolute top-2.5 right-2.5 p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/40 transition-colors",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
				className: "h-4 w-4",
				"aria-hidden": "true"
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "pr-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[10px] uppercase tracking-[2px] text-primary font-sans font-semibold mb-1.5",
					children: "Augmentez vos chances d'être contacté"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-heading text-base sm:text-lg font-semibold text-foreground leading-snug",
					children: "Ajoutez 2 à 3 savoir-faire à votre profil"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-foreground/70 leading-relaxed mt-1.5 max-w-prose",
					children: "Vos savoir-faire apparaissent sur votre carte d'entraide : promenade canine, arrosage, petit bricolage. Les personnes autour de vous savent ainsi pour quoi vous solliciter."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex flex-wrap items-center gap-x-3 gap-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/profile?section=savoir-faire",
						className: "inline-flex items-center gap-1.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium px-3.5 py-1.5 hover:bg-primary/90 transition-colors",
						children: ["Ajouter mes savoir-faire", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {
							className: "h-3.5 w-3.5",
							"aria-hidden": "true"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: handleDismiss,
						className: "text-xs text-muted-foreground hover:text-foreground underline-offset-2 hover:underline",
						children: "Plus tard"
					})]
				})
			]
		})]
	});
};
/**
* Bandeau d'incitation côté gardien : si le profil sitter du visiteur
* est incomplet (critères durs animal_types ou work_during_sit), propose
* de le compléter pour activer le score d'affinité sur ses candidatures.
* Symétrique de OwnerAffinityBanner.
*/
var SitterAffinityBanner = ({ context = "dashboard_sitter_rail", editHref = "/profile?section=sitter", className }) => {
	const { sitter, loading } = useViewerSitterForAffinity();
	if (loading || !sitter) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AffinityMissingCTA, {
			side: "sitter",
			profile: sitter,
			context,
			scope: "list",
			editHref
		})
	});
};
var SECTIONS_BASE = [
	{
		id: "identity",
		num: 1
	},
	{
		id: "sitter",
		num: 2
	},
	{
		id: "experience",
		num: 3
	},
	{
		id: "mobility",
		num: 4
	},
	{
		id: "gallery",
		num: 5,
		optional: true
	},
	{
		id: "experiences",
		num: 6,
		optional: true
	},
	{
		id: "skills",
		num: 7
	}
];
function sectionComplete(sectionId, criteria) {
	const essentialsForSection = criteria.filter((c) => c.section === sectionId && c.kind === "essential");
	if (essentialsForSection.length === 0) return criteria.filter((c) => c.section === sectionId).every((c) => c.ok);
	return essentialsForSection.every((c) => c.ok);
}
function missingLabelsFor(sectionId, criteria) {
	return criteria.filter((c) => c.section === sectionId && !c.ok).map((c) => c.label);
}
var SECTION_PARAM_MAP = {
	identite: "identity",
	profil: "sitter",
	experience: "experience",
	competences: "skills",
	"savoir-faire": "skills",
	skills: "skills",
	mobilite: "mobility",
	galerie: "gallery"
};
var SitterProfile = () => {
	const { user } = useAuth();
	const { t } = useTranslation();
	const tp = (k, opts) => t(`profile_page.${k}`, opts);
	const SECTIONS_META = (0, import_react.useMemo)(() => SECTIONS_BASE.map((s) => ({
		...s,
		label: tp(`sitter_sections.${s.id}.label`),
		subtitle: tp(`sitter_sections.${s.id}.subtitle`)
	})), [t]);
	const [searchParams, setSearchParams] = useSearchParams();
	const lookPhone = useIsMobile() && isLookOn();
	const summaryMode = lookPhone && !searchParams.get("section") && !searchParams.get("focus");
	const { data, pastAnimals, loading, saving, completion, lastSyncedAt, saveStep, addPastAnimal, removePastAnimal, uploadAvatar, loadError, reload, emailVerified, hasFirstActivity } = useSitterProfile();
	const [localData, setLocalData] = (0, import_react.useState)({});
	const [activeSection, setActiveSection] = (0, import_react.useState)("identity");
	const [isFounder, setIsFounder] = (0, import_react.useState)(false);
	const [galleryCount, setGalleryCount] = (0, import_react.useState)(0);
	const [dirty, setDirty] = (0, import_react.useState)(false);
	const [saved, setSaved] = (0, import_react.useState)(false);
	const [saveError, setSaveError] = (0, import_react.useState)(false);
	const draftKey = user ? `guardiens_sitter_profile_draft_${user.id}` : null;
	const draftHydratedRef = (0, import_react.useRef)(false);
	const lastAppliedFocusRef = (0, import_react.useRef)(null);
	const lastAppliedSectionRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (loading) return;
		const focus = searchParams.get("focus");
		const section = searchParams.get("section");
		if (focus === "postal_code" && lastAppliedFocusRef.current !== focus) {
			lastAppliedFocusRef.current = focus;
			setActiveSection("identity");
			setTimeout(() => {
				const el = document.querySelector("[name=\"postal_code\"], [data-field=\"postal_code\"]");
				if (el) {
					el.scrollIntoView({
						behavior: "smooth",
						block: "center"
					});
					el.focus();
					el.classList.add("ring-2", "ring-primary");
					setTimeout(() => el.classList.remove("ring-2", "ring-primary"), 3e3);
				}
			}, 500);
		} else if (focus === "bio" && lastAppliedFocusRef.current !== focus) {
			lastAppliedFocusRef.current = focus;
			setActiveSection("identity");
			setTimeout(() => {
				const el = document.getElementById("bio");
				if (el) {
					el.scrollIntoView({
						behavior: "smooth",
						block: "center"
					});
					el.focus();
					el.classList.add("ring-2", "ring-primary");
					setTimeout(() => el.classList.remove("ring-2", "ring-primary"), 3e3);
				}
			}, 500);
		} else if (focus === "interests" && lastAppliedFocusRef.current !== focus) {
			lastAppliedFocusRef.current = focus;
			setActiveSection("sitter");
			setTimeout(() => {
				const el = document.querySelector("[data-field=\"interests\"]");
				if (el) {
					el.scrollIntoView({
						behavior: "smooth",
						block: "center"
					});
					el.classList.add("ring-2", "ring-primary", "rounded-xl");
					setTimeout(() => el.classList.remove("ring-2", "ring-primary", "rounded-xl"), 3e3);
				}
			}, 500);
		} else if ((focus === "trips" || focus === "presence") && lastAppliedFocusRef.current !== focus) {
			lastAppliedFocusRef.current = focus;
			setActiveSection("sitter");
			setTimeout(() => {
				const el = document.querySelector(`[data-field="${focus}"]`);
				if (el) {
					el.scrollIntoView({
						behavior: "smooth",
						block: "center"
					});
					el.classList.add("ring-2", "ring-primary", "rounded-xl");
					setTimeout(() => el.classList.remove("ring-2", "ring-primary", "rounded-xl"), 3e3);
				}
			}, 500);
		} else if (focus === "availability" && lastAppliedFocusRef.current !== focus) {
			lastAppliedFocusRef.current = focus;
			setActiveSection("sitter");
			setTimeout(() => {
				const el = document.getElementById("is-available-switch")?.closest("div.rounded-lg");
				if (el) {
					el.scrollIntoView({
						behavior: "smooth",
						block: "center"
					});
					el.classList.add("ring-2", "ring-primary");
					setTimeout(() => el.classList.remove("ring-2", "ring-primary"), 3e3);
				}
			}, 500);
		} else if (section && (SECTION_PARAM_MAP[section] || SECTIONS_BASE.some((s) => s.id === section)) && lastAppliedSectionRef.current !== section) {
			lastAppliedSectionRef.current = section;
			const mapped = SECTION_PARAM_MAP[section] ?? section;
			setActiveSection(mapped);
			setTimeout(() => {
				document.querySelector(".bg-card.rounded-xl")?.scrollIntoView({
					behavior: "smooth",
					block: "start"
				});
			}, 300);
		}
		if (!focus) lastAppliedFocusRef.current = null;
		if (!section) lastAppliedSectionRef.current = null;
	}, [loading, searchParams]);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		supabase.from("profiles").select("is_founder, created_at").eq("id", user.id).single().then(({ data: p }) => {
			if (p) {
				const created = p.created_at ? new Date(p.created_at) : /* @__PURE__ */ new Date();
				setIsFounder(p.is_founder || created < /* @__PURE__ */ new Date("2026-09-30T00:00:00Z"));
			}
		});
		supabase.from("sitter_gallery").select("id", {
			count: "exact",
			head: true
		}).eq("user_id", user.id).then(({ count }) => {
			setGalleryCount(count ?? 0);
		});
	}, [user]);
	(0, import_react.useEffect)(() => {
		if (!draftKey || loading || draftHydratedRef.current) return;
		draftHydratedRef.current = true;
		const rawDraft = localStorage.getItem(draftKey);
		if (!rawDraft) return;
		try {
			const parsedDraft = JSON.parse(rawDraft);
			if (!parsedDraft || typeof parsedDraft !== "object" || !("values" in parsedDraft) || !("updatedAt" in parsedDraft)) {
				localStorage.removeItem(draftKey);
				return;
			}
			if (lastSyncedAt && new Date(parsedDraft.updatedAt).getTime() <= new Date(lastSyncedAt).getTime()) {
				localStorage.removeItem(draftKey);
				return;
			}
			if (Object.keys(parsedDraft.values).length > 0) {
				setLocalData(parsedDraft.values);
				setDirty(true);
			}
		} catch {
			localStorage.removeItem(draftKey);
		}
	}, [
		draftKey,
		lastSyncedAt,
		loading
	]);
	(0, import_react.useEffect)(() => {
		if (!draftKey) return;
		if (Object.keys(localData).length > 0) {
			const draft = {
				values: localData,
				updatedAt: (/* @__PURE__ */ new Date()).toISOString()
			};
			localStorage.setItem(draftKey, JSON.stringify(draft));
		} else localStorage.removeItem(draftKey);
	}, [draftKey, localData]);
	(0, import_react.useEffect)(() => {
		if (Object.keys(localData).length === 0) setDirty(false);
	}, [localData]);
	const mergedData = {
		...data,
		...localData
	};
	const handleChange = (0, import_react.useCallback)((partial) => {
		setLocalData((prev) => ({
			...prev,
			...partial
		}));
		setDirty(true);
		setSaved(false);
		setSaveError(false);
	}, []);
	const canSave = !saving && dirty;
	const handleSave = (0, import_react.useCallback)(async () => {
		if (Object.keys(localData).length === 0) return true;
		const mobilityWasComplete = isRadiusDeclared(data.geographic_radius);
		const success = await saveStep(localData);
		setSaveError(!success);
		if (!success) return false;
		if ("postal_code" in localData && localData.postal_code && searchParams.get("focus") === "postal_code" && user) supabase.from("analytics_events").insert({
			user_id: user.id,
			event_type: "cp_recovered",
			source: "email_relance"
		}).then(() => {});
		if (activeSection === "mobility") {
			const merged = {
				...data,
				...localData
			};
			if (isRadiusDeclared(merged.geographic_radius) && !mobilityWasComplete) toast$1({
				title: tp("mobility_toast_title"),
				description: tp("mobility_toast_desc")
			});
		}
		setLocalData({});
		setDirty(false);
		setSaved(true);
		if (draftKey) localStorage.removeItem(draftKey);
		return true;
	}, [
		activeSection,
		data,
		draftKey,
		localData,
		saveStep,
		searchParams,
		user
	]);
	const backToSummary = async () => {
		if (dirty && !await handleSave()) return;
		setSearchParams({});
		if (typeof window !== "undefined") window.scrollTo({ top: 0 });
	};
	const handleUploadAvatar = (0, import_react.useCallback)(async (file) => {
		const url = await uploadAvatar(file);
		if (!url) return null;
		setLocalData((prev) => {
			if (!("avatar_url" in prev)) return prev;
			const next = { ...prev };
			delete next.avatar_url;
			return next;
		});
		setSaved(true);
		return url;
	}, [uploadAvatar]);
	const completionResult = computeSitterCompletion({
		role: "sitter",
		first_name: mergedData.first_name,
		postal_code: mergedData.postal_code,
		city: mergedData.city,
		country: mergedData.country,
		avatar_url: mergedData.avatar_url || user?.avatarUrl,
		bio: mergedData.bio,
		identity_verified: !!user?.identityVerified,
		competences: mergedData.competences,
		lifestyle: mergedData.lifestyle,
		geographic_radius: mergedData.geographic_radius,
		interests: mergedData.interests,
		languages: mergedData.languages,
		life_pace: mergedData.life_pace,
		animal_types: mergedData.animal_types,
		sitter_gallery_count: galleryCount
	});
	/**
	* Habillage local : section du formulaire, nature (pour la barre latérale),
	* groupe du panneau (lot SC1 : rassure, affine vos matchs, entraide) et
	* libellé traduit.
	*/
	const SITTER_ITEM_META = {
		location: {
			section: "identity",
			kind: "essential",
			labelKey: "criteria.name_postal"
		},
		avatar: {
			section: "identity",
			kind: "essential",
			labelKey: "criteria.avatar",
			hint: tp("hints.add_avatar_identity")
		},
		competences: {
			section: "skills",
			kind: "essential",
			labelKey: "criteria.skill",
			hint: tp("hints.tab_skills")
		},
		lifestyle: {
			section: "sitter",
			kind: "essential",
			labelKey: "criteria.lifestyle",
			hint: tp("hints.tab_sitter")
		},
		bio: {
			section: "identity",
			kind: "bonus",
			labelKey: "criteria.bio_50",
			hint: tp("hints.chars_50", { count: mergedData.bio?.length ?? 0 })
		},
		affinity: {
			section: "sitter",
			kind: "bonus",
			labelKey: "criteria.affinity_sitter"
		},
		gallery: {
			section: "gallery",
			kind: "bonus",
			labelKey: "criteria.sitter_gallery_one",
			hint: tp("hints.tab_gallery")
		},
		identity: {
			section: "identity",
			kind: "bonus",
			labelKey: "criteria.identity_verified",
			hint: tp("hints.settings_verif")
		}
	};
	const scoredCriteria = completionResult.items.map((item) => {
		const meta = SITTER_ITEM_META[item.key];
		return {
			section: meta.section,
			kind: meta.kind,
			group: SITTER_SCORE_GROUP[item.key],
			label: tp(meta.labelKey),
			points: item.points,
			ok: item.ok,
			hint: meta.hint ?? item.hint
		};
	});
	const sitterGroups = SCORE_GROUP_ORDER.map((id) => ({
		id,
		title: tp(`score_groups.${id}`),
		criteria: scoredCriteria.filter((c) => c.group === id)
	}));
	const sitterMatchSignals = [{
		label: tp("match_signals.presence"),
		effect: tp("match_signals.weighs_double"),
		ok: !!mergedData.work_during_sit
	}, {
		label: tp("match_signals.trips"),
		effect: tp("match_signals.weighs_double_car"),
		ok: mergedData.has_vehicle === true || mergedData.has_vehicle === false
	}];
	const liveScore = completionResult.score;
	const sidebarSections = SECTIONS_META.map((s) => {
		const labels = missingLabelsFor(s.id, scoredCriteria);
		return {
			...s,
			complete: s.optional ? false : sectionComplete(s.id, scoredCriteria),
			missingCount: s.optional ? 0 : labels.length,
			missingLabels: s.optional ? [] : labels
		};
	});
	const totalRemaining = sidebarSections.filter((s) => !s.optional && !s.complete).reduce((sum, s) => sum + s.missingCount, 0);
	useUnsavedChanges(dirty);
	const nextSection = SECTIONS_META[SECTIONS_META.findIndex((s) => s.id === activeSection) + 1];
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileSkeleton, {});
	if (loadError) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-background flex items-center justify-center p-6",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md w-full bg-card border border-border rounded-2xl p-6 text-center space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-heading text-xl font-semibold",
					children: "Profil indisponible"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: loadError
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: () => reload(),
					children: "Réessayer"
				})
			]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
				title: tp("sitter_meta_title"),
				description: tp("sitter_meta_description"),
				noindex: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-4 sm:p-6 md:p-10 max-w-5xl mx-auto",
				children: [!lookPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "sr-only",
					children: "Mon profil gardien"
				}), summaryMode ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerProfileSummary, {
					role: "sitter",
					firstName: mergedData.first_name,
					city: mergedData.city,
					avatarUrl: mergedData.avatar_url || user?.avatarUrl,
					score: liveScore,
					sections: sidebarSections.map((s) => ({
						id: s.id,
						complete: s.complete,
						optional: s.optional,
						missingLabels: s.missingLabels
					})),
					petNames: [],
					galleryCount,
					publicUrl: user ? `/gardiens/${user.id}` : "#",
					onOpen: (id) => setSearchParams({ section: id })
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col lg:flex-row gap-4 md:gap-8",
					children: [!lookPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileSidebar, {
						firstName: mergedData.first_name,
						city: mergedData.city,
						avatarUrl: mergedData.avatar_url || user?.avatarUrl,
						completion: liveScore,
						sections: sidebarSections,
						activeSection,
						dirtySection: dirty ? activeSection : void 0,
						onSectionClick: (id) => {
							setActiveSection(id);
							requestAnimationFrame(() => {
								const el = document.getElementById("profile-section-content");
								if (el) el.scrollIntoView({
									behavior: "smooth",
									block: "start"
								});
							});
						},
						publicProfileUrl: user ? `/gardiens/${user.id}` : "#",
						role: "sitter",
						missingScoreItems: scoredCriteria.filter((c) => !c.ok && c.points > 0).map((c) => ({
							key: c.label,
							label: c.label,
							points: c.points,
							hint: c.hint
						})),
						isFounder,
						scoreBreakdown: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScoreBreakdown, {
							role: "sitter",
							total: liveScore,
							savedTotal: completion,
							isDirty: dirty,
							onReset: () => {
								setLocalData({});
								setDirty(false);
								setSaved(false);
								if (draftKey) localStorage.removeItem(draftKey);
							},
							groups: sitterGroups,
							matchSignals: sitterMatchSignals,
							footnote: tp("score_footnote_sitter")
						}),
						trustSlot: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrustProfile, {
							emailVerified,
							identityVerified: !!user?.identityVerified,
							hasAvatar: !!(mergedData.avatar_url || user?.avatarUrl),
							profileCompletion: liveScore,
							hasFirstActivity,
							role: "sitter"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1 min-w-0 pb-56 md:pb-32",
						children: [
							lookPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileSectionHeader, {
								role: "sitter",
								id: activeSection,
								onBack: () => void backToSummary()
							}),
							!lookPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FillSavoirFaireBanner, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								id: "profile-section-content",
								className: "bg-card rounded-2xl border border-border p-5 md:p-8 scroll-mt-24",
								children: [
									activeSection === "identity" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StepIdentity, {
										data: mergedData,
										onChange: handleChange,
										onUploadAvatar: handleUploadAvatar
									}),
									activeSection === "sitter" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitterAffinityBanner, {
											context: "profile_sitter_section",
											editHref: "/profile?section=sitter",
											className: "mb-6"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StepSitterProfile, {
											data: mergedData,
											onChange: handleChange
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-8 pt-8 border-t border-border",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StepPreferences, {
												data: mergedData,
												onChange: handleChange
											})
										})
									] }),
									activeSection === "experience" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StepExperience, {
										data: mergedData,
										pastAnimals,
										onChange: handleChange,
										onAddAnimal: addPastAnimal,
										onRemoveAnimal: removePastAnimal
									}),
									activeSection === "mobility" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StepMobility, {
										data: mergedData,
										onChange: handleChange
									}),
									activeSection === "gallery" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitterGallery, {}),
									activeSection === "experiences" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalExperiences, {}),
									activeSection === "skills" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StepSkills, {
											skillCategories: mergedData.skill_categories || [],
											availableForHelp: mergedData.available_for_help || false,
											helpsWith: mergedData.helps_with || "",
											competences: mergedData.competences || [],
											proSpecialty: mergedData.pro_specialty || "",
											certifications: mergedData.certifications || [],
											onChange: (partial) => handleChange(partial)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
											className: "mt-8 pt-8 border-t border-border space-y-2",
											"aria-labelledby": "lbl-special-animal-skills",
											"data-block": "competences-pointues",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
													id: "lbl-special-animal-skills",
													className: "font-heading text-lg font-semibold",
													children: "Compétences pointues avec les animaux"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm text-muted-foreground",
													children: "Traitements, animaux âgés, comportements particuliers : ce qui rassure le propriétaire d'un animal qui demande un soin précis."
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipSelect, {
													options: SPECIAL_ANIMAL_SKILLS_OPTIONS,
													selected: mergedData.special_animal_skills,
													onChange: (v) => handleChange({ special_animal_skills: v }),
													ariaLabelledBy: "lbl-special-animal-skills"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldRole, { roles: ["match", "public"] })
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolunteerAvailabilityBlock, {
											userId: user?.id,
											postalCode: mergedData.postal_code,
											activeRole: "sitter"
										})
									] }),
									nextSection && !lookPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-8 pt-6 border-t border-border flex justify-end",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											type: "button",
											variant: "ghost",
											className: "gap-2 text-muted-foreground hover:text-foreground",
											disabled: saving || dirty && !canSave,
											onClick: async () => {
												if (dirty && canSave) await handleSave();
												setActiveSection(nextSection.id);
												requestAnimationFrame(() => {
													document.getElementById("profile-section-content")?.scrollIntoView({
														behavior: "smooth",
														block: "start"
													});
												});
											},
											children: [tp("next", { label: nextSection.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {
												className: "h-4 w-4",
												"aria-hidden": "true"
											})]
										})
									})
								]
							})
						]
					})]
				})]
			}),
			!summaryMode && (!lookPhone || dirty || saving || saved) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TooltipProvider, {
				delayDuration: 200,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `fixed left-0 right-0 z-40 bg-background/95 backdrop-blur-sm border-t border-border bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px))] md:bottom-[var(--cookie-banner-h,0px)] md:left-64 before:pointer-events-none before:content-[''] before:absolute before:left-0 before:right-0 before:-top-6 before:h-6 before:bg-gradient-to-t before:from-background before:to-transparent ${!dirty && !saving && !saved ? "md:hidden" : ""}`,
					children: [!lookPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileProgressStrip, {
						completion: liveScore,
						nextIncomplete: (() => {
							const next = sidebarSections.find((s) => !s.optional && !s.complete);
							return next ? {
								id: next.id,
								label: next.label,
								missingCount: next.missingCount
							} : void 0;
						})(),
						totalRemaining,
						missingScoreItems: scoredCriteria.filter((c) => !c.ok && c.points > 0).map((c) => ({
							key: c.label,
							label: c.label,
							points: c.points
						})),
						onJumpToSection: (id) => {
							setActiveSection(id);
							requestAnimationFrame(() => {
								document.getElementById("profile-section-content")?.scrollIntoView({
									behavior: "smooth",
									block: "start"
								});
							});
						}
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `py-3 px-4 md:py-4 md:px-6 flex flex-col gap-2 ${!dirty && !saving && !saved ? "hidden md:flex" : ""}`,
						style: { paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" },
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								"aria-live": "polite",
								children: saved && !dirty ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1 text-primary",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
											className: "h-3.5 w-3.5",
											"aria-hidden": "true"
										}),
										" ",
										tp("saved")
									]
								}) : saveError && dirty ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									role: "alert",
									className: "text-destructive",
									children: tp("save_error")
								}) : dirty ? tp("dirty") : null
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tooltip, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TooltipTrigger, {
								asChild: true,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									tabIndex: 0,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										onClick: handleSave,
										disabled: !canSave,
										className: "rounded-full px-6 gap-2",
										size: "lg",
										children: saving ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }),
											" ",
											tp("saving")
										] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" }),
											" ",
											tp("save")
										] })
									})
								})
							}), !canSave && !saving && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TooltipContent, {
								side: "top",
								children: tp("tooltip_nothing")
							})] })]
						})
					})]
				})
			})
		]
	});
};
//#endregion
export { SitterProfile as default };
