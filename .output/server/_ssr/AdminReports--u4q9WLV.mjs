import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as ChevronLeft } from "../_libs/lucide-react33.mjs";
import { t as ChevronRight } from "../_libs/lucide-react34.mjs";
import { t as CircleCheckBig } from "../_libs/lucide-react37.mjs";
import { t as ExternalLink } from "../_libs/lucide-react61.mjs";
import { t as EyeOff } from "../_libs/lucide-react62.mjs";
import { t as Eye } from "../_libs/lucide-react63.mjs";
import { t as ShieldAlert } from "../_libs/lucide-react138.mjs";
import { t as StickyNote } from "../_libs/lucide-react148.mjs";
import { t as Trash2 } from "../_libs/lucide-react153.mjs";
import { t as TriangleAlert } from "../_libs/lucide-react156.mjs";
import { t as UserX } from "../_libs/lucide-react159.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { n as reportAdminReadError } from "./readError-XAr8jo_E.mjs";
import { g as adminLabel } from "./labels-C8lv1-8x.mjs";
import { i as LoadingState, n as ErrorState } from "./ui-Cbqex9Ey.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { n as refreshAdminBadges } from "./useAdminBadges-DmbGYpv9.mjs";
import { t as createSeqGuard } from "./requestSeq-CQvSq5Pr.mjs";
import { t as ModerationRuleSelect } from "./ModerationRuleSelect-DTAU_dhr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminReports--u4q9WLV.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var PAGE_SIZE = 50;
var reasonLabels = {
	inappropriate: "Contenu inapproprié",
	fake_profile: "Faux profil",
	harassment: "Harcèlement",
	fraud: "Annonce frauduleuse",
	other: "Autre"
};
var targetTypeLabels = {
	sit: "Annonce",
	user: "Profil",
	profile: "Profil",
	listing: "Annonce",
	review: "Avis",
	message: "Message",
	small_mission: "Entraide",
	mission_question: "Question d'entraide"
};
var DESTRUCTIVE_ACTIONS = ["suspend", "delete"];
var actionLabels = {
	warn: "Avertissement",
	hide: "Contenu masqué",
	suspend: "Compte suspendu",
	delete: "Contenu supprimé",
	none: "Aucune action, signalement non fondé"
};
/** Lot A9 : liens vers les vues admin, jamais vers les pages membres. */
function targetHref(targetType, targetId, conversationId) {
	switch (targetType) {
		case "user":
		case "profile": return `/admin/users?user=${targetId}`;
		case "sit":
		case "listing": return `/admin/listings?sit=${targetId}`;
		case "small_mission": return `/admin/small-missions?mission=${targetId}`;
		case "mission_question": return `/admin/small-missions`;
		case "review": return `/admin/reviews`;
		case "message": return conversationId ? `/admin/messages?conversation=${conversationId}` : `/admin/messages`;
		default: return null;
	}
}
var AdminReports = () => {
	const [reports, setReports] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [loadError, setLoadError] = (0, import_react.useState)(false);
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const [filterStatus, setFilterStatus] = (0, import_react.useState)("pending");
	const [page, setPage] = (0, import_react.useState)(0);
	const [total, setTotal] = (0, import_react.useState)(0);
	const [reporters, setReporters] = (0, import_react.useState)({});
	const [noteModal, setNoteModal] = (0, import_react.useState)({
		open: false,
		reportId: "",
		note: ""
	});
	const [memberMessage, setMemberMessage] = (0, import_react.useState)("");
	const [ruleId, setRuleId] = (0, import_react.useState)("");
	const [facts, setFacts] = (0, import_react.useState)("");
	const [msgConversations, setMsgConversations] = (0, import_react.useState)({});
	const [actionModal, setActionModal] = (0, import_react.useState)({
		open: false,
		reportId: "",
		action: ""
	});
	const [confirmDestructive, setConfirmDestructive] = (0, import_react.useState)({
		open: false,
		action: null
	});
	const reportsSeq = (0, import_react.useRef)(createSeqGuard());
	const fetchReports = (0, import_react.useCallback)(async () => {
		const token = reportsSeq.current.next();
		setLoading(true);
		const from = page * PAGE_SIZE;
		const to = from + PAGE_SIZE - 1;
		let query = supabase.from("reports").select("*", { count: "exact" }).order("status", { ascending: true }).order("created_at", { ascending: true }).order("id", { ascending: true });
		if (filterStatus === "pending") query = query.in("status", ["new", "in_progress"]);
		else if (filterStatus !== "all") query = query.eq("status", filterStatus);
		const { data, error, count } = await query.range(from, to);
		if (!reportsSeq.current.isCurrent(token)) return;
		if (error) {
			reportAdminReadError("Signalements : liste", error);
			setReports([]);
			setLoadError(true);
		} else {
			setLoadError(false);
			setReports(data || []);
			setTotal(count ?? 0);
		}
		setLoading(false);
	}, [filterStatus, page]);
	(0, import_react.useEffect)(() => {
		fetchReports();
	}, [fetchReports]);
	(0, import_react.useEffect)(() => {
		if (!reports.length) return;
		const ids = [...new Set(reports.map((r) => r.reporter_id))];
		supabase.from("profiles").select("id, first_name, last_name, avatar_url").in("id", ids).then(({ data }) => {
			const map = {};
			data?.forEach((p) => {
				map[p.id] = {
					name: `${p.first_name || ""} ${p.last_name || ""}`.trim(),
					avatar: p.avatar_url
				};
			});
			setReporters(map);
		});
	}, [reports]);
	(0, import_react.useEffect)(() => {
		const ids = reports.filter((r) => r.target_type === "message" && r.target_id).map((r) => r.target_id);
		if (!ids.length) return;
		supabase.from("messages").select("id, conversation_id").in("id", ids).then(({ data, error }) => {
			if (error) {
				console.error("reports message conversations", error);
				return;
			}
			const map = {};
			(data || []).forEach((m) => {
				if (m.conversation_id) map[m.id] = m.conversation_id;
			});
			setMsgConversations(map);
		});
	}, [reports]);
	const markInProgress = async (id) => {
		const { error } = await supabase.from("reports").update({ status: "in_progress" }).eq("id", id);
		if (error) {
			toast.error(`Prise en charge impossible : ${error.message}`);
			return;
		}
		toast.success("Signalement pris en charge");
		fetchReports();
		refreshAdminBadges();
	};
	const currentReport = reports.find((r) => r.id === actionModal.reportId);
	const currentTargetLabel = currentReport ? `${targetTypeLabels[currentReport.target_type] || "Contenu"}, motif « ${reasonLabels[currentReport.reason] || "Autre"} »` : "";
	const executeAction = async () => {
		if (!actionModal.reportId || !actionModal.action) return;
		setSubmitting(true);
		try {
			const { data, error } = await supabase.functions.invoke("admin-moderate-report", { body: {
				report_id: actionModal.reportId,
				action: actionModal.action,
				admin_note: currentReport?.admin_notes || void 0,
				member_message: memberMessage.trim() || void 0,
				rule_id: actionModal.action !== "none" ? ruleId || void 0 : void 0,
				facts: actionModal.action !== "none" ? facts.trim() || void 0 : void 0
			} });
			if (error) throw error;
			if (data?.error) throw new Error(data.error);
			toast.success(`${actionLabels[actionModal.action] || "Décision"} : signalement clos`);
			setMemberMessage("");
			setRuleId("");
			setFacts("");
			setActionModal({
				open: false,
				reportId: "",
				action: ""
			});
			setConfirmDestructive({
				open: false,
				action: null
			});
			fetchReports();
			refreshAdminBadges();
		} catch (e) {
			console.error("admin-moderate-report failed", e);
			toast.error(`Échec : ${e?.message || "erreur serveur"}`);
		} finally {
			setSubmitting(false);
		}
	};
	const onConfirmClick = () => {
		if (!actionModal.action) return;
		if (DESTRUCTIVE_ACTIONS.includes(actionModal.action)) setConfirmDestructive({
			open: true,
			action: actionModal.action
		});
		else executeAction();
	};
	const saveNote = async () => {
		const { error } = await supabase.from("reports").update({ admin_notes: noteModal.note }).eq("id", noteModal.reportId);
		if (error) {
			toast.error(`Note non enregistrée : ${error.message}`);
			return;
		}
		toast.success("Note interne enregistrée");
		fetchReports();
		setNoteModal({
			open: false,
			reportId: "",
			note: ""
		});
	};
	const [newCount, setNewCount] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		supabase.from("reports").select("id", {
			count: "exact",
			head: true
		}).eq("status", "new").then(({ count }) => setNewCount(count ?? 0));
	}, [reports]);
	const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
	const statusBadge = (status) => {
		if (status === "new") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
			variant: "destructive",
			children: "Nouveau"
		});
		if (status === "in_progress") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
			variant: "secondary",
			children: "En cours"
		});
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
			variant: "default",
			children: "Traité"
		});
	};
	if (loading && reports.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "text-muted-foreground py-8 text-center",
		children: "Chargement…"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
				title: "Signalements",
				description: "Signalements de membres, d'annonces et de messages.",
				actions: newCount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
					variant: "destructive",
					children: [
						newCount,
						" nouveau",
						newCount > 1 ? "x" : ""
					]
				}) : void 0
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
				value: filterStatus,
				onValueChange: (v) => {
					setFilterStatus(v);
					setPage(0);
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
					className: "w-[180px]",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
						value: "pending",
						children: "Non traités"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
						value: "new",
						children: "Nouveaux"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
						value: "in_progress",
						children: "En cours"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
						value: "resolved",
						children: "Traités"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
						value: "all",
						children: "Tous"
					})
				] })]
			}),
			loadError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {
				detail: "Les signalements n'ont pas pu être lus.",
				onRetry: () => void fetchReports()
			}) : loading && reports.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoadingState, {}) : reports.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "text-center py-12 text-muted-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "h-12 w-12 mx-auto mb-3 text-primary/40" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-medium",
					children: "Aucun signalement"
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-4",
				children: reports.map((report) => {
					const reporter = reporters[report.reporter_id];
					const href = targetHref(report.target_type, report.target_id, msgConversations[report.target_id]);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "p-5 space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "p-2 rounded-lg bg-destructive/10",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-5 w-5 text-destructive" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 mb-0.5 flex-wrap",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
													variant: "outline",
													className: "text-xs",
													children: targetTypeLabels[report.target_type] || "Contenu"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-sm font-medium",
													children: reasonLabels[report.reason] || adminLabel(report.reason)
												}),
												href && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
													href,
													className: "inline-flex items-center gap-1 text-xs text-primary hover:underline",
													children: ["Voir la cible ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-3 w-3" })]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-muted-foreground",
											children: [
												"Signalé par ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-medium",
													children: reporter?.name || "Inconnu"
												}),
												" · ",
												format(new Date(report.created_at), "d MMM yyyy à HH:mm", { locale: fr })
											]
										}),
										report.action_taken && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-muted-foreground mt-0.5",
											children: ["Décision : ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-medium",
												children: actionLabels[report.action_taken] || "Décision enregistrée"
											})]
										})
									] })]
								}), statusBadge(report.status)]
							}),
							report.details && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm bg-muted/50 p-3 rounded-lg",
								children: report.details
							}),
							report.admin_notes && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs bg-warning-soft p-2 rounded-lg border border-warning-border",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium",
										children: "Note interne (jamais envoyée) :"
									}),
									" ",
									report.admin_notes
								]
							}),
							report.member_message && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs bg-muted/50 p-2 rounded-lg border border-border",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium",
										children: "Message envoyé au membre :"
									}),
									" ",
									report.member_message
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 pt-2 border-t border-border flex-wrap",
								children: [
									report.status === "new" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										size: "sm",
										variant: "outline",
										className: "gap-1.5",
										onClick: () => markInProgress(report.id),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-3.5 w-3.5" }), " Prendre en charge"]
									}),
									report.status !== "resolved" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										size: "sm",
										className: "gap-1.5",
										onClick: () => {
											setMemberMessage("");
											setActionModal({
												open: true,
												reportId: report.id,
												action: ""
											});
										},
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheckBig, { className: "h-3.5 w-3.5" }), " Prendre une action"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										size: "sm",
										variant: "ghost",
										className: "gap-1.5",
										onClick: () => setNoteModal({
											open: true,
											reportId: report.id,
											note: report.admin_notes || ""
										}),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StickyNote, { className: "h-3.5 w-3.5" }), " Note interne"]
									})
								]
							})
						]
					}) }, report.id);
				})
			}),
			totalPages > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted-foreground",
					children: [
						total,
						" signalement",
						total > 1 ? "s" : "",
						" · page ",
						page + 1,
						"/",
						totalPages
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
						disabled: page >= totalPages - 1 || loading,
						onClick: () => setPage((p) => p + 1),
						children: ["Suivant ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-4 w-4 ml-1" })]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: actionModal.open,
				onOpenChange: (o) => !o && !submitting && setActionModal({
					open: false,
					reportId: "",
					action: ""
				}),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Prendre une action" }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-2",
						children: [
							{
								key: "warn",
								label: "Avertir l'utilisateur",
								icon: TriangleAlert
							},
							{
								key: "hide",
								label: "Masquer le contenu",
								icon: EyeOff
							},
							{
								key: "suspend",
								label: "Suspendre le compte",
								icon: UserX
							},
							{
								key: "delete",
								label: "Supprimer le contenu",
								icon: Trash2
							},
							{
								key: "none",
								label: "Aucune action (non fondé)",
								icon: CircleCheckBig
							}
						].map(({ key, label, icon: Icon }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: actionModal.action === key ? "default" : "outline",
							className: "w-full justify-start gap-2",
							onClick: () => setActionModal((s) => ({
								...s,
								action: key
							})),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-4 w-4" }),
								" ",
								label
							]
						}, key))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "report-member-message",
								className: "text-sm font-medium",
								children: "Message au membre (envoyé par email)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								id: "report-member-message",
								value: memberMessage,
								onChange: (e) => setMemberMessage(e.target.value),
								rows: 3,
								maxLength: 2e3,
								placeholder: "Expliquez la décision au membre concerné et au signaleur."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: "La note interne reste dans l'espace admin."
							})
						]
					}),
					actionModal.action && actionModal.action !== "none" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "report-rule",
								className: "text-sm font-medium",
								children: "Règle appliquée (envoyée au membre)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModerationRuleSelect, {
								id: "report-rule",
								value: ruleId,
								onChange: setRuleId,
								disabled: submitting
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "report-facts",
								className: "text-sm font-medium",
								children: "Faits retenus, en une phrase (envoyés au membre)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								id: "report-facts",
								value: facts,
								onChange: (e) => setFacts(e.target.value),
								rows: 2,
								maxLength: 500,
								disabled: submitting,
								placeholder: "Par exemple : l'annonce indiquait un tarif à la nuit."
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						disabled: submitting,
						onClick: () => setActionModal({
							open: false,
							reportId: "",
							action: ""
						}),
						children: "Annuler"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: onConfirmClick,
						disabled: !actionModal.action || submitting || actionModal.action !== "none" && (!ruleId || !facts.trim()),
						children: submitting ? "En cours…" : "Confirmer"
					})] })
				] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: confirmDestructive.open,
				onOpenChange: (o) => !o && !submitting && setConfirmDestructive({
					open: false,
					action: null
				}),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: confirmDestructive.action === "suspend" ? "Suspendre ce compte ?" : "Supprimer ce contenu ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, { children: [confirmDestructive.action === "suspend" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					"Suspension réversible depuis la fiche membre, sur : ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: currentTargetLabel }),
					".",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {})
				] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					"Action irréversible sur : ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: currentTargetLabel }),
					".",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {})
				] }), "Confirmez-vous\xA0?"] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
					disabled: submitting,
					children: "Annuler"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					onClick: (e) => {
						e.preventDefault();
						executeAction();
					},
					disabled: submitting,
					className: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
					children: submitting ? "En cours…" : "Confirmer"
				})] })] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: noteModal.open,
				onOpenChange: (o) => !o && setNoteModal({
					open: false,
					reportId: "",
					note: ""
				}),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Note interne (jamais envoyée)" }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						value: noteModal.note,
						onChange: (e) => setNoteModal((s) => ({
							...s,
							note: e.target.value
						})),
						rows: 4,
						placeholder: "Note admin…"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => setNoteModal({
							open: false,
							reportId: "",
							note: ""
						}),
						children: "Annuler"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: saveNote,
						children: "Enregistrer"
					})] })
				] })
			})
		]
	});
};
//#endregion
export { AdminReports as default, targetHref };
