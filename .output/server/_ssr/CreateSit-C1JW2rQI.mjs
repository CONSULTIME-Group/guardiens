import { i as __toESM } from "../_runtime.mjs";
import { t as performance_default } from "../_libs/unenv.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as useLocation$1, c as useSearchParams, o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { r as getAppQueryClient } from "./appQueryClient-4f2i5rmK.mjs";
import { c as trackEvent, d as trackFirstAction } from "./analytics-B-PSPMub.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { i as fetchMyProfile, m as useAuth, o as invalidateMyOnboardingStatus } from "./AuthContext-DiC29hUm.mjs";
import { t as lazyWithRetry } from "./lazyWithRetry-B5uZHtWX.mjs";
import { t as ArrowLeft } from "../_libs/lucide-react5.mjs";
import { t as Calendar } from "../_libs/lucide-react25.mjs";
import { t as Camera } from "../_libs/lucide-react26.mjs";
import { t as Check } from "../_libs/lucide-react31.mjs";
import { t as ChevronLeft } from "../_libs/lucide-react33.mjs";
import { t as ChevronRight } from "../_libs/lucide-react34.mjs";
import { t as CircleAlert } from "../_libs/lucide-react36.mjs";
import { t as CloudUpload } from "../_libs/lucide-react47.mjs";
import { t as Eye } from "../_libs/lucide-react63.mjs";
import { t as FilePen } from "../_libs/lucide-react65.mjs";
import { t as House } from "../_libs/lucide-react84.mjs";
import { t as ImagePlus } from "../_libs/lucide-react88.mjs";
import { t as Image } from "../_libs/lucide-react89.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as MapPin } from "../_libs/lucide-react106.mjs";
import { t as MessageSquare } from "../_libs/lucide-react113.mjs";
import { n as Mic, t as Square } from "../_libs/lucide-react114.mjs";
import { t as PawPrint } from "../_libs/lucide-react120.mjs";
import { t as Send } from "../_libs/lucide-react134.mjs";
import { t as ShieldCheck } from "../_libs/lucide-react139.mjs";
import { t as Star } from "../_libs/lucide-react146.mjs";
import { t as Users } from "../_libs/lucide-react161.mjs";
import { t as Zap } from "../_libs/lucide-react168.mjs";
import { r as useFeatureFlag } from "./useFeatureFlag-DL25ql65.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { a as joinExpectations, n as getBlockingBlockers, t as buildSitPublishInput } from "./sit-publish-rules-BGtnv6RS.mjs";
import { a as SheetHeader, i as SheetDescription, o as SheetTitle, r as SheetContent, t as Sheet } from "./sheet-DGgMQ8EH.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { t as Checkbox } from "./checkbox-DLkrQXTn.mjs";
import { t as COUNTRIES } from "./countries-C8eZLPvL.mjs";
import { n as normalizeCityTyping, t as normalizeCityName } from "./normalizeCity-BNU5Z2GP.mjs";
import { t as PostalCodeCityFields } from "./PostalCodeCityFields-BJsEPaHh.mjs";
import { s as petSpeciesLabelLower } from "./petLabels-DCdS3d38.mjs";
import { r as reportError } from "./errorLogger-Da5MGSie.mjs";
import { t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
import { t as formatDateRangeFr } from "./formatDateRangeFr-kDhMjuBO.mjs";
import { i as daysFromToday, r as daysBetween, t as calendarDate } from "./calendarDate-DnA-j8WG.mjs";
import { t as useIsMobile } from "./use-mobile-BHjt32rF.mjs";
import { n as ToggleGroupItem, t as ToggleGroup } from "./toggle-group-D8rD5Xox.mjs";
import { t as readFunctionErrorBody } from "./functionErrorBody-Ils-zmmI.mjs";
import { n as useToast, t as toast$1 } from "./use-toast-KrvZ-dr_.mjs";
import { C as saveDogWalk, O as walkDurationLabel, _ as fetchPropertyWalk, a as WALK_LEASHES, c as WALK_SHAPE_LABELS, f as draftFromWalk, i as WALK_FOREST_LEASH_NOTE, j as walkPlaceSubLabel, k as walkErrorMessage, l as dogWalkErrors, n as WALK_DISTANCE_LABELS, o as WALK_LEASH_LABELS, r as WALK_DURATIONS, s as WALK_SHAPES, t as WALK_DISTANCE_BANDS, u as dogWalkPayload, y as fetchStartPlaces } from "./walks-BlicACT3.mjs";
import { t as useAlmaVoiceInput } from "./useAlmaVoiceInput-7iQUPelq.mjs";
import { _ as invalidateMySits } from "./dashboardShared-Bv48JA4P.mjs";
import { t as AlmaAvatar } from "./AlmaAvatar-DqH4FO5F.mjs";
import { a as compressImageFile } from "./compressImage-BmVg-5mv.mjs";
import { r as useHideBottomNav } from "./ChromeVisibility-CwQs55Sr.mjs";
import { i as useKeysEnabled } from "./useKeysGrades-Bz7u7-47.mjs";
import { t as clearPublishIntent } from "./postOnboardingIntent-DXCAwzu7.mjs";
import { a as computeReadiness, i as capitalizePetName, s as isDeparturePeriod } from "./owner-departure-logic-ZV-uBsJ1.mjs";
import { i as storyDate } from "./dashboardStory-B2bLyymO.mjs";
import { a as afterPublishTarget, s as isDesktopViewport } from "./afterPublish-BK5L2wRT.mjs";
import { n as trackCowrite } from "./cowrite-BG2h8nIh.mjs";
import { i as moderateContent, r as describeRetainedText } from "./moderation-9YaRgA8i.mjs";
import { t as AlmaBubble } from "./AlmaBubble-CoBQSNt3.mjs";
import { _ as presenceExpectedLabel } from "./profileMatchingOptions-CXbqum9C.mjs";
import { n as readPublishVia, t as readFormPrefill } from "./formPrefill-BhGaO-Ai.mjs";
import { r as readSitPrefill } from "./missionContentGuards-BNy0rHHo.mjs";
import { t as departmentCodeFromPostal } from "./postalDepartment-FRyuJImT.mjs";
import { n as isPostalCodeValidForCountry, r as resolveSetupState, t as isIdentityComplete } from "./setupState-BmaySt3f.mjs";
import { t as geocodeCity } from "./geocode--nw7k58q.mjs";
import { a as buildReopenMetadata, i as buildCloseMarker, o as resolveStep0Field, r as buildAbandonMetadata, t as CLOSE_MARKER_KEY } from "./sitCreateAbandon-CPJ30w8T.mjs";
import { a as shouldApplyMissionDates } from "./missionSitMode-BQRx8Q38.mjs";
import { t as ChipSelect } from "./ChipSelect-CxcT3Aqa.mjs";
import { a as writeFormDraft, i as readFormDraft, n as getFormDraftSavedAt, t as clearFormDraft } from "./formDraft-B7qg1WCV.mjs";
import { t as makePlainTextPasteHandler } from "./pastePlainText-Cia1LGIx.mjs";
import { n as sortForCover, r as withoutAnimalPhotos } from "./coverPriority-Db9UEXY-.mjs";
import { i as shouldPromptAnimalMention, t as AnimalMentionDialog } from "./AnimalMentionDialog-QC9UqtEK.mjs";
import { t as localTodayIso } from "./localDate-CdmcDUlQ.mjs";
import { t as getSitPublishBlockers } from "./sitPublishRules-CvOsWrdT.mjs";
import { i as loadHomePhotoGap, t as analyzeHomePhoto } from "./homePhotos-DmFW2MX8.mjs";
import { n as getImageDimensions, t as appendPropertyPhoto } from "./uploadOwnerPhoto-DaTg5DAI.mjs";
import { c as propertyPhotoUrls, d as withUploadedPhoto, o as countPropertyPhotos, s as expressHasPhoto, u as shouldPromptPublishPhotos } from "./publishPhotoPrompt-BqQvJ__h.mjs";
import { t as PublishPhotoPromptDialog } from "./PublishPhotoPromptDialog-DzSnB3o2.mjs";
import { n as EnvironmentPills, t as ENV_KEYS } from "./EnvironmentPills-DkuW9XnX.mjs";
import { t as PetsEditor } from "./PetsEditor-DrMwLvGF.mjs";
import { _ as reasonIsReplaceable, c as REASON_CHIPS } from "./sitStory-BDsuGKyS.mjs";
import { t as draftMissionFromPhrase } from "./missionDraft-BTWuTiuW.mjs";
import { t as useUnsavedChanges } from "./useUnsavedChanges-BRVNdquG.mjs";
import { t as MaxApplicationsField } from "./MaxApplicationsField-BgrOuNB0.mjs";
import { n as sitWriteErrorNeedsSignal, t as describeSitWriteError } from "./sitDbErrors-CdOG73c1.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/CreateSit-C1JW2rQI.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot DEP4 (16/12/2026) : après une publication, « Racontez la journée »
* (/sits/:id/raconter) passe avant la suite habituelle, sauf dans le parcours
* d'arrivée d'un nouveau compte (/arrivee/…), qui garde son enchaînement.
*/
var SIT_STORY_SEGMENT = "raconter";
function storyTarget(sitId, target) {
	if (!sitId || target.startsWith("/arrivee")) return target;
	return `/sits/${encodeURIComponent(sitId)}/${SIT_STORY_SEGMENT}?next=${encodeURIComponent(target)}`;
}
/**
* Suggestions cliquables sous « Qu'attendez-vous du gardien ? » (lot A2).
* Un clic ajoute la phrase à la suite du texte déjà saisi, sans jamais
* l'écraser. Boutons natifs, donc accessibles au clavier.
*/
var EXPECTATION_SUGGESTIONS = [
	"Nourrir et câliner les animaux matin et soir",
	"Arroser les plantes et relever le courrier",
	"Une présence rassurante dans la maison"
];
/** Ajoute une phrase à la suite d'un texte, avec une ponctuation propre. */
function appendSuggestion(current, phrase) {
	const base = (current || "").replace(/\s+$/, "");
	if (!base) return `${phrase}.`;
	if (base.includes(phrase)) return current;
	return `${base}${/[.!?…]$/.test(base) ? " " : ". "}${phrase}.`;
}
function ExpectationSuggestions({ value, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mt-2 flex flex-wrap gap-2",
		role: "group",
		"aria-label": "Suggestions d'attentes",
		children: EXPECTATION_SUGGESTIONS.map((phrase) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => onChange(appendSuggestion(value, phrase)),
			className: "rounded-full border border-border bg-background px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring min-h-[32px]",
			"aria-label": `Ajouter : ${phrase}`,
			children: ["+ ", phrase]
		}, phrase))
	});
}
function ImproveListingButton({ title, description, context, onApply, disabled }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [result, setResult] = (0, import_react.useState)(null);
	const [applyTitle, setApplyTitle] = (0, import_react.useState)(true);
	const [applyDesc, setApplyDesc] = (0, import_react.useState)(true);
	const run = async () => {
		if (description.trim().length < 20) {
			toast$1({
				title: "Texte trop court",
				description: "Écrivez au moins 20 caractères avant d'améliorer.",
				variant: "destructive"
			});
			return;
		}
		setLoading(true);
		setResult(null);
		setOpen(true);
		try {
			const { data, error } = await supabase.functions.invoke("improve-sit-description", { body: {
				title,
				description,
				context
			} });
			if (error) throw error;
			if (data?.error) throw new Error(data.error);
			setResult(data);
		} catch (e) {
			toast$1({
				title: "Amélioration impossible",
				description: e?.message || "Réessayez plus tard.",
				variant: "destructive"
			});
			setOpen(false);
		} finally {
			setLoading(false);
		}
	};
	const apply = () => {
		if (!result) return;
		const patch = {};
		if (applyTitle) patch.title = result.title;
		if (applyDesc) patch.description = result.description;
		onApply(patch);
		toast$1({
			title: "Annonce mise à jour",
			description: "Vérifiez le résultat avant de publier."
		});
		setOpen(false);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
		type: "button",
		variant: "outline",
		size: "sm",
		onClick: run,
		disabled: disabled || loading,
		className: "gap-2 text-primary",
		children: [loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaAvatar, { size: 24 }), "Améliorer avec Alma"]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange: setOpen,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-2xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Alma vous propose une amélioration" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Vous choisissez ce que vous gardez. Aucun changement n'est appliqué sans votre validation." })] }),
				loading && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-center py-12 gap-2 text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin" }), " Alma prépare…"]
				}),
				result && !loading && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
									id: "apply-title",
									checked: applyTitle,
									onCheckedChange: (v) => setApplyTitle(!!v)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "apply-title",
									className: "text-sm font-medium",
									children: "Titre proposé"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm bg-muted rounded-md p-3",
								children: result.title
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
									id: "apply-desc",
									checked: applyDesc,
									onCheckedChange: (v) => setApplyDesc(!!v)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "apply-desc",
									className: "text-sm font-medium",
									children: "Description proposée"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm bg-muted rounded-md p-3 whitespace-pre-wrap",
								children: result.description
							})]
						}),
						result.suggestions?.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-medium text-muted-foreground",
								children: "Conseils complémentaires"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "text-xs text-muted-foreground list-disc pl-4 space-y-0.5",
								children: result.suggestions.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: s }, i))
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					onClick: () => setOpen(false),
					children: "Annuler"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: apply,
					disabled: !result || !applyTitle && !applyDesc,
					children: "Appliquer"
				})] })
			]
		})
	})] });
}
var MODERATED_FIELDS = {
	title: {
		label: "Titre de l'annonce",
		anchor: "title-field",
		step: 0
	},
	absenceReason: {
		label: "Pourquoi vous avez besoin d'un gardien",
		anchor: "absence-reason-field",
		step: 0
	},
	sitterExpectations: {
		label: "Ce que vous attendez du gardien",
		anchor: "expectations-field",
		step: 0
	},
	dailyRoutine: {
		label: "Une journée type",
		anchor: "daily-routine-field",
		step: 0
	},
	ownerMessage: {
		label: "Un mot de vous",
		anchor: "owner-message-field",
		step: 0
	},
	flexibleNotes: {
		label: "Précisions sur vos dates flexibles",
		anchor: "flexible-notes-field",
		step: 1
	}
};
/**
* Décision de Jérémie du 01/11/2026 (cas de Marie, onze refus le 29/10 pour une
* participation aux frais de chauffage) : dans une annonce, une mention
* d'argent prévient, elle ne bloque plus la publication. Les autres règles
* (coordonnées, haine, contenu sexuel, escroquerie) restent bloquantes.
*/
var PAYMENT_NOTICE = "Sur Guardiens, la garde se fait normalement sans argent entre membres. Votre annonce peut être publiée, et cette phrase reste visible des gardiens.";
function softenPaymentVerdict(verdict) {
	if (verdict.status !== "block" || verdict.rule !== "payment") return verdict;
	return {
		...verdict,
		status: "warning",
		reasons: [PAYMENT_NOTICE]
	};
}
/**
* Évalue en parallèle chaque champ non vide. Un champ vide n'est jamais envoyé
* à la modération, cela évite un appel inutile et un verdict sans objet.
*/
async function moderateSitFields(values) {
	const entries = Object.keys(MODERATED_FIELDS).map((key) => [key, (values[key] ?? "").trim()]).filter(([, text]) => text.length > 0);
	const results = await Promise.all(entries.map(async ([key, text]) => [key, await moderateContent("sit", text)]));
	const verdicts = {};
	const blocked = [];
	const warned = [];
	results.forEach(([key, raw]) => {
		const verdict = softenPaymentVerdict(raw);
		verdicts[key] = verdict;
		if (verdict.status === "block") blocked.push(key);
		else if (verdict.status === "warning") warned.push(key);
	});
	return {
		verdicts,
		blocked,
		warned
	};
}
/**
* Phrase affichée sous le champ refusé, factuelle et jamais culpabilisante.
* Lot J2c : un passage retenu dit la vérification automatique, la règle en
* cause et l'examen humain sur demande (CGU 14.5) ; une réserve garde ses
* motifs seuls.
*/
function describeFieldRefusal(verdict) {
	if (verdict?.status === "block") return describeRetainedText("sit", verdict);
	const reasons = (verdict?.reasons ?? []).filter(Boolean);
	if (reasons.length > 0) return reasons.join(" · ");
	return "Ce passage ne peut pas être publié tel quel, retirez les coordonnées ou reformulez.";
}
/**
* Lot PUB2 (07/11/2026) : photo que le navigateur ne sait pas lire (fichier
* abîmé, format non pris en charge). Réessayer le même fichier n'y change
* rien, le message le dit (photoUploadErrorMessage).
*/
var PhotoUnreadableError = class extends Error {
	constructor() {
		super("photo_unreadable");
		this.name = "PhotoUnreadableError";
	}
};
var PHOTO_UNREADABLE_MESSAGE = "Cette photo ne peut pas être lue. Choisissez une photo au format JPEG ou PNG, ou prenez-en une avec l'appareil photo.";
var PHOTO_UPLOAD_INTERRUPTED_MESSAGE = "Envoi de la photo interrompu. Réessayez.";
/**
* Lot PUB2 : certains sélecteurs de fichiers (Safari mesuré au navigateur
* de test, sélecteurs de stockage en ligne sur Android) donnent une photo sans
* type. compressImageFile renvoie alors le fichier brut sans le lire ni le
* réduire : une photo de 24 Mo partait telle quelle (refusée par le stockage,
* 5 Mo et JPEG, PNG ou WebP seulement) et un fichier abîmé entrait dans la
* galerie. Le type est déduit de l'extension, JPEG par défaut, pour que la
* photo soit toujours lue puis réduite.
*/
var IMAGE_MIME_BY_EXT = {
	jpg: "image/jpeg",
	jpeg: "image/jpeg",
	png: "image/png",
	webp: "image/webp",
	gif: "image/gif",
	heic: "image/heic",
	heif: "image/heif",
	avif: "image/avif",
	bmp: "image/bmp"
};
function withImageType(file) {
	if (file.type.startsWith("image/")) return file;
	const ext = (file.name.split(".").pop() || "").toLowerCase();
	return new File([file], file.name, { type: IMAGE_MIME_BY_EXT[ext] ?? "image/jpeg" });
}
function photoUploadErrorMessage(error) {
	return error instanceof PhotoUnreadableError ? PHOTO_UNREADABLE_MESSAGE : PHOTO_UPLOAD_INTERRUPTED_MESSAGE;
}
/**
* Envoi d'une photo dans la galerie du profil propriétaire : même stockage,
* même compression, même branchement sur le logement que l'ajout en ligne
* du parcours de création. Renvoie l'URL publique.
*/
async function uploadOwnerGalleryPhoto(userId, file, position = 0) {
	let compressed;
	try {
		compressed = await compressImageFile(withImageType(file), 5, 1200);
	} catch {
		throw new PhotoUnreadableError();
	}
	if (!compressed.type.startsWith("image/")) throw new PhotoUnreadableError();
	const dims = await getImageDimensions(compressed);
	const ext = (compressed.name.split(".").pop() || "jpg").toLowerCase();
	const path = `${userId}/owner-gallery/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
	const { error: uploadErr } = await supabase.storage.from("property-photos").upload(path, compressed);
	if (uploadErr) throw uploadErr;
	const { data: urlData } = supabase.storage.from("property-photos").getPublicUrl(path);
	const { error: insertErr } = await supabase.from("owner_gallery").insert({
		user_id: userId,
		photo_url: urlData.publicUrl,
		caption: "",
		category: "home_life",
		season: null,
		position,
		width: dims.width || null,
		height: dims.height || null
	});
	if (insertErr) throw insertErr;
	try {
		await appendPropertyPhoto(userId, urlData.publicUrl);
	} catch (e) {
		console.error("[uploadOwnerGalleryPhoto] appendPropertyPhoto failed", e);
	}
	return urlData.publicUrl;
}
/**
* Ajout d'une photo sans quitter le parcours de création d'annonce. La photo
* rejoint la galerie du profil, source unique des photos du propriétaire.
* Lot PHOTO1 : la photo est analysée juste après l'ajout (ce qu'elle montre,
* netteté, lumière, rangement) et un conseil s'affiche sous le bouton.
*/
var InlinePhotoUpload = ({ userId, nextPosition = 0, label = "Ajouter une photo", onUploaded }) => {
	const inputRef = (0, import_react.useRef)(null);
	const [uploading, setUploading] = (0, import_react.useState)(false);
	const [tip, setTip] = (0, import_react.useState)(null);
	const handleFile = async (file) => {
		setUploading(true);
		try {
			const url = await uploadOwnerGalleryPhoto(userId, file, nextPosition);
			onUploaded(url);
			toast.success("Photo ajoutée à votre galerie");
			setTip(null);
			analyzeHomePhoto(userId, url).then((r) => setTip(r?.tip ?? null));
		} catch (e) {
			console.error("[InlinePhotoUpload] upload failed", e);
			toast.error(photoUploadErrorMessage(e));
		} finally {
			setUploading(false);
			if (inputRef.current) inputRef.current.value = "";
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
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
			variant: "outline",
			className: "gap-2",
			disabled: uploading,
			onClick: () => inputRef.current?.click(),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CloudUpload, {
				className: "h-4 w-4",
				"aria-hidden": "true"
			}), uploading ? "Envoi en cours…" : label]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			role: "status",
			"aria-live": "polite",
			className: "mt-2 text-sm text-muted-foreground empty:hidden",
			"data-testid": "home-photo-tip",
			children: tip ?? ""
		})
	] });
};
var TYPES = [
	{
		value: "apartment",
		label: "Appartement"
	},
	{
		value: "house",
		label: "Maison"
	},
	{
		value: "farm",
		label: "Ferme"
	},
	{
		value: "chalet",
		label: "Chalet"
	},
	{
		value: "other",
		label: "Autre"
	}
];
var ENVS = [
	{
		value: "city_center",
		label: "Centre-ville"
	},
	{
		value: "suburban",
		label: "Périurbain"
	},
	{
		value: "countryside",
		label: "Campagne"
	},
	{
		value: "mountain",
		label: "Montagne"
	},
	{
		value: "seaside",
		label: "Bord de mer"
	},
	{
		value: "forest",
		label: "Forêt"
	}
];
var COUNTS = [
	"1",
	"2",
	"3",
	"4",
	"5",
	"6"
];
/**
* Description minimale du logement, remplissable sans quitter le parcours.
* Le reste des informations (équipements, description longue) se complète
* ensuite depuis le profil, sans bloquer la publication.
*/
var InlineHousingBlock = ({ userId, onSaved }) => {
	const [type, setType] = (0, import_react.useState)("house");
	const [environment, setEnvironment] = (0, import_react.useState)("countryside");
	const [rooms, setRooms] = (0, import_react.useState)("3");
	const [bedrooms, setBedrooms] = (0, import_react.useState)("1");
	const [saving, setSaving] = (0, import_react.useState)(false);
	const save = async () => {
		setSaving(true);
		try {
			const payload = {
				user_id: userId,
				type,
				environment,
				rooms_count: Number(rooms),
				bedrooms_count: Number(bedrooms)
			};
			const { data, error } = await supabase.from("properties").insert(payload).select("id, type, environment, rooms_count, bedrooms_count").single();
			if (error) throw error;
			onSaved(data);
			toast.success("Logement enregistré");
		} catch (e) {
			console.error("[InlineHousingBlock] save failed", e);
			toast.error("Enregistrement impossible", { description: e?.message || "Réessayez dans un instant, votre saisie est conservée." });
		} finally {
			setSaving(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "setup-housing-type",
							children: "Type de logement"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: type,
							onValueChange: setType,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
								id: "setup-housing-type",
								className: "h-12",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: TYPES.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: t.value,
								children: t.label
							}, t.value)) })]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "setup-housing-env",
							children: "Environnement"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: environment,
							onValueChange: setEnvironment,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
								id: "setup-housing-env",
								className: "h-12",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: ENVS.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: e.value,
								children: e.label
							}, e.value)) })]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "setup-housing-rooms",
							children: "Nombre de pièces"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: rooms,
							onValueChange: setRooms,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
								id: "setup-housing-rooms",
								className: "h-12",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: COUNTS.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: c,
								children: c === "6" ? "Plus de 5" : c
							}, c)) })]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "setup-housing-bedrooms",
							children: "Nombre de chambres"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: bedrooms,
							onValueChange: setBedrooms,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
								id: "setup-housing-bedrooms",
								className: "h-12",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: COUNTS.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: c,
								children: c === "6" ? "Plus de 5" : c
							}, c)) })]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				onClick: save,
				disabled: saving,
				children: saving ? "Enregistrement…" : "Enregistrer mon logement"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: "Vous pourrez enrichir cette description (équipements, ambiance) depuis votre profil, à tout moment."
			})
		]
	});
};
/**
* Prénom, code postal et pays collectés sur place quand ils manquent au
* profil. Ils portent la géolocalisation de l'annonce et son en-tête
* public, et n'étaient demandés nulle part avant ce parcours. Écrit sur
* profiles, sans quitter la création d'annonce ni perdre la saisie en
* cours.
*
* Le pays conditionne le format du code postal : 5 chiffres stricts pour
* la France, format national permissif ailleurs (règle non négociable du
* 16/08/2026, voir src/lib/setupState.ts). Un inscrit hors France peut
* publier une annonce.
*/
var InlineIdentityBlock = ({ userId, initialFirstName, initialPostalCode, initialCountry = "FR", onSaved }) => {
	const [firstName, setFirstName] = (0, import_react.useState)(initialFirstName);
	const [country, setCountry] = (0, import_react.useState)(initialCountry || "FR");
	const [postalCode, setPostalCode] = (0, import_react.useState)(initialPostalCode);
	const [error, setError] = (0, import_react.useState)(null);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const isFrance = country === "FR";
	const save = async () => {
		const cleanName = firstName.trim();
		const cleanPostal = postalCode.trim();
		if (cleanName.length < 2) {
			setError("Indiquez votre prénom, tel qu'il apparaîtra sur votre annonce.");
			return;
		}
		if (!isPostalCodeValidForCountry(cleanPostal, country)) {
			setError(isFrance ? "Indiquez votre code postal à 5 chiffres, par exemple 69001." : "Indiquez le code postal de votre pays (2 à 12 caractères, chiffres et lettres).");
			return;
		}
		setError(null);
		setSaving(true);
		try {
			const { error: updateError } = await supabase.from("profiles").update({
				first_name: cleanName,
				postal_code: cleanPostal,
				country
			}).eq("id", userId);
			if (updateError) throw updateError;
			onSaved({
				firstName: cleanName,
				postalCode: cleanPostal,
				country
			});
			toast.success("Identité enregistrée");
		} catch (e) {
			console.error("[InlineIdentityBlock] save failed", e);
			toast.error("Enregistrement impossible", { description: "Réessayez dans un instant, votre saisie est conservée." });
		} finally {
			setSaving(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "setup-identity-firstname",
							children: "Prénom"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "setup-identity-firstname",
							value: firstName,
							onChange: (e) => setFirstName(e.target.value),
							placeholder: "Ex : Marie",
							autoComplete: "given-name",
							className: "h-12"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "setup-identity-country",
							children: "Pays"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: country,
							onValueChange: (v) => {
								setCountry(v);
								setError(null);
							},
							disabled: saving,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
								id: "setup-identity-country",
								className: "h-12",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Sélectionner un pays" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, {
								className: "max-h-72",
								children: COUNTRIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: c.code,
									children: c.name
								}, c.code))
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "setup-identity-postal",
							children: "Code postal"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "setup-identity-postal",
							value: postalCode,
							onChange: (e) => setPostalCode(isFrance ? e.target.value.replace(/\D/g, "") : e.target.value),
							placeholder: isFrance ? "Ex : 69001" : "Ex : 1000, K1A 0B1",
							inputMode: isFrance ? "numeric" : "text",
							maxLength: isFrance ? 5 : 12,
							autoComplete: "postal-code",
							className: "h-12"
						})]
					})
				]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "text-sm text-destructive",
				children: error
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				onClick: save,
				disabled: saving,
				children: saving ? "Enregistrement..." : "Enregistrer"
			})
		]
	});
};
var Block = ({ title, done, optional = false, children }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
	className: cn("rounded-2xl border p-4 md:p-5", done || optional ? "border-border bg-card" : "border-primary/40 bg-primary/5"),
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-2 mb-3",
		children: [
			done ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
				className: "h-4 w-4 text-primary shrink-0",
				"aria-hidden": "true"
			}) : !optional ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {
				className: "h-4 w-4 text-primary shrink-0",
				"aria-hidden": "true"
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-heading text-base font-semibold",
				children: title
			}),
			optional && !done && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-xs text-muted-foreground",
				children: "Optionnel"
			})
		]
	}), children]
});
/**
* Première étape éditable du parcours : les éléments indispensables à une
* annonce publiable se remplissent ici, sans quitter la page ni perdre la
* saisie déjà commencée. Les animaux sont recommandés, jamais exigés.
* L'identité (prénom, code postal, pays) est collectée ici quand elle
* manque au profil : elle porte la géolocalisation de l'annonce.
*/
var CreateSitSetupStep = ({ userId, firstName, postalCode, country, propertyId, petCount, photos, photoDone, missingLabels, onIdentitySaved, onPropertySaved, onPetsChanged, onPhotoUploaded, onContinue, onBack, onQuit, memberRole, onSitterExit }) => {
	const sitterOnly = memberRole === "sitter";
	const dualRole = memberRole === "both";
	const identityDone = isIdentityComplete(firstName, postalCode, country);
	const housingDone = !!propertyId;
	const petsDone = petCount > 0;
	const allDone = missingLabels.length === 0;
	const remaining = missingLabels.length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "px-4 max-w-3xl mx-auto space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-heading text-2xl md:text-3xl font-bold mb-2",
				children: remaining <= 0 ? "Tout est prêt, votre annonce peut partir" : remaining === 1 ? "Un dernier élément et votre annonce peut partir" : remaining === 2 ? "Deux éléments et votre annonce peut partir" : "Trois éléments et votre annonce peut partir"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Les gardiens choisissent une maison et des animaux, pas seulement des dates. Tout se remplit ici, vous enchaînez ensuite sur votre annonce sans rien perdre."
			})] }),
			sitterOnly && onSitterExit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-border bg-card p-4 flex flex-wrap items-center justify-between gap-3",
				"data-testid": "setup-sitter-exit",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-foreground",
					children: "Vous souhaitez garder chez les autres ? Les annonces des propriétaires vous attendent."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "outline",
					size: "sm",
					onClick: onSitterExit,
					children: "Voir les annonces de garde"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Block, {
				title: "Votre identité",
				done: identityDone,
				children: identityDone ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Votre prénom et votre code postal sont enregistrés. Ils servent à localiser votre annonce."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground mb-3",
					children: "Votre prénom accompagne votre annonce, le code postal permet de la localiser."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineIdentityBlock, {
					userId,
					initialFirstName: firstName,
					initialPostalCode: postalCode,
					initialCountry: country,
					onSaved: onIdentitySaved
				})] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Block, {
				title: "Votre logement",
				done: housingDone,
				children: housingDone ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Votre logement est enregistré. Vous pouvez le détailler plus tard depuis votre profil."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineHousingBlock, {
					userId,
					onSaved: onPropertySaved
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Block, {
				title: "Vos animaux, si vous en avez",
				done: petsDone,
				optional: true,
				children: propertyId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PetsEditor, {
					propertyId,
					onChange: onPetsChanged
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Enregistrez d'abord votre logement juste au dessus, vous pourrez ensuite ajouter vos animaux ici."
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Block, {
				title: "Une photo de votre logement",
				done: photoDone,
				children: [photoDone && photos.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: photos.slice(0, 6).map((url, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: url,
						alt: "",
						loading: "lazy",
						className: "h-20 w-28 rounded-lg object-cover border border-border"
					}, `${url}-${i}`))
				}) : photoDone ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Vous avez déjà une photo pour votre annonce. Vous pouvez en ajouter d'autres si vous le souhaitez."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground mb-3",
					children: "Une seule photo suffit pour commencer, vous pourrez en ajouter d'autres ensuite."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlinePhotoUpload, {
						userId,
						nextPosition: photos.length,
						label: photoDone ? "Ajouter une autre photo" : "Ajouter une photo",
						onUploaded: onPhotoUploaded
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-border bg-card p-4 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						className: "w-full h-12 text-base font-semibold",
						onClick: onContinue,
						disabled: !allDone,
						children: "Continuer vers mon annonce"
					}),
					!allDone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground",
						"aria-live": "polite",
						children: [
							"Il reste à renseigner : ",
							missingLabels.join(", "),
							". Dès que ces éléments sont là, le bouton s'active et vous passez à votre annonce."
						]
					}),
					onBack && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "ghost",
						className: "w-full",
						onClick: onBack,
						children: "Revenir à mon annonce"
					}),
					onQuit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "ghost",
						className: "w-full",
						onClick: onQuit,
						children: "Je préfère faire ça plus tard"
					}),
					dualRole && onSitterExit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onSitterExit,
						className: "block w-full text-center text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground",
						"data-testid": "setup-sitter-exit-link",
						children: "Vous cherchez une garde à faire ? Voir les annonces de garde"
					})
				]
			})
		]
	});
};
/**
* Lot CLE5b1 (09/12/2026) : « La balade préférée de {chien} », côté
* propriétaire, dans « Publier une annonce » (étape des animaux). Attachée au
* logement, reprise à chaque annonce. Départ choisi dans les lieux du guide de
* la commune, sinon posé sur la carte. Enregistrement par walk_save_dog.
*/
var WalkStartMap = lazyWithRetry(() => import("./WalkStartMap-DbkiUwg3.mjs"), "WalkStartMap");
var PLACES_SHOWN = 5;
function Chip({ selected, onClick, children, testId }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick,
		"aria-pressed": selected,
		"data-testid": testId,
		className: `min-h-11 rounded-full border px-4 text-sm transition-colors ${selected ? "border-primary bg-primary/10 text-foreground" : "border-border bg-card text-foreground hover:border-primary/50"}`,
		children
	});
}
function DogWalkCard({ propertyId, dogName, city, departementCode }) {
	const keys = useKeysEnabled();
	const [walk, setWalk] = (0, import_react.useState)(null);
	const [draft, setDraft] = (0, import_react.useState)(() => draftFromWalk(null));
	const [places, setPlaces] = (0, import_react.useState)([]);
	const [showAllPlaces, setShowAllPlaces] = (0, import_react.useState)(false);
	const [otherPlace, setOtherPlace] = (0, import_react.useState)(false);
	const [center, setCenter] = (0, import_react.useState)(null);
	const [open, setOpen] = (0, import_react.useState)(false);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [errors, setErrors] = (0, import_react.useState)([]);
	const [serverError, setServerError] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let alive = true;
		fetchPropertyWalk(propertyId).then((w) => {
			if (!alive) return;
			setWalk(w);
			setDraft(draftFromWalk(w));
		});
		return () => {
			alive = false;
		};
	}, [propertyId]);
	(0, import_react.useEffect)(() => {
		if (!open) return;
		let alive = true;
		fetchStartPlaces(city).then((list) => {
			if (!alive) return;
			setPlaces(list);
			if (list.length === 0) setOtherPlace(true);
		});
		return () => {
			alive = false;
		};
	}, [open, city]);
	(0, import_react.useEffect)(() => {
		if (!otherPlace || center) return;
		if (draft.startLat != null && draft.startLng != null) {
			setCenter([draft.startLat, draft.startLng]);
			return;
		}
		if (places[0]) {
			setCenter([places[0].latitude, places[0].longitude]);
			return;
		}
		geocodeCity(city).then((g) => {
			if (g) setCenter([g.lat, g.lng]);
		});
	}, [
		otherPlace,
		center,
		places,
		city,
		draft.startLat,
		draft.startLng
	]);
	const shownPlaces = (0, import_react.useMemo)(() => showAllPlaces ? places : places.slice(0, PLACES_SHOWN), [places, showAllPlaces]);
	const set = (patch) => {
		setDraft((d) => ({
			...d,
			...patch
		}));
		setServerError(null);
	};
	const openForm = () => {
		setOpen(true);
		try {
			trackEvent("dog_walk_opened", { metadata: {
				source: "create_sit",
				existing: !!walk
			} });
		} catch {}
	};
	const pickPlace = (p) => {
		setOtherPlace(false);
		set({
			startPlaceId: p.id,
			startLabel: p.name,
			startLat: p.latitude,
			startLng: p.longitude
		});
	};
	const save = async () => {
		const found = dogWalkErrors(draft);
		setErrors(found);
		if (found.length > 0) return;
		setSaving(true);
		setServerError(null);
		try {
			const saved = await saveDogWalk(propertyId, dogWalkPayload(draft, city, departementCode));
			setWalk(saved);
			setDraft(draftFromWalk(saved));
			setOpen(false);
			try {
				trackEvent("dog_walk_saved", { metadata: {
					shared: draft.shareInGuide,
					start_from_guide: !!draft.startPlaceId
				} });
			} catch {}
		} catch (e) {
			setServerError(walkErrorMessage(e));
		} finally {
			setSaving(false);
		}
	};
	const title = `La balade préférée de ${dogName}`;
	if (!open) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-border bg-card p-4 md:p-5",
		"data-testid": "dog-walk-card",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "font-heading text-base font-semibold",
			children: title
		}), walk ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mt-1 text-sm text-foreground",
			children: [
				"Départ : ",
				walk.start_label,
				" · ",
				walkDurationLabel(walk.duration_min),
				walk.share_in_guide ? " · partagée dans le guide de " + walk.city : ""
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			type: "button",
			variant: "outline",
			className: "mt-3 min-h-11",
			onClick: openForm,
			"data-testid": "dog-walk-edit",
			children: "Modifier la balade"
		})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-sm text-muted-foreground",
			children: "Votre gardien la retrouve dans l'annonce et le guide de la maison. Elle l'aide à prendre ses repères dès le premier jour."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			type: "button",
			variant: "outline",
			className: "mt-3 min-h-11",
			onClick: openForm,
			"data-testid": "dog-walk-open",
			children: "Ajouter sa balade"
		})] })]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-5 rounded-2xl border border-border bg-card p-4 md:p-5",
		"data-testid": "dog-walk-form",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "space-y-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-heading text-lg font-semibold",
					children: title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Votre gardien la retrouve dans l'annonce et le guide de la maison. Elle l'aide à prendre ses repères dès le premier jour."
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				className: "space-y-2",
				"aria-invalid": errors.includes("start"),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
						className: "mb-2 text-sm font-semibold",
						children: places.length > 0 ? `Le départ, un lieu du guide de ${city}` : "Le départ, un lieu public"
					}),
					shownPlaces.map((p) => {
						const checked = draft.startPlaceId === p.id && !otherPlace;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: `flex min-h-[52px] cursor-pointer items-center gap-3 rounded-xl border px-4 py-2 ${checked ? "border-primary bg-primary/10" : "border-border bg-card"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "radio",
								name: `dog-walk-start-${propertyId}`,
								checked,
								onChange: () => pickPlace(p),
								className: "h-5 w-5 accent-primary"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex flex-col",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm font-semibold",
									children: p.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted-foreground",
									children: walkPlaceSubLabel(p)
								})]
							})]
						}, p.id);
					}),
					places.length > PLACES_SHOWN && !showAllPlaces && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "min-h-11 text-sm font-semibold text-primary",
						onClick: () => setShowAllPlaces(true),
						children: [
							"Voir les ",
							places.length - PLACES_SHOWN,
							" autres lieux"
						]
					}),
					places.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-11 text-sm font-semibold text-primary",
						onClick: () => {
							setOtherPlace(true);
							set({
								startPlaceId: null,
								startLabel: "",
								startLat: null,
								startLng: null
							});
						},
						"data-testid": "dog-walk-other-place",
						children: "Un autre lieu public"
					}),
					otherPlace && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex flex-col gap-1 text-sm font-semibold",
								children: ["Le nom du lieu", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: draft.startLabel,
									maxLength: 80,
									onChange: (e) => set({ startLabel: e.target.value }),
									placeholder: "Parking, place, entrée d'un chemin",
									className: "min-h-12 rounded-xl border border-border bg-background px-3 text-base font-normal"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: "Touchez la carte pour placer le départ."
							}),
							center && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
								fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-[200px] rounded-xl bg-muted" }),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WalkStartMap, {
									center,
									point: draft.startLat != null && draft.startLng != null ? [draft.startLat, draft.startLng] : null,
									onPick: (lat, lng) => set({
										startLat: lat,
										startLng: lng
									}),
									height: 200
								})
							})
						]
					}),
					errors.includes("start") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-destructive",
						children: "Choisissez le point de départ de la balade."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				"aria-invalid": errors.includes("duration"),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
						className: "mb-2 text-sm font-semibold",
						children: "Durée"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: WALK_DURATIONS.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
							selected: draft.durationMin === d,
							onClick: () => set({ durationMin: d }),
							testId: `dog-walk-duration-${d}`,
							children: walkDurationLabel(d)
						}, d))
					}),
					errors.includes("duration") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-destructive",
						children: "Choisissez une durée."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
				className: "mb-2 text-sm font-semibold",
				children: "Distance, à peu près"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: WALK_DISTANCE_BANDS.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
					selected: draft.distanceBand === b,
					onClick: () => set({ distanceBand: draft.distanceBand === b ? null : b }),
					children: WALK_DISTANCE_LABELS[b]
				}, b))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
				className: "mb-2 text-sm font-semibold",
				children: "Le parcours"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: WALK_SHAPES.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
					selected: draft.shape === s,
					onClick: () => set({ shape: draft.shape === s ? null : s }),
					children: WALK_SHAPE_LABELS[s]
				}, s))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
						className: "mb-2 text-sm font-semibold",
						children: dogName
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: WALK_LEASHES.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
							selected: draft.leash === l,
							onClick: () => set({ leash: l }),
							children: WALK_LEASH_LABELS[l]
						}, l))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground",
						children: [WALK_FOREST_LEASH_NOTE, " La balade le rappelle d'elle-même."]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex min-h-11 items-center gap-3 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: draft.water,
							onChange: (e) => set({ water: e.target.checked }),
							className: "h-5 w-5 accent-primary"
						}), "Point d'eau sur le parcours"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex min-h-11 items-center gap-3 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: draft.shade,
							onChange: (e) => set({ shade: e.target.checked }),
							className: "h-5 w-5 accent-primary"
						}), "De l'ombre une bonne partie du chemin"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1 text-sm font-semibold",
				children: [
					"Ce qu'il faut savoir",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						rows: 3,
						value: draft.body,
						maxLength: 600,
						onChange: (e) => set({ body: e.target.value }),
						placeholder: `Le tour du parc, là où ${dogName} aime s'arrêter, ce qui le fait tirer.`,
						className: "rounded-xl border border-border bg-background px-3 py-2 text-base font-normal leading-relaxed",
						"aria-invalid": errors.includes("body")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs font-normal text-muted-foreground",
						children: "Une ou deux phrases. Les numéros et les liens sont retirés à l'enregistrement."
					}),
					errors.includes("body") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-sm font-normal text-destructive",
						children: "Ajoutez une ou deux phrases (20 caractères au moins)."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex items-start gap-3 rounded-xl bg-muted/40 p-3 text-sm leading-snug",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "checkbox",
					checked: draft.shareInGuide,
					onChange: (e) => set({ shareInGuide: e.target.checked }),
					className: "mt-0.5 h-5 w-5 accent-primary",
					"data-testid": "dog-walk-share"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: ["La partager aussi dans le guide de ", city] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-muted-foreground",
						children: [
							"Elle y paraît sous « Proposée par un propriétaire de ",
							city,
							" », détachée de votre annonce, après une relecture de l'équipe."
						]
					})
				] })]
			}),
			keys.enabled && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm font-semibold text-primary",
				"data-testid": "dog-walk-points",
				children: [
					"+10 points pour la balade de ",
					dogName,
					", +10 de plus une fois publiée dans le guide."
				]
			}),
			serverError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "text-sm text-destructive",
				children: serverError
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					className: "min-h-11",
					onClick: save,
					disabled: saving,
					"data-testid": "dog-walk-save",
					children: saving ? "Enregistrement…" : "Enregistrer la balade"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "min-h-11 text-sm font-semibold text-primary",
					onClick: () => setOpen(false),
					children: "Plus tard"
				})]
			})
		]
	});
}
var isFirstNameUsable = (firstName) => (firstName ?? "").trim().length >= 2;
/** Ce qui manque au profil à l'ouverture du formulaire, dans l'ordre d'affichage. */
var entryMissing = (input) => {
	const missing = [];
	if (!input.hasProperty) missing.push("property");
	if (!(input.ownerCity ?? "").trim()) missing.push("city");
	if (!isFirstNameUsable(input.firstName)) missing.push("first_name");
	return missing;
};
/** Les cinq types de logement proposés, dans l'ordre de la spécification. */
var HOUSING_TYPE_CHOICES = [
	{
		value: "house",
		label: "Maison"
	},
	{
		value: "apartment",
		label: "Appartement"
	},
	{
		value: "farm",
		label: "Ferme"
	},
	{
		value: "chalet",
		label: "Chalet"
	},
	{
		value: "other",
		label: "Autre"
	}
];
/** Ligne properties créée par le choix du type seul, comme l'écran P1 de l'arrivée. */
var buildInlineHousingInsert = (userId, type) => ({
	user_id: userId,
	type,
	environment: null,
	rooms_count: null,
	bedrooms_count: null
});
var HOUSING_HELP_TEXT = "Un seul choix suffit, vous complétez la description plus tard depuis votre profil.";
var HOUSING_NOTICE_TEXT = {
	save: "Indiquez votre type de logement pour enregistrer votre brouillon",
	publish: "Indiquez votre type de logement pour enregistrer votre brouillon",
	next: "Indiquez votre type de logement pour continuer"
};
/**
* Champs du profil contrôlés au clic sur « Suivant » de l'étape 0. Ils ne
* conditionnent jamais l'enregistrement du brouillon : seul le logement le
* fait, par contrainte de la base (sits.property_id non nul).
*/
var step0EntryErrors = (input) => {
	const errors = [];
	if (!input.hasProperty) errors.push({
		field: "property",
		anchor: "sit-housing-field"
	});
	if (!(input.ownerCity ?? "").trim() && !(input.sitCity ?? "").trim()) errors.push({
		field: "city",
		anchor: "sit-city-field"
	});
	if (!isFirstNameUsable(input.firstNameAsked ? input.firstNameValue : input.firstName)) errors.push({
		field: "first_name",
		anchor: "sit-first-name-field"
	});
	return errors;
};
/** Prénom proposé d'office depuis les métadonnées du compte, comme P1. */
var firstNameFromAccount = (meta) => {
	const m = meta ?? {};
	const full = (m.full_name || m.name || "").split(" ")[0] || "";
	return (m.given_name || m.first_name || full || "").trim();
};
/**
* Lot ENT1 : le logement se crée en un geste dans le formulaire d'annonce,
* avec le type seul (comme l'écran P1 de l'arrivée). La description se
* complète ensuite depuis le profil.
*/
var InlineHousingTypeChoice = ({ userId, notice, onSaved }) => {
	const [saving, setSaving] = (0, import_react.useState)(null);
	const lockRef = (0, import_react.useRef)(false);
	const choose = async (type) => {
		if (lockRef.current) return;
		lockRef.current = true;
		setSaving(type);
		try {
			const { data, error } = await supabase.from("properties").insert(buildInlineHousingInsert(userId, type)).select("id, type, environment, rooms_count, bedrooms_count").single();
			if (error) throw error;
			onSaved(data);
		} catch (e) {
			console.error("[InlineHousingTypeChoice] save failed", e);
			lockRef.current = false;
			setSaving(null);
			toast.error("Enregistrement impossible", { description: "Réessayez dans un instant, votre saisie est conservée." });
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		id: "sit-housing-field",
		"data-testid": "sit-housing-field",
		className: cn("scroll-mt-24 rounded-xl border p-4", notice ? "border-destructive bg-destructive/5" : "border-input bg-card"),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				id: "sit-housing-label",
				className: "text-sm font-medium text-foreground",
				children: "Votre logement"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground mt-0.5 mb-3",
				children: HOUSING_HELP_TEXT
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				role: "group",
				"aria-labelledby": "sit-housing-label",
				className: "grid grid-cols-2 sm:grid-cols-5 gap-2",
				children: HOUSING_TYPE_CHOICES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: saving !== null,
					onClick: () => void choose(c.value),
					className: cn("min-h-[44px] rounded-lg border px-3 py-2 text-sm font-medium transition-colors", saving === c.value ? "border-primary bg-primary/10 ring-2 ring-primary/30" : "border-input bg-background hover:bg-accent/40", saving !== null && saving !== c.value && "opacity-60"),
					children: saving === c.value ? "Enregistrement…" : c.label
				}, c.value))
			}),
			notice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "mt-3 text-sm font-medium text-destructive",
				children: notice
			})
		]
	});
};
/** Commune prête à être écrite sur le profil, ou null. */
var placeToWrite = (o) => {
	const city = o.city.trim();
	if (city.length < 2) return null;
	const country = (o.country || "").trim().toUpperCase();
	if (country === "FR") {
		if (!isPostalCodeValidForCountry(o.postalCode, "FR")) return null;
		return {
			city,
			postal_code: o.postalCode.trim(),
			country: "FR",
			departement_code: departmentCodeFromPostal(o.postalCode)
		};
	}
	if (!country) return null;
	return {
		city,
		country
	};
};
/**
* Lot ENT1 : quand le profil n'a pas de commune, elle se saisit dans le
* formulaire d'annonce avec le même composant que l'écran P1 de l'arrivée,
* et s'écrit sur le profil (commune, code postal, pays). Le géocodage du
* profil part comme d'habitude, par le déclencheur de la base.
*/
var InlineProfilePlaceBlock = ({ userId, initialPostalCode, initialCountry, invalid, onSaved }) => {
	const [city, setCity] = (0, import_react.useState)("");
	const [postalCode, setPostalCode] = (0, import_react.useState)(initialPostalCode);
	const [country, setCountry] = (0, import_react.useState)(initialCountry || "FR");
	const [saved, setSaved] = (0, import_react.useState)(false);
	const [failed, setFailed] = (0, import_react.useState)(false);
	const lastWrittenRef = (0, import_react.useRef)("");
	(0, import_react.useEffect)(() => {
		const write = placeToWrite({
			city,
			postalCode,
			country
		});
		if (!write) return;
		const signature = JSON.stringify(write);
		if (signature === lastWrittenRef.current) return;
		const t = setTimeout(async () => {
			const { error } = await supabase.from("profiles").update(write).eq("id", userId);
			if (error) {
				console.error("[InlineProfilePlaceBlock] save failed", error);
				setFailed(true);
				return;
			}
			lastWrittenRef.current = signature;
			setFailed(false);
			setSaved(true);
			onSaved({
				city: String(write.city),
				postalCode: typeof write.postal_code === "string" ? write.postal_code : postalCode,
				country: String(write.country)
			});
		}, 700);
		return () => clearTimeout(t);
	}, [
		city,
		postalCode,
		country,
		userId
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		id: "sit-city-field",
		"data-testid": "sit-city-field",
		className: cn("scroll-mt-24", invalid && !saved && "rounded-xl border border-destructive bg-destructive/5 p-3"),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-medium text-foreground",
				children: "Commune de votre logement"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground mt-0.5 mb-2",
				children: "Indiquez la commune de votre logement pour que les gardiens sachent où se trouve la garde."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PostalCodeCityFields, {
				city,
				postalCode,
				country,
				cityLabel: "Commune",
				cityId: "sit_city_required",
				postalId: "sit_postal_required",
				inputClassName: "h-12 text-base rounded-lg",
				onChange: (v) => {
					setSaved(false);
					if (v.city !== void 0) setCity(v.city);
					if (v.postal_code !== void 0) setPostalCode(v.postal_code);
					if (v.country !== void 0) setCountry(v.country ?? null);
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "mt-2 text-xs text-muted-foreground min-h-[1rem]",
				children: saved ? "Commune enregistrée sur votre profil." : ""
			}),
			invalid && !saved && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "text-sm font-medium text-destructive",
				children: "Indiquez la commune de votre logement pour continuer"
			}),
			failed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "text-sm font-medium text-destructive",
				children: "Enregistrement impossible pour le moment, votre saisie est conservée."
			})
		]
	});
};
/**
* Parcours express « Deux gestes, et elle est en ligne » (lot N5).
* Logique pure : libellés, raccourcis de dates, textes proposés.
* Règle : aucun genre deviné pour les animaux, aucun détail inventé.
*/
/** Express par défaut, sauf sortie explicite, republication ou reprise d'un brouillon. */
function readExpressParams(params) {
	const explicitlyRequested = params.get("express") === "1";
	const express = !(params.get("express") === "0" || [
		"from",
		"mode",
		"draftId",
		"resume"
	].some((key) => params.has(key)));
	const p = params.get("periode");
	return {
		express,
		period: isDeparturePeriod(p) ? p : "plus_tard",
		byDefault: !explicitlyRequested
	};
}
/** Express actif seulement pour un logement décrit, après l'écran de prérequis. */
var isExpressActive = (o) => o.requested && o.hasProperty && !o.showSetup && !o.loading;
/** « Mila », « Mila et Rex », « Mila, Rex et Nala ». Jamais d'espèce ni de genre. */
var petNames = (pets) => pets.map((p) => capitalizePetName(p.name)).filter(Boolean);
/** Énumération française : virgules, et « et » seulement avant le dernier élément. */
function joinFr(items) {
	if (items.length === 0) return "";
	if (items.length === 1) return items[0];
	return `${items.slice(0, -1).join(", ")} et ${items[items.length - 1]}`;
}
function joinPetNames(pets) {
	return joinFr(petNames(pets));
}
var EXPRESS_PERIOD_HEADER = {
	noel: "Votre annonce de Noël",
	hiver: "Votre annonce de cet hiver",
	printemps: "Votre annonce de ce printemps",
	ete: "Votre annonce de cet été",
	plus_tard: "Votre annonce"
};
var TITLE_PERIOD = {
	noel: " pendant les fêtes",
	hiver: " cet hiver",
	printemps: " ce printemps",
	ete: " cet été",
	plus_tard: ""
};
/** Première formulation de chaque période (reprise par les tests et l'aperçu). */
var EXPRESS_REASON = {
	noel: "Nous partons pour les fêtes de fin d'année.",
	hiver: "Nous partons cet hiver.",
	printemps: "Nous partons au printemps.",
	ete: "Nous partons cet été.",
	plus_tard: "Nous partons quelques jours."
};
/**
* Lot L2 élargi (08/11/2026, demande de Jérémie : qu'Alma écrive autre chose
* d'une annonce à l'autre) : plusieurs formulations par phrase, tirées par
* annonce. Chacune reprend les seuls faits déclarés (période, noms et espèces
* des animaux, commune) : aucun proche, aucun lieu, aucun créneau, aucun genre.
*/
var REASON_VARIANTS = {
	noel: [
		EXPRESS_REASON.noel,
		"Nous nous absentons pour les fêtes de fin d'année.",
		"Les fêtes de fin d'année nous éloignent de la maison."
	],
	hiver: [
		EXPRESS_REASON.hiver,
		"Nous nous absentons cet hiver.",
		"Un départ cet hiver nous éloigne de la maison."
	],
	printemps: [
		EXPRESS_REASON.printemps,
		"Nous nous absentons au printemps.",
		"Un départ au printemps nous éloigne de la maison."
	],
	ete: [
		EXPRESS_REASON.ete,
		"Nous nous absentons cet été.",
		"Un départ cet été nous éloigne de la maison."
	],
	plus_tard: [
		EXPRESS_REASON.plus_tard,
		"Nous nous absentons quelques jours.",
		"Un départ nous éloigne de la maison quelques jours."
	]
};
/** Lot DEP4 : toutes les phrases d'absence proposées (un choix de motif peut les remplacer). */
var ALL_EXPRESS_REASONS = Object.values(REASON_VARIANTS).flat();
/** Indice stable tiré d'une graine (identifiant de brouillon ou de membre). Sans graine : 0. */
function expressVariantIndex(seed, slot) {
	if (!seed) return 0;
	let h = 2166136261 ^ slot * 2654435761;
	for (let i = 0; i < seed.length; i++) {
		h ^= seed.charCodeAt(i);
		h = Math.imul(h, 16777619);
	}
	return (h >>> 0) % 3;
}
function speciesPhrase(pets) {
	const kinds = new Set(pets.map((p) => String(p.species ?? "")));
	const onlyDogs = [...kinds].every((k) => k === "dog");
	const onlyCats = [...kinds].every((k) => k === "cat");
	const dogsCats = [...kinds].every((k) => k === "dog" || k === "cat");
	if (onlyDogs) return "les chiens";
	if (onlyCats) return "les chats";
	if (dogsCats) return "les chiens et les chats";
	return "les animaux";
}
function proposeExpressTexts(o) {
	const names = joinPetNames(o.pets);
	const city = (o.city ?? "").trim();
	const where = city ? `, à ${city}` : "";
	const period = TITLE_PERIOD[o.period];
	const [ti, ri, ei] = [
		0,
		1,
		2
	].map((slot) => expressVariantIndex(o.seed, slot));
	const named = petNames(o.pets).length;
	const plural = named > 0 ? named > 1 : o.pets.length > 1;
	let title = (names ? [
		`Garde de ${names}${period}${where}`,
		`Une présence pour ${names}${period}${where}`,
		`${names} ${plural ? "attendent leur" : "attend son"} gardien${period}${where}`
	] : [
		`Garde de la maison${period}${where}`,
		`Une présence à la maison${period}${where}`,
		`La maison attend son gardien${period}${where}`
	])[ti];
	if (title.length > 120) title = `Garde de la maison${period}${where}`.slice(0, 120);
	let sitterExpectations;
	if (o.pets.length > 0) {
		const subject = names || (plural ? "Nos animaux" : "Notre animal");
		const who = names || (plural ? "nos animaux" : "notre animal");
		const kinds = speciesPhrase(o.pets);
		sitterExpectations = [
			`${subject} ${plural ? "restent" : "reste"} à la maison avec ${plural ? "leurs" : "ses"} habitudes. Nous cherchons une personne attentive, à l'aise avec ${kinds}.`,
			`${subject} ${plural ? "gardent leur" : "garde son"} rythme à la maison. Nous aimerions confier la maison à une personne à l'aise avec ${kinds}.`,
			`Nous cherchons une personne à l'aise avec ${kinds} pour veiller sur ${who} et sur la maison.`
		][ei];
	} else sitterExpectations = [
		"Nous cherchons une personne attentive pour prendre soin de la maison pendant notre absence.",
		"Nous aimerions confier la maison à une personne attentive pendant notre absence.",
		"Une présence attentive à la maison pendant notre absence nous rassurerait."
	][ei];
	return {
		title,
		absenceReason: REASON_VARIANTS[o.period][ri],
		sitterExpectations
	};
}
var NOEL_DATE_PRESETS = [
	{
		key: "noel_full",
		label: "19 déc. au 3 janv.",
		start: "2026-12-19",
		end: "2027-01-03"
	},
	{
		key: "noel_first",
		label: "20 au 27 déc.",
		start: "2026-12-20",
		end: "2026-12-27"
	},
	{
		key: "noel_second",
		label: "26 déc. au 2 janv.",
		start: "2026-12-26",
		end: "2027-01-02"
	}
];
/** Raccourcis dont la date de début n'est pas passée. */
var validPresets = (today) => NOEL_DATE_PRESETS.filter((p) => p.start >= today);
var firstValidPreset = (today) => validPresets(today)[0] ?? null;
/**
* Lot DATE3 (06/12/2026) : jour complet et réel au format AAAA-MM-JJ.
* Firefox laisse saisir une année à 5 chiffres dans un champ date
* (« 20266-12-20 ») : la valeur n'est alors pas un jour lisible.
*/
function isIsoDay(value) {
	if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
	const d = /* @__PURE__ */ new Date(`${value}T12:00:00Z`);
	return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}
