import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as CircleCheck } from "../_libs/lucide-react38.mjs";
import { t as CirclePlay } from "../_libs/lucide-react39.mjs";
import { t as CircleX } from "../_libs/lucide-react43.mjs";
import { t as Clock } from "../_libs/lucide-react46.mjs";
import { t as Eye } from "../_libs/lucide-react63.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as MessageSquare } from "../_libs/lucide-react113.mjs";
import { t as Send } from "../_libs/lucide-react134.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { b as contactSubjectLabel } from "./labels-C8lv1-8x.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { i as LoadingState } from "./ui-Cbqex9Ey.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-C6V9g5Np.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { t as ConfirmDialog } from "./ConfirmDialog-Bw1PazPn.mjs";
import { t as logAdminAction } from "./adminJournal-BjyfBT48.mjs";
import { i as TooltipTrigger, n as TooltipContent, r as TooltipProvider, t as Tooltip } from "./tooltip-qyu3b7-h.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminContactMessages-Bhii9s5h.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var AdminContactMessages = () => {
	const [messages, setMessages] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [filter, setFilter] = (0, import_react.useState)("all");
	const [page, setPage] = (0, import_react.useState)(0);
	const [total, setTotal] = (0, import_react.useState)(0);
	const PAGE_SIZE = 20;
	const [viewModal, setViewModal] = (0, import_react.useState)({
		open: false,
		msg: null
	});
	const [adminNotes, setAdminNotes] = (0, import_react.useState)("");
	const [assignedTo, setAssignedTo] = (0, import_react.useState)("");
	const [replyText, setReplyText] = (0, import_react.useState)("");
	const [sendLoading, setSendLoading] = (0, import_react.useState)(false);
	const [loadError, setLoadError] = (0, import_react.useState)(null);
	const [statusCounts, setStatusCounts] = (0, import_react.useState)({});
	const fetchMessages = (0, import_react.useCallback)(async () => {
		setLoading(true);
		let query = supabase.from("contact_messages").select("*", { count: "exact" }).order("created_at", { ascending: false }).range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);
		if (filter !== "all") query = query.eq("status", filter);
		const { data, count, error } = await query;
		if (error) {
			console.error("[admin-contact] chargement", error);
			setLoadError(`Les messages n'ont pas pu être chargés : ${error.message}.`);
		} else {
			setLoadError(null);
			setMessages(data || []);
			setTotal(count || 0);
		}
		const statuses = [
			"new",
			"en_cours",
			"replied",
			"closed"
		];
		const results = await Promise.all(statuses.map((st) => supabase.from("contact_messages").select("id", {
			count: "exact",
			head: true
		}).eq("status", st)));
		const counts = {};
		results.forEach((r, i) => {
			counts[statuses[i]] = r.error ? null : r.count ?? 0;
		});
		setStatusCounts(counts);
		setLoading(false);
	}, [filter, page]);
	(0, import_react.useEffect)(() => {
		fetchMessages();
	}, [fetchMessages]);
	const updateStatus = async (id, status, notes) => {
		const update = { status };
		if (status === "closed") update.resolved_at = (/* @__PURE__ */ new Date()).toISOString();
		if (notes !== void 0) update.admin_notes = notes;
		const { error } = await supabase.from("contact_messages").update(update).eq("id", id);
		if (error) {
			toast.error(`Mise à jour impossible : ${error.message}`);
			return;
		}
		const { ok } = await logAdminAction({
			action: `contact_message_${status}`,
			targetType: "contact_message",
			targetId: id
		});
		if (ok) toast.success("Statut mis à jour");
		else toast.warning("Statut mis à jour, journal à compléter.");
		fetchMessages();
		window.dispatchEvent(new Event("admin-badges-refresh"));
	};
	const handleView = async (msg) => {
		setViewModal({
			open: true,
			msg
		});
		setAdminNotes(msg.admin_notes || "");
		setAssignedTo(msg.assigned_to || "");
		setReplyText("");
	};
	const handleSaveNote = async () => {
		if (!viewModal.msg) return;
		const { error } = await supabase.from("contact_messages").update({ admin_notes: adminNotes.trim() || null }).eq("id", viewModal.msg.id);
		if (error) {
			toast.error(`Note non enregistrée : ${error.message}`);
			return;
		}
		toast.success("Note interne enregistrée");
		setViewModal((v) => ({
			...v,
			msg: v.msg ? {
				...v.msg,
				admin_notes: adminNotes.trim() || null
			} : v.msg
		}));
		fetchMessages();
	};
	const handleSaveAssignment = async () => {
		if (!viewModal.msg) return;
		const value = assignedTo.trim() || null;
		const { error } = await supabase.from("contact_messages").update({ assigned_to: value }).eq("id", viewModal.msg.id);
		if (error) {
			toast.error(`Assignation impossible : ${error.message}`);
			return;
		}
		toast.success("Assignation sauvegardée");
		fetchMessages();
	};
	const handleSendReply = async () => {
		if (!viewModal.msg || !replyText.trim() || sendLoading) return;
		setSendLoading(true);
		const msg = viewModal.msg;
		const firstName = msg.name?.split(" ")[0]?.trim() || "";
		try {
			const { error: emailError } = await supabase.functions.invoke("send-transactional-email", { body: {
				templateName: "contact-reply",
				recipientEmail: msg.email,
				idempotencyKey: `contact-reply-${msg.id}-${Date.now()}`,
				templateData: {
					firstName,
					originalMessage: msg.message ?? "",
					replyBody: replyText.trim(),
					subject: `Re: ${msg.subject?.trim() || "Votre message à Guardiens"}`
				}
			} });
			if (emailError) throw emailError;
			const replyLog = `[Réponse envoyée le ${(/* @__PURE__ */ new Date()).toLocaleString("fr-FR")}]\n${replyText.trim()}`;
			const { error: dbError } = await supabase.from("contact_messages").update({
				status: "replied",
				admin_notes: adminNotes?.trim() ? `${adminNotes.trim()}\n\n${replyLog}` : replyLog,
				resolved_at: (/* @__PURE__ */ new Date()).toISOString()
			}).eq("id", msg.id);
			if (dbError) throw dbError;
			toast.success("Réponse envoyée", {
				description: `Email envoyé à ${msg.email}`,
				duration: 3e3
			});
			setViewModal({
				open: false,
				msg: null
			});
			fetchMessages();
			window.dispatchEvent(new Event("admin-badges-refresh"));
		} catch {
			toast.error("Erreur d'envoi", {
				description: "L'email n'est pas parti. Réessayez dans un instant.",
				duration: 5e3
			});
		} finally {
			setSendLoading(false);
		}
	};
	const handleMarkReplied = async () => {
		if (!viewModal.msg) return;
		try {
			const { error } = await supabase.from("contact_messages").update({
				status: "replied",
				admin_notes: adminNotes?.trim() || null,
				resolved_at: (/* @__PURE__ */ new Date()).toISOString()
			}).eq("id", viewModal.msg.id);
			if (error) throw error;
			toast.success("Marqué comme répondu", {
				description: "Aucun email envoyé.",
				duration: 2e3
			});
			setViewModal({
				open: false,
				msg: null
			});
			fetchMessages();
			window.dispatchEvent(new Event("admin-badges-refresh"));
		} catch {
			toast.error("Erreur", {
				description: "Le statut n'a pas été mis à jour. Réessayez dans un instant.",
				duration: 5e3
			});
		}
	};
	const statusBadge = (status) => {
		switch (status) {
			case "new": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
				className: "bg-warning-soft text-warning-foreground border-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-3 w-3 mr-1" }), "Nouveau"]
			});
			case "en_cours": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
				variant: "secondary",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CirclePlay, { className: "h-3 w-3 mr-1" }), "En cours"]
			});
			case "replied": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
				className: "bg-success-soft text-success border-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3 w-3 mr-1" }), "Répondu"]
			});
			case "closed": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
				className: "bg-muted text-muted-foreground border-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-3 w-3 mr-1" }), "Fermé"]
			});
			default: return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
				variant: "outline",
				children: status
			});
		}
	};
	const isOverdue = (msg) => {
		if (!msg.created_at) return false;
		if (msg.status !== "new" && msg.status !== "en_cours") return false;
		return Date.now() - new Date(msg.created_at).getTime() > 1728e5;
	};
	const totalPages = Math.ceil(total / PAGE_SIZE);
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoadingState, {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
				title: "Messages contact",
				description: "Messages reçus par le formulaire de contact du site."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap items-center justify-end",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: [
						"all",
						"new",
						"en_cours",
						"replied",
						"closed"
					].map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: filter === f ? "default" : "outline",
						onClick: () => {
							setFilter(f);
							setPage(0);
						},
						children: {
							all: "Tous",
							new: "Nouveaux",
							en_cours: "En cours",
							replied: "Répondus",
							closed: "Fermés"
						}[f]
					}, f))
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 sm:grid-cols-4 gap-4",
				children: [
					{
						label: "Nouveaux",
						icon: Clock,
						filter: "new"
					},
					{
						label: "En cours",
						icon: CirclePlay,
						filter: "en_cours"
					},
					{
						label: "Répondus",
						icon: CircleCheck,
						filter: "replied"
					},
					{
						label: "Fermés",
						icon: CircleX,
						filter: "closed"
					}
				].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
					className: "cursor-pointer hover:shadow-sm transition-shadow",
					onClick: () => {
						setFilter(s.filter);
						setPage(0);
					},
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "p-3 flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(s.icon, { className: "h-4 w-4 text-muted-foreground" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm font-medium",
								children: s.label
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-auto text-lg font-semibold tabular-nums",
								title: statusCounts[s.filter] == null ? "Compteur indisponible" : void 0,
								children: statusCounts[s.filter] == null ? "?" : statusCounts[s.filter]
							})
						]
					})
				}, s.label))
			}),
			loadError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "text-sm text-destructive py-6 text-center",
				children: loadError
			}) : messages.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "text-center py-12 text-muted-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "h-12 w-12 mx-auto mb-3 text-primary/40" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-medium",
					children: "Aucun message"
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-lg border bg-card",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Nom" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Email" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Sujet" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Date" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Statut" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Assigné" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-right",
						children: "Actions"
					})
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: messages.map((msg) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
					className: msg.status === "new" ? "font-medium" : "",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: msg.name }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "text-sm text-muted-foreground",
							children: msg.email
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "max-w-[200px] truncate",
							children: contactSubjectLabel(msg.subject)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "text-sm",
							children: format(new Date(msg.created_at), "d MMM yyyy HH:mm", { locale: fr })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5",
							children: [statusBadge(msg.status), isOverdue(msg) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TooltipProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tooltip, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TooltipTrigger, {
								asChild: true,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-4 w-4 text-warning shrink-0" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TooltipContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Sans réponse depuis plus de 48h" }) })] }) })]
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "text-sm text-muted-foreground",
							children: msg.assigned_to || "·"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-end gap-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									variant: "ghost",
									className: "h-8 gap-1 text-xs",
									onClick: () => handleView(msg),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-3.5 w-3.5" }), " Lire"]
								}),
								msg.status === "new" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									variant: "ghost",
									className: "h-8 gap-1 text-xs",
									onClick: () => updateStatus(msg.id, "en_cours"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CirclePlay, { className: "h-3.5 w-3.5" }), " Je m'en occupe"]
								}),
								msg.status !== "closed" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
									trigger: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										size: "sm",
										variant: "ghost",
										className: "h-8 gap-1 text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-3.5 w-3.5" }), " Clore"]
									}),
									title: "Clore ce message ?",
									description: `Le message de ${msg.name || "ce membre"} passe dans « Fermés ».`,
									confirmLabel: "Clore le message",
									onConfirm: () => updateStatus(msg.id, "closed")
								})
							]
						}) })
					]
				}, msg.id)) })] })
			}), totalPages > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted-foreground",
					children: [
						total,
						" message",
						total > 1 ? "s" : ""
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							disabled: page === 0,
							onClick: () => setPage((p) => p - 1),
							children: "Précédent"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-sm py-2 px-2",
							children: [
								page + 1,
								" / ",
								totalPages
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							disabled: page >= totalPages - 1,
							onClick: () => setPage((p) => p + 1),
							children: "Suivant"
						})
					]
				})]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: viewModal.open,
				onOpenChange: (o) => !o && setViewModal({
					open: false,
					msg: null
				}),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-xl p-0 gap-0 max-h-[95vh] sm:max-h-[85vh] flex flex-col overflow-hidden",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, {
						className: "px-6 pt-6 pb-3 shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: ["Message de ", viewModal.msg?.name] })
					}), viewModal.msg && (() => {
						const recipientFirstName = viewModal.msg.name?.split(" ")[0]?.trim() || null;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 overflow-y-auto min-h-0 px-6 pb-4 space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-muted-foreground",
											children: "Email :"
										}),
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
											href: `mailto:${viewModal.msg.email}`,
											className: "text-primary hover:underline",
											children: viewModal.msg.email
										})
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-muted-foreground",
											children: "Date :"
										}),
										" ",
										format(new Date(viewModal.msg.created_at), "d MMMM yyyy à HH:mm", { locale: fr })
									] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-medium text-muted-foreground uppercase mb-1",
									children: "Sujet"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-medium",
									children: contactSubjectLabel(viewModal.msg.subject)
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-medium text-muted-foreground uppercase mb-1",
									children: "Message"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "bg-muted rounded-lg p-4 text-sm whitespace-pre-wrap",
									children: viewModal.msg.message
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "border-t border-border my-4" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-xs font-semibold uppercase tracking-wide text-muted-foreground",
										children: "Assigné à"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											placeholder: "Nom de la personne assignée…",
											value: assignedTo,
											onChange: (e) => setAssignedTo(e.target.value),
											className: "text-sm"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "outline",
											onClick: handleSaveAssignment,
											children: "Sauver"
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-xs font-semibold uppercase tracking-wide text-muted-foreground",
											children: "Notes internes"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
											placeholder: "Notes internes ou actions effectuées...",
											value: adminNotes,
											onChange: (e) => setAdminNotes(e.target.value),
											className: "min-h-[72px] text-sm resize-none"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-muted-foreground",
												children: "Visible uniquement par l'équipe Guardiens, jamais envoyée."
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "sm",
												variant: "outline",
												onClick: handleSaveNote,
												children: "Enregistrer la note"
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "border-t border-border my-4" }),
								viewModal.msg.status !== "en_cours" && viewModal.msg.status !== "replied" && viewModal.msg.status !== "closed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									variant: "secondary",
									className: "gap-1",
									onClick: () => {
										updateStatus(viewModal.msg.id, "en_cours");
										setViewModal((v) => ({
											...v,
											msg: {
												...v.msg,
												status: "en_cours"
											}
										}));
									},
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CirclePlay, { className: "h-3.5 w-3.5" }), " Passer en cours"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "text-xs font-semibold uppercase tracking-wide text-muted-foreground",
											children: ["Répondre à ", viewModal.msg.name ?? viewModal.msg.email]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
											placeholder: recipientFirstName ? `Bonjour ${recipientFirstName}, merci pour votre message...` : "Bonjour, merci pour votre message...",
											value: replyText,
											onChange: (e) => setReplyText(e.target.value),
											className: "min-h-[100px] text-sm resize-none"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-muted-foreground",
											children: [
												"Sera envoyé à",
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-foreground font-medium",
													children: viewModal.msg.email
												}),
												" ",
												"depuis guardiens.fr"
											]
										})
									]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, {
							className: "px-6 py-4 border-t border-border bg-background gap-2 shrink-0 sm:justify-between",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									onClick: () => setViewModal({
										open: false,
										msg: null
									}),
									className: "flex-1",
									disabled: sendLoading,
									children: "Fermer"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									onClick: handleMarkReplied,
									disabled: sendLoading,
									className: "shrink-0 text-muted-foreground",
									title: "Marquer comme répondu sans envoyer d'email",
									children: "Marquer répondu"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									onClick: handleSendReply,
									disabled: !replyText.trim() || sendLoading,
									className: "flex-1",
									children: sendLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 mr-2 animate-spin" }), "Envoi…"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-4 h-4 mr-2" }), "Envoyer"] })
								})
							]
						})] });
					})()]
				})
			})
		]
	});
};
//#endregion
export { AdminContactMessages as default };
