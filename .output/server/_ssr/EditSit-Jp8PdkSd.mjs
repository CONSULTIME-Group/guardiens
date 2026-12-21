import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, o as useNavigate$1, s as useParams$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as ArrowLeft } from "../_libs/lucide-react5.mjs";
import { t as ArrowRight } from "../_libs/lucide-react6.mjs";
import { t as CircleAlert } from "../_libs/lucide-react36.mjs";
import { t as Eye } from "../_libs/lucide-react63.mjs";
import { t as Lock } from "../_libs/lucide-react101.mjs";
import { t as RotateCcw } from "../_libs/lucide-react128.mjs";
import { t as Zap } from "../_libs/lucide-react168.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { t as buildSitPublishInput } from "./sit-publish-rules-BGtnv6RS.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { t as Checkbox } from "./checkbox-DLkrQXTn.mjs";
import { i as daysFromToday } from "./calendarDate-DnA-j8WG.mjs";
import { n as useToast } from "./use-toast-KrvZ-dr_.mjs";
import { t as ChipSelect } from "./ChipSelect-CxcT3Aqa.mjs";
import { t as getSitPublishBlockers } from "./sitPublishRules-CvOsWrdT.mjs";
import { t as MaxApplicationsField } from "./MaxApplicationsField-BgrOuNB0.mjs";
import { t as SitPhotoManager } from "./SitPhotoManager-DST4PaGU.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/EditSit-Jp8PdkSd.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Carte de section pour grouper visuellement les champs d'édition. */
var SectionCard = ({ title, description, children }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
	className: "rounded-2xl border border-border bg-card p-5 md:p-6",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mb-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-heading font-semibold text-base",
			children: title
		}), description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground mt-0.5",
			children: description
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "space-y-5",
		children
	})]
});
var openToOptions = [
	"Familles",
	"Solo",
	"Couples",
	"Retraités",
	"Sans préférence"
];
var FLEXIBLE_MONTHS = [
	"Juin",
	"Juillet",
	"Août",
	"Septembre",
	"Octobre",
	"Novembre"
];
var FLEXIBLE_DURATIONS = [
	"Week-end",
	"1 semaine",
	"2 semaines",
	"1 mois+"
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
var MAX_DESC_LENGTH = 2e3;
/**
* Ancienne convention : la flexibilité était concaténée à la description après
* un `\n\n`, qui est exactement le séparateur des deux sous-champs de
* description. Cette expression ne sert plus qu'à nettoyer l'existant à la
* lecture ; la flexibilité est désormais stockée dans `flexibility_notes`.
*/
var FLEX_REGEX = /\n*(?:Flexibilité|Dates flexibles)\s*:\s*(.+?)(?=\n\n|$)/i;
/**
* Analyse une note de flexibilité. Le format structuré « Mois : … · Durée : … »
* est reconnu, tout le reste est conservé tel quel comme texte libre : une note
* saisie à la main par un propriétaire ne doit jamais être perdue.
*/
function parseFlexNote(payload) {
	const monthsMatch = payload.match(/Mois\s*:\s*([^·]+)/i);
	const durationMatch = payload.match(/Durée\s*:\s*([^·]+)/i);
	const free = payload.replace(/Mois\s*:\s*[^·]+/i, "").replace(/Durée\s*:\s*[^·]+/i, "").split("·").map((s) => s.trim()).filter(Boolean).join(" · ");
	return {
		months: monthsMatch ? monthsMatch[1].split(",").map((s) => s.trim()).filter(Boolean) : [],
		duration: durationMatch ? durationMatch[1].trim() : "",
		free
	};
}
/** Extrait la flexibilité héritée du corps de la description, et la retire. */
function parseFlexibility(text) {
	const match = text.match(FLEX_REGEX);
	if (!match) return {
		months: [],
		duration: "",
		free: "",
		clean: text
	};
	return {
		...parseFlexNote(match[1] || ""),
		clean: text.replace(FLEX_REGEX, "").trim()
	};
}
/** Sérialise la flexibilité pour la colonne dédiée. */
function buildFlexNote(months, duration, free) {
	return [
		months.length > 0 ? `Mois : ${months.join(", ")}` : "",
		duration ? `Durée : ${duration}` : "",
		free.trim()
	].filter(Boolean).join(" · ") || null;
}
var LOCKED_STATUSES = /* @__PURE__ */ new Set([
	"archived",
	"cancelled",
	"expired",
	"completed"
]);
var EditSit = () => {
	const { id } = useParams$1();
	const { user } = useAuth();
	const { toast } = useToast();
	const navigate = useNavigate$1();
	const [searchParams] = useSearchParams();
	const retourParam = searchParams.get("retour");
	const proposalReturn = retourParam && /^\/gardiens\/[0-9a-f-]{36}\?proposer=[0-9a-f-]{36}$/i.test(retourParam) ? retourParam : null;
	const [title, setTitle] = (0, import_react.useState)("");
	const [titleTouched, setTitleTouched] = (0, import_react.useState)(false);
	const [startDate, setStartDate] = (0, import_react.useState)("");
	const [endDate, setEndDate] = (0, import_react.useState)("");
	const [datesTouched, setDatesTouched] = (0, import_react.useState)(false);
	const [flexibleDates, setFlexibleDates] = (0, import_react.useState)(false);
	const [flexibleMonths, setFlexibleMonths] = (0, import_react.useState)([]);
	const [flexibleDuration, setFlexibleDuration] = (0, import_react.useState)("");
	const [flexibleFreeNote, setFlexibleFreeNote] = (0, import_react.useState)("");
	const [specificExpectations, setSpecificExpectations] = (0, import_react.useState)("");
	const [descTouched, setDescTouched] = (0, import_react.useState)(false);
	const [openTo, setOpenTo] = (0, import_react.useState)([]);
	const [isUrgent, setIsUrgent] = (0, import_react.useState)(false);
	const [minGardienSits, setMinGardienSits] = (0, import_react.useState)(0);
	/** Lot Y1 : nombre de candidatures souhaitées, réglable et relevable. */
	const [maxApplications, setMaxApplications] = (0, import_react.useState)(10);
	const [liveApplications, setLiveApplications] = (0, import_react.useState)(null);
	const [sitStatus, setSitStatus] = (0, import_react.useState)("");
	const [coverPhotoUrl, setCoverPhotoUrl] = (0, import_react.useState)(null);
	const [ownerGallery, setOwnerGallery] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [loadError, setLoadError] = (0, import_react.useState)(null);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [confirmDatesOpen, setConfirmDatesOpen] = (0, import_react.useState)(false);
	const initialSnapshot = (0, import_react.useRef)("");
	const initialStartDateRef = (0, import_react.useRef)("");
	/** Textes tels que chargés en base, pour ne pas bloquer sur du vocabulaire préexistant. */
	const initialTitleRef = (0, import_react.useRef)("");
	const initialDescRef = (0, import_react.useRef)("");
	(0, import_react.useEffect)(() => {
		if (!id || !user) return;
		let cancelled = false;
		(async () => {
			setLoading(true);
			setLoadError(null);
			const { data, error } = await supabase.from("sits").select("*").eq("id", id).eq("user_id", user.id).maybeSingle();
			if (cancelled) return;
			if (error) {
				setLoadError("Impossible de charger l'annonce. Vérifiez votre connexion et réessayez.");
				setLoading(false);
				return;
			}
			if (!data) {
				navigate("/sits");
				return;
			}
			const legacy = parseFlexibility(data.specific_expectations || "");
			const storedNote = data.flexibility_notes || "";
			const stored = storedNote ? parseFlexNote(storedNote) : null;
			const months = stored ? stored.months : legacy.months;
			const duration = stored ? stored.duration : legacy.duration;
			const freeNote = stored && stored.free ? stored.free : legacy.free;
			const clean = legacy.clean;
			setTitle(data.title || "");
			initialTitleRef.current = data.title || "";
			setStartDate(data.start_date || "");
			initialStartDateRef.current = data.start_date || "";
			setEndDate(data.end_date || "");
			setFlexibleDates(data.flexible_dates || !!(months.length || duration || freeNote));
			setFlexibleMonths(months);
			setFlexibleDuration(duration);
			setFlexibleFreeNote(freeNote);
			setSpecificExpectations(clean);
			initialDescRef.current = clean;
			setOpenTo(data.open_to || []);
			setIsUrgent(data.is_urgent || false);
			setMinGardienSits(data.min_gardien_sits || 0);
			const loadedMax = data.max_applications ?? null;
			setMaxApplications(loadedMax);
			supabase.rpc("get_sit_application_counts", { p_sit_id: data.id }).then(({ data: countRows }) => {
				if (cancelled) return;
				setLiveApplications(countRows?.[0]?.app_count ?? null);
			});
			setSitStatus(data.status || "");
			setCoverPhotoUrl(data.cover_photo_url ?? null);
			supabase.from("owner_gallery").select("id, photo_url, category").eq("user_id", user.id).order("created_at", { ascending: true }).then(({ data: gallery }) => {
				if (cancelled) return;
				setOwnerGallery(gallery || []);
			});
			initialSnapshot.current = JSON.stringify({
				title: data.title || "",
				startDate: data.start_date || "",
				endDate: data.end_date || "",
				flexibleDates: data.flexible_dates || !!(months.length || duration || freeNote),
				flexibleMonths: months,
				flexibleDuration: duration,
				flexibleFreeNote: freeNote,
				specificExpectations: clean,
				openTo: data.open_to || [],
				isUrgent: data.is_urgent || false,
				minGardienSits: data.min_gardien_sits || 0,
				maxApplications: loadedMax
			});
			setLoading(false);
		})();
		return () => {
			cancelled = true;
		};
	}, [
		id,
		user,
		navigate
	]);
	const dateError = startDate && endDate && startDate >= endDate ? "La date de fin doit être après la date de début." : null;
	const trimmedTitle = title.trim();
	const trimmedDesc = specificExpectations.trim();
	/**
	* Texte réellement écrit en base : le bloc de flexibilité est retiré à
	* l'enregistrement, la validation et le compteur doivent donc porter sur ce
	* texte, sinon la contrainte de longueur côté base rejette silencieusement.
	*/
	const inlineFlexibility = (0, import_react.useMemo)(() => parseFlexibility(trimmedDesc), [trimmedDesc]);
	const persistedDesc = inlineFlexibility.clean.trim();
	/**
	* Les règles de contenu viennent de la source unique `sitPublishRules`.
	* Cette page ne porte plus ses propres seuils : on ne retient que les
	* bloquants dont elle détient les champs (titre, dates, description).
	*/
	const formBlockers = (0, import_react.useMemo)(() => {
		const owned = /* @__PURE__ */ new Set([
			"title",
			"dates",
			"date-past",
			"date-error",
			"desc-reason",
			"desc-expectations"
		]);
		return getSitPublishBlockers(buildSitPublishInput({
			sit: {
				title: trimmedTitle,
				start_date: startDate,
				end_date: endDate,
				flexible_dates: flexibleDates
			},
			dateError,
			overrides: {
				specificExpectations: persistedDesc,
				hasProperty: true,
				galleryPhotoCount: 1,
				petCount: 1
			}
		})).filter((b) => {
			if (!owned.has(b.id)) return false;
			if (b.id === "date-past" && startDate === initialStartDateRef.current) return false;
			return true;
		});
	}, [
		trimmedTitle,
		startDate,
		endDate,
		flexibleDates,
		dateError,
		persistedDesc
	]);
	const descBlocker = formBlockers.find((b) => b.id.startsWith("desc-")) || null;
	const titleValid = trimmedTitle.length >= 3 && trimmedTitle.length <= 120;
	const isLocked = LOCKED_STATUSES.has(sitStatus);
	const savingBlockers = sitStatus === "draft" ? [] : formBlockers;
	const FORBIDDEN_REGEX = /\b(voisin(?:e|s|es)?|voisinage|AURA|Auvergne[\s-]Rh[oô]ne[\s-]Alpes)\b/i;
	const forbiddenInTitle = FORBIDDEN_REGEX.test(title);
	const forbiddenInDesc = FORBIDDEN_REGEX.test(specificExpectations);
	/**
	* Vocabulaire préexistant : ce texte a pu être injecté par le produit lui
	* même (règles de maison recopiées) et le formulaire de création n'applique
	* pas ce filtre. Le signaler oui, interdire tout enregistrement non.
	* Le filtre reste bloquant sur un mot que le propriétaire vient de saisir.
	*/
	const titleForbiddenPreexisting = FORBIDDEN_REGEX.test(initialTitleRef.current);
	const descForbiddenPreexisting = FORBIDDEN_REGEX.test(initialDescRef.current);
	const forbiddenTitleBlocking = forbiddenInTitle && !titleForbiddenPreexisting;
	const forbiddenDescBlocking = forbiddenInDesc && !descForbiddenPreexisting;
	const hasForbidden = forbiddenTitleBlocking || forbiddenDescBlocking;
	const canSave = !isLocked && titleValid && savingBlockers.length === 0 && !hasForbidden;
	const isConfirmed = sitStatus === "confirmed" || sitStatus === "in_progress";
	const showUrgent = !isConfirmed && (flexibleDates || startDate && (daysFromToday(startDate) ?? 99) <= 2);
	(0, import_react.useEffect)(() => {
		if (!showUrgent && isUrgent) setIsUrgent(false);
	}, [showUrgent, isUrgent]);
	const currentSnapshot = (0, import_react.useMemo)(() => JSON.stringify({
		title,
		startDate,
		endDate,
		flexibleDates,
		flexibleMonths,
		flexibleDuration,
		flexibleFreeNote,
		specificExpectations,
		openTo,
		isUrgent,
		minGardienSits,
		maxApplications
	}), [
		title,
		startDate,
		endDate,
		flexibleDates,
		flexibleMonths,
		flexibleDuration,
		flexibleFreeNote,
		specificExpectations,
		openTo,
		isUrgent,
		minGardienSits,
		maxApplications
	]);
	const isDirty = !loading && currentSnapshot !== initialSnapshot.current;
	(0, import_react.useEffect)(() => {
		if (!isDirty) return;
		const handler = (e) => {
			e.preventDefault();
			e.returnValue = "";
		};
		window.addEventListener("beforeunload", handler);
		return () => window.removeEventListener("beforeunload", handler);
	}, [isDirty]);
	const persist = (0, import_react.useCallback)(async () => {
		if (!user || !id || !canSave) return;
		setSaving(true);
		const expectations = persistedDesc;
		const hasInlineFlexibility = Boolean(inlineFlexibility.months.length || inlineFlexibility.duration || inlineFlexibility.free);
		const savedFlexibleDates = flexibleDates || hasInlineFlexibility;
		const flexNote = savedFlexibleDates ? buildFlexNote(inlineFlexibility.months.length ? inlineFlexibility.months : flexibleMonths, inlineFlexibility.duration || flexibleDuration, inlineFlexibility.free || flexibleFreeNote) : null;
		const { error } = await supabase.from("sits").update({
			title: trimmedTitle,
			start_date: startDate || null,
			end_date: endDate || null,
			flexible_dates: savedFlexibleDates,
			flexibility_notes: flexNote,
			specific_expectations: expectations,
			open_to: openTo,
			is_urgent: isUrgent,
			min_gardien_sits: minGardienSits,
			max_applications: maxApplications
		}).eq("id", id).eq("user_id", user.id);
		setSaving(false);
		if (error) {
			toast({
				variant: "destructive",
				title: "Erreur",
				description: "Impossible de sauvegarder."
			});
			return;
		}
		initialSnapshot.current = currentSnapshot;
		toast({ title: "Annonce mise à jour" });
		navigate(proposalReturn ?? `/sits/${id}`);
	}, [
		user,
		id,
		canSave,
		persistedDesc,
		trimmedTitle,
		startDate,
		endDate,
		flexibleDates,
		flexibleMonths,
		flexibleDuration,
		flexibleFreeNote,
		inlineFlexibility,
		openTo,
		isUrgent,
		minGardienSits,
		maxApplications,
		currentSnapshot,
		navigate,
		toast,
		proposalReturn
	]);
	const handleSave = () => {
		if (!canSave) return;
		if (isConfirmed && !flexibleDates && (startDate || endDate)) {
			setConfirmDatesOpen(true);
			return;
		}
		persist();
	};
	(0, import_react.useEffect)(() => {
		const onKey = (e) => {
			if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
				e.preventDefault();
				if (canSave && !saving) handleSave();
			}
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [
		canSave,
		saving,
		isConfirmed,
		flexibleDates,
		startDate,
		endDate
	]);
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "p-6 md:p-10 text-muted-foreground",
		children: "Chargement…"
	});
	if (loadError) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "p-6 md:p-10 max-w-3xl mx-auto",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-6 w-6 text-destructive mx-auto mb-2" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-destructive font-medium mb-3",
					children: loadError
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: () => window.location.reload(),
					children: "Réessayer"
				})
			]
		})
	});
	const saveBlockerMsg = isLocked ? "Annonce verrouillée" : !isDirty ? "Aucune modification à enregistrer" : !titleValid ? trimmedTitle.length > 120 ? `Titre trop long de ${trimmedTitle.length - 120} caractères (120 maximum)` : "Titre trop court (3 caractères minimum)" : savingBlockers.length > 0 ? savingBlockers[0].label : hasForbidden ? "Vocabulaire non autorisé dans le titre ou la description" : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "px-4 md:px-10 py-6 max-w-3xl mx-auto pb-36",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Head, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex, nofollow"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("title", { children: "Modifier mon annonce" })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-3 mb-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => {
						if (isDirty && !confirm("Vous avez des modifications non sauvegardées. Quitter sans enregistrer ?")) return;
						navigate(`/sits/${id}`);
					},
					className: "hidden md:inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), " Retour à l'annonce"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "ghost",
					size: "sm",
					className: "gap-1.5 text-xs",
					onClick: () => {
						if (isDirty && !confirm("Vous avez des modifications non sauvegardées. Quitter sans enregistrer ?")) return;
						navigate(`/sits/${id}`);
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-3.5 w-3.5" }), " Aperçu public"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-heading text-2xl md:text-3xl font-bold mb-2",
				children: "Modifier l'annonce"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-muted-foreground mb-6 text-sm",
				children: "Modifiez les informations spécifiques à cette garde. Le logement et les animaux se gèrent depuis votre profil."
			}),
			isLocked && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-6 rounded-xl border border-border bg-muted/40 p-4 flex items-start gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "h-4 w-4 text-muted-foreground mt-0.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium",
							children: "Annonce verrouillée"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-muted-foreground text-xs mt-0.5",
							children: [
								"Cette annonce est ",
								sitStatus === "archived" ? "archivée" : sitStatus === "cancelled" ? "annulée" : sitStatus === "expired" ? "expirée" : "terminée",
								" et ne peut plus être modifiée."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 flex flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "default",
								size: "sm",
								asChild: true,
								className: "h-11 gap-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: `/sits/create?from=${id}&mode=copy`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "h-3.5 w-3.5" }), "Republier cette annonce"]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								size: "sm",
								asChild: true,
								className: "h-11",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: `/sits/${id}`,
									children: "Voir la fiche"
								})
							})]
						})
					]
				})]
			}),
			isConfirmed && !isLocked && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-6 rounded-xl border border-warning-border bg-warning-soft p-4 flex items-start gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-4 w-4 text-warning mt-0.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-medium text-warning-foreground",
						children: ["Garde ", sitStatus === "in_progress" ? "en cours" : "confirmée"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-warning-foreground/80 text-xs mt-0.5",
						children: "Si vous changez les dates, le gardien reçoit une notification avec les nouvelles dates, rappelées aussi dans votre conversation. Pour les autres changements, un mot dans la messagerie l'aide à suivre."
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("fieldset", {
				disabled: isLocked,
				className: "contents",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SectionCard, {
							title: "L'essentiel",
							description: "Le titre et les dates de votre garde.",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "sit-title",
									className: "text-sm font-medium",
									children: "Titre de l'annonce"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "sit-title",
									value: title,
									onChange: (e) => setTitle(e.target.value),
									onBlur: () => setTitleTouched(true),
									disabled: isLocked,
									className: "mt-1.5 h-12 text-base"
								}),
								(titleTouched || trimmedTitle.length > 120) && !titleValid && trimmedTitle.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-destructive mt-1.5 flex items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-3 w-3 shrink-0" }), trimmedTitle.length > 120 ? `Le titre dépasse de ${trimmedTitle.length - 120} caractères la limite de 120.` : "Le titre doit contenir au moins 3 caractères."]
								}),
								forbiddenInTitle && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: cn("text-xs mt-1.5 flex items-center gap-1", forbiddenTitleBlocking ? "text-destructive" : "text-muted-foreground"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-3 w-3 shrink-0" }), forbiddenTitleBlocking ? "Mot non autorisé. Préférez « gardien » ou « personne de confiance »." : "Ce texte contient un mot que nous préférons éviter. Remplacez-le par « gardien » ou « personne de confiance » quand vous le pourrez, l'enregistrement reste possible."]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground mt-1 text-right",
									children: [
										trimmedTitle.length,
										"/",
										120
									]
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									className: "text-sm font-medium mb-2 block",
									children: "Dates de la garde"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "sit-start",
										className: "text-xs text-muted-foreground",
										children: "Date de début"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "sit-start",
										type: "date",
										value: startDate,
										onChange: (e) => setStartDate(e.target.value),
										onBlur: () => setDatesTouched(true),
										min: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
										disabled: isLocked,
										className: "mt-1.5 h-12 text-base"
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "sit-end",
										className: "text-xs text-muted-foreground",
										children: "Date de fin"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "sit-end",
										type: "date",
										value: endDate,
										onChange: (e) => setEndDate(e.target.value),
										onBlur: () => setDatesTouched(true),
										min: startDate || void 0,
										disabled: isLocked,
										className: "mt-1.5 h-12 text-base"
									})] })]
								}),
								datesTouched && dateError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-destructive flex items-center gap-1.5 mt-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-3.5 w-3.5 shrink-0" }),
										" ",
										dateError
									]
								}),
								datesTouched && !dateError && !(startDate && endDate) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-destructive flex items-center gap-1.5 mt-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-3.5 w-3.5 shrink-0" }), " Une date de début et une date de fin sont nécessaires."]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4 flex items-start gap-3 rounded-xl border border-border p-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
										id: "sit-flexible",
										disabled: isLocked,
										checked: flexibleDates,
										onCheckedChange: (v) => {
											const next = v === true;
											const hasNotes = flexibleMonths.length > 0 || !!flexibleDuration || !!flexibleFreeNote.trim();
											if (!next && hasNotes && !window.confirm("Désactiver les dates flexibles supprimera vos précisions. Continuer ?")) return;
											setFlexibleDates(next);
										},
										className: "mt-0.5"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "sit-flexible",
											className: "text-sm font-medium cursor-pointer",
											children: "Mes dates sont flexibles"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground mt-0.5",
											children: "Précisez les mois et la durée qui vous conviennent. Les dates ci-dessus restent nécessaires, elles servent de repère aux gardiens."
										})]
									})]
								}),
								flexibleDates && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-4 mt-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground mb-2",
											children: "Quel mois ?"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "grid grid-cols-3 gap-2",
											children: FLEXIBLE_MONTHS.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: isLocked,
												onClick: () => setFlexibleMonths((prev) => prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]),
												className: flexibleMonths.includes(m) ? "bg-primary text-primary-foreground rounded-full px-3 py-2 text-sm font-medium" : "border border-border rounded-full px-3 py-2 text-sm text-muted-foreground hover:border-primary transition-colors",
												children: m
											}, m))
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground mb-2",
											children: "Combien de temps ?"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex flex-wrap gap-2",
											children: FLEXIBLE_DURATIONS.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: isLocked,
												onClick: () => setFlexibleDuration((prev) => prev === d ? "" : d),
												className: flexibleDuration === d ? "bg-primary text-primary-foreground rounded-full px-3 py-2 text-sm font-medium" : "border border-border rounded-full px-3 py-2 text-sm text-muted-foreground hover:border-primary transition-colors",
												children: d
											}, d))
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "sit-flexible-note",
												className: "text-xs text-muted-foreground",
												children: "Précisez vos dates approximatives"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
												id: "sit-flexible-note",
												placeholder: "Ex : arrivée entre le 3 et le 5, départ possible après le 16.",
												value: flexibleFreeNote,
												onChange: (e) => setFlexibleFreeNote(e.target.value.slice(0, 300)),
												disabled: isLocked,
												rows: 2,
												maxLength: 300,
												className: "mt-1.5 text-base resize-none"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-muted-foreground mt-1",
												children: "Ce texte s'affiche à côté des dates, dans l'annonce."
											})
										] })
									]
								})
							] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionCard, {
							title: "Description de la garde",
							description: "Ce qui rend cette garde unique.",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									placeholder: "Décrivez ce qui est particulier à cette garde…",
									value: specificExpectations,
									onChange: (e) => setSpecificExpectations(e.target.value.slice(0, MAX_DESC_LENGTH)),
									onBlur: () => setDescTouched(true),
									disabled: isLocked,
									rows: 5,
									maxLength: MAX_DESC_LENGTH,
									className: "text-base resize-none"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: cn("text-xs mt-1.5", descTouched && descBlocker ? "text-destructive" : "text-muted-foreground"),
									children: descBlocker ? descBlocker.label : `${persistedDesc.length} caractères, minimum atteint.`
								}),
								forbiddenInDesc && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: cn("text-xs mt-1 flex items-center gap-1", forbiddenDescBlocking ? "text-destructive" : "text-muted-foreground"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-3 w-3 shrink-0" }), forbiddenDescBlocking ? "Mot non autorisé. Préférez « gardien » ou « personne de confiance »." : "Ce texte contient un mot que nous préférons éviter. Remplacez-le par « gardien » ou « personne de confiance » quand vous le pourrez, l'enregistrement reste possible."]
								})
							] })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SectionCard, {
							title: "Gardien recherché",
							description: "Préférences indicatives, tous les profils peuvent postuler.",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									className: "text-sm font-medium mb-2 block",
									children: "Idéale pour"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipSelect, {
									options: openToOptions,
									selected: openTo,
									disabled: isLocked,
									onChange: (next) => {
										const SP = "Sans préférence";
										if (next.includes(SP) && !openTo.includes(SP)) return setOpenTo([SP]);
										if (next.length > 1 && next.includes(SP)) return setOpenTo(next.filter((o) => o !== SP));
										setOpenTo(next);
									}
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									className: "text-sm font-medium mb-2 block",
									children: "Expérience souhaitée"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex flex-wrap gap-2",
									children: MIN_SITS_OPTIONS.map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: isLocked,
										onClick: () => setMinGardienSits(opt.value),
										className: minGardienSits === opt.value ? "bg-primary text-primary-foreground rounded-full px-4 py-2 text-sm font-medium" : "border border-border rounded-full px-4 py-2 text-sm text-muted-foreground hover:border-primary transition-colors",
										children: opt.label
									}, opt.value))
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MaxApplicationsField, {
									value: maxApplications,
									onChange: setMaxApplications,
									disabled: isLocked,
									liveApplications
								}),
								showUrgent && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start gap-3 rounded-xl border border-warning-border bg-warning-soft p-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
										id: "sit-urgent",
										disabled: isLocked,
										checked: isUrgent,
										onCheckedChange: (v) => setIsUrgent(v === true),
										className: "mt-0.5"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
										htmlFor: "sit-urgent",
										className: "text-sm font-medium flex items-center gap-1.5 cursor-pointer text-warning-foreground",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "h-4 w-4" }), " Urgent"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-warning-foreground/80 mt-0.5",
										children: "Les gardiens disponibles rapidement seront alertés en priorité."
									})] })]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SectionCard, {
							title: "Photos et couverture",
							description: "Choisissez la photo de couverture qui apparaîtra sur la carte publique de cette annonce.",
							children: [id && user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitPhotoManager, {
								sitId: id,
								ownerId: user.id,
								initialCoverPhotoUrl: coverPhotoUrl,
								initialGallery: ownerGallery,
								disabled: isLocked,
								onCoverChange: (url) => setCoverPhotoUrl(url)
							}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/owner-profile",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									variant: "outline",
									size: "sm",
									className: "gap-1.5",
									children: ["Gérer ma galerie sur le profil ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-3.5 w-3.5" })]
								})
							})]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 rounded-xl border border-border bg-muted/30 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3",
				"data-testid": "edit-sit-remove-link",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Retirer cette annonce : dépublier ou supprimer se fait depuis sa fiche."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: `/sits/${id}#gerer-cette-garde`,
					className: "inline-flex min-h-11 items-center justify-center rounded-full border border-border bg-background px-4 text-sm font-medium hover:border-primary",
					children: "Dépublier ou supprimer l'annonce"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: confirmDatesOpen,
				onOpenChange: setConfirmDatesOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Modifier les dates d'une garde confirmée ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, { children: "Cette garde est confirmée. À l'enregistrement, le gardien reçoit une notification avec les nouvelles dates, rappelées aussi dans votre conversation." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Annuler" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					onClick: () => {
						setConfirmDatesOpen(false);
						persist();
					},
					children: "Continuer et enregistrer"
				})] })] })
			})
		]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px))] inset-x-0 bg-card/95 backdrop-blur border-t border-border p-3 z-40 pb-[max(0.75rem,env(safe-area-inset-bottom))]",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-3xl mx-auto space-y-2",
			children: [saveBlockerMsg && isDirty && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-destructive text-center",
				children: saveBlockerMsg
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					className: "h-12 flex-1 text-sm",
					onClick: () => {
						if (isDirty && !confirm("Vous avez des modifications non sauvegardées. Quitter sans enregistrer ?")) return;
						navigate(`/sits/${id}`);
					},
					children: "Annuler"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: handleSave,
					disabled: saving || !canSave || !isDirty,
					className: "h-12 flex-1 text-sm font-semibold",
					children: saving ? "Enregistrement…" : "Enregistrer"
				})]
			})]
		})
	})] });
};
//#endregion
export { EditSit as default };
