import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { r as Navigate } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as CircleCheck } from "../_libs/lucide-react38.mjs";
import { t as CircleX } from "../_libs/lucide-react43.mjs";
import { t as Clock } from "../_libs/lucide-react46.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { n as reportAdminReadError } from "./readError-XAr8jo_E.mjs";
import { g as adminLabel } from "./labels-C8lv1-8x.mjs";
import { n as ErrorState } from "./ui-Cbqex9Ey.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-Bj_w_qst.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { t as ConfirmDialog } from "./ConfirmDialog-Bw1PazPn.mjs";
import { n as refreshAdminBadges } from "./useAdminBadges-DmbGYpv9.mjs";
import { t as useAdmin } from "./useAdmin-Ce4K94I0.mjs";
import { t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
import { t as StarRating } from "./StarRating-2SWAYTVT.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminReviewDisputes-CeZxCAsu.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var CATEGORY_LABELS = {
	faux: "Avis manifestement faux",
	diffamation: "Diffamation / injures",
	inapproprie: "Contenu inapproprié",
	erreur_identite: "Erreur d'identité",
	autre: "Autre"
};
var STATUS_META = {
	pending: {
		label: "En attente",
		icon: Clock,
		cls: "bg-warning/10 text-warning border-warning/20"
	},
	accepted: {
		label: "Acceptée",
		icon: CircleCheck,
		cls: "bg-success/10 text-success border-success/20"
	},
	rejected: {
		label: "Refusée",
		icon: CircleX,
		cls: "bg-muted text-muted-foreground border-border"
	}
};
var AdminReviewDisputes = () => {
	const { isAdmin, loading: adminLoading } = useAdmin();
	const [disputes, setDisputes] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [loadError, setLoadError] = (0, import_react.useState)(false);
	const [tab, setTab] = (0, import_react.useState)("pending");
	const [resolveTarget, setResolveTarget] = (0, import_react.useState)(null);
	const [adminNote, setAdminNote] = (0, import_react.useState)("");
	const [memberMessage, setMemberMessage] = (0, import_react.useState)("");
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const load = async () => {
		setLoading(true);
		const { data: dispData, error } = await supabase.from("review_disputes").select("*").order("created_at", { ascending: false });
		if (error) {
			reportAdminReadError("Contestations : liste", error);
			setLoadError(true);
			setLoading(false);
			return;
		}
		const reviewIds = [...new Set((dispData || []).map((d) => d.review_id))];
		const userIds = [...new Set((dispData || []).map((d) => d.disputer_id))];
		const [revRes, profRes] = await Promise.all([reviewIds.length ? supabase.from("reviews").select("*").in("id", reviewIds) : Promise.resolve({ data: [] }), userIds.length ? supabase.from("public_profiles").select("id, first_name, avatar_url").in("id", userIds) : Promise.resolve({ data: [] })]);
		if (revRes.error) {
			reportAdminReadError("Contestations : avis", revRes.error);
			setLoadError(true);
			setLoading(false);
			return;
		}
		setLoadError(false);
		const reviewMap = new Map((revRes.data || []).map((r) => [r.id, r]));
		const profMap = new Map((profRes.data || []).map((p) => [p.id, p]));
		const reviewerIds = [...new Set((revRes.data || []).map((r) => r.reviewer_id).filter(Boolean))];
		const { data: reviewerProfs } = reviewerIds.length ? await supabase.from("public_profiles").select("id, first_name, avatar_url").in("id", reviewerIds) : { data: [] };
		const reviewerMap = new Map((reviewerProfs || []).map((p) => [p.id, p]));
		const enriched = (dispData || []).map((d) => {
			const rev = reviewMap.get(d.review_id);
			return {
				...d,
				review: rev,
				disputer: profMap.get(d.disputer_id),
				reviewer: rev ? reviewerMap.get(rev.reviewer_id) : void 0
			};
		});
		setDisputes(enriched);
		setLoading(false);
	};
	(0, import_react.useEffect)(() => {
		if (isAdmin) load();
	}, [isAdmin]);
	const handleResolve = async () => {
		if (!resolveTarget) return;
		setSubmitting(true);
		const { error } = await supabase.rpc("resolve_review_dispute_v2", {
			p_dispute_id: resolveTarget.dispute.id,
			p_decision: resolveTarget.action,
			p_admin_note: adminNote.trim() || void 0,
			p_member_message: memberMessage.trim() || void 0
		});
		setSubmitting(false);
		if (error) {
			toast.error(error.message || "Erreur lors de la résolution");
			return;
		}
		refreshAdminBadges();
		try {
			const disputerId = resolveTarget.dispute.disputer_id;
			const { data: recipientEmail } = await supabase.rpc("admin_get_user_email", { p_user_id: disputerId });
			if (recipientEmail) await supabase.functions.invoke("send-transactional-email", { body: {
				templateName: "dispute-resolved",
				recipientEmail,
				idempotencyKey: `dispute-resolved-${resolveTarget.dispute.id}-${resolveTarget.action}`,
				templateData: {
					firstName: resolveTarget.dispute.disputer?.first_name || void 0,
					decision: resolveTarget.action,
					category: resolveTarget.dispute.category,
					memberMessage: memberMessage.trim() || void 0
				}
			} });
		} catch (e) {
			console.error("[dispute-resolved] email send failed", e);
		}
		toast.success(resolveTarget.action === "accepted" ? "Contestation acceptée : l'avis est retiré du profil" : "Contestation refusée : l'avis reste en ligne");
		setResolveTarget(null);
		setAdminNote("");
		setMemberMessage("");
		load();
	};
	if (adminLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "p-8 flex justify-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-6 w-6 animate-spin text-muted-foreground" })
	});
	if (!isAdmin) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
		to: "/dashboard",
		replace: true
	});
	const filtered = disputes.filter((d) => d.status === tab);
	const counts = {
		pending: disputes.filter((d) => d.status === "pending").length,
		accepted: disputes.filter((d) => d.status === "accepted").length,
		rejected: disputes.filter((d) => d.status === "rejected").length
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Head, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("title", { children: "Contestations d'avis, Admin Guardiens" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex,nofollow"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
				title: "Contestations",
				description: "Examinez les demandes de retrait d'avis soumises par les membres."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
				value: tab,
				onValueChange: (v) => setTab(v),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
					className: "grid w-full grid-cols-3 mb-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "pending",
							children: [
								"En attente (",
								loadError ? "?" : counts.pending,
								")"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "accepted",
							children: [
								"Acceptées (",
								loadError ? "?" : counts.accepted,
								")"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "rejected",
							children: [
								"Refusées (",
								loadError ? "?" : counts.rejected,
								")"
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: tab,
					children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex justify-center py-12",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-6 w-6 animate-spin text-muted-foreground" })
					}) : loadError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {
						detail: "Les contestations n'ont pas pu être lues.",
						onRetry: () => void load()
					}) : filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-xl border border-border bg-card p-8 text-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted-foreground",
							children: [
								"Aucune contestation ",
								STATUS_META[tab].label.toLowerCase(),
								"."
							]
						})
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-4",
						children: filtered.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DisputeCard, {
							dispute: d,
							onResolve: (action) => {
								setAdminNote(d.admin_note || "");
								setMemberMessage("");
								setResolveTarget({
									dispute: d,
									action
								});
							}
						}, d.id))
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: !!resolveTarget,
				onOpenChange: (o) => !o && setResolveTarget(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "sm:max-w-md",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: resolveTarget?.action === "accepted" ? "Accepter la contestation" : "Refuser la contestation" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: resolveTarget?.action === "accepted" ? "L'avis est retiré du profil public dès la confirmation. Le membre reçoit une notification et un email." : "L'avis reste en ligne. Le membre reçoit une notification et un email." })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "py-2 space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "dispute-member-message",
								className: "text-sm font-medium mb-1.5 block",
								children: "Message au membre (envoyé par email)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								id: "dispute-member-message",
								placeholder: "Le texte que le membre lira dans l'email.",
								value: memberMessage,
								onChange: (e) => setMemberMessage(e.target.value),
								rows: 3,
								maxLength: 2e3,
								className: "resize-none"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "dispute-admin-note",
								className: "text-sm font-medium mb-1.5 block",
								children: "Note interne (jamais envoyée)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								id: "dispute-admin-note",
								placeholder: "Justification, contexte ou décision motivée…",
								value: adminNote,
								onChange: (e) => setAdminNote(e.target.value),
								rows: 4,
								className: "resize-none"
							})] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, {
							className: "gap-2 sm:gap-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								onClick: () => setResolveTarget(null),
								disabled: submitting,
								children: "Annuler"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								onClick: handleResolve,
								disabled: submitting,
								variant: resolveTarget?.action === "accepted" ? "default" : "destructive",
								children: [submitting && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-2 h-4 w-4 animate-spin" }), resolveTarget?.action === "accepted" ? "Confirmer l'acceptation" : "Confirmer le refus"]
							})]
						})
					]
				})
			})
		]
	});
};
var DisputeCard = ({ dispute, onResolve }) => {
	const meta = STATUS_META[dispute.status];
	const StatusIcon = meta.icon;
	const r = dispute.review;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border border-border bg-card overflow-hidden",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between gap-3 px-4 py-3 border-b border-border bg-muted/30",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-center gap-2 text-xs text-muted-foreground",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Soumise le ", format(new Date(dispute.created_at), "d MMM yyyy 'à' HH:mm", { locale: fr })] })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: `inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full border ${meta.cls}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusIcon, { className: "h-3 w-3" }), meta.label]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "p-4 space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [dispute.disputer?.avatar_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: avatarImageUrl(dispute.disputer.avatar_url, 36),
						alt: "",
						className: "w-9 h-9 rounded-full object-cover"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-9 h-9 rounded-full bg-muted flex items-center justify-center text-sm font-bold text-muted-foreground",
						children: (dispute.disputer?.first_name || "?").charAt(0).toUpperCase()
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm font-medium text-foreground",
							children: [dispute.disputer?.first_name || "Membre", " conteste un avis reçu"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: ["Motif : ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium text-foreground",
								children: CATEGORY_LABELS[dispute.category] || adminLabel(dispute.category)
							})]
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-md bg-muted/40 p-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] uppercase tracking-wide text-muted-foreground font-semibold mb-1",
						children: "Explication du membre"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-foreground/90 whitespace-pre-line",
						children: dispute.reason
					})]
				}),
				r ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-md border border-border p-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-3 mb-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [dispute.reviewer?.avatar_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: avatarImageUrl(dispute.reviewer.avatar_url, 28),
									alt: "",
									className: "w-7 h-7 rounded-full object-cover"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-7 h-7 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground",
									children: (dispute.reviewer?.first_name || "?").charAt(0).toUpperCase()
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs font-medium text-foreground",
									children: ["Avis de ", dispute.reviewer?.first_name || "Membre"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-muted-foreground",
									children: [format(new Date(r.created_at), "d MMM yyyy", { locale: fr }), !r.published && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "ml-2 inline-flex items-center rounded-full bg-destructive/10 text-destructive px-1.5 py-0.5 text-[10px]",
										children: "Dépublié"
									})]
								})] })]
							}), r.overall_rating ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StarRating, {
								value: r.overall_rating,
								readonly: true,
								size: "sm"
							}) : null]
						}),
						r.cancellation_reason && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-foreground/80 italic",
							children: r.cancellation_reason
						}),
						r.comment && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-foreground/80 whitespace-pre-line",
							children: r.comment
						}),
						!r.comment && !r.cancellation_reason && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground italic",
							children: "Pas de commentaire écrit."
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground italic",
					children: "Avis introuvable (peut-être supprimé)."
				}),
				dispute.admin_note && dispute.status !== "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-md bg-primary/5 border border-primary/10 p-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] uppercase tracking-wide text-primary font-semibold mb-1",
							children: "Note interne admin"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-foreground/80 whitespace-pre-line",
							children: dispute.admin_note
						}),
						dispute.resolved_at && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] text-muted-foreground mt-1",
							children: ["Résolue le ", format(new Date(dispute.resolved_at), "d MMM yyyy 'à' HH:mm", { locale: fr })]
						})
					]
				}),
				dispute.status === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 pt-2 border-t border-border",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
						trigger: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							className: "gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" }), "Accepter & retirer l'avis"]
						}),
						title: "Accepter la contestation et retirer l'avis ?",
						description: "L'avis litigieux sera retiré du profil public et la contestation marquée comme acceptée. Cette action est définitive.",
						confirmLabel: "Accepter & retirer",
						destructive: true,
						onConfirm: () => onResolve("accepted")
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
						trigger: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							variant: "outline",
							className: "gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-4 w-4" }), "Refuser"]
						}),
						title: "Refuser cette contestation ?",
						description: "L'avis sera maintenu et la contestation marquée comme refusée. L'auteur de la contestation en sera informé.",
						confirmLabel: "Refuser la contestation",
						onConfirm: () => onResolve("rejected")
					})]
				})
			]
		})]
	});
};
//#endregion
export { AdminReviewDisputes as default };