/**
* Date du lendemain au format AAAA-MM-JJ, chaîne vide si la date n'est pas un
* jour lisible. Lot DATE3 : avant, toISOString levait « invalid date » (Firefox)
* pendant le rendu et faisait tomber toute la page de création d'annonce.
*/
function nextDay(date) {
	if (!isIsoDay(date)) return "";
	const d = /* @__PURE__ */ new Date(`${date}T12:00:00Z`);
	d.setUTCDate(d.getUTCDate() + 1);
	return d.toISOString().slice(0, 10);
}
var HOUSING_LABEL = {
	house: "votre maison",
	apartment: "votre appartement",
	farm: "votre ferme",
	chalet: "votre chalet",
	other: "votre logement"
};
var housingLabel = (type) => HOUSING_LABEL[String(type ?? "")] ?? "votre logement";
/** « On a repris votre maison, Mila et Rex et votre commune. » */
function alreadyFilledPhrase(o) {
	const parts = [housingLabel(o.propertyType), ...petNames(o.pets)];
	if ((o.city ?? "").trim()) parts.push("votre commune");
	return `On a repris ${joinFr(parts)}. Ajoutez une photo, choisissez vos dates, relisez le texte.`;
}
/**
* Brouillon repris : ce qui est déjà écrit (titre non vide, champ d'au moins
* `min` caractères) est conservé, le reste reçoit la proposition.
*/
function mergeExpressTexts(existing, proposed, min) {
	return {
		title: existing.title.trim() ? existing.title : proposed.title,
		absenceReason: existing.absenceReason.trim().length >= min ? existing.absenceReason : proposed.absenceReason,
		sitterExpectations: existing.sitterExpectations.trim().length >= min ? existing.sitterExpectations : proposed.sitterExpectations
	};
}
/**
* Lot L5 (08/11/2026, arène tableau de bord v2, emprunt A-02) : les dates de
* la publication rapide en une seule carte.
*
* Dates connues : une phrase (« Du 19 décembre au 3 janvier · 15 nuits ») et
* « Modifier », qui ouvre une feuille du bas (raccourcis de Noël en liste,
* autres dates, « Valider ces dates »). La feuille suit le clavier et se
* referme au geste Retour (lot L1).
* Dates inconnues : les deux champs, directement dans la carte.
*/
/** « Du 19 décembre au 3 janvier · 15 nuits », null si une date manque ou si la fin précède le début. */
function expressDatesPhrase(start, end) {
	const a = storyDate(start);
	const b = storyDate(end);
	const nights = daysBetween(start, end);
	if (!a || !b || nights === null || nights <= 0) return null;
	return `Du ${a} au ${b} · ${nights} nuit${nights > 1 ? "s" : ""}`;
}
/** Dates acceptables : début à partir d'aujourd'hui, fin après le début. */
var datesValid = (start, end, today) => isIsoDay(start) && isIsoDay(end) && start >= today && end > start;
var DateFields = ({ idPrefix, start, end, today, onStart, onEnd }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "grid grid-cols-2 gap-3",
	"data-testid": "express-date-inputs",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
		htmlFor: `${idPrefix}-start`,
		className: "mb-1 block text-[14px] text-foreground/80",
		children: "Début"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
		id: `${idPrefix}-start`,
		type: "date",
		min: today,
		value: start,
		className: "h-12 text-base",
		onChange: (e) => onStart(e.target.value)
	})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
		htmlFor: `${idPrefix}-end`,
		className: "mb-1 block text-[14px] text-foreground/80",
		children: "Fin"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
		id: `${idPrefix}-end`,
		type: "date",
		min: isIsoDay(start) ? nextDay(start) : today,
		value: end,
		className: "h-12 text-base",
		onChange: (e) => onEnd(e.target.value)
	})] })]
});
function ExpressDatesCard(p) {
	const phrase = expressDatesPhrase(p.startDate, p.endDate);
	const presets = p.period === "noel" ? validPresets(p.today) : [];
	const [open, setOpen] = (0, import_react.useState)(false);
	const [draft, setDraft] = (0, import_react.useState)({
		start: p.startDate,
		end: p.endDate,
		method: "autres"
	});
	(0, import_react.useEffect)(() => {
		if (!open) return;
		const isPreset = presets.some((d) => d.start === p.startDate && d.end === p.endDate);
		setDraft({
			start: p.startDate,
			end: p.endDate,
			method: isPreset ? "preset" : "autres"
		});
	}, [
		open,
		p.startDate,
		p.endDate
	]);
	const draftOk = datesValid(draft.start, draft.end, p.today);
	const draftPhrase = expressDatesPhrase(draft.start, draft.end);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		id: "express-dates",
		className: "scroll-mt-24 rounded-2xl border border-border bg-card p-5",
		"data-testid": "express-dates",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-heading text-[19px] text-foreground",
				children: "Vos dates"
			}),
			phrase ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex items-center justify-between gap-3",
				"data-testid": "express-dates-summary",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "min-w-0 text-[16px] font-semibold leading-snug text-foreground",
					children: phrase
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setOpen(true),
					className: "min-h-[44px] shrink-0 rounded-full border-[1.5px] border-border px-4 text-[15px] font-semibold text-foreground",
					children: "Modifier"
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DateFields, {
					idPrefix: "express",
					start: p.startDate,
					end: p.endDate,
					today: p.today,
					onStart: (v) => p.onDates(v, p.endDate, "autres"),
					onEnd: (v) => p.onDates(p.startDate, v, "autres")
				})
			}),
			p.dateError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-destructive",
				children: p.dateError
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mt-4 flex min-h-[44px] items-center gap-3 text-[15px] text-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
					checked: p.flexibleDates,
					onCheckedChange: (v) => p.onFlexibleDates(v === true)
				}), "Mes dates sont flexibles"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
				open,
				onOpenChange: setOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
					side: "bottom",
					className: "max-h-[90dvh] overflow-y-auto rounded-t-3xl px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]",
					"data-testid": "express-dates-sheet",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, {
							className: "text-left",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, {
								className: "font-heading text-[22px]",
								children: "Vos dates"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, {
								className: "text-[15px]",
								children: "Choisissez la période de la garde."
							})]
						}),
						presets.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-4 space-y-2",
							role: "radiogroup",
							"aria-label": "Pour Noël",
							"data-testid": "express-date-presets",
							children: presets.map((d) => {
								const on = draft.start === d.start && draft.end === d.end;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									role: "radio",
									"aria-checked": on,
									onClick: () => setDraft({
										start: d.start,
										end: d.end,
										method: "preset"
									}),
									className: cn("flex min-h-[52px] w-full items-center rounded-2xl border-[1.5px] px-4 text-left text-[15px] font-semibold", on ? "border-primary bg-primary/10 text-foreground" : "border-border bg-card text-foreground"),
									children: expressDatesPhrase(d.start, d.end)
								}) }, d.key);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-5 text-[14px] font-semibold text-foreground",
							children: presets.length > 0 ? "Autres dates" : "Début et fin"
						}),
						draftOk && draftPhrase && draft.method === "autres" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-[14px] text-foreground/80",
							"data-testid": "express-dates-draft",
							children: draftPhrase
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DateFields, {
								idPrefix: "express-sheet",
								start: draft.start,
								end: draft.end,
								today: p.today,
								onStart: (v) => setDraft((d) => ({
									...d,
									start: v,
									method: "autres"
								})),
								onEnd: (v) => setDraft((d) => ({
									...d,
									end: v,
									method: "autres"
								}))
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: !draftOk,
							onClick: () => {
								p.onDates(draft.start, draft.end, draft.method);
								setOpen(false);
							},
							className: "mt-5 flex min-h-[50px] w-full items-center justify-center rounded-full bg-primary px-5 text-[16px] font-semibold text-primary-foreground disabled:opacity-50",
							"data-testid": "express-dates-validate",
							children: "Valider ces dates"
						})
					]
				})
			})
		]
	});
}
/**
* Écran unique du parcours express (lot N5), mobile d'abord.
* Composant de présentation : tout l'état et la publication restent dans
* CreateSit, qui passe les mêmes valeurs et le même handlePublish.
*/
/** Libellés du pied alignés sur les champs de l'écran express. */
function expressBlockerLabel(b) {
	if (b.id === "desc-reason") return "Quelques mots de plus sur votre départ";
	if (b.id === "desc-expectations") return "Quelques mots de plus sur vos attentes";
	if (b.id === "title") return "Titre";
	if (b.id === "dates") return "Vos dates";
	if (b.id === "photo") return "Une photo de chez vous";
	return b.label;
}
/**
* Lot DEP2 (16/12/2026, audit claude/lots/audit-depot-annonce-16-decembre-2026.md) :
* champ visé par chaque bloquant. Un toucher sur « Publier mon annonce » quand
* il manque quelque chose amène à ce champ (le bouton reste lisible, jamais
* pâle comme un bouton cassé).
*/
var EXPRESS_BLOCKER_TARGET = {
	photo: "express-photo",
	dates: "express-dates",
	"date-past": "express-dates",
	"date-error": "express-dates",
	title: "express-title",
	"title-long": "express-title",
	"desc-reason": "express-reason",
	"desc-expectations": "express-expect",
	"desc-two-fields": "express-reason"
};
/** Ligne unique du pied : « Il manque : vos dates, une photo de chez vous ». */
function expressMissingLine(labels) {
	if (labels.length === 0) return "";
	return `Il manque : ${labels.map((l) => l.charAt(0).toLowerCase() + l.slice(1)).join(", ")}`;
}
/** L'erreur de dates s'affiche déjà sous les dates : jamais une seconde fois dans le pied. */
var DATE_ERROR_IDS = /* @__PURE__ */ new Set(["date-past", "date-error"]);
var today = () => localTodayIso();
var Card = ({ children, className, id }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
	id,
	className: cn("scroll-mt-24 rounded-2xl border border-border bg-card p-5", className),
	children
});
var CreateSitExpress = (p) => {
	useHideBottomNav(true);
	const cameraRef = (0, import_react.useRef)(null);
	const footerBlockers = p.blocking.filter((b) => !(p.dateError && DATE_ERROR_IDS.has(b.id)));
	const goToFirstBlocker = () => {
		const first = p.blocking[0];
		const id = first ? EXPRESS_BLOCKER_TARGET[first.id] : null;
		const el = id ? document.getElementById(id) : null;
		trackEvent("sit_publish_blocked", { metadata: {
			flow: "express",
			blockers: p.blocking.map((b) => b.id),
			target: id
		} });
		if (!el) return;
		el.scrollIntoView?.({
			behavior: "smooth",
			block: "center"
		});
		(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLButtonElement ? el : el.querySelector("input:not([type=hidden]), textarea, button"))?.focus?.({ preventScroll: true });
	};
	const galleryRef = (0, import_react.useRef)(null);
	const names = joinPetNames(p.pets);
	const pickFile = (e) => {
		const f = e.target.files?.[0];
		if (f) p.onPhotoFile(f);
		e.target.value = "";
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen min-w-0 bg-background pb-[calc(8rem+env(safe-area-inset-bottom))]",
		"data-testid": "sit-express",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "sticky top-0 z-20 flex items-center gap-3 border-b border-border bg-background/95 px-4 py-3 backdrop-blur",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: p.onBack,
						"aria-label": "Retour",
						className: "flex h-[44px] w-[44px] items-center justify-center rounded-full hover:bg-muted",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
							className: "h-5 w-5",
							"aria-hidden": "true"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "min-w-0 flex-1 truncate text-[15px] font-semibold text-foreground",
						children: EXPRESS_PERIOD_HEADER[p.period]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "shrink-0 rounded-full bg-primary/10 px-3 py-1 text-[13px] font-semibold text-primary",
						"data-testid": "express-readiness",
						children: [
							"Prête à ",
							p.readinessPercent,
							" %"
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto w-full min-w-0 max-w-[640px] space-y-5 px-4 pt-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-heading text-[30px] leading-tight text-foreground",
						children: "Deux gestes, et elle est en ligne."
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-[15.5px] leading-relaxed text-muted-foreground",
						children: alreadyFilledPhrase({
							propertyType: p.propertyType,
							pets: p.pets,
							city: p.city
						})
					})] }),
					p.publishedSitId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-2xl border border-primary/30 bg-primary/5 p-5",
						"data-testid": "express-already-online",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[16px] font-semibold text-foreground",
							children: "Votre annonce est déjà en ligne"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: `/sits/${p.publishedSitId}`,
							className: "mt-1 inline-block text-[15px] font-semibold text-primary underline-offset-4 hover:underline",
							children: "Voir mon annonce"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
						id: "express-photo",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-heading text-[19px] text-foreground",
								children: "Une photo de chez vous"
							}),
							p.photoUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 flex items-center gap-3",
								"data-testid": "express-photo-done",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: p.photoUrl,
									alt: "Photo de chez vous",
									className: "h-[56px] w-[56px] rounded-xl object-cover"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-2 text-[15px] text-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "flex h-[24px] w-[24px] items-center justify-center rounded-full bg-primary/15 text-primary",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
											className: "h-[14px] w-[14px]",
											"aria-hidden": "true"
										})
									}), "Photo ajoutée"]
								})]
							}) : null,
							p.photoUrl && p.photoTip ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								role: "status",
								className: "mt-2 text-[14px] text-muted-foreground",
								"data-testid": "express-photo-tip",
								children: p.photoTip
							}) : null,
							p.photoUrl ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 rounded-2xl border-2 border-dashed border-primary/30 bg-primary/5 p-4",
								"data-testid": "express-photo-empty",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										ref: cameraRef,
										type: "file",
										accept: "image/*",
										capture: "environment",
										className: "sr-only",
										onChange: pickFile,
										"aria-label": "Prendre une photo"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										ref: galleryRef,
										type: "file",
										accept: "image/*",
										className: "sr-only",
										onChange: pickFile,
										"aria-label": "Choisir dans ma galerie"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-col gap-2 sm:flex-row",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											type: "button",
											className: "h-[46px] flex-1 gap-2 rounded-full",
											disabled: p.uploading,
											onClick: () => cameraRef.current?.click(),
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, {
													className: "h-4 w-4",
													"aria-hidden": "true"
												}),
												" ",
												p.uploading ? "Envoi en cours…" : "Prendre une photo"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											type: "button",
											variant: "outline",
											className: "h-[46px] flex-1 gap-2 rounded-full",
											disabled: p.uploading,
											onClick: () => galleryRef.current?.click(),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePlus, {
												className: "h-4 w-4",
												"aria-hidden": "true"
											}), " Choisir dans ma galerie"]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-3 text-[14px] text-muted-foreground",
										children: "La maison vue de l'extérieur, la pièce de vie ou la chambre, prise en journée."
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExpressDatesCard, {
						period: p.period,
						today: today(),
						startDate: p.startDate,
						endDate: p.endDate,
						onDates: p.onDates,
						dateError: p.dateError,
						flexibleDates: p.flexibleDates,
						onFlexibleDates: p.onFlexibleDates
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-heading text-[19px] text-foreground",
						children: "Votre texte, proposé par Alma"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "express-title",
									className: "mb-1 block text-sm",
									children: "Titre"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "express-title",
									value: p.title,
									maxLength: 120,
									className: "h-12 text-base",
									onChange: (e) => p.onTitle(e.target.value)
								}),
								p.moderationNotice?.("title")
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "express-reason",
									className: "mb-1 block text-sm",
									children: "Pourquoi vous partez"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mb-2 flex flex-wrap gap-2",
									role: "group",
									"aria-label": "Motif du départ",
									"data-testid": "express-reason-chips",
									children: REASON_CHIPS.map((c) => {
										const on = c.sentence !== "" && p.absenceReason.trim() === c.sentence;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											"aria-pressed": on,
											"data-testid": `express-reason-${c.key}`,
											className: `min-h-[42px] rounded-full border-[1.5px] px-4 text-[15px] font-medium transition-colors ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:border-primary/60"}`,
											onClick: () => {
												trackEvent("sits_express_reason_chip", {
													source: "/sits/create",
													metadata: { chip: c.key }
												});
												if (c.sentence && reasonIsReplaceable(p.absenceReason, ALL_EXPRESS_REASONS)) p.onAbsenceReason(c.sentence);
												if (!c.sentence) document.getElementById("express-reason")?.focus();
											},
											children: c.label
										}, c.key);
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									id: "express-reason",
									value: p.absenceReason,
									className: "min-h-[72px] text-base",
									onChange: (e) => p.onAbsenceReason(e.target.value)
								}),
								p.moderationNotice?.("absenceReason")
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "express-expect",
									className: "mb-1 block text-sm",
									children: "Ce que vous attendez du gardien"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									id: "express-expect",
									value: p.sitterExpectations,
									className: "min-h-[96px] text-base",
									onChange: (e) => p.onSitterExpectations(e.target.value)
								}),
								p.moderationNotice?.("sitterExpectations")
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[14px] text-muted-foreground",
								children: "Écrit à partir de votre profil. Modifiez-le librement."
							})
						]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-2xl bg-secondary/10 p-5",
						"data-testid": "express-already",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-[12px] font-semibold uppercase tracking-[0.14em] text-secondary",
							children: "Déjà renseigné"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "mt-2 space-y-1 text-[15px] text-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [housingLabel(p.propertyType).replace(/^votre /, (m) => m.charAt(0).toUpperCase() + m.slice(1)), p.city ? ` à ${p.city}` : ""] }),
								names && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: names }),
								p.postalCode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Code postal ", p.postalCode] })
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "pb-2 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: p.stepsHref,
							"data-testid": "express-switch-to-steps",
							className: "flex min-h-11 w-full items-center justify-center text-center text-[14px] text-muted-foreground underline underline-offset-4 hover:text-foreground",
							onClick: (event) => {
								event.preventDefault();
								p.onSwitchToSteps();
							},
							children: "Je préfère remplir mon annonce en détail"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-center text-[13px] text-muted-foreground",
							children: "Publier est gratuit. Les gardiens vous écrivent, et c'est vous qui choisissez."
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
				className: "fixed inset-x-0 bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px))] z-40 md:bottom-[var(--cookie-banner-h,0px)] border-t border-border bg-background/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-2.5 backdrop-blur",
				"data-testid": "express-footer",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto w-full max-w-[640px]",
					children: [footerBlockers.length > 0 && !p.publishedSitId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						id: "express-blockers-line",
						className: "mb-1.5 text-center text-[14px] font-medium text-foreground/80",
						"data-testid": "express-blockers",
						children: expressMissingLine(footerBlockers.map(expressBlockerLabel))
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: p.publishedSitId ? "outline" : "default",
						className: "h-[50px] w-full rounded-full text-[16px]",
						disabled: p.publishing,
						"aria-describedby": footerBlockers.length > 0 ? "express-blockers-line" : void 0,
						onClick: p.blocking.length > 0 && !p.publishedSitId ? goToFirstBlocker : p.onPublish,
						"data-blocked": p.blocking.length > 0 ? "true" : void 0,
						children: p.publishing ? "Publication en cours…" : p.publishedSitId ? "Publier une autre annonce" : "Publier mon annonce"
					})]
				})
			})
		]
	});
};
var NARROW_SPACES = new RegExp(`[${String.fromCharCode(8239)}${String.fromCharCode(160)}]`, "g");
var fmt = (n) => n.toLocaleString("fr-FR").replace(NARROW_SPACES, " ");
function cleanNames(names) {
	const out = [];
	for (const raw of names ?? []) {
		const n = (raw ?? "").trim().split(/\s+/)[0] ?? "";
		if (n.length < 2 || out.includes(n)) continue;
		out.push(n);
		if (out.length === 3) break;
	}
	return out;
}
function buildNearbyProof(input) {
	const local = typeof input.localCount === "number" ? Math.floor(input.localCount) : null;
	const national = typeof input.nationalCount === "number" ? Math.floor(input.nationalCount) : null;
	const tail = "Ceux que votre garde intéresse vous écrivent.";
	if (local !== null && local >= 5) {
		const names = cleanNames(input.names);
		const others = local - names.length;
		let who = "Ils voient";
		if (names.length === 3 && others > 0) who = `${names[0]}, ${names[1]}, ${names[2]} et ${fmt(others)} ${others > 1 ? "autres" : "autre"} voient`;
		return {
			scope: "local",
			count: local,
			headline: `${fmt(local)} gardiens à moins de 50 km de chez vous`,
			line: `${who} votre annonce dès sa publication. ${tail}`,
			names: who === "Ils voient" ? [] : names
		};
	}
	if (national !== null && national >= 5) return {
		scope: "national",
		count: national,
		headline: `${fmt(national)} gardiens inscrits sur Guardiens`,
		line: `Ils voient votre annonce dès sa publication. ${tail}`,
		names: []
	};
	return null;
}
/** Distance en km entre deux points (haversine). */
function kmBetween(a, b) {
	const rad = (d) => d * Math.PI / 180;
	const dLat = rad(b.lat - a.lat);
	const dLng = rad(b.lng - a.lng);
	const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
	return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
}
/** Trois gardiens au plus, les plus proches dans le rayon, photo d'abord. */
function pickNearbyFaces(me, rows) {
	return rows.filter((r) => r.id !== me.id && !!r.first_name && r.first_name.trim().length >= 2 && typeof r.latitude_approx === "number" && typeof r.longitude_approx === "number").map((r) => ({
		r,
		km: kmBetween(me, {
			lat: r.latitude_approx,
			lng: r.longitude_approx
		})
	})).filter((x) => x.km <= 50).sort((a, b) => Number(!!b.r.avatar_url) - Number(!!a.r.avatar_url) || a.km - b.km).slice(0, 3).map((x) => ({
		id: x.r.id,
		first_name: x.r.first_name.trim().split(/\s+/)[0],
		avatar_url: x.r.avatar_url
	}));
}
/**
* Lot ANN1 : lectures du bloc « N gardiens à moins de 50 km de chez vous ».
* Deux lectures au plus dans le cas courant (compte dans le rayon, visages),
* une de plus seulement quand le total des inscrits sert de repli.
*/
var PARIS = {
	lat: 48.8566,
	lng: 2.3522
};
function useNearbyProof(userId, enabled) {
	return useQuery({
		queryKey: ["nearby-proof", userId],
		enabled: !!userId && enabled,
		staleTime: 6e5,
		refetchOnWindowFocus: false,
		retry: false,
		queryFn: async () => {
			const me = (await fetchMyProfile(userId)).data;
			const lat = typeof me?.latitude === "number" ? me.latitude : null;
			const lng = typeof me?.longitude === "number" ? me.longitude : null;
			let localCount = null;
			let faces = [];
			if (lat !== null && lng !== null) {
				const dLat = 50 / 111;
				const dLng = 50 / (111 * Math.max(.2, Math.cos(lat * Math.PI / 180)));
				const [countRes, facesRes] = await Promise.all([supabase.rpc("count_eligible_sitters", {
					p_lat: lat,
					p_lng: lng,
					p_radius_km: 50
				}), supabase.from("public_profiles").select("id, first_name, avatar_url, latitude_approx, longitude_approx").in("role", ["sitter", "both"]).not("avatar_url", "is", null).gte("latitude_approx", lat - dLat).lte("latitude_approx", lat + dLat).gte("longitude_approx", lng - dLng).lte("longitude_approx", lng + dLng).limit(60)]);
				if (typeof countRes.data === "number") localCount = Math.max(0, countRes.data - (me?.role === "both" || me?.role === "sitter" ? 1 : 0));
				if (!facesRes.error && Array.isArray(facesRes.data)) faces = pickNearbyFaces({
					lat,
					lng,
					id: userId
				}, facesRes.data);
			}
			let nationalCount = null;
			if (localCount === null || localCount < 5) {
				const { data } = await supabase.rpc("count_eligible_sitters", {
					p_lat: PARIS.lat,
					p_lng: PARIS.lng,
					p_radius_km: 21e3
				});
				nationalCount = typeof data === "number" ? data : null;
			}
			const proof = buildNearbyProof({
				localCount,
				nationalCount,
				names: faces.map((f) => f.first_name)
			});
			return {
				proof,
				faces: proof?.scope === "local" && proof.names.length === 3 ? faces : []
			};
		}
	});
}
var FALLBACK = "Réessayez dans un instant, ou remplissez le formulaire ci-dessous.";
function readSitDraftReply(body) {
	const d = body ?? {};
	if (typeof d.draftId === "string" && d.draftId.length > 0) return {
		kind: "draft",
		draftId: d.draftId,
		confidence: typeof d.confidence === "number" ? d.confidence : null,
		generatedLength: typeof d.generated_length === "number" ? d.generated_length : null
	};
	if (d.needKind === "coup_de_main" || d.needKind === "incertain") return {
		kind: "sorted",
		need: d.needKind
	};
	return {
		kind: "error",
		message: typeof d.error === "string" && d.error.trim() ? d.error.trim() : FALLBACK
	};
}
/** Adresse du formulaire d'Entraide, titre et description préremplis, relus avant publication. */
function entraidePrefillHref(draft) {
	const params = new URLSearchParams();
	const title = draft.title.trim().slice(0, 100);
	const description = draft.description.trim().slice(0, 900);
	if (title) params.set("titre", title);
	if (description) params.set("description", description);
	params.set("via", "alma");
	params.set("from", "sit_create");
	return `/petites-missions/creer?${params.toString()}`;
}
/**
* Lot ANN1 (11/11/2026, maquette Claude Design « Publier une annonce, premier
* écran rassurant » validée par Jérémie) : premier écran de /sits/create sur
* un formulaire vierge.
*
* - aquarelle, « Votre annonce, en trois étapes », Guardiens est gratuit ;
* - carte Alma : un micro, la phrase dictée ou écrite, puis Alma remplit
*   l'annonce (draft-sit-from-prompt) et le membre relit dans le formulaire ;
* - tri du besoin : un coup de main (ramener un animal, une promenade, un
*   passage) part vers l'Entraide avec son brouillon, une phrase ambiguë
*   reçoit une seule question ;
* - preuve : nombre réel de gardiens à moins de 50 km (src/lib/nearbyProof.ts).
*
* Le serveur ne publie jamais à la place du membre : un brouillon, relu.
*/
var aquarelle = new URL("../../../assets/aquarelles/univers-gardes-320.webp", import.meta.url).href;
var EXAMPLE = "« Je pars du 3 au 17 août, je cherche quelqu'un pour Nala, ma chienne, et pour arroser le jardin. »";
var MIN_LEN = 10;
var MAX_LEN = 1500;
function SitCreateWelcome({ userId, onLeaveForEntraide }) {
	const navigate = useNavigate$1();
	const { toast } = useToast();
	const [prompt, setPrompt] = (0, import_react.useState)("");
	const [writing, setWriting] = (0, import_react.useState)(false);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [sorted, setSorted] = (0, import_react.useState)(null);
	const textareaRef = (0, import_react.useRef)(null);
	const seenRef = (0, import_react.useRef)(false);
	const { data: proofData, isFetched: proofFetched } = useNearbyProof(userId, true);
	const proof = proofData?.proof ?? null;
	const faces = proofData?.faces ?? [];
	(0, import_react.useEffect)(() => {
		if (seenRef.current || !proofFetched) return;
		seenRef.current = true;
		trackEvent("sits_create_welcome_seen", {
			source: "/sits/create",
			metadata: {
				proof: proof?.scope ?? "none",
				count: proof?.count ?? null
			}
		});
		trackEvent("sits_create_alma_bubble_seen", { source: "/sits/create" });
		trackCowrite("shown", "annonce");
	}, [proofFetched, proof]);
	const onVoiceText = (0, import_react.useCallback)((text) => {
		setSorted(null);
		setPrompt((prev) => {
			return (prev.trim().length > 0 ? `${prev.trim()} ${text.trim()}` : text.trim()).slice(0, MAX_LEN);
		});
		trackEvent("owner_draft_from_prompt_voice_used", { metadata: {
			chars: text.length,
			surface: "create_welcome"
		} });
	}, []);
	const voice = useAlmaVoiceInput(onVoiceText);
	const recording = voice.status === "recording";
	const transcribing = voice.status === "transcribing";
	const clean = prompt.trim();
	const ready = clean.length >= MIN_LEN && !loading && !recording && !transcribing;
	const showText = writing || clean.length > 0;
	const generate = (0, import_react.useCallback)(async (confirmHome) => {
		const phrase = prompt.trim();
		if (phrase.length < MIN_LEN) return;
		setLoading(true);
		try {
			const { data, error } = await supabase.functions.invoke("draft-sit-from-prompt", { body: confirmHome ? {
				prompt: phrase,
				confirmHome: true
			} : { prompt: phrase } });
			const reply = readSitDraftReply(error ? await readFunctionErrorBody(error) : data);
			if (reply.kind === "draft") {
				trackCowrite("used", "annonce", {
					draft_id: reply.draftId,
					surface: "create_welcome"
				});
				trackEvent("owner_draft_from_prompt_generated", { metadata: {
					prompt_length: phrase.length,
					generated_length: reply.generatedLength,
					confidence: reply.confidence,
					draft_id: reply.draftId,
					surface: "create_welcome"
				} });
				toast({
					title: "Votre brouillon est prêt",
					description: "Vous le relisez, vous ajustez, puis vous publiez."
				});
				navigate(`/sits/create?draftId=${reply.draftId}&source=ai_prompt`);
				return;
			}
			if (reply.kind === "sorted") {
				setSorted(reply.need);
				trackEvent("sits_create_need_sorted", {
					source: "/sits/create",
					metadata: { kind: reply.need }
				});
				return;
			}
			toast({
				variant: "destructive",
				title: "Brouillon à reprendre",
				description: reply.message
			});
		} catch {
			toast({
				variant: "destructive",
				title: "Brouillon à reprendre",
				description: "Réessayez dans un instant, ou remplissez le formulaire ci-dessous."
			});
		} finally {
			setLoading(false);
		}
	}, [
		prompt,
		navigate,
		toast
	]);
	const goEntraide = (0, import_react.useCallback)(async () => {
		const phrase = prompt.trim();
		trackEvent("sits_create_need_choice", {
			source: "/sits/create",
			metadata: {
				choice: "entraide",
				from: sorted
			}
		});
		setLoading(true);
		const res = await draftMissionFromPhrase(phrase.slice(0, 800));
		setLoading(false);
		onLeaveForEntraide?.();
		navigate(entraidePrefillHref("ok" in res && res.ok ? {
			title: res.title,
			description: res.description
		} : {
			title: "",
			description: phrase
		}));
	}, [
		prompt,
		sorted,
		navigate,
		onLeaveForEntraide
	]);
	const confirmHome = (0, import_react.useCallback)(() => {
		trackEvent("sits_create_need_choice", {
			source: "/sits/create",
			metadata: {
				choice: "garde",
				from: sorted
			}
		});
		setSorted(null);
		generate(true);
	}, [generate, sorted]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"data-testid": "sit-create-welcome",
		className: "px-4 max-w-3xl mx-auto mb-8 grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2 md:gap-x-10 md:gap-y-5 md:items-start",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col items-center text-center md:items-start md:text-left",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: aquarelle,
						alt: "Aquarelle : un chien assis devant une porte verte, un chat à la fenêtre",
						width: 220,
						height: 220,
						className: "h-[124px] w-[124px] md:h-[220px] md:w-[220px] object-cover -mt-3 -mb-3 md:-mt-4 md:-mb-6 md:-ml-5"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-heading text-[26px] leading-[32px] md:text-[34px] md:leading-[42px] font-bold text-foreground",
						children: "Votre annonce, en trois étapes"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-base leading-6 text-foreground/80",
						children: "Vous décrivez votre absence, les gardiens proches de chez vous candidatent, vous choisissez. Guardiens est gratuit."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				"aria-label": "Alma prépare votre annonce",
				role: "group",
				className: "md:row-span-2 rounded-[20px] border-[1.5px] border-primary bg-card px-4 py-4 md:py-5 md:px-6 flex flex-col items-center gap-2.5 md:gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold text-muted-foreground",
					children: "Alma · Compagne IA de Guardiens"
				}), sorted ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full flex flex-col gap-3",
					role: "status",
					"data-testid": "sit-need-sorted",
					"data-need": sorted,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-heading text-xl leading-7 font-semibold text-center text-foreground",
							children: sorted === "coup_de_main" ? "C'est un coup de main" : "Le gardien s'installe chez vous ?"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[15px] leading-[23px] text-foreground/85 text-center",
							children: sorted === "coup_de_main" ? "Un service ponctuel se publie dans l'Entraide, l'espace des coups de main entre membres. Je prépare votre demande, vous la relisez." : "Une garde : le gardien s'installe chez vous pendant votre absence. Un coup de main : un service ponctuel, comme une promenade ou un passage."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "rounded-field bg-muted/60 px-3 py-2 text-sm text-foreground/80 italic",
							children: [
								"« ",
								clean.slice(0, 220),
								" »"
							]
						}),
						sorted === "coup_de_main" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							className: "h-12 rounded-full",
							disabled: loading,
							onClick: () => void goEntraide(),
							children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
								className: "h-4 w-4 mr-2 animate-spin",
								"aria-hidden": "true"
							}), "Alma prépare…"] }) : "Relire et publier dans l'Entraide"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							className: "h-12 rounded-full",
							disabled: loading,
							onClick: confirmHome,
							children: "C'est une garde à mon domicile"
						})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							className: "h-12 rounded-full",
							disabled: loading,
							onClick: confirmHome,
							children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
								className: "h-4 w-4 mr-2 animate-spin",
								"aria-hidden": "true"
							}), "Alma prépare…"] }) : "Oui, il s'installe chez moi"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							className: "h-12 rounded-full",
							disabled: loading,
							onClick: () => void goEntraide(),
							children: "C'est un service ponctuel"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[13px] leading-[19px] text-center text-muted-foreground",
							children: "Guardiens est gratuit, pour une garde comme pour un coup de main."
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-heading text-xl leading-[26px] md:text-2xl md:leading-[31px] font-semibold text-center text-foreground",
						children: "Racontez votre absence, Alma remplit l'annonce"
					}),
					voice.supported && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: voice.toggle,
						disabled: loading || transcribing,
						"aria-label": recording ? "Arrêter la dictée" : "Parler à Alma",
						"aria-pressed": recording,
						"data-testid": "sit-welcome-mic",
						className: `h-[76px] w-[76px] rounded-full flex items-center justify-center text-primary-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-60 ${recording ? "bg-destructive" : "bg-primary"}`,
						children: transcribing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
							className: "h-8 w-8 animate-spin",
							"aria-hidden": "true"
						}) : recording ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, {
							className: "h-7 w-7",
							"aria-hidden": "true"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, {
							className: "h-8 w-8",
							"aria-hidden": "true"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[15px] font-semibold text-primary",
						role: "status",
						children: transcribing ? "Alma écoute votre phrase…" : recording ? "Je vous écoute. Touchez pour terminer." : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "md:hidden",
							children: "Touchez le micro et parlez"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden md:inline",
							children: "Cliquez sur le micro et parlez"
						})] })
					})] }),
					voice.error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-foreground/80 text-center",
						role: "status",
						children: voice.error
					}),
					showText ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "w-full flex flex-col gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "sit-welcome-prompt",
								className: "text-sm font-semibold text-foreground",
								children: "Votre absence, avec vos mots"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								id: "sit-welcome-prompt",
								ref: textareaRef,
								value: prompt,
								onChange: (e) => {
									setPrompt(e.target.value.slice(0, MAX_LEN));
								},
								rows: 4,
								maxLength: MAX_LEN,
								disabled: loading || transcribing,
								placeholder: "Dates, commune, animaux, habitudes.",
								className: "resize-none text-base rounded-field"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								className: "h-12 rounded-full",
								disabled: !ready,
								onClick: () => void generate(false),
								"data-testid": "sit-welcome-generate",
								children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
									className: "h-4 w-4 mr-2 animate-spin",
									"aria-hidden": "true"
								}), "Alma écrit votre annonce…"] }) : "Alma remplit mon annonce"
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm leading-[21px] text-center text-foreground/80 italic max-w-[400px]",
						children: EXAMPLE
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "w-full rounded-[14px] bg-pastel-sage px-3.5 py-3 flex flex-col gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-semibold text-pastel-sage-ink",
							children: "Alma écrit pour vous"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm leading-[21px] text-pastel-sage-ink",
							children: "Le titre, les dates, la routine de vos animaux et votre message aux gardiens. Vous relisez, vous ajustez, vous publiez."
						})]
					}),
					!showText && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-[44px] px-3 text-[15px] font-medium text-primary underline underline-offset-2",
						onClick: () => {
							setWriting(true);
							window.setTimeout(() => textareaRef.current?.focus(), 50);
						},
						children: "Je préfère l'écrire"
					})
				] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-3.5",
				children: [proof && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					"aria-label": "Les gardiens autour de chez vous",
					role: "group",
					"data-testid": "sit-welcome-proof",
					"data-scope": proof.scope,
					className: "rounded-2xl bg-pastel-sage px-4 py-[18px] flex flex-col gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-2.5",
						children: [faces.length === 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex shrink-0",
							"aria-hidden": "true",
							children: faces.map((f, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: avatarImageUrl(f.avatar_url, 80),
								alt: "",
								width: 40,
								height: 40,
								loading: "lazy",
								className: `h-10 w-10 rounded-full object-cover border-2 border-pastel-sage bg-card ${i === 0 ? "" : "-ml-2.5"}`
							}, f.id))
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-heading text-[22px] leading-[27px] font-bold text-pastel-sage-ink",
							children: proof.headline
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[15px] leading-[22px] text-pastel-sage-ink",
						children: proof.line
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm leading-[21px] text-foreground/80 text-center md:text-left",
					children: "Vous lisez chaque profil, vous échangez par messagerie, vous choisissez votre gardien. La rencontre avant la garde est à votre choix."
				})]
			})
		]
	});
}
/**
* AnnouncementPreviewDialog
* Aperçu de l'annonce avant publication.
* Affiche un rendu proche de la page publique SitDetail pour rassurer
* le propriétaire sur ce que verront les gardiens.
*/
var speciesEmoji = {
	dog: "🐕",
	cat: "🐈",
	horse: "🐴",
	bird: "🐦",
	rodent: "🐹",
	fish: "🐠",
	reptile: "🦎",
	farm_animal: "🐄",
	nac: "🐾"
};
var typeLabels$1 = {
	apartment: "Appartement",
	house: "Maison",
	farm: "Ferme",
	chalet: "Chalet",
	other: "Logement"
};
/**
* Lot PUB3 : une date « AAAA-MM-JJ » est un jour du calendrier. new Date("2026-12-20")
* la lit à minuit UTC : à l'ouest de Greenwich (Antilles, Guyane, Polynésie,
* Amériques) l'aperçu affichait la veille, 19 au lieu de 20 décembre.
*/
var formatPreviewDate = (d) => {
	if (!d) return "";
	const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d);
	const date = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(d);
	if (Number.isNaN(date.getTime())) return d;
	return date.toLocaleDateString("fr-FR", {
		day: "numeric",
		month: "long",
		year: "numeric"
	});
};
var formatDate = formatPreviewDate;
var AnnouncementPreviewDialog = ({ open, onOpenChange, onConfirmPublish, publishing, canPublish, blockers = [], onResolveBlocker, title, startDate, endDate, flexibleDates, city, country, specificExpectations, ownerMessage, dailyRoutine, coverPhotoUrl, ownerPhotos, pets, propertyType, environments, isUrgent, audienceCount = null }) => {
	const cover = coverPhotoUrl || ownerPhotos[0] || null;
	const gallery = ownerPhotos.filter((p) => p !== cover).slice(0, 3);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-3xl max-h-[90vh] overflow-y-auto",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-5 w-5 text-primary" }), "Aperçu de votre annonce"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Voici exactement ce que verront les gardiens. Vous pouvez encore modifier ou publier." })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "rounded-xl border border-border overflow-hidden bg-background",
					children: [cover ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative aspect-[16/9] bg-muted",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: cover,
							alt: title,
							className: "w-full h-full object-cover"
						}), isUrgent && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
							className: "absolute top-3 left-3 bg-destructive text-destructive-foreground gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "h-3 w-3" }), " Urgent"]
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "aspect-[16/9] bg-muted flex items-center justify-center text-sm text-muted-foreground",
						children: "Aucune photo de couverture"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-5 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-heading text-2xl font-bold",
								children: title || "Titre de l'annonce"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-sm text-muted-foreground",
								children: [(city || country) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-4 w-4" }),
										city,
										city && country ? ", " : "",
										country
									]
								}), startDate && endDate && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "h-4 w-4" }),
										formatDate(startDate),
										" → ",
										formatDate(endDate),
										flexibleDates && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "italic",
											children: " (flexibles)"
										})
									]
								})]
							})] }),
							gallery.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-3 gap-2",
								children: gallery.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: p,
									alt: `Photo ${i + 1}`,
									className: "aspect-square w-full object-cover rounded-md"
								}, i))
							}),
							propertyType && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(House, { className: "h-4 w-4 text-primary" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium",
										children: typeLabels$1[propertyType] || propertyType
									}),
									environments.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-muted-foreground",
										children: ["· ", environments.join(", ")]
									})
								]
							}),
							pets.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 mb-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PawPrint, { className: "h-4 w-4 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-heading text-sm font-semibold",
									children: "Animaux à garder"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-2",
								children: pets.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: speciesEmoji[p.species] || "🐾" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: p.name })]
								}, i))
							})] }),
							specificExpectations && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-heading text-sm font-semibold mb-1",
								children: "Description"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm whitespace-pre-wrap text-foreground/90",
								children: specificExpectations
							})] }),
							dailyRoutine && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-heading text-sm font-semibold mb-1",
								children: "Routine quotidienne"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm whitespace-pre-wrap text-foreground/90",
								children: dailyRoutine
							})] }),
							ownerMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-heading text-sm font-semibold mb-1",
								children: "Message aux gardiens"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm whitespace-pre-wrap text-foreground/90 italic",
								children: [
									"\"",
									ownerMessage,
									"\""
								]
							})] })
						]
					})]
				}),
				blockers.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-destructive/30 bg-destructive/5 p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm font-medium text-destructive mb-2",
						children: [
							"Il manque ",
							blockers.length,
							" élément",
							blockers.length > 1 ? "s" : "",
							" pour publier cette annonce :"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-2",
						children: blockers.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm text-destructive",
								children: b.label
							}), onResolveBlocker && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								size: "sm",
								variant: "outline",
								onClick: () => onResolveBlocker(b),
								children: "Compléter"
							})]
						}, b.id))
					})]
				}),
				audienceCount !== null && audienceCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted-foreground",
					children: [
						"À la publication, votre annonce sera proposée à ",
						audienceCount,
						" gardien",
						audienceCount > 1 ? "s" : "",
						" autour de ",
						city || "votre commune",
						"."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, {
					className: "gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						onClick: () => onOpenChange(false),
						children: "Continuer à modifier"
					}), canPublish ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						onClick: onConfirmPublish,
						disabled: publishing,
						children: publishing ? "Publication…" : "Publier maintenant"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						onClick: () => {
							const first = blockers[0];
							if (first && onResolveBlocker) onResolveBlocker(first);
							else onOpenChange(false);
						},
						children: blockers[0]?.label ? `Compléter : ${blockers[0].label}` : "Compléter pour publier"
					})]
				})
			]
		})
	});
};
var memo$1 = /* @__PURE__ */ new Map();
var SOFT_FAIL_CODES = /* @__PURE__ */ new Set(["DAILY_QUOTA_REACHED", "AI_RATE_LIMITED"]);
function signature(urls) {
	return urls.slice().sort().join("|");
}
async function pickSmartCover(urls, fallback) {
	if (!urls || urls.length === 0) return fallback;
	if (urls.length === 1) return urls[0];
	const key = signature(urls);
	if (memo$1.has(key)) return memo$1.get(key) ?? fallback;
	const sample = urls.slice(0, 6);
	try {
		const { data, error } = await supabase.functions.invoke("analyze-photo-quality", { body: {
			imageUrls: sample,
			persist: true
		} });
		if (error) {
			const code = (await readFunctionErrorBody(error)).code ?? data?.code;
			if (code && SOFT_FAIL_CODES.has(code)) {
				memo$1.set(key, fallback);
				return fallback;
			}
			return fallback;
		}
		const arr = data?.results;
		if (!Array.isArray(arr) || arr.length === 0) return fallback;
		const scored = arr.filter((r) => r && typeof r.score === "number" && typeof r.url === "string").map((r) => ({
			url: r.url,
			score: r.score
		}));
		if (scored.length === 0) return fallback;
		scored.sort((a, b) => b.score - a.score);
		const best = scored[0].url;
		memo$1.set(key, best);
		return best;
	} catch {
		return fallback;
	}
}
/**
* Lot X2 (13/10/2026) : un compte gardien qui enregistre une annonce reçoit
* l'espace propriétaire (sitter vers both, transition libre-service de
* change_user_role) et bascule dessus.
*
* Constat A-02 de l'audit du 13/10 : 3 annonces enregistrées par des comptes
* gardien restaient absentes de /sits, du tableau de bord et de la navigation,
* candidatures comprises (seuls une notification ou un email y menaient).
*/
function needsOwnerSpace(role) {
	return role === "sitter";
}
async function ensureOwnerSpace(opts) {
	if (!needsOwnerSpace(opts.role)) return false;
	try {
		const { error } = await supabase.rpc("change_user_role", {
			p_user_id: opts.userId,
			p_new_role: "both"
		});
		if (error) throw error;
		await opts.refreshProfile();
		opts.switchRole("owner", "publication");
		return true;
	} catch (e) {
		console.warn("[ownerSpace] passage en double rôle impossible", e);
		return false;
	}
}
/**
* Choix proposé à la sortie du formulaire de création quand l'annonce est
* publiable mais pas encore publiée : publier maintenant, ou garder en
* brouillon.
*
* Décision produit du 18/08/2026 : on ne force pas la publication, on force
* le choix. « Garder en brouillon » est une issue légitime qui ne doit
* culpabiliser personne. La raison déclarée (facultative, à un clic) est la
* donnée qui manquait pour comprendre les brouillons dormants ; elle est
* stockée sur l'annonce et lisible dans /admin/sits-management, puis effacée
* automatiquement dès que l'annonce passe en ligne.
*/
var DRAFT_HOLD_REASONS = [
	{
		id: "dates_uncertain",
		label: "Mes dates ne sont pas sûres"
	},
	{
		id: "want_reread",
		label: "Je veux encore relire"
	},
	{
		id: "still_thinking",
		label: "Je réfléchis encore"
	},
	{
		id: "other",
		label: "Autre raison"
	}
];
/**
* L'écran de choix ne s'affiche que pour un brouillon complet jamais publié.
* Une annonce non publiable sort sans cet écran : c'est la checklist des
* éléments manquants qui porte ce cas. Une annonce publiée puis dépubliée est
* un choix assumé, on ne le redemande pas.
*/
var shouldOfferPublishExitChoice = (input) => input.canPublish && !input.publishedAt && !input.justPublished;
/**
* Écran de choix à la sortie du formulaire de création d'annonce.
*
* Décision produit du 18/08/2026 : quand l'annonce remplit tous les critères
* de publication et que le propriétaire s'apprête à quitter sans publier, on
* ne force pas la publication, on force le choix. « Garder en brouillon » est
* une issue légitime, assortie d'une question facultative à un clic dont la
* réponse éclaire les brouillons dormants côté admin.
*
* Fermer la fenêtre sans choisir (croix, clic à l'extérieur) ramène au
* formulaire : quitter exige un choix explicite.
*/
var PublishExitDialog = ({ open, publishing, onOpenChange, onPublishNow, onKeepDraft }) => {
	const [step, setStep] = (0, import_react.useState)("choice");
	(0, import_react.useEffect)(() => {
		if (open) setStep("choice");
	}, [open]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogContent, {
			className: "sm:max-w-md",
			children: step === "choice" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
				className: "font-heading text-lg",
				children: "Votre annonce est prête. Elle n'est pas encore en ligne."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
				className: "text-sm",
				children: "Tous les éléments sont remplis. Tant qu'elle reste en brouillon, votre annonce n'apparaît pas dans la recherche et les gardiens ne peuvent pas candidater."
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-2 pt-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					onClick: onPublishNow,
					disabled: publishing,
					className: "gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, {
						className: "h-4 w-4",
						"aria-hidden": "true"
					}), publishing ? "Publication…" : "Publier maintenant"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					onClick: () => setStep("reason"),
					className: "gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilePen, {
						className: "h-4 w-4",
						"aria-hidden": "true"
					}), "Garder en brouillon"]
				})]
			})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
				className: "font-heading text-lg",
				children: "Pourquoi garder cette annonce en brouillon ?"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
				className: "text-sm",
				children: "Une réponse en un clic, facultative. Elle nous aide à mieux comprendre les brouillons qui attendent."
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-2 pt-2",
				children: [DRAFT_HOLD_REASONS.map((reason) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					className: "justify-start",
					onClick: () => onKeepDraft(reason.id),
					children: reason.label
				}, reason.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					className: "text-muted-foreground",
					onClick: () => onKeepDraft(null),
					children: "Passer cette question"
				})]
			})] })
		})
	});
};
/**
* Lien `?resume=` ou `?draftId=` qui ne désigne plus un brouillon du compte.
* `sit` : la ligne lue par identifiant et propriétaire, sans filtre de statut
* (null si l'identifiant est inconnu ou appartient à un autre compte).
* Messages neutres : le lien a vieilli, la personne n'a rien fait de travers.
*/
function resumeRedirectFor(sit) {
	if (!sit) return {
		to: "/dashboard",
		title: "Ce lien mène à un brouillon déjà traité.",
		description: "Votre tableau de bord affiche toutes vos annonces."
	};
	switch (sit.status) {
		case "published": return {
			to: `/sits/${sit.id}`,
			title: "Bonne nouvelle, votre annonce est déjà en ligne.",
			description: "Vous pouvez la voir et la modifier ici."
		};
		case "confirmed":
		case "in_progress": return {
			to: `/sits/${sit.id}`,
			title: "Cette garde est déjà organisée."
		};
		default: return {
			to: "/sits?tab=past",
			title: "Cette annonce est terminée.",
			description: "Vous la retrouvez dans vos annonces passées."
		};
	}
}
/** Deux périodes se recoupent (bornes incluses). Dates ISO yyyy-mm-dd. */
function periodsOverlap(aStart, aEnd, bStart, bEnd) {
	if (!aStart || !bStart) return false;
	return aStart <= (bEnd || bStart) && bStart <= (aEnd || aStart);
}
/** Entrée nue du formulaire : ni reprise, ni copie, ni parcours express. */
function isBareCreateEntry(params) {
	return ![
		"draftId",
		"resume",
		"from",
		"mode",
		"express"
	].some((k) => params.has(k));
}
var ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;
var day = (v) => {
	const s = (v ?? "").trim().slice(0, 10);
	return ISO_DAY.test(s) ? s : "";
};
function resumeDraftDates(rawStart, rawEnd, today) {
	const s = day(rawStart);
	const e = day(rawEnd);
	const start = s && s >= today ? s : "";
	const end = e && e >= today && (!start || e >= start) ? e : "";
	return {
		start,
		end,
		cleared: !!s && !start || !!e && !end,
		hadDates: !!s || !!e
	};
}
/**
* Métadonnées de `sit_draft_resumed` pour une copie locale restaurée : la
* copie locale est appliquée telle quelle, rien n'est retiré. Avant le
* 07/11/2026, `dates_cleared` valait vrai dès que la copie n'avait pas de
* date (cas Christophe du 26/10/2026), sans qu'aucune date soit perdue.
*/
function localResumeDateFlags(storedStart, today) {
	const s = day(storedStart);
	return {
		dates_cleared: false,
		had_dates: !!s,
		dates_past: !!s && s < today
	};
}
function chooseDraftSource(input) {
	const remote = input.remoteUpdatedAt ? Date.parse(input.remoteUpdatedAt) : NaN;
	if (!Number.isFinite(remote)) return {
		source: "local",
		reason: "no_remote"
	};
	const base = input.localBaseUpdatedAt ? Date.parse(input.localBaseUpdatedAt) : NaN;
	if (Number.isFinite(base)) return remote > base ? {
		source: "remote",
		reason: "remote_changed_since_copy"
	} : {
		source: "local",
		reason: "copy_after_remote"
	};
	return input.localSavedAt <= remote ? {
		source: "remote",
		reason: "legacy_remote_newer"
	} : {
		source: "local",
		reason: "legacy_local_newer"
	};
}
/**
* Lot PUB1 (07/11/2026) : « Décrire en une phrase » s'ouvre ici, dans une
* fenêtre, au lieu d'envoyer vers le tableau de bord. Ce détour passait par
* la porte du questionnaire et ramenait au formulaire vide : 12 personnes,
* 0 brouillon généré du 01/10 au 07/11/2026.
*/
var SitDraftFromPrompt = lazyWithRetry(() => import("./SitDraftFromPrompt-6c3sD-Jt.mjs"), "SitDraftFromPrompt");
/** Lot P1 : choix « Préparer une autre garde » mémorisé pour la session. */
var liveChoiceKey = (userId) => `guardiens.create-live-choice.${userId}`;
/** Lot 1 : compte arrivée v2 (copie locale de src/lib/arrivalFlag.ts, évite un module de plus dans la coquille). */
var isArrivalV2Account = (f, created) => !!(f.enabled && f.appliesSince && created) && new Date(created).getTime() >= new Date(f.appliesSince).getTime();
/**
* Valeurs d'environnement acceptées par la base pour une annonce, plafonnées à
* trois. Toute autre valeur fait échouer la publication côté base.
*/
var ALLOWED_SIT_ENVIRONMENTS = ENV_KEYS;
var sanitizeSitEnvironments = (values) => Array.from(new Set(values.map((v) => String(v ?? "").toLowerCase().trim()).filter((v) => ALLOWED_SIT_ENVIRONMENTS.includes(v)))).slice(0, 3);
var envLabels = {
	city_center: "Centre-ville",
	suburban: "Périurbain",
	countryside: "Campagne",
	mountain: "Montagne",
	seaside: "Bord de mer",
	forest: "Forêt"
};
var typeLabels = {
	apartment: "Appartement",
	house: "Maison",
	farm: "Ferme",
	chalet: "Chalet",
	other: "Autre"
};
var openToOptions = [
	"Familles",
	"Solo",
	"Couples",
	"Retraités",
	"Sans préférence"
];
var MIN_SITS_OPTIONS = [
	{
		label: "Aucune exigence",
		value: 0
	},
	{
		label: "1 garde+",
		value: 1
	},
	{
		label: "3 gardes+",
		value: 3
	},
	{
		label: "5 gardes+",
		value: 5
	}
];
var STEPS = [
	{
		id: "essentiel",
		label: "L'essentiel"
	},
	{
		id: "garde",
		label: "La garde"
	},
	{
		id: "preferences",
		label: "Préférences"
	}
];
var BLOCKER_STEP_BY_ID = {
	title: 0,
	"title-long": 0,
	dates: 0,
	"date-past": 0,
	"date-error": 0,
	"desc-reason": 0,
	"desc-expectations": 0,
	"desc-two-fields": 0,
	city: 0,
	pets: 2,
	cover: 2
};
var STEP_BY_ANCHOR = {
	"sit-location-field": 0,
	"title-field": 0,
	"dates-field": 0,
	"description-field": 0,
	"pets-field": 2,
	"cover-picker-title": 2
};
var stepForBlocker = (b) => {
	if (b.id && typeof BLOCKER_STEP_BY_ID[b.id] === "number") return BLOCKER_STEP_BY_ID[b.id];
	if (b.anchor && typeof STEP_BY_ANCHOR[b.anchor] === "number") return STEP_BY_ANCHOR[b.anchor];
	return null;
};
function relativeTime(date) {
	const seconds = Math.round((Date.now() - date.getTime()) / 1e3);
	if (seconds < 5) return "à l'instant";
	if (seconds < 60) return `il y a ${seconds}s`;
	const minutes = Math.floor(seconds / 60);
	if (minutes < 60) return `il y a ${minutes} min`;
	return `il y a ${Math.floor(minutes / 60)} h`;
}
var FirstAnnonceTip = () => {
	const [dismissed, setDismissed] = (0, import_react.useState)(false);
	if (dismissed) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-start gap-3 rounded-lg border-l-4 border-amber-400 bg-amber-50/60 p-3 mb-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex-1",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-amber-900",
				children: ["Première annonce ? ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: "/actualites/rediger-bonne-annonce-house-sitting",
					className: "text-primary underline font-medium",
					children: "Lisez nos conseils pour attirer les meilleurs gardiens →"
				})]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			onClick: () => setDismissed(true),
			className: "text-amber-500 hover:text-amber-700 text-lg leading-none shrink-0",
			"aria-label": "Fermer",
			children: "×"
		})]
	});
};
var StepperBar = ({ currentStep, onStepClick }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: "sticky top-12 md:top-0 z-30 bg-background border-b border-border pt-safe",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-3xl mx-auto px-4 py-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex items-center justify-between gap-1 mb-2",
			children: STEPS.map((step, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => {
					if (i < currentStep) onStepClick(i);
				},
				className: cn("flex-1 min-h-11 text-center text-xs font-medium transition-colors truncate", i === currentStep ? "text-primary" : i < currentStep ? "text-foreground cursor-pointer" : "text-muted-foreground cursor-default"),
				children: i < currentStep ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "inline-flex items-center justify-center gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3 w-3 text-primary shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "hidden sm:inline",
						children: step.label
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					i + 1,
					". ",
					step.label
				] })
			}, step.id))
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "h-1 bg-muted rounded-full overflow-hidden",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-full bg-primary rounded-full transition-all duration-500",
				style: { width: `${(currentStep + 1) / STEPS.length * 100}%` }
			})
		})]
	})
});
var DateSheet = ({ open, onOpenChange, label, value, onChange, min }) => {
	if (!open) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
			side: "bottom",
			className: "rounded-t-2xl pb-safe",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, {
				className: "text-left",
				children: label
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 pb-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					type: "date",
					value,
					min,
					onChange: (e) => onChange(e.target.value),
					className: "h-12 text-base w-full",
					autoFocus: true
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					className: "w-full mt-4 h-12 text-base",
					onClick: () => onOpenChange(false),
					children: "Confirmer"
				})]
			})]
		})
	});
};
var DateField = ({ id, label, value, onChange, min, invalid, onBlur }) => {
	const isMobile = useIsMobile();
	const [sheetOpen, setSheetOpen] = (0, import_react.useState)(false);
	const displayValue = value ? (/* @__PURE__ */ new Date(value + "T12:00:00")).toLocaleDateString("fr-FR", {
		day: "2-digit",
		month: "short",
		year: "numeric"
	}) : "JJ/MM/AAAA";
	const ariaLabel = value ? `Date de ${label.toLowerCase()} : ${(/* @__PURE__ */ new Date(value + "T12:00:00")).toLocaleDateString("fr-FR", {
		day: "2-digit",
		month: "long",
		year: "numeric"
	})}` : `Date de ${label.toLowerCase()}, non renseignée`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
		htmlFor: id,
		className: "text-xs text-muted-foreground mb-1 block",
		children: label
	}), isMobile ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		id,
		type: "button",
		onClick: () => setSheetOpen(true),
		"aria-label": ariaLabel,
		className: cn("w-full h-12 text-base rounded-md border px-3 text-left flex items-center justify-between transition-colors", !value ? "text-muted-foreground border-input" : "text-foreground border-input", invalid ? "border-destructive" : ""),
		onBlur,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: displayValue }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, {
			className: "h-4 w-4 text-muted-foreground",
			"aria-hidden": "true"
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DateSheet, {
		open: sheetOpen,
		onOpenChange: setSheetOpen,
		label: `Date de ${label.toLowerCase()}`,
		value,
		onChange,
		min
	})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
		id,
		type: "date",
		value,
		min,
		onChange: (e) => onChange(e.target.value),
		onBlur,
		className: cn("w-full h-12 text-base rounded-md border px-3", invalid ? "border-destructive" : "border-input")
	})] });
};
/**
* Une copie locale ne vaut d'être restaurée que si elle porte réellement du
* contenu. Sans ce contrôle, un formulaire ouvert puis quitté sans saisie
* écrase le contenu chargé depuis une annonce source et annonce à tort une
* restauration.
*/
function localDraftHasContent(d) {
	if (!d) return false;
	if ([
		d.title,
		d.absenceReason,
		d.sitterExpectations,
		d.ownerMessage,
		d.dailyRoutine,
		d.flexibleNotes,
		d.startDate,
		d.endDate,
		d.coverPhotoUrl,
		d.sitCity
	].some((t) => typeof t === "string" && t.trim().length > 0)) return true;
	if (Array.isArray(d.openTo) && d.openTo.length > 0) return true;
	if (Array.isArray(d.sitEnvironments) && d.sitEnvironments.length > 0) return true;
	return false;
}
function parsePrefillDate(raw) {
	if (!raw) return null;
	const trimmed = raw.trim();
	if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return null;
	const [y, m, d] = trimmed.split("-").map((n) => parseInt(n, 10));
	const date = new Date(y, m - 1, d, 12, 0, 0);
	if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null;
	const today = /* @__PURE__ */ new Date();
	today.setHours(0, 0, 0, 0);
	if (date < today) return null;
	return trimmed;
}
var CREATE_SIT_DOC_TITLE = "Publier une annonce de garde | Guardiens";
var CreateSit = () => {
	const { user, refreshProfile, switchRole } = useAuth();
	(0, import_react.useEffect)(() => {
		const previous = document.title;
		document.title = CREATE_SIT_DOC_TITLE;
		return () => {
			document.title = previous;
		};
	}, []);
	const ownerSpaceAskedRef = (0, import_react.useRef)(false);
	const grantOwnerSpace = () => {
		if (!user || ownerSpaceAskedRef.current || !needsOwnerSpace(user.role)) return;
		ownerSpaceAskedRef.current = true;
		ensureOwnerSpace({
			userId: user.id,
			role: user.role,
			refreshProfile,
			switchRole
		});
	};
	const { toast } = useToast();
	const navigate = useNavigate$1();
	const location = useLocation$1();
	const [searchParams] = useSearchParams();
	const fromSitId = searchParams.get("from");
	const republishMode = searchParams.get("mode") || null;
	const republishPrompt = searchParams.get("prompt") || "";
	const draftIdParam = searchParams.get("draftId") || searchParams.get("resume");
	const publishViaRef = (0, import_react.useRef)(readPublishVia(searchParams));
	const expressParams = readExpressParams(searchParams);
	const expressActiveRef = (0, import_react.useRef)(false);
	const expressStepsParams = new URLSearchParams(searchParams);
	expressStepsParams.set("express", "0");
	const expressStepsHref = `${location.pathname}?${expressStepsParams.toString()}`;
	const [currentStep, setCurrentStep] = (0, import_react.useState)(0);
	const currentStepRef = (0, import_react.useRef)(0);
	currentStepRef.current = currentStep;
	const [sitLocation, setSitLocation] = (0, import_react.useState)("home");
	const stepStartedAtRef = (0, import_react.useRef)(Date.now());
	const stepFlowRef = (0, import_react.useRef)("steps");
	const trackStepCompleted = (step) => {
		trackEvent("sits_create_step_completed", { metadata: {
			step,
			duration_ms: Date.now() - stepStartedAtRef.current,
			flow: stepFlowRef.current
		} });
	};
	const publishedRef = (0, import_react.useRef)(false);
	const lastStepRef = (0, import_react.useRef)(0);
	const visitedStepsRef = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const funnelStartedAtRef = (0, import_react.useRef)(Date.now());
	const datePrefilledRef = (0, import_react.useRef)(false);
	/** Lot E9 : titre repris d'un besoin d'entraide (null sinon), pour y appliquer ?debut=&fin=. */
	const missionPrefillTitleRef = (0, import_react.useRef)(null);
	const [sitPublishedAt, setSitPublishedAt] = (0, import_react.useState)(null);
	const [exitChoiceOpen, setExitChoiceOpen] = (0, import_react.useState)(false);
	const pendingExitRef = (0, import_react.useRef)(null);
	const [animalMentionOpen, setAnimalMentionOpen] = (0, import_react.useState)(false);
	const animalMentionConfirmedRef = (0, import_react.useRef)(false);
	const [completionPanel, setCompletionPanel] = (0, import_react.useState)(null);
	const [photoPromptOpen, setPhotoPromptOpen] = (0, import_react.useState)(false);
	const [photoPromptGap, setPhotoPromptGap] = (0, import_react.useState)(void 0);
	const [expressPhotoTip, setExpressPhotoTip] = (0, import_react.useState)(null);
	const photoPromptConfirmedRef = (0, import_react.useRef)(false);
	const step0LastFieldRef = (0, import_react.useRef)(null);
	const draftSavedRef = (0, import_react.useRef)(false);
	const formShownRef = (0, import_react.useRef)(false);
	const abandonEmittedRef = (0, import_react.useRef)(false);
	const exitIntentRef = (0, import_react.useRef)(null);
	const draftIdRef = (0, import_react.useRef)(null);
	const markExit = (intent) => {
		exitIntentRef.current = intent;
	};
	const noteStep0Field = (0, import_react.useCallback)((target) => {
		const field = resolveStep0Field(target);
		if (field) step0LastFieldRef.current = field;
	}, []);
	(0, import_react.useEffect)(() => {
		abandonEmittedRef.current = false;
		const emit = (exit) => {
			if (publishedRef.current || abandonEmittedRef.current) return;
			abandonEmittedRef.current = true;
			trackEvent("sits_create_abandoned", {
				transport: exit === "page_close" ? "beacon" : "default",
				metadata: buildAbandonMetadata({
					step: lastStepRef.current,
					hasDraftParam: !!draftIdParam,
					exit,
					formShown: formShownRef.current,
					lastField: step0LastFieldRef.current,
					draftSaved: draftSavedRef.current,
					intent: exitIntentRef.current,
					nextPath: typeof window !== "undefined" ? window.location.pathname : null,
					draftExists: !!draftIdRef.current
				})
			});
		};
		try {
			const marker = sessionStorage.getItem(CLOSE_MARKER_KEY);
			if (marker) {
				sessionStorage.removeItem(CLOSE_MARKER_KEY);
				const nav = (performance_default.getEntriesByType?.("navigation")?.[0])?.type;
				const reopen = buildReopenMetadata(marker, Date.now(), nav);
				if (reopen) trackEvent("sits_create_reopened", {
					source: "create_sit_page",
					metadata: reopen
				});
			}
		} catch {}
		const onPageHide = (event) => {
			if (event.persisted) return;
			if (!publishedRef.current && !abandonEmittedRef.current) try {
				sessionStorage.setItem(CLOSE_MARKER_KEY, JSON.stringify(buildCloseMarker(lastStepRef.current, Date.now())));
			} catch {}
			emit("page_close");
		};
		window.addEventListener("pagehide", onPageHide);
		return () => {
			window.removeEventListener("pagehide", onPageHide);
			emit("route_change");
		};
	}, []);
	const [title, setTitle] = (0, import_react.useState)("");
	const [startDate, setStartDate] = (0, import_react.useState)("");
	const [endDate, setEndDate] = (0, import_react.useState)("");
	const [flexibleDates, setFlexibleDates] = (0, import_react.useState)(false);
	const [flexibleNotes, setFlexibleNotes] = (0, import_react.useState)("");
	const [specificExpectations, setSpecificExpectations] = (0, import_react.useState)("");
	const [absenceReason, setAbsenceReason] = (0, import_react.useState)("");
	const [sitterExpectations, setSitterExpectations] = (0, import_react.useState)("");
	const applyExpectations = (0, import_react.useCallback)((raw) => {
		const text = raw || "";
		setAbsenceReason(text);
		setSitterExpectations("");
		setSpecificExpectations(text);
		if (text.trim()) toast({
			title: "Description à compléter",
			description: "Votre texte a été placé dans la première question. Répartissez-le si nécessaire, puis complétez vos attentes envers le gardien."
		});
	}, [toast]);
	const updateAbsenceReason = (v) => {
		setAbsenceReason(v);
		setSpecificExpectations(joinExpectations(v, sitterExpectations));
	};
	const updateSitterExpectations = (v) => {
		setSitterExpectations(v);
		setSpecificExpectations(joinExpectations(absenceReason, v));
	};
	const [openTo, setOpenTo] = (0, import_react.useState)([]);
	const [isUrgent, setIsUrgent] = (0, import_react.useState)(false);
	const [sitEnvironments, setSitEnvironments] = (0, import_react.useState)([]);
	const [minGardienSits, setMinGardienSits] = (0, import_react.useState)(0);
	const [maxApplications, setMaxApplications] = (0, import_react.useState)(10);
	const [ownerMessage, setOwnerMessage] = (0, import_react.useState)("");
	const [dailyRoutine, setDailyRoutine] = (0, import_react.useState)("");
	const [coverPhotoUrl, setCoverPhotoUrl] = (0, import_react.useState)(null);
	const [smartCover, setSmartCover] = (0, import_react.useState)(null);
	const smartCoverAttemptedRef = (0, import_react.useRef)("");
	const [sitCity, setSitCity] = (0, import_react.useState)("");
	const [sitCountry, setSitCountry] = (0, import_react.useState)("FR");
	const [acceptsSitterPets, setAcceptsSitterPets] = (0, import_react.useState)("discuss");
	const [acceptsSitterChildren, setAcceptsSitterChildren] = (0, import_react.useState)("discuss");
	const [touched, setTouched] = (0, import_react.useState)({});
	const touch = (field) => setTouched((prev) => ({
		...prev,
		[field]: true
	}));
	const [, setTick] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		const interval = setInterval(() => setTick((t) => t + 1), 1e4);
		return () => clearInterval(interval);
	}, []);
	const [property, setProperty] = (0, import_react.useState)(null);
	const [pets, setPets] = (0, import_react.useState)([]);
	const [setupEntered, setSetupEntered] = (0, import_react.useState)(false);
	const [setupDismissed, setSetupDismissed] = (0, import_react.useState)(false);
	const [setupVoluntary, setSetupVoluntary] = (0, import_react.useState)(false);
	const showSetupRef = (0, import_react.useRef)(false);
	const setupSuspendedRef = (0, import_react.useRef)(false);
	const [moderationVerdicts, setModerationVerdicts] = (0, import_react.useState)({});
	const [ownerProfile, setOwnerProfile] = (0, import_react.useState)(null);
	const [ownerPhotos, setOwnerPhotos] = (0, import_react.useState)([]);
	const [ownerPlacePhotos, setOwnerPlacePhotos] = (0, import_react.useState)([]);
	const [profileCompletion, setProfileCompletion] = (0, import_react.useState)(0);
	const [ownerCity, setOwnerCity] = (0, import_react.useState)("");
	const [ownerHasCoords, setOwnerHasCoords] = (0, import_react.useState)(false);
	const [cityAsked, setCityAsked] = (0, import_react.useState)(false);
	const [firstNameAsked, setFirstNameAsked] = (0, import_react.useState)(false);
	const [inlineFirstName, setInlineFirstName] = (0, import_react.useState)("");
	const [housingNotice, setHousingNotice] = (0, import_react.useState)(null);
	const saveAfterHousingRef = (0, import_react.useRef)(false);
	const entryStateTrackedRef = (0, import_react.useRef)(false);
	const [upcomingPublishedSitId, setUpcomingPublishedSitId] = (0, import_react.useState)(null);
	const [liveSits, setLiveSits] = (0, import_react.useState)([]);
	const bareEntry = isBareCreateEntry(searchParams);
	const [liveChoice, setLiveChoice] = (0, import_react.useState)(bareEntry ? "checking" : "done");
	const [ownerBio, setOwnerBio] = (0, import_react.useState)("");
	const [profileFirstName, setProfileFirstName] = (0, import_react.useState)("");
	const [profilePostalCode, setProfilePostalCode] = (0, import_react.useState)("");
	const [profileCountry, setProfileCountry] = (0, import_react.useState)("FR");
	const [profileCreatedAt, setProfileCreatedAt] = (0, import_react.useState)(null);
	const arrivalV2Account = isArrivalV2Account(useFeatureFlag("arrival_v2"), profileCreatedAt);
	const [loading, setLoading] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		let cancelled = false;
		const todayIso = localTodayIso();
		supabase.from("sits").select("id, status, title, start_date, end_date").eq("user_id", user.id).in("status", ["published", "confirmed"]).order("start_date", { ascending: true }).then(({ data }) => {
			if (cancelled) return;
			const rows = (data ?? []).filter((s) => !s.end_date || s.end_date >= todayIso);
			setLiveSits(rows);
			setLiveChoice((prev) => {
				if (prev !== "checking") return prev;
				if (rows.length === 0) return "done";
				try {
					if (sessionStorage.getItem(liveChoiceKey(user.id)) === "other") return "done";
				} catch {}
				return "show";
			});
		}, () => {
			if (!cancelled) setLiveChoice("done");
		});
		return () => {
			cancelled = true;
		};
	}, [user?.id]);
	const [publishing, setPublishing] = (0, import_react.useState)(false);
	const [isRepublish, setIsRepublish] = (0, import_react.useState)(false);
	const [sourceSitTitle, setSourceSitTitle] = (0, import_react.useState)(null);
	const [draftId, setDraftId] = (0, import_react.useState)(null);
	draftIdRef.current = draftId;
	const [savingDraft, setSavingDraft] = (0, import_react.useState)(false);
	const [lastSavedAt, setLastSavedAt] = (0, import_react.useState)(null);
	const [remoteSaveFailed, setRemoteSaveFailed] = (0, import_react.useState)(false);
	const [unsavedRemote, setUnsavedRemote] = (0, import_react.useState)(false);
	const saveFailCountRef = (0, import_react.useRef)(0);
	const saveFailToastShownRef = (0, import_react.useRef)(false);
	const [adaptingWithAlma, setAdaptingWithAlma] = (0, import_react.useState)(false);
	const [previewOpen, setPreviewOpen] = (0, import_react.useState)(false);
	const [audienceCount, setAudienceCount] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!previewOpen) return;
		const target = (sitCity || ownerCity || "").trim();
		if (!target) {
			setAudienceCount(null);
			return;
		}
		let cancelled = false;
		(async () => {
			try {
				const { geocodeCity } = await import("./geocode--nw7k58q.mjs").then((n) => n.n).then((n) => n.n);
				const coords = await geocodeCity(target, sitCountry);
				if (cancelled || !coords) return;
				const { data } = await supabase.rpc("count_eligible_sitters", {
					p_lat: coords.lat,
					p_lng: coords.lng,
					p_radius_km: 100
				});
				if (!cancelled) setAudienceCount(typeof data === "number" ? data : null);
			} catch {
				if (!cancelled) setAudienceCount(null);
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [
		previewOpen,
		sitCity,
		ownerCity,
		sitCountry
	]);
	const [incompleteNudgeOpen, setIncompleteNudgeOpen] = (0, import_react.useState)(false);
	const incompleteNudgeSeenRef = (0, import_react.useRef)(false);
	const hasUserEditedRef = (0, import_react.useRef)(false);
	const initialLoadedRef = (0, import_react.useRef)(false);
	const [almaBubbleDismissed, setAlmaBubbleDismissed] = (0, import_react.useState)(() => {
		try {
			return typeof window !== "undefined" && localStorage.getItem("sits_create_alma_dismissed") === "1";
		} catch {
			return false;
		}
	});
	const almaBubbleSeenRef = (0, import_react.useRef)(false);
	!title && !startDate && !endDate && !ownerMessage && !dailyRoutine && !coverPhotoUrl && !specificExpectations && openTo.length === 0 && sitEnvironments.length;
	!almaBubbleDismissed && !draftIdParam && !fromSitId && !republishMode && hasUserEditedRef.current;
	const welcomeEligible = !draftIdParam && !fromSitId && !republishMode && !title && !startDate && !endDate && !ownerMessage && !dailyRoutine && !specificExpectations && !flexibleNotes && !isUrgent && !flexibleDates && currentStep === 0;
	const [welcomeOn, setWelcomeOn] = (0, import_react.useState)(false);
	useHideBottomNav(true);
	(0, import_react.useEffect)(() => {
		if (loading || almaBubbleSeenRef.current) return;
		almaBubbleSeenRef.current = true;
		if (welcomeEligible) setWelcomeOn(true);
	}, [loading]);
	const [almaPromptOpen, setAlmaPromptOpen] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setAlmaPromptOpen(false);
	}, [draftIdParam]);
	(0, import_react.useCallback)(() => {
		try {
			trackEvent("sits_create_alma_intent_clicked", {
				source: "/sits/create",
				metadata: { inline: true }
			});
		} catch {}
		setAlmaPromptOpen(true);
	}, []);
	(0, import_react.useCallback)(() => {
		try {
			localStorage.setItem("sits_create_alma_dismissed", "1");
			trackEvent("sits_create_alma_dismissed", { source: "/sits/create" });
		} catch {}
		setAlmaBubbleDismissed(true);
	}, []);
	const remoteBaseRef = (0, import_react.useRef)(null);
	const localDraftKey = user ? `sit-create:${user.id}:${draftIdParam ?? fromSitId ?? "current"}` : null;
	const legacyLocalDraftKey = user ? `sit-create:${user.id}:current` : null;
	(0, import_react.useEffect)(() => {
		if (!user) return;
		if (draftIdParam || fromSitId) return;
		const prefill = readSitPrefill();
		if (!prefill) return;
		if (localDraftKey) {
			const existing = readFormDraft(localDraftKey);
			if (existing && localDraftHasContent(existing)) return;
		}
		if (prefill.title.trim()) setTitle(prefill.title.slice(0, 120));
		if (prefill.description.trim()) applyExpectations(prefill.description);
		missionPrefillTitleRef.current = prefill.title.trim() ? prefill.title.slice(0, 120) : "";
	}, [user]);
	const applyLocalDraft = (0, import_react.useCallback)((d) => {
		setTitle(d.title ?? "");
		setStartDate(d.startDate ?? "");
		setEndDate(d.endDate ?? "");
		setFlexibleDates(!!d.flexibleDates);
		setFlexibleNotes(d.flexibleNotes ?? "");
		setAbsenceReason(d.absenceReason ?? "");
		setSitterExpectations(d.sitterExpectations ?? "");
		setSpecificExpectations(joinExpectations(d.absenceReason ?? "", d.sitterExpectations ?? ""));
		setOpenTo(Array.isArray(d.openTo) ? d.openTo : []);
		setIsUrgent(!!d.isUrgent);
		setSitEnvironments(Array.isArray(d.sitEnvironments) ? d.sitEnvironments : []);
		setMinGardienSits(d.minGardienSits ?? 0);
		setMaxApplications(d.maxApplications ?? 10);
		setOwnerMessage(d.ownerMessage ?? "");
		setDailyRoutine(d.dailyRoutine ?? "");
		if (d.coverPhotoUrl) setCoverPhotoUrl(d.coverPhotoUrl);
		setSitCity(d.sitCity ?? "");
		setSitCountry(d.sitCountry ?? "FR");
		setAcceptsSitterPets(d.acceptsSitterPets ?? "discuss");
		setAcceptsSitterChildren(d.acceptsSitterChildren ?? "discuss");
		if (d.sitLocation) setSitLocation(d.sitLocation);
		if (typeof d.currentStep === "number" && d.currentStep > 0) setCurrentStep((prev) => Math.max(prev, Math.min(d.currentStep, STEPS.length - 1)));
	}, []);
	const [localDraftRestored, setLocalDraftRestored] = (0, import_react.useState)(false);
	const [remoteDraftResumed, setRemoteDraftResumed] = (0, import_react.useState)(false);
	const showWelcome = welcomeOn && currentStep === 0 && !draftIdParam && !fromSitId && !republishMode && !remoteDraftResumed && !localDraftRestored;
	const resumeAtDates = searchParams.get("etape") === "dates";
	(0, import_react.useEffect)(() => {
		if (!resumeAtDates) return;
		const t = window.setTimeout(() => {
			setCurrentStep(0);
			document.getElementById("dates-field")?.scrollIntoView({ block: "center" });
		}, 400);
		return () => window.clearTimeout(t);
	}, [
		resumeAtDates,
		remoteDraftResumed,
		localDraftRestored
	]);
	const restoreLocalDraftIfFresher = (0, import_react.useCallback)((remoteUpdatedAt, remoteDraftId, sourceLoaded) => {
		if (!localDraftKey) return;
		if (sourceLoaded) return;
		const currentIdentity = draftIdParam ?? fromSitId ?? remoteDraftId ?? null;
		const isAdoptable = (d) => {
			if (!d) return false;
			if (d.draftId) return d.draftId === currentIdentity;
			return !remoteDraftId && !fromSitId;
		};
		let stored = readFormDraft(localDraftKey);
		let savedAt = getFormDraftSavedAt(localDraftKey) ?? 0;
		if (!isAdoptable(stored)) stored = null;
		if (!stored && legacyLocalDraftKey && legacyLocalDraftKey !== localDraftKey) {
			const legacy = readFormDraft(legacyLocalDraftKey);
			if (isAdoptable(legacy)) {
				stored = legacy;
				savedAt = getFormDraftSavedAt(legacyLocalDraftKey) ?? 0;
				writeFormDraft(localDraftKey, legacy);
				clearFormDraft(legacyLocalDraftKey);
			}
		}
		if (!stored) return;
		if (!localDraftHasContent(stored)) return;
		const choice = chooseDraftSource({
			remoteUpdatedAt,
			localSavedAt: savedAt,
			localBaseUpdatedAt: stored.baseUpdatedAt ?? null
		});
		if (choice.source === "remote") {
			if (choice.reason === "remote_changed_since_copy") trackEvent("sit_draft_local_copy_discarded", {
				source: "create_sit_page",
				metadata: {
					sit_id: remoteDraftId ?? null,
					reason: choice.reason
				}
			});
			if (typeof stored.currentStep === "number" && stored.currentStep > 0) setCurrentStep((prev) => Math.max(prev, Math.min(stored.currentStep, STEPS.length - 1)));
			return;
		}
		applyLocalDraft(stored);
		setLocalDraftRestored(true);
		trackEvent("sit_draft_resumed", {
			source: "create_sit_page_local",
			metadata: {
				sit_id: stored.draftId ?? remoteDraftId ?? null,
				restored_step: typeof stored.currentStep === "number" ? stored.currentStep : 0,
				...localResumeDateFlags(stored.startDate, localTodayIso())
			}
		});
	}, [
		localDraftKey,
		legacyLocalDraftKey,
		applyLocalDraft,
		draftIdParam,
		fromSitId
	]);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		const load = async () => {
			const [propRes, ownerRes, profileRes, galleryRes] = await Promise.all([
				supabase.from("properties").select("*").eq("user_id", user.id).limit(1).maybeSingle(),
				supabase.from("owner_profiles").select("*").eq("user_id", user.id).maybeSingle(),
				supabase.from("profiles").select("profile_completion, city, bio, first_name, postal_code, country, created_at, latitude, longitude").eq("id", user.id).single(),
				supabase.from("owner_gallery").select("photo_url, category").eq("user_id", user.id).order("position", { ascending: true }).limit(30)
			]);
			let sourceSitRes = null;
			if (fromSitId) sourceSitRes = await supabase.from("sits").select("title, specific_expectations, open_to, environments, min_gardien_sits, flexible_dates, max_applications, owner_message, daily_routine, city, country, accepts_sitter_pets, accepts_sitter_children").eq("id", fromSitId).single();
			setProfileCompletion(profileRes.data?.profile_completion || 0);
			setOwnerCity(profileRes.data?.city || "");
			setCityAsked(!(profileRes.data?.city || "").trim());
			if (!isFirstNameUsable(profileRes.data?.first_name)) {
				setFirstNameAsked(true);
				const { data: authData } = await supabase.auth.getSession();
				setInlineFirstName((profileRes.data?.first_name || "").trim() || firstNameFromAccount(authData?.session?.user?.user_metadata));
			}
			setOwnerHasCoords(typeof profileRes.data?.latitude === "number" && typeof profileRes.data?.longitude === "number");
			setOwnerBio(profileRes.data?.bio || "");
			setProfileFirstName(profileRes.data?.first_name || "");
			setProfilePostalCode(profileRes.data?.postal_code || "");
			setProfileCreatedAt(profileRes.data?.created_at ?? null);
			const profileCountryCode = profileRes.data?.country || "FR";
			setProfileCountry(profileCountryCode);
			if (profileCountryCode !== "FR" && !draftIdParam && !fromSitId) setSitCountry((prev) => prev === "FR" ? profileCountryCode : prev);
			setOwnerPhotos(sortForCover(galleryRes.data || []).map((g) => g.photo_url));
			setOwnerPlacePhotos(sortForCover(withoutAnimalPhotos(galleryRes.data || [])).map((g) => g.photo_url));
			if (sourceSitRes?.data) {
				const s = sourceSitRes.data;
				setTitle(s.title || "");
				setSourceSitTitle(s.title || null);
				applyExpectations(s.specific_expectations || "");
				setOpenTo(s.open_to || []);
				setSitEnvironments(sanitizeSitEnvironments(s.environments || []));
				setMinGardienSits(s.min_gardien_sits || 0);
				setFlexibleDates(s.flexible_dates || false);
				setMaxApplications(s.max_applications || null);
				setOwnerMessage(s.owner_message || "");
				setDailyRoutine(s.daily_routine || "");
				setSitCity(s.city || "");
				setSitCountry(s.country || "FR");
				setAcceptsSitterPets(s.accepts_sitter_pets || "discuss");
				setAcceptsSitterChildren(s.accepts_sitter_children || "discuss");
				setIsRepublish(true);
				setSitLocation("home");
				try {
					trackEvent("alma_republish_bubble_seen", {
						source: "create_sit_page",
						metadata: {
							source_sit_id: fromSitId,
							mode: republishMode || "copy"
						}
					});
				} catch {}
				if (republishMode === "adapt" && republishPrompt.trim().length >= 10 && fromSitId) {
					setAdaptingWithAlma(true);
					try {
						const { data: adapted, error: adaptErr } = await supabase.functions.invoke("adapt-sit-with-alma", { body: {
							sourceSitId: fromSitId,
							prompt: republishPrompt.trim()
						} });
						if (adaptErr || !adapted || adapted.error) {
							console.error("[CreateSit] adapt-sit-with-alma failed", adaptErr, adapted);
							const status = adaptErr?.context?.status ?? adaptErr?.status;
							toast({
								variant: "destructive",
								title: "Adaptation Alma indisponible",
								description: (status === 429 ? "Vous avez atteint la limite d'adaptations pour cette heure, réessayez plus tard." : status === 402 ? "Les crédits de l'assistante sont épuisés pour le moment." : "L'assistante n'a pas pu adapter votre annonce.") + " Vous pouvez éditer manuellement."
							});
						} else {
							const a = adapted;
							if (typeof a.title === "string" && a.title.length > 0) setTitle(a.title);
							if (typeof a.specific_expectations === "string") applyExpectations(a.specific_expectations);
							if (typeof a.daily_routine === "string") setDailyRoutine(a.daily_routine);
							if (typeof a.owner_message === "string") setOwnerMessage(a.owner_message);
							if (Array.isArray(a.open_to)) setOpenTo(a.open_to);
							if (Array.isArray(a.environments)) setSitEnvironments(sanitizeSitEnvironments(a.environments));
							try {
								trackEvent("alma_republish_adapted", {
									source: "create_sit_page",
									metadata: { source_sit_id: fromSitId }
								});
							} catch {}
							toast({
								title: "Brouillon adapté",
								description: "Alma a réécrit les champs à partir de vos ajustements. Relisez avant de publier."
							});
						}
					} catch (e) {
						console.error("[CreateSit] adapt-sit-with-alma threw", e);
						toast({
							variant: "destructive",
							title: "Adaptation Alma indisponible",
							description: "L'assistante n'a pas pu adapter votre annonce. Votre brouillon reste tel quel, vous pouvez l'éditer manuellement."
						});
					} finally {
						setAdaptingWithAlma(false);
					}
				}
			}
			let remoteDraftUpdatedAt = null;
			let remoteDraftId = null;
			if (!sourceSitRes?.data) {
				let draftRes = null;
				if (draftIdParam) {
					draftRes = await supabase.from("sits").select("*").eq("id", draftIdParam).eq("user_id", user.id).eq("status", "draft").maybeSingle();
					if (!draftRes?.data) {
						const { data: current } = await supabase.from("sits").select("id, status").eq("id", draftIdParam).eq("user_id", user.id).maybeSingle();
						const redirect = resumeRedirectFor(current ?? null);
						toast({
							title: redirect.title,
							description: redirect.description
						});
						markExit("not_a_draft");
						navigate(redirect.to, { replace: true });
						return;
					}
				} else draftRes = await supabase.from("sits").select("*").eq("user_id", user.id).eq("status", "draft").order("updated_at", { ascending: false }).limit(1).maybeSingle();
				if (draftRes?.data) {
					const d = draftRes.data;
					remoteDraftUpdatedAt = d.updated_at || d.created_at || null;
					remoteDraftId = d.id;
					remoteBaseRef.current = remoteDraftUpdatedAt;
					const resumed = resumeDraftDates(d.start_date, d.end_date, localTodayIso());
					const cleanStart = resumed.start;
					const cleanEnd = resumed.end;
					const datesWerePast = resumed.cleared;
					setDraftId(d.id);
					setSitPublishedAt(d.published_at ?? null);
					setTitle(d.title || "");
					setStartDate(cleanStart);
					setEndDate(cleanEnd);
					setFlexibleDates(d.flexible_dates || !!d.flexibility_notes);
					setFlexibleNotes(d.flexibility_notes || "");
					const rawReason = (d.absence_reason || "").trim();
					const rawSitterExp = (d.sitter_expectations || "").trim();
					const faithfulRestore = !!(rawReason || rawSitterExp);
					if (faithfulRestore) {
						setAbsenceReason(rawReason);
						setSitterExpectations(rawSitterExp);
						setSpecificExpectations(joinExpectations(rawReason, rawSitterExp));
					} else applyExpectations(d.specific_expectations || "");
					setOpenTo(d.open_to || []);
					setIsUrgent(d.is_urgent || false);
					setSitEnvironments(d.environments || []);
					setMinGardienSits(d.min_gardien_sits || 0);
					setMaxApplications(d.max_applications ?? 10);
					setOwnerMessage(d.owner_message || "");
					setDailyRoutine(d.daily_routine || "");
					setCoverPhotoUrl(d.cover_photo_url || null);
					setSitCity(d.city || "");
					setSitCountry(d.country || "FR");
					setAcceptsSitterPets(d.accepts_sitter_pets || "discuss");
					setAcceptsSitterChildren(d.accepts_sitter_children || "discuss");
					const rawExpectations = d.specific_expectations || "";
					const hasContent = !!(d.title || rawExpectations || cleanStart || d.daily_routine || d.owner_message);
					if (hasContent) setSitLocation("home");
					const titleOk = !!(d.title || "").trim() && (d.title || "").trim().length <= 120;
					const datesOk = !!cleanStart && !!cleanEnd && cleanEnd >= cleanStart;
					const subFieldsOk = faithfulRestore && rawReason.length >= 15 && rawSitterExp.length >= 15;
					const step0Complete = titleOk && datesOk && subFieldsOk;
					if (step0Complete) setCurrentStep((prev) => Math.max(prev, 1));
					if (hasContent) setRemoteDraftResumed(true);
					if (datesWerePast) toast({
						title: "Dates à redéfinir",
						description: "La date du brouillon était dépassée, à redéfinir."
					});
					if (draftIdParam) {
						const days = d.created_at ? Math.round((Date.now() - new Date(d.created_at).getTime()) / 864e5) : null;
						trackEvent("sit_draft_resumed", {
							source: "create_sit_page",
							metadata: {
								sit_id: d.id,
								days_since_created: days,
								restored_step: step0Complete ? 1 : 0,
								dates_cleared: datesWerePast,
								had_dates: resumed.hadDates
							}
						});
					}
				}
			}
			if (propRes.data) {
				const p = propRes.data;
				setProperty({
					id: p.id,
					type: p.type,
					environment: p.environment,
					equipments: p.equipments || [],
					photos: p.photos || [],
					description: p.description,
					region_highlights: p.region_highlights ?? null,
					rooms_count: p.rooms_count,
					bedrooms_count: p.bedrooms_count
				});
				const { data: petsData } = await supabase.from("pets").select("*").eq("property_id", p.id);
				setPets(petsData?.map((a) => ({
					name: a.name,
					species: a.species,
					breed: a.breed,
					photo_url: a.photo_url,
					walk_duration: a.walk_duration,
					alone_duration: a.alone_duration,
					medication: a.medication,
					activity_level: a.activity_level
				})) || []);
			}
			if (ownerRes.data) {
				const o = ownerRes.data;
				setOwnerProfile({
					preferred_sitter_types: o.preferred_sitter_types || [],
					presence_expected: o.presence_expected,
					experience_required: o.experience_required,
					visits_allowed: o.visits_allowed,
					overnight_guest: o.overnight_guest,
					rules_notes: o.rules_notes,
					meeting_preference: o.meeting_preference || [],
					handover_preference: o.handover_preference,
					welcome_notes: o.welcome_notes,
					news_frequency: o.news_frequency,
					news_format: o.news_format || [],
					communication_notes: o.communication_notes,
					environments: o.environments || []
				});
				if (!fromSitId && !draftIdParam) setSitEnvironments((prev) => prev.length > 0 ? prev : o.environments || []);
			}
			restoreLocalDraftIfFresher(remoteDraftUpdatedAt, remoteDraftId, !!sourceSitRes?.data);
			setLoading(false);
			setTimeout(() => {
				initialLoadedRef.current = true;
			}, 300);
		};
		load();
	}, [
		user,
		fromSitId,
		draftIdParam
	]);
	(0, import_react.useEffect)(() => {
		if (datePrefilledRef.current) return;
		if (loading) return;
		if (fromSitId && republishMode === "copy" && !draftIdParam && !searchParams.get("resume")) {
			const debut = parsePrefillDate(searchParams.get("debut"));
			const fin = parsePrefillDate(searchParams.get("fin"));
			if (debut || fin) {
				if (debut) setStartDate(debut);
				if (fin && (!debut || fin >= debut)) setEndDate(fin);
				datePrefilledRef.current = true;
			}
			return;
		}
		if (draftIdParam || fromSitId || republishMode || searchParams.get("resume")) return;
		if (shouldApplyMissionDates({
			prefillTitle: missionPrefillTitleRef.current,
			title,
			remoteDraftResumed,
			localDraftRestored,
			startDate,
			endDate
		})) {
			const debut = parsePrefillDate(searchParams.get("debut"));
			const fin = parsePrefillDate(searchParams.get("fin"));
			if (debut) setStartDate(debut);
			if (fin && (!debut || fin >= debut)) setEndDate(fin);
			datePrefilledRef.current = true;
			return;
		}
		if (!(!title && !startDate && !endDate && !ownerMessage && !dailyRoutine && !coverPhotoUrl && !specificExpectations && openTo.length === 0 && sitEnvironments.length === 0 && !isUrgent && !flexibleDates && !flexibleNotes)) return;
		const debut = parsePrefillDate(searchParams.get("debut"));
		const fin = parsePrefillDate(searchParams.get("fin"));
		if (debut) setStartDate(debut);
		if (fin && (!debut || fin >= debut)) setEndDate(fin);
		const alma = readFormPrefill(searchParams, {
			titleMax: 120,
			descriptionMax: 1e3
		});
		if (alma.title) setTitle(alma.title);
		if (alma.description) applyExpectations(alma.description);
		datePrefilledRef.current = true;
	}, [loading]);
	(0, import_react.useEffect)(() => {
		if (!user || !property || !initialLoadedRef.current) return;
		hasUserEditedRef.current = true;
		setUnsavedRemote(true);
		const t = setTimeout(async () => {
			await saveDraft({ silent: true });
		}, 1500);
		return () => clearTimeout(t);
	}, [
		title,
		startDate,
		endDate,
		flexibleDates,
		flexibleNotes,
		specificExpectations,
		openTo,
		isUrgent,
		sitEnvironments,
		minGardienSits,
		maxApplications,
		ownerMessage,
		dailyRoutine,
		coverPhotoUrl,
		sitCity,
		sitCountry,
		acceptsSitterPets,
		acceptsSitterChildren
	]);
	(0, import_react.useEffect)(() => {
		if (!localDraftRestored || loading || !user || !property) return;
		const t = setTimeout(() => {
			saveDraft({ silent: true });
		}, 1500);
		return () => clearTimeout(t);
	}, [
		localDraftRestored,
		loading,
		property
	]);
	const [localDraftSavedAt, setLocalDraftSavedAt] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!localDraftKey || loading) return;
		if (!initialLoadedRef.current) return;
		const snapshot = {
			title,
			startDate,
			endDate,
			flexibleDates,
			flexibleNotes,
			absenceReason,
			sitterExpectations,
			openTo,
			isUrgent,
			sitEnvironments,
			minGardienSits,
			maxApplications,
			ownerMessage,
			dailyRoutine,
			coverPhotoUrl,
			sitCity,
			sitCountry,
			acceptsSitterPets,
			acceptsSitterChildren,
			sitLocation,
			currentStep,
			draftId: draftIdParam ?? fromSitId ?? draftId ?? null,
			baseUpdatedAt: remoteBaseRef.current
		};
		if (!localDraftHasContent(snapshot)) return;
		const t = setTimeout(() => {
			writeFormDraft(localDraftKey, {
				...snapshot,
				baseUpdatedAt: remoteBaseRef.current
			});
			setLocalDraftSavedAt(Date.now());
		}, 300);
		return () => clearTimeout(t);
	}, [
		localDraftKey,
		loading,
		title,
		startDate,
		endDate,
		flexibleDates,
		flexibleNotes,
		absenceReason,
		sitterExpectations,
		openTo,
		isUrgent,
		sitEnvironments,
		minGardienSits,
		maxApplications,
		ownerMessage,
		dailyRoutine,
		coverPhotoUrl,
		sitCity,
		sitCountry,
		acceptsSitterPets,
		acceptsSitterChildren,
		sitLocation,
		currentStep,
		draftId,
		draftIdParam,
		fromSitId
	]);
	(0, import_react.useEffect)(() => {
		if (currentStep !== 2) return;
		if (coverPhotoUrl) return;
		if (ownerPlacePhotos.length < 2) return;
		const sig = ownerPlacePhotos.slice().sort().join("|");
		if (smartCoverAttemptedRef.current === sig) return;
		smartCoverAttemptedRef.current = sig;
		const fallback = ownerPlacePhotos[0] ?? null;
		pickSmartCover(ownerPlacePhotos, fallback).then((best) => {
			if (best) setSmartCover(best);
		});
	}, [
		currentStep,
		ownerPlacePhotos,
		coverPhotoUrl
	]);
	useUnsavedChanges(unsavedRemote);
	const askHousing = (notice) => {
		setHousingNotice(notice);
		setPreviewOpen(false);
		setCurrentStep(0);
		setTimeout(() => {
			if (typeof document === "undefined") return;
			document.getElementById("sit-housing-field")?.scrollIntoView({
				behavior: "smooth",
				block: "center"
			});
		}, 80);
	};
	const handleSaveAndExit = async () => {
		if (!property) {
			trackEvent("sits_create_save_needs_housing", { source: "/sits/create" });
			askHousing("save");
			return;
		}
		const id = await saveDraft();
		if (id) {
			markExit("save_and_exit");
			trackEvent("sit_draft_saved_manually", {
				source: "create_sit_page",
				metadata: { sit_id: id }
			});
			if (offerExitChoiceIfReady(() => navigate("/dashboard"), "save_and_exit")) return;
			toast({
				title: "Brouillon enregistré",
				description: "Vous pourrez le reprendre depuis votre tableau de bord."
			});
			navigate("/dashboard");
		}
	};
	const saveDraft = async ({ silent = false } = {}) => {
		if (!user || !property) return null;
		const today = localTodayIso();
		const safeStart = startDate && startDate >= today ? startDate : null;
		const safeEnd = endDate && endDate >= today && (!safeStart || endDate >= safeStart) ? endDate : null;
		const hasAnyContent = !!(title.trim() || safeStart || safeEnd || flexibleDates || flexibleNotes.trim() || specificExpectations.trim() || openTo.length > 0 || isUrgent || sitEnvironments.length > 0 || minGardienSits > 0 || ownerMessage.trim() || dailyRoutine.trim() || coverPhotoUrl || sitCity.trim());
		if (!draftId && !hasAnyContent) return null;
		setSavingDraft(true);
		try {
			const expectations = specificExpectations;
			const payload = {
				user_id: user.id,
				property_id: property.id,
				title: title || "",
				start_date: safeStart,
				end_date: safeEnd,
				flexible_dates: flexibleDates,
				specific_expectations: expectations,
				absence_reason: absenceReason || null,
				sitter_expectations: sitterExpectations || null,
				flexibility_notes: flexibleDates && flexibleNotes.trim() ? flexibleNotes.trim() : null,
				open_to: openTo,
				is_urgent: isUrgent,
				environments: sanitizeSitEnvironments(sitEnvironments),
				min_gardien_sits: minGardienSits,
				max_applications: maxApplications,
				owner_message: ownerMessage.trim() || null,
				daily_routine: dailyRoutine.trim() || null,
				cover_photo_url: coverPhotoUrl ?? smartCover ?? (ownerPhotos[0] || null) ?? null,
				city: sitCity.trim() || null,
				country: sitCountry.trim() || "FR",
				accepts_sitter_pets: acceptsSitterPets,
				accepts_sitter_children: acceptsSitterChildren
			};
			const rebaseLocalCopy = (base) => {
				if (!localDraftKey) return;
				const stored = readFormDraft(localDraftKey);
				if (stored) writeFormDraft(localDraftKey, {
					...stored,
					baseUpdatedAt: base
				});
			};
			const markSaved = () => {
				draftSavedRef.current = true;
				saveFailCountRef.current = 0;
				saveFailToastShownRef.current = false;
				setRemoteSaveFailed(false);
				setUnsavedRemote(false);
				setLastSavedAt(/* @__PURE__ */ new Date());
			};
			if (draftId) {
				const { data: savedRows, error } = await supabase.from("sits").update(payload).eq("id", draftId).eq("status", "draft").select("updated_at");
				if (error) throw error;
				const savedAt = savedRows?.[0]?.updated_at;
				if (savedAt) {
					remoteBaseRef.current = savedAt;
					rebaseLocalCopy(savedAt);
				}
				markSaved();
				return draftId;
			} else {
				const { data, error } = await supabase.from("sits").insert({
					...payload,
					status: "draft"
				}).select("id, updated_at").single();
				if (error) throw error;
				const insertedAt = data.updated_at ?? null;
				if (insertedAt) {
					remoteBaseRef.current = insertedAt;
					rebaseLocalCopy(insertedAt);
				}
				setDraftId(data.id);
				markSaved();
				grantOwnerSpace();
				return data.id;
			}
		} catch (e) {
			console.error("[CreateSit] saveDraft failed", e);
			saveFailCountRef.current += 1;
			setRemoteSaveFailed(true);
			setUnsavedRemote(true);
			try {
				trackEvent("sit_draft_autosave_failed", {
					source: "create_sit_page",
					metadata: {
						sit_id: draftId,
						step: currentStep,
						attempts: saveFailCountRef.current,
						error_message: e instanceof Error ? e.message : String(e?.message ?? e)
					}
				});
			} catch {}
			if (!silent) toast({
				variant: "destructive",
				title: "Sauvegarde du brouillon impossible"
			});
			else if (saveFailCountRef.current >= 3 && !saveFailToastShownRef.current) {
				saveFailToastShownRef.current = true;
				toast({
					variant: "destructive",
					title: "Enregistrement impossible",
					description: "Votre saisie n'est conservée que sur cet appareil. Ne fermez pas cet onglet avant que la sauvegarde reparte."
				});
			}
			return null;
		} finally {
			setSavingDraft(false);
		}
	};
	const today = localTodayIso();
	const dateError = startDate && !isIsoDay(startDate) || endDate && !isIsoDay(endDate) ? "Date invalide, vérifiez le jour, le mois et l'année." : startDate && endDate && startDate >= endDate ? "La date de fin doit être après la date de début." : startDate && startDate < today ? "La date de début ne peut pas être dans le passé." : null;
	const reasonValid = absenceReason.trim().length >= 15;
	const expectationsValid = sitterExpectations.trim().length >= 15;
	const NUDGE_PROFILE_THRESHOLD = 80;
	const publishBlockers = getSitPublishBlockers(buildSitPublishInput({
		sit: {
			title,
			start_date: startDate,
			end_date: endDate,
			flexible_dates: flexibleDates,
			cover_photo_url: coverPhotoUrl
		},
		property,
		dateError,
		twoFields: {
			absenceReason,
			sitterExpectations
		},
		overrides: {
			galleryPhotoCount: ownerPhotos.length,
			petCount: pets.length,
			locationCity: sitCity.trim() || ownerCity.trim() || null
		}
	}), { today });
	const blockingPublishBlockers = getBlockingBlockers(publishBlockers);
	const canPublish = blockingPublishBlockers.length === 0;
	const titleTooLong = title.trim().length > 120;
	const hasPhoto = !publishBlockers.some((b) => b.id === "photo");
	const offerExitChoiceIfReady = (proceed, exit) => {
		if (!shouldOfferPublishExitChoice({
			canPublish,
			publishedAt: sitPublishedAt,
			justPublished: publishedRef.current
		})) return false;
		trackEvent("sit_exit_choice_shown", {
			source: "create_sit_page",
			metadata: {
				sit_id: draftId,
				exit
			}
		});
		pendingExitRef.current = proceed;
		setExitChoiceOpen(true);
		return true;
	};
	const persistDraftHoldReason = async (reason) => {
		let id = draftId;
		if (!id) id = await saveDraft({ silent: true });
		if (!id || !user) return;
		const { error } = await supabase.from("sits").update({
			draft_hold_reason: reason,
			draft_hold_reason_at: (/* @__PURE__ */ new Date()).toISOString()
		}).eq("id", id).eq("user_id", user.id);
		if (error) reportError(error, {
			source: "sit_draft_hold_reason",
			sit_id: id
		});
	};
	const handleExitPublishNow = async () => {
		setExitChoiceOpen(false);
		pendingExitRef.current = null;
		trackEvent("sit_exit_choice_publish", {
			source: "create_sit_page",
			metadata: { sit_id: draftId }
		});
		await handlePublish();
	};
	const handleExitKeepDraft = (reason) => {
		setExitChoiceOpen(false);
		trackEvent("sit_exit_choice_keep_draft", {
			source: "create_sit_page",
			metadata: {
				sit_id: draftId,
				reason: reason ?? "skipped"
			}
		});
		if (reason) persistDraftHoldReason(reason);
		toast({
			title: "Annonce gardée en brouillon",
			description: "Elle reste dans vos annonces, vous pouvez la publier à tout moment."
		});
		const proceed = pendingExitRef.current;
		pendingExitRef.current = null;
		proceed?.();
	};
	const handleAnimalMentionAddPets = () => {
		setAnimalMentionOpen(false);
		trackEvent("sit_animal_mention_add_pets", {
			source: "create_sit_page",
			metadata: { sit_id: draftId }
		});
		setPreviewOpen(false);
		setCompletionPanel("pets");
	};
	const handleAnimalMentionPublishAnyway = () => {
		animalMentionConfirmedRef.current = true;
		setAnimalMentionOpen(false);
		trackEvent("sit_animal_mention_publish_anyway", {
			source: "create_sit_page",
			metadata: { sit_id: draftId }
		});
		handlePublish();
	};
	const propertyPhotoCount = countPropertyPhotos(property?.photos);
	const handlePhotoPromptAddPhotos = () => {
		setPhotoPromptOpen(false);
		trackEvent("sit_publish_photo_prompt_add_photos", {
			source: "create_sit_page",
			metadata: {
				sit_id: draftId,
				photo_count: propertyPhotoCount,
				decision: "add_photos"
			}
		});
		setPreviewOpen(false);
		setCompletionPanel("photo");
	};
	const handlePhotoPromptPublishAnyway = () => {
		photoPromptConfirmedRef.current = true;
		setPhotoPromptOpen(false);
		trackEvent("sit_publish_photo_prompt_publish_anyway", {
			source: "create_sit_page",
			metadata: {
				sit_id: draftId,
				photo_count: propertyPhotoCount,
				decision: "publish_anyway"
			}
		});
		handlePublish();
	};
	const registerUploadedPhoto = (url) => {
		setOwnerPhotos((prev) => prev.includes(url) ? prev : [...prev, url]);
		setOwnerPlacePhotos((prev) => prev.includes(url) ? prev : [...prev, url]);
		setProperty((prev) => prev ? {
			...prev,
			photos: withUploadedPhoto(prev.photos, url)
		} : prev);
	};
	const clearFieldVerdict = (key) => {
		setModerationVerdicts((prev) => {
			if (!prev[key]) return prev;
			const next = { ...prev };
			delete next[key];
			return next;
		});
	};
	const FieldModerationNotice = ({ fieldKey }) => {
		const verdict = moderationVerdicts[fieldKey];
		if (!verdict || verdict.status === "ok") return null;
		const blocking = verdict.status === "block";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: cn("text-sm mt-1 flex items-start gap-1.5", blocking ? "text-destructive" : "text-muted-foreground"),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {
				className: "h-3.5 w-3.5 mt-0.5 shrink-0",
				"aria-hidden": "true"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: describeFieldRefusal(verdict) })]
		});
	};
	const goToBlocker = (b) => {
		if (b.id === "photo" || b.id === "pets") {
			setPreviewOpen(false);
			setCompletionPanel(b.id);
			return;
		}
		if (b.id === "property") {
			askHousing("publish");
			return;
		}
		if (b.action) {
			markExit("blocker_action");
			navigate(b.action);
			return;
		}
		const targetStep = stepForBlocker(b);
		if (typeof targetStep === "number" && targetStep !== currentStep) setCurrentStep(targetStep);
		const stepLabel = typeof targetStep === "number" ? STEPS[targetStep]?.label ?? `étape ${targetStep + 1}` : null;
		if (!b.anchor || typeof document === "undefined") {
			toast({
				title: stepLabel ? `À corriger à l'étape ${stepLabel}` : "Élément à compléter",
				description: b.label
			});
			return;
		}
		const anchor = b.anchor;
		const delays = [
			60,
			180,
			400,
			800
		];
		let done = false;
		delays.forEach((delay, index) => {
			window.setTimeout(() => {
				if (done) return;
				const el = document.getElementById(anchor);
				if (el) {
					done = true;
					el.scrollIntoView({
						behavior: "smooth",
						block: "center"
					});
					el.classList.add("ring-2", "ring-primary", "ring-offset-2", "rounded-lg");
					window.setTimeout(() => {
						el.classList.remove("ring-2", "ring-primary", "ring-offset-2", "rounded-lg");
					}, 2200);
					el.querySelector("input, textarea, select, button, [tabindex]:not([tabindex='-1'])")?.focus({ preventScroll: true });
					return;
				}
				if (index === delays.length - 1) toast({
					title: stepLabel ? `Rendez vous à l'étape ${stepLabel}` : "Élément à compléter",
					description: b.label
				});
			}, delay);
		});
	};
	const nDays = startDate && endDate && !dateError ? Math.max(1, (daysBetween(startDate, endDate) ?? 0) + 1) : 0;
	const overlappingLiveSit = startDate ? liveSits.find((s) => s.id !== draftId && periodsOverlap(startDate, endDate || startDate, s.start_date, s.end_date)) ?? null : null;
	const overlapKey = `${startDate}|${endDate}`;
	const [overlapAckKey, setOverlapAckKey] = (0, import_react.useState)(null);
	const overlapAcknowledged = overlapAckKey === overlapKey;
	const setOverlapAcknowledged = (v) => setOverlapAckKey(v ? overlapKey : null);
	const buildSuggestedTitle = () => {
		if (!startDate || !endDate || dateError) return "";
		const speciesCount = {};
		pets.forEach((p) => {
			speciesCount[p.species] = (speciesCount[p.species] || 0) + 1;
		});
		const labelMap = {
			dog: ["chien", "chiens"],
			cat: ["chat", "chats"],
			horse: ["cheval", "chevaux"],
			bird: ["oiseau", "oiseaux"],
			rodent: ["rongeur", "rongeurs"],
			fish: ["poisson", "poissons"],
			reptile: ["reptile", "reptiles"],
			farm_animal: ["animal de ferme", "animaux de ferme"],
			nac: ["NAC", "NAC"]
		};
		const animalParts = Object.entries(speciesCount).map(([sp, n]) => {
			const [s, p] = labelMap[sp] || [sp, sp];
			return n > 1 ? `${n} ${p}` : `1 ${s}`;
		});
		const animals = animalParts.length > 0 ? animalParts.join(" et ") : "animaux";
		const cityPart = ownerCity ? ` à ${ownerCity}` : "";
		const monthsFR = [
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
		const start = calendarDate(startDate);
		const end = calendarDate(endDate);
		const sameYear = start.getFullYear() === end.getFullYear();
		const startLabel = `${start.getDate()} ${monthsFR[start.getMonth()]}${sameYear ? "" : ` ${start.getFullYear()}`}`;
		const endLabel = `${end.getDate()} ${monthsFR[end.getMonth()]} ${end.getFullYear()}`;
		return `Garde${cityPart ? " de maison" : ""} ${animals !== "animaux" ? `pour ${animals}` : ""}${cityPart}, du ${startLabel} au ${endLabel}`.replace(/\s+/g, " ").trim();
	};
	const showUrgent = flexibleDates || startDate && (daysFromToday(startDate) ?? 99) <= 7;
	const handlePublish = async () => {
		trackEvent("sit_publish_attempted", {
			source: "create_sit_page",
			metadata: {
				sit_id: draftId,
				step: currentStep,
				blockers: getBlockingBlockers(publishBlockers).map((b) => b.id)
			}
		});
		const failPublish = (blockers) => {
			trackEvent("sit_publish_blocked", {
				source: "create_sit_page",
				metadata: {
					sit_id: draftId,
					step: currentStep,
					blockers
				}
			});
		};
		if (!user) {
			failPublish(["session"]);
			toast({
				variant: "destructive",
				title: "Session expirée",
				description: "Reconnectez vous, votre brouillon est conservé."
			});
			return;
		}
		if (!property) {
			failPublish(["property"]);
			toast({
				variant: "destructive",
				title: "Impossible de publier l'annonce",
				description: "Indiquez votre type de logement, un seul choix suffit."
			});
			askHousing("publish");
			return;
		}
		const blocking = getBlockingBlockers(publishBlockers);
		if (blocking.length > 0) {
			failPublish(blocking.map((b) => b.id));
			setPreviewOpen(false);
			toast({
				variant: "destructive",
				title: "Il manque quelque chose pour publier",
				description: blocking.map((b) => b.label).join(" · ")
			});
			goToBlocker(blocking[0]);
			return;
		}
		if (!animalMentionConfirmedRef.current && shouldPromptAnimalMention({
			title,
			absenceReason,
			sitterExpectations
		}, pets.length)) {
			trackEvent("sit_animal_mention_prompt_shown", {
				source: "create_sit_page",
				metadata: { sit_id: draftId }
			});
			setAnimalMentionOpen(true);
			return;
		}
		const expressPhoto = coverPhotoUrl || ownerPhotos[0] || property?.photos?.[0] || null;
		if (!photoPromptConfirmedRef.current && user && !expressHasPhoto(expressActiveRef.current, expressPhoto)) {
			const gap = shouldPromptPublishPhotos(propertyPhotoCount) ? propertyPhotoCount === 0 ? "no_photo" : "few" : await loadHomePhotoGap(user.id, propertyPhotoUrls(property?.photos));
			if (gap !== "none") {
				trackEvent("sit_publish_photo_prompt_shown", {
					source: "create_sit_page",
					metadata: {
						sit_id: draftId,
						photo_count: propertyPhotoCount,
						gap,
						express: expressActiveRef.current
					}
				});
				setPhotoPromptGap(gap);
				setPhotoPromptOpen(true);
				return;
			}
		}
		setPublishing(true);
		try {
			const moderation = await moderateSitFields({
				title,
				absenceReason,
				sitterExpectations,
				dailyRoutine,
				ownerMessage,
				flexibleNotes: flexibleDates ? flexibleNotes : ""
			});
			setModerationVerdicts(moderation.verdicts);
			if (moderation.blocked.length > 0) {
				failPublish(moderation.blocked.map((key) => `moderation:${key}`));
				const firstKey = moderation.blocked[0];
				const first = MODERATED_FIELDS[firstKey];
				if (expressActiveRef.current) {
					setPublishing(false);
					return;
				}
				toast({
					variant: "destructive",
					title: `À revoir : ${first.label}`,
					description: describeFieldRefusal(moderation.verdicts[firstKey])
				});
				goToBlocker({
					id: `moderation:${firstKey}`,
					label: first.label,
					anchor: first.anchor
				});
				setPublishing(false);
				return;
			}
			if (moderation.warned.length > 0) {
				const firstWarn = moderation.warned[0];
				toast({
					title: "Annonce publiée avec une réserve",
					description: `${MODERATED_FIELDS[firstWarn].label} : ${describeFieldRefusal(moderation.verdicts[firstWarn])}`
				});
			}
			const expectations = specificExpectations;
			let resolvedCover = coverPhotoUrl ?? smartCover;
			if (!resolvedCover && ownerPlacePhotos.length > 1) resolvedCover = await pickSmartCover(ownerPlacePhotos, ownerPlacePhotos[0] ?? null);
			const finalCover = resolvedCover ?? (ownerPhotos[0] || null) ?? null;
			const payload = {
				user_id: user.id,
				property_id: property.id,
				title,
				start_date: startDate,
				end_date: endDate,
				flexible_dates: flexibleDates,
				specific_expectations: expectations,
				flexibility_notes: flexibleDates && flexibleNotes.trim() ? flexibleNotes.trim() : null,
				open_to: openTo,
				is_urgent: isUrgent,
				status: "published",
				published_at: (/* @__PURE__ */ new Date()).toISOString(),
				environments: sanitizeSitEnvironments(sitEnvironments),
				min_gardien_sits: minGardienSits,
				max_applications: maxApplications,
				owner_message: ownerMessage.trim() || null,
				daily_routine: dailyRoutine.trim() || null,
				cover_photo_url: finalCover,
				city: sitCity.trim() || null,
				country: sitCountry.trim() || "FR",
				accepts_sitter_pets: acceptsSitterPets,
				accepts_sitter_children: acceptsSitterChildren
			};
			let sitId = draftId;
			if (draftId) {
				const { data: updated, error } = await supabase.from("sits").update(payload).eq("id", draftId).eq("status", "draft").select("id");
				if (error) throw error;
				if (!updated || updated.length === 0) throw new Error("Aucun brouillon correspondant n'a été mis à jour.");
			} else {
				const { data: sit, error } = await supabase.from("sits").insert(payload).select("id").single();
				if (error) throw error;
				sitId = sit.id;
			}
			clearPublishIntent();
			grantOwnerSpace();
			try {
				await trackFirstAction("sit_created", {
					sit_id: sitId,
					is_urgent: isUrgent
				});
			} catch {}
			if (searchParams.get("source") === "ai_prompt") {
				try {
					await trackEvent("owner_draft_from_prompt_published", { metadata: {
						sit_id: sitId,
						draft_id: draftId ?? null
					} });
				} catch {}
				trackCowrite("sent", "annonce", {
					sit_id: sitId,
					edited: hasUserEditedRef.current
				});
			}
			if (isRepublish && fromSitId && sitId) try {
				await trackEvent("alma_republish_published", {
					source: "create_sit_page",
					metadata: {
						original_sit_id: fromSitId,
						new_sit_id: sitId,
						mode: republishMode || "copy"
					}
				});
			} catch {}
			publishedRef.current = true;
			trackStepCompleted(currentStepRef.current);
			try {
				await trackEvent("sit_publish_succeeded", {
					source: "create_sit_page",
					metadata: {
						sit_id: sitId,
						duration_ms: Date.now() - funnelStartedAtRef.current,
						resumed_draft: !!draftIdParam,
						via: publishViaRef.current ?? readPublishVia(searchParams),
						flow: stepFlowRef.current
					}
				});
			} catch {}
			try {
				const { count: alreadyPublished } = await supabase.from("sits").select("id", {
					count: "exact",
					head: true
				}).eq("user_id", user.id).neq("id", sitId).or("status.neq.draft,published_at.not.is.null,unpublished_at.not.is.null");
				if ((alreadyPublished ?? 0) === 0) {
					const signupMs = profileCreatedAt ? Date.parse(profileCreatedAt) : NaN;
					const minutesSinceSignup = Number.isFinite(signupMs) ? Math.max(0, Math.round((Date.now() - signupMs) / 6e4)) : null;
					await trackEvent("sit_first_publish", {
						source: "create_sit_page",
						metadata: {
							sit_id: sitId,
							minutes_since_signup: minutesSinceSignup,
							first_session: minutesSinceSignup !== null ? minutesSinceSignup <= 1440 : null,
							signup_source: searchParams.get("source") ?? null
						}
					});
				}
			} catch {}
			if (localDraftKey) clearFormDraft(localDraftKey);
			if (expressActiveRef.current) trackEvent("sits_express_published", {
				source: "/sits/create",
				metadata: {
					period: expressParams.period,
					sit_id: sitId,
					by_default: expressParams.byDefault
				}
			});
			invalidateMySits(user.id);
			getAppQueryClient()?.invalidateQueries({ queryKey: ["owner-departure", user.id] });
			const target = afterPublishTarget({
				sitId,
				express: expressActiveRef.current,
				arrivalSignup: arrivalV2Account && expressActiveRef.current && searchParams.get("source") === "signup",
				phone: !isDesktopViewport()
			});
			if (!target.startsWith("/dashboard")) toast({
				title: "Annonce publiée",
				description: "Les gardiens peuvent maintenant postuler."
			});
			navigate(storyTarget(sitId, target));
		} catch (err) {
			console.error("[CreateSit] publish failed", err);
			failPublish(["write_error"]);
			if (draftId && sitWriteErrorNeedsSignal(err)) supabase.rpc("signal_sit_publish_error", {
				_sit_id: draftId,
				_code: String(err?.code || "inconnu"),
				_message: String(err?.message || err)
			}).then(() => {}, () => {});
			const description = describeSitWriteError(err, "publish");
			toast({
				variant: "destructive",
				title: "Impossible de publier l'annonce",
				description
			});
		} finally {
			setPublishing(false);
		}
	};
	const fieldState = (field, invalid) => {
		if (!touched[field]) return "";
		return invalid ? "border-destructive focus-visible:ring-destructive" : "border-green-500 focus-visible:ring-green-500";
	};
	const validateCurrentStep = () => {
		if (currentStep === 0) {
			if (sitLocation !== "home") {
				if (typeof document !== "undefined") document.getElementById("sit-location-field")?.scrollIntoView({
					behavior: "smooth",
					block: "center"
				});
				trackEvent("sits_create_next_blocked", {
					source: "/sits/create",
					metadata: {
						step: 0,
						fields: ["sit_location"]
					}
				});
				toast({
					variant: "destructive",
					title: "Commencez par nous dire où se déroulera la garde.",
					description: "Choisissez le lieu de la garde pour continuer."
				});
				return false;
			}
			const errors = [];
			if (!title.trim()) errors.push({
				field: "title",
				anchor: "title-field"
			});
			if (titleTooLong) errors.push({
				field: "title",
				anchor: "title-field"
			});
			if (!startDate) errors.push({
				field: "startDate",
				anchor: "dates-field"
			});
			if (!endDate) errors.push({
				field: "endDate",
				anchor: "dates-field"
			});
			if (dateError) errors.push({
				field: "endDate",
				anchor: "dates-field"
			});
			if (!reasonValid) errors.push({
				field: "descriptionReason",
				anchor: "description-field"
			});
			if (!expectationsValid) errors.push({
				field: "descriptionExpectations",
				anchor: "description-field"
			});
			const entryErrors = step0EntryErrors({
				hasProperty: !!property,
				ownerCity,
				sitCity,
				firstName: profileFirstName,
				firstNameAsked,
				firstNameValue: inlineFirstName
			});
			if (entryErrors.some((e) => e.field === "property")) setHousingNotice("next");
			errors.unshift(...entryErrors);
			if (errors.length > 0) {
				trackEvent("sits_create_next_blocked", {
					source: "/sits/create",
					metadata: {
						step: 0,
						fields: Array.from(new Set(errors.map((e) => e.field)))
					}
				});
				setTouched((prev) => {
					const next = { ...prev };
					errors.forEach((e) => {
						next[e.field] = true;
					});
					return next;
				});
				const first = errors[0];
				if (typeof document !== "undefined") document.getElementById(first.anchor)?.scrollIntoView({
					behavior: "smooth",
					block: "center"
				});
				return false;
			}
		}
		return true;
	};
	const handleNext = () => {
		if (!validateCurrentStep()) return;
		if (currentStep === 0) saveInlineFirstName();
		setCurrentStep((s) => s + 1);
	};
	const saveInlineFirstName = async () => {
		const clean = inlineFirstName.trim();
		if (!user || !firstNameAsked || !isFirstNameUsable(clean) || clean === profileFirstName.trim()) return;
		const { error } = await supabase.from("profiles").update({ first_name: clean }).eq("id", user.id);
		if (error) {
			console.error("[CreateSit] first name save failed", error);
			return;
		}
		setProfileFirstName(clean);
		invalidateMyOnboardingStatus(user.id);
		trackEvent("sits_create_inline_identity_saved", {
			source: "/sits/create",
			metadata: { fields: ["first_name"] }
		});
	};
	const setupState = resolveSetupState({
		loading,
		hasProperty: !!property,
		hasPets: pets.length > 0,
		hasPhoto: true,
		hasIdentity: isIdentityComplete(profileFirstName, profilePostalCode, profileCountry),
		entered: setupEntered,
		dismissed: setupDismissed,
		voluntary: setupVoluntary
	});
	const preflightSignature = setupState.missingIds.join(",");
	const showSetup = setupState.showSetup;
	showSetupRef.current = showSetup;
	const setupStartedAtRef = (0, import_react.useRef)(Date.now());
	const setupInitialMissingRef = (0, import_react.useRef)([]);
	const setupWasShownRef = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (!showSetup) {
			setupWasShownRef.current = false;
			return;
		}
		if (setupWasShownRef.current) return;
		setupWasShownRef.current = true;
		setupStartedAtRef.current = Date.now();
		setupInitialMissingRef.current = preflightSignature ? preflightSignature.split(",") : [];
		trackEvent("sits_create_setup_shown", {
			source: "/sits/create",
			metadata: {
				missing: setupInitialMissingRef.current,
				voluntary: setupVoluntary
			}
		});
	}, [showSetup]);
	(0, import_react.useEffect)(() => {
		if (showSetupRef.current || loading) return;
		const step = currentStep;
		if (setupSuspendedRef.current) setupSuspendedRef.current = false;
		else {
			stepStartedAtRef.current = Date.now();
			stepFlowRef.current = expressActiveRef.current ? "express" : "steps";
			const isBackward = step < lastStepRef.current || visitedStepsRef.current.has(step);
			trackEvent("sits_create_step_started", { metadata: {
				step,
				is_backward: isBackward,
				flow: stepFlowRef.current
			} });
			formShownRef.current = true;
			visitedStepsRef.current.add(step);
			lastStepRef.current = step;
		}
		return () => {
			if (showSetupRef.current) {
				setupSuspendedRef.current = true;
				return;
			}
			if (currentStepRef.current <= step) return;
			trackStepCompleted(step);
		};
	}, [
		currentStep,
		showSetup,
		loading
	]);
	const handleSetupContinue = () => {
		if (!setupState.canContinue) return;
		trackEvent("sits_create_setup_completed", {
			source: "/sits/create",
			metadata: {
				duration_ms: Date.now() - setupStartedAtRef.current,
				filled: setupInitialMissingRef.current,
				voluntary: setupVoluntary
			}
		});
		setSetupVoluntary(false);
		setSetupDismissed(true);
	};
	const handleSetupBack = () => {
		trackEvent("sits_create_setup_completed", {
			source: "/sits/create",
			metadata: {
				duration_ms: Date.now() - setupStartedAtRef.current,
				filled: setupInitialMissingRef.current.filter((id) => !setupState.missingIds.includes(id)),
				voluntary: true,
				returned_without_completing: !setupState.canContinue
			}
		});
		setSetupVoluntary(false);
		setSetupDismissed(true);
	};
	const handleSetupQuit = () => {
		trackEvent("sits_create_setup_quit", {
			source: "/sits/create",
			metadata: { missing: setupState.missingIds }
		});
		markExit("setup_quit");
		navigate("/dashboard");
	};
	const handleIdentitySaved = ({ firstName, postalCode, country }) => {
		setProfileFirstName(firstName);
		setProfilePostalCode(postalCode);
		setProfileCountry(country);
		setInlineFirstName(firstName);
		if (country !== "FR") setSitCountry((prev) => prev === "FR" ? country : prev);
		if (user) supabase.from("profiles").select("city, latitude, longitude").eq("id", user.id).maybeSingle().then(({ data }) => {
			if (!data) return;
			setOwnerCity(data.city || "");
			setOwnerHasCoords(typeof data.latitude === "number" && typeof data.longitude === "number");
		});
	};
	const expressActive = isExpressActive({
		requested: expressParams.express,
		hasProperty: !!property,
		showSetup,
		loading
	});
	expressActiveRef.current = expressActive;
	(0, import_react.useEffect)(() => {
		if (loading || showSetup || expressActive || entryStateTrackedRef.current) return;
		entryStateTrackedRef.current = true;
		trackEvent("sits_create_entry_state", {
			source: "/sits/create",
			metadata: {
				missing: entryMissing({
					hasProperty: !!property,
					ownerCity,
					firstName: profileFirstName
				}),
				profile_completion: profileCompletion
			}
		});
	}, [
		loading,
		showSetup,
		expressActive
	]);
	(0, import_react.useEffect)(() => {
		if (!property || !saveAfterHousingRef.current) return;
		saveAfterHousingRef.current = false;
		saveDraft({ silent: true });
	}, [property]);
	const [expressUploading, setExpressUploading] = (0, import_react.useState)(false);
	const expressPrefilledRef = (0, import_react.useRef)(false);
	const expressTextEditedRef = (0, import_react.useRef)(false);
	const expressDatesTrackedRef = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (!expressActive || expressPrefilledRef.current) return;
		expressPrefilledRef.current = true;
		trackEvent("sits_express_seen", {
			source: "/sits/create",
			metadata: {
				period: expressParams.period,
				sit_id: draftId,
				by_default: expressParams.byDefault
			}
		});
		const merged = mergeExpressTexts({
			title,
			absenceReason,
			sitterExpectations
		}, proposeExpressTexts({
			period: expressParams.period,
			pets,
			city: ownerCity,
			seed: draftId ?? user?.id ?? null
		}), 15);
		setTitle(merged.title);
		setAbsenceReason(merged.absenceReason);
		setSitterExpectations(merged.sitterExpectations);
		setSpecificExpectations(joinExpectations(merged.absenceReason, merged.sitterExpectations));
		const firstPreset = expressParams.period === "noel" ? firstValidPreset(today) : null;
		if (firstPreset && !startDate && !endDate) {
			setStartDate(firstPreset.start);
			setEndDate(firstPreset.end);
		}
		if (user) supabase.from("sits").select("id").eq("user_id", user.id).eq("status", "published").gte("end_date", today).order("start_date", { ascending: true }).limit(1).then(({ data }) => {
			if (data?.[0]?.id && data[0].id !== draftId) setUpcomingPublishedSitId(data[0].id);
		});
	}, [expressActive]);
	const markExpressTextEdited = () => {
		if (expressTextEditedRef.current) return;
		expressTextEditedRef.current = true;
		trackEvent("sits_express_text_edited", {
			source: "/sits/create",
			metadata: { period: expressParams.period }
		});
	};
	const handleExpressPhoto = async (file) => {
		if (!user) return;
		setExpressUploading(true);
		try {
			const url = await uploadOwnerGalleryPhoto(user.id, file, ownerPhotos.length);
			registerUploadedPhoto(url);
			setCoverPhotoUrl(url);
			setExpressPhotoTip(null);
			analyzeHomePhoto(user.id, url).then((r) => setExpressPhotoTip(r?.tip ?? null));
			trackEvent("sits_express_photo_added", {
				source: "/sits/create",
				metadata: { period: expressParams.period }
			});
		} catch (e) {
			console.error("[CreateSit] express photo upload failed", e);
			toast({
				variant: "destructive",
				title: photoUploadErrorMessage(e)
			});
		} finally {
			setExpressUploading(false);
		}
	};
	const reminderFocusHandled = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const focus = searchParams.get("focus");
		if (!focus || !draftIdParam || loading || showSetup || draftId !== draftIdParam || reminderFocusHandled.current === draftIdParam) return;
		reminderFocusHandled.current = draftIdParam;
		const blocker = publishBlockers.find((b) => b.id === focus && !b.advisory);
		if (blocker) goToBlocker(blocker);
	}, [
		loading,
		showSetup,
		draftId,
		draftIdParam,
		searchParams
	]);
	const completionDialog = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: completionPanel !== null,
		onOpenChange: (open) => {
			if (!open) setCompletionPanel(null);
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "sm:max-w-xl max-h-[85dvh] overflow-y-auto",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: completionPanel === "pets" ? "Ajouter mes animaux" : "Ajouter des photos" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Votre annonce reste ouverte. Vous pourrez reprendre sa publication juste après." })] }),
				completionPanel === "pets" && property && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PetsEditor, {
					propertyId: property.id,
					onChange: (list) => {
						setPets(list.map((a) => ({
							...a,
							walk_duration: a.walk_duration ?? null,
							alone_duration: a.alone_duration ?? null,
							medication: a.medication ?? null,
							activity_level: a.activity_level ?? null
						})));
						hasUserEditedRef.current = true;
					}
				}),
				completionPanel === "photo" && user && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlinePhotoUpload, {
					userId: user.id,
					nextPosition: ownerPhotos.length,
					onUploaded: (url) => {
						registerUploadedPhoto(url);
						if (!coverPhotoUrl) setCoverPhotoUrl(url);
						photoPromptConfirmedRef.current = true;
					}
				}), ownerPhotos.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-3 gap-2",
					children: ownerPhotos.map((url) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: url,
						alt: "Photo de votre galerie",
						className: "aspect-[4/3] w-full rounded-lg object-cover"
					}, url))
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					onClick: () => setCompletionPanel(null),
					children: "Revenir à mon annonce"
				})
			]
		})
	});
	if (loading || liveChoice === "checking") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "p-6 md:p-10 max-w-3xl mx-auto text-muted-foreground",
		children: "Chargement..."
	});
	if (liveChoice === "show" && liveSits.length > 0 && user) {
		const live = liveSits[0];
		const range = formatDateRangeFr(live.start_date, live.end_date);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "animate-fade-in py-8",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex, nofollow"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"data-testid": "create-live-choice",
				"aria-labelledby": "create-live-choice-title",
				className: "px-4 max-w-xl mx-auto",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						id: "create-live-choice-title",
						className: "font-heading text-2xl font-semibold text-foreground",
						children: "Vous avez déjà une annonce en ligne"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-3 text-foreground",
						children: [
							live.title || "Votre annonce",
							range ? `, ${range}` : "",
							"."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 grid gap-3 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							variant: "outline",
							className: "h-auto min-h-[48px] whitespace-normal",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: `/sits/${live.id}/edit`,
								onClick: () => markExit("live_sit"),
								children: "Modifier mon annonce"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							className: "h-auto min-h-[48px] whitespace-normal",
							onClick: () => {
								try {
									sessionStorage.setItem(liveChoiceKey(user.id), "other");
								} catch {}
								setLiveChoice("done");
							},
							children: "Préparer une autre garde"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 text-sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: `/sits/${live.id}`,
							onClick: () => markExit("live_sit"),
							className: "text-primary hover:underline underline-offset-4 font-medium",
							children: "Voir mon annonce"
						})
					})
				]
			})]
		});
	}
	if (showSetup) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "animate-fade-in py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex, nofollow"
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "px-4 max-w-3xl mx-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/sits",
					className: "hidden md:inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), " Retour à mes annonces"]
				})
			}),
			user && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreateSitSetupStep, {
				memberRole: user.role ?? null,
				onSitterExit: () => {
					trackEvent("sits_create_setup_sitter_exit", {
						source: "/sits/create",
						metadata: { role: user.role ?? null }
					});
					markExit("sitter_exit");
					navigate("/annonces?espace=gardien");
				},
				userId: user.id,
				firstName: profileFirstName,
				postalCode: profilePostalCode,
				country: profileCountry,
				onIdentitySaved: handleIdentitySaved,
				propertyId: property?.id ?? null,
				petCount: pets.length,
				photos: ownerPhotos,
				onPropertySaved: (saved) => {
					setProperty({
						id: saved.id,
						type: saved.type,
						environment: saved.environment,
						equipments: [],
						photos: [],
						description: null,
						rooms_count: saved.rooms_count,
						bedrooms_count: saved.bedrooms_count
					});
				},
				onPetsChanged: (list) => {
					setPets((list || []).map((a) => ({
						name: a.name,
						species: a.species,
						breed: a.breed,
						photo_url: a.photo_url,
						walk_duration: a.walk_duration ?? null,
						alone_duration: a.alone_duration ?? null,
						medication: a.medication ?? null,
						activity_level: a.activity_level ?? null
					})));
				},
				onPhotoUploaded: registerUploadedPhoto,
				photoDone: hasPhoto,
				missingLabels: setupState.missingLabels,
				onContinue: handleSetupContinue,
				onBack: setupState.canGoBack ? handleSetupBack : void 0,
				onQuit: setupState.canGoBack ? void 0 : handleSetupQuit
			})
		]
	});
	if (expressActive) {
		const expressReadiness = computeReadiness({
			city: ownerCity,
			latitude: ownerHasCoords ? 0 : null,
			hasProperty: !!property,
			pets,
			galleryPhotoCount: ownerPhotos.length,
			propertyPhotoCount: property?.photos?.length ?? 0,
			draftStartDates: [startDate || null]
		});
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex, nofollow"
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreateSitExpress, {
				period: expressParams.period,
				readinessPercent: expressReadiness.percent,
				propertyType: property?.type ?? null,
				city: ownerCity,
				postalCode: profilePostalCode,
				pets,
				photoUrl: coverPhotoUrl || ownerPhotos[0] || property?.photos?.[0] || null,
				uploading: expressUploading,
				onPhotoFile: (f) => {
					handleExpressPhoto(f);
				},
				photoTip: expressPhotoTip,
				startDate,
				endDate,
				onDates: (s, e, method) => {
					setStartDate(s);
					setEndDate(e);
					if (!!s && !!e && s >= today && e > s && !expressDatesTrackedRef.current) {
						expressDatesTrackedRef.current = true;
						trackEvent("sits_express_dates_picked", {
							source: "/sits/create",
							metadata: {
								period: expressParams.period,
								method
							}
						});
					}
				},
				dateError: dateError || null,
				flexibleDates,
				onFlexibleDates: setFlexibleDates,
				title,
				onTitle: (v) => {
					setTitle(v);
					markExpressTextEdited();
				},
				absenceReason,
				onAbsenceReason: (v) => {
					updateAbsenceReason(v);
					markExpressTextEdited();
				},
				sitterExpectations,
				onSitterExpectations: (v) => {
					updateSitterExpectations(v);
					markExpressTextEdited();
				},
				blocking: getBlockingBlockers(publishBlockers),
				publishing,
				onPublish: () => {
					handlePublish();
				},
				onBack: () => {
					markExit("save_and_exit");
					saveDraft({ silent: true }).finally(() => navigate("/dashboard"));
				},
				stepsHref: expressStepsHref,
				onSwitchToSteps: () => {
					trackEvent("sits_express_switch_to_steps", {
						source: "/sits/create",
						metadata: {
							period: expressParams.period,
							sit_id: draftId
						}
					});
					saveDraft({ silent: true }).finally(() => navigate(expressStepsHref));
				},
				moderationNotice: (key) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldModerationNotice, { fieldKey: key }),
				publishedSitId: upcomingPublishedSitId
			}),
			completionDialog,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimalMentionDialog, {
				open: animalMentionOpen,
				onOpenChange: setAnimalMentionOpen,
				onAddPets: handleAnimalMentionAddPets,
				onPublishAnyway: handleAnimalMentionPublishAnyway
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublishPhotoPromptDialog, {
				open: photoPromptOpen,
				onOpenChange: setPhotoPromptOpen,
				photoCount: propertyPhotoCount,
				gap: photoPromptGap,
				onAddPhotos: handlePhotoPromptAddPhotos,
				onPublishAnyway: handlePhotoPromptPublishAnyway
			})
		] });
	}
	const draftLabel = savingDraft ? "Brouillon en cours d'enregistrement…" : remoteSaveFailed ? "Enregistrement impossible, votre saisie n'est conservée que sur cet appareil" : lastSavedAt ? `Brouillon enregistré · ${relativeTime(lastSavedAt)}` : localDraftSavedAt ? "Brouillon enregistré sur cet appareil" : draftId ? "Brouillon en cours" : null;
	const handleBackToSits = (e) => {
		if (unsavedRemote) {
			if (!window.confirm("Des modifications ne sont pas encore enregistrées. Quitter cette page maintenant ?")) {
				e.preventDefault();
				return;
			}
		}
		markExit("back_link");
		if (offerExitChoiceIfReady(() => navigate("/sits"), "back_link")) e.preventDefault();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "animate-fade-in pb-[calc(15rem+env(safe-area-inset-bottom))] md:pb-40",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
					name: "robots",
					content: "noindex, nofollow"
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StepperBar, {
					currentStep,
					onStepClick: setCurrentStep
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 pt-5 pb-2 max-w-3xl mx-auto",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/sits",
							className: "hidden md:inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4",
							onClick: handleBackToSits,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), " Retour à mes annonces"]
						}),
						!showWelcome && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "font-heading text-2xl md:text-3xl font-bold mb-1",
							children: isRepublish ? "Republier une annonce" : "Publier une annonce"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground mb-4",
							children: isRepublish ? "Les informations de votre précédente annonce sont pré-remplies. Ajustez les dates et détails si besoin." : "Les informations de votre profil sont pré-remplies. Ajoutez les détails spécifiques à cette garde."
						})] }),
						isRepublish && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mb-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaBubble, {
								audience: "owner",
								variant: "inline",
								children: republishMode === "adapt" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									"Je pars de votre annonce",
									sourceSitTitle ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										" « ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: sourceSitTitle }),
										" »"
									] }) : null,
									".",
									" ",
									adaptingWithAlma ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: "Je réécris le brouillon à partir de vos ajustements, un instant…" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										"J'ai retenu ce que vous vouliez ajuster : ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("em", {
											className: "text-muted-foreground",
											children: [
												"« ",
												republishPrompt.slice(0, 240) || "à préciser ci-dessous",
												" »"
											]
										}),
										". Reprenez la main, corrigez ce qui doit l'être, vous relisez avant de publier."
									] })
								] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									"Je repars de votre annonce",
									sourceSitTitle ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										" « ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: sourceSitTitle }),
										" »"
									] }) : null,
									". Ajustez uniquement les nouvelles dates et ce qui a changé, je m'occupe du reste."
								] })
							})
						}),
						draftLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: cn("inline-flex items-center gap-1.5 text-xs rounded-full px-2.5 py-1 mb-4", savingDraft ? "bg-muted text-muted-foreground" : remoteSaveFailed ? "bg-destructive/10 text-destructive border border-destructive/30" : lastSavedAt ? "bg-green-50 text-green-700 border border-green-200" : "bg-muted text-muted-foreground"),
							role: "status",
							children: [
								remoteSaveFailed && !savingDraft && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-3 w-3 shrink-0" }),
								lastSavedAt && !remoteSaveFailed && !savingDraft && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3 w-3 shrink-0" }),
								draftLabel
							]
						}),
						localDraftRestored && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground bg-muted/50 rounded-lg px-3 py-2 mb-4",
							role: "status",
							children: "Nous avons retrouvé votre saisie en cours sur cet appareil et l'avons restaurée. Pensez à publier ou à enregistrer."
						}),
						remoteDraftResumed && !localDraftRestored && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground bg-muted/50 rounded-lg px-3 py-2 mb-4",
							role: "status",
							children: "Nous avons retrouvé votre annonce en cours, vous reprenez là où vous vous étiez arrêté."
						}),
						!isRepublish && !showWelcome && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FirstAnnonceTip, {})
					]
				}),
				showWelcome && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitCreateWelcome, {
					userId: user?.id,
					onLeaveForEntraide: () => markExit("mutual_aid")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "px-4 max-w-3xl mx-auto mb-5 border-t border-border pt-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-heading text-xl md:text-[22px] font-semibold text-foreground",
						children: "Ou remplissez vous-même"
					})
				})] }),
				currentStep === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 max-w-3xl mx-auto space-y-6",
					"data-testid": "create-sit-step0",
					onFocusCapture: (e) => noteStep0Field(e.target),
					onPointerDownCapture: (e) => noteStep0Field(e.target),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						id: "sit-location-field",
						className: "scroll-mt-24 rounded-xl border border-primary/30 bg-primary/5 p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-heading text-base font-semibold text-foreground mb-1",
								children: "Où se déroulera la garde\xA0?"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground mb-4",
								children: "Les annonces de garde concernent uniquement les gardes à votre domicile (le gardien s'installe chez vous)."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid sm:grid-cols-2 gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										if (sitLocation !== "home") trackEvent("sits_create_location_chosen", {
											source: "/sits/create",
											metadata: { location: "home" }
										});
										setSitLocation("home");
									},
									className: cn("text-left rounded-lg border p-3 transition-colors", sitLocation === "home" ? "border-primary bg-primary/10 ring-2 ring-primary/30" : "border-input bg-card hover:bg-accent/40"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-medium text-sm text-foreground",
										children: "À mon domicile"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground mt-0.5",
										children: "Le gardien s'installe chez vous pendant votre absence"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										if (sitLocation !== "away") trackEvent("sits_create_location_chosen", {
											source: "/sits/create",
											metadata: { location: "away" }
										});
										setSitLocation("away");
									},
									className: cn("text-left rounded-lg border p-3 transition-colors", sitLocation === "away" ? "border-primary bg-primary/10 ring-2 ring-primary/30" : "border-input bg-card hover:bg-accent/40"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-medium text-sm text-foreground",
										children: "Visite, balade ou pension"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground mt-0.5",
										children: "Un service ponctuel, à publier dans l'Entraide"
									})]
								})]
							}),
							sitLocation === "away" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-4 rounded-lg border border-amber-300 bg-amber-50 p-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-medium text-amber-900 mb-1",
										children: "Publier dans Coup de main"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-amber-900/80 mb-3",
										children: "Les visites, balades et pensions se publient dans notre espace Coup de main. Vous pouvez y aller quand vous le souhaitez."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										asChild: true,
										size: "sm",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/petites-missions/creer",
											onClick: () => markExit("mutual_aid"),
											children: "Publier dans Coup de main"
										})
									})
								]
							})
						]
					}), sitLocation !== "home" ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						!property && user && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineHousingTypeChoice, {
							userId: user.id,
							notice: housingNotice ? HOUSING_NOTICE_TEXT[housingNotice] : null,
							onSaved: (saved) => {
								setProperty({
									id: saved.id,
									type: saved.type,
									environment: saved.environment,
									equipments: [],
									photos: [],
									description: null,
									rooms_count: saved.rooms_count,
									bedrooms_count: saved.bedrooms_count
								});
								setHousingNotice(null);
								saveAfterHousingRef.current = true;
								invalidateMyOnboardingStatus(user.id);
								trackEvent("sits_create_inline_housing_saved", {
									source: "/sits/create",
									metadata: { type: saved.type }
								});
							}
						}),
						cityAsked && user && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineProfilePlaceBlock, {
							userId: user.id,
							initialPostalCode: profilePostalCode,
							initialCountry: profileCountry,
							invalid: !!touched.city,
							onSaved: (place) => {
								setOwnerCity(place.city);
								setProfilePostalCode(place.postalCode);
								setProfileCountry(place.country);
								if (place.country !== "FR") setSitCountry((prev) => prev === "FR" ? place.country : prev);
								invalidateMyOnboardingStatus(user.id);
								trackEvent("sits_create_inline_identity_saved", {
									source: "/sits/create",
									metadata: { fields: ["city"] }
								});
								setTimeout(() => {
									supabase.from("profiles").select("latitude, longitude").eq("id", user.id).maybeSingle().then(({ data }) => {
										if (!data) return;
										setOwnerHasCoords(typeof data.latitude === "number" && typeof data.longitude === "number");
									});
								}, 4e3);
							}
						}),
						firstNameAsked && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							id: "sit-first-name-field",
							"data-testid": "sit-first-name-field",
							className: "scroll-mt-24",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "sit_first_name",
									className: "text-sm font-medium",
									children: "Votre prénom"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground mt-0.5 mb-1.5",
									children: "Il accompagne votre annonce auprès des gardiens."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "sit_first_name",
									value: inlineFirstName,
									onChange: (e) => setInlineFirstName(e.target.value),
									onBlur: () => {
										saveInlineFirstName();
									},
									className: cn("h-12 text-base", touched.first_name && !isFirstNameUsable(inlineFirstName) && "border-destructive focus-visible:ring-destructive"),
									maxLength: 50,
									autoComplete: "given-name",
									"aria-invalid": touched.first_name && !isFirstNameUsable(inlineFirstName) ? true : void 0
								}),
								touched.first_name && !isFirstNameUsable(inlineFirstName) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									role: "alert",
									className: "mt-1.5 text-sm font-medium text-destructive",
									children: "Indiquez votre prénom pour continuer"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							id: "title-field",
							className: "scroll-mt-24",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between mb-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "title-input",
										className: "text-sm font-medium",
										children: "Titre de l'annonce *"
									}), nDays > 0 && pets.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setTitle(buildSuggestedTitle()),
										className: "text-xs text-primary hover:underline",
										children: "Suggérer un titre"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "title-input",
									placeholder: nDays > 0 ? buildSuggestedTitle() : "Ex : Garde de 2 chats à Écully, 10 jours en août",
									value: title,
									onChange: (e) => {
										setTitle(e.target.value);
										clearFieldVerdict("title");
									},
									onPaste: makePlainTextPasteHandler(setTitle),
									onBlur: () => touch("title"),
									maxLength: 120,
									className: cn("h-12 text-base", fieldState("title", !title || titleTooLong))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground mt-1 text-right",
									children: [
										title.trim().length,
										"/",
										120
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldModerationNotice, { fieldKey: "title" }),
								touched.title && !title.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-destructive flex items-center gap-1.5 mt-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-3.5 w-3.5" }), " Ajoutez un titre."]
								}),
								titleTooLong && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-destructive flex items-center gap-1.5 mt-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-3.5 w-3.5" }),
										"Titre trop long de ",
										title.trim().length - 120,
										" caractères (",
										120,
										" maximum)."
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							id: "dates-field",
							className: "scroll-mt-24",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									className: "text-sm font-medium block mb-2",
									children: "Dates de la garde *"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DateField, {
										id: "start-date",
										label: "Début",
										value: startDate,
										onChange: (v) => {
											setStartDate(v);
											touch("startDate");
										},
										min: today,
										invalid: touched.startDate && !startDate,
										onBlur: () => touch("startDate")
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DateField, {
										id: "end-date",
										label: "Fin",
										value: endDate,
										onChange: (v) => {
											setEndDate(v);
											touch("endDate");
										},
										min: startDate || today,
										invalid: touched.endDate && !endDate,
										onBlur: () => touch("endDate")
									})]
								}),
								dateError ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-destructive flex items-center gap-1.5 mt-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-3.5 w-3.5" }),
										" ",
										dateError
									]
								}) : (touched.startDate || touched.endDate) && (!startDate || !endDate) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-destructive flex items-center gap-1.5 mt-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-3.5 w-3.5" }), " Choisissez les dates de la garde."]
								}) : nDays > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground mt-2",
									children: ["Durée : ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-medium text-foreground",
										children: [
											nDays,
											" ",
											nDays > 1 ? "jours" : "jour"
										]
									})]
								}) : null,
								overlappingLiveSit && !overlapAcknowledged && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									"data-testid": "create-dates-overlap",
									role: "status",
									className: "mt-3 rounded-lg border border-border bg-muted/40 p-3 text-sm text-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
										"Ces dates recoupent votre annonce ",
										formatDateRangeFr(overlappingLiveSit.start_date, overlappingLiveSit.end_date) || "en ligne",
										"."
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-2 flex flex-wrap gap-x-4 gap-y-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: `/sits/${overlappingLiveSit.id}`,
											className: "text-primary font-medium hover:underline underline-offset-4",
											children: "Voir mon annonce"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "text-primary font-medium hover:underline underline-offset-4",
											onClick: () => setOverlapAcknowledged(true),
											children: "Garder ces dates"
										})]
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							id: "description-field",
							className: "scroll-mt-24",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2 mb-1.5 flex-wrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-medium",
									children: "Description de la garde *"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [(() => {
										const parts = [];
										if (ownerProfile?.rules_notes) parts.push(`Règles de la maison : ${ownerProfile.rules_notes}`);
										if (ownerProfile?.presence_expected) parts.push(`Présence prévue : ${presenceExpectedLabel(ownerProfile.presence_expected)}`);
										if (ownerProfile?.visits_allowed) parts.push(`Visites pendant la garde : ${ownerProfile.visits_allowed}`);
										const seed = parts.join("\n\n");
										if (!seed) return null;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												if (specificExpectations.trim() && !window.confirm("Remplacer le texte actuel par les éléments de votre profil ?")) return;
												applyExpectations(seed);
											},
											className: "text-xs text-primary hover:underline",
											children: "Reprendre depuis mon profil"
										});
									})(), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImproveListingButton, {
										title,
										description: specificExpectations,
										context: {
											animaux: pets?.map((p) => [petSpeciesLabelLower(p.species), p.breed ? `(${p.breed})` : null].filter(Boolean).join(" ")).filter(Boolean).join(", "),
											logement: property?.type,
											ville: sitCity || ownerCity || void 0,
											dates: startDate && endDate ? `${startDate} à ${endDate}` : void 0
										},
										onApply: (patch) => {
											if (patch.title) setTitle(patch.title);
											if (patch.description) applyExpectations(patch.description);
										}
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									id: "absence-reason-field",
									className: "scroll-mt-24",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "description-textarea",
											className: "text-sm font-medium",
											children: "Pourquoi avez-vous besoin d'un gardien pour cette période ?"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
											id: "description-textarea",
											placeholder: "Voyage, événement familial…",
											value: absenceReason,
											onChange: (e) => {
												updateAbsenceReason(e.target.value);
												clearFieldVerdict("absenceReason");
											},
											onPaste: makePlainTextPasteHandler(updateAbsenceReason),
											onBlur: () => touch("descriptionReason"),
											className: cn("text-base min-h-[90px] mt-1.5", touched.descriptionReason && !reasonValid ? "border-destructive focus-visible:ring-destructive" : touched.descriptionReason && reasonValid ? "border-green-500 focus-visible:ring-green-500" : ""),
											rows: 3
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: cn("text-xs mt-1 flex justify-between", touched.descriptionReason && !reasonValid ? "text-destructive" : reasonValid ? "text-green-600" : "text-muted-foreground"),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: reasonValid ? "Longueur suffisante" : touched.descriptionReason && absenceReason.trim().length > 0 ? `Encore ${15 - absenceReason.trim().length} caractères` : `En quelques mots (15 caractères minimum)` }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												absenceReason.trim().length,
												" / ",
												15,
												" min."
											] })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldModerationNotice, { fieldKey: "absenceReason" })
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									id: "expectations-field",
									className: "scroll-mt-24",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "expectations-textarea",
											className: "text-sm font-medium",
											children: "Qu'attendez-vous du gardien pendant votre absence ?"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
											id: "expectations-textarea",
											placeholder: "Présence rassurante, sorties avec l'animal…",
											value: sitterExpectations,
											onChange: (e) => {
												updateSitterExpectations(e.target.value);
												clearFieldVerdict("sitterExpectations");
											},
											onPaste: makePlainTextPasteHandler(updateSitterExpectations),
											onBlur: () => touch("descriptionExpectations"),
											className: cn("text-base min-h-[90px] mt-1.5", touched.descriptionExpectations && !expectationsValid ? "border-destructive focus-visible:ring-destructive" : touched.descriptionExpectations && expectationsValid ? "border-green-500 focus-visible:ring-green-500" : ""),
											rows: 3
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExpectationSuggestions, {
											value: sitterExpectations,
											onChange: (next) => {
												updateSitterExpectations(next);
												clearFieldVerdict("sitterExpectations");
												touch("descriptionExpectations");
											}
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: cn("text-xs mt-1 flex justify-between", touched.descriptionExpectations && !expectationsValid ? "text-destructive" : expectationsValid ? "text-green-600" : "text-muted-foreground"),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: expectationsValid ? "Longueur suffisante" : touched.descriptionExpectations && sitterExpectations.trim().length > 0 ? `Encore ${15 - sitterExpectations.trim().length} caractères` : `En quelques mots (15 caractères minimum)` }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												sitterExpectations.trim().length,
												" / ",
												15,
												" min."
											] })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldModerationNotice, { fieldKey: "sitterExpectations" })
									]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							id: "daily-routine-field",
							className: "scroll-mt-24",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
									htmlFor: "daily-routine",
									className: "text-sm font-medium",
									children: ["Une journée type ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground font-normal",
										children: "(optionnel)"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground mt-0.5 mb-1.5",
									children: "Décrivez le déroulé d'une journée, matin, midi, soir. Les gardiens adorent ce niveau de détail."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									id: "daily-routine",
									placeholder: "Ex :\nMatin, Sortie du chien 30 min, gamelles, ouverture du jardin.\nMidi, Visite rapide, fontaine à recharger.\nSoir, Promenade 30 min, repas, câlins obligatoires 🥰",
									value: dailyRoutine,
									onChange: (e) => {
										setDailyRoutine(e.target.value.slice(0, 1500));
										clearFieldVerdict("dailyRoutine");
									},
									onPaste: makePlainTextPasteHandler(setDailyRoutine, { maxLength: 1500 }),
									className: "text-base min-h-[120px]",
									rows: 5
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-muted-foreground mt-1 text-right",
									children: [dailyRoutine.length, "/1500"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldModerationNotice, { fieldKey: "dailyRoutine" })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							id: "owner-message-field",
							className: "scroll-mt-24",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2 flex-wrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
										htmlFor: "owner-message",
										className: "text-sm font-medium",
										children: ["Un mot de vous ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-muted-foreground font-normal",
											children: "(optionnel)"
										})]
									}), (() => {
										const parts = [];
										if (ownerBio) parts.push(ownerBio);
										if (ownerProfile?.welcome_notes) parts.push(ownerProfile.welcome_notes);
										const seed = parts.join("\n\n");
										if (!seed) return null;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												if (ownerMessage.trim() && !window.confirm("Remplacer le texte actuel par les éléments de votre profil ?")) return;
												setOwnerMessage(seed.slice(0, 800));
											},
											className: "text-xs text-primary hover:underline",
											children: "Reprendre depuis mon profil"
										});
									})()]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground mt-0.5 mb-1.5",
									children: "Un message personnel aux futurs gardiens, ce qu'ils trouveront en arrivant, ce que vous appréciez, une touche humaine."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									id: "owner-message",
									placeholder: "Ex : On confie nos animaux à un membre de confiance qui vivra chez nous. Vous repartirez sûrement avec des cookies maison et une connaissance fine du quartier !",
									value: ownerMessage,
									onChange: (e) => {
										setOwnerMessage(e.target.value.slice(0, 800));
										clearFieldVerdict("ownerMessage");
									},
									onPaste: makePlainTextPasteHandler(setOwnerMessage, { maxLength: 800 }),
									className: "text-base",
									rows: 4
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-muted-foreground mt-1 text-right",
									children: [ownerMessage.length, "/800"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldModerationNotice, { fieldKey: "ownerMessage" })
							]
						})
					] })]
				}),
				currentStep === 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 max-w-3xl mx-auto space-y-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
							className: "rounded-lg border border-border bg-muted/30 group",
							open: !!sitCity || !!sitCountry && sitCountry !== "FR",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
								className: "cursor-pointer list-none p-4 flex items-center justify-between hover:bg-muted/40 transition-colors rounded-lg",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm font-medium",
									children: ["Lieu de la garde ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground font-normal",
										children: "(optionnel)"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground mt-0.5",
									children: [
										"Par défaut : ",
										ownerCity || "votre ville de profil",
										". Personnalisez si besoin (résidence secondaire, étranger…)."
									]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted-foreground group-open:rotate-180 transition-transform shrink-0",
									"aria-hidden": "true",
									children: "▾"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "px-4 pb-4 space-y-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "sit_city",
										className: "text-xs text-muted-foreground",
										children: "Ville de la garde"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "sit_city",
										value: sitCity,
										onChange: (e) => setSitCity(normalizeCityTyping(e.target.value)),
										onBlur: (e) => setSitCity(normalizeCityName(e.target.value)),
										placeholder: ownerCity || "Ex : Bruxelles",
										className: "mt-1 h-12 text-base",
										maxLength: 100
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "sit_country",
										className: "text-xs text-muted-foreground",
										children: "Pays"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
										value: sitCountry || "FR",
										onValueChange: (v) => setSitCountry(v),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
											id: "sit_country",
											className: "mt-1 h-12 text-base",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "France" })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, {
											className: "max-h-72",
											children: COUNTRIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
												value: c.code,
												children: c.name
											}, c.code))
										})]
									})] })]
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
								id: "flexible-dates",
								checked: flexibleDates,
								onCheckedChange: (v) => {
									const next = v === true;
									if (!next && flexibleNotes.trim() && !window.confirm("Désactiver les dates flexibles supprimera vos précisions. Continuer ?")) return;
									setFlexibleDates(next);
								},
								className: "mt-0.5"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "flexible-dates",
									className: "text-sm font-medium cursor-pointer",
									children: "Dates flexibles"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground mt-0.5",
									children: "Les dates saisies restent obligatoires pour les rappels automatiques, mais vous indiquez aux gardiens que vous êtes flexible."
								})]
							})]
						}),
						flexibleDates && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							id: "flexible-notes-field",
							className: "scroll-mt-24",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "flexible-notes",
									className: "text-sm font-medium",
									children: "Précisez vos dates approximatives"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "flexible-notes",
									placeholder: "Ex : autour du 15 août, flexible d'une semaine",
									value: flexibleNotes,
									onChange: (e) => {
										setFlexibleNotes(e.target.value);
										clearFieldVerdict("flexibleNotes");
									},
									onPaste: makePlainTextPasteHandler(setFlexibleNotes),
									className: "mt-1.5 h-12 text-base"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldModerationNotice, { fieldKey: "flexibleNotes" })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
								className: "text-sm font-medium text-foreground mb-1 block",
								children: ["Environnement ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground font-normal",
									children: "(optionnel)"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground mb-3",
								children: "Par défaut, on utilise l'environnement de votre profil. Vous pouvez le personnaliser pour cette annonce."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EnvironmentPills, {
								selected: sitEnvironments,
								onChange: setSitEnvironments
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
								className: "text-sm font-medium mb-1 block",
								children: ["Idéale pour ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground font-normal",
									children: "(optionnel)"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground mb-3",
								children: "Une indication pour les gardiens, tout le monde peut postuler."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipSelect, {
								options: openToOptions,
								selected: openTo,
								onChange: setOpenTo
							})
						] }),
						showUrgent && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
								checked: isUrgent,
								onCheckedChange: (v) => setIsUrgent(v === true),
								className: "mt-0.5"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm font-medium flex items-center gap-1.5 cursor-pointer text-amber-800",
								onClick: () => setIsUrgent(!isUrgent),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "h-4 w-4" }), " Urgent, garde dans moins de 48 h"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-amber-600 mt-0.5",
								children: "Les gardiens d'urgence seront alertés en priorité."
							})] })]
						})
					]
				}),
				currentStep === 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 max-w-3xl mx-auto space-y-6",
					children: [
						(() => {
							const suggestedCover = coverPhotoUrl ?? smartCover ?? (ownerPhotos[0] || null) ?? null;
							if (!suggestedCover && ownerPhotos.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								"aria-labelledby": "cover-picker-title",
								className: "scroll-mt-24 rounded-2xl border border-border bg-card p-4 md:p-5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
										id: "cover-picker-title",
										className: "text-base font-semibold flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image, { className: "h-5 w-5 text-primary" }), " Photo de couverture"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-foreground mt-1",
										children: "Une photo de votre logement est nécessaire pour publier : les gardiens veulent voir où ils vont vivre. Une seule suffit, prise avec votre téléphone."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-muted-foreground mt-1 mb-3",
										children: "Elle devient la couverture de votre annonce et rejoint la galerie de votre profil, sans quitter cette page."
									}),
									user && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlinePhotoUpload, {
										userId: user.id,
										nextPosition: ownerPhotos.length,
										onUploaded: registerUploadedPhoto
									})
								]
							});
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								"aria-labelledby": "cover-picker-title",
								className: "rounded-2xl border border-border bg-card p-4 md:p-5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mb-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
											id: "cover-picker-title",
											className: "text-base font-semibold flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image, { className: "h-5 w-5 text-primary" }), " Photo de couverture"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-muted-foreground mt-1",
											children: "Choisissez celle qui donne le plus envie. Une suggestion est déjà pré-sélectionnée, cliquez une autre photo pour changer."
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2",
										children: ownerPhotos.map((url, i) => {
											const isCover = suggestedCover === url;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => setCoverPhotoUrl(url),
												"aria-label": isCover ? "Photo de couverture actuelle" : "Définir comme photo de couverture",
												"aria-pressed": isCover,
												className: cn("group relative aspect-[4/3] w-full overflow-hidden rounded-lg border-2 transition-all", isCover ? "border-primary ring-2 ring-primary/30" : "border-transparent hover:border-primary/50"),
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
													src: url,
													alt: "",
													loading: "lazy",
													className: "w-full h-full object-cover"
												}), isCover && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "absolute bottom-0 inset-x-0 bg-primary text-primary-foreground text-[10px] font-medium py-0.5 px-1 flex items-center justify-center gap-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "h-3 w-3 fill-current" }), " Couverture"]
												})]
											}, `${url}-${i}`);
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-3 flex flex-wrap items-center gap-3",
										children: user && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlinePhotoUpload, {
											userId: user.id,
											nextPosition: ownerPhotos.length,
											label: "Ajouter une photo",
											onUploaded: registerUploadedPhoto
										})
									})
								]
							});
						})(),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								className: "text-sm font-medium text-foreground mb-1 block",
								children: "Expérience souhaitée du gardien"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground mb-3",
								children: "Une préférence, les gardiens avec moins d'expérience peuvent aussi postuler."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-2",
								children: MIN_SITS_OPTIONS.map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setMinGardienSits(opt.value),
									className: minGardienSits === opt.value ? "bg-primary text-primary-foreground rounded-full px-3 py-2 text-sm font-medium" : "border border-border rounded-full px-3 py-2 text-sm text-muted-foreground hover:border-primary transition-colors",
									children: opt.label
								}, opt.value))
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4 rounded-xl border border-border bg-card p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									className: "text-sm font-medium text-foreground mb-1 block",
									children: "Accompagnants du gardien"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "Ces informations aident les gardiens à mieux préparer leur candidature."
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										className: "text-sm font-medium text-foreground",
										children: "Acceptez-vous que le gardien vienne avec ses animaux ?"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ToggleGroup, {
										type: "single",
										value: acceptsSitterPets,
										onValueChange: (v) => {
											if (v === "yes" || v === "no" || v === "discuss") setAcceptsSitterPets(v);
										},
										className: "justify-start flex-wrap gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToggleGroupItem, {
												value: "yes",
												className: "rounded-full border data-[state=on]:bg-primary data-[state=on]:text-primary-foreground px-3 h-9",
												children: "Oui, autorisés"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToggleGroupItem, {
												value: "no",
												className: "rounded-full border data-[state=on]:bg-primary data-[state=on]:text-primary-foreground px-3 h-9",
												children: "Non"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToggleGroupItem, {
												value: "discuss",
												className: "rounded-full border data-[state=on]:bg-primary data-[state=on]:text-primary-foreground px-3 h-9",
												children: "À discuter selon les cas"
											})
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										className: "text-sm font-medium text-foreground",
										children: "Acceptez-vous que le gardien vienne avec ses enfants ?"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ToggleGroup, {
										type: "single",
										value: acceptsSitterChildren,
										onValueChange: (v) => {
											if (v === "yes" || v === "no" || v === "discuss") setAcceptsSitterChildren(v);
										},
										className: "justify-start flex-wrap gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToggleGroupItem, {
												value: "yes",
												className: "rounded-full border data-[state=on]:bg-primary data-[state=on]:text-primary-foreground px-3 h-9",
												children: "Oui, autorisés"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToggleGroupItem, {
												value: "no",
												className: "rounded-full border data-[state=on]:bg-primary data-[state=on]:text-primary-foreground px-3 h-9",
												children: "Non"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToggleGroupItem, {
												value: "discuss",
												className: "rounded-full border data-[state=on]:bg-primary data-[state=on]:text-primary-foreground px-3 h-9",
												children: "À discuter selon les cas"
											})
										]
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MaxApplicationsField, {
							value: maxApplications,
							onChange: setMaxApplications
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							id: "pets-field",
							className: "scroll-mt-24 rounded-lg border border-border bg-card p-5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 mb-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PawPrint, { className: "h-4 w-4 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-heading text-sm font-semibold",
										children: "Vos animaux, si vous en avez"
									})]
								}),
								pets.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground mb-3",
									children: "Vous pouvez publier une garde sans animaux, pour votre maison, votre jardin ou vos plantes."
								}),
								property ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PetsEditor, {
									propertyId: property.id,
									onChange: (list) => {
										setPets(list.map((a) => ({
											name: a.name,
											species: a.species,
											breed: a.breed,
											photo_url: a.photo_url,
											walk_duration: a.walk_duration ?? null,
											alone_duration: a.alone_duration ?? null,
											medication: a.medication ?? null,
											activity_level: a.activity_level ?? null
										})));
										hasUserEditedRef.current = true;
									}
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground mb-2",
									children: "Votre logement n'est pas encore décrit, c'est lui qui porte la fiche de vos animaux."
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									variant: "outline",
									onClick: () => {
										setSetupVoluntary(true);
										setSetupEntered(true);
										setSetupDismissed(false);
									},
									children: "Décrire mon logement ici"
								})] })
							]
						}),
						property && sitCity && pets.some((p) => p.species === "dog" && p.name) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DogWalkCard, {
							propertyId: property.id,
							dogName: pets.find((p) => p.species === "dog" && p.name).name,
							city: sitCity
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
							className: "group",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
								className: "cursor-pointer flex items-center justify-between p-3 rounded-xl border border-border bg-card mb-3 list-none select-none hover:bg-muted/30 transition-colors",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-heading text-sm font-semibold",
									children: ["Résumé depuis votre profil ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground font-normal text-xs",
										children: "(pré-rempli, modifiable depuis votre profil)"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted-foreground group-open:rotate-180 transition-transform",
									"aria-hidden": "true",
									children: "▾"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SummaryCard, {
										icon: House,
										title: "Le logement",
										editLink: "/profile",
										children: property ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm",
													children: [typeLabels[property.type] || property.type, property.environment ? envLabels[property.environment] || property.environment : null].filter(Boolean).join(" · ")
												}),
												property.rooms_count ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-sm text-muted-foreground",
													children: [
														property.rooms_count,
														" pièces · ",
														property.bedrooms_count,
														" chambres"
													]
												}) : null,
												property.equipments.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "flex flex-wrap gap-1.5 mt-1",
													children: property.equipments.slice(0, 6).map((eq) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "px-2 py-0.5 rounded-full bg-accent text-xs",
														children: eq
													}, eq))
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "mt-3",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-xs text-muted-foreground",
														children: "Photo de couverture, à choisir dans le bloc en haut de cette étape."
													})
												})
											]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-muted-foreground italic",
											children: "Aucun logement renseigné"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SummaryCard, {
										icon: ShieldCheck,
										title: "Règles de la maison",
										editLink: "/profile",
										children: ownerProfile ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-sm space-y-1",
											children: [
												ownerProfile.presence_expected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Présence : ", presenceExpectedLabel(ownerProfile.presence_expected)] }),
												ownerProfile.visits_allowed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Visites : ", ownerProfile.visits_allowed] }),
												ownerProfile.overnight_guest && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Invités : ", ownerProfile.overnight_guest] }),
												ownerProfile.rules_notes && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-muted-foreground",
													children: ownerProfile.rules_notes
												}),
												!ownerProfile.presence_expected && !ownerProfile.visits_allowed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-muted-foreground italic",
													children: "Aucune règle renseignée"
												})
											]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-muted-foreground italic",
											children: "Aucune règle renseignée"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SummaryCard, {
										icon: Users,
										title: "Profil gardien souhaité",
										editLink: "/profile",
										children: ownerProfile ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-sm space-y-1",
											children: [ownerProfile.preferred_sitter_types.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex flex-wrap gap-1.5",
												children: ownerProfile.preferred_sitter_types.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "px-2 py-0.5 rounded-full bg-accent text-xs",
													children: t
												}, t))
											}), ownerProfile.experience_required && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Expérience requise" })]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-muted-foreground italic",
											children: "Non renseigné"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SummaryCard, {
										icon: MessageSquare,
										title: "Communication",
										editLink: "/profile",
										children: ownerProfile ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-sm space-y-1",
											children: [
												ownerProfile.meeting_preference.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Rencontre : ", ownerProfile.meeting_preference.join(", ")] }),
												ownerProfile.handover_preference && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Passage de relais : ", ownerProfile.handover_preference] }),
												ownerProfile.news_frequency && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Fréquence des nouvelles : ", ownerProfile.news_frequency] }),
												ownerProfile.news_format.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Format : ", ownerProfile.news_format.join(", ")] })
											]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-muted-foreground italic",
											children: "Non renseigné"
										})
									})
								]
							})]
						})
					]
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "fixed inset-x-0 bg-card border-t border-border z-40 bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px))] md:bottom-[var(--cookie-banner-h,0px)] pb-[max(1rem,env(safe-area-inset-bottom))]",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-w-3xl mx-auto px-4 pt-3 space-y-2",
				children: [currentStep === 2 && blockingPublishBlockers.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs font-medium text-destructive mb-1",
						children: [
							"Il manque ",
							blockingPublishBlockers.length,
							" élément",
							blockingPublishBlockers.length > 1 ? "s" : "",
							" pour publier :"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-0.5",
						children: blockingPublishBlockers.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "text-xs text-destructive flex items-start gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-3 w-3 mt-0.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: b.label })]
						}, b.id))
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [
						currentStep === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							className: "h-12 px-4 shrink-0 text-base",
							onClick: handleSaveAndExit,
							disabled: savingDraft,
							children: savingDraft ? "Sauvegarde…" : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden sm:inline",
								children: "Enregistrer & quitter"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "sm:hidden",
								children: "Enregistrer"
							})] })
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "button",
							variant: "outline",
							className: "h-12 px-4 shrink-0 gap-1.5 text-base",
							onClick: () => setCurrentStep((s) => s - 1),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden sm:inline",
								children: "Précédent"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "ghost",
							className: "h-12 px-3 shrink-0 text-sm",
							onClick: handleSaveAndExit,
							disabled: savingDraft,
							children: savingDraft ? "Sauvegarde…" : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden sm:inline",
								children: "Enregistrer & quitter"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "sm:hidden",
								children: "Enregistrer"
							})] })
						})] }),
						currentStep === 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "button",
							variant: "outline",
							className: "h-12 px-4 shrink-0 gap-2 hidden sm:inline-flex text-base",
							onClick: () => setPreviewOpen(true),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-4 w-4" }), "Aperçu"]
						}),
						currentStep < 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "button",
							className: "flex-1 h-12 text-base font-semibold gap-1.5",
							onClick: handleNext,
							disabled: currentStep === 0 && sitLocation !== "home",
							children: ["Suivant", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-4 w-4" })]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: () => {
								if (canPublish && profileCompletion < NUDGE_PROFILE_THRESHOLD) {
									if (!incompleteNudgeSeenRef.current) {
										incompleteNudgeSeenRef.current = true;
										trackEvent("owner_publish_with_incomplete_profile_modal_seen", { metadata: { profile_completion: profileCompletion } });
									}
									setIncompleteNudgeOpen(true);
									return;
								}
								setPreviewOpen(true);
							},
							disabled: publishing,
							className: "flex-1 h-12 text-base font-semibold bg-primary text-primary-foreground hover:bg-primary/90",
							children: publishing ? "Publication en cours…" : canPublish ? "Aperçu & publier" : "Aperçu"
						})
					]
				})]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
			open: incompleteNudgeOpen,
			onOpenChange: setIncompleteNudgeOpen,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Vous pouvez publier maintenant, votre profil sera complété plus tard" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, { children: [
				"Votre profil est complété à ",
				profileCompletion,
				" %. Vous pouvez remplir les informations manquantes après avoir publié. Les gardiens verront votre annonce et pourront candidater."
			] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
				onClick: () => {
					setIncompleteNudgeOpen(false);
					markExit("profile");
					navigate("/profile");
				},
				children: "Compléter d'abord mon profil"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
				onClick: () => {
					trackEvent("owner_publish_with_incomplete_profile_confirmed", { metadata: { profile_completion: profileCompletion } });
					setIncompleteNudgeOpen(false);
					setPreviewOpen(true);
				},
				children: "Publier maintenant"
			})] })] })
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublishExitDialog, {
			open: exitChoiceOpen,
			onOpenChange: (open) => {
				setExitChoiceOpen(open);
				if (!open) pendingExitRef.current = null;
			},
			publishing,
			onPublishNow: handleExitPublishNow,
			onKeepDraft: handleExitKeepDraft
		}),
		completionDialog,
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
			open: almaPromptOpen,
			onOpenChange: setAlmaPromptOpen,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
				className: "sm:max-w-xl max-h-[85dvh] overflow-y-auto",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Décrire votre absence en une phrase" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Alma prépare le brouillon ici, vous le relisez dans ce formulaire avant de publier." })] }),
					almaPromptOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
						fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Chargement…"
						}),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitDraftFromPrompt, {})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						onClick: () => setAlmaPromptOpen(false),
						children: "Remplir moi-même le formulaire"
					})
				]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimalMentionDialog, {
			open: animalMentionOpen,
			onOpenChange: setAnimalMentionOpen,
			onAddPets: handleAnimalMentionAddPets,
			onPublishAnyway: handleAnimalMentionPublishAnyway
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublishPhotoPromptDialog, {
			open: photoPromptOpen,
			onOpenChange: setPhotoPromptOpen,
			photoCount: propertyPhotoCount,
			gap: photoPromptGap,
			onAddPhotos: handlePhotoPromptAddPhotos,
			onPublishAnyway: handlePhotoPromptPublishAnyway
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnnouncementPreviewDialog, {
			blockers: publishBlockers,
			onResolveBlocker: (b) => {
				setPreviewOpen(false);
				goToBlocker(b);
			},
			open: previewOpen,
			onOpenChange: setPreviewOpen,
			audienceCount,
			onConfirmPublish: async () => {
				await handlePublish();
			},
			publishing,
			canPublish: !!canPublish,
			title,
			startDate,
			endDate,
			flexibleDates,
			city: (sitCity || ownerCity || "").trim(),
			country: sitCountry,
			specificExpectations,
			ownerMessage,
			dailyRoutine,
			coverPhotoUrl,
			ownerPhotos,
			pets: pets.map((p) => ({
				name: p.name,
				species: p.species,
				photo_url: p.photo_url
			})),
			propertyType: property?.type ?? null,
			environments: sitEnvironments.map((e) => envLabels[e] || e),
			isUrgent
		})
	] });
};
var SummaryCard = ({ icon: Icon, title, editLink, children }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "bg-card rounded-lg border border-border p-5",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center justify-between mb-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-4 w-4 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-heading text-sm font-semibold",
				children: title
			})]
		}), editLink ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: editLink,
			className: "text-xs text-primary hover:underline",
			children: "Modifier dans mon profil"
		}) : null]
	}), children]
});
//#endregion
export { CREATE_SIT_DOC_TITLE, CreateSit as default, localDraftHasContent, parsePrefillDate };
