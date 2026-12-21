import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { r as isLookOn } from "./lookPreview-BVTqDLEb.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { o as useTranslation } from "./react-DN1aXhBb.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as ArrowLeft } from "../_libs/lucide-react5.mjs";
import { t as ArrowRight } from "../_libs/lucide-react6.mjs";
import { t as Camera } from "../_libs/lucide-react26.mjs";
import { t as Check } from "../_libs/lucide-react31.mjs";
import { t as ChevronDown } from "../_libs/lucide-react32.mjs";
import { t as ChevronUp } from "../_libs/lucide-react35.mjs";
import { t as CircleCheckBig } from "../_libs/lucide-react37.mjs";
import { t as Circle } from "../_libs/lucide-react44.mjs";
import { t as ClipboardList } from "../_libs/lucide-react45.mjs";
import { t as CloudUpload } from "../_libs/lucide-react47.mjs";
import { t as GripVertical } from "../_libs/lucide-react75.mjs";
import { t as Heart } from "../_libs/lucide-react81.mjs";
import { t as House } from "../_libs/lucide-react84.mjs";
import { t as Info } from "../_libs/lucide-react91.mjs";
import { t as Key } from "../_libs/lucide-react94.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as Pencil } from "../_libs/lucide-react122.mjs";
import { t as Plus } from "../_libs/lucide-react124.mjs";
import { t as RefreshCw } from "../_libs/lucide-react126.mjs";
import { t as Sparkles } from "../_libs/lucide-react143.mjs";
import { t as Star } from "../_libs/lucide-react146.mjs";
import { t as Trash2 } from "../_libs/lucide-react153.mjs";
import { t as TriangleAlert } from "../_libs/lucide-react156.mjs";
import { t as X } from "../_libs/lucide-react167.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { t as UNFILLED_PLACEHOLDER } from "./accordDeGarde-P6yU1DaG.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { i as AccordionTrigger, n as AccordionContent, r as AccordionItem, t as Accordion } from "./accordion-CgKXgs2i.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, r as DialogDescription, s as DialogTrigger, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { t as PostalCodeCityFields } from "./PostalCodeCityFields-BJsEPaHh.mjs";
import { o as petSpeciesLabel } from "./petLabels-DCdS3d38.mjs";
import { o as resolveBreedFiche } from "./breedFicheMatch-DQdlS5n6.mjs";
import { t as buildBreedEditorialHref } from "./breedEditorialHref-eBQmMcwZ.mjs";
import { i as TooltipTrigger, n as TooltipContent, r as TooltipProvider, t as Tooltip } from "./tooltip-qyu3b7-h.mjs";
import { t as Switch } from "./switch-JMM3RlDN.mjs";
import { r as storageImageUrl, t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
import { t as useIsMobile } from "./use-mobile-BHjt32rF.mjs";
import { n as logger } from "./logger-Yp1Jdho3.mjs";
import { n as useToast } from "./use-toast-KrvZ-dr_.mjs";
import { u as useAlma } from "./AlmaContext-3ziw3f-P.mjs";
import { t as computeOwnerCompletion } from "./profileCompletion-N2kb8Hz2.mjs";
import { t as AlmaAvatar } from "./AlmaAvatar-DqH4FO5F.mjs";
import { a as compressImageFile, l as uploadFailureMetadata } from "./compressImage-BmVg-5mv.mjs";
import { t as AlmaBubble } from "./AlmaBubble-CoBQSNt3.mjs";
import { t as OptionCards } from "./OptionCards-CiA8vwpw.mjs";
import { _ as presenceExpectedLabel, a as INTEREST_OPTIONS, i as IDEAL_SITTER_SCORED_OPTIONS, l as PRESENCE_EXPECTED_OPTIONS, n as HOME_AMBIANCE_SCORED_OPTIONS, o as LANGUAGE_OPTIONS, r as IDEAL_SITTER_DESCRIPTIVE_OPTIONS, s as LIFE_PACE_OPTIONS, t as HOME_AMBIANCE_ENVIRONMENT_OPTIONS, v as resolveAmbianceConflicts } from "./profileMatchingOptions-CXbqum9C.mjs";
import { n as deriveCategoriesFromCompetences, r as groupByCategory, t as SKILL_CATEGORIES } from "./categories-D1okexcP.mjs";
import "../_i18n-ns_upload-Ub4lVG8p.mjs";
import { t as Progress } from "./progress-BP7Z0Kcp.mjs";
import { t as HOVER_REVEAL } from "./hoverReveal-BCNL0Wbz.mjs";
import { t as ChipSelect } from "./ChipSelect-CxcT3Aqa.mjs";
import { a as writeFormDraft, i as readFormDraft, n as getFormDraftSavedAt, r as listFormDraftKeys, t as clearFormDraft } from "./formDraft-B7qg1WCV.mjs";
import { t as makePlainTextPasteHandler } from "./pastePlainText-Cia1LGIx.mjs";
import { t as analyzeHomePhoto } from "./homePhotos-DmFW2MX8.mjs";
import { n as getImageDimensions, r as uploadOwnerPhoto } from "./uploadOwnerPhoto-DaTg5DAI.mjs";
import { n as EnvironmentPills } from "./EnvironmentPills-DkuW9XnX.mjs";
import { t as useUnsavedChanges } from "./useUnsavedChanges-BRVNdquG.mjs";
import { n as useOwnerProfile, t as sanitizeOwnerDraft } from "./useOwnerProfile-BrFDWV9y.mjs";
import { t as MatchingExplainer } from "./lookDashboard-DwDZERc9.mjs";
import { n as loadSpeciesCandidates, t as BreedEditorialLink } from "./BreedEditorialLink-PRcaQTDI.mjs";
import { t as BreedProfileCard } from "./BreedProfileCard-CILcsX6m.mjs";
import { t as DraftStatus } from "./DraftStatus-zQPObY1r.mjs";
import { t as BreedAutocompleteInput } from "./BreedAutocompleteInput-Dqh5Gjwj.mjs";
import { t as OwnerAffinityBanner } from "./OwnerAffinityBanner-e7LR1zQs.mjs";
import { t as LocationProfileCard } from "./LocationProfileCard-BPMwQeS8.mjs";
import { n as fetchValidatedCompetenceLabels, t as CompetenceAutocomplete } from "./CompetenceAutocomplete-B3PHUzai.mjs";
import { a as PlaceMismatchNotice, c as ProfileSidebar, f as ScoreBreakdown, h as VolunteerAvailabilityBlock, i as OwnerProfileSummary, l as RadioChipGroup, m as TrustProfile, n as OWNER_SCORE_GROUP, o as ProfileProgressStrip, r as OtherPassionsField, s as ProfileSectionHeader, t as HintBubble, u as SCORE_GROUP_ORDER } from "./OwnerProfileSummary-D1ztTJDs.mjs";
import { r as backfillOwnerGalleryDimensions, t as CAR_CARDS } from "./backfillGalleryDimensions--jBWoInh.mjs";
import { t as ProfileSkeleton } from "./ProfileSkeleton-DvkEPQkK.mjs";
import { a as closestCenter, h as CSS, i as PointerSensor, m as useSensors, p as useSensor, r as KeyboardSensor, t as DndContext } from "../_libs/@dnd-kit/core~OwnerProfile-CD0jMchi+[...].mjs";
import { a as useSortable, i as sortableKeyboardCoordinates, n as arrayMove, r as rectSortingStrategy, t as SortableContext } from "../_libs/dnd-kit__sortable.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/OwnerProfile-CD0jMchi.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var AiSuggestButton = ({ field, currentValue, context, onSuggestion }) => {
	const [loading, setLoading] = (0, import_react.useState)(false);
	const { toast } = useToast();
	const hasValue = currentValue.trim().length > 0;
	const generate = async () => {
		setLoading(true);
		try {
			const { data, error } = await supabase.functions.invoke("suggest-profile-text", { body: {
				field,
				context
			} });
			if (error) throw error;
			if (data?.text) onSuggestion(data.text);
			else if (data?.error) toast({
				variant: "destructive",
				title: "Erreur",
				description: data.error
			});
		} catch {
			toast({
				variant: "destructive",
				title: "Erreur",
				description: "Impossible de générer une suggestion."
			});
		} finally {
			setLoading(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
		type: "button",
		variant: "ghost",
		size: "sm",
		onClick: generate,
		disabled: loading,
		className: "gap-1.5 text-xs text-primary hover:text-primary hover:bg-primary/5 h-7 px-2",
		children: [loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-3 w-3 animate-spin" }) : hasValue ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-3 w-3" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaAvatar, {
			size: 24,
			className: "h-4 w-4"
		}), loading ? "Alma prépare…" : hasValue ? "Re-suggérer avec Alma" : "Suggérer avec Alma"]
	});
};
/**
* Indicateur de progression centres d'intérêt côté propriétaire.
* Symétrique au gardien : 3 intérêts minimum pour un matching d'affinité utile.
*/
var INTERESTS_TARGET = 3;
var OwnerInterestsProgress = ({ count }) => {
	const pct = Math.min(100, Math.round(count / INTERESTS_TARGET * 100));
	const status = count >= INTERESTS_TARGET ? "complete" : count > 0 ? "partial" : "empty";
	const tone = status === "complete" ? "text-success border-success/30 bg-success/10" : status === "partial" ? "text-warning border-warning/30 bg-warning/10" : "text-muted-foreground border-border bg-muted/40";
	const label = status === "complete" ? `Complet · ${count}/${INTERESTS_TARGET}+` : status === "partial" ? `${count}/${INTERESTS_TARGET} pour une bonne affinité` : `Aucun · visez ${INTERESTS_TARGET}+`;
	const handleClick = () => {
		trackEvent("interests_focus_click", {
			source: "indicator",
			metadata: {
				count,
				status,
				role: "owner"
			}
		});
		const el = document.getElementById("owner-interests-chips");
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
var OwnerStepIdentity = ({ data, onChange, onUploadPhoto }) => {
	const fileRef = (0, import_react.useRef)(null);
	const [uploading, setUploading] = (0, import_react.useState)(false);
	const handleAvatar = async (e) => {
		const input = e.currentTarget;
		const file = input.files?.[0];
		if (!file) return;
		setUploading(true);
		try {
			await onUploadPhoto(file, "avatars");
		} finally {
			input.value = "";
			setUploading(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-heading text-2xl font-bold",
				children: "Vous et votre présentation"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col items-center gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => fileRef.current?.click(),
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
						onChange: handleAvatar
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-sm text-muted-foreground",
						children: uploading ? "Envoi..." : data.avatar_url ? "Cliquez pour changer la photo" : "Cliquez pour ajouter une photo"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HintBubble, { children: "Les propriétaires avec une photo inspirent davantage confiance aux gardiens." })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "o_first",
							children: "Prénom"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "o_first",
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
						htmlFor: "o_last",
						children: "Nom"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "o_last",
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
				onChange,
				cityId: "o_city",
				postalId: "o_postal"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "o_bio",
							children: "Bio"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AiSuggestButton, {
							field: "bio",
							currentValue: data.bio,
							context: {
								first_name: data.first_name,
								city: data.city
							},
							onSuggestion: (text) => onChange({ bio: text })
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						id: "o_bio",
						value: data.bio,
						onChange: (e) => onChange({ bio: e.target.value }),
						placeholder: "Parlez de vous, de votre famille, de ce qui fait votre quotidien...",
						className: "rounded-lg min-h-[120px]",
						maxLength: 2e3
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HintBubble, { children: "Racontez votre quotidien : les gardiens veulent savoir dans quel univers ils vont s'installer." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Les numéros de téléphone et les adresses email saisis ici sont masqués automatiquement sur votre profil public. Pour les transmettre à un gardien, utilisez la messagerie."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-heading text-lg font-semibold mt-6",
				children: "À propos de vous"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground -mt-3",
				children: "Aide les gardiens à voir s'ils matchent avec votre univers."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Rythme de vie" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
					value: data.life_pace,
					onValueChange: (v) => onChange({ life_pace: v }),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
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
				})]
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
				className: "space-y-2 scroll-mt-24",
				"data-field": "interests",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-3 flex-wrap",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "owner-interests-chips",
						children: "Centres d'intérêt"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerInterestsProgress, { count: data.interests?.length ?? 0 })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					id: "owner-interests-chips",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipSelect, {
						options: INTEREST_OPTIONS,
						selected: data.interests,
						onChange: (v) => onChange({ interests: v })
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OtherPassionsField, {
				table: "owner_profiles",
				initial: data.other_passions ?? []
			})
		]
	});
};
var TYPES = [
	"Appartement",
	"Maison",
	"Ferme",
	"Chalet",
	"Autre"
];
var TYPE_MAP = {
	Appartement: "apartment",
	Maison: "house",
	Ferme: "farm",
	Chalet: "chalet",
	Autre: "other"
};
/**
* Ancien sélecteur unique (`environment`), retiré de l'écran : les puces
* `environments` sont la seule saisie. La valeur ancienne n'est jamais
* effacée ni recopiée sans geste du membre (bouton « Ajouter »).
*/
var LEGACY_ENV_TO_PILL = {
	city_center: {
		key: "ville",
		label: "Ville"
	},
	countryside: {
		key: "campagne",
		label: "Campagne"
	},
	mountain: {
		key: "montagne",
		label: "Montagne"
	},
	seaside: {
		key: "mer",
		label: "Bord de mer"
	},
	forest: {
		key: "foret",
		label: "Forêt"
	}
};
var COUNTS = [
	"1",
	"2",
	"3",
	"4",
	"5",
	"Plus de 5"
];
var EQUIPMENTS = [
	"Jardin",
	"Piscine",
	"WiFi",
	"Parking",
	"Terrasse",
	"Cheminée",
	"Buanderie",
	"Lave-vaisselle",
	"Congélateur",
	"TV",
	"Équipement sport",
	"BBQ"
];
var OwnerStepHousing = ({ data, onChange }) => {
	const uid = (0, import_react.useId)();
	const propertyTypeId = `${uid}-property-type`;
	const environmentsGroupId = `${uid}-environments-label`;
	const roomsId = `${uid}-rooms`;
	const bedroomsId = `${uid}-bedrooms`;
	const carRequiredId = `${uid}-car-required`;
	const accessibleId = `${uid}-accessible`;
	const equipmentsGroupId = `${uid}-equipments-label`;
	const descriptionId = `${uid}-description`;
	const legacyEnv = data.environment ? LEGACY_ENV_TO_PILL[data.environment] ?? null : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-heading text-2xl font-bold",
				children: "Le logement"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: propertyTypeId,
						children: "Type de logement"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: data.property_type,
						onValueChange: (v) => onChange({ property_type: v }),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							id: propertyTypeId,
							className: "rounded-lg h-12",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Choisir" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: TYPES.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: TYPE_MAP[t],
							children: t
						}, t)) })]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						id: environmentsGroupId,
						className: "text-sm font-medium text-foreground",
						children: "L'environnement de votre logement"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground mb-3",
						children: "Sélectionnez jusqu'à 3 environnements qui décrivent votre cadre de vie."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						role: "group",
						"aria-labelledby": environmentsGroupId,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EnvironmentPills, {
							selected: data.environments || [],
							onChange: (v) => onChange({ environments: v })
						})
					}),
					legacyEnv && !(data.environments || []).includes(legacyEnv.key) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"Ancien choix enregistré : ",
							legacyEnv.label,
							"."
						] }), (data.environments || []).length < 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "button",
							variant: "outline",
							size: "sm",
							onClick: () => onChange({ environments: [...data.environments || [], legacyEnv.key] }),
							children: [
								"Ajouter « ",
								legacyEnv.label,
								" »"
							]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: roomsId,
						children: "Nombre de pièces"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: String(data.rooms_count),
						onValueChange: (v) => onChange({ rooms_count: v === "Plus de 5" ? 6 : Number(v) }),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							id: roomsId,
							className: "rounded-lg h-12",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Choisir" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: COUNTS.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: c === "Plus de 5" ? "6" : c,
							children: c
						}, c)) })]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: bedroomsId,
						children: "Nombre de chambres"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: String(data.bedrooms_count),
						onValueChange: (v) => onChange({ bedrooms_count: v === "Plus de 5" ? 6 : Number(v) }),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							id: bedroomsId,
							className: "rounded-lg h-12",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Choisir" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: COUNTS.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: c === "Plus de 5" ? "6" : c,
							children: c
						}, c)) })]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2 py-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						id: carRequiredId,
						className: "text-base",
						children: "Pour la garde chez vous, une voiture est-elle nécessaire ?"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OptionCards, {
						ariaLabelledBy: carRequiredId,
						options: CAR_CARDS,
						value: data.car_required ? "yes" : data.car_required_answered_at ? "no" : "",
						onChange: (v) => onChange(v ? {
							car_required: v === "yes",
							car_required_answered_at: (/* @__PURE__ */ new Date()).toISOString()
						} : {
							car_required: false,
							car_required_answered_at: null
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Les gardiens véhiculés passent devant quand la voiture compte. Repris dans vos annonces."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between py-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: accessibleId,
					children: "Accessible PMR"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
					id: accessibleId,
					checked: data.accessible,
					onCheckedChange: (v) => onChange({ accessible: v })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					id: equipmentsGroupId,
					children: "Équipements"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipSelect, {
					ariaLabelledBy: equipmentsGroupId,
					options: EQUIPMENTS,
					selected: data.equipments,
					onChange: (v) => onChange({ equipments: v })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Photos du logement" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground",
						children: [
							"Toutes vos photos se gèrent dans la ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Galerie" }),
							". Vous y choisissez aussi la photo de couverture de chaque annonce."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						onClick: () => {
							const evt = new CustomEvent("owner-profile:goto-section", { detail: "gallery" });
							window.dispatchEvent(evt);
						},
						children: "Ouvrir la Galerie"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: descriptionId,
							children: "Description du logement"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AiSuggestButton, {
							field: "description",
							currentValue: data.description,
							context: {
								property_type: data.property_type,
								environment: data.environment,
								city: data.city
							},
							onSuggestion: (text) => onChange({ description: text })
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						id: descriptionId,
						value: data.description,
						onChange: (e) => onChange({ description: e.target.value }),
						placeholder: "Ce qui fait le charme de votre logement : son ambiance, ses particularités, ce qu'on y ressent…",
						className: "rounded-lg min-h-[120px]",
						maxLength: 3e3
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HintBubble, { children: "Décrivez votre intérieur : la luminosité, l'ambiance, le confort. Les infos sur le quartier et la région sont générées automatiquement." })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocationProfileCard, {
				city: data.city,
				postalCode: data.postal_code,
				editable: false
			})
		]
	});
};
/**
* Suggestion contextuelle d'Alma après l'ajout d'un animal (lot 2).
*
* Alma propose, elle ne décide pas. Le rapprochement de race passe
* exclusivement par `resolveBreedFiche` : aucune seconde logique de
* normalisation, aucun lien mort. Sans fiche résolue, Alma félicite et
* propose autre chose, SANS JAMAIS nommer ce qui manque.
*/
function buildPetSuggestion({ petName, species, ficheBreed }) {
	const name = petName.trim() || "votre animal";
	if (ficheBreed) return {
		message: `Voilà, ${name} a sa fiche. J'ai un guide sur le ${ficheBreed.toLowerCase()}, avec ses besoins de sortie et ses points de vigilance. Voulez-vous le lire ?`,
		href: buildBreedEditorialHref(species, ficheBreed),
		ctaLabel: "Lire le guide"
	};
	return {
		message: `Voilà, ${name} a sa fiche. Une photo et un mot sur son caractère la rendent tout de suite plus vivante.`,
		href: null,
		ctaLabel: null
	};
}
/**
* Suggestion contextuelle d'Alma après l'ajout d'un animal (lot 2).
*
* Alma réagit à ce que la personne vient de faire : elle félicite et
* propose le guide de la race. Le rapprochement passe uniquement par
* `resolveBreedFiche` (via les candidats déjà chargés par
* BreedEditorialLink) : jamais de seconde normalisation, jamais de lien
* mort, et aucune mention de ce qui manque quand la race reste ambiguë.
*
* Aucun changement du scheduler : on passe par `queueWhisper`, type
* `usage_nudge`, comme les autres suggestions de niveau P2.
*/
function useAlmaPetSuggestion() {
	const { queueWhisper, canEmit } = useAlma();
	const navigate = useNavigate$1();
	return (0, import_react.useCallback)(async (pet) => {
		try {
			if (!canEmit("usage_nudge")) return;
			let ficheBreed = null;
			if (pet.breed?.trim()) {
				const candidates = await loadSpeciesCandidates(pet.species);
				ficheBreed = resolveBreedFiche(pet.species, pet.breed, candidates)?.breed ?? null;
			}
			const suggestion = buildPetSuggestion({
				petName: pet.name,
				species: pet.species,
				ficheBreed
			});
			queueWhisper({
				id: `alma-pet-added-${Date.now()}`,
				type: "usage_nudge",
				audience: "owner",
				surface: "owner_profile_animals",
				priority: "P2",
				message: suggestion.message,
				primaryAction: suggestion.href && suggestion.ctaLabel ? {
					label: suggestion.ctaLabel,
					actionId: "pet_breed_guide",
					onClick: () => navigate(suggestion.href)
				} : void 0,
				metadata: {
					species: pet.species,
					has_guide: Boolean(suggestion.href)
				}
			});
			trackEvent("alma_pet_suggestion_seen", { metadata: {
				species: pet.species,
				has_guide: Boolean(suggestion.href)
			} });
		} catch {}
	}, [
		canEmit,
		queueWhisper,
		navigate
	]);
}
var SPECIES = [
	{
		value: "dog",
		label: "Chien"
	},
	{
		value: "cat",
		label: "Chat"
	},
	{
		value: "horse",
		label: "Cheval"
	},
	{
		value: "bird",
		label: "Oiseau"
	},
	{
		value: "rodent",
		label: "Rongeur"
	},
	{
		value: "fish",
		label: "Poisson"
	},
	{
		value: "reptile",
		label: "Reptile"
	},
	{
		value: "farm_animal",
		label: "Animal de ferme"
	},
	{
		value: "nac",
		label: "NAC"
	}
];
var ALONE = [
	{
		value: "never",
		label: "Jamais"
	},
	{
		value: "2h",
		label: "Jusqu'à 2h"
	},
	{
		value: "6h",
		label: "Jusqu'à 6h"
	},
	{
		value: "all_day",
		label: "Toute la journée"
	}
];
var WALK = [
	{
		value: "none",
		label: "Aucune"
	},
	{
		value: "30min",
		label: "30 min"
	},
	{
		value: "1h",
		label: "1h"
	},
	{
		value: "2h_plus",
		label: "2h+"
	}
];
var ACTIVITY = [
	{
		value: "calm",
		label: "Tranquille / canapé"
	},
	{
		value: "moderate",
		label: "Modéré / balades quotidiennes"
	},
	{
		value: "sportive",
		label: "Sportif / grandes randos"
	}
];
var emptyPet = {
	species: "dog",
	breed: "",
	name: "",
	age: null,
	photo_url: "",
	character: "",
	alone_duration: null,
	walk_duration: null,
	medication: "",
	food: "",
	special_needs: "",
	activity_level: null,
	owner_breed_note: ""
};
var DRAFT_PREFIX = "owner-pet:";
var draftKeyFor = (isNew, id) => `${DRAFT_PREFIX}${isNew ? "new" : id ?? "new"}`;
var OwnerStepAnimals = ({ pets, onAddPet, onUpdatePet, onRemovePet }) => {
	const suggestBreedGuide = useAlmaPetSuggestion();
	const { t } = useTranslation();
	const [editingPet, setEditingPet] = (0, import_react.useState)(null);
	const [isNew, setIsNew] = (0, import_react.useState)(false);
	const [expandedId, setExpandedId] = (0, import_react.useState)(null);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [uploading, setUploading] = (0, import_react.useState)(false);
	const [draftRestored, setDraftRestored] = (0, import_react.useState)(false);
	const [draftState, setDraftState] = (0, import_react.useState)("idle");
	const [draftSavedAt, setDraftSavedAt] = (0, import_react.useState)(null);
	const fileInputRef = (0, import_react.useRef)(null);
	const editFormRef = (0, import_react.useRef)(null);
	const [lightboxUrl, setLightboxUrl] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		const keys = listFormDraftKeys(DRAFT_PREFIX);
		if (keys.length === 0) return;
		const stored = readFormDraft(keys[0]);
		if (!stored?.pet) return;
		setEditingPet(stored.pet);
		setIsNew(stored.isNew);
		setDraftRestored(true);
		setDraftState("saved");
		setDraftSavedAt(getFormDraftSavedAt(keys[0]));
		setTimeout(() => editFormRef.current?.scrollIntoView({
			behavior: "smooth",
			block: "start"
		}), 150);
	}, []);
	(0, import_react.useEffect)(() => {
		if (!editingPet) return;
		const key = draftKeyFor(isNew, editingPet.id);
		setDraftState("saving");
		const timer = setTimeout(() => {
			writeFormDraft(key, {
				isNew,
				pet: editingPet
			});
			setDraftSavedAt(Date.now());
			setDraftState("saved");
		}, 400);
		return () => clearTimeout(timer);
	}, [editingPet, isNew]);
	const discardDraft = (0, import_react.useCallback)((pet, wasNew) => {
		clearFormDraft(draftKeyFor(wasNew, pet?.id));
		listFormDraftKeys(DRAFT_PREFIX).forEach(clearFormDraft);
		setDraftRestored(false);
		setDraftState("idle");
		setDraftSavedAt(null);
	}, []);
	const [noteDraft, setNoteDraft] = (0, import_react.useState)({});
	const noteTimers = (0, import_react.useRef)({});
	(0, import_react.useEffect)(() => () => {
		Object.values(noteTimers.current).forEach(clearTimeout);
	}, []);
	const handleNoteChange = (0, import_react.useCallback)((pet, note) => {
		if (!pet.id) return;
		setNoteDraft((prev) => ({
			...prev,
			[pet.id]: note
		}));
		if (noteTimers.current[pet.id]) clearTimeout(noteTimers.current[pet.id]);
		noteTimers.current[pet.id] = setTimeout(async () => {
			try {
				await onUpdatePet({
					...pet,
					owner_breed_note: note
				});
			} catch (err) {
				logger.error("Owner pet note debounced update failed", { error: String(err) });
				toast.error("Échec de l'enregistrement de la note. Réessayez.");
			}
		}, 700);
	}, [onUpdatePet]);
	const compressImage = (file, maxWidth = 1200, quality = .8) => {
		return new Promise((resolve, reject) => {
			const reader = new FileReader();
			reader.onload = (e) => {
				const img = new Image();
				img.onload = () => {
					const canvas = document.createElement("canvas");
					const ratio = Math.min(maxWidth / img.width, 1);
					canvas.width = Math.max(1, Math.round(img.width * ratio));
					canvas.height = Math.max(1, Math.round(img.height * ratio));
					canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
					canvas.toBlob((blob) => blob ? resolve(blob) : reject(/* @__PURE__ */ new Error("Compression failed")), "image/jpeg", quality);
				};
				img.onerror = () => reject(/* @__PURE__ */ new Error("Impossible de lire l'image"));
				img.src = e.target?.result;
			};
			reader.onerror = () => reject(/* @__PURE__ */ new Error("Erreur de lecture du fichier"));
			reader.readAsDataURL(file);
		});
	};
	const handlePhotoUpload = async (file) => {
		if (!editingPet || !file) return;
		if (!file.type.startsWith("image/")) {
			toast.error("Seules les images sont acceptées");
			return;
		}
		setUploading(true);
		try {
			const userId = { user: (await supabase.auth.getSession()).data.session?.user ?? null }.user?.id;
			if (!userId) {
				toast.error("Vous devez être connecté pour uploader une photo");
				return;
			}
			const uploadFile = await compressImage(file);
			const path = `${userId}/pets/${Date.now()}_${Math.random().toString(36).slice(2)}.jpg`;
			const { error } = await supabase.storage.from("property-photos").upload(path, uploadFile, { contentType: "image/jpeg" });
			if (error) {
				logger.error("Storage upload error", { error: String(error) });
				trackEvent("pet_photo_upload_failed", { metadata: uploadFailureMetadata(file, "upload", error) });
				toast.error(t("upload.photo_failed"));
			} else {
				const { data: urlData } = supabase.storage.from("property-photos").getPublicUrl(path);
				setEditingPet({
					...editingPet,
					photo_url: urlData.publicUrl
				});
				toast.success("Photo ajoutée !");
			}
		} catch (err) {
			logger.error("Photo processing error", { err: String(err) });
			trackEvent("pet_photo_upload_failed", { metadata: uploadFailureMetadata(file, "compress", err) });
			toast.error(t("upload.photo_failed"));
		}
		setUploading(false);
	};
	const startNew = () => {
		setEditingPet({ ...emptyPet });
		setIsNew(true);
	};
	const startEdit = (pet) => {
		setEditingPet({ ...pet });
		setIsNew(false);
		setTimeout(() => editFormRef.current?.scrollIntoView({
			behavior: "smooth",
			block: "start"
		}), 100);
	};
	const handleSave = async () => {
		if (!editingPet || !editingPet.name.trim()) return;
		setSaving(true);
		const wasNew = isNew;
		const pet = editingPet;
		try {
			if (wasNew) await onAddPet(pet);
			else await onUpdatePet(pet);
			discardDraft(pet, wasNew);
			setEditingPet(null);
			if (wasNew) suggestBreedGuide({
				name: pet.name,
				species: pet.species,
				breed: pet.breed
			});
		} catch (err) {
			logger.error("Owner pet save failed", { error: String(err) });
			toast.error("Échec de l'enregistrement. Votre saisie est conservée, réessayez.");
		}
		setSaving(false);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-heading text-2xl font-bold",
				children: "Les animaux"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HintBubble, { children: "Chaque animal a sa fiche. Plus vous êtes précis, plus le gardien sera préparé, et rassuré." }),
			pets.map((pet) => {
				const isOpen = expandedId === pet.id;
				const detailId = `pet-detail-${pet.id}`;
				const speciesLabel = petSpeciesLabel(pet.species);
				const summary = `${pet.name}, ${speciesLabel}${pet.breed ? `, ${pet.breed}` : ""}`;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-muted/30 rounded-lg border border-border overflow-hidden",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-x-3 gap-y-2 p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setExpandedId(isOpen ? null : pet.id),
							"aria-expanded": isOpen,
							"aria-controls": detailId,
							"aria-label": `${summary}. ${isOpen ? "Masquer le détail" : "Afficher le détail"}`,
							className: "flex-1 min-w-[180px] flex items-center gap-3 text-left rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
							children: [
								pet.photo_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: avatarImageUrl(pet.photo_url, 48),
									alt: "",
									className: "w-12 h-12 rounded-lg object-cover cursor-pointer hover:ring-2 ring-primary transition-all",
									onClick: (e) => {
										e.stopPropagation();
										setLightboxUrl(pet.photo_url);
									}
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1 min-w-0",
									"aria-hidden": "true",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold",
										children: pet.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-sm text-muted-foreground ml-2",
										children: [speciesLabel, pet.breed ? `, ${pet.breed}` : ""]
									})]
								}),
								isOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, { className: "w-4 h-4 shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "w-4 h-4 shrink-0" })
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3 shrink-0",
							children: [pet.breed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BreedEditorialLink, {
								species: pet.species,
								breed: pet.breed,
								label: "Fiche race"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								variant: "outline",
								size: "sm",
								onClick: () => startEdit(pet),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "w-3 h-3 mr-1" }), " Modifier"]
							})]
						})]
					}), isOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						id: detailId,
						className: "px-4 pb-4 space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex gap-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								variant: "outline",
								size: "sm",
								onClick: () => pet.id && onRemovePet(pet.id),
								className: "text-destructive hover:text-destructive",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3 h-3 mr-1" }), " Supprimer"]
							})
						}), pet.breed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BreedProfileCard, {
							species: pet.species,
							breed: pet.breed,
							ownerNote: pet.id && pet.id in noteDraft ? noteDraft[pet.id] : pet.owner_breed_note,
							editable: true,
							onNoteChange: (note) => handleNoteChange(pet, note)
						})]
					})]
				}, pet.id);
			}),
			editingPet ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				ref: editFormRef,
				className: "bg-card rounded-lg border border-primary/30 p-5 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-heading text-lg font-semibold",
							children: isNew ? "Nouvel animal" : `Modifier ${editingPet.name}`
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DraftStatus, {
							state: draftState,
							savedAt: draftSavedAt
						})]
					}),
					draftRestored && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground bg-muted/50 rounded-lg px-3 py-2",
						role: "status",
						children: "Nous avons retrouvé votre saisie en cours et l'avons restaurée. Pensez à enregistrer."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Votre saisie est conservée sur cet appareil, vous pouvez quitter la page, la rafraîchir, coller un texte depuis un autre logiciel, puis revenir."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Photo" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-4",
							children: [editingPet.photo_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: avatarImageUrl(editingPet.photo_url, 80),
								alt: "",
								className: "w-20 h-20 rounded-xl object-cover border border-border cursor-pointer hover:ring-2 ring-primary transition-all",
								onClick: () => setLightboxUrl(editingPet.photo_url)
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-20 h-20 rounded-xl bg-muted flex items-center justify-center border border-dashed border-border",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-6 h-6 text-muted-foreground" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										type: "button",
										variant: "outline",
										size: "sm",
										disabled: uploading,
										onClick: () => fileInputRef.current?.click(),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-3 h-3 mr-1" }), uploading ? "Upload..." : editingPet.photo_url ? "Changer la photo" : "Ajouter une photo"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										ref: fileInputRef,
										type: "file",
										accept: "image/*",
										className: "hidden",
										onChange: (e) => e.target.files?.[0] && handlePhotoUpload(e.target.files[0])
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: "Max 5 Mo"
									})
								]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Espèce" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
								value: editingPet.species,
								onValueChange: (v) => setEditingPet({
									...editingPet,
									species: v
								}),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
									className: "rounded-lg h-10",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: SPECIES.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: s.value,
									children: s.label
								}, s.value)) })]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Race" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BreedAutocompleteInput, {
								species: editingPet.species,
								value: editingPet.breed,
								onChange: (v) => setEditingPet({
									...editingPet,
									breed: v
								}),
								onPaste: makePlainTextPasteHandler((v) => setEditingPet({
									...editingPet,
									breed: v
								})),
								className: "rounded-lg h-10",
								maxLength: 100
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Nom" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: editingPet.name,
								onChange: (e) => setEditingPet({
									...editingPet,
									name: e.target.value
								}),
								onPaste: makePlainTextPasteHandler((v) => setEditingPet({
									...editingPet,
									name: v
								})),
								className: "rounded-lg h-10",
								maxLength: 50
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Âge" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "number",
								value: editingPet.age ?? "",
								onChange: (e) => setEditingPet({
									...editingPet,
									age: e.target.value ? Number(e.target.value) : null
								}),
								className: "rounded-lg h-10",
								min: 0,
								max: 50
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Caractère" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							value: editingPet.character,
							onChange: (e) => setEditingPet({
								...editingPet,
								character: e.target.value
							}),
							onPaste: makePlainTextPasteHandler((v) => setEditingPet({
								...editingPet,
								character: v
							})),
							placeholder: "Joueur, câlin, timide, indépendant...",
							className: "rounded-lg h-10",
							maxLength: 200
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Peut rester seul" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
								value: editingPet.alone_duration ?? void 0,
								onValueChange: (v) => setEditingPet({
									...editingPet,
									alone_duration: v
								}),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
									className: "rounded-lg h-10",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Non précisé" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: ALONE.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: a.value,
									children: a.label
								}, a.value)) })]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Balade quotidienne" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
								value: editingPet.walk_duration ?? void 0,
								onValueChange: (v) => setEditingPet({
									...editingPet,
									walk_duration: v
								}),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
									className: "rounded-lg h-10",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Non précisé" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: WALK.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: w.value,
									children: w.label
								}, w.value)) })]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Niveau d'activité" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: editingPet.activity_level ?? void 0,
							onValueChange: (v) => setEditingPet({
								...editingPet,
								activity_level: v
							}),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
								className: "rounded-lg h-10",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Non précisé" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: ACTIVITY.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: a.value,
								children: a.label
							}, a.value)) })]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Médication" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							value: editingPet.medication,
							onChange: (e) => setEditingPet({
								...editingPet,
								medication: e.target.value
							}),
							onPaste: makePlainTextPasteHandler((v) => setEditingPet({
								...editingPet,
								medication: v
							})),
							placeholder: "Aucune, ou détaillez la fréquence et le dosage",
							className: "rounded-lg h-10",
							maxLength: 500
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Alimentation" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							value: editingPet.food,
							onChange: (e) => setEditingPet({
								...editingPet,
								food: e.target.value
							}),
							onPaste: makePlainTextPasteHandler((v) => setEditingPet({
								...editingPet,
								food: v
							})),
							placeholder: "Type de nourriture, fréquence, quantité, habitudes",
							className: "rounded-lg",
							maxLength: 1e3
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Besoins spéciaux" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							value: editingPet.special_needs,
							onChange: (e) => setEditingPet({
								...editingPet,
								special_needs: e.target.value
							}),
							onPaste: makePlainTextPasteHandler((v) => setEditingPet({
								...editingPet,
								special_needs: v
							})),
							placeholder: "Peurs, habitudes particulières, consignes spécifiques",
							className: "rounded-lg",
							maxLength: 1e3
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							onClick: handleSave,
							disabled: saving || !editingPet.name.trim(),
							children: saving ? "Enregistrement..." : "Enregistrer"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							onClick: () => {
								discardDraft(editingPet, isNew);
								setEditingPet(null);
							},
							children: "Annuler"
						})]
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "button",
				variant: "outline",
				onClick: startNew,
				className: "w-full",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4 mr-2" }), " Ajouter un animal"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: !!lightboxUrl,
				onOpenChange: () => setLightboxUrl(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-2xl p-2 bg-background/95 backdrop-blur",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
							className: "sr-only",
							children: "Photo de l'animal en plein écran"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
							className: "sr-only",
							children: "Aperçu agrandi de la photo de l'animal."
						}),
						lightboxUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: storageImageUrl(lightboxUrl, {
								width: 1200,
								height: 1200,
								resize: "contain"
							}),
							alt: "Photo animal",
							className: "w-full h-auto max-h-[80vh] object-contain rounded-lg"
						})
					]
				})
			})
		]
	});
};
var SITTER_TYPES = IDEAL_SITTER_SCORED_OPTIONS;
var SITTER_SITUATIONS = IDEAL_SITTER_DESCRIPTIVE_OPTIONS;
var PRESENCE = PRESENCE_EXPECTED_OPTIONS;
var VISITS = [
	"Oui librement",
	"Oui ponctuellement",
	"Non"
];
var OVERNIGHT = [
	"Oui conjoint/ami",
	"À discuter",
	"Non"
];
var SPACES = [
	"Piscine",
	"BBQ",
	"Jardin",
	"Cuisine complète",
	"Buanderie"
];
var SMOKER = ["Oui dehors uniquement", "Non"];
var MEETING_OPTIONS = [
	"Obligatoire pour moi",
	"Fortement souhaitée",
	"Selon disponibilités",
	"Non nécessaire"
];
var NEWS_OPTIONS = [
	"Chaque jour",
	"Tous les 2-3 jours",
	"En cas d'imprévu uniquement",
	"Je fais confiance, pas de contrainte"
];
var OwnerStepRules = ({ data, onChange }) => {
	const uid = (0, import_react.useId)();
	const meetingId = `${uid}-meeting`;
	const newsId = `${uid}-news`;
	const sitterTypesId = `${uid}-sitter-types`;
	const sitterSituationId = `${uid}-sitter-situation`;
	const ambianceId = `${uid}-ambiance`;
	const environmentId = `${uid}-environment`;
	const presenceId = `${uid}-presence`;
	const experienceRequiredId = `${uid}-experience-required`;
	const expectationsId = `${uid}-expectations`;
	const visitsId = `${uid}-visits`;
	const overnightId = `${uid}-overnight`;
	const spacesId = `${uid}-spaces`;
	const smokerId = `${uid}-smoker`;
	const rulesNotesId = `${uid}-rules-notes`;
	const handleAmbianceChange = (v) => {
		const r = resolveAmbianceConflicts(v);
		if (r.removed.length > 0) toast.info(`« ${r.removed.join(" », « ")} » retiré${r.removed.length > 1 ? "s" : ""} : ambiance opposée à votre dernier choix.`);
		onChange({ home_ambiance: r.value });
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-heading text-2xl font-bold",
				children: "Attentes & règles"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MatchingExplainer, {
				role: "owner",
				variant: "inline"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						id: meetingId,
						className: "text-sm font-medium",
						children: "Rencontre avant la garde"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground mb-3",
						children: "Dans le house-sitting, une rencontre physique avant la garde est fortement recommandée. Elle permet aux animaux de s'habituer au gardien et d'établir la confiance."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipSelect, {
						ariaLabelledBy: meetingId,
						options: MEETING_OPTIONS,
						selected: data.meeting_preference,
						onChange: (v) => onChange({ meeting_preference: v })
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						id: newsId,
						className: "text-sm font-medium",
						children: "Nouvelles pendant la garde"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground mb-3",
						children: "À quelle fréquence souhaitez-vous recevoir des nouvelles (photos, messages) de votre gardien ?"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioChipGroup, {
						ariaLabelledBy: newsId,
						options: NEWS_OPTIONS,
						value: data.news_frequency || "",
						onChange: (v) => onChange({ news_frequency: v })
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-heading text-lg font-semibold",
				children: "Attentes envers le gardien"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						id: sitterTypesId,
						children: "Profil de gardien privilégié"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Contribue à votre score d'affinité avec les gardiens."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipSelect, {
						ariaLabelledBy: sitterTypesId,
						options: SITTER_TYPES,
						selected: data.preferred_sitter_types,
						onChange: (v) => onChange({ preferred_sitter_types: v })
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						id: sitterSituationId,
						children: "Situation recherchée"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Affiché sur votre fiche pour que les gardiens se reconnaissent, sans effet sur le score d'affinité."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipSelect, {
						ariaLabelledBy: sitterSituationId,
						options: SITTER_SITUATIONS,
						selected: data.preferred_sitter_types,
						onChange: (v) => onChange({ preferred_sitter_types: v })
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						id: ambianceId,
						children: "Ambiance du foyer"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Contribue à votre score d'affinité avec les gardiens. « Sportif outdoor » est exclusif avec « Calme et posé » et « Cocon casanier »."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipSelect, {
						ariaLabelledBy: ambianceId,
						options: HOME_AMBIANCE_SCORED_OPTIONS,
						selected: data.home_ambiance,
						onChange: handleAmbianceChange
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						id: environmentId,
						children: "Environnement"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Pour que les gardiens se projettent : affiché sur votre fiche, sans effet sur le score d'affinité."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipSelect, {
						ariaLabelledBy: environmentId,
						options: HOME_AMBIANCE_ENVIRONMENT_OPTIONS,
						selected: data.home_ambiance,
						onChange: handleAmbianceChange
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: presenceId,
					children: "Présence attendue"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
					value: data.presence_expected,
					onValueChange: (v) => onChange({ presence_expected: v }),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
						id: presenceId,
						className: "rounded-lg h-12",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Choisir" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: PRESENCE.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
						value: p,
						children: presenceExpectedLabel(p)
					}, p)) })]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between py-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: experienceRequiredId,
					className: "flex-1 pr-4",
					children: "Le gardien doit-il avoir de l'expérience avec ce type d'animal ?"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
					id: experienceRequiredId,
					checked: data.experience_required,
					onCheckedChange: (v) => onChange({ experience_required: v })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: expectationsId,
						children: "Attentes spécifiques"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AiSuggestButton, {
						field: "specific_expectations",
						currentValue: data.specific_expectations,
						onSuggestion: (text) => onChange({ specific_expectations: text })
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					id: expectationsId,
					value: data.specific_expectations,
					onChange: (e) => onChange({ specific_expectations: e.target.value }),
					placeholder: "Arrosage, courrier, entretien jardin, ménage... tout ce qui est en plus de la garde",
					className: "rounded-lg min-h-[80px]",
					maxLength: 2e3
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-heading text-lg font-semibold mt-4",
				children: "Règles de la maison"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: visitsId,
					children: "Visites autorisées"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
					value: data.visits_allowed,
					onValueChange: (v) => onChange({ visits_allowed: v }),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
						id: visitsId,
						className: "rounded-lg h-12",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Choisir" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: VISITS.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
						value: v,
						children: v
					}, v)) })]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: overnightId,
					children: "Invité à dormir autorisé"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
					value: data.overnight_guest,
					onValueChange: (v) => onChange({ overnight_guest: v }),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
						id: overnightId,
						className: "rounded-lg h-12",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Choisir" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: OVERNIGHT.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
						value: o,
						children: o
					}, o)) })]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					id: spacesId,
					children: "Utilisation des espaces"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipSelect, {
					ariaLabelledBy: spacesId,
					options: SPACES,
					selected: data.space_usage,
					onChange: (v) => onChange({ space_usage: v })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: smokerId,
					children: "Fumeur accepté"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
					value: data.smoker_accepted,
					onValueChange: (v) => onChange({ smoker_accepted: v }),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
						id: smokerId,
						className: "rounded-lg h-12",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Choisir" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: SMOKER.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
						value: s,
						children: s
					}, s)) })]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: rulesNotesId,
							children: "Précisions règles de vie"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AiSuggestButton, {
							field: "rules_notes",
							currentValue: data.rules_notes,
							onSuggestion: (text) => onChange({ rules_notes: text })
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						id: rulesNotesId,
						value: data.rules_notes,
						onChange: (e) => onChange({ rules_notes: e.target.value }),
						placeholder: "Nuancez ici, ex : un BBQ entre amis OK, pas de soirée de groupe",
						className: "rounded-lg min-h-[80px]",
						maxLength: 2e3
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HintBubble, { children: "Soyez clair dès le départ, ça évite 90% des malentendus. Les gardiens préfèrent savoir à quoi s'attendre." })
				]
			})
		]
	});
};
var HANDOVER = [
	"La veille avec nuit commune",
	"Le jour du départ",
	"À distance, clés chez une personne de confiance ou boîte à clé"
];
var FORMAT = [
	"Photos + texte court",
	"Simple message texte",
	"Appel vidéo ponctuel"
];
var TIME = [
	"Matin",
	"Soir",
	"Pas de préférence"
];
var OwnerStepCommunication = ({ data, onChange }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "space-y-6",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-heading text-2xl font-bold",
			children: "Accueil & communication"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "font-heading text-lg font-semibold",
			children: "Comment j'aime accueillir"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Passage de relais" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
				value: data.handover_preference,
				onValueChange: (v) => onChange({ handover_preference: v }),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
					className: "rounded-lg h-12",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Choisir" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: HANDOVER.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
					value: h,
					children: h
				}, h)) })]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Précisions accueil" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AiSuggestButton, {
					field: "welcome_notes",
					currentValue: data.welcome_notes,
					onSuggestion: (text) => onChange({ welcome_notes: text })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
				value: data.welcome_notes,
				onChange: (e) => onChange({ welcome_notes: e.target.value }),
				placeholder: "Ex : On aime bien inviter le gardien à dîner quelques jours avant pour se connaître et présenter les animaux",
				className: "rounded-lg min-h-[80px]",
				maxLength: 2e3
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "font-heading text-lg font-semibold mt-4",
			children: "Pendant la garde, communication"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Format souhaité" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipSelect, {
				options: FORMAT,
				selected: data.news_format,
				onChange: (v) => onChange({ news_format: v })
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Moment privilégié" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
				value: data.preferred_time,
				onValueChange: (v) => onChange({ preferred_time: v }),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
					className: "rounded-lg h-12",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Choisir" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: TIME.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
					value: t,
					children: t
				}, t)) })]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Précisions" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AiSuggestButton, {
						field: "communication_notes",
						currentValue: data.communication_notes,
						onSuggestion: (text) => onChange({ communication_notes: text })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					value: data.communication_notes,
					onChange: (e) => onChange({ communication_notes: e.target.value }),
					placeholder: "Ex : On adore recevoir des photos en balade, pas besoin de roman !",
					className: "rounded-lg min-h-[80px]",
					maxLength: 1e3
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HintBubble, { children: "Chaque propriétaire est différent. Certains veulent des photos tous les jours, d'autres juste un message si problème. Soyez clair, le gardien s'adaptera." })
			]
		})
	]
});
function nextCoverAfterRemoval(photos, removedId) {
	const removed = photos.find((p) => p.id === removedId);
	if (!removed) return null;
	const rest = photos.filter((p) => p.id !== removedId && p.photo_url !== removed.photo_url);
	if (rest.length === 0) return null;
	const sorted = [...rest].sort((a, b) => a.position - b.position || a.created_at.localeCompare(b.created_at));
	return sorted.find((p) => p.position > removed.position || p.position === removed.position && p.created_at > removed.created_at) ?? sorted[0];
}
/** Message de confirmation quand la photo est la couverture d'une annonce publiée. */
function publishedCoverWarning(sitTitle, hasReplacement) {
	return `Cette photo est la couverture de votre annonce « ${(sitTitle || "").trim() || "sans titre"} ». Elle sera remplacée par ${hasReplacement ? "la photo suivante" : "aucune photo"}.`;
}
/** Chemin de stockage dans le compartiment property-photos, ou null. */
function propertyPhotoStoragePath(url) {
	const idx = url?.indexOf("/property-photos/") ?? -1;
	if (!url || idx < 0) return null;
	return decodeURIComponent(url.slice(idx + 17).split("?")[0]);
}
var EXAMPLES = [
	{
		src: "/assets/photo-tip-light-DuFD7H-6.jpg",
		title: "Une pièce de vie lumineuse",
		desc: "Photographiez en pleine journée, fenêtres dégagées. La lumière naturelle change tout."
	},
	{
		src: "/assets/photo-tip-pet-CWgPqloK.jpg",
		title: "Votre animal dans son quotidien",
		desc: "Un instant naturel (panier, jeu, câlin) crée un lien immédiat avec le futur gardien."
	},
	{
		src: "/assets/photo-tip-garden-DFEaJ_-S.jpg",
		title: "Le jardin ou la terrasse",
		desc: "Mettez en valeur les extérieurs : c'est souvent un argument décisif."
	},
	{
		src: "/assets/photo-tip-bedroom-CsIwJUdm.jpg",
		title: "La chambre du gardien",
		desc: "Lit fait, linge propre, espace rangé. Le gardien doit se projeter chez vous."
	}
];
var PhotoExamplesDialog = () => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
		asChild: true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			type: "button",
			variant: "outline",
			size: "sm",
			children: "Voir des exemples de photos qui marchent"
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
		className: "max-w-3xl max-h-[90vh] overflow-y-auto",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
				className: "font-heading",
				children: "Les photos qui attirent les gardiens"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Inspirez-vous de ces exemples pour mettre votre logement en valeur et recevoir des candidatures plus rapidement." })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2",
				children: EXAMPLES.map((ex) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-xl overflow-hidden border border-border aspect-[3/2]",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: ex.src,
							alt: ex.title,
							width: 768,
							height: 512,
							loading: "lazy",
							className: "w-full h-full object-cover"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-heading font-semibold text-sm",
						children: ex.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: ex.desc
					})] })]
				}, ex.title))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 rounded-xl bg-muted p-4 text-sm text-muted-foreground space-y-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-medium text-foreground",
					children: "À éviter"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "list-disc pl-5 space-y-0.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Photos sombres, floues ou prises de nuit avec flash." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Pièces en désordre, vaisselle apparente, lit défait." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Captures d'écran ou photos issues d'autres sites." })
					]
				})]
			})
		]
	})] });
};
/**
* Encart de conseils affiché au-dessus des zones d'upload de photos
* (logement + galerie). Vouvoiement, pas d'icônes Lucide décoratives.
*/
var PhotoTipsAlert = () => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border border-primary/30 bg-primary/5 p-4 space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-heading font-semibold text-sm text-foreground",
				children: "Soignez vos photos, c'est ce qui déclenche les candidatures"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Des photos lumineuses et chaleureuses permettent de trouver un gardien beaucoup plus vite. Prenez le temps de bien les choisir."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "text-sm text-muted-foreground space-y-1 list-disc pl-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Photographiez en pleine lumière du jour, fenêtres ouvertes." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Rangez avant, un intérieur soigné rassure immédiatement." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Montrez vos animaux dans leur quotidien (panier, jardin, câlins)." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Mettez en avant les commodités : jardin, terrasse, cuisine équipée, WiFi, vue." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Variez les angles : pièces de vie, chambre du gardien, extérieur, quartier." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Évitez les photos sombres, floues, ou prises à la verticale en intérieur étroit." })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pt-1",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhotoExamplesDialog, {})
			})
		]
	});
};
var PHOTO_JOURNEY_STEPS = [
	{
		id: "exterior",
		title: "La maison vue de l'extérieur",
		why: "C'est la première chose qu'on cherche quand on imagine y vivre.",
		hint: "Reculez de quelques pas, prenez la façade en entier.",
		category: "home_life",
		caption: "La maison vue de l'extérieur"
	},
	{
		id: "living",
		title: "Une pièce de vie",
		why: "Le salon, la cuisine, là où la personne passera ses soirées.",
		hint: "Ouvrez les rideaux, photographiez depuis l'angle de la pièce.",
		category: "home_life",
		caption: "Une pièce de vie"
	},
	{
		id: "bedroom",
		title: "La chambre",
		why: "Elle dort chez vous, elle aime savoir où.",
		hint: "Le lit fait, la lumière du jour, rien à ranger d'autre.",
		category: "home_life",
		caption: "La chambre"
	},
	{
		id: "pets",
		title: "Vos animaux",
		why: "Ce sont eux qu'on vient retrouver.",
		hint: "Une photo récente, au niveau de leurs yeux.",
		category: "animals_life",
		caption: "Vos animaux",
		requiresPets: true
	},
	{
		id: "surroundings",
		title: "Les environs",
		why: "Le village, le chemin, la vue. On vient aussi pour ça.",
		hint: "Ce que vous montreriez en premier à quelqu'un qui arrive.",
		category: "neighborhood",
		caption: "Les environs"
	}
];
/** Écrans réellement présentés, selon que le propriétaire a des animaux ou non. */
function getPhotoJourneySteps(hasPets) {
	return PHOTO_JOURNEY_STEPS.filter((s) => s.requiresPets ? hasPets : true);
}
/** Progression affichée, bornée aux écrans présentés. */
function photoJourneyProgress(index, total) {
	if (total <= 0) return 0;
	return Math.round(Math.min(Math.max(index, 0), total) / total * 100);
}
/**
* Parcours photo guidé, cinq écrans, une photo par écran.
* Facultatif de bout en bout : sortie et passage possibles à chaque écran.
*/
var PhotoJourneyDialog = ({ open, onOpenChange, userId, startPosition = 0, onPhotoAdded }) => {
	const [hasPets, setHasPets] = (0, import_react.useState)(false);
	const [phase, setPhase] = (0, import_react.useState)("intro");
	const [index, setIndex] = (0, import_react.useState)(0);
	const [uploading, setUploading] = (0, import_react.useState)(false);
	const [addedCount, setAddedCount] = (0, import_react.useState)(0);
	const inputRef = (0, import_react.useRef)(null);
	const steps = (0, import_react.useMemo)(() => getPhotoJourneySteps(hasPets), [hasPets]);
	const step = steps[index];
	(0, import_react.useEffect)(() => {
		if (!open) return;
		setPhase("intro");
		setIndex(0);
		setAddedCount(0);
		let cancelled = false;
		(async () => {
			const { data } = await supabase.from("properties").select("id, pets(id)").eq("user_id", userId);
			const total = (data ?? []).reduce((n, p) => n + (p.pets?.length ?? 0), 0);
			if (!cancelled) setHasPets(total > 0);
		})();
		return () => {
			cancelled = true;
		};
	}, [open, userId]);
	const advance = () => {
		if (index + 1 >= steps.length) setPhase("done");
		else setIndex((i) => i + 1);
	};
	const handleFile = async (file) => {
		if (!step) return;
		setUploading(true);
		try {
			await uploadOwnerPhoto({
				userId,
				file,
				category: step.category,
				caption: step.caption,
				position: startPosition + addedCount
			});
			setAddedCount((c) => c + 1);
			onPhotoAdded?.();
			window.dispatchEvent(new Event("owner-gallery:changed"));
			advance();
		} catch (e) {
			const message = e instanceof Error ? e.message : "Réessayez dans un instant.";
			toast.error("Photo non ajoutée", { description: message });
		} finally {
			setUploading(false);
			if (inputRef.current) inputRef.current.value = "";
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-lg",
			children: [
				phase === "intro" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
							className: "font-heading text-2xl",
							children: "Cinq photos de votre maison"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
							className: "text-base leading-relaxed text-foreground",
							children: "On vient prendre soin de vos animaux. On vient aussi vivre chez vous quelques jours, comme vous y vivez. Quelqu'un qui voit votre maison, votre quartier et vos habitudes sait s'il s'y sent bien. C'est comme ça que vous recevez des candidatures qui vous ressemblent, au lieu de candidatures au hasard."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Chaque écran est facultatif : vous pouvez en passer un ou sortir quand vous voulez."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								className: "min-h-11",
								onClick: () => onOpenChange(false),
								children: "Plus tard"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								className: "min-h-11",
								onClick: () => setPhase("steps"),
								children: "Commencer"
							})]
						})
					]
				}),
				phase === "steps" && step && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs uppercase tracking-[0.18em] text-muted-foreground",
								children: [
									"Photo ",
									index + 1,
									" sur ",
									steps.length
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Progress, {
								value: photoJourneyProgress(index, steps.length),
								className: "h-1.5"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
									className: "font-heading text-2xl",
									children: step.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
									className: "text-base text-foreground",
									children: step.why
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground",
									children: step.hint
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							ref: inputRef,
							type: "file",
							accept: "image/*",
							className: "sr-only",
							onChange: (e) => {
								const f = e.target.files?.[0];
								if (f) handleFile(f);
							}
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "button",
							className: "w-full min-h-12 gap-2",
							disabled: uploading,
							onClick: () => inputRef.current?.click(),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CloudUpload, {
								className: "h-4 w-4",
								"aria-hidden": "true"
							}), uploading ? "Envoi en cours…" : "Choisir cette photo"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								className: "min-h-11",
								disabled: uploading,
								onClick: advance,
								children: "Passer cet écran"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "ghost",
								className: "min-h-11 gap-2",
								disabled: uploading,
								onClick: () => onOpenChange(false),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
									className: "h-4 w-4",
									"aria-hidden": "true"
								}), "Sortir"]
							})]
						})
					]
				}),
				phase === "done" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-5 text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
								className: "h-6 w-6 text-primary",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
							className: "font-heading text-2xl",
							children: addedCount > 0 ? "C'est en ligne" : "Parcours terminé"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
							className: "text-base text-foreground",
							children: addedCount > 0 ? `${addedCount} photo${addedCount > 1 ? "s" : ""} rejoignent votre galerie et vos annonces. Vous pouvez les réordonner à tout moment.` : "Vous pourrez ajouter vos photos quand vous voulez, votre annonce reste ouverte."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							className: "w-full min-h-12",
							onClick: () => onOpenChange(false),
							children: "Fermer"
						})
					]
				})
			]
		})
	});
};
var ISSUE_LABELS = {
	flou: "Image floue",
	sombre: "Trop sombre",
	surexposée: "Surexposée",
	trop_loin: "Sujet trop éloigné",
	cadrage_serré: "Cadrage trop serré",
	désordre: "Désordre visible",
	vide: "Pièce vide / sans vie",
	mauvaise_perspective: "Perspective déformée",
	basse_résolution: "Résolution faible",
	hors_sujet: "Hors sujet"
};
var PhotoQualityChecker = ({ photos }) => {
	const { toast } = useToast();
	const [open, setOpen] = (0, import_react.useState)(false);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [results, setResults] = (0, import_react.useState)([]);
	const runAnalysis = async () => {
		if (!photos.length) {
			toast({
				title: "Aucune photo à analyser",
				variant: "destructive"
			});
			return;
		}
		setOpen(true);
		setLoading(true);
		const init = photos.map((url) => ({ url }));
		setResults(init);
		const updated = [...init];
		for (let i = 0; i < photos.length; i++) {
			try {
				const { data, error } = await supabase.functions.invoke("analyze-photo-quality", { body: {
					imageUrl: photos[i],
					persist: true
				} });
				if (error) throw error;
				if (data?.error) throw new Error(data.error);
				updated[i] = {
					url: photos[i],
					result: data
				};
			} catch (e) {
				updated[i] = {
					url: photos[i],
					error: e instanceof Error ? e.message : "Erreur"
				};
			}
			setResults([...updated]);
		}
		setLoading(false);
	};
	const verdictColor = (v) => {
		switch (v) {
			case "excellent": return "text-success";
			case "bon": return "text-success";
			case "moyen": return "text-warning";
			case "faible": return "text-destructive";
			default: return "text-muted-foreground";
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
		type: "button",
		variant: "outline",
		size: "sm",
		onClick: runAnalysis,
		disabled: !photos.length,
		children: "Évaluer la qualité de mes photos"
	}), open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4",
		onClick: () => !loading && setOpen(false),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-card rounded-2xl border border-border max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4",
			onClick: (e) => e.stopPropagation(),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-heading font-bold text-lg",
						children: "Évaluation de vos photos"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Analyse automatique : luminosité, netteté, cadrage, mise en valeur."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setOpen(false),
						disabled: loading,
						className: "text-muted-foreground hover:text-foreground",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-3",
					children: results.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-3 p-3 rounded-xl border border-border",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: r.url,
							alt: "",
							className: "w-20 h-20 rounded-lg object-cover flex-shrink-0"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 min-w-0 space-y-1.5",
							children: [
								!r.result && !r.error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 text-sm text-muted-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-3.5 w-3.5 animate-spin" }), "Analyse en cours…"]
								}),
								r.error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-destructive",
									children: r.error
								}),
								r.result && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: `font-heading font-bold text-base ${verdictColor(r.result.verdict)}`,
											children: [r.result.score, "/100"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `text-xs font-medium uppercase tracking-wide ${verdictColor(r.result.verdict)}`,
											children: r.result.verdict
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Progress, {
										value: r.result.score,
										className: "h-1.5"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-foreground",
										children: r.result.summary
									}),
									r.result.issues.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex flex-wrap gap-1 pt-0.5",
										children: r.result.issues.map((iss) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "px-2 py-0.5 rounded-full bg-destructive/10 text-destructive text-[11px] font-medium",
											children: ISSUE_LABELS[iss] ?? iss
										}, iss))
									}),
									r.result.suggestions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "text-xs text-muted-foreground space-y-0.5 list-disc pl-4 pt-1",
										children: r.result.suggestions.map((s, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: s }, idx))
									})
								] })
							]
						})]
					}, i))
				}),
				!loading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: () => setOpen(false),
					variant: "outline",
					className: "w-full",
					children: "Fermer"
				})
			]
		})
	})] });
};
var CATEGORIES = [
	{
		value: "home_life",
		label: "La vie à la maison"
	},
	{
		value: "animals_life",
		label: "Vos animaux au quotidien"
	},
	{
		value: "garden",
		label: "Le jardin / extérieur"
	},
	{
		value: "neighborhood",
		label: "Le quartier"
	},
	{
		value: "seasonal",
		label: "Au fil des saisons"
	}
];
var SEASONS = [
	{
		value: "printemps",
		label: "Printemps"
	},
	{
		value: "été",
		label: "Été"
	},
	{
		value: "automne",
		label: "Automne"
	},
	{
		value: "hiver",
		label: "Hiver"
	}
];
var MAX_PHOTOS = 30;
var SortablePhoto = ({ photo, onDelete, onEditCaption, onSetAsMain }) => {
	const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: photo.id });
	const [editing, setEditing] = (0, import_react.useState)(false);
	const [draftCaption, setDraftCaption] = (0, import_react.useState)(photo.caption);
	const style = {
		transform: CSS.Transform.toString(transform),
		transition,
		opacity: isDragging ? .4 : 1
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: setNodeRef,
		style,
		className: "group relative rounded-xl overflow-hidden aspect-square bg-muted",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: storageImageUrl(photo.photo_url, {
					width: 306,
					height: 306
				}),
				alt: photo.caption,
				className: "w-full h-full object-cover"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				...attributes,
				...listeners,
				className: `absolute top-2 left-2 p-1.5 rounded-md bg-black/60 text-white cursor-grab active:cursor-grabbing touch-none ${HOVER_REVEAL}`,
				"aria-label": "Déplacer la photo",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GripVertical, { className: "h-3.5 w-3.5" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `absolute top-2 right-2 flex gap-1 ${HOVER_REVEAL}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => onSetAsMain(photo),
					className: "p-1.5 rounded-md bg-black/60 text-white hover:bg-primary",
					"aria-label": "Définir comme photo principale",
					title: "Définir comme photo principale",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "h-3.5 w-3.5" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => onDelete(photo.id),
					className: "p-1.5 rounded-md bg-black/60 text-white hover:bg-destructive",
					"aria-label": "Supprimer la photo",
					title: "Supprimer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3.5 w-3.5" })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-2",
				children: editing ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							value: draftCaption,
							onChange: (e) => setDraftCaption(e.target.value),
							maxLength: 200,
							className: "h-7 text-xs bg-background/90",
							autoFocus: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								onEditCaption(photo.id, draftCaption.trim());
								setEditing(false);
							},
							className: "p-1 rounded bg-primary text-primary-foreground",
							"aria-label": "Valider",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3 w-3" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								setDraftCaption(photo.caption);
								setEditing(false);
							},
							className: "p-1 rounded bg-background text-foreground",
							"aria-label": "Annuler",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-3 w-3" })
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-end justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-white text-xs line-clamp-2 flex-1",
						children: photo.caption || /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "italic opacity-70",
							children: "Sans légende"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setEditing(true),
						className: `p-1 rounded bg-black/60 text-white ${HOVER_REVEAL}`,
						"aria-label": "Modifier la légende",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "h-3 w-3" })
					})]
				})
			})
		]
	});
};
var OwnerGallery = () => {
	const { user } = useAuth();
	const { toast } = useToast();
	const [searchParams] = useSearchParams();
	const fromSitId = searchParams.get("from")?.startsWith("sit:") ? searchParams.get("from").slice(4) : null;
	const fileRef = (0, import_react.useRef)(null);
	const [photos, setPhotos] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [uploading, setUploading] = (0, import_react.useState)(false);
	const [isDraggingFile, setIsDraggingFile] = (0, import_react.useState)(false);
	const [defaultCategory, setDefaultCategory] = (0, import_react.useState)("home_life");
	const [defaultSeason, setDefaultSeason] = (0, import_react.useState)("");
	const [journeyOpen, setJourneyOpen] = (0, import_react.useState)(false);
	const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
	const loadPhotos = (0, import_react.useCallback)(async () => {
		if (!user) return;
		const { data } = await supabase.from("owner_gallery").select("*").eq("user_id", user.id).order("position", { ascending: true }).order("created_at", { ascending: false });
		setPhotos(data || []);
		setLoading(false);
	}, [user]);
	(0, import_react.useEffect)(() => {
		loadPhotos();
	}, [loadPhotos]);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		let cancelled = false;
		(async () => {
			const updated = await backfillOwnerGalleryDimensions(user.id);
			if (!cancelled && updated > 0) loadPhotos();
		})();
		return () => {
			cancelled = true;
		};
	}, [user, loadPhotos]);
	const uploadFiles = async (files) => {
		if (!user || files.length === 0) return;
		const remaining = MAX_PHOTOS - photos.length;
		if (remaining <= 0) {
			toast({
				variant: "destructive",
				title: "Limite atteinte",
				description: `Maximum ${MAX_PHOTOS} photos.`
			});
			return;
		}
		const toUpload = files.slice(0, remaining);
		if (files.length > remaining) toast({
			title: "Limite atteinte",
			description: `Seulement ${remaining} photo(s) ajoutée(s) sur ${files.length}.`
		});
		setUploading(true);
		let successCount = 0;
		let nextPosition = (photos[photos.length - 1]?.position ?? -1) + 1;
		for (const f of toUpload) try {
			const compressed = await compressImageFile(f, 5, 1200);
			const dims = await getImageDimensions(compressed);
			const ext = (compressed.name.split(".").pop() || "jpg").toLowerCase();
			const path = `${user.id}/owner-gallery/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
			const { error: uploadErr } = await supabase.storage.from("property-photos").upload(path, compressed);
			if (uploadErr) throw uploadErr;
			const { data: urlData } = supabase.storage.from("property-photos").getPublicUrl(path);
			const { error: insertErr } = await supabase.from("owner_gallery").insert({
				user_id: user.id,
				photo_url: urlData.publicUrl,
				caption: "",
				category: defaultCategory,
				season: defaultSeason || null,
				position: nextPosition,
				width: dims.width || null,
				height: dims.height || null
			});
			if (insertErr) throw insertErr;
			analyzeHomePhoto(user.id, urlData.publicUrl);
			nextPosition += 1;
			successCount += 1;
		} catch (err) {
			toast({
				variant: "destructive",
				title: "Erreur sur une photo",
				description: err?.message || "Upload impossible"
			});
		}
		setUploading(false);
		if (successCount > 0) {
			toast({ title: successCount === 1 ? "Photo ajoutée" : `${successCount} photos ajoutées` });
			await loadPhotos();
			window.dispatchEvent(new Event("owner-gallery:changed"));
		}
	};
	const handleFileInput = (e) => {
		const files = Array.from(e.target.files || []);
		if (files.length > 0) uploadFiles(files);
		if (fileRef.current) fileRef.current.value = "";
	};
	const handleDrop = (e) => {
		e.preventDefault();
		setIsDraggingFile(false);
		const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith("image/"));
		if (files.length > 0) uploadFiles(files);
	};
	const [pendingDelete, setPendingDelete] = (0, import_react.useState)(null);
	const handleDelete = async (id) => {
		if (!user) return;
		const target = photos.find((p) => p.id === id);
		if (!target) return;
		const { data: covered } = await supabase.from("sits").select("title").eq("user_id", user.id).eq("status", "published").eq("cover_photo_url", target.photo_url);
		const rows = covered ?? [];
		if (rows.length > 0) {
			const hasNext = !!nextCoverAfterRemoval(photos, id);
			setPendingDelete({
				id,
				messages: rows.map((r) => publishedCoverWarning(r.title ?? "", hasNext))
			});
			return;
		}
		await performDelete(id);
	};
	const performDelete = async (id) => {
		const previous = photos;
		const target = photos.find((p) => p.id === id);
		setPhotos((prev) => prev.filter((p) => p.id !== id));
		const { error } = await supabase.from("owner_gallery").delete().eq("id", id);
		if (error) {
			setPhotos(previous);
			toast({
				variant: "destructive",
				title: "Erreur",
				description: "Impossible de supprimer la photo."
			});
			return;
		}
		const path = propertyPhotoStoragePath(target?.photo_url);
		if (target?.photo_url && path) {
			const { data: stillUsed, error: refErr } = await supabase.rpc("owner_photo_still_referenced", { p_url: target.photo_url });
			if (!refErr && stillUsed === false) await supabase.storage.from("property-photos").remove([path]);
		}
		toast({ title: "Photo supprimée" });
		window.dispatchEvent(new Event("owner-gallery:changed"));
	};
	const handleEditCaption = async (id, caption) => {
		const previous = photos;
		setPhotos((prev) => prev.map((p) => p.id === id ? {
			...p,
			caption
		} : p));
		const { error } = await supabase.from("owner_gallery").update({ caption }).eq("id", id);
		if (error) {
			setPhotos(previous);
			toast({
				variant: "destructive",
				title: "Erreur",
				description: "Légende non sauvegardée."
			});
		}
	};
	const handleSetAsMain = async (photo) => {
		if (!user) return;
		const { error } = await supabase.from("profiles").update({ avatar_url: photo.photo_url }).eq("id", user.id);
		if (error) {
			toast({
				variant: "destructive",
				title: "Erreur",
				description: "Impossible de définir cette photo comme principale."
			});
			return;
		}
		toast({ title: "Photo principale mise à jour" });
		window.dispatchEvent(new Event("profile:avatar-changed"));
	};
	const handleDragEnd = async (event) => {
		const { active, over } = event;
		if (!over || active.id === over.id) return;
		const oldIndex = photos.findIndex((p) => p.id === active.id);
		const newIndex = photos.findIndex((p) => p.id === over.id);
		if (oldIndex === -1 || newIndex === -1) return;
		const previous = photos;
		const reordered = arrayMove(photos, oldIndex, newIndex).map((p, i) => ({
			...p,
			position: i
		}));
		setPhotos(reordered);
		const updates = reordered.map((p) => supabase.from("owner_gallery").update({ position: p.position }).eq("id", p.id));
		if ((await Promise.all(updates)).find((r) => r.error)) {
			setPhotos(previous);
			toast({
				variant: "destructive",
				title: "Erreur",
				description: "Réordre non sauvegardé."
			});
		}
	};
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "text-muted-foreground text-sm",
		children: "Chargement..."
	});
	const canAddMore = photos.length < MAX_PHOTOS;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			fromSitId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: `/sits/${fromSitId}/edit`,
				className: "inline-flex items-center gap-2 text-sm text-primary hover:underline",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), " Retour à l'édition de l'annonce"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-start justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-heading text-2xl font-bold",
					children: "Ma galerie"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted-foreground mt-1",
					children: [
						photos.length,
						"/",
						MAX_PHOTOS,
						" photos, Montrez aux gardiens ce qui rend votre maison unique"
					]
				})] }), canAddMore && user && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					className: "min-h-11",
					onClick: () => setJourneyOpen(true),
					children: "Parcours guidé, 5 photos"
				})]
			}),
			user && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhotoJourneyDialog, {
				open: journeyOpen,
				onOpenChange: setJourneyOpen,
				userId: user.id,
				startPosition: (photos[photos.length - 1]?.position ?? -1) + 1,
				onPhotoAdded: loadPhotos
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-2 rounded-lg border border-border bg-muted/40 p-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, { className: "h-4 w-4 text-muted-foreground mt-0.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-muted-foreground",
					children: [
						"Ces photos alimentent ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "toutes vos annonces" }),
						". Glissez-déposez pour les réordonner. La photo de couverture de chaque annonce se choisit ensuite directement depuis l'écran de création ou d'édition de l'annonce concernée. Toutes les modifications sont enregistrées automatiquement."
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhotoTipsAlert, {}),
			photos.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhotoQualityChecker, { photos: photos.map((p) => p.photo_url) }),
			canAddMore && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				onDragOver: (e) => {
					e.preventDefault();
					setIsDraggingFile(true);
				},
				onDragLeave: () => setIsDraggingFile(false),
				onDrop: handleDrop,
				className: `rounded-xl border-2 border-dashed p-6 text-center transition-colors ${isDraggingFile ? "border-primary bg-primary/5" : "border-border bg-muted/20 hover:bg-muted/40"}`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CloudUpload, { className: "h-8 w-8 mx-auto text-muted-foreground mb-2" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm font-medium text-foreground",
						children: [
							"Glissez vos photos ici",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground font-normal",
								children: " ou "
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => fileRef.current?.click(),
								className: "text-primary hover:underline font-medium",
								disabled: uploading,
								children: "parcourez vos fichiers"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground mt-1",
						children: "JPG, PNG ou WEBP, max 5 Mo par photo · plusieurs fichiers acceptés"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						ref: fileRef,
						type: "file",
						accept: "image/*",
						multiple: true,
						className: "hidden",
						onChange: handleFileInput
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-3 mt-4 max-w-md mx-auto text-left",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								className: "text-xs",
								children: "Catégorie par défaut"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
								value: defaultCategory,
								onValueChange: setDefaultCategory,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
									className: "h-9",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: CATEGORIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: c.value,
									children: c.label
								}, c.value)) })]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								className: "text-xs",
								children: "Saison (optionnel)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
								value: defaultSeason || "none",
								onValueChange: (v) => setDefaultSeason(v === "none" ? "" : v),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
									className: "h-9",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "none",
									children: "Aucune"
								}), SEASONS.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: s.value,
									children: s.label
								}, s.value))] })]
							})]
						})]
					}),
					uploading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-primary mt-3",
						children: "Envoi en cours…"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: !!pendingDelete,
				onOpenChange: (o) => {
					if (!o) setPendingDelete(null);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Supprimer cette photo ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-2",
						children: pendingDelete?.messages.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: m }, m))
					})
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Annuler" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					onClick: () => {
						const id = pendingDelete?.id;
						setPendingDelete(null);
						if (id) performDelete(id);
					},
					children: "Supprimer la photo"
				})] })] })
			}),
			photos.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DndContext, {
				sensors,
				collisionDetection: closestCenter,
				onDragEnd: handleDragEnd,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SortableContext, {
					items: photos.map((p) => p.id),
					strategy: rectSortingStrategy,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-2 sm:grid-cols-3 gap-3",
						children: photos.map((photo) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SortablePhoto, {
							photo,
							onDelete: handleDelete,
							onEditCaption: handleEditCaption,
							onSetAsMain: handleSetAsMain
						}, photo.id))
					})
				})
			}),
			!canAddMore && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-lg border border-border bg-muted/40 p-3 text-center text-xs text-muted-foreground",
				children: [
					"Limite de ",
					MAX_PHOTOS,
					" photos atteinte. Supprimez-en pour en ajouter de nouvelles."
				]
			})
		]
	});
};
/**
* Alma Pass 2, Chantier 1
* Bulle dédiée au guide maison génératif : propose à l'owner de générer 2 trames
* (précisions WiFi, repères du quartier). Au clic, appelle `generate-house-guide`
* et remonte les trames au parent via `onDrafts`, qui pré-remplit les seuls
* champs encore vides avec un badge "Brouillon Alma, à personnaliser" et rend
* le nombre de sections remplies (lot GUIDE1, 22/11/2026).
*/
function AlmaHouseGuideAssist({ onDrafts, className }) {
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [generated, setGenerated] = (0, import_react.useState)(false);
	const [filled, setFilled] = (0, import_react.useState)(0);
	const [dismissed, setDismissed] = (0, import_react.useState)(false);
	if (typeof window !== "undefined" && !window.__almaHouseGuideSeen) {
		window.__almaHouseGuideSeen = true;
		trackEvent("alma_house_guide_bubble_seen");
	}
	const handleGenerate = async () => {
		setLoading(true);
		try {
			const { data, error } = await supabase.functions.invoke("generate-house-guide", { body: {} });
			if (error) throw error;
			const raw = data?.drafts;
			if (!raw) throw new Error("Réponse Alma vide");
			const filledCount = onDrafts({
				wifi_info: raw.wifi_info ?? "",
				neighborhood: raw.neighborhood ?? ""
			});
			setGenerated(true);
			setFilled(filledCount);
			trackEvent("alma_house_guide_generated", { metadata: { sections_filled: filledCount } });
			if (filledCount > 0) toast.success("Trames Alma pré-remplies. Relisez et personnalisez chaque section.");
			else toast.info("Vos sections WiFi et Instructions générales sont déjà remplies : vos textes restent en place.");
		} catch (e) {
			const msg = e instanceof Error ? e.message : "Alma n'a pas pu générer les trames.";
			toast.error(msg);
		} finally {
			setLoading(false);
		}
	};
	if (dismissed) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaBubble, {
		audience: "owner",
		variant: "dashboard",
		loading,
		onDismiss: () => setDismissed(true),
		className,
		title: "Le guide maison, ce que vos gardiens consultent le plus",
		actions: !generated ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			size: "sm",
			onClick: handleGenerate,
			disabled: loading,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-3.5 w-3.5 mr-1.5" }), "Générer les 2 trames"]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-xs text-muted-foreground",
			children: filled > 0 ? "Trames pré-remplies dans les sections WiFi et Instructions générales. À relire." : "Vos sections WiFi et Instructions générales sont déjà remplies : vos textes restent en place."
		}),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Je vous propose une trame pour vos précisions WiFi et vos repères du quartier, à partir de votre ville et de votre logement. Vos textes déjà saisis restent en place. Vous relisez et vous ajustez." })
	});
}
/** true si vide (champ facultatif non rempli) ou plausible. */
function isPlausiblePhone(raw) {
	if (raw == null) return true;
	const v = raw.trim();
	if (v === "") return true;
	if (!/^\+?[0-9 .()-]+$/.test(v)) return false;
	const digits = v.replace(/\D/g, "");
	return digits.length >= 8 && digits.length <= 15;
}
var emptyGuide = {
	exact_address: "",
	key_instructions: "",
	access_codes: "",
	wifi_name: "",
	wifi_password: "",
	wifi_instructions: "",
	parking_instructions: "",
	trash_days: "",
	heating_instructions: "",
	appliance_notes: "",
	forbidden_zones: "",
	plants_watering: "",
	mail_instructions: "",
	vet_name: "",
	vet_phone: "",
	vet_address: "",
	neighbor_name: "",
	neighbor_phone: "",
	emergency_contact_name: "",
	emergency_contact_phone: "",
	plumber_phone: "",
	electrician_phone: "",
	detailed_instructions: "",
	owner_message: "",
	published: false
};
var ACCORDION_SECTIONS = [
	{
		id: "access",
		icon: Key,
		title: "Accès & logistique",
		fields: [
			"exact_address",
			"key_instructions",
			"access_codes",
			"wifi_name",
			"wifi_password",
			"wifi_instructions",
			"parking_instructions",
			"trash_days"
		]
	},
	{
		id: "housing",
		icon: House,
		title: "Logement",
		fields: [
			"heating_instructions",
			"appliance_notes",
			"forbidden_zones",
			"plants_watering",
			"mail_instructions"
		]
	},
	{
		id: "emergency",
		icon: TriangleAlert,
		title: "Contacts d'urgence",
		fields: [
			"vet_name",
			"vet_phone",
			"vet_address",
			"neighbor_name",
			"neighbor_phone",
			"emergency_contact_name",
			"emergency_contact_phone",
			"plumber_phone",
			"electrician_phone"
		]
	},
	{
		id: "instructions",
		icon: ClipboardList,
		title: "Instructions générales",
		fields: ["detailed_instructions"]
	},
	{
		id: "message",
		icon: Heart,
		title: "Un mot pour votre gardien",
		fields: ["owner_message"]
	}
];
function isSectionComplete(guide, fields) {
	return fields.some((f) => !!guide[f]);
}
var OwnerHouseGuideForm = () => {
	const { user } = useAuth();
	const [guide, setGuide] = (0, import_react.useState)(emptyGuide);
	const [propertyId, setPropertyId] = (0, import_react.useState)(null);
	const [guideId, setGuideId] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [finalizeLoading, setFinalizeLoading] = (0, import_react.useState)(false);
	const [unfinalizeLoading, setUnfinalizeLoading] = (0, import_react.useState)(false);
	const debounceRef = (0, import_react.useRef)(null);
	const guideRef = (0, import_react.useRef)(guide);
	const propertyIdRef = (0, import_react.useRef)(propertyId);
	const guideIdRef = (0, import_react.useRef)(guideId);
	const [almaSections, setAlmaSections] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const almaEverFilledRef = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	guideRef.current = guide;
	propertyIdRef.current = propertyId;
	guideIdRef.current = guideId;
	const DRAFT_TO_FIELD = {
		wifi_info: "wifi_instructions",
		neighborhood: "detailed_instructions"
	};
	const emergencyPhone = guide.emergency_contact_phone?.trim() ?? "";
	const emergencyPhoneInvalid = !!emergencyPhone && !isPlausiblePhone(emergencyPhone);
	const unfilledFields = Object.values(guide).some((v) => typeof v === "string" && UNFILLED_PLACEHOLDER.test(v));
	const isPublishable = !unfilledFields && !!(guide.exact_address?.trim() && guide.access_codes?.trim() && emergencyPhone && isPlausiblePhone(emergencyPhone));
	(0, import_react.useEffect)(() => {
		if (!user) return;
		const load = async () => {
			const { data: prop } = await supabase.from("properties").select("id").eq("user_id", user.id).limit(1).maybeSingle();
			if (prop) setPropertyId(prop.id);
			const { data: hg } = await supabase.from("house_guides").select("*").eq("user_id", user.id).limit(1).maybeSingle();
			if (hg) {
				setGuideId(hg.id);
				setGuide({
					exact_address: hg.exact_address || "",
					key_instructions: hg.key_instructions || "",
					access_codes: hg.access_codes || "",
					wifi_name: hg.wifi_name || "",
					wifi_password: hg.wifi_password || "",
					wifi_instructions: hg.wifi_instructions || "",
					parking_instructions: hg.parking_instructions || "",
					trash_days: hg.trash_days || "",
					heating_instructions: hg.heating_instructions || "",
					appliance_notes: hg.appliance_notes || "",
					forbidden_zones: hg.forbidden_zones || "",
					plants_watering: hg.plants_watering || "",
					mail_instructions: hg.mail_instructions || "",
					vet_name: hg.vet_name || "",
					vet_phone: hg.vet_phone || "",
					vet_address: hg.vet_address || "",
					neighbor_name: hg.neighbor_name || "",
					neighbor_phone: hg.neighbor_phone || "",
					emergency_contact_name: hg.emergency_contact_name || "",
					emergency_contact_phone: hg.emergency_contact_phone || "",
					plumber_phone: hg.plumber_phone || "",
					electrician_phone: hg.electrician_phone || "",
					detailed_instructions: hg.detailed_instructions || "",
					owner_message: hg.owner_message || "",
					published: hg.published ?? false
				});
			}
			setLoading(false);
		};
		load();
	}, [user]);
	const saveGuide = (0, import_react.useCallback)(async () => {
		if (!user) return;
		const current = guideRef.current;
		let pid = propertyIdRef.current;
		if (!pid) {
			const { data: newProp } = await supabase.from("properties").insert({ user_id: user.id }).select("id").single();
			if (!newProp) return;
			pid = newProp.id;
			setPropertyId(pid);
			propertyIdRef.current = pid;
		}
		const payload = {
			user_id: user.id,
			property_id: pid,
			exact_address: current.exact_address || null,
			key_instructions: current.key_instructions || null,
			access_codes: current.access_codes || null,
			wifi_name: current.wifi_name || null,
			wifi_password: current.wifi_password || null,
			wifi_instructions: current.wifi_instructions || null,
			parking_instructions: current.parking_instructions || null,
			trash_days: current.trash_days || null,
			heating_instructions: current.heating_instructions || null,
			appliance_notes: current.appliance_notes || null,
			forbidden_zones: current.forbidden_zones || null,
			plants_watering: current.plants_watering || null,
			mail_instructions: current.mail_instructions || null,
			vet_name: current.vet_name || null,
			vet_phone: current.vet_phone || null,
			vet_address: current.vet_address || null,
			neighbor_name: current.neighbor_name || null,
			neighbor_phone: current.neighbor_phone || null,
			emergency_contact_name: current.emergency_contact_name || null,
			emergency_contact_phone: current.emergency_contact_phone || null,
			plumber_phone: current.plumber_phone || null,
			electrician_phone: current.electrician_phone || null,
			detailed_instructions: current.detailed_instructions || null,
			owner_message: current.owner_message || null,
			published: current.published,
			updated_at: (/* @__PURE__ */ new Date()).toISOString()
		};
		if (guideIdRef.current) await supabase.from("house_guides").update(payload).eq("id", guideIdRef.current);
		else {
			const { data: created } = await supabase.from("house_guides").insert(payload).select("id").single();
			if (created) {
				setGuideId(created.id);
				guideIdRef.current = created.id;
			}
		}
	}, [user]);
	const handleChange = (0, import_react.useCallback)((field, value) => {
		setGuide((prev) => ({
			...prev,
			[field]: value
		}));
		setAlmaSections((prev) => {
			let next = prev;
			Object.keys(DRAFT_TO_FIELD).forEach((k) => {
				if (DRAFT_TO_FIELD[k] === field && prev.has(k)) {
					if (next === prev) next = new Set(prev);
					next.delete(k);
					trackEvent("alma_house_guide_section_edited", { metadata: { section: k } });
				}
			});
			return next;
		});
		if (debounceRef.current) clearTimeout(debounceRef.current);
		debounceRef.current = setTimeout(() => saveGuide(), 800);
	}, [saveGuide]);
	const handleAlmaDrafts = (0, import_react.useCallback)((drafts) => {
		const prev = guideRef.current;
		const next = { ...prev };
		const filled = /* @__PURE__ */ new Set();
		if (!prev.wifi_instructions.trim() && drafts.wifi_info?.trim()) {
			next.wifi_instructions = drafts.wifi_info;
			filled.add("wifi_info");
		}
		if (!prev.detailed_instructions.trim() && drafts.neighborhood?.trim()) {
			next.detailed_instructions = drafts.neighborhood;
			filled.add("neighborhood");
		}
		if (filled.size === 0) return 0;
		setGuide(next);
		setAlmaSections(filled);
		filled.forEach((k) => almaEverFilledRef.current.add(k));
		if (debounceRef.current) clearTimeout(debounceRef.current);
		debounceRef.current = setTimeout(() => saveGuide(), 400);
		return filled.size;
	}, [saveGuide]);
	const handleFinalize = async () => {
		if (!user) return;
		if (!isPublishable) return;
		setFinalizeLoading(true);
		try {
			if (debounceRef.current) {
				clearTimeout(debounceRef.current);
				await saveGuide();
			}
			let pid = propertyIdRef.current;
			if (!pid) {
				const { data: newProp } = await supabase.from("properties").insert({ user_id: user.id }).select("id").single();
				if (!newProp) throw new Error("no property");
				pid = newProp.id;
				setPropertyId(pid);
				propertyIdRef.current = pid;
			}
			const current = guideRef.current;
			const { error } = await supabase.from("house_guides").upsert({
				user_id: user.id,
				property_id: pid,
				exact_address: current.exact_address || null,
				key_instructions: current.key_instructions || null,
				access_codes: current.access_codes || null,
				wifi_name: current.wifi_name || null,
				wifi_password: current.wifi_password || null,
				wifi_instructions: current.wifi_instructions || null,
				parking_instructions: current.parking_instructions || null,
				trash_days: current.trash_days || null,
				heating_instructions: current.heating_instructions || null,
				appliance_notes: current.appliance_notes || null,
				forbidden_zones: current.forbidden_zones || null,
				plants_watering: current.plants_watering || null,
				mail_instructions: current.mail_instructions || null,
				vet_name: current.vet_name || null,
				vet_phone: current.vet_phone || null,
				vet_address: current.vet_address || null,
				neighbor_name: current.neighbor_name || null,
				neighbor_phone: current.neighbor_phone || null,
				emergency_contact_name: current.emergency_contact_name || null,
				emergency_contact_phone: current.emergency_contact_phone || null,
				plumber_phone: current.plumber_phone || null,
				electrician_phone: current.electrician_phone || null,
				detailed_instructions: current.detailed_instructions || null,
				owner_message: current.owner_message || null,
				published: true,
				updated_at: (/* @__PURE__ */ new Date()).toISOString()
			}, { onConflict: "property_id" });
			if (error) throw error;
			setGuide((prev) => ({
				...prev,
				published: true
			}));
			const kept = Array.from(almaEverFilledRef.current).filter((k) => {
				const field = DRAFT_TO_FIELD[k];
				return !!current[field];
			});
			if (kept.length > 0) trackEvent("alma_house_guide_saved_with_draft", { metadata: { sections: kept } });
			toast.success("Guide enregistré", {
				description: "Guide enregistré. Il sera visible uniquement par votre gardien confirmé, pendant la durée de la garde.",
				duration: 3e3
			});
		} catch {
			toast.error("Erreur", {
				description: "Impossible d'enregistrer le guide. Réessaie.",
				duration: 5e3
			});
		} finally {
			setFinalizeLoading(false);
		}
	};
	const handleUnfinalize = async () => {
		if (!user) return;
		setUnfinalizeLoading(true);
		try {
			const { error } = await supabase.from("house_guides").update({
				published: false,
				updated_at: (/* @__PURE__ */ new Date()).toISOString()
			}).eq("user_id", user.id);
			if (error) throw error;
			setGuide((prev) => ({
				...prev,
				published: false
			}));
			toast.success("Guide repassé en brouillon", {
				description: "Guide repassé en brouillon. Vous pouvez le modifier et le finaliser à nouveau.",
				duration: 3e3
			});
		} catch {
			toast.error("Erreur", {
				description: "Impossible de modifier le statut. Réessaie.",
				duration: 5e3
			});
		} finally {
			setUnfinalizeLoading(false);
		}
	};
	(0, import_react.useEffect)(() => {
		return () => {
			if (debounceRef.current) clearTimeout(debounceRef.current);
		};
	}, []);
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "text-sm text-muted-foreground",
		children: "Chargement du guide..."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "text-lg font-semibold text-foreground mb-1",
				children: "Guide de la maison"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground mb-4",
				children: "Ce guide est strictement confidentiel. Il ne sera jamais public. Seul le gardien que vous aurez choisi pourra le consulter, uniquement pendant la durée de sa garde, pas avant, pas après."
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaHouseGuideAssist, { onDrafts: handleAlmaDrafts }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Accordion, {
				type: "multiple",
				className: "space-y-3",
				children: ACCORDION_SECTIONS.map((section) => {
					const complete = isSectionComplete(guide, section.fields);
					const Icon = section.icon;
					const hasAlmaDraft = ({
						access: ["wifi_info"],
						instructions: ["neighborhood"]
					}[section.id] || []).some((k) => almaSections.has(k));
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AccordionItem, {
						value: section.id,
						className: "bg-card border border-border rounded-xl p-0 overflow-hidden",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AccordionTrigger, {
							className: "px-4 py-3 hover:no-underline",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 flex-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-4 w-4 text-muted-foreground" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-sm font-medium",
										children: section.title
									}),
									hasAlmaDraft && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1 text-[10px] font-medium text-primary bg-primary/10 border border-primary/20 rounded-full px-2 py-0.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-2.5 w-2.5" }), "Brouillon Alma, à personnaliser"]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mr-2",
								children: complete ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4 text-primary" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Circle, { className: "h-4 w-4 text-muted-foreground" })
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionContent, {
							className: "px-4 pb-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-4",
								children: [
									section.id === "access" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccessFields, {
										guide,
										onChange: handleChange
									}),
									section.id === "housing" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HousingFields, {
										guide,
										onChange: handleChange
									}),
									section.id === "emergency" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmergencyFields, {
										guide,
										onChange: handleChange
									}),
									section.id === "instructions" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InstructionsFields, {
										guide,
										onChange: handleChange
									}),
									section.id === "message" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageFields, {
										guide,
										onChange: handleChange
									})
								]
							})
						})]
					}, section.id);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3 pt-2",
				children: guide.published ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3 p-4 bg-primary/5 rounded-xl border border-primary/20",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheckBig, { className: "w-5 h-5 text-primary shrink-0" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-medium text-primary",
								children: "Guide finalisé"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground mt-0.5",
								children: "Confidentiel. Visible uniquement par votre gardien confirmé, du premier au dernier jour de garde."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "ghost",
							className: "text-muted-foreground hover:text-foreground shrink-0",
							onClick: handleUnfinalize,
							disabled: unfinalizeLoading,
							children: unfinalizeLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin" }) : "Modifier"
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [!isPublishable && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-3 bg-muted/50 rounded-lg border border-border space-y-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-medium text-foreground/70",
							children: "Pour enregistrer, complétez au minimum :"
						}),
						!guide.exact_address?.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "· Adresse complète, section Accès & logistique"
						}),
						!guide.access_codes?.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "· Codes d'accès, section Accès & logistique"
						}),
						!guide.emergency_contact_phone?.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "· Contact d'urgence, section Contacts d'urgence"
						}),
						emergencyPhoneInvalid && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-destructive",
							children: ["· ", "Ce numéro ne semble pas valide (8 à 15 chiffres, indicatif + accepté)."]
						}),
						unfilledFields && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-destructive",
							children: "· Remplacez les passages entre accolades proposés par Alma par vos informations"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: handleFinalize,
					disabled: !isPublishable || finalizeLoading,
					className: "w-full",
					children: finalizeLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 mr-2 animate-spin" }), "Enregistrement en cours…"] }) : "Enregistrer le guide"
				})] })
			})
		]
	});
};
var Field = ({ label, field, guide, onChange, type = "input", rows = 2, placeholder = "", inputType, invalid }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "space-y-1",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
		className: "text-sm font-medium text-foreground",
		children: label
	}), type === "textarea" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
		value: guide[field],
		onChange: (e) => onChange(field, e.target.value),
		placeholder,
		rows,
		className: "bg-background border border-border rounded-md px-3 py-2 text-sm w-full"
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
		type: inputType || "text",
		value: guide[field],
		onChange: (e) => onChange(field, e.target.value),
		placeholder,
		maxLength: inputType === "tel" ? 20 : void 0,
		"aria-invalid": invalid || void 0,
		className: "bg-background border border-border rounded-md px-3 py-2 text-sm w-full"
	}), invalid && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-xs text-destructive",
		children: "Ce numéro ne semble pas valide (8 à 15 chiffres, indicatif + accepté)."
	})] })]
});
/** True quand un champ téléphone est rempli mais ne ressemble pas à un numéro. */
var phoneInvalid = (guide, field) => {
	const v = guide[field]?.trim() ?? "";
	return !!v && !isPlausiblePhone(v);
};
var AccessFields = ({ guide, onChange }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
	/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
		label: "Adresse complète",
		field: "exact_address",
		guide,
		onChange,
		type: "textarea",
		rows: 2,
		placeholder: "L'adresse complète, avec le bâtiment ou l'étage si besoin"
	}),
	/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
		label: "Instructions pour les clés",
		field: "key_instructions",
		guide,
		onChange,
		type: "textarea",
		rows: 2,
		placeholder: "Où récupérer les clés avant d'arriver, où les laisser en partant"
	}),
	/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
		label: "Codes d'accès",
		field: "access_codes",
		guide,
		onChange,
		placeholder: "Digicode de l'immeuble, code alarme, badge..."
	}),
	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid grid-cols-2 gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
			label: "Nom du réseau Wifi",
			field: "wifi_name",
			guide,
			onChange,
			placeholder: "MonWifi_5G"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
			label: "Mot de passe Wifi",
			field: "wifi_password",
			guide,
			onChange,
			placeholder: "••••••••"
		})]
	}),
	/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
		label: "Instructions Wifi supplémentaires",
		field: "wifi_instructions",
		guide,
		onChange,
		placeholder: "Box dans le salon, redémarrer si besoin..."
	}),
	/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
		label: "Parking",
		field: "parking_instructions",
		guide,
		onChange,
		placeholder: "Place disponible ? Numéro ? Rue à proximité ?"
	}),
	/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
		label: "Jours de poubelles",
		field: "trash_days",
		guide,
		onChange,
		placeholder: "Poubelles vertes le lundi soir, jaunes le jeudi..."
	})
] });
var HousingFields = ({ guide, onChange }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
	/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
		label: "Chauffage",
		field: "heating_instructions",
		guide,
		onChange,
		type: "textarea",
		rows: 2,
		placeholder: "Thermostat dans l'entrée, réglé à 19° en journée..."
	}),
	/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
		label: "Électroménager & appareils",
		field: "appliance_notes",
		guide,
		onChange,
		type: "textarea",
		rows: 3,
		placeholder: "Lave-vaisselle : programme eco uniquement. Four : ne pas dépasser 200°..."
	}),
	/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
		label: "Zones interdites",
		field: "forbidden_zones",
		guide,
		onChange,
		type: "textarea",
		rows: 2,
		placeholder: "Chambre du fond interdite aux animaux. Canapé blanc à protéger..."
	}),
	/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
		label: "Plantes",
		field: "plants_watering",
		guide,
		onChange,
		type: "textarea",
		rows: 2,
		placeholder: "Ficus près de la fenêtre : 1 verre d'eau tous les 3 jours..."
	}),
	/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
		label: "Courrier",
		field: "mail_instructions",
		guide,
		onChange,
		placeholder: "Relever chaque jour, laisser sur le bureau de l'entrée"
	})
] });
var EmergencyFields = ({ guide, onChange }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
	/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
		className: "text-sm font-medium text-foreground",
		children: "Vétérinaire habituel"
	}),
	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid grid-cols-2 gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
			label: "Nom",
			field: "vet_name",
			guide,
			onChange,
			placeholder: "Dr. Dupont"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
			label: "Téléphone",
			field: "vet_phone",
			guide,
			onChange,
			placeholder: "01 23 45 67 89",
			inputType: "tel",
			invalid: phoneInvalid(guide, "vet_phone")
		})]
	}),
	/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
		label: "Adresse de la clinique",
		field: "vet_address",
		guide,
		onChange,
		placeholder: "Adresse de la clinique"
	}),
	/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
		className: "text-sm font-medium text-foreground mt-2",
		children: "Personne de confiance"
	}),
	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid grid-cols-2 gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
			label: "Nom",
			field: "neighbor_name",
			guide,
			onChange,
			placeholder: "Marie"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
			label: "Téléphone",
			field: "neighbor_phone",
			guide,
			onChange,
			placeholder: "06 12 34 56 78",
			inputType: "tel",
			invalid: phoneInvalid(guide, "neighbor_phone")
		})]
	}),
	/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
		className: "text-sm font-medium text-foreground mt-2",
		children: "Contact d'urgence proprio"
	}),
	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid grid-cols-2 gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
			label: "Nom",
			field: "emergency_contact_name",
			guide,
			onChange,
			placeholder: "Un proche joignable si vous n'êtes pas disponible"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
			label: "Téléphone",
			field: "emergency_contact_phone",
			guide,
			onChange,
			placeholder: "06 12 34 56 78",
			inputType: "tel",
			invalid: phoneInvalid(guide, "emergency_contact_phone")
		})]
	}),
	/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
		label: "Plombier de confiance",
		field: "plumber_phone",
		guide,
		onChange,
		placeholder: "Numéro à appeler en cas de fuite",
		inputType: "tel",
		invalid: phoneInvalid(guide, "plumber_phone")
	}),
	/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
		label: "Électricien de confiance",
		field: "electrician_phone",
		guide,
		onChange,
		placeholder: "Numéro à appeler en cas de panne",
		inputType: "tel",
		invalid: phoneInvalid(guide, "electrician_phone")
	})
] });
var InstructionsFields = ({ guide, onChange }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
	label: "Instructions détaillées",
	field: "detailed_instructions",
	guide,
	onChange,
	type: "textarea",
	rows: 6,
	placeholder: "Tout ce que votre gardien doit savoir et qui n'entre pas dans les cases au-dessus.\nLes habitudes de la maison, les petits détails qui changent tout..."
});
var MessageFields = ({ guide, onChange }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
	label: "Votre message",
	field: "owner_message",
	guide,
	onChange,
	type: "textarea",
	rows: 4,
	placeholder: "Un mot pour mettre votre gardien à l'aise avant d'arriver.\nLes choses qu'on dit autour d'un café mais qu'on oublie d'écrire."
});
/**
* Mécanique 2026, côté propriétaire : compétences spécifiques uniquement,
* catégories DB dérivées automatiquement.
*/
var OwnerStepSkills = ({ competences, competencesDisponible, onChange }) => {
	const [validatedLabels, setValidatedLabels] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		fetchValidatedCompetenceLabels().then(setValidatedLabels);
	}, []);
	const pushUpdate = (0, import_react.useCallback)((nextCompetences) => {
		const partial = {
			owner_competences: nextCompetences,
			owner_skill_categories: deriveCategoriesFromCompetences(nextCompetences)
		};
		if (nextCompetences.length > 0 && !competencesDisponible) {
			partial.owner_competences_disponible = true;
			partial.available_for_help = true;
		}
		onChange(partial);
	}, [competencesDisponible, onChange]);
	const handleAdd = (0, import_react.useCallback)((label) => {
		if (competences.includes(label)) return;
		pushUpdate([...competences, label]);
	}, [competences, pushUpdate]);
	const handleRemove = (0, import_react.useCallback)((label) => {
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
				children: "Décrivez des compétences concrètes que vous pouvez offrir à la communauté en échange d'un coup de main."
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
				onAdd: handleAdd,
				onRemove: handleRemove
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
						children: competencesDisponible ? "Vos compétences peuvent être proposées en échange." : "Vos compétences restent enregistrées mais masquées."
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
					checked: competencesDisponible,
					onCheckedChange: (v) => onChange({
						owner_competences_disponible: v,
						available_for_help: v
					})
				})]
			})
		]
	});
};
var OWNER_SECTION_ALIASES = {
	"savoir-faire": "skills",
	competences: "skills"
};
var SECTIONS_BASE = [
	{
		id: "identity",
		num: 1
	},
	{
		id: "housing",
		num: 2
	},
	{
		id: "animals",
		num: 3
	},
	{
		id: "rules",
		num: 4,
		optional: true
	},
	{
		id: "communication",
		num: 5,
		optional: true
	},
	{
		id: "skills",
		num: 6
	},
	{
		id: "gallery",
		num: 7
	}
];
function sectionComplete(sectionId, criteria) {
	const essentialsForSection = criteria.filter((c) => c.section === sectionId && c.kind === "essential");
	if (essentialsForSection.length === 0) return false;
	return essentialsForSection.every((c) => c.ok);
}
function missingLabelsFor(sectionId, criteria) {
	return criteria.filter((c) => c.section === sectionId && !c.ok).map((c) => c.label);
}
var OwnerProfilePage = () => {
	const { user } = useAuth();
	const { t } = useTranslation();
	const tp = (k, opts) => t(`profile_page.${k}`, opts);
	const SECTIONS_META = (0, import_react.useMemo)(() => SECTIONS_BASE.map((s) => ({
		...s,
		label: tp(`owner_sections.${s.id}.label`),
		subtitle: tp(`owner_sections.${s.id}.subtitle`)
	})), [t]);
	const { data, pets, loading, saving, completion, lastSyncedAt, saveStep, addPet, updatePet, removePet, uploadPhoto, loadError, reload, emailVerified, hasFirstActivity } = useOwnerProfile();
	const [localData, setLocalData] = (0, import_react.useState)({});
	const [activeSection, setActiveSection] = (0, import_react.useState)("identity");
	const [galleryCount, setGalleryCount] = (0, import_react.useState)(0);
	const [searchParams, setSearchParams] = useSearchParams();
	const lookPhone = useIsMobile() && isLookOn();
	const sectionParam = searchParams.get("section");
	const summaryMode = lookPhone && !sectionParam;
	const lastAppliedSectionRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (loading) return;
		const section = searchParams.get("section");
		if (!section) {
			lastAppliedSectionRef.current = null;
			return;
		}
		const target = OWNER_SECTION_ALIASES[section] ?? section;
		if (SECTIONS_BASE.some((s) => s.id === target) && lastAppliedSectionRef.current !== section) {
			lastAppliedSectionRef.current = section;
			setActiveSection(target);
			requestAnimationFrame(() => {
				document.getElementById("profile-section-content")?.scrollIntoView({
					behavior: "smooth",
					block: "start"
				});
			});
		}
	}, [loading, searchParams]);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		let mounted = true;
		const fetchCount = async () => {
			const { count } = await supabase.from("owner_gallery").select("id", {
				count: "exact",
				head: true
			}).eq("user_id", user.id);
			if (mounted) setGalleryCount(count || 0);
		};
		fetchCount();
		const handler = () => fetchCount();
		window.addEventListener("owner-gallery:changed", handler);
		return () => {
			mounted = false;
			window.removeEventListener("owner-gallery:changed", handler);
		};
	}, [user]);
	const [dirty, setDirty] = (0, import_react.useState)(false);
	const [saved, setSaved] = (0, import_react.useState)(false);
	const [saveError, setSaveError] = (0, import_react.useState)(false);
	const draftKey = user ? `guardiens_owner_profile_draft_${user.id}` : null;
	const draftHydratedRef = (0, import_react.useRef)(false);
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
	(0, import_react.useEffect)(() => {
		const handler = (e) => {
			const detail = e.detail;
			if (typeof detail === "string") setActiveSection(detail);
		};
		window.addEventListener("owner-profile:goto-section", handler);
		return () => window.removeEventListener("owner-profile:goto-section", handler);
	}, []);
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
			const cleanedDraft = sanitizeOwnerDraft(parsedDraft.values);
			if (Object.keys(cleanedDraft).length > 0) {
				setLocalData(cleanedDraft);
				setDirty(true);
			} else localStorage.removeItem(draftKey);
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
	const handleSave = (0, import_react.useCallback)(async () => {
		if (Object.keys(localData).length === 0) return true;
		const success = await saveStep(localData);
		setSaveError(!success);
		if (!success) return false;
		setLocalData({});
		setDirty(false);
		setSaved(true);
		if (draftKey) localStorage.removeItem(draftKey);
		return true;
	}, [
		draftKey,
		localData,
		saveStep
	]);
	const backToSummary = async () => {
		if (dirty && !await handleSave()) return;
		setSearchParams({});
		if (typeof window !== "undefined") window.scrollTo({ top: 0 });
	};
	const handleUploadPhoto = (0, import_react.useCallback)(async (file, bucket) => {
		const url = await uploadPhoto(file, bucket);
		if (!url || bucket !== "avatars") return url;
		setLocalData((prev) => {
			if (!("avatar_url" in prev)) return prev;
			const next = { ...prev };
			delete next.avatar_url;
			return next;
		});
		setSaved(true);
		return url;
	}, [uploadPhoto]);
	const completionResult = computeOwnerCompletion({
		role: "owner",
		first_name: mergedData.first_name,
		postal_code: mergedData.postal_code,
		city: mergedData.city,
		country: mergedData.country,
		avatar_url: mergedData.avatar_url || user?.avatarUrl,
		bio: mergedData.bio,
		identity_verified: !!user?.identityVerified,
		owner_competences: mergedData.owner_competences,
		has_pet: pets.length > 0,
		property_description: mergedData.description,
		has_owner_gallery: galleryCount > 0,
		interests: mergedData.interests,
		languages: mergedData.languages,
		life_pace: mergedData.life_pace,
		home_ambiance: mergedData.home_ambiance,
		preferred_sitter_types: mergedData.preferred_sitter_types
	});
	const affinityChecks = [
		(mergedData.interests?.length ?? 0) >= 3,
		(mergedData.languages?.length ?? 0) > 0,
		!!mergedData.life_pace,
		(mergedData.home_ambiance?.length ?? 0) > 0,
		(mergedData.preferred_sitter_types?.length ?? 0) > 0
	];
	affinityChecks.filter(Boolean).length;
	const identityAffinityOk = affinityChecks[0] && affinityChecks[1] && affinityChecks[2];
	const rulesAffinityOk = affinityChecks[3] && affinityChecks[4];
	/**
	* Habillage local : section du formulaire, nature (pour la barre latérale),
	* groupe du panneau (lot SC1 : rassure, affine vos matchs, entraide) et
	* libellé traduit.
	*/
	const OWNER_ITEM_META = {
		location: {
			section: "identity",
			kind: "essential",
			labelKey: "criteria.name_postal"
		},
		avatar: {
			section: "identity",
			kind: "essential",
			labelKey: "criteria.avatar",
			hint: tp("hints.tab_identity")
		},
		pet: {
			section: "animals",
			kind: "essential",
			labelKey: "criteria.pet",
			hint: tp("hints.tab_animals")
		},
		property_desc: {
			section: "housing",
			kind: "essential",
			labelKey: "criteria.housing_desc",
			hint: tp("hints.chars_50", { count: mergedData.description?.length ?? 0 })
		},
		gallery: {
			section: "gallery",
			kind: "essential",
			labelKey: "criteria.gallery_one",
			hint: tp("hints.tab_gallery")
		},
		bio: {
			section: "identity",
			kind: "bonus",
			labelKey: "criteria.bio_50",
			hint: tp("hints.chars_50", { count: mergedData.bio?.length ?? 0 })
		},
		owner_competences: {
			section: "skills",
			kind: "bonus",
			labelKey: "criteria.owner_skill",
			hint: tp("hints.tab_skills")
		},
		affinity: {
			section: "_score",
			kind: "bonus",
			labelKey: "criteria.affinity"
		},
		identity: {
			section: "identity",
			kind: "bonus",
			labelKey: "criteria.identity_verified",
			hint: tp("hints.settings_verif")
		}
	};
	const scoredCriteria = [
		...completionResult.items.map((item) => {
			const meta = OWNER_ITEM_META[item.key];
			return {
				section: meta.section,
				kind: meta.kind,
				group: OWNER_SCORE_GROUP[item.key],
				label: tp(meta.labelKey),
				points: item.points,
				ok: item.ok,
				hint: meta.hint ?? item.hint
			};
		}),
		{
			section: "identity",
			kind: "bonus",
			label: tp("criteria.affinity_identity"),
			points: 0,
			ok: identityAffinityOk,
			hint: tp("hints.tab_identity")
		},
		{
			section: "rules",
			kind: "bonus",
			label: tp("criteria.affinity_rules"),
			points: 0,
			ok: rulesAffinityOk
		}
	];
	const ownerBonuses = scoredCriteria.filter((c) => c.kind === "bonus");
	const ownerGroups = SCORE_GROUP_ORDER.map((id) => ({
		id,
		title: tp(`score_groups.${id}`),
		criteria: scoredCriteria.filter((c) => c.group === id)
	}));
	const ownerMatchSignals = [{
		label: tp("match_signals.presence_expected"),
		effect: tp("match_signals.weighs_double_owner"),
		ok: !!mergedData.presence_expected
	}];
	const liveScore = completionResult.score;
	const sidebarSections = SECTIONS_META.map((s) => {
		const labels = missingLabelsFor(s.id, scoredCriteria);
		const sectionBonuses = scoredCriteria.filter((c) => c.section === s.id && c.kind === "bonus");
		const optionalDone = s.optional && sectionBonuses.length > 0 && sectionBonuses.some((c) => c.ok);
		return {
			...s,
			complete: s.optional ? !!optionalDone : sectionComplete(s.id, scoredCriteria),
			missingCount: s.optional ? 0 : labels.filter((l) => !ownerBonuses.find((b) => b.label === l)).length,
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex, nofollow"
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-4 sm:p-6 md:p-10 max-w-5xl mx-auto",
				children: [!lookPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "sr-only",
					children: "Mon profil propriétaire"
				}), summaryMode ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerProfileSummary, {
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
					petNames: pets.map((p) => p?.name ?? ""),
					galleryCount,
					publicUrl: user ? `/gardiens/${user.id}?tab=proprio` : "#",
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
						publicProfileUrl: user ? `/gardiens/${user.id}?tab=proprio` : "#",
						role: "owner",
						missingScoreItems: scoredCriteria.filter((c) => !c.ok && c.points > 0).map((c) => ({
							key: c.label,
							label: c.label,
							points: c.points,
							hint: c.hint
						})),
						scoreBreakdown: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScoreBreakdown, {
							role: "owner",
							total: liveScore,
							savedTotal: completion,
							isDirty: dirty,
							onReset: () => {
								setLocalData({});
								setDirty(false);
								setSaved(false);
								if (draftKey) localStorage.removeItem(draftKey);
							},
							groups: ownerGroups,
							matchSignals: ownerMatchSignals,
							footnote: tp("score_footnote_owner")
						}),
						trustSlot: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrustProfile, {
							emailVerified,
							identityVerified: !!user?.identityVerified,
							hasAvatar: !!(mergedData.avatar_url || user?.avatarUrl),
							profileCompletion: liveScore,
							hasFirstActivity,
							role: "owner"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1 min-w-0 pb-56 md:pb-32",
						children: [lookPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileSectionHeader, {
							id: activeSection,
							onBack: () => void backToSummary()
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							id: "profile-section-content",
							className: "bg-card rounded-2xl border border-border p-5 md:p-8 scroll-mt-24",
							children: [
								activeSection === "identity" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerStepIdentity, {
									data: mergedData,
									onChange: handleChange,
									onUploadPhoto: handleUploadPhoto
								}),
								activeSection === "housing" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerStepHousing, {
									data: mergedData,
									onChange: handleChange,
									onUploadPhoto: uploadPhoto
								}),
								activeSection === "animals" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerStepAnimals, {
									pets,
									onAddPet: addPet,
									onUpdatePet: updatePet,
									onRemovePet: removePet
								}),
								activeSection === "rules" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerAffinityBanner, {
									context: "profile_owner_section",
									editHref: "/owner-profile?section=rules",
									className: "mb-6"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerStepRules, {
									data: mergedData,
									onChange: handleChange
								})] }),
								activeSection === "communication" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-8",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerStepCommunication, {
										data: mergedData,
										onChange: handleChange
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "border-t border-border pt-6",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerHouseGuideForm, {})
									})]
								}),
								activeSection === "skills" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerStepSkills, {
									competences: mergedData.owner_competences || [],
									competencesDisponible: mergedData.available_for_help === true,
									skillCategories: mergedData.owner_skill_categories || [],
									onChange: (partial) => handleChange(partial)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolunteerAvailabilityBlock, {
									userId: user?.id,
									postalCode: mergedData.postal_code,
									activeRole: "owner"
								})] }),
								activeSection === "gallery" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerGallery, {}),
								nextSection && !lookPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-8 pt-6 border-t border-border flex justify-end",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										type: "button",
										variant: "ghost",
										className: "gap-2 text-muted-foreground hover:text-foreground",
										onClick: async () => {
											if (dirty) await handleSave();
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
						})]
					})]
				})]
			}),
			!summaryMode && (!lookPhone || dirty || saving || saved) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TooltipProvider, {
				delayDuration: 200,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `fixed bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px))] md:bottom-[var(--cookie-banner-h,0px)] left-0 right-0 md:left-64 z-40 bg-background/95 backdrop-blur-sm border-t border-border before:pointer-events-none before:content-[''] before:absolute before:left-0 before:right-0 before:-top-6 before:h-6 before:bg-gradient-to-t before:from-background before:to-transparent ${!dirty && !saving && !saved ? liveScore >= 100 ? "hidden" : "md:hidden" : ""}`,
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
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						style: { paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" },
						className: `py-3 px-4 md:py-4 md:px-6 items-center justify-between gap-3 ${!dirty && !saving && !saved ? "hidden md:flex" : "flex"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							"aria-live": "polite",
							children: saved && !dirty ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1 text-primary",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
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
									disabled: saving || !dirty,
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
						}), !dirty && !saving && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TooltipContent, {
							side: "top",
							children: tp("tooltip_nothing")
						})] })]
					})]
				})
			})
		]
	});
};
//#endregion
export { OwnerProfilePage as default };
