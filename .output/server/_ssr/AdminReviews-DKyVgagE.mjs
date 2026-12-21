import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as ChevronLeft } from "../_libs/lucide-react33.mjs";
import { t as ChevronRight } from "../_libs/lucide-react34.mjs";
import { t as CircleCheck } from "../_libs/lucide-react38.mjs";
import { t as CircleX } from "../_libs/lucide-react43.mjs";
import { t as EyeOff } from "../_libs/lucide-react62.mjs";
import { t as Eye } from "../_libs/lucide-react63.mjs";
import { t as FileText } from "../_libs/lucide-react66.mjs";
import { t as Star } from "../_libs/lucide-react146.mjs";
import { t as Trash2 } from "../_libs/lucide-react153.mjs";
import { t as TriangleAlert } from "../_libs/lucide-react156.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { n as reportAdminReadError } from "./readError-XAr8jo_E.mjs";
import { t as fetchAllRows } from "./fetchAllRows-DXLshja5.mjs";
import { n as ErrorState } from "./ui-Cbqex9Ey.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-C6V9g5Np.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-Bj_w_qst.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { n as refreshAdminBadges } from "./useAdminBadges-DmbGYpv9.mjs";
import { t as createSeqGuard } from "./requestSeq-CQvSq5Pr.mjs";
import { t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
import { t as sendTransactionalEmail } from "./sendTransactionalEmail-3Pp8_ch6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminReviews-DKyVgagE.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var PAGE_SIZE = 50;
/** Lot A9 : sens de l'avis lu depuis la garde jointe. */
function reviewDirectionLabel(review) {
	if (review.review_type === "annulation") return "Avis d'annulation";
	if (review.review_type === "mission") return "Entraide";
	const ownerId = review.sit?.user_id;
	if (!ownerId) return "Garde";
	return review.reviewer_id === ownerId ? "Propriétaire vers gardien" : "Gardien vers propriétaire";
}
var MODERATION_LABELS = {
	en_attente: "En attente",
	valide: "Validé",
	refuse: "Refusé"
};
var RESPONSE_LABELS = {
	aucune: "Aucune",
	en_attente: "En attente",
	validee: "Validée",
	refusee: "Refusée"
};
/** Lot A9 : un masquage marque moderation_hidden_at, la republication l'efface
* (le trigger notify_review_published ne renotifie pas dans ce cas).
* Lot Z : « Publier » pose aussi moderation_status = 'valide', sans quoi
* l'avis restait invisible des visiteurs (politique « Anon can view published
* reviews » : published et moderation_status valide). Le masquage garde le
* statut de modération tel quel. */
function togglePublishedUpdate(published, adminId, now) {
	return published ? {
		published: false,
		moderation_hidden_at: now,
		moderation_hidden_by: adminId
	} : {
		published: true,
		moderation_status: "valide",
		moderation_hidden_at: null,
		moderation_hidden_by: null
	};
}
/** Jointures de l'annonce concernée : garde (sits) ou entraide (small_missions, via mission_id). */
var LISTING_JOINS = `sit:sits!reviews_sit_id_fkey(id, user_id, title, city, start_date, end_date),
        mission:small_missions!reviews_mission_id_fkey(id, title, city, date_needed, end_date)`;
var fmtDay = (d) => {
	if (!d) return null;
	const date = new Date(d);
	return isNaN(date.getTime()) ? null : format(date, "d MMM yyyy", { locale: fr });
};
/** Annonce rattachée à un avis : uniquement la source réellement jointe, jamais déduite. */
function reviewListingRef(review) {
	if (review?.review_type === "mission" || !review?.sit_id && !!review?.mission_id) {
		const m = review?.mission;
		const reference = review?.mission_id ?? null;
		if (!m?.id) return {
			kind: "entraide",
			available: false,
			title: null,
			city: null,
			dates: null,
			href: null,
			reference
		};
		const a = fmtDay(m.date_needed), b = fmtDay(m.end_date);
		return {
			kind: "entraide",
			available: true,
			title: m.title?.trim() || "Entraide sans titre",
			city: m.city || null,
			dates: a && b && a !== b ? `${a} au ${b}` : a,
			href: `/petites-missions/${m.id}`,
			reference
		};
	}
	const s = review?.sit;
	const reference = review?.sit_id ?? null;
	if (!s?.id) return {
		kind: "garde",
		available: false,
		title: null,
		city: null,
		dates: null,
		href: null,
		reference
	};
	const a = fmtDay(s.start_date), b = fmtDay(s.end_date);
	return {
		kind: "garde",
		available: true,
		title: s.title?.trim() || "Garde sans titre",
		city: s.city || null,
		dates: a && b ? `${a} au ${b}` : a || b,
		href: `/sits/${s.id}`,
		reference
	};
}
function ReviewListingCell({ review }) {
	const ref = reviewListingRef(review);
	if (!ref.available) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "text-xs text-muted-foreground",
		children: ["Annonce indisponible", ref.reference ? ` (réf. ${String(ref.reference).slice(0, 8)})` : ""]
	});
	const meta = [
		ref.kind === "entraide" ? "Entraide" : null,
		ref.city,
		ref.dates
	].filter(Boolean).join(", ");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "flex w-full min-w-0 flex-col",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
			href: ref.href,
			target: "_blank",
			rel: "noopener noreferrer",
			className: "text-sm font-medium text-primary hover:underline truncate",
			children: ref.title
		}), meta && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-xs text-muted-foreground truncate",
			children: meta
		})]
	});
}
var AdminReviews = () => {
	const [reviews, setReviews] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [loadError, setLoadError] = (0, import_react.useState)(false);
	const [total, setTotal] = (0, import_react.useState)(0);
	const [page, setPage] = (0, import_react.useState)(0);
	const [filterStatus, setFilterStatus] = (0, import_react.useState)("all");
	const [sortBy, setSortBy] = (0, import_react.useState)("date");
	const [detailReview, setDetailReview] = (0, import_react.useState)(null);
	const [deleteConfirm, setDeleteConfirm] = (0, import_react.useState)(null);
	const [hideConfirm, setHideConfirm] = (0, import_react.useState)(null);
	const [validateConfirm, setValidateConfirm] = (0, import_react.useState)(null);
	const [busyId, setBusyId] = (0, import_react.useState)(null);
	const [badgeCounts, setBadgeCounts] = (0, import_react.useState)({});
	const [cancellationReviews, setCancellationReviews] = (0, import_react.useState)([]);
	const [cancellationLoading, setCancellationLoading] = (0, import_react.useState)(true);
	const [cancellationError, setCancellationError] = (0, import_react.useState)(null);
	const [rejectReasonModal, setRejectReasonModal] = (0, import_react.useState)(null);
	const [rejectReason, setRejectReason] = (0, import_react.useState)("");
	const reviewsSeq = (0, import_react.useRef)(createSeqGuard());
	const fetchReviews = (0, import_react.useCallback)(async () => {
		const token = reviewsSeq.current.next();
		setLoading(true);
		const from = page * PAGE_SIZE;
		const to = from + PAGE_SIZE - 1;
		let query = supabase.from("reviews").select(`
        *,
        reviewer:profiles!reviews_reviewer_id_fkey(first_name, last_name, avatar_url),
        reviewee:profiles!reviews_reviewee_id_fkey(first_name, last_name, avatar_url),
        ${LISTING_JOINS}
      `, { count: "exact" }).or("review_type.is.null,review_type.neq.annulation");
		if (filterStatus === "published") query = query.eq("published", true);
		if (filterStatus === "unpublished") query = query.eq("published", false);
		if (filterStatus === "low") query = query.lte("overall_rating", 2);
		if (sortBy === "rating") query = query.order("overall_rating", { ascending: true });
		else query = query.order("created_at", { ascending: false });
		query = query.order("id", { ascending: true });
		const { data, error, count } = await query.range(from, to);
		if (!reviewsSeq.current.isCurrent(token)) return;
		if (error) {
			reportAdminReadError("Avis : liste", error);
			setReviews([]);
			setLoadError(true);
		} else {
			setLoadError(false);
			setReviews(data || []);
			setTotal(count ?? 0);
			const sitIds = [...new Set((data || []).map((r) => r.sit_id))];
			if (sitIds.length) {
				const { data: badges } = await supabase.from("badge_attributions").select("sit_id").in("sit_id", sitIds);
				const counts = {};
				if (!reviewsSeq.current.isCurrent(token)) return;
				badges?.forEach((b) => {
					counts[b.sit_id] = (counts[b.sit_id] || 0) + 1;
				});
				setBadgeCounts(counts);
			} else setBadgeCounts({});
		}
		setLoading(false);
	}, [
		filterStatus,
		sortBy,
		page
	]);
	const fetchCancellationReviews = (0, import_react.useCallback)(async () => {
		setCancellationLoading(true);
		setCancellationError(null);
		const { rows } = await fetchAllRows((from, to) => supabase.from("reviews").select(`
          *,
          reviewer:profiles!reviews_reviewer_id_fkey(first_name, last_name, avatar_url),
          reviewee:profiles!reviews_reviewee_id_fkey(first_name, last_name, avatar_url),
          ${LISTING_JOINS}
        `).eq("review_type", "annulation").order("created_at", { ascending: false }).order("id", { ascending: true }).range(from, to)).catch((e) => {
			console.error("[admin-reviews] avis d'annulation", e);
			setCancellationError("Les avis d'annulation n'ont pas pu être chargés. Rechargez la page.");
			return { rows: [] };
		});
		setCancellationReviews(rows);
		setCancellationLoading(false);
	}, []);
	(0, import_react.useEffect)(() => {
		fetchReviews();
	}, [fetchReviews]);
	(0, import_react.useEffect)(() => {
		fetchCancellationReviews();
	}, [fetchCancellationReviews]);
	const logAdminAction = async (action, targetId, metadata) => {
		const { data: { user } } = await supabase.auth.getUser();
		if (!user) return;
		await supabase.from("admin_action_logs").insert({
			admin_id: user.id,
			action,
			target_type: "review",
			target_id: targetId,
			metadata
		});
	};
	const performTogglePublished = async (review) => {
		const willHide = review.published;
		setBusyId(review.id);
		const { data: { user } } = await supabase.auth.getUser();
		const { data: touched, error } = await supabase.from("reviews").update(togglePublishedUpdate(!!review.published, user?.id ?? null, (/* @__PURE__ */ new Date()).toISOString())).eq("id", review.id).select("id");
		if (error || !touched?.length) {
			toast.error(error ? `Erreur : ${error.message}` : "Mise à jour refusée : aucun avis modifié.");
			setBusyId(null);
			return;
		}
		await logAdminAction(willHide ? "review_hide" : "review_show", review.id, {
			rating: review.overall_rating,
			reviewer_id: review.reviewer_id,
			reviewee_id: review.reviewee_id,
			review_type: review.review_type ?? null
		});
		toast.success(willHide ? "Avis masqué" : "Avis publié");
		setBusyId(null);
		setHideConfirm(null);
		fetchReviews();
	};
	const togglePublished = (review) => {
		if (review.published) setHideConfirm(review);
		else performTogglePublished(review);
	};
	const deleteReview = async (review) => {
		setBusyId(review.id);
		const { error } = await supabase.from("reviews").update({
			published: false,
			comment: "[Supprimé par l'admin]"
		}).eq("id", review.id);
		if (error) {
			toast.error(`Erreur : ${error.message}`);
			setBusyId(null);
			return;
		}
		await logAdminAction("review_delete", review.id, {
			rating: review.overall_rating,
			reviewer_id: review.reviewer_id,
			reviewee_id: review.reviewee_id,
			review_type: review.review_type ?? null,
			original_comment: review.comment ?? null
		});
		toast.success("Avis supprimé");
		setBusyId(null);
		setDeleteConfirm(null);
		fetchReviews();
	};
	const handleModerationAction = async (review, action, field) => {
		const reviewId = review.id;
		if (action === "refuse" && !rejectReason.trim()) {
			toast.error("Veuillez indiquer une raison de refus.");
			return;
		}
		const update = { [field]: action === "valide" ? "valide" : "refuse" };
		if (field === "response_status" && action === "valide") update.response_status = "validee";
		if (field === "response_status" && action === "refuse") update.response_status = "refusee";
		setBusyId(reviewId);
		const { data: touched, error } = await supabase.from("reviews").update(update).eq("id", reviewId).select("id");
		if (error || !touched || touched.length === 0) {
			if (!error) console.error("[admin-reviews] mise à jour sans effet", reviewId);
			toast.error(error ? "Erreur lors de la mise à jour." : "Mise à jour refusée : aucun avis modifié.");
			setBusyId(null);
			return;
		}
		await logAdminAction(field === "moderation_status" ? action === "valide" ? "review_cancellation_approve" : "review_cancellation_reject" : action === "valide" ? "review_cancellation_response_approve" : "review_cancellation_response_reject", reviewId, {
			review_type: "annulation",
			field,
			reviewer_id: review.reviewer_id,
			reviewee_id: review.reviewee_id,
			cancelled_by_role: review.cancelled_by_role ?? null,
			reject_reason: action === "refuse" ? rejectReason.trim() : null
		});
		if (action === "refuse") {
			if (!(await sendTransactionalEmail({
				templateName: "review-refused",
				recipientUserId: field === "moderation_status" ? review.reviewer_id : review.reviewee_id,
				idempotencyKey: `review-refused-${reviewId}-${field}`,
				templateData: {
					firstName: (field === "moderation_status" ? review.reviewer?.first_name : review.reviewee?.first_name) || void 0,
					reason: rejectReason.trim()
				}
			})).success) toast.error("Refus enregistré, mais l'email du motif n'est pas parti.");
		}
		if (action === "valide") {
			if (field === "moderation_status") await sendTransactionalEmail({
				templateName: "cancellation-review-published",
				recipientUserId: review.reviewee_id,
				idempotencyKey: `cancellation-review-published-${reviewId}`,
				templateData: {
					targetFirstName: review.reviewee?.first_name || "membre",
					profileUrl: `https://guardiens.fr/gardiens/${review.reviewee_id}`
				}
			});
			else if (field === "response_status") await sendTransactionalEmail({
				templateName: "cancellation-response-published",
				recipientUserId: review.reviewer_id,
				idempotencyKey: `cancellation-response-published-${reviewId}`,
				templateData: {
					responderFirstName: review.reviewee?.first_name || "membre",
					profileUrl: `https://guardiens.fr/gardiens/${review.reviewee_id}`
				}
			});
		}
		toast.success(action === "valide" ? "Validé" : "Refus enregistré, motif envoyé à l'auteur");
		refreshAdminBadges();
		setBusyId(null);
		setRejectReasonModal(null);
		setRejectReason("");
		setValidateConfirm(null);
		fetchCancellationReviews();
	};
	const renderStars = (rating) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex",
		children: Array.from({ length: 5 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: `h-3.5 w-3.5 ${i < rating ? "text-warning fill-warning" : "text-muted"}` }, i))
	});
	const lowRatingCount = reviews.filter((r) => r.overall_rating <= 2).length;
	const pendingCancellations = cancellationReviews.filter((r) => r.moderation_status === "en_attente");
	const pendingResponses = cancellationReviews.filter((r) => r.response_status === "en_attente");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
				title: "Avis",
				description: "Avis de garde et avis d'annulation à modérer."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
				defaultValue: "reviews",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
						value: "reviews",
						children: "Avis classiques"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
						value: "cancellations",
						className: "gap-1.5",
						children: ["Annulations en attente", pendingCancellations.length + pendingResponses.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "bg-destructive text-destructive-foreground rounded-full px-1.5 py-0.5 text-xs ml-1",
							children: pendingCancellations.length + pendingResponses.length
						})]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
						value: "reviews",
						className: "space-y-6 mt-4",
						children: [
							lowRatingCount > 0 && filterStatus === "all" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
								className: "border-warning-border bg-warning-soft",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-3 flex items-center gap-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-5 w-5 text-warning shrink-0" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-sm",
											children: [lowRatingCount, " avis avec note ≤ 2 étoiles à surveiller"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "outline",
											className: "ml-auto",
											onClick: () => setFilterStatus("low"),
											children: "Voir"
										})
									]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-3 flex-wrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
									value: filterStatus,
									onValueChange: (v) => {
										setFilterStatus(v);
										setPage(0);
									},
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
										className: "w-[160px]",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value: "all",
											children: "Tous"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value: "published",
											children: "Publiés"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value: "unpublished",
											children: "Non publiés"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value: "low",
											children: "Notes ≤ 2"
										})
									] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
									value: sortBy,
									onValueChange: (v) => {
										setSortBy(v);
										setPage(0);
									},
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
										className: "w-[160px]",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: "date",
										children: "Plus récents"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: "rating",
										children: "Note croissante"
									})] })]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "rounded-lg border bg-card overflow-x-auto",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Auteur → Destinataire" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Annonce" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Type" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Note" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Badges" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Commentaire" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Date" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Statut" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
										className: "text-right",
										children: "Actions"
									})
								] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
									colSpan: 9,
									className: "text-center py-8 text-muted-foreground",
									children: "Chargement…"
								}) }) : loadError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
									colSpan: 9,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {
										detail: "Les avis n'ont pas pu être lus.",
										onRetry: () => void fetchReviews()
									})
								}) }) : reviews.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
									colSpan: 9,
									className: "text-center py-8 text-muted-foreground",
									children: "Aucun avis"
								}) }) : reviews.map((review) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
									className: review.overall_rating <= 2 ? "bg-destructive/5" : "",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
											className: "text-sm",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2",
												children: [
													review.reviewer?.avatar_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
														src: avatarImageUrl(review.reviewer.avatar_url, 24),
														className: "w-6 h-6 rounded-full object-cover"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "font-medium",
														children: [
															review.reviewer?.first_name,
															" ",
															review.reviewer?.last_name
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-muted-foreground",
														children: "→"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
														review.reviewee?.first_name,
														" ",
														review.reviewee?.last_name
													] })
												]
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
											className: "max-w-[240px] overflow-hidden",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReviewListingCell, { review })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
											className: "text-xs text-muted-foreground",
											children: reviewDirectionLabel(review)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: renderStars(review.overall_rating) }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: badgeCounts[review.sit_id] ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
											variant: "outline",
											className: "text-xs",
											children: [
												badgeCounts[review.sit_id],
												" badge",
												badgeCounts[review.sit_id] > 1 ? "s" : ""
											]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs text-muted-foreground",
											children: ","
										}) }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
											className: "max-w-[200px] truncate text-sm text-muted-foreground",
											children: review.comment || "·"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
											className: "text-sm text-muted-foreground",
											children: format(new Date(review.created_at), "d MMM yyyy", { locale: fr })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
											variant: review.published ? "default" : "outline",
											children: review.published ? "Publié" : "Masqué"
										}) }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
											className: "text-right",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-end gap-1",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
														variant: "ghost",
														size: "icon",
														title: "Voir le détail",
														"aria-label": "Voir le détail",
														onClick: () => setDetailReview(review),
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "h-4 w-4" })
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
														variant: "ghost",
														size: "icon",
														disabled: busyId === review.id,
														title: review.published ? "Masquer" : "Publier",
														"aria-label": review.published ? "Masquer l'avis" : "Publier l'avis",
														onClick: () => togglePublished(review),
														children: review.published ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-4 w-4" })
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
														variant: "ghost",
														size: "icon",
														disabled: busyId === review.id,
														title: "Supprimer",
														onClick: () => setDeleteConfirm(review),
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4 text-destructive" })
													})
												]
											})
										})
									]
								}, review.id)) })] })
							}),
							total > PAGE_SIZE && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-muted-foreground",
									children: [
										total,
										" avis · page ",
										page + 1,
										"/",
										Math.max(1, Math.ceil(total / PAGE_SIZE))
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										variant: "outline",
										size: "sm",
										disabled: page === 0 || loading,
										onClick: () => setPage((p) => p - 1),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "h-4 w-4 mr-1" }), " Précédent"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										variant: "outline",
										size: "sm",
										disabled: page >= Math.ceil(total / PAGE_SIZE) - 1 || loading,
										onClick: () => setPage((p) => p + 1),
										children: ["Suivant ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-4 w-4 ml-1" })]
									})]
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
						value: "cancellations",
						className: "space-y-6 mt-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "font-heading font-semibold text-lg mb-3",
								children: [
									"Avis d'annulation en attente (",
									pendingCancellations.length,
									")"
								]
							}), cancellationError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								role: "alert",
								className: "text-sm text-destructive py-4",
								children: cancellationError
							}) : cancellationLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "Chargement…"
							}) : pendingCancellations.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground italic",
								children: "Aucun avis d'annulation en attente."
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-4",
								children: pendingCancellations.map((review) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
									className: "border border-border",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
										className: "p-4 space-y-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-2 text-sm",
													children: [
														review.reviewer?.avatar_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
															src: avatarImageUrl(review.reviewer.avatar_url, 24),
															className: "w-6 h-6 rounded-full object-cover"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "font-medium",
															children: [
																review.reviewer?.first_name,
																" ",
																review.reviewer?.last_name
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-muted-foreground",
															children: "→"
														}),
														review.reviewee?.avatar_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
															src: avatarImageUrl(review.reviewee.avatar_url, 24),
															className: "w-6 h-6 rounded-full object-cover"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
															review.reviewee?.first_name,
															" ",
															review.reviewee?.last_name
														] })
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
													variant: "outline",
													className: "text-xs",
													children: ["Annulée par ", review.cancelled_by_role === "proprio" ? "le propriétaire" : "le gardien"]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-xs",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReviewListingCell, { review })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "bg-muted/50 rounded-lg p-3",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm italic",
													children: review.cancellation_reason
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs text-muted-foreground",
												children: ["Soumis le ", format(new Date(review.created_at), "d MMMM yyyy à HH:mm", { locale: fr })]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
													size: "sm",
													disabled: busyId === review.id,
													onClick: () => setValidateConfirm({
														review,
														field: "moderation_status"
													}),
													className: "gap-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3.5 w-3.5" }), " Valider"]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
													size: "sm",
													variant: "outline",
													disabled: busyId === review.id,
													onClick: () => setRejectReasonModal({
														id: review.id,
														type: "review",
														review
													}),
													className: "gap-1.5 text-destructive border-destructive/30 hover:bg-destructive/10",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-3.5 w-3.5" }), " Refuser"]
												})]
											})
										]
									})
								}, review.id))
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "font-heading font-semibold text-lg mb-3",
								children: [
									"Réponses en attente (",
									pendingResponses.length,
									")"
								]
							}), pendingResponses.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground italic",
								children: "Aucune réponse en attente."
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-4",
								children: pendingResponses.map((review) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
									className: "border border-border",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
										className: "p-4 space-y-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2 text-sm",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "font-medium",
														children: [
															"Réponse de ",
															review.reviewee?.first_name,
															" ",
															review.reviewee?.last_name
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-muted-foreground",
														children: "à l'avis de"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
														review.reviewer?.first_name,
														" ",
														review.reviewer?.last_name
													] })
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-xs",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReviewListingCell, { review })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "bg-muted/30 rounded-lg p-3 border-l-2 border-muted-foreground/20",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs text-muted-foreground mb-1",
													children: "Avis original :"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm italic",
													children: review.cancellation_reason
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "bg-muted/50 rounded-lg p-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs text-muted-foreground mb-1",
													children: "Réponse :"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm",
													children: review.cancellation_response
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
													size: "sm",
													disabled: busyId === review.id,
													onClick: () => setValidateConfirm({
														review,
														field: "response_status"
													}),
													className: "gap-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3.5 w-3.5" }), " Valider la réponse"]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
													size: "sm",
													variant: "outline",
													disabled: busyId === review.id,
													onClick: () => setRejectReasonModal({
														id: review.id,
														type: "response",
														review
													}),
													className: "gap-1.5 text-destructive border-destructive/30 hover:bg-destructive/10",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-3.5 w-3.5" }), " Refuser"]
												})]
											})
										]
									})
								}, review.id))
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "font-heading font-semibold text-lg mb-3",
								children: [
									"Historique des annulations (",
									cancellationReviews.length,
									")"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "rounded-lg border bg-card overflow-x-auto",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Auteur → Cible" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Annonce" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Annulé par" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Raison" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Modération" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Réponse" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Date" })
								] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: cancellationReviews.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
										className: "text-sm",
										children: [
											r.reviewer?.first_name,
											" → ",
											r.reviewee?.first_name
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
										className: "max-w-[240px]",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReviewListingCell, { review: r })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
										className: "text-sm capitalize",
										children: r.cancelled_by_role || "·"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
										className: "max-w-[200px] truncate text-sm text-muted-foreground",
										children: r.cancellation_reason || "·"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: r.moderation_status === "valide" ? "default" : r.moderation_status === "refuse" ? "destructive" : "outline",
										children: MODERATION_LABELS[r.moderation_status] || "En attente"
									}) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: "outline",
										className: "text-xs",
										children: RESPONSE_LABELS[r.response_status || "aucune"] || "Aucune"
									}) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
										className: "text-sm text-muted-foreground",
										children: format(new Date(r.created_at), "d MMM yyyy", { locale: fr })
									})
								] }, r.id)) })] })
							})] })
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: !!detailReview,
				onOpenChange: (o) => !o && setDetailReview(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-lg",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Détail de l'avis" }) }), detailReview && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3",
								children: [detailReview.reviewer?.avatar_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: avatarImageUrl(detailReview.reviewer.avatar_url, 32),
									className: "w-8 h-8 rounded-full object-cover"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "De :" }),
									" ",
									detailReview.reviewer?.first_name,
									" ",
									detailReview.reviewer?.last_name
								] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3",
								children: [detailReview.reviewee?.avatar_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: avatarImageUrl(detailReview.reviewee.avatar_url, 32),
									className: "w-8 h-8 rounded-full object-cover"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Pour :" }),
									" ",
									detailReview.reviewee?.first_name,
									" ",
									detailReview.reviewee?.last_name
								] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Type :" }),
								" ",
								reviewDirectionLabel(detailReview)
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Annonce :" }),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReviewListingCell, { review: detailReview })
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Note globale :" }),
									" ",
									renderStars(detailReview.overall_rating),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-muted-foreground",
										children: [
											"(",
											detailReview.overall_rating,
											"/5)"
										]
									})
								]
							}),
							detailReview.communication_rating && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Communication :" }),
								" ",
								detailReview.communication_rating,
								"/5"
							] }),
							detailReview.reliability_rating && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Fiabilité :" }),
								" ",
								detailReview.reliability_rating,
								"/5"
							] }),
							detailReview.animal_care_rating && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Soin des animaux :" }),
								" ",
								detailReview.animal_care_rating,
								"/5"
							] }),
							detailReview.housing_respect_rating && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Respect du logement :" }),
								" ",
								detailReview.housing_respect_rating,
								"/5"
							] }),
							detailReview.welcome_rating && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Accueil :" }),
								" ",
								detailReview.welcome_rating,
								"/5"
							] }),
							detailReview.housing_condition_rating && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "État du logement :" }),
								" ",
								detailReview.housing_condition_rating,
								"/5"
							] }),
							detailReview.listing_accuracy_rating && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Fidélité annonce :" }),
								" ",
								detailReview.listing_accuracy_rating,
								"/5"
							] }),
							detailReview.instructions_clarity_rating && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Clarté instructions :" }),
								" ",
								detailReview.instructions_clarity_rating,
								"/5"
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Recommande :" }),
								" ",
								detailReview.would_recommend ? "Oui" : "Non"
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Commentaire :" }) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "bg-muted p-3 rounded-lg",
								children: detailReview.comment || "Aucun commentaire"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2 pt-2 border-t border-border",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: detailReview.published ? "outline" : "default",
									onClick: () => {
										togglePublished(detailReview);
										setDetailReview(null);
									},
									children: detailReview.published ? "Masquer" : "Publier"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "destructive",
									onClick: () => {
										setDeleteConfirm(detailReview);
										setDetailReview(null);
									},
									children: "Supprimer"
								})]
							})
						]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: !!hideConfirm,
				onOpenChange: (o) => !o && setHideConfirm(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Masquer cet avis ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, { children: hideConfirm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					"Avis de ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
						hideConfirm.reviewer?.first_name,
						" ",
						hideConfirm.reviewer?.last_name
					] }),
					" sur ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
						hideConfirm.reviewee?.first_name,
						" ",
						hideConfirm.reviewee?.last_name
					] }),
					" (",
					hideConfirm.overall_rating,
					"/5",
					"). ",
					"Il ne sera plus visible publiquement. Vous pourrez le ré-afficher."
				] }) })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
					disabled: !!busyId,
					children: "Annuler"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					disabled: !!busyId,
					onClick: (e) => {
						e.preventDefault();
						if (hideConfirm) performTogglePublished(hideConfirm);
					},
					children: busyId ? "Masquage…" : "Masquer"
				})] })] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: !!deleteConfirm,
				onOpenChange: (o) => !o && setDeleteConfirm(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Supprimer cet avis ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, { children: deleteConfirm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					"Avis de ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
						deleteConfirm.reviewer?.first_name,
						" ",
						deleteConfirm.reviewer?.last_name
					] }),
					" sur ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
						deleteConfirm.reviewee?.first_name,
						" ",
						deleteConfirm.reviewee?.last_name
					] }),
					".",
					" ",
					"Cette action est irréversible. Le commentaire sera remplacé par « [Supprimé par l'admin] »."
				] }) })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
					disabled: !!busyId,
					children: "Annuler"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					disabled: !!busyId,
					onClick: (e) => {
						e.preventDefault();
						if (deleteConfirm) deleteReview(deleteConfirm);
					},
					className: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
					children: busyId ? "Suppression…" : "Confirmer la suppression"
				})] })] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: !!validateConfirm,
				onOpenChange: (o) => !o && setValidateConfirm(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: validateConfirm?.field === "moderation_status" ? "Valider cet avis d'annulation ?" : "Valider cette réponse ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, { children: validateConfirm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					"Auteur : ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
						validateConfirm.review.reviewer?.first_name,
						" ",
						validateConfirm.review.reviewer?.last_name
					] }),
					".",
					validateConfirm.field === "moderation_status" ? " L'avis est validé et reste privé, consultable par l'équipe seule. La personne concernée reçoit un email qui le lui explique." : " La réponse est validée et son auteur reçoit un email."
				] }) })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
					disabled: !!busyId,
					children: "Annuler"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					disabled: !!busyId,
					onClick: (e) => {
						e.preventDefault();
						if (validateConfirm) handleModerationAction(validateConfirm.review, "valide", validateConfirm.field);
					},
					children: busyId ? "Validation…" : "Valider"
				})] })] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: !!rejectReasonModal,
				onOpenChange: (o) => {
					if (!o) {
						setRejectReasonModal(null);
						setRejectReason("");
					}
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: rejectReasonModal?.type === "review" ? "Refuser cet avis d'annulation" : "Refuser cette réponse" }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "La raison du refus sera envoyée par email à l'auteur."
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							value: rejectReason,
							onChange: (e) => setRejectReason(e.target.value),
							placeholder: "Raison du refus...",
							rows: 3
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => {
							setRejectReasonModal(null);
							setRejectReason("");
						},
						children: "Annuler"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "destructive",
						disabled: !rejectReason.trim() || !!busyId,
						onClick: () => {
							if (rejectReasonModal) handleModerationAction(rejectReasonModal.review, "refuse", rejectReasonModal.type === "review" ? "moderation_status" : "response_status");
						},
						children: busyId ? "Envoi…" : "Confirmer le refus"
					})] })
				] })
			})
		]
	});
};
//#endregion
export { MODERATION_LABELS, RESPONSE_LABELS, AdminReviews as default, reviewDirectionLabel, reviewListingRef, togglePublishedUpdate };
