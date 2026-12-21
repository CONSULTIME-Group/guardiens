import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { r as isLookOn } from "./lookPreview-BVTqDLEb.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as Archive } from "../_libs/lucide-react4.mjs";
import { t as BookOpen } from "../_libs/lucide-react17.mjs";
import { t as Calendar } from "../_libs/lucide-react25.mjs";
import { t as Check } from "../_libs/lucide-react31.mjs";
import { t as ChevronRight } from "../_libs/lucide-react34.mjs";
import { t as CircleCheckBig } from "../_libs/lucide-react37.mjs";
import { t as CircleX } from "../_libs/lucide-react43.mjs";
import { t as ClipboardList } from "../_libs/lucide-react45.mjs";
import { t as Clock } from "../_libs/lucide-react46.mjs";
import { t as Copy } from "../_libs/lucide-react50.mjs";
import { t as Ellipsis } from "../_libs/lucide-react60.mjs";
import { t as EyeOff } from "../_libs/lucide-react62.mjs";
import { t as Eye } from "../_libs/lucide-react63.mjs";
import { t as HandHeart } from "../_libs/lucide-react77.mjs";
import { t as House } from "../_libs/lucide-react84.mjs";
import { t as Image } from "../_libs/lucide-react89.mjs";
import { t as KeyRound } from "../_libs/lucide-react93.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as Lock } from "../_libs/lucide-react101.mjs";
import { t as MapPin } from "../_libs/lucide-react106.mjs";
import { t as MessageCircle } from "../_libs/lucide-react112.mjs";
import { t as MessageSquare } from "../_libs/lucide-react113.mjs";
import { t as Pencil } from "../_libs/lucide-react122.mjs";
import { t as Plus } from "../_libs/lucide-react124.mjs";
import { t as RefreshCw } from "../_libs/lucide-react126.mjs";
import { t as Search } from "../_libs/lucide-react133.mjs";
import { t as Star } from "../_libs/lucide-react146.mjs";
import { t as Trash2 } from "../_libs/lucide-react153.mjs";
import { t as TriangleAlert } from "../_libs/lucide-react156.mjs";
import { t as Users } from "../_libs/lucide-react161.mjs";
import { t as X } from "../_libs/lucide-react167.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { t as startOfDay } from "../_libs/date-fns8.mjs";
import { t as differenceInDays } from "../_libs/date-fns16.mjs";
import { t as endOfDay } from "../_libs/date-fns20.mjs";
import { n as isAfter, t as isBefore } from "../_libs/date-fns25.mjs";
import { t as isToday } from "../_libs/date-fns27.mjs";
import { t as isWithinInterval } from "../_libs/date-fns28.mjs";
import { t as parseISO } from "../_libs/date-fns31.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { n as getBlockingBlockers, o as needsCreateFormToPublish, t as buildSitPublishInput } from "./sit-publish-rules-BGtnv6RS.mjs";
import { c as DropdownMenuSeparator, f as DropdownMenuTrigger, i as DropdownMenuItem, n as DropdownMenuContent, t as DropdownMenu } from "./dropdown-menu-3_ZBhBD4.mjs";
import { t as calendarDate } from "./calendarDate-DnA-j8WG.mjs";
import { n as AvatarFallback, r as AvatarImage, t as Avatar } from "./avatar-CNkpB1gL.mjs";
import { t as useIsMobile } from "./use-mobile-BHjt32rF.mjs";
import { r as unpublishReasonSentence } from "./unpublishReason-fnedHQUi.mjs";
import { n as useToast } from "./use-toast-KrvZ-dr_.mjs";
import { t as useAlmaCulturalFact } from "./useAlmaCulturalFact-BC0ygLhc.mjs";
import { t as getSitPublishBlockers } from "./sitPublishRules-CvOsWrdT.mjs";
import { i as loadHomePhotoGap } from "./homePhotos-DmFW2MX8.mjs";
import { c as propertyPhotoUrls, i as PUBLISH_PHOTO_PROMPT_HREF, o as countPropertyPhotos, u as shouldPromptPublishPhotos } from "./publishPhotoPrompt-BqQvJ__h.mjs";
import { t as PublishPhotoPromptDialog } from "./PublishPhotoPromptDialog-DzSnB3o2.mjs";
import { n as sitWriteErrorNeedsSignal, t as describeSitWriteError } from "./sitDbErrors-CdOG73c1.mjs";
import { n as canShowRemoveSit, r as isDeletedByOwner, t as RepublishAlmaDialog } from "./RepublishAlmaDialog-C4O-nE9v.mjs";
import { n as isSitReviewable } from "./reviewEligibility-BSSEjFZb.mjs";
import { t as useAlmaUsageNudge } from "./useAlmaUsageNudge-DPXtEGBK.mjs";
import { t as EmptyState } from "./EmptyState-DUzx50N3.mjs";
import { t as useViewerSitterForAffinity } from "./useViewerSitterForAffinity-Bd7T3a9K.mjs";
import { t as readVisiblePets } from "./visiblePets-ChVBbUWq.mjs";
import { t as RemoveSitDialog } from "./RemoveSitDialog-BY-syXi6.mjs";
import { t as AffinitySection } from "./AffinitySection-DqvXm-gC.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Sits-DIXBUxAT.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var isNeverPublishedDraft = (s) => s.status === "draft" && !s.published_at;
function ownerActiveEmptyState(sits) {
	const history = sits.filter((s) => !isNeverPublishedDraft(s)).length;
	const drafts = sits.length - history;
	if (history > 0) return {
		description: `Vous avez ${history} annonce${history > 1 ? "s" : ""} dans votre historique. Republiez une garde pour retrouver un gardien de confiance près de chez vous.`,
		actionLabel: "Publier une nouvelle annonce"
	};
	if (drafts > 0) return {
		description: `Votre brouillon est enregistré. Reprenez-le pour le publier : les gardiens près de chez vous le verront aussitôt.`,
		actionLabel: "Publier une nouvelle annonce"
	};
	return {
		description: "Publiez votre première annonce pour trouver un gardien de confiance près de chez vous.",
		actionLabel: "Publier une annonce"
	};
}
function ownerCreateCta(sits) {
	const d = sits.filter((s) => s.status === "draft" && !s.published_at && !s.unpublished_at).sort((a, b) => (b.updated_at ?? b.created_at ?? "").localeCompare(a.updated_at ?? a.created_at ?? ""))[0];
	if (d) return {
		label: "Reprendre mon brouillon",
		to: `/sits/create?resume=${d.id}`,
		resumeId: d.id
	};
	return {
		label: "Publier une annonce",
		to: "/sits/create",
		resumeId: null
	};
}
/** Adresse de la fiche d'une demande d'entraide (slug quand il existe, sinon identifiant). */
var missionHref = (m) => `/petites-missions/${m.slug || m.id}`;
var STATUS_LABEL = {
	open: "En ligne",
	in_progress: "En cours"
};
/**
* Lot UX-V1 : les demandes d'entraide de l'utilisateur, retrouvables depuis
* « Mes annonces ». Le bloc reste invisible tant qu'aucune demande n'est en ligne.
*/
var OwnerMissionsBlock = ({ userId }) => {
	const { data } = useQuery({
		queryKey: ["owner_open_missions", userId],
		enabled: Boolean(userId),
		staleTime: 6e4,
		queryFn: async () => {
			const { data: rows, error } = await supabase.from("small_missions").select("id, slug, title, status").eq("user_id", userId).in("status", ["open", "in_progress"]).order("created_at", { ascending: false }).limit(5);
			if (error) throw error;
			return rows ?? [];
		}
	});
	if (!data || data.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-labelledby": "owner-missions-title",
		className: "mb-6 rounded-card border border-border bg-card p-4",
		"data-testid": "owner-missions-block",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
			id: "owner-missions-title",
			className: "flex items-center gap-2 font-heading text-base font-semibold text-foreground",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HandHeart, {
				className: "h-4 w-4 text-primary",
				"aria-hidden": "true"
			}), "Mes demandes d'entraide"]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-3 divide-y divide-border",
			children: data.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: missionHref(m),
				className: "flex items-center justify-between gap-3 py-2 text-sm hover:text-primary transition-colors",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "min-w-0 truncate font-medium",
					children: m.title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "shrink-0 text-xs text-muted-foreground",
					children: STATUS_LABEL[m.status] ?? m.status
				})]
			}) }, m.id))
		})]
	});
};
/** Lot LIS7 (14/12/2026, maquette « Mes annonces vide · après ») : textes de l'écran vide au téléphone. */
var LOOK_OWNER_EMPTY_TITLE = "Vous partez bientôt ?";
var LOOK_OWNER_EMPTY_TEXT = "Publiez vos dates : les gardiens à proximité vous écrivent.";
var statusConfig = {
	draft: {
		label: "Brouillon",
		className: "bg-muted text-muted-foreground"
	},
	published: {
		label: "En ligne",
		className: "bg-primary/10 text-primary"
	},
	published_with_apps: {
		label: "Candidature(s) reçue(s)",
		className: "bg-info-soft text-info border border-info-border"
	},
	confirmed: {
		label: "Garde confirmée",
		className: "bg-success-soft text-success border border-success-border"
	},
	in_progress: {
		label: "En cours",
		className: "bg-success-soft text-success border border-success-border"
	},
	completed: {
		label: "Terminée",
		className: "bg-muted text-foreground border border-border"
	},
	cancelled: {
		label: "Annulée",
		className: "bg-destructive/10 text-destructive-text"
	},
	expired: {
		label: "Expirée",
		className: "bg-warning-soft text-warning-foreground border border-warning-border"
	},
	unpublished: {
		label: "Dépubliée",
		className: "bg-muted text-muted-foreground border border-border"
	},
	archived: {
		label: "Archivée",
		className: "bg-muted text-muted-foreground border border-dashed border-border"
	}
};
var appStatusConfig = {
	pending: {
		label: "En attente",
		className: "bg-primary/10 text-primary",
		pulse: true
	},
	viewed: {
		label: "Vue par le propriétaire",
		className: "bg-secondary/10 text-secondary"
	},
	discussing: {
		label: "En discussion",
		className: "bg-accent text-foreground"
	},
	accepted: {
		label: "Acceptée",
		className: "bg-success-soft text-success border border-success-border"
	},
	rejected: {
		label: "Déclinée",
		className: "bg-destructive/10 text-destructive-text"
	},
	cancelled: {
		label: "Annulée",
		className: "bg-destructive/10 text-destructive-text"
	},
	owner_found: {
		label: "Propriétaire a trouvé",
		className: "bg-muted text-muted-foreground border border-border"
	},
	owner_withdrew: {
		label: "Annonce retirée",
		className: "bg-muted text-muted-foreground border border-border"
	}
};
var tabs = [
	{
		value: "upcoming",
		label: "Actives",
		icon: Calendar
	},
	{
		value: "in_progress",
		label: "En garde",
		icon: Clock
	},
	{
		value: "completed",
		label: "Terminées",
		icon: CircleCheckBig
	},
	{
		value: "cancelled",
		label: "Refusées",
		icon: CircleX
	}
];
var ownerTabs = [
	{
		value: "active",
		label: "En ligne",
		icon: Calendar
	},
	{
		value: "drafts",
		label: "Brouillons",
		icon: Pencil
	},
	{
		value: "past",
		label: "Passées",
		icon: Archive
	}
];
var formatShortDate = (d) => d ? format(parseISO(d), "d MMM", { locale: fr }) : "";
var getDuration = (start, end) => {
	if (!start || !end) return null;
	const days = differenceInDays(parseISO(end), parseISO(start));
	return days <= 0 ? "1 jour" : `${days} jour${days > 1 ? "s" : ""}`;
};
var capitalize = (s) => s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
var getEffectiveStatus = (sit) => {
	if (!sit) return "unavailable";
	if (sit.cancellation_reason === "expired") return "expired";
	if (sit.status === "cancelled") return "cancelled";
	if (sit.status === "completed") return "completed";
	if (sit.end_date && ["published", "draft"].includes(sit.status)) {
		const end = parseISO(sit.end_date);
		if (isBefore(end, /* @__PURE__ */ new Date())) return "expired";
	}
	if (sit.status === "confirmed" && sit.start_date && sit.end_date) {
		const today = /* @__PURE__ */ new Date();
		const start = parseISO(sit.start_date);
		const end = parseISO(sit.end_date);
		if ((isToday(start) || isAfter(today, start)) && (isToday(end) || isBefore(today, end))) return "in_progress";
	}
	return sit.status;
};
/** Brouillon dont les dates sont depassees : a redefinir, jamais annule. */
var hasOutdatedDraftDates = (sit) => sit.status === "draft" && !!sit.end_date && isBefore(parseISO(sit.end_date), /* @__PURE__ */ new Date());
var getOwnerEffectiveStatus = (sit) => {
	if (sit.cancellation_reason === "archived") return "archived";
	if (sit.status === "draft") return sit.unpublished_at ? "unpublished" : "draft";
	return getEffectiveStatus(sit);
};
var Sits = () => {
	const { user, activeRole } = useAuth();
	const { toast } = useToast();
	const navigate = useNavigate$1();
	const [searchParams, setSearchParams] = useSearchParams();
	const [sits, setSits] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [loadError, setLoadError] = (0, import_react.useState)(null);
	useAlmaCulturalFact({
		surface: "sits_list",
		context: { role: activeRole }
	});
	useAlmaUsageNudge({
		surface: "sits_list",
		role: activeRole === "owner" ? "owner" : "sitter",
		state: "any"
	});
	const validTabs = [
		"upcoming",
		"in_progress",
		"completed",
		"cancelled"
	];
	const validOwnerTabs = [
		"active",
		"drafts",
		"past"
	];
	const urlTab = searchParams.get("tab");
	const isOwnerView = activeRole === "owner";
	const activeTab = urlTab && validTabs.includes(urlTab) ? urlTab : "upcoming";
	const normalizedOwnerTab = urlTab === "archived" ? "past" : urlTab;
	const activeOwnerTab = normalizedOwnerTab && validOwnerTabs.includes(normalizedOwnerTab) ? normalizedOwnerTab : "active";
	const setActiveTab = (0, import_react.useCallback)((tab) => {
		setSearchParams((prev) => {
			const next = new URLSearchParams(prev);
			if (tab === "upcoming" || tab === "active") next.delete("tab");
			else next.set("tab", tab);
			return next;
		}, { replace: true });
	}, [setSearchParams]);
	const [deleteConfirm, setDeleteConfirm] = (0, import_react.useState)(null);
	const [archiveConfirm, setArchiveConfirm] = (0, import_react.useState)(null);
	const [republishDialog, setRepublishDialog] = (0, import_react.useState)(null);
	const [photoPrompt, setPhotoPrompt] = (0, import_react.useState)(null);
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const lookPhone = useIsMobile() && isLookOn();
	const [showSuggestions, setShowSuggestions] = (0, import_react.useState)(false);
	const [openGuideId, setOpenGuideId] = (0, import_react.useState)(null);
	const [openGuide, setOpenGuide] = (0, import_react.useState)(null);
	const [guideLoading, setGuideLoading] = (0, import_react.useState)(false);
	const [ownerSortMode, setOwnerSortMode] = (0, import_react.useState)("urgent");
	const [withdrawApp, setWithdrawApp] = (0, import_react.useState)(null);
	const [withdrawing, setWithdrawing] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!openGuideId) {
			setOpenGuide(null);
			return;
		}
		const sit = sits.find((s) => s.id === openGuideId);
		if (!sit) return;
		setGuideLoading(true);
		supabase.from("house_guides").select("*").eq("user_id", sit.user_id || sit.owner?.id).eq("published", true).maybeSingle().then(({ data }) => {
			setOpenGuide(data);
			setGuideLoading(false);
		});
	}, [openGuideId, sits]);
	const loadSits = (0, import_react.useCallback)(async () => {
		if (!user) return;
		setLoading(true);
		setLoadError(null);
		try {
			if (activeRole === "owner") {
				const [ownerProfileRes, galleryRes] = await Promise.all([supabase.from("profiles").select("city").eq("id", user.id).maybeSingle(), supabase.from("owner_gallery").select("photo_url, position").eq("user_id", user.id).order("position", { ascending: true })]);
				if (ownerProfileRes.error) throw ownerProfileRes.error;
				if (galleryRes.error) throw galleryRes.error;
				const ownerCity = ownerProfileRes.data?.city || null;
				const ownerGalleryPhotos = (galleryRes.data || []).map((g) => g.photo_url).filter(Boolean);
				const firstGalleryPhoto = ownerGalleryPhotos[0] || null;
				const { data, error } = await supabase.rpc("get_owner_sits_enriched", { p_owner: user.id });
				if (error) throw error;
				const enriched = (data || []).map((sit) => {
					return {
						...sit,
						effectiveStatus: getOwnerEffectiveStatus(sit),
						applicationCount: sit.application_count || 0,
						pendingApplicationCount: sit.pending_application_count || 0,
						acceptedSitter: sit.accepted_sitter || null,
						pets: sit.pets || [],
						hasReviewed: !!sit.has_reviewed,
						ownerCity,
						ownerGalleryFirstPhoto: firstGalleryPhoto,
						ownerGalleryCount: ownerGalleryPhotos.length
					};
				});
				setSits(enriched.filter((s) => !isDeletedByOwner(s)));
			} else {
				const { data, error } = await supabase.from("applications").select("*, sit:sits(*, properties(type, environment, photos))").eq("sitter_id", user.id).order("created_at", { ascending: false });
				if (error) throw error;
				const ownerIdsHydrate = Array.from(new Set((data ?? []).map((a) => a.sit?.user_id).filter(Boolean)));
				if (ownerIdsHydrate.length > 0) {
					const { data: ownerProfs } = await supabase.from("public_profiles").select("id, first_name, avatar_url, city").in("id", ownerIdsHydrate);
					const ownerHydrateMap = /* @__PURE__ */ new Map();
					(ownerProfs ?? []).forEach((p) => ownerHydrateMap.set(p.id, p));
					(data ?? []).forEach((a) => {
						if (a.sit) a.sit.owner = a.sit.user_id ? ownerHydrateMap.get(a.sit.user_id) ?? null : null;
					});
				}
				const sitIds = data?.map((a) => a.sit?.id).filter(Boolean) || [];
				let reviewedSitIds = [];
				if (sitIds.length > 0) {
					const { data: reviews } = await supabase.from("reviews").select("sit_id").eq("reviewer_id", user.id).in("sit_id", sitIds);
					reviewedSitIds = reviews?.map((r) => r.sit_id) || [];
				}
				const propertyIds = [...new Set(data?.map((a) => a.sit?.property_id).filter(Boolean) || [])];
				let petsByProperty = {};
				if (propertyIds.length > 0) (await readVisiblePets(propertyIds, "name, species, special_needs, property_id")).forEach((p) => {
					if (!petsByProperty[p.property_id]) petsByProperty[p.property_id] = [];
					petsByProperty[p.property_id].push(p);
				});
				const ownerIds = [...new Set(data?.map((a) => a.sit?.user_id).filter(Boolean) || [])];
				let ownerAffinityById = {};
				if (ownerIds.length > 0) {
					const { data: ownerProfiles } = await supabase.from("public_owner_profiles").select("user_id, preferred_sitter_types, home_ambiance, languages, interests, life_pace, presence_expected").in("user_id", ownerIds);
					(ownerProfiles || []).forEach((o) => {
						ownerAffinityById[o.user_id] = o;
					});
				}
				const guideMap = {};
				const convMap = {};
				const lastMsgMap = {};
				const unreadMap = {};
				await Promise.all((data || []).map(async (a) => {
					const sitId = a.sit?.id;
					const ownerId = a.sit?.user_id;
					if (!sitId || !ownerId) return;
					const isAcceptedActive = a.status === "accepted" && ["confirmed", "in_progress"].includes(a.sit?.status);
					const [guideRes, convRes] = await Promise.all([isAcceptedActive ? supabase.from("house_guides").select("id, published").eq("user_id", ownerId).eq("published", true).maybeSingle() : Promise.resolve({ data: null }), supabase.from("conversations").select("id").eq("sit_id", sitId).eq("owner_id", ownerId).eq("sitter_id", user.id).maybeSingle()]);
					guideMap[sitId] = guideRes.data || null;
					const convId = convRes.data?.id || null;
					convMap[sitId] = convId;
					if (convId) {
						const [lastRes, unreadRes] = await Promise.all([supabase.from("messages").select("content, created_at, sender_id, is_system").eq("conversation_id", convId).eq("is_system", false).order("created_at", { ascending: false }).limit(1).maybeSingle(), supabase.from("messages").select("id", {
							count: "exact",
							head: true
						}).eq("conversation_id", convId).is("read_at", null).neq("sender_id", user.id)]);
						lastMsgMap[sitId] = lastRes.data ? {
							content: lastRes.data.content,
							created_at: lastRes.data.created_at,
							from_me: lastRes.data.sender_id === user.id
						} : null;
						unreadMap[sitId] = unreadRes.count || 0;
					}
				}));
				setSits(data?.map((a) => {
					/**
					* L'annonce jointe peut être nulle : la sécurité en base masque les
					* annonces annulées, y compris celles sur lesquelles le gardien a
					* candidaté. On ne déréférence jamais cette valeur, la carte est
					* remplacée par un message explicite.
					*/
					if (!a.sit) return {
						id: `unavailable-${a.id}`,
						unavailable: true,
						status: "unavailable",
						effectiveStatus: "unavailable",
						application_status: a.status,
						application_id: a.id,
						application_created_at: a.created_at,
						application_viewed_at: a.viewed_at,
						owner: null,
						pets: []
					};
					return {
						...a.sit,
						effectiveStatus: getEffectiveStatus(a.sit),
						application_status: a.status,
						application_id: a.id,
						application_created_at: a.created_at,
						application_viewed_at: a.viewed_at,
						owner: a.sit?.owner || null,
						hasReviewed: reviewedSitIds.includes(a.sit?.id),
						pets: petsByProperty[a.sit?.property_id] || [],
						ownerAffinity: ownerAffinityById[a.sit?.user_id] || null,
						houseGuide: guideMap[a.sit?.id] || null,
						conversationId: convMap[a.sit?.id] || null,
						lastMessage: lastMsgMap[a.sit?.id] || null,
						unreadCount: unreadMap[a.sit?.id] || 0
					};
				}) || []);
			}
		} catch (err) {
			console.error("[Sits] loadSits failed", err);
			setSits([]);
			setLoadError(err?.message ? "Impossible de charger vos annonces. Vérifiez votre connexion et réessayez." : "Une erreur est survenue. Réessayez dans un instant.");
		} finally {
			setLoading(false);
		}
	}, [user, activeRole]);
	(0, import_react.useEffect)(() => {
		loadSits();
	}, [loadSits]);
	(0, import_react.useEffect)(() => {
		if (!user || activeRole !== "owner") return;
		let refetchTimer = null;
		const scheduleRefetch = () => {
			if (refetchTimer !== null) return;
			refetchTimer = window.setTimeout(() => {
				refetchTimer = null;
				loadSits();
			}, 400);
		};
		const channel = supabase.channel(`sits-owner-${user.id}`).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "sits",
			filter: `user_id=eq.${user.id}`
		}, () => scheduleRefetch()).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "applications"
		}, () => scheduleRefetch()).subscribe();
		return () => {
			if (refetchTimer !== null) window.clearTimeout(refetchTimer);
			supabase.removeChannel(channel);
		};
	}, [
		user,
		activeRole,
		loadSits
	]);
	const handleArchive = async (sitId) => {
		try {
			const { error } = await supabase.from("sits").update({
				status: "cancelled",
				cancellation_reason: "archived"
			}).eq("id", sitId).eq("user_id", user.id);
			if (error) throw error;
			toast({ title: "Annonce archivée" });
			setArchiveConfirm(null);
			loadSits();
		} catch (err) {
			console.error("[Sits] archive failed", err);
			toast({
				variant: "destructive",
				title: "Impossible d'archiver",
				description: "L'archivage a échoué. Réessayez dans un instant."
			});
		}
	};
	/**
	* Republication : elle consulte la source unique de règles avant toute
	* écriture. Un brouillon peut désormais être enregistré incomplet, donc une
	* annonce dépubliée peut violer les contraintes de publication. Dans ce cas,
	* la base n'est pas appelée, les éléments manquants sont nommés et le chemin
	* de correction est proposé, comme la checklist de la fiche annonce.
	*/
	const handleRepublish = async (sitId, opts) => {
		const sit = sits.find((s) => s.id === sitId);
		if (!sit) return;
		const needsForm = needsCreateFormToPublish(sit);
		const resumeHref = `/sits/create?resume=${sitId}`;
		/**
		* Une annonce passée ne peut pas être corrigée depuis l'édition, verrouillée
		* pour les statuts archivé et annulé. Le formulaire d'adaptation repart du
		* contenu, purge les dates dépassées et permet d'en saisir de nouvelles.
		*/
		const adaptHref = `/sits/create?from=${sitId}&mode=copy`;
		const blockers = getBlockingBlockers(getSitPublishBlockers(buildSitPublishInput({
			sit,
			property: sit.properties,
			pets: sit.pets,
			ownerCity: sit.ownerCity ?? null,
			overrides: { galleryPhotoCount: sit.ownerGalleryCount ?? 0 }
		}), {
			viaCreateForm: needsForm,
			resumeHref,
			pastDatesAction: adaptHref
		}));
		if (blockers.length > 0) {
			const labels = blockers.slice(0, 3).map((b) => b.label).join(" ; ");
			const hasPastDates = blockers.some((b) => b.id === "date-past" || b.id === "dates");
			toast({
				variant: "destructive",
				title: hasPastDates ? "Les dates de cette annonce sont à redéfinir" : "Il manque quelque chose pour republier",
				description: hasPastDates ? "Nous rouvrons votre annonce dans le formulaire, saisissez simplement de nouvelles dates." : `${labels}${blockers.length > 3 ? " ; et d'autres éléments" : ""}.`
			});
			navigate(hasPastDates ? adaptHref : blockers.find((b) => b.action)?.action || `/sits/${sitId}/edit`);
			return;
		}
		if (!opts?.skipPhotoPrompt) {
			const propertyId = sit.property_id ?? sit.properties?.id ?? null;
			let photos = sit.properties?.photos ?? null;
			if (propertyId) {
				const { data: prop } = await supabase.from("properties").select("photos").eq("id", propertyId).maybeSingle();
				if (prop) photos = prop.photos;
			}
			const photoCount = countPropertyPhotos(photos);
			const gap = shouldPromptPublishPhotos(photoCount) ? photoCount === 0 ? "no_photo" : "few" : user?.id ? await loadHomePhotoGap(user.id, propertyPhotoUrls(photos)) : "none";
			if (gap !== "none") {
				trackEvent("sit_publish_photo_prompt_shown", {
					source: "sits_list_republish",
					metadata: {
						sit_id: sitId,
						photo_count: photoCount,
						gap
					}
				});
				setPhotoPrompt({
					sitId,
					photoCount,
					gap
				});
				return;
			}
		}
		try {
			const { data, error } = await supabase.from("sits").update({
				status: "published",
				cancellation_reason: null,
				cancelled_at: null,
				cancelled_by: null,
				unpublished_at: null,
				last_unpublished_reason: null
			}).eq("id", sitId).eq("user_id", user.id).select("id");
			if (error) throw error;
			if (!data || data.length === 0) {
				toast({
					variant: "destructive",
					title: "Republication impossible",
					description: "Seul le propriétaire de cette annonce peut la republier. Ouvrez votre espace propriétaire pour la remettre en ligne."
				});
				return;
			}
			trackEvent("sit_publish_succeeded", {
				source: "sits_list_republish",
				metadata: {
					sit_id: sitId,
					flow: "sits_list_republish"
				}
			});
			toast({ title: "Annonce republiée" });
			loadSits();
		} catch (err) {
			console.error("[Sits] republish failed", err);
			if (sitWriteErrorNeedsSignal(err)) supabase.rpc("signal_sit_publish_error", {
				_sit_id: sitId,
				_code: String(err?.code || "inconnu"),
				_message: String(err?.message || err)
			}).then(() => {}, () => {});
			toast({
				variant: "destructive",
				title: "Republication impossible",
				description: describeSitWriteError(err, "republish")
			});
		}
	};
	const isPast = (s) => {
		const es = s.effectiveStatus || s.status;
		return [
			"expired",
			"completed",
			"archived",
			"cancelled"
		].includes(es);
	};
	const isDraft = (s) => {
		if (isPast(s)) return false;
		const es = s.effectiveStatus || s.status;
		return es === "draft" || es === "unpublished";
	};
	const isActive = (s) => !isPast(s) && !isDraft(s);
	const isArchived = isPast;
	const activeSits = (0, import_react.useMemo)(() => sits.filter((s) => !isArchived(s)), [sits]);
	const sitterSits = sits;
	/**
	* Source unique du rangement d'une candidature côté gardien : le comptage des
	* onglets et le filtrage d'affichage consomment tous deux cette fonction, donc
	* chaque état possible est compté dans l'onglet où sa carte apparaît.
	*/
	const sitterTabOf = (s) => {
		const es = s.effectiveStatus || s.status;
		const appStatus = s.application_status;
		if (appStatus === "accepted" && [
			"completed",
			"archived",
			"expired",
			"unavailable"
		].includes(es)) return "completed";
		if (appStatus === "cancelled" || appStatus === "rejected" || [
			"cancelled",
			"unavailable",
			"expired",
			"archived"
		].includes(es)) return "cancelled";
		if (es === "completed") return "completed";
		if (es === "in_progress") return "in_progress";
		return "upcoming";
	};
	const tabCounts = (0, import_react.useMemo)(() => {
		const counts = {
			upcoming: 0,
			in_progress: 0,
			completed: 0,
			cancelled: 0
		};
		if (isOwnerView) return counts;
		sitterSits.forEach((s) => {
			counts[sitterTabOf(s)]++;
		});
		return counts;
	}, [sitterSits, isOwnerView]);
	const ownerTabCounts = (0, import_react.useMemo)(() => {
		const counts = {
			active: 0,
			drafts: 0,
			past: 0
		};
		if (!isOwnerView) return counts;
		sits.forEach((s) => {
			if (isPast(s)) counts.past++;
			else if (isDraft(s)) counts.drafts++;
			else counts.active++;
		});
		return counts;
	}, [sits, isOwnerView]);
	const filteredSits = (0, import_react.useMemo)(() => {
		let base = [];
		if (isOwnerView) base = sits.filter((s) => {
			switch (activeOwnerTab) {
				case "drafts": return isDraft(s);
				case "past": return isPast(s);
				default: return isActive(s);
			}
		});
		else base = sitterSits.filter((s) => sitterTabOf(s) === activeTab);
		const q = searchQuery.trim().toLowerCase();
		let searched = q ? base.filter((s) => {
			return [
				s.title,
				s.city,
				s.ownerCity,
				s.owner?.first_name,
				s.owner?.city,
				s.acceptedSitter?.first_name,
				s.acceptedSitter?.city,
				...(s.pets || []).map((p) => p.name)
			].filter(Boolean).join(" ").toLowerCase().includes(q);
		}) : base;
		if (isOwnerView && activeOwnerTab === "active") {
			const bySort = [...searched];
			if (ownerSortMode === "urgent") bySort.sort((a, b) => {
				const pa = a.pendingApplicationCount || 0;
				const pb = b.pendingApplicationCount || 0;
				if (pa !== pb) return pb - pa;
				const ua = new Date(a.updated_at || a.created_at || 0).getTime();
				return new Date(b.updated_at || b.created_at || 0).getTime() - ua;
			});
			else bySort.sort((a, b) => {
				const ua = new Date(a.updated_at || a.created_at || 0).getTime();
				return new Date(b.updated_at || b.created_at || 0).getTime() - ua;
			});
			return bySort;
		}
		return searched;
	}, [
		activeSits,
		sitterSits,
		sits,
		isOwnerView,
		activeTab,
		activeOwnerTab,
		searchQuery,
		ownerSortMode
	]);
	const searchSuggestions = (0, import_react.useMemo)(() => {
		const q = searchQuery.trim().toLowerCase();
		if (!q || q.length < 1) return [];
		const seen = /* @__PURE__ */ new Set();
		const out = [];
		const push = (label, type) => {
			if (!label) return;
			const key = `${type}:${label.toLowerCase()}`;
			if (seen.has(key)) return;
			if (!label.toLowerCase().includes(q)) return;
			seen.add(key);
			out.push({
				label,
				type
			});
		};
		for (const s of sits) {
			push(s.title, "Annonce");
			push(s.city || s.ownerCity, "Ville");
			if (isOwnerView) push(s.acceptedSitter?.first_name, "Gardien");
			else push(s.owner?.first_name, "Propriétaire");
			(s.pets || []).forEach((p) => push(p?.name, "Animal"));
			if (out.length >= 30) break;
		}
		return out.slice(0, 8);
	}, [
		sits,
		searchQuery,
		isOwnerView
	]);
	const headerSubtitle = (0, import_react.useMemo)(() => {
		if (isOwnerView) {
			const pendingApps = activeSits.reduce((sum, s) => sum + (s.pendingApplicationCount || 0), 0);
			const inProgress = activeSits.filter((s) => (s.effectiveStatus || s.status) === "in_progress").length;
			const parts = [];
			if (pendingApps > 0) parts.push(`${pendingApps} candidature${pendingApps > 1 ? "s" : ""} en attente de décision`);
			if (inProgress > 0) parts.push(`${inProgress} garde${inProgress > 1 ? "s" : ""} en cours`);
			else if (ownerTabCounts.active > 0) parts.push(`${ownerTabCounts.active} annonce${ownerTabCounts.active > 1 ? "s" : ""} active${ownerTabCounts.active > 1 ? "s" : ""}`);
			return parts.length > 0 ? parts.join(" · ") : "Gérez vos annonces et suivez vos gardes.";
		}
		const upcoming = tabCounts.upcoming;
		const inProgress = tabCounts.in_progress;
		const parts = [];
		if (inProgress > 0) parts.push(`${inProgress} garde${inProgress > 1 ? "s" : ""} en cours`);
		if (upcoming > 0) parts.push(`${upcoming} à venir`);
		return parts.length > 0 ? parts.join(" · ") : "Suivez vos candidatures et gardes.";
	}, [
		tabCounts,
		ownerTabCounts,
		activeSits,
		isOwnerView
	]);
	const lookEmpty = lookPhone && !loading && !loadError && filteredSits.length === 0 && !searchQuery;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-4 md:p-8 max-w-4xl mx-auto pb-[calc(9rem+env(safe-area-inset-bottom))] md:pb-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex, nofollow"
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-heading text-2xl md:text-3xl font-bold mb-1",
						children: activeRole === "owner" ? "Mes annonces" : "Mes candidatures"
					}), !lookEmpty && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground text-sm",
						children: headerSubtitle
					})]
				}), activeRole === "owner" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [isOwnerView && ownerCreateCta(sits).resumeId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: ownerCreateCta(sits).to,
					className: "sm:hidden shrink-0 self-start",
					"data-testid": "sits-resume-draft",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "gap-2",
						children: ownerCreateCta(sits).label
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/sits/create",
					className: "hidden sm:inline-flex shrink-0 self-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						className: "gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), " Publier"]
					})
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/search",
					className: "shrink-0 self-start sm:self-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						className: "gap-2 w-full sm:w-auto",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-4 w-4" }), " Voir les annonces"]
					})
				})]
			}),
			activeRole === "owner" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerMissionsBlock, { userId: user?.id }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide",
				style: {
					WebkitMaskImage: "linear-gradient(to right, black calc(100% - 24px), transparent 100%)",
					maskImage: "linear-gradient(to right, black calc(100% - 24px), transparent 100%)"
				},
				children: isOwnerView ? ownerTabs.map((tab) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setActiveTab(tab.value),
					className: cn("px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors shrink-0 flex items-center gap-1.5", activeOwnerTab === tab.value ? "bg-primary text-primary-foreground" : "bg-accent text-muted-foreground hover:text-foreground"),
					children: [tab.label, ownerTabCounts[tab.value] > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: cn("text-[10px] rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 font-semibold", activeOwnerTab === tab.value ? "bg-primary-foreground/20 text-primary-foreground" : "bg-muted-foreground/15 text-muted-foreground"),
						children: ownerTabCounts[tab.value]
					})]
				}, tab.value)) : tabs.map((tab) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setActiveTab(tab.value),
					className: cn("px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors shrink-0 flex items-center gap-1.5", activeTab === tab.value ? "bg-primary text-primary-foreground" : "bg-accent text-muted-foreground hover:text-foreground"),
					children: [tab.label, tabCounts[tab.value] > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: cn("text-[10px] rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 font-semibold", activeTab === tab.value ? "bg-primary-foreground/20 text-primary-foreground" : "bg-muted-foreground/15 text-muted-foreground"),
						children: tabCounts[tab.value]
					})]
				}, tab.value))
			}),
			sits.length > 0 && !lookEmpty && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative mb-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
						className: "absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "search",
						value: searchQuery,
						onChange: (e) => {
							setSearchQuery(e.target.value);
							setShowSuggestions(true);
						},
						onFocus: () => setShowSuggestions(true),
						onBlur: () => setTimeout(() => setShowSuggestions(false), 150),
						placeholder: isOwnerView ? "Rechercher (titre, ville, gardien, animal)…" : "Rechercher (ville, propriétaire, animal)…",
						className: "w-full pl-9 pr-9 py-2 rounded-lg border border-border bg-card text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50",
						"aria-label": "Rechercher dans mes annonces",
						autoComplete: "off"
					}),
					searchQuery && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							setSearchQuery("");
							setShowSuggestions(false);
						},
						className: "absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted",
						"aria-label": "Effacer la recherche",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
					}),
					showSuggestions && searchSuggestions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						role: "listbox",
						className: "absolute z-20 left-0 right-0 mt-1 max-h-72 overflow-auto rounded-lg border border-border bg-popover shadow-lg py-1",
						children: searchSuggestions.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onMouseDown: (e) => e.preventDefault(),
							onClick: () => {
								setSearchQuery(s.label);
								setShowSuggestions(false);
							},
							className: "w-full flex items-center justify-between gap-2 px-3 py-2 text-left text-sm hover:bg-muted",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate",
								children: s.label
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] uppercase tracking-wide text-muted-foreground shrink-0",
								children: s.type
							})]
						}) }, `${s.type}-${s.label}-${i}`))
					})
				]
			}),
			isOwnerView && activeOwnerTab === "active" && sits.length > 1 && !lookEmpty && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-end gap-2 mb-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs text-muted-foreground",
					children: "Trier"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenu, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuTrigger, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs text-foreground hover:border-primary/40 transition-colors",
						children: [ownerSortMode === "urgent" ? "Plus urgentes" : "Plus récentes", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-3 w-3 rotate-90 text-muted-foreground" })]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuContent, {
					align: "end",
					className: "w-44",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
						onClick: () => setOwnerSortMode("urgent"),
						children: "Plus urgentes"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
						onClick: () => setOwnerSortMode("recent"),
						children: "Plus récentes"
					})]
				})] })]
			}),
			loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-4",
				children: [
					1,
					2,
					3
				].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-card rounded-xl border border-border p-4 animate-pulse",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-5 bg-muted rounded w-1/3 mb-3" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-4 bg-muted rounded w-1/2 mb-2" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-4 bg-muted rounded w-1/4" })
					]
				}, i))
			}) : loadError ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "alert",
				className: "rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
						className: "h-6 w-6 text-destructive mx-auto mb-2",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-heading font-semibold text-base mb-1",
						children: "Chargement impossible"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground mb-4",
						children: loadError
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						size: "sm",
						onClick: () => loadSits(),
						className: "gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4" }), " Réessayer"]
					})
				]
			}) : filteredSits.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				isOwnerView && activeOwnerTab === "active" && (lookPhone ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
					look: true,
					illustration: "sitterReady",
					title: "Vous partez bientôt ?",
					description: "Publiez vos dates : les gardiens à proximité vous écrivent.",
					actionLabel: ownerActiveEmptyState(sits).actionLabel,
					actionTo: "/sits/create",
					secondaryLabel: "Voir les gardiens près de chez vous",
					secondaryTo: "/search?role=sitter"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
					illustration: "emptyCalendar",
					title: "Votre prochaine garde commence ici",
					description: ownerActiveEmptyState(sits).description,
					actionLabel: ownerActiveEmptyState(sits).actionLabel,
					actionTo: "/sits/create",
					actionIcon: Plus
				})),
				isOwnerView && activeOwnerTab === "drafts" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
					illustration: "emptyCalendar",
					title: "Vos brouillons vous attendent ici",
					description: "Vos annonces en préparation se rangent ici. Vous les complétez quand vous voulez."
				}),
				isOwnerView && activeOwnerTab === "past" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
					illustration: "quietLeaf",
					title: "Votre historique d'annonces se remplira ici",
					description: "Vos annonces terminées, expirées, annulées ou archivées s'afficheront ici."
				}),
				!isOwnerView && activeTab === "upcoming" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
					illustration: "sitterReady",
					title: "Votre première garde se prépare ici",
					description: "Consultez les annonces disponibles et postulez pour votre prochaine garde.",
					actionLabel: "Voir les annonces",
					actionTo: "/search",
					actionIcon: Eye
				}),
				!isOwnerView && activeTab === "in_progress" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
					illustration: "sleepingCat",
					title: "Vos gardes en cours s'afficheront ici",
					description: "Vos gardes en cours apparaîtront ici dès le jour J.",
					actionLabel: "Trouver une garde",
					actionTo: "/search",
					actionIcon: Eye
				}),
				!isOwnerView && activeTab === "completed" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
					illustration: "emptyCalendar",
					title: "Votre historique de gardes commence ici",
					description: "Vos gardes terminées s'afficheront ici, avec les avis reçus.",
					actionLabel: "Trouver une garde",
					actionTo: "/search",
					actionIcon: Eye
				}),
				!isOwnerView && activeTab === "cancelled" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
					illustration: "quietLeaf",
					title: "Tout est en ordre ici",
					description: "Les annonces et candidatures annulées se rangent à cet endroit.",
					actionLabel: "Trouver une garde",
					actionTo: "/search",
					actionIcon: Eye
				})
			] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: filteredSits.map((sit) => {
					const cardSit = sit;
					if (sit.unavailable) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UnavailableSitCard, {
						applicationStatus: sit.application_status,
						onWithdraw: sit.application_id && [
							"pending",
							"viewed",
							"discussing"
						].includes(sit.application_status) ? () => setWithdrawApp({
							appId: sit.application_id,
							sitTitle: "cette annonce",
							conversationId: ""
						}) : void 0
					}, sit.id);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitCard, {
						sit: cardSit,
						isOwner: isOwnerView,
						onArchive: () => setArchiveConfirm(sit.id),
						onDelete: () => setDeleteConfirm(sit.id),
						onRepublish: () => isOwnerView && activeOwnerTab === "past" ? setRepublishDialog({
							id: sit.id,
							title: sit.title
						}) : handleRepublish(sit.id),
						onOpenGuide: (id) => setOpenGuideId(id),
						onWithdraw: (appId) => setWithdrawApp({
							appId,
							sitTitle: sit.title || "cette annonce",
							conversationId: sit.conversationId || null
						})
					}, sit.id + (sit.application_id || ""));
				})
			}),
			republishDialog && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RepublishAlmaDialog, {
				open: !!republishDialog,
				onOpenChange: (v) => !v && setRepublishDialog(null),
				sitId: republishDialog.id,
				sourceTitle: republishDialog.title
			}),
			openGuideId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-card border border-border rounded-xl overflow-hidden mt-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between px-4 py-3 border-b border-border bg-muted/30",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "w-4 h-4 text-primary" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm font-semibold text-foreground",
									children: "Guide de la maison"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs text-muted-foreground",
									children: ["· ", sits.find((s) => s.id === openGuideId)?.owner?.first_name || sits.find((s) => s.id === openGuideId)?.acceptedSitter?.first_name]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "ghost",
							className: "text-muted-foreground h-8 w-8 p-0",
							onClick: () => setOpenGuideId(null),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})]
					}),
					guideLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center justify-center py-12",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-5 h-5 animate-spin text-muted-foreground" })
					}),
					!guideLoading && openGuide && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-4 space-y-4",
						children: [
							openGuide.owner_message && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-primary/5 border border-primary/20 rounded-lg p-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-primary font-medium mb-1",
									children: ["Un mot de ", sits.find((s) => s.id === openGuideId)?.owner?.first_name || "votre hôte"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-foreground italic",
									children: [
										"\"",
										openGuide.owner_message,
										"\""
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(GuideSection, {
								title: "Accès & logistique",
								icon: KeyRound,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuideField, {
										label: "Adresse",
										value: openGuide.exact_address
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuideField, {
										label: "Instructions clés",
										value: openGuide.key_instructions
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuideField, {
										label: "Codes d'accès",
										value: openGuide.access_codes,
										copyable: true
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuideField, {
										label: "Wifi",
										value: openGuide.wifi_name && openGuide.wifi_password ? `${openGuide.wifi_name}, ${openGuide.wifi_password}` : openGuide.wifi_name ?? null,
										copyable: true
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuideField, {
										label: "Instructions Wifi",
										value: openGuide.wifi_instructions
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuideField, {
										label: "Parking",
										value: openGuide.parking_instructions
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuideField, {
										label: "Poubelles",
										value: openGuide.trash_days
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(GuideSection, {
								title: "Logement",
								icon: House,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuideField, {
										label: "Chauffage",
										value: openGuide.heating_instructions
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuideField, {
										label: "Électroménager",
										value: openGuide.appliance_notes
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuideField, {
										label: "Zones interdites",
										value: openGuide.forbidden_zones
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuideField, {
										label: "Plantes",
										value: openGuide.plants_watering
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuideField, {
										label: "Courrier",
										value: openGuide.mail_instructions
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(GuideSection, {
								title: "Contacts d'urgence",
								icon: TriangleAlert,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuideField, {
										label: "Vétérinaire",
										value: openGuide.vet_name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuideField, {
										label: "Tél. vétérinaire",
										value: openGuide.vet_phone,
										copyable: true
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuideField, {
										label: "Adresse vétérinaire",
										value: openGuide.vet_address
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuideField, {
										label: "Personne de confiance",
										value: openGuide.neighbor_name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuideField, {
										label: "Tél. personne de confiance",
										value: openGuide.neighbor_phone,
										copyable: true
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuideField, {
										label: "Contact d'urgence proprio",
										value: openGuide.emergency_contact_name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuideField, {
										label: "Tél. urgence",
										value: openGuide.emergency_contact_phone,
										copyable: true
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuideField, {
										label: "Plombier",
										value: openGuide.plumber_phone,
										copyable: true
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuideField, {
										label: "Électricien",
										value: openGuide.electrician_phone,
										copyable: true
									})
								]
							}),
							openGuide.detailed_instructions && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuideSection, {
								title: "Instructions générales",
								icon: ClipboardList,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-foreground/80 whitespace-pre-wrap leading-relaxed",
									children: openGuide.detailed_instructions
								})
							})
						]
					}),
					!guideLoading && !openGuide && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "py-8 text-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Le guide n'est pas encore disponible."
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublishPhotoPromptDialog, {
				open: !!photoPrompt,
				onOpenChange: (open) => {
					if (!open) setPhotoPrompt(null);
				},
				photoCount: photoPrompt?.photoCount ?? 0,
				gap: photoPrompt?.gap,
				onAddPhotos: () => {
					const current = photoPrompt;
					setPhotoPrompt(null);
					trackEvent("sit_publish_photo_prompt_add_photos", {
						source: "sits_list_republish",
						metadata: {
							sit_id: current?.sitId ?? null,
							photo_count: current?.photoCount ?? 0,
							decision: "add_photos"
						}
					});
					navigate(PUBLISH_PHOTO_PROMPT_HREF);
				},
				onPublishAnyway: () => {
					const current = photoPrompt;
					setPhotoPrompt(null);
					if (!current) return;
					trackEvent("sit_publish_photo_prompt_publish_anyway", {
						source: "sits_list_republish",
						metadata: {
							sit_id: current.sitId,
							photo_count: current.photoCount,
							decision: "publish_anyway"
						}
					});
					handleRepublish(current.sitId, { skipPhotoPrompt: true });
				}
			}),
			(() => {
				const toRemove = deleteConfirm ? sits.find((x) => x.id === deleteConfirm) : null;
				if (!toRemove || !user) return null;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RemoveSitDialog, {
					open: true,
					onOpenChange: (o) => {
						if (!o) setDeleteConfirm(null);
					},
					sit: {
						id: toRemove.id,
						title: toRemove.title ?? null,
						status: toRemove.status
					},
					ownerId: user.id,
					onRemoved: () => {
						setDeleteConfirm(null);
						loadSits();
					},
					onCancelGarde: () => navigate(`/sits/${toRemove.id}`)
				});
			})(),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: !!archiveConfirm,
				onOpenChange: () => setArchiveConfirm(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Archiver cette annonce ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, { children: "L'annonce sera masquée de la liste. Vous pourrez la republier plus tard." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Annuler" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					onClick: () => archiveConfirm && handleArchive(archiveConfirm),
					children: "Archiver"
				})] })] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: !!withdrawApp,
				onOpenChange: (o) => {
					if (!o && !withdrawing) setWithdrawApp(null);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Retirer votre candidature ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, { children: "Vous êtes sûr de retirer votre candidature pour cette garde ? Le propriétaire recevra une notification et pourra continuer à traiter les autres candidats." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
					disabled: withdrawing,
					children: "Annuler"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					disabled: withdrawing,
					onClick: async (e) => {
						e.preventDefault();
						if (!withdrawApp || !user) return;
						setWithdrawing(true);
						try {
							const { error } = await supabase.from("applications").update({ status: "cancelled" }).eq("id", withdrawApp.appId).eq("sitter_id", user.id);
							if (error) throw error;
							if (withdrawApp.conversationId) await supabase.from("messages").insert({
								conversation_id: withdrawApp.conversationId,
								sender_id: user.id,
								content: "Le gardien a retiré sa candidature.",
								is_system: true
							});
							toast({ title: "Candidature retirée" });
							setWithdrawApp(null);
							loadSits();
						} catch (err) {
							console.error("[Sits] withdraw failed", err);
							toast({
								variant: "destructive",
								title: "Retrait impossible",
								description: "Réessayez dans un instant."
							});
						} finally {
							setWithdrawing(false);
						}
					},
					className: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
					children: withdrawing ? "Retrait…" : "Retirer"
				})] })] })
			})
		]
	});
};
/**
* La fiche publique ne sert jamais une annonce réellement annulée en base, ni
* une annonce masquée. Le test porte sur le statut réel, jamais sur le statut
* effectif, qui bascule en « archivé » dès qu'un motif d'archivage est posé.
* Lot X3a (A-04) : son auteur, lui, ouvre toujours sa fiche (historique des
* candidatures, republication).
*/
var canOpenSitPage = (sit, isOwner = false) => !!sit && !sit.unavailable && (isOwner || sit.status !== "cancelled");
/**
* Candidature dont l'annonce n'est plus consultable (retirée, confiée à un
* autre gardien, ou archivée en fin de cycle). Le gardien ne dispose pas de
* l'information exacte, le message reste donc factuel, sauf quand son propre
* statut de candidature permet de conclure.
*/
var UnavailableSitCard = ({ onWithdraw, applicationStatus }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: "bg-card rounded-xl border border-border p-4",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-start gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "shrink-0 w-10 h-10 rounded-lg bg-muted flex items-center justify-center",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Archive, { className: "h-4 w-4 text-muted-foreground" })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-w-0 flex-1",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-heading font-semibold text-sm md:text-base",
					children: "Cette annonce n'est plus consultable"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground mt-1",
					children: applicationStatus === "accepted" ? "Cette garde est terminée. Vous gardez l'accès à toutes vos autres candidatures." : applicationStatus === "rejected" ? "Votre candidature n'a pas été retenue, et cette annonce n'est plus consultable. Vous gardez l'accès à toutes vos autres candidatures." : applicationStatus === "cancelled" ? "Vous avez retiré votre candidature, et cette annonce n'est plus consultable. Vous gardez l'accès à toutes vos autres candidatures." : "Elle a été retirée ou archivée par le propriétaire. Vous gardez l'accès à toutes vos autres candidatures."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 mt-3 flex-wrap",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/search",
						className: "text-xs font-medium flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-3.5 w-3.5" }), " Voir les autres gardes"]
					}), onWithdraw && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onWithdraw,
						className: "text-xs font-medium px-2.5 py-1.5 rounded-lg text-muted-foreground hover:text-destructive transition-colors",
						children: "Retirer ma candidature"
					})]
				})
			]
		})]
	})
});
var SitCard = ({ sit, isOwner, onArchive, onDelete, onRepublish, onOpenGuide, onWithdraw }) => {
	const { sitter: viewerSitter } = useViewerSitterForAffinity();
	const effectiveStatus = sit.effectiveStatus || sit.status;
	const duration = getDuration(sit.start_date, sit.end_date);
	const photo = sit.cover_photo_url || sit.ownerGalleryFirstPhoto || sit.properties?.photos?.[0];
	const otherParty = isOwner ? sit.acceptedSitter : sit.owner;
	const petNames = sit.pets?.map((p) => capitalize(p.name)).join(" + ") || "";
	const dateRange = sit.start_date && sit.end_date ? `${formatShortDate(sit.start_date)} → ${formatShortDate(sit.end_date)}` : "";
	const fallbackTitle = petNames && dateRange ? `${petNames} · ${dateRange}` : petNames || dateRange || "Sans titre";
	const displayTitle = sit.title && sit.title.trim() ? sit.title : fallbackTitle;
	const city = sit.ownerCity || sit.properties?.city || otherParty?.city || sit.owner?.city || null;
	let displayStatus;
	if (isOwner) if (effectiveStatus === "published" && sit.applicationCount > 0) displayStatus = statusConfig.published_with_apps;
	else displayStatus = statusConfig[effectiveStatus] || statusConfig.draft;
	else {
		const appStatus = sit.application_status;
		if (appStatus === "accepted" && [
			"confirmed",
			"in_progress",
			"completed"
		].includes(effectiveStatus)) displayStatus = statusConfig[effectiveStatus];
		else if (appStatus === "cancelled" && sit.status === "draft" && (sit.last_unpublished_reason === "found_offline" || sit.last_unpublished_reason === "found_onplatform")) displayStatus = appStatusConfig.owner_found;
		else if (appStatus === "cancelled" && sit.status === "draft" && sit.unpublished_at) displayStatus = appStatusConfig.owner_withdrew;
		else displayStatus = appStatusConfig[appStatus] || statusConfig[effectiveStatus] || statusConfig.draft;
	}
	const isUrgent = sit.is_urgent || sit.start_date && ![
		"confirmed",
		"completed",
		"cancelled"
	].includes(effectiveStatus) && differenceInDays(parseISO(sit.start_date), /* @__PURE__ */ new Date()) < 2;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bg-card rounded-xl border border-border hover:shadow-md transition-shadow overflow-hidden group",
		children: [effectiveStatus === "in_progress" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-primary text-primary-foreground px-4 py-2 text-xs font-medium flex items-center gap-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-3.5 w-3.5" }),
				"Garde en cours",
				sit.end_date && (() => {
					const remaining = differenceInDays(parseISO(sit.end_date), /* @__PURE__ */ new Date());
					return remaining > 0 ? `, ${remaining} jour${remaining > 1 ? "s" : ""} restant${remaining > 1 ? "s" : ""}` : ", Dernier jour";
				})()
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "shrink-0 hidden sm:block",
				children: photo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: photo,
					alt: "",
					className: "w-28 h-full min-h-[6rem] object-cover"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-28 h-full min-h-[6rem] bg-muted flex items-center justify-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image, { className: "h-6 w-6 text-muted-foreground/30" })
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 min-w-0 p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [
								canOpenSitPage(sit, isOwner) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: `/sits/${sit.id}`,
									className: "hover:underline",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-heading font-semibold truncate text-sm md:text-base",
										children: displayTitle
									})
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-heading font-semibold truncate text-sm md:text-base",
									children: displayTitle
								}),
								isOwner && effectiveStatus === "unpublished" && sit.unpublished_at && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground mt-1",
									children: (() => {
										const when = format(parseISO(sit.unpublished_at), "d MMMM", { locale: fr });
										const why = unpublishReasonSentence(sit.last_unpublished_reason);
										return why ? `Dépubliée le ${when}, ${why}.` : `Dépubliée le ${when}.`;
									})()
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 mt-1 flex-wrap",
									children: [
										city && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs text-muted-foreground flex items-center gap-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-3 w-3" }),
												" ",
												city
											]
										}),
										dateRange && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs text-muted-foreground flex items-center gap-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "h-3 w-3" }),
												" ",
												dateRange,
												duration && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-muted-foreground/70",
													children: ["· ", duration]
												})
											]
										}),
										sit.flexible_dates && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs px-1.5 py-0.5 rounded bg-accent text-muted-foreground font-medium",
											children: "Dates flexibles"
										}),
										isUrgent && effectiveStatus !== "expired" && effectiveStatus !== "archived" && effectiveStatus !== "completed" && effectiveStatus !== "cancelled" && !(sit.end_date && parseISO(sit.end_date).getTime() < Date.now()) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 font-medium",
											children: "Urgent"
										}),
										isOwner && sit.applicationCount > 0 && effectiveStatus === "published" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs text-blue-600 font-medium flex items-center gap-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "h-3 w-3" }),
												" ",
												sit.applicationCount,
												" candidature",
												sit.applicationCount > 1 ? "s" : ""
											]
										})
									]
								}),
								isOwner && hasOutdatedDraftDates(sit) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-2 text-xs text-warning-foreground",
									children: [
										"Les dates de ce brouillon sont passées, elles sont à redéfinir.",
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: `/sits/${sit.id}/edit`,
											className: "underline underline-offset-2",
											children: "Modifier les dates"
										})
									]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 shrink-0",
							children: [isOwner && sit.pendingApplicationCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "min-w-[20px] h-5 rounded-full bg-destructive text-destructive-foreground text-[11px] font-bold inline-flex items-center justify-center px-1.5",
								"aria-label": `${sit.pendingApplicationCount} candidature${sit.pendingApplicationCount > 1 ? "s" : ""} en attente de décision`,
								title: `${sit.pendingApplicationCount} candidature${sit.pendingApplicationCount > 1 ? "s" : ""} en attente de décision`,
								children: sit.pendingApplicationCount
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: cn("px-2.5 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1.5", displayStatus.className),
								children: [displayStatus.pulse && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "relative flex h-1.5 w-1.5",
									"aria-hidden": "true",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "animate-ping absolute inline-flex h-full w-full rounded-full bg-success/70 opacity-75" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "relative inline-flex rounded-full h-1.5 w-1.5 bg-success" })]
								}), displayStatus.label]
							})]
						})]
					}),
					!isOwner && (sit.application_status === "pending" || sit.application_status === "viewed") && sit.application_created_at && (() => {
						const relative = (iso) => {
							if (!iso) return "";
							try {
								const d = new Date(iso);
								const days = Math.max(0, Math.floor((Date.now() - d.getTime()) / 864e5));
								if (days === 0) {
									const hours = Math.max(0, Math.floor((Date.now() - d.getTime()) / 36e5));
									return hours <= 1 ? "il y a moins d'une heure" : `il y a ${hours} heures`;
								}
								return days === 1 ? "il y a 1 jour" : `il y a ${days} jours`;
							} catch {
								return "";
							}
						};
						const sent = `Envoyée ${relative(sit.application_created_at)}`;
						const viewedAt = sit.application_viewed_at;
						const isViewed = sit.application_status === "viewed" || !!viewedAt;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2 flex flex-col gap-0.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted-foreground",
								children: sent
							}), isViewed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs text-primary",
								children: ["Vue par le propriétaire", viewedAt ? ` ${relative(viewedAt)}` : ""]
							})]
						});
					})(),
					otherParty && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 mt-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
								className: "h-7 w-7",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, { src: otherParty.avatar_url }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, {
									className: "text-xs font-semibold bg-primary/10 text-primary",
									children: otherParty.first_name?.charAt(0) || "?"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm font-medium",
								children: capitalize(otherParty.first_name || "")
							}),
							otherParty.city && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs text-muted-foreground flex items-center gap-0.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-3 w-3" }),
									" ",
									otherParty.city
								]
							})
						]
					}),
					!isOwner && sit.lastMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: sit.conversationId ? `/messages?c=${sit.conversationId}` : "/messages",
						className: "mt-3 flex items-start gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2 hover:bg-muted/60 transition-colors",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "h-3.5 w-3.5 mt-0.5 text-muted-foreground shrink-0" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: cn("text-xs truncate", sit.unreadCount > 0 ? "text-foreground font-medium" : "text-muted-foreground"),
									children: [sit.lastMessage.from_me ? "Vous : " : "", sit.lastMessage.content]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10px] text-muted-foreground/70 mt-0.5",
									children: format(parseISO(sit.lastMessage.created_at), "d MMM, HH:mm", { locale: fr })
								})]
							}),
							sit.unreadCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "shrink-0 bg-primary text-primary-foreground text-[10px] font-semibold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1.5",
								children: sit.unreadCount
							})
						]
					}),
					!isOwner && sit.status === "published" && viewerSitter && sit.ownerAffinity && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AffinitySection, {
						sitterProfile: viewerSitter,
						ownerProfile: {
							...sit.ownerAffinity,
							accepts_sitter_pets: sit.accepts_sitter_pets ?? null,
							accepts_sitter_children: sit.accepts_sitter_children ?? null
						},
						pets: sit.pets || [],
						context: "sits_list_sitter",
						targetId: sit.id,
						showCtaForSitter: false
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 mt-3 flex-wrap",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuickActions, {
							sit,
							isOwner,
							effectiveStatus,
							onRepublish,
							onOpenGuide,
							onWithdraw
						}), isOwner && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "ml-auto",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActionsMenu, {
								sit,
								effectiveStatus,
								onArchive,
								onDelete,
								onRepublish
							})
						})]
					})
				]
			})]
		})]
	});
};
var QuickActions = ({ sit, isOwner, effectiveStatus, onRepublish, onOpenGuide, onWithdraw }) => {
	const btnClass = "text-xs font-medium flex items-center gap-1 px-2.5 py-1.5 rounded-lg transition-colors";
	if (!isOwner && (effectiveStatus === "in_progress" || effectiveStatus === "confirmed") && sit.application_status === "accepted") {
		const startDate = sit.start_date ? calendarDate(sit.start_date) : null;
		const endDate = sit.end_date ? calendarDate(sit.end_date) : null;
		const today = /* @__PURE__ */ new Date();
		const guideExists = !!sit.houseGuide?.published;
		const guideAccessible = startDate && endDate && isWithinInterval(today, {
			start: startOfDay(startDate),
			end: endOfDay(endDate)
		});
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [sit.conversationId ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: `/messages?c=${sit.conversationId}`,
			className: cn(btnClass, "bg-primary/10 text-primary hover:bg-primary/20"),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "h-3.5 w-3.5" }), " Message"]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: cn(btnClass, "bg-primary/10 text-primary opacity-50 cursor-not-allowed"),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "h-3.5 w-3.5" }), " Message"]
		}), !guideExists ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: cn(btnClass, "border border-border text-muted-foreground cursor-default"),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "h-3.5 w-3.5" }), " Pas de guide"]
		}) : guideAccessible ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			onClick: () => onOpenGuide(sit.id),
			className: cn(btnClass, "bg-primary text-primary-foreground hover:bg-primary/90"),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "h-3.5 w-3.5" }), " Guide de la maison"]
		}) : startDate ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: cn(btnClass, "border border-border text-muted-foreground cursor-default"),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "h-3.5 w-3.5" }),
				" Dispo le ",
				format(startDate, "dd MMM", { locale: fr })
			]
		}) : null] });
	}
	if (effectiveStatus === "in_progress" && isOwner) {
		const messageHref = sit.conversationId ? `/messages?c=${sit.conversationId}` : "/messages";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: messageHref,
			className: cn(btnClass, "bg-primary/10 text-primary hover:bg-primary/20"),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "h-3.5 w-3.5" }), " Contacter"]
		}), sit.property_id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: `/house-guide/${sit.property_id}`,
			className: cn(btnClass, "bg-accent text-muted-foreground hover:text-foreground"),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "h-3.5 w-3.5" }), " Guide"]
		})] });
	}
	if (effectiveStatus === "confirmed" && isOwner) {
		const messageHref = sit.conversationId ? `/messages?c=${sit.conversationId}` : "/messages";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: `/sits/${sit.id}`,
			className: cn(btnClass, "bg-primary/10 text-primary hover:bg-primary/20"),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-3.5 w-3.5" }), " Voir la garde"]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: messageHref,
			className: cn(btnClass, "bg-accent text-muted-foreground hover:text-foreground"),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "h-3.5 w-3.5" }), " Contacter"]
		})] });
	}
	if ((isOwner ? sit.status === "completed" || !!sit.acceptedSitter : sit.application_status === "accepted") && isSitReviewable({
		status: sit.status,
		end_date: sit.end_date
	})) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		isOwner && effectiveStatus === "archived" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			onClick: onRepublish,
			className: cn(btnClass, "bg-primary/10 text-primary hover:bg-primary/20"),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-3.5 w-3.5" }), " Republier"]
		}),
		!sit.hasReviewed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: `/review/${sit.id}`,
			className: cn(btnClass, "bg-secondary/10 text-secondary hover:bg-secondary/20"),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "h-3.5 w-3.5" }), " Laisser un avis"]
		}),
		sit.hasReviewed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: cn(btnClass, "bg-accent text-muted-foreground cursor-default"),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheckBig, { className: "h-3.5 w-3.5" }), " Avis laissé"]
		})
	] });
	if (effectiveStatus === "published" && isOwner) {
		const count = sit.applicationCount || 0;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: count > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: `/sits/${sit.id}`,
			className: cn(btnClass, "bg-primary text-primary-foreground hover:bg-primary/90"),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "h-3.5 w-3.5" }),
				" Voir ",
				count,
				" candidature",
				count > 1 ? "s" : ""
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: cn(btnClass, "border border-border text-muted-foreground cursor-default"),
			children: "En attente de candidatures"
		}) });
	}
	if (isOwner && (effectiveStatus === "expired" || effectiveStatus === "unpublished" || effectiveStatus === "archived")) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		onClick: onRepublish,
		className: cn(btnClass, "bg-primary/10 text-primary hover:bg-primary/20"),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-3.5 w-3.5" }), " Republier"]
	}) });
	if (effectiveStatus === "draft" && isOwner) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: `/sits/create?draftId=${sit.id}`,
		className: cn(btnClass, "bg-accent text-muted-foreground hover:text-foreground"),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "h-3.5 w-3.5" }), " Reprendre"]
	});
	if (!isOwner && [
		"pending",
		"viewed",
		"discussing"
	].includes(sit.application_status)) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		canOpenSitPage(sit, isOwner) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: `/sits/${sit.id}`,
			className: cn(btnClass, "bg-accent text-muted-foreground hover:text-foreground"),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-3.5 w-3.5" }), " Voir l'annonce"]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: cn(btnClass, "border border-border text-muted-foreground cursor-default"),
			children: "Annonce non consultable"
		}),
		sit.conversationId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: `/messages?c=${sit.conversationId}`,
			className: cn(btnClass, "border border-primary/40 text-primary hover:bg-primary/10"),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "h-3.5 w-3.5" }), " Ouvrir la conversation"]
		}),
		sit.application_status === "pending" && sit.application_id && onWithdraw && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			onClick: () => onWithdraw(sit.application_id),
			className: cn(btnClass, "text-muted-foreground hover:text-destructive ml-auto"),
			children: "Retirer ma candidature"
		})
	] });
	if (!isOwner && effectiveStatus === "cancelled" && sit.status === "draft" && (sit.last_unpublished_reason === "found_offline" || sit.last_unpublished_reason === "found_onplatform")) {
		const params = new URLSearchParams();
		const city = sit.ownerCity || sit.properties?.city || sit.owner?.city || null;
		if (city) params.set("ville", city);
		if (sit.start_date) params.set("debut", sit.start_date);
		if (sit.end_date) params.set("fin", sit.end_date);
		const qs = params.toString();
		const searchHref = qs ? `/search?${qs}` : "/search";
		const label = Boolean(city || sit.start_date || sit.end_date) ? "Voir les gardes similaires" : "Voir les autres gardes";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: searchHref,
			className: cn(btnClass, "bg-primary/10 text-primary hover:bg-primary/20"),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-3.5 w-3.5" }),
				" ",
				label
			]
		});
	}
	if (effectiveStatus === "cancelled") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn(btnClass, "border border-border text-muted-foreground cursor-default"),
		children: "Annonce annulée"
	});
	return null;
};
var ActionsMenu = ({ sit, effectiveStatus, onArchive, onDelete, onRepublish }) => {
	if (![
		"confirmed",
		"in_progress",
		"published",
		"draft",
		"expired",
		"cancelled",
		"unpublished",
		"archived"
	].includes(effectiveStatus)) return null;
	const canEdit = [
		"draft",
		"published",
		"unpublished"
	].includes(effectiveStatus);
	const canRepublish = [
		"expired",
		"cancelled",
		"unpublished",
		"archived"
	].includes(effectiveStatus);
	const canArchive = ["published", "draft"].includes(effectiveStatus) && sit.applicationCount > 0;
	const canDelete = canShowRemoveSit(sit.status) && effectiveStatus !== "archived";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenu, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuTrigger, {
		asChild: true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			className: "min-h-11 inline-flex items-center gap-1.5 px-3 rounded-xl border border-border text-sm font-medium text-foreground/80 hover:bg-accent transition-colors",
			"aria-label": "Gérer l'annonce : modifier, dépublier, supprimer",
			"data-testid": "sit-card-manage",
			children: ["Gérer", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ellipsis, {
				className: "h-4 w-4 text-muted-foreground",
				"aria-hidden": "true"
			})]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuContent, {
		align: "end",
		className: "w-52",
		children: [
			canOpenSitPage(sit, true) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: `/sits/${sit.id}`,
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-4 w-4" }), " Voir l'annonce"]
				})
			}),
			canEdit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: `/sits/${sit.id}/edit`,
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "h-4 w-4" }), " Modifier"]
				})
			}),
			(effectiveStatus === "confirmed" || effectiveStatus === "in_progress") && sit.property_id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: `/house-guide/${sit.property_id}`,
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "h-4 w-4" }), " Guide de la maison"]
				})
			}),
			effectiveStatus === "published" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: `/sits/${sit.id}#depublier`,
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "h-4 w-4" }), " Dépublier"]
				})
			}),
			canRepublish && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuItem, {
				onClick: onRepublish,
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4" }), " Republier"]
			}),
			(canArchive || canDelete) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuSeparator, {}),
			canArchive && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuItem, {
				onClick: onArchive,
				className: "flex items-center gap-2 text-muted-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Archive, { className: "h-4 w-4" }), " Archiver"]
			}),
			canDelete && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuItem, {
				onClick: onDelete,
				className: "flex items-center gap-2 text-destructive",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" }), " Supprimer"]
			})
		]
	})] });
};
var GuideSection = ({ title, icon: SectionIcon, children }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "space-y-2",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-1.5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionIcon, { className: "w-3.5 h-3.5 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs font-semibold uppercase tracking-wide text-muted-foreground",
			children: title
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "bg-muted/30 rounded-lg p-3 space-y-3",
		children
	})]
});
var GuideField = ({ label, value, copyable = false }) => {
	const [copied, setCopied] = (0, import_react.useState)(false);
	if (!value?.trim()) return null;
	const handleCopy = async () => {
		await navigator.clipboard.writeText(value);
		setCopied(true);
		setTimeout(() => setCopied(false), 2e3);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-start justify-between gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex-1 min-w-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground mb-0.5",
				children: label
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-foreground break-words",
				children: value
			})]
		}), copyable && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			onClick: handleCopy,
			className: "shrink-0 mt-3 p-1 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors",
			title: "Copier",
			children: copied ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5 text-primary" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-3.5 h-3.5" })
		})]
	});
};
//#endregion
export { LOOK_OWNER_EMPTY_TEXT, LOOK_OWNER_EMPTY_TITLE, Sits as default };
