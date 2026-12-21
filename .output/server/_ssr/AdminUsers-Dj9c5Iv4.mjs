import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { r as useQueryClient } from "../_libs/tanstack__react-query2.mjs";
import { t as ChevronDown } from "../_libs/lucide-react32.mjs";
import { t as ChevronLeft } from "../_libs/lucide-react33.mjs";
import { t as ChevronRight } from "../_libs/lucide-react34.mjs";
import { t as Copy } from "../_libs/lucide-react50.mjs";
import { t as Download } from "../_libs/lucide-react57.mjs";
import { t as Ellipsis } from "../_libs/lucide-react60.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as MessageSquare } from "../_libs/lucide-react113.mjs";
import { t as Sparkles } from "../_libs/lucide-react143.mjs";
import { t as TriangleAlert } from "../_libs/lucide-react156.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { t as formatDistanceToNow } from "../_libs/date-fns19.mjs";
import { n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { n as reportAdminReadError, t as UNAVAILABLE_LABEL } from "./readError-XAr8jo_E.mjs";
import { C as fieldValue, _ as auditActionLabel, c as MISSION_RESPONSE_STATUS_LABELS, d as ROLE_LABELS, f as SIT_STATUS_LABELS, g as adminLabel, h as VERIFICATION_STATUS_LABELS, l as MISSION_STATUS_LABELS, o as EMPTY_FIELD_VALUE, r as APPLICATION_STATUS_LABELS, u as REPORT_STATUS_LABELS } from "./labels-C8lv1-8x.mjs";
import { t as fetchAllRows } from "./fetchAllRows-DXLshja5.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { i as LoadingState, n as ErrorState, t as EmptyState } from "./ui-Cbqex9Ey.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-C6V9g5Np.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { t as DEPT_NAMES } from "./departments-DVbRxmXx.mjs";
import { t as NOT_DELETED_FILTER } from "./useDashboardData-CuGXJXe2.mjs";
import { a as SheetHeader, i as SheetDescription, o as SheetTitle, r as SheetContent, t as Sheet } from "./sheet-DGgMQ8EH.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { n as getCountryName } from "./countries-C8eZLPvL.mjs";
import { t as createSeqGuard } from "./requestSeq-CQvSq5Pr.mjs";
import { n as downloadCsv, t as buildCsv } from "./csv-BM00pmrW.mjs";
import { a as DropdownMenuLabel, c as DropdownMenuSeparator, f as DropdownMenuTrigger, i as DropdownMenuItem, n as DropdownMenuContent, r as DropdownMenuGroup, t as DropdownMenu } from "./dropdown-menu-3_ZBhBD4.mjs";
import { n as AvatarFallback, r as AvatarImage, t as Avatar } from "./avatar-CNkpB1gL.mjs";
import { t as useIsMobile } from "./use-mobile-BHjt32rF.mjs";
import { n as CollapsibleContent, r as CollapsibleTrigger, t as Collapsible } from "./collapsible-CFDy3ouQ.mjs";
import { t as UrlFilterNotice } from "./UrlFilterNotice-JS6KBHEz.mjs";
import { t as WriteToMemberDialog } from "./WriteToMemberDialog-S5iPR8-R.mjs";
import { t as AccountMeasureDialog } from "./AccountMeasureDialog-D2MtN4hu.mjs";
import { a as adminDeptLabel, i as MEMBER_STATUS_FILTERS, n as DEFAULT_MEMBER_STATUS_FILTER, o as applyMemberStatusFilter, r as FRENCH_COUNTRY_CODES, t as ADMIN_EXTRA_DEPT_NAMES } from "./memberList-D3ejayRC.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminUsers-Dj9c5Iv4.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Écriture unique de la note interne (dialogue Note et panneau Fiche membre).
* Lot A13 : chaque enregistrement ajoute une ligne update_admin_note au
* journal d'audit, avec les 140 premiers caractères de la nouvelle note.
*/
async function saveAdminNote(userId, note) {
	const { error } = await supabase.from("profile_moderation").upsert({
		profile_id: userId,
		admin_notes: note
	}, { onConflict: "profile_id" });
	if (error) return { ok: false };
	const { data: authData } = await supabase.auth.getUser();
	const adminId = authData.user?.id ?? null;
	if (adminId) await supabase.from("admin_action_logs").insert({
		admin_id: adminId,
		action: "update_admin_note",
		target_type: "user",
		target_id: userId,
		note: note.slice(0, 140)
	});
	return { ok: true };
}
var NoteUserDialog = ({ open, note, onNoteChange, onClose, onSave }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
	open,
	onOpenChange: (o) => !o && onClose(),
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Note interne" }) }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
			placeholder: "Note visible uniquement par les admins…",
			value: note,
			onChange: (e) => onNoteChange(e.target.value),
			rows: 4
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			variant: "outline",
			onClick: onClose,
			children: "Annuler"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			onClick: onSave,
			children: "Enregistrer"
		})] })
	] })
});
var DeleteUserDialog = ({ open, userName, deleting, onClose, onConfirm }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
	open,
	onOpenChange: (o) => !o && onClose(),
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogTitle, {
		className: "flex items-center gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-5 w-5 text-destructive" }), "Suppression définitive"]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, { children: [
		"Le compte de ",
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: userName }),
		" est effacé selon la procédure RGPD : données personnelles anonymisées, fichiers supprimés, accusé de traitement envoyé, adresse bloquée, demande tracée dans les demandes RGPD. Les avis et conversations des autres membres restent en place, sous un nom anonyme. L'effacement attend la fin des gardes et candidatures en cours. Cette action est ",
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "irréversible" }),
		"."
	] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Annuler" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
		onClick: onConfirm,
		disabled: deleting,
		className: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
		children: deleting ? "Suppression…" : "Supprimer définitivement"
	})] })] })
});
/**
* Petit hook partagé pour la barre « Assistant IA » des messages 1:1 admin.
* Appelle l'edge function `admin-draft-mass-email` avec `format: 'message'`,
* gère loading, erreurs (402, 429) et remplace le contenu du textarea.
*/
function useMessageAiAssistant({ getBody, setBody }) {
	const [loading, setLoading] = (0, import_react.useState)(null);
	return {
		run: (0, import_react.useCallback)(async (action) => {
			const current = (getBody() || "").trim();
			if (!current) {
				toast.info("Écrivez d'abord quelques mots, l'IA les retravaillera");
				return;
			}
			setLoading(action);
			try {
				const { data, error } = await supabase.functions.invoke("admin-draft-mass-email", { body: {
					action,
					format: "message",
					body: current
				} });
				if (error) {
					const status = error.context?.status ?? error.status;
					if (status === 402) toast.error("Crédits IA épuisés");
					else if (status === 429) toast.error("Trop de requêtes, réessayez dans un instant");
					else toast.error("L'assistant IA n'a pas pu répondre");
					return;
				}
				const nextBody = typeof data?.body === "string" ? data.body : "";
				if (!nextBody.trim()) {
					toast.error("L'assistant IA n'a pas pu répondre");
					return;
				}
				setBody(nextBody);
			} catch {
				toast.error("L'assistant IA n'a pas pu répondre");
			} finally {
				setLoading(null);
			}
		}, [getBody, setBody]),
		loading,
		isLoading: loading !== null
	};
}
var SendMessageDialog = ({ state, sending, onChange, onClose, onSend }) => {
	const ai = useMessageAiAssistant({
		getBody: () => state.content,
		setBody: (next) => onChange({
			...state,
			content: next.slice(0, 5e3)
		})
	});
	const disabled = sending || ai.isLoading;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: state.open,
		onOpenChange: (o) => !o && !sending && onClose(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: [state.step === "edit" ? "Rédiger un message à " : "Prévisualisation, message à ", state.userName] }) }),
			state.step === "edit" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						placeholder: "Votre message…",
						value: state.content,
						onChange: (e) => onChange({
							...state,
							content: e.target.value
						}),
						rows: 6,
						maxLength: 5e3,
						disabled
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2 pt-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-xs text-muted-foreground inline-flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-3 w-3 text-primary" }), " Assistant IA :"]
						}), [
							{
								action: "warmer",
								label: "Reformuler"
							},
							{
								action: "proofread",
								label: "Corriger"
							},
							{
								action: "shorten",
								label: "Raccourcir"
							}
						].map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "button",
							size: "sm",
							variant: "outline",
							className: "h-7 text-xs",
							disabled,
							onClick: () => ai.run(b.action),
							children: [ai.loading === b.action ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-3 w-3 mr-1.5 animate-spin" }) : null, b.label]
						}, b.action))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between text-xs text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Le message sera envoyé en votre nom dans la messagerie de l'utilisateur." }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [state.content.length, "/5000"] })]
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-lg border bg-muted/40 p-4 whitespace-pre-wrap text-sm leading-relaxed",
					children: state.content || /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-muted-foreground italic",
						children: "Message vide"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-muted-foreground",
					children: [
						"Vérifiez le contenu, le ton et l'orthographe. Une fois envoyé, le message apparaîtra immédiatement dans la messagerie de ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: state.userName }),
						"."
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogFooter, {
				className: "gap-2 sm:gap-2",
				children: state.step === "edit" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: onClose,
					disabled: sending,
					children: "Annuler"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: () => onChange({
						...state,
						step: "preview"
					}),
					disabled: !state.content.trim() || ai.isLoading,
					children: "Prévisualiser →"
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: () => onChange({
						...state,
						step: "edit"
					}),
					disabled: sending,
					children: "← Modifier"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: onSend,
					disabled: sending || !state.content.trim(),
					children: sending ? "Envoi…" : "Confirmer & envoyer"
				})] })
			})
		] })
	});
};
var MessageHistoryDialog = ({ open, loading, items, onClose, onOpenConversation, onShowError }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
	open,
	onOpenChange: (o) => !o && onClose(),
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
		className: "max-w-2xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Historique de mes messages admin" }) }),
			loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground py-6 text-center",
				children: "Chargement…"
			}) : items.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground py-6 text-center",
				children: "Aucun message envoyé pour le moment."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "max-h-[60vh] overflow-y-auto space-y-3 pr-1",
				children: items.map((it) => {
					const failed = it.status === "failed";
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `rounded-lg border p-3 transition ${failed ? "bg-destructive/5 border-destructive/30" : "bg-card hover:bg-accent/40"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3 mb-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
									className: "h-8 w-8",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, { src: it.recipient_avatar || void 0 }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, {
										className: "text-xs",
										children: it.recipient_name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase()
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-medium text-sm truncate",
											children: it.recipient_name
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
											variant: failed ? "destructive" : "default",
											className: "shrink-0 text-[10px] px-1.5 py-0",
											children: failed ? "Échec" : "Envoyé"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs text-muted-foreground",
										title: new Date(it.created_at).toLocaleString("fr-FR"),
										children: [formatDistanceToNow(new Date(it.created_at), {
											addSuffix: true,
											locale: fr
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "ml-2 opacity-60",
											children: ["· ", new Date(it.created_at).toLocaleString("fr-FR", {
												dateStyle: "short",
												timeStyle: "short"
											})]
										})]
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground line-clamp-3 whitespace-pre-wrap",
								children: it.content || "(message vide)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-2 flex flex-wrap gap-2",
								children: failed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									variant: "outline",
									size: "sm",
									onClick: () => onShowError(it),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-3.5 w-3.5 mr-1.5" }), "Voir le détail de l'erreur"]
								}) : it.conversation_id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									variant: "ghost",
									size: "sm",
									onClick: () => onOpenConversation(it.conversation_id),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "h-3.5 w-3.5 mr-1.5" }), "Ouvrir la conversation"]
								}) : null
							})
						]
					}, it.id);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogFooter, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				onClick: onClose,
				children: "Fermer"
			}) })
		]
	})
});
var LastMessageDialog = ({ state, onClose, onOpenConversation }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
	open: state.open,
	onOpenChange: (o) => !o && onClose(),
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
		className: "max-w-xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: ["Dernier message envoyé à ", state.userName] }) }),
			state.loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground py-6 text-center",
				children: "Chargement…"
			}) : !state.content ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground py-6 text-center",
				children: "Aucun message admin envoyé à cet utilisateur pour le moment."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [state.sentAt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-muted-foreground",
					children: [
						"Envoyé ",
						formatDistanceToNow(new Date(state.sentAt), {
							addSuffix: true,
							locale: fr
						}),
						" · ",
						new Date(state.sentAt).toLocaleString("fr-FR", {
							dateStyle: "short",
							timeStyle: "short"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-lg border bg-muted/40 p-4 text-sm whitespace-pre-wrap max-h-[50vh] overflow-y-auto",
					children: state.content
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, {
				className: "gap-2 sm:gap-2",
				children: [state.conversationId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: () => onOpenConversation(state.conversationId),
					children: "Ouvrir la conversation"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: onClose,
					children: "Fermer"
				})]
			})
		]
	})
});
var ErrorDetailDialog = ({ state, onClose }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
	open: state.open,
	onOpenChange: (o) => !o && onClose(),
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
		className: "max-w-xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-5 w-5 text-destructive" }), "Détail de l'erreur d'envoi"]
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs uppercase tracking-wide text-muted-foreground mb-1",
						children: "Destinataire"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "font-medium",
						children: state.recipient
					})] }),
					state.sentAt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs uppercase tracking-wide text-muted-foreground mb-1",
						children: "Tentative"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: new Date(state.sentAt).toLocaleString("fr-FR", {
						dateStyle: "long",
						timeStyle: "short"
					}) })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs uppercase tracking-wide text-muted-foreground mb-1",
						children: "Erreur"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-destructive whitespace-pre-wrap break-words",
						children: state.error
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs uppercase tracking-wide text-muted-foreground mb-1",
						children: "Message tenté"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-lg border bg-muted/40 p-3 whitespace-pre-wrap max-h-48 overflow-y-auto",
						children: state.content || "(vide)"
					})] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogFooter, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				onClick: onClose,
				children: "Fermer"
			}) })
		]
	})
});
var ChangeRoleDialog = ({ open, onOpenChange, userId, userName, currentRole, onSuccess }) => {
	const [newRole, setNewRole] = (0, import_react.useState)(currentRole || "owner");
	const [loading, setLoading] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (currentRole) setNewRole(currentRole);
	}, [currentRole, open]);
	const handleSave = async () => {
		if (!userId) return;
		if (newRole === currentRole) {
			onOpenChange(false);
			return;
		}
		setLoading(true);
		try {
			const { error } = await supabase.rpc("change_user_role", {
				p_user_id: userId,
				p_new_role: newRole
			});
			if (error) throw error;
			toast.success(`Rôle de ${userName} mis à jour : ${newRole}`);
			onSuccess?.();
			onOpenChange(false);
		} catch (e) {
			toast.error(e?.message || "Erreur lors du changement de rôle");
		} finally {
			setLoading(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "sm:max-w-md",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Changer le rôle" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, { children: [
					userName,
					", rôle actuel : ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: currentRole || "·" })
				] })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "py-2 space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "role",
							children: "Nouveau rôle"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: newRole,
							onValueChange: (v) => setNewRole(v),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
								id: "role",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "owner",
									children: "Propriétaire"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "sitter",
									children: "Gardien"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "both",
									children: "Les deux"
								})
							] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Les sous-profils manquants (gardien / propriétaire) seront créés automatiquement."
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					onClick: () => onOpenChange(false),
					disabled: loading,
					children: "Annuler"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: handleSave,
					disabled: loading,
					children: loading ? "Mise à jour..." : "Enregistrer"
				})] })
			]
		})
	});
};
function visibleMemberActions(t) {
	if (t.account_status === "deleted") return ["last-message", "note"];
	const suspended = t.account_status === "suspended";
	const keys = [
		"write",
		"message",
		"last-message"
	];
	if (t.email_confirmed === false) keys.push("resend-confirmation");
	if (!t.identity_verified) keys.push("force-verify");
	if (t.has_identity_documents) keys.push("documents");
	keys.push("geocode", "change-role", "super", "note", suspended ? "reactivate" : "suspend", "terminate", "delete");
	return keys;
}
var MemberActionsMenu = ({ target, handlers, align = "end", large = false }) => {
	const show = new Set(visibleMemberActions(target));
	const communicate = show.has("write") || show.has("message") || show.has("last-message") || show.has("resend-confirmation");
	const account = [
		"change-role",
		"super",
		"note",
		"suspend",
		"reactivate",
		"terminate"
	].some((k) => show.has(k));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenu, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuTrigger, {
		asChild: true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			variant: "outline",
			size: "sm",
			"aria-label": `Actions pour ${target.name}`,
			className: large ? "h-11 min-w-11 shrink-0 gap-1.5" : "gap-1.5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ellipsis, {
				className: "h-4 w-4",
				"aria-hidden": true
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "hidden sm:inline",
				children: "Actions"
			})]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuContent, {
		align,
		collisionPadding: 8,
		"data-testid": "member-actions-menu",
		className: "w-64 max-h-[var(--radix-dropdown-menu-content-available-height)] overflow-y-auto font-body",
		children: [
			communicate && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuLabel, {
				className: "text-xs text-muted-foreground",
				children: "Communiquer"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuGroup, { children: [
				show.has("write") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
					onSelect: handlers.onWrite,
					children: "Email personnel"
				}),
				show.has("message") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
					onSelect: handlers.onMessage,
					children: "Message dans la messagerie"
				}),
				show.has("last-message") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
					onSelect: handlers.onLastMessage,
					children: "Voir le dernier message"
				}),
				show.has("resend-confirmation") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
					onSelect: handlers.onResendConfirmation,
					children: "Renvoyer l'email de confirmation"
				})
			] })] }),
			(show.has("force-verify") || show.has("documents")) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuSeparator, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuLabel, {
					className: "text-xs text-muted-foreground",
					children: "Vérification"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuGroup, { children: [show.has("force-verify") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
					onSelect: handlers.onForceVerify,
					children: "Forcer la vérification d'identité"
				}), show.has("documents") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/admin/verifications",
						target: "_blank",
						rel: "noopener noreferrer",
						children: "Consulter les pièces déposées"
					})
				})] })
			] }),
			communicate && account && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuSeparator, {}),
			handlers.onGeocode && show.has("geocode") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuLabel, {
					className: "text-xs text-muted-foreground",
					children: "Localisation"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
					onSelect: handlers.onGeocode,
					disabled: handlers.geocoding,
					children: handlers.geocoding ? "Calcul de la localisation…" : "Recalculer la localisation"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuSeparator, {})
			] }),
			account && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuLabel, {
				className: "text-xs text-muted-foreground",
				children: "Compte"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuGroup, { children: [
				show.has("change-role") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
					onSelect: handlers.onChangeRole,
					children: "Changer le rôle"
				}),
				show.has("super") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
					onSelect: handlers.onToggleSuper,
					children: target.is_manual_super ? "Retirer le statut super gardien" : "Activer le statut super gardien"
				}),
				show.has("note") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
					onSelect: handlers.onNote,
					children: "Note interne"
				}),
				show.has("reactivate") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
					onSelect: handlers.onReactivate,
					children: "Réactiver le compte"
				}),
				show.has("suspend") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
					onSelect: handlers.onSuspend,
					children: "Suspendre le compte"
				}),
				show.has("terminate") && handlers.onTerminate && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
					onSelect: handlers.onTerminate,
					children: "Résilier le compte"
				})
			] })] }),
			show.has("delete") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuSeparator, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
				onSelect: handlers.onDelete,
				"data-destructive": "true",
				className: "text-destructive focus:bg-destructive/10 focus:text-destructive",
				children: "Supprimer définitivement"
			})] })
		]
	})] });
};
var obj = (v) => v && typeof v === "object" && !Array.isArray(v) ? v : {};
var arr = (v) => Array.isArray(v) ? v : [];
var num = (v) => typeof v === "number" ? v : Number(v) || 0;
function normalizeMemberCard(raw) {
	const r = obj(raw);
	const id = r.identity ? obj(r.identity) : null;
	const o = obj(r.owner), s = obj(r.sitter), m = obj(r.mutual_aid), rv = obj(r.reviews);
	const rp = obj(r.reports), ms = obj(r.messaging), md = obj(r.moderation);
	return {
		identity: id ? {
			...id,
			roles: arr(id.roles),
			account_status: id.account_status || "active",
			identity_verified: !!id.identity_verified,
			identity_verification_status: id.identity_verification_status || "not_submitted",
			has_identity_documents: !!id.has_identity_documents,
			email_confirmed: typeof id.email_confirmed === "boolean" ? id.email_confirmed : null,
			is_manual_super: !!id.is_manual_super,
			is_founder: !!id.is_founder,
			profile_completion: num(id.profile_completion)
		} : null,
		owner: {
			sits_by_status: obj(o.sits_by_status),
			recent_sits: arr(o.recent_sits)
		},
		sitter: {
			applications_by_status: obj(s.applications_by_status),
			completed_sits: num(s.completed_sits),
			is_available: typeof s.is_available === "boolean" ? s.is_available : null,
			recent_applications: arr(s.recent_applications)
		},
		mutual_aid: {
			missions_by_status: obj(m.missions_by_status),
			responses_by_status: obj(m.responses_by_status)
		},
		reviews: {
			received_count: num(rv.received_count),
			received_avg: rv.received_avg == null ? null : Number(rv.received_avg),
			given_count: num(rv.given_count),
			hidden_count: num(rv.hidden_count)
		},
		reports: {
			targeting_by_status: obj(rp.targeting_by_status),
			made_count: num(rp.made_count)
		},
		messaging: {
			conversations_count: num(ms.conversations_count),
			last_activity_at: ms.last_activity_at ?? null,
			last_conversation_id: ms.last_conversation_id ?? null
		},
		team_messages: arr(r.team_messages),
		moderation: {
			admin_notes: md.admin_notes ?? null,
			suspension_reason: md.suspension_reason ?? null
		},
		history: arr(r.history)
	};
}
var sumCounts = (c) => Object.values(c).reduce((a, b) => a + num(b), 0);
/** Paramètre d'adresse qui ouvre le panneau : /admin/users?membre=<id>. */
var MEMBER_PARAM = "membre";
var ACCOUNT_STATUS = {
	active: "Actif",
	suspended: "Suspendu",
	deleted: "Supprimé",
	deletion_pending: "Suppression en cours"
};
var TEAM_STATUS = {
	success: "Envoyé",
	sent: "Envoyé",
	failed: "Échoué"
};
var fmtDate = (d) => d ? format(new Date(d), "d MMMM yyyy", { locale: fr }) : EMPTY_FIELD_VALUE;
var fmtShort = (d) => d ? format(new Date(d), "d MMM yyyy", { locale: fr }) : EMPTY_FIELD_VALUE;
async function fetchMemberCard(userId) {
	const { data, error } = await supabase.rpc("admin_get_member_card", { p_user_id: userId });
	if (error) throw error;
	return normalizeMemberCard(data);
}
var Section = ({ title, children, defaultOpen = true }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Collapsible, {
	defaultOpen,
	className: "rounded-xl border border-border bg-card",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CollapsibleTrigger, {
		className: "group flex w-full items-center justify-between px-4 py-3 text-left",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "font-heading text-base font-semibold text-foreground",
			children: title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
			className: "h-4 w-4 text-muted-foreground transition-transform group-data-[state=open]:rotate-180",
			"aria-hidden": true
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CollapsibleContent, {
		className: "space-y-3 px-4 pb-4 text-sm",
		children
	})]
});
var Counts = ({ counts, dict, empty }) => {
	const entries = Object.entries(counts).filter(([, n]) => Number(n) > 0);
	if (entries.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
		className: "py-4",
		children: empty
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex flex-wrap gap-1.5",
		children: entries.map(([k, n]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
			variant: "secondary",
			className: "font-normal",
			children: [
				adminLabel(k, dict),
				" : ",
				n
			]
		}, k))
	});
};
var Row = ({ label, children }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "flex items-baseline justify-between gap-3",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "text-muted-foreground",
		children: label
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "text-right text-foreground",
		children
	})]
});
var MemberCardSheet = ({ userId, onClose, handlers, onSaveNote }) => {
	const q = useQuery({
		queryKey: ["admin-member-card", userId],
		enabled: !!userId,
		queryFn: () => fetchMemberCard(userId),
		retry: false
	});
	const card = q.data;
	const id = card?.identity;
	const name = id ? `${id.first_name ?? ""} ${id.last_name ?? ""}`.trim() || id.email || "Membre" : "Membre";
	const [note, setNote] = (0, import_react.useState)("");
	const [savingNote, setSavingNote] = (0, import_react.useState)(false);
	const [noteSaved, setNoteSaved] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setNote(card?.moderation.admin_notes ?? "");
		setNoteSaved(false);
	}, [card?.moderation.admin_notes, userId]);
	const saveNote = async () => {
		if (!userId) return;
		setSavingNote(true);
		const ok = await onSaveNote(userId, note);
		setSavingNote(false);
		if (ok) {
			setNoteSaved(true);
			q.refetch();
		}
	};
	const copyEmail = async () => {
		if (!id?.email) return;
		try {
			await navigator.clipboard.writeText(id.email);
			toast.success("Email copié");
		} catch {
			toast.error("Copie impossible");
		}
	};
	const publicUrl = id ? `/gardiens/${id.id}${id.role === "owner" ? "?tab=proprio" : ""}` : "#";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
		open: !!userId,
		onOpenChange: (o) => !o && onClose(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetContent, {
			side: "right",
			className: "w-full sm:w-[560px] sm:max-w-[560px] overflow-y-auto font-body p-0",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-4 p-5 sm:p-6",
				children: q.isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, {
					className: "font-heading",
					children: "Fiche membre"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, {
					className: "sr-only",
					children: "Chargement"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoadingState, { label: "Chargement de la fiche" })] }) : q.isError ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, {
					className: "font-heading",
					children: "Fiche membre"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, {
					className: "sr-only",
					children: "Erreur"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {
					detail: "La fiche n'a pas pu être lue.",
					onRetry: () => q.refetch()
				})] }) : !card || !id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, {
					className: "font-heading",
					children: "Fiche membre"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, {
					className: "sr-only",
					children: "Introuvable"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, { children: "Ce compte n'existe plus ou n'a jamais existé." })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, {
						className: "space-y-3 text-left",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start gap-4 pr-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
								className: "h-16 w-16 border border-border",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
									src: id.avatar_url || void 0,
									alt: ""
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AvatarFallback, {
									className: "font-heading text-lg",
									children: [(id.first_name?.[0] || "").toUpperCase(), (id.last_name?.[0] || "").toUpperCase()]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1 space-y-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, {
										className: "font-heading text-2xl leading-tight text-foreground",
										children: name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, {
										className: "sr-only",
										children: "Fiche admin du membre"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap gap-1.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												variant: "outline",
												children: adminLabel(id.role, ROLE_LABELS)
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												variant: id.account_status === "suspended" ? "destructive" : "secondary",
												children: ACCOUNT_STATUS[id.account_status] ?? adminLabel(id.account_status)
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												variant: id.identity_verified ? "default" : "outline",
												children: adminLabel(id.identity_verification_status, VERIFICATION_STATUS_LABELS)
											}),
											id.is_manual_super && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												variant: "secondary",
												children: "Super gardien"
											}),
											id.is_founder && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												variant: "secondary",
												children: "Fondateur"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm text-muted-foreground",
										children: [
											fieldValue(id.city),
											" · Inscrit le ",
											fmtDate(id.created_at)
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2 text-sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate text-foreground",
											children: fieldValue(id.email)
										}), id.email && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											variant: "ghost",
											size: "sm",
											className: "h-7 px-2",
											onClick: copyEmail,
											"aria-label": "Copier l'email",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, {
												className: "h-3.5 w-3.5",
												"aria-hidden": true
											})
										})]
									})
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: publicUrl,
								target: "_blank",
								rel: "noopener noreferrer",
								className: "text-sm text-muted-foreground underline-offset-4 hover:underline",
								children: "Voir le profil public"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MemberActionsMenu, {
								target: {
									id: id.id,
									name,
									account_status: id.account_status,
									identity_verified: id.identity_verified,
									is_manual_super: id.is_manual_super,
									email_confirmed: id.email_confirmed,
									has_identity_documents: id.has_identity_documents
								},
								handlers
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
						title: "Vérification",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
								label: "Statut",
								children: adminLabel(id.identity_verification_status, VERIFICATION_STATUS_LABELS)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
								label: "Validée le",
								children: fmtDate(id.identity_verified_at)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
								label: "Dernier dépôt ou décision",
								children: fmtDate(id.identity_last_log_at)
							}),
							id.has_identity_documents ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/admin/verifications",
								className: "text-sm text-primary underline-offset-4 hover:underline",
								children: "Voir les pièces dans la file Vérifications"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-muted-foreground",
								children: "Aucune pièce déposée pour l'instant."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
						title: "Propriétaire",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Counts, {
							counts: card.owner.sits_by_status,
							dict: SIT_STATUS_LABELS,
							empty: "Aucune annonce publiée par ce membre."
						}), card.owner.recent_sits.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "divide-y divide-border",
							children: card.owner.recent_sits.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "py-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: `/admin/listings?sit=${s.id}`,
									className: "font-medium text-foreground hover:text-primary",
									children: fieldValue(s.title)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground",
									children: [
										fmtShort(s.start_date),
										" au ",
										fmtShort(s.end_date),
										" · ",
										adminLabel(s.status, SIT_STATUS_LABELS),
										" · ",
										s.applications_count,
										" candidature",
										s.applications_count > 1 ? "s" : ""
									]
								})]
							}, s.id))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
						title: "Gardien",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
								label: "Gardes réalisées",
								children: card.sitter.completed_sits
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
								label: "Disponibilité",
								children: card.sitter.is_available == null ? EMPTY_FIELD_VALUE : card.sitter.is_available ? "Disponible" : "Indisponible"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Counts, {
								counts: card.sitter.applications_by_status,
								dict: APPLICATION_STATUS_LABELS,
								empty: "Aucune candidature envoyée par ce membre."
							}),
							card.sitter.recent_applications.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "divide-y divide-border",
								children: card.sitter.recent_applications.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "py-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: `/admin/listings?sit=${a.sit_id}`,
										className: "font-medium text-foreground hover:text-primary",
										children: fieldValue(a.sit_title)
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground",
										children: [
											adminLabel(a.status, APPLICATION_STATUS_LABELS),
											" · ",
											fmtShort(a.created_at)
										]
									})]
								}, a.id))
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
						title: "Entraide",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: "Demandes publiées"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Counts, {
								counts: card.mutual_aid.missions_by_status,
								dict: MISSION_STATUS_LABELS,
								empty: "Aucune demande d'entraide publiée."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: "Réponses envoyées"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Counts, {
								counts: card.mutual_aid.responses_by_status,
								dict: MISSION_RESPONSE_STATUS_LABELS,
								empty: "Aucune réponse envoyée."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: "Avis",
						children: card.reviews.received_count + card.reviews.given_count + card.reviews.hidden_count === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
							className: "py-4",
							children: "Aucun avis reçu ni donné pour l'instant."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Row, {
								label: "Reçus",
								children: [card.reviews.received_count, card.reviews.received_avg != null ? `, moyenne ${card.reviews.received_avg.toLocaleString("fr-FR")} sur 5` : ""]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
								label: "Donnés",
								children: card.reviews.given_count
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
								label: "Masqués",
								children: card.reviews.hidden_count
							})
						] })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: "Signalements",
						children: sumCounts(card.reports.targeting_by_status) + card.reports.made_count === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
							className: "py-4",
							children: "Aucun signalement lié à ce membre."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: "Visant ce membre"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Counts, {
								counts: card.reports.targeting_by_status,
								dict: REPORT_STATUS_LABELS,
								empty: "Aucun signalement visant ce membre."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
								label: "Faits par ce membre",
								children: card.reports.made_count
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/admin/reports",
								className: "text-sm text-primary underline-offset-4 hover:underline",
								children: "Ouvrir les signalements"
							})
						] })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: "Messagerie",
						children: card.messaging.conversations_count === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
							className: "py-4",
							children: "Aucune conversation pour l'instant."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
								label: "Conversations",
								children: card.messaging.conversations_count
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
								label: "Dernière activité",
								children: fmtDate(card.messaging.last_activity_at)
							}),
							card.messaging.last_conversation_id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: `/admin/messages?conversation=${card.messaging.last_conversation_id}`,
								className: "text-sm text-primary underline-offset-4 hover:underline",
								children: "Ouvrir la dernière conversation"
							})
						] })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: "Messages de l'équipe",
						children: card.team_messages.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
							className: "py-4",
							children: "Aucun message de l'équipe pour l'instant."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "divide-y divide-border",
							children: card.team_messages.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "space-y-1 py-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground",
										children: [
											fmtShort(m.sent_at),
											" · ",
											TEAM_STATUS[m.status ?? ""] ?? adminLabel(m.status)
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-foreground",
										children: m.excerpt || "Non renseigné"
									}),
									m.error_message && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-destructive",
										children: m.error_message
									})
								]
							}, m.id))
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
						title: "Note interne",
						children: [
							card.moderation.suspension_reason && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
								label: "Motif de suspension",
								children: card.moderation.suspension_reason
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								"aria-label": "Note interne",
								placeholder: "Note visible uniquement par les admins",
								value: note,
								rows: 4,
								onChange: (e) => {
									setNote(e.target.value);
									setNoteSaved(false);
								}
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-end gap-3",
								children: [noteSaved && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									role: "status",
									className: "text-sm text-success",
									children: "Note enregistrée"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									onClick: saveNote,
									disabled: savingNote,
									children: savingNote ? "Enregistrement…" : "Enregistrer la note"
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: "Historique",
						children: card.history.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
							className: "py-4",
							children: "Aucune action d'équipe sur ce compte."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "divide-y divide-border",
							children: card.history.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "py-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-medium text-foreground",
									children: auditActionLabel(h.action)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground",
									children: [
										fmtShort(h.created_at),
										" · ",
										h.admin_name ?? "Équipe",
										h.note ? ` · ${h.note}` : ""
									]
								})]
							}, h.id))
						})
					})
				] })
			})
		})
	});
};
var roleLabels = {
	owner: "Propriétaire",
	sitter: "Gardien",
	both: "Les deux"
};
var verificationLabels = {
	not_submitted: {
		label: "Non vérifié",
		variant: "outline"
	},
	pending: {
		label: "En attente",
		variant: "secondary"
	},
	verified: {
		label: "Vérifié",
		variant: "default"
	},
	rejected: {
		label: "Refusé",
		variant: "destructive"
	}
};
var statusLabels = {
	active: {
		label: "Actif",
		variant: "default"
	},
	suspended: {
		label: "Suspendu",
		variant: "destructive"
	},
	deleted: {
		label: "Supprimé",
		variant: "secondary"
	},
	deletion_pending: {
		label: "Suppression en cours",
		variant: "secondary"
	}
};
var PAGE_SIZE = 50;
/** Lot ADM15 : liste en échec, dite et relançable. */
var ListUnavailable = ({ onRetry }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	role: "status",
	className: "flex flex-col items-center gap-2 py-8 text-center",
	"data-testid": "users-list-unavailable",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-foreground",
		children: "Lecture impossible pour le moment."
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
		variant: "outline",
		size: "sm",
		onClick: onRetry,
		children: "Réessayer"
	})]
});
var AdminUsers = () => {
	const geocodingRef = (0, import_react.useRef)(false);
	const [geocoding, setGeocoding] = (0, import_react.useState)(false);
	const [users, setUsers] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [total, setTotal] = (0, import_react.useState)(0);
	const [search, setSearch] = (0, import_react.useState)("");
	const [searchDebounced, setSearchDebounced] = (0, import_react.useState)("");
	const [filterRole, setFilterRole] = (0, import_react.useState)("all");
	const [filterVerification, setFilterVerification] = (0, import_react.useState)("all");
	const [filterDept, setFilterDept] = (0, import_react.useState)("all");
	const [filterCountry, setFilterCountry] = (0, import_react.useState)("all");
	const [filterStatus, setFilterStatus] = (0, import_react.useState)(DEFAULT_MEMBER_STATUS_FILTER);
	const [listError, setListError] = (0, import_react.useState)(false);
	const [page, setPage] = (0, import_react.useState)(0);
	const isMobile = useIsMobile();
	const [urlParams, setUrlParams] = useSearchParams();
	const focusUserId = urlParams.get("user") || urlParams.get("id");
	const newDays = Math.min(90, Math.max(0, Number(urlParams.get("new")) || 0));
	const clearFocus = () => {
		const next = new URLSearchParams(urlParams);
		next.delete("user");
		next.delete("id");
		setUrlParams(next, { replace: true });
	};
	const usersSeq = (0, import_react.useRef)(createSeqGuard());
	const [countryStats, setCountryStats] = (0, import_react.useState)({
		intl: null,
		codes: []
	});
	const [countryError, setCountryError] = (0, import_react.useState)(false);
	const [kpisError, setKpisError] = (0, import_react.useState)(false);
	const [kpis, setKpis] = (0, import_react.useState)(null);
	const [exporting, setExporting] = (0, import_react.useState)(false);
	const [noteModal, setNoteModal] = (0, import_react.useState)({
		open: false,
		userId: "",
		currentNote: ""
	});
	const [measureModal, setMeasureModal] = (0, import_react.useState)({
		target: null,
		measure: "suspend"
	});
	const [deleteConfirm, setDeleteConfirm] = (0, import_react.useState)({
		open: false,
		userId: "",
		userName: ""
	});
	const [deleting, setDeleting] = (0, import_react.useState)(false);
	const [writeTarget, setWriteTarget] = (0, import_react.useState)(null);
	const [messageModal, setMessageModal] = (0, import_react.useState)({
		open: false,
		userId: "",
		userName: "",
		content: "",
		step: "edit"
	});
	const [sendingMessage, setSendingMessage] = (0, import_react.useState)(false);
	const [historyModal, setHistoryModal] = (0, import_react.useState)({
		open: false,
		loading: false,
		items: []
	});
	const [errorDetailModal, setErrorDetailModal] = (0, import_react.useState)({
		open: false,
		recipient: "",
		sentAt: "",
		error: "",
		content: ""
	});
	const [lastMessageModal, setLastMessageModal] = (0, import_react.useState)({
		open: false,
		loading: false,
		userName: "",
		userId: "",
		conversationId: null,
		content: null,
		sentAt: null
	});
	const [roleModal, setRoleModal] = (0, import_react.useState)({
		open: false,
		userId: null,
		userName: "",
		currentRole: null
	});
	const [verifyModal, setVerifyModal] = (0, import_react.useState)({
		open: false,
		userId: "",
		userName: "",
		email: ""
	});
	const [verifying, setVerifying] = (0, import_react.useState)(false);
	const [superModal, setSuperModal] = (0, import_react.useState)({
		open: false,
		userId: "",
		userName: "",
		email: "",
		newValue: false
	});
	const [togglingSuper, setTogglingSuper] = (0, import_react.useState)(false);
	const [reactivateModal, setReactivateModal] = (0, import_react.useState)({
		open: false,
		userId: "",
		userName: "",
		email: ""
	});
	const [reactivating, setReactivating] = (0, import_react.useState)(false);
	const [resendModal, setResendModal] = (0, import_react.useState)({
		open: false,
		userId: "",
		email: ""
	});
	const [resending, setResending] = (0, import_react.useState)(false);
	const navigate = useNavigate$1();
	const queryClient = useQueryClient();
	const openHistory = async () => {
		setHistoryModal({
			open: true,
			loading: true,
			items: []
		});
		const { data: logs, error: logErr } = await supabase.from("admin_message_logs").select("id, conversation_id, message_id, content, sent_at, recipient_id, recipient_email, recipient_name, status, error_message").order("sent_at", { ascending: false }).limit(200);
		if (logErr) {
			toast.error("Erreur de chargement du journal");
			setHistoryModal({
				open: false,
				loading: false,
				items: []
			});
			return;
		}
		const recipientIds = Array.from(new Set((logs || []).map((l) => l.recipient_id)));
		let avatarMap = /* @__PURE__ */ new Map();
		if (recipientIds.length > 0) {
			const { data: profs } = await supabase.from("profiles").select("id, avatar_url").in("id", recipientIds);
			avatarMap = new Map((profs || []).map((p) => [p.id, p.avatar_url]));
		}
		const items = (logs || []).map((l) => ({
			id: l.id,
			conversation_id: l.conversation_id,
			content: l.content,
			created_at: l.sent_at,
			recipient_id: l.recipient_id,
			recipient_name: l.recipient_name || l.recipient_email || "Utilisateur",
			recipient_avatar: avatarMap.get(l.recipient_id) || null,
			status: l.status === "failed" ? "failed" : "success",
			error_message: l.error_message ?? null
		}));
		setHistoryModal({
			open: true,
			loading: false,
			items
		});
	};
	const openLastMessage = async (userId, userName) => {
		setLastMessageModal({
			open: true,
			loading: true,
			userName,
			userId,
			conversationId: null,
			content: null,
			sentAt: null
		});
		const { data, error } = await supabase.from("admin_message_logs").select("conversation_id, content, sent_at").eq("recipient_id", userId).order("sent_at", { ascending: false }).limit(1).maybeSingle();
		if (error) {
			toast.error("Erreur de chargement");
			setLastMessageModal({
				open: false,
				loading: false,
				userName: "",
				userId: "",
				conversationId: null,
				content: null,
				sentAt: null
			});
			return;
		}
		setLastMessageModal({
			open: true,
			loading: false,
			userName,
			userId,
			conversationId: data?.conversation_id ?? null,
			content: data?.content ?? null,
			sentAt: data?.sent_at ?? null
		});
	};
	/** Filtres de la liste, repris tels quels par l'export. */
	const applyListFilters = (query) => {
		if (focusUserId) return query.eq("id", focusUserId);
		if (newDays > 0) query = query.gte("created_at", (/* @__PURE__ */ new Date(Date.now() - newDays * 864e5)).toISOString());
		query = applyMemberStatusFilter(query, filterStatus);
		if (filterRole !== "all") query = query.eq("role", filterRole);
		if (filterVerification === "not_submitted") query = query.or("identity_verification_status.eq.not_submitted,identity_verification_status.is.null");
		else if (filterVerification !== "all") query = query.eq("identity_verification_status", filterVerification);
		if (filterCountry === "FR") query = query.or("country.eq.FR,country.is.null");
		else if (filterCountry === "INTL") query = query.not("country", "is", null).neq("country", "FR");
		else if (filterCountry !== "all") query = query.eq("country", filterCountry);
		if (filterDept !== "all") {
			query = query.in("country", FRENCH_COUNTRY_CODES);
			if (filterDept === "2A") query = query.gte("postal_code", "20000").lte("postal_code", "20199");
			else if (filterDept === "2B") query = query.gte("postal_code", "20200").lte("postal_code", "20999");
			else query = query.like("postal_code", `${filterDept}%`);
		}
		if (searchDebounced) {
			const s = searchDebounced.replace(/[%,()]/g, "");
			if (s) query = query.or(`first_name.ilike.%${s}%,last_name.ilike.%${s}%,email.ilike.%${s}%`);
		}
		return query;
	};
	const fetchUsers = (0, import_react.useCallback)(async () => {
		const token = usersSeq.current.next();
		setLoading(true);
		const from = page * PAGE_SIZE;
		const to = from + PAGE_SIZE - 1;
		let query = supabase.from("profiles").select("id, first_name, last_name, role, city, postal_code, country, avatar_url, bio, profile_completion, created_at, updated_at, last_seen_at, cancellation_count, identity_verified, identity_verification_status, account_status, is_founder, skill_categories, available_for_help, custom_skills, completed_sits_count, cancellations_as_proprio, email, identity_document_url, identity_selfie_url", { count: "exact" }).order("created_at", { ascending: false });
		query = applyListFilters(query);
		const { data, error, count } = await query.range(from, to);
		if (!usersSeq.current.isCurrent(token)) return;
		if (error) {
			reportAdminReadError("Membres : liste", error);
			setUsers([]);
			setListError(true);
			setLoading(false);
			return;
		}
		setListError(false);
		const userIds = (data || []).map((u) => u.id);
		let emailMap = /* @__PURE__ */ new Map();
		let modMap = /* @__PURE__ */ new Map();
		if (userIds.length > 0) {
			const CHUNK = 150;
			const chunks = [];
			for (let i = 0; i < userIds.length; i += CHUNK) chunks.push(userIds.slice(i, i + CHUNK));
			const [emailRes, ...modResAll] = await Promise.all([supabase.rpc("get_user_emails_admin", { p_user_ids: userIds }), ...chunks.map((ids) => supabase.from("profile_moderation").select("profile_id, admin_notes, is_manual_super, suspension_reason").in("profile_id", ids))]);
			emailMap = new Map((emailRes.data || []).map((e) => [e.id, e.email]));
			const modRows = modResAll.flatMap((r) => r.data || []);
			modMap = new Map(modRows.map((m) => [m.profile_id, {
				admin_notes: m.admin_notes,
				is_manual_super: m.is_manual_super,
				suspension_reason: m.suspension_reason ?? null
			}]));
		}
		if (!usersSeq.current.isCurrent(token)) return;
		const enriched = (data || []).map((u) => {
			const mod = modMap.get(u.id);
			return {
				...u,
				email: emailMap.get(u.id) || u.email || "",
				admin_notes: mod?.admin_notes || null,
				is_manual_super: mod?.is_manual_super || false,
				suspension_reason: mod?.suspension_reason || null
			};
		});
		setUsers(enriched);
		setTotal(count ?? 0);
		setLoading(false);
	}, [
		filterRole,
		filterVerification,
		filterDept,
		filterCountry,
		filterStatus,
		searchDebounced,
		page,
		focusUserId,
		newDays
	]);
	(0, import_react.useEffect)(() => {
		const t = setTimeout(() => {
			const next = search.trim().toLowerCase();
			setSearchDebounced((prev) => {
				if (prev !== next) setPage(0);
				return next;
			});
		}, 300);
		return () => clearTimeout(t);
	}, [search]);
	(0, import_react.useEffect)(() => {
		fetchUsers();
	}, [fetchUsers]);
	(0, import_react.useEffect)(() => {
		queryClient.invalidateQueries({ queryKey: ["admin-member-card"] });
	}, [users, queryClient]);
	(0, import_react.useEffect)(() => {
		(async () => {
			let data;
			try {
				({rows: data} = await fetchAllRows((from, to) => supabase.from("profiles").select("country").not("country", "is", null).neq("country", "FR").or(NOT_DELETED_FILTER).order("created_at", { ascending: true }).order("id", { ascending: true }).range(from, to)));
			} catch (error) {
				reportAdminReadError("Membres : pays", error);
				setCountryError(true);
				return;
			}
			const count = data.length;
			const codes = Array.from(new Set(data.map((r) => String(r.country || "").toUpperCase()).filter(Boolean))).sort((a, b) => getCountryName(a).localeCompare(getCountryName(b), "fr"));
			setCountryStats({
				intl: count ?? 0,
				codes
			});
		})();
	}, []);
	(0, import_react.useEffect)(() => {
		(async () => {
			const sevenDaysAgo = (/* @__PURE__ */ new Date(Date.now() - 6048e5)).toISOString();
			const res = await Promise.all([
				supabase.from("profiles").select("id", {
					count: "exact",
					head: true
				}).or(NOT_DELETED_FILTER),
				supabase.from("profiles").select("id", {
					count: "exact",
					head: true
				}).eq("account_status", "suspended"),
				supabase.from("profiles").select("id", {
					count: "exact",
					head: true
				}).eq("identity_verification_status", "verified").or(NOT_DELETED_FILTER),
				supabase.from("profiles").select("id", {
					count: "exact",
					head: true
				}).gte("created_at", sevenDaysAgo).or(NOT_DELETED_FILTER),
				supabase.from("profiles").select("id", {
					count: "exact",
					head: true
				}).eq("account_status", "deleted")
			]);
			const failed = res.find((r) => r.error);
			if (failed) {
				reportAdminReadError("Membres : indicateurs", failed.error);
				setKpisError(true);
				return;
			}
			const [membersRes, suspRes, verifRes, newRes, delRes] = res;
			setKpis({
				members: membersRes.count ?? 0,
				suspended: suspRes.count ?? 0,
				verified: verifRes.count ?? 0,
				newLast7d: newRes.count ?? 0,
				deleted: delRes.count ?? 0
			});
		})();
	}, []);
	const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
	const deptNames = {
		...DEPT_NAMES,
		...ADMIN_EXTRA_DEPT_NAMES
	};
	const availableDepts = Object.keys(deptNames).sort((a, b) => a.localeCompare(b, "fr"));
	const availableCountries = countryStats.codes;
	const handleExportCsv = async () => {
		setExporting(true);
		try {
			let query = supabase.from("profiles").select("id, first_name, last_name, role, city, postal_code, country, created_at, last_seen_at, identity_verification_status, account_status, is_founder").order("created_at", { ascending: false }).order("id", { ascending: true });
			query = applyListFilters(query);
			let data;
			let truncated = false;
			try {
				const res = await fetchAllRows((from, to) => query.range(from, to));
				data = res.rows;
				truncated = res.truncated;
			} catch {
				toast.error("Erreur lors de l'export");
				return;
			}
			const ids = data.map((u) => u.id);
			const emailMap = /* @__PURE__ */ new Map();
			const CHUNK = 150;
			for (let i = 0; i < ids.length; i += CHUNK) {
				const chunk = ids.slice(i, i + CHUNK);
				const { data: emails } = await supabase.rpc("get_user_emails_admin", { p_user_ids: chunk });
				(emails || []).forEach((e) => emailMap.set(e.id, e.email));
			}
			const headers = [
				"Nom",
				"Email",
				"Rôle",
				"Ville",
				"Code postal",
				"Département",
				"Pays",
				"Inscription",
				"Dernière activité",
				"Vérification",
				"Statut",
				"Fondateur"
			];
			const rows = data.map((u) => {
				const name = `${u.first_name || ""} ${u.last_name || ""}`.trim();
				const country = (u.country || "FR").toUpperCase();
				return [
					name,
					emailMap.get(u.id) || "",
					roleLabels[u.role] || u.role || "",
					u.city || "",
					u.postal_code || "",
					adminDeptLabel(u.postal_code, u.country).replace(/^·$/, ""),
					country === "FR" ? "France" : getCountryName(country),
					u.created_at ? format(new Date(u.created_at), "yyyy-MM-dd") : "",
					u.last_seen_at ? format(new Date(u.last_seen_at), "yyyy-MM-dd HH:mm") : "",
					verificationLabels[u.identity_verification_status || "not_submitted"]?.label || "",
					statusLabels[u.account_status || "active"]?.label || "",
					u.is_founder ? "oui" : "non"
				];
			});
			downloadCsv(buildCsv(headers, rows), `utilisateurs-${format(/* @__PURE__ */ new Date(), "yyyy-MM-dd")}.csv`);
			if (truncated) toast.warning(`Export partiel : ${data.length} lignes, plus de 50 000 correspondent. Affinez les filtres pour tout exporter.`);
			else toast.success(`${data.length} ligne${data.length > 1 ? "s" : ""} exportée${data.length > 1 ? "s" : ""}`);
		} finally {
			setExporting(false);
		}
	};
	const openMeasure = (u, measure) => setMeasureModal({
		measure,
		target: {
			userId: u.id,
			userName: nameOf(u),
			firstName: u.first_name ?? null
		}
	});
	const confirmReactivate = async () => {
		const userId = reactivateModal.userId;
		if (!userId) return;
		setReactivating(true);
		const { data: userData } = await supabase.auth.getUser();
		const adminId = userData.user?.id ?? null;
		const { error } = await supabase.from("profiles").update({
			account_status: "active",
			suspended_at: null,
			suspended_by: null,
			suspended_until: null
		}).eq("id", userId);
		if (error) {
			toast.error("Erreur");
			setReactivating(false);
			return;
		}
		await supabase.from("profile_moderation").upsert({
			profile_id: userId,
			suspension_reason: null
		}, { onConflict: "profile_id" });
		if (adminId) await supabase.from("admin_action_logs").insert({
			admin_id: adminId,
			action: "reactivate_account",
			target_type: "profile",
			target_id: userId
		});
		toast.success("Compte réactivé");
		setReactivating(false);
		setReactivateModal({
			open: false,
			userId: "",
			userName: "",
			email: ""
		});
		fetchUsers();
	};
	const confirmForceVerify = async () => {
		const userId = verifyModal.userId;
		if (!userId) return;
		setVerifying(true);
		const { data, error } = await supabase.functions.invoke("admin-manage-identity-verification", { body: {
			action: "approve",
			userId
		} });
		if (error || data?.error) {
			toast.error(data?.error ?? "Validation impossible");
			setVerifying(false);
			return;
		}
		toast.success("Identité validée, le membre a été notifié");
		setVerifying(false);
		setVerifyModal({
			open: false,
			userId: "",
			userName: "",
			email: ""
		});
		fetchUsers();
	};
	const confirmToggleSuper = async () => {
		const userId = superModal.userId;
		if (!userId) return;
		setTogglingSuper(true);
		const newValue = superModal.newValue;
		const { data: userData } = await supabase.auth.getUser();
		const adminId = userData.user?.id;
		const { error } = await supabase.from("profile_moderation").upsert({
			profile_id: userId,
			is_manual_super: newValue
		}, { onConflict: "profile_id" });
		if (error) {
			toast.error("Erreur lors de la mise à jour");
			setTogglingSuper(false);
			return;
		}
		if (adminId) await supabase.from("admin_action_logs").insert({
			admin_id: adminId,
			action: "toggle_super_gardien",
			target_type: "profile",
			target_id: userId,
			metadata: { new_value: newValue }
		});
		toast(newValue ? "Super Gardien activé" : "Override retiré");
		setTogglingSuper(false);
		setSuperModal({
			open: false,
			userId: "",
			userName: "",
			email: "",
			newValue: false
		});
		fetchUsers();
	};
	const confirmResendConfirmation = async () => {
		const { userId, email } = resendModal;
		if (!email) {
			toast.error("Aucune adresse e-mail connue pour ce compte");
			return;
		}
		setResending(true);
		const { error } = await supabase.auth.resend({
			type: "signup",
			email,
			options: { emailRedirectTo: `${window.location.origin}/auth/confirm` }
		});
		if (error) {
			const msg = /already|confirmed/i.test(error.message) ? "Ce compte est déjà confirmé." : `Échec de l'envoi : ${error.message}`;
			toast.error(msg);
			setResending(false);
			return;
		}
		const { data: userData } = await supabase.auth.getUser();
		const adminId = userData.user?.id ?? null;
		const { error: logError } = adminId ? await supabase.from("admin_action_logs").insert({
			admin_id: adminId,
			action: "resend_signup_confirmation",
			target_type: "profile",
			target_id: userId
		}) : { error: /* @__PURE__ */ new Error("admin inconnu") };
		if (logError) toast.warning(`Email renvoyé à ${email}, journal à compléter.`);
		else toast.success(`Email de confirmation renvoyé à ${email}`);
		setResending(false);
		setResendModal({
			open: false,
			userId: "",
			email: ""
		});
	};
	const persistNote = async (userId, note) => {
		const { ok } = await saveAdminNote(userId, note);
		if (!ok) {
			toast.error("Erreur");
			return false;
		}
		toast.success("Note enregistrée");
		fetchUsers();
		return true;
	};
	const handleSaveNote = async () => {
		await persistNote(noteModal.userId, noteModal.currentNote);
		setNoteModal({
			open: false,
			userId: "",
			currentNote: ""
		});
	};
	const memberId = urlParams.get(MEMBER_PARAM);
	const openedFromUserRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (!focusUserId || memberId || openedFromUserRef.current === focusUserId) return;
		openedFromUserRef.current = focusUserId;
		const next = new URLSearchParams(urlParams);
		next.set(MEMBER_PARAM, focusUserId);
		setUrlParams(next, { replace: true });
	}, [
		focusUserId,
		memberId,
		urlParams,
		setUrlParams
	]);
	const openMember = (id) => {
		const next = new URLSearchParams(urlParams);
		next.set(MEMBER_PARAM, id);
		setUrlParams(next);
	};
	const closeMember = () => {
		const next = new URLSearchParams(urlParams);
		next.delete(MEMBER_PARAM);
		setUrlParams(next);
	};
	const nameOf = (u, fallback = "cet utilisateur") => `${u.first_name || ""} ${u.last_name || ""}`.trim() || u.email || fallback;
	const actionTargetOf = (u) => ({
		id: u.id,
		name: nameOf(u, "ce membre"),
		account_status: u.account_status,
		identity_verified: u.identity_verified,
		is_manual_super: u.is_manual_super,
		email_confirmed: u.email_confirmed,
		has_identity_documents: u.has_identity_documents ?? !!(u.identity_document_url || u.identity_selfie_url)
	});
	const handleGeocode = async (userId) => {
		if (geocodingRef.current) return;
		geocodingRef.current = true;
		setGeocoding(true);
		try {
			const { data, error } = await supabase.functions.invoke("geocode-profile", { body: { user_id: userId } });
			if (error || data?.error) throw new Error(data?.error || "Le calcul a échoué. Réessayez ou vérifiez le déploiement du géocodage.");
			if (data?.ok !== true) {
				toast.error(data?.skipped === "no city" ? "La ville du membre est manquante. Complétez sa localisation." : "Localisation introuvable. Vérifiez la ville et le pays du membre.");
				return;
			}
			toast.success("Localisation recalculée. Vous pouvez prévisualiser la diffusion de l'annonce.");
			await fetchUsers();
			await queryClient.invalidateQueries({ queryKey: ["admin-member-card", userId] });
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Le calcul de la localisation a échoué.");
		} finally {
			geocodingRef.current = false;
			setGeocoding(false);
		}
	};
	/** Chaque entrée ouvre le dialogue existant avec les mêmes valeurs qu'avant. */
	const actionsFor = (u) => ({
		onGeocode: () => {
			handleGeocode(u.id);
		},
		geocoding,
		onWrite: () => setWriteTarget({
			userId: u.id,
			userName: nameOf(u, "ce membre")
		}),
		onMessage: () => setMessageModal({
			open: true,
			userId: u.id,
			userName: nameOf(u),
			content: "",
			step: "edit"
		}),
		onLastMessage: () => openLastMessage(u.id, nameOf(u)),
		onResendConfirmation: () => setResendModal({
			open: true,
			userId: u.id,
			email: u.email || ""
		}),
		onForceVerify: () => setVerifyModal({
			open: true,
			userId: u.id,
			userName: `${u.first_name || ""} ${u.last_name || ""}`.trim() || "Utilisateur",
			email: u.email || ""
		}),
		onChangeRole: () => setRoleModal({
			open: true,
			userId: u.id,
			userName: nameOf(u),
			currentRole: u.role
		}),
		onToggleSuper: () => setSuperModal({
			open: true,
			userId: u.id,
			userName: `${u.first_name || ""} ${u.last_name || ""}`.trim() || "Utilisateur",
			email: u.email || "",
			newValue: !u.is_manual_super
		}),
		onNote: () => setNoteModal({
			open: true,
			userId: u.id,
			currentNote: u.admin_notes || ""
		}),
		onSuspend: () => openMeasure(u, "suspend"),
		onTerminate: () => openMeasure(u, "terminate"),
		onReactivate: () => setReactivateModal({
			open: true,
			userId: u.id,
			userName: `${u.first_name || ""} ${u.last_name || ""}`.trim() || "Utilisateur",
			email: u.email || ""
		}),
		onDelete: () => setDeleteConfirm({
			open: true,
			userId: u.id,
			userName: nameOf(u)
		})
	});
	const memberCardQuery = useQuery({
		queryKey: ["admin-member-card", memberId],
		enabled: !!memberId,
		queryFn: () => fetchMemberCard(memberId),
		retry: false
	});
	const panelUser = (() => {
		const id = memberCardQuery.data?.identity;
		if (!id) return null;
		return {
			...id,
			admin_notes: memberCardQuery.data?.moderation.admin_notes ?? null
		};
	})();
	const panelHandlers = panelUser ? actionsFor(panelUser) : {};
	const handleDeleteUser = async () => {
		setDeleting(true);
		const { data, error } = await supabase.functions.invoke("admin-delete-user", { body: { userId: deleteConfirm.userId } });
		let errorMessage = data?.error ?? null;
		if (error && !errorMessage) {
			errorMessage = "Erreur lors de la suppression";
			const ctx = error.context;
			if (ctx && typeof ctx.json === "function") try {
				const j = await ctx.json();
				if (j?.error) errorMessage = j.error;
			} catch {}
		}
		if (errorMessage) toast.error(errorMessage);
		else {
			const parts = ["Compte effacé et anonymisé"];
			parts.push(data?.acknowledged ? "accusé envoyé" : "accusé à envoyer à la main");
			parts.push(data?.suppressed ? "adresse bloquée" : "adresse à bloquer à la main");
			toast.success(parts.join(", ") + ".");
			fetchUsers();
		}
		setDeleting(false);
		setDeleteConfirm({
			open: false,
			userId: "",
			userName: ""
		});
	};
	const handleSendMessage = async () => {
		const content = messageModal.content.trim();
		if (!content) {
			toast.error("Le message ne peut pas être vide");
			return;
		}
		setSendingMessage(true);
		const { data, error } = await supabase.rpc("admin_send_message_to_user", {
			p_target_user_id: messageModal.userId,
			p_content: content
		});
		setSendingMessage(false);
		if (error) {
			try {
				await supabase.rpc("admin_log_message_failure", {
					p_target_user_id: messageModal.userId,
					p_content: content,
					p_error_message: error.message || "Erreur inconnue"
				});
			} catch {}
			toast.error(error.message || "Erreur lors de l'envoi");
			return;
		}
		toast.success("Message envoyé");
		const convId = data;
		setMessageModal({
			open: false,
			userId: "",
			userName: "",
			content: "",
			step: "edit"
		});
		if (convId) navigate(`/messages?conversation=${convId}`);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
					title: "Utilisateurs",
					description: "Membres inscrits, rôles, vérifications et actions de modération."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-end gap-2 -mt-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						size: "sm",
						onClick: handleExportCsv,
						disabled: exporting,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-4 w-4 mr-2" }), exporting ? "Export…" : "Exporter CSV"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						size: "sm",
						onClick: openHistory,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "h-4 w-4 mr-2" }), "Historique de mes envois"]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3",
				children: [
					{
						label: "Membres",
						value: kpis?.members,
						failed: kpisError
					},
					{
						label: "Nouveaux 7 jours",
						value: kpis?.newLast7d,
						failed: kpisError
					},
					{
						label: "Vérifiés",
						value: kpis?.verified,
						failed: kpisError
					},
					{
						label: "Hors France",
						value: countryStats.intl ?? void 0,
						failed: countryError
					},
					{
						label: "Suspendus",
						value: kpis?.suspended,
						failed: kpisError
					},
					{
						label: "Supprimés",
						value: kpis?.deleted,
						failed: kpisError
					}
				].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
					"data-testid": "users-kpi",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "p-3 sm:p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: k.label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xl sm:text-2xl font-bold text-foreground mt-1",
							children: k.failed ? UNAVAILABLE_LABEL : k.value === void 0 ? "…" : k.value.toLocaleString("fr-FR")
						})]
					})
				}, k.label))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground -mt-3",
				children: "Comptes supprimés comptés à part. Nouveaux : 7 derniers jours glissants."
			}),
			newDays > 0 && !focusUserId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UrlFilterNotice, {
				label: `Inscrits depuis ${newDays} jours`,
				notFound: false,
				notFoundText: "",
				onClear: () => {
					const next = new URLSearchParams(urlParams);
					next.delete("new");
					setUrlParams(next, { replace: true });
				}
			}),
			focusUserId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UrlFilterNotice, {
				label: "Filtré sur un membre",
				notFound: !loading && !listError && users.length === 0,
				notFoundText: "Aucun membre ne correspond à cet identifiant.",
				onClear: clearFocus
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-2 sm:flex sm:flex-row sm:flex-wrap sm:gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						placeholder: "Rechercher par nom ou email…",
						value: search,
						onChange: (e) => setSearch(e.target.value),
						className: "col-span-2 sm:max-w-xs"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: filterStatus,
						onValueChange: (v) => {
							setFilterStatus(v);
							setPage(0);
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							className: "w-full sm:w-[190px]",
							"aria-label": "Statut du compte",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: MEMBER_STATUS_FILTERS.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: f.value,
							children: f.label
						}, f.value)) })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: filterRole,
						onValueChange: (v) => {
							setFilterRole(v);
							setPage(0);
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							className: "w-full sm:w-[160px]",
							"aria-label": "Rôle",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "all",
								children: "Tous rôles"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "owner",
								children: "Propriétaire"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "sitter",
								children: "Gardien"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "both",
								children: "Les deux"
							})
						] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: filterVerification,
						onValueChange: (v) => {
							setFilterVerification(v);
							setPage(0);
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							className: "w-full sm:w-[180px]",
							"aria-label": "Vérification",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "all",
								children: "Toutes vérifications"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "not_submitted",
								children: "Non vérifié"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "pending",
								children: "En attente"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "verified",
								children: "Vérifié"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "rejected",
								children: "Refusé"
							})
						] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: filterDept,
						onValueChange: (v) => {
							setFilterDept(v);
							setPage(0);
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							className: "w-full sm:w-[200px]",
							"aria-label": "Département",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, {
							className: "max-h-60",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "all",
								children: "Tous départements"
							}), availableDepts.map((code) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
								value: code,
								children: [
									code,
									" ",
									deptNames[code] || ""
								]
							}, code))]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: filterCountry,
						onValueChange: (v) => {
							setFilterCountry(v);
							setPage(0);
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							className: "w-full sm:w-[200px]",
							"aria-label": "Pays",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, {
							className: "max-h-60",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "all",
									children: "Tous pays"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "FR",
									children: "France uniquement"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "INTL",
									children: "Hors France"
								}),
								availableCountries.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "px-2 py-1 text-xs text-muted-foreground border-t mt-1 pt-2",
									children: "Pays présents"
								}), availableCountries.map((code) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: code,
									children: getCountryName(code)
								}, code))] })
							]
						})]
					})
				]
			}),
			isMobile ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-lg border bg-card divide-y",
				"data-testid": "users-cards",
				children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "p-4 text-center text-sm text-muted-foreground",
					children: "Chargement…"
				}) : listError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListUnavailable, { onRetry: fetchUsers }) : users.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "p-4 text-center text-sm text-muted-foreground",
					children: "Liste vide pour ces filtres."
				}) : users.map((user) => {
					const status = statusLabels[user.account_status || "active"] || statusLabels.active;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3 p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => openMember(user.id),
							"aria-label": `Ouvrir la fiche de ${nameOf(user)}`,
							className: "flex min-w-0 flex-1 items-center gap-3 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
								className: "h-9 w-9 shrink-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, { src: user.avatar_url || void 0 }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AvatarFallback, {
									className: "text-xs",
									children: [(user.first_name?.[0] || "").toUpperCase(), (user.last_name?.[0] || "").toUpperCase()]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "truncate text-sm font-medium",
									children: nameOf(user, "Membre")
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "truncate text-xs text-muted-foreground",
									children: [
										roleLabels[user.role] || adminLabel(user.role),
										" · ",
										status.label,
										" · ",
										format(new Date(user.created_at), "d MMM yyyy", { locale: fr })
									]
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MemberActionsMenu, {
							target: actionTargetOf(user),
							handlers: actionsFor(user),
							large: true
						})]
					}, user.id);
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-lg border bg-card",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Utilisateur" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Rôle" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "hidden md:table-cell",
						children: "Code postal"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "hidden md:table-cell",
						children: "Département"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "hidden md:table-cell",
						children: "Pays"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "hidden md:table-cell",
						children: "Inscription"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "hidden md:table-cell",
						children: "Dernière activité"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "hidden md:table-cell",
						children: "Profil"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Vérification" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Statut" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-right",
						children: "Actions"
					})
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 11,
					className: "text-center py-8 text-muted-foreground",
					children: "Chargement…"
				}) }) : listError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 11,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListUnavailable, { onRetry: fetchUsers })
				}) }) : users.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 11,
					className: "text-center py-8 text-muted-foreground",
					children: "Liste vide pour ces filtres."
				}) }) : users.map((user) => {
					const verif = verificationLabels[user.identity_verification_status || "not_submitted"] || verificationLabels.not_submitted;
					const status = statusLabels[user.account_status || "active"] || statusLabels.active;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => openMember(user.id),
							"aria-label": `Ouvrir la fiche de ${nameOf(user)}`,
							className: "flex items-center gap-3 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
								className: "h-8 w-8",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, { src: user.avatar_url || void 0 }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AvatarFallback, {
									className: "text-xs",
									children: [(user.first_name?.[0] || "").toUpperCase(), (user.last_name?.[0] || "").toUpperCase()]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "font-medium text-sm flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "hover:text-primary underline-offset-4 hover:underline",
									children: [
										user.first_name,
										" ",
										user.last_name
									]
								}), user.is_founder && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "secondary",
									className: "text-[10px] px-1.5 py-0",
									children: "Fondateur"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs text-muted-foreground",
								children: user.email
							})] })]
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "outline",
							children: roleLabels[user.role] || adminLabel(user.role)
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "hidden md:table-cell text-sm text-muted-foreground",
							children: user.postal_code || "Non renseigné"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "hidden md:table-cell text-sm text-muted-foreground",
							children: adminDeptLabel(user.postal_code, user.country)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "hidden md:table-cell text-sm",
							children: (() => {
								const c = (user.country || "FR").toUpperCase();
								if (c === "FR") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: "France"
								});
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "secondary",
									className: "text-xs",
									children: getCountryName(c)
								});
							})()
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "hidden md:table-cell text-sm text-muted-foreground",
							children: format(new Date(user.created_at), "d MMM yyyy", { locale: fr })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "hidden md:table-cell text-sm text-muted-foreground",
							children: user.last_seen_at ? formatDistanceToNow(new Date(user.last_seen_at), {
								addSuffix: true,
								locale: fr
							}) : "Jamais connecté"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "hidden md:table-cell",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-16 h-1.5 bg-muted rounded-full overflow-hidden",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-full bg-primary rounded-full",
										style: { width: `${user.profile_completion || 0}%` }
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs text-muted-foreground",
									children: [user.profile_completion || 0, "%"]
								})]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: verif.variant,
							children: verif.label
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: status.variant,
							title: user.account_status === "suspended" && user.suspension_reason ? `Motif : ${user.suspension_reason}` : void 0,
							children: status.label
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "text-right",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MemberActionsMenu, {
								target: actionTargetOf(user),
								handlers: actionsFor(user)
							})
						})
					] }, user.id);
				}) })] })
			}),
			totalPages > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted-foreground",
					children: [
						total,
						" utilisateur",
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
						disabled: page === 0,
						onClick: () => setPage((p) => p - 1),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "h-4 w-4 mr-1" }), " Précédent"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						size: "sm",
						disabled: page >= totalPages - 1,
						onClick: () => setPage((p) => p + 1),
						children: ["Suivant ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-4 w-4 ml-1" })]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MemberCardSheet, {
				userId: memberId,
				onClose: closeMember,
				handlers: panelHandlers,
				onSaveNote: persistNote
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: resendModal.open,
				onOpenChange: (open) => {
					if (!open && !resending) setResendModal({
						open: false,
						userId: "",
						email: ""
					});
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Renvoyer l'email de confirmation ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, { children: [
					"Un nouvel email de confirmation part vers ",
					resendModal.email || "l'adresse du membre",
					". Le renvoi est noté au journal d'audit."
				] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
					disabled: resending,
					children: "Garder"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					disabled: resending,
					onClick: (e) => {
						e.preventDefault();
						confirmResendConfirmation();
					},
					children: resending ? "Envoi…" : "Renvoyer"
				})] })] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccountMeasureDialog, {
				target: measureModal.target,
				measure: measureModal.measure,
				origin: "initiative",
				automated: "none",
				onClose: () => setMeasureModal((s) => ({
					...s,
					target: null
				})),
				onDone: (result) => {
					if (result.applied) {
						fetchUsers();
						if (memberId) queryClient.invalidateQueries({ queryKey: ["admin-member-card", memberId] });
					}
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoteUserDialog, {
				open: noteModal.open,
				note: noteModal.currentNote,
				onNoteChange: (currentNote) => setNoteModal((s) => ({
					...s,
					currentNote
				})),
				onClose: () => setNoteModal({
					open: false,
					userId: "",
					currentNote: ""
				}),
				onSave: handleSaveNote
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DeleteUserDialog, {
				open: deleteConfirm.open,
				userName: deleteConfirm.userName,
				deleting,
				onClose: () => setDeleteConfirm({
					open: false,
					userId: "",
					userName: ""
				}),
				onConfirm: handleDeleteUser
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WriteToMemberDialog, {
				target: writeTarget,
				onClose: () => setWriteTarget(null)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SendMessageDialog, {
				state: messageModal,
				sending: sendingMessage,
				onChange: setMessageModal,
				onClose: () => setMessageModal({
					open: false,
					userId: "",
					userName: "",
					content: "",
					step: "edit"
				}),
				onSend: handleSendMessage
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageHistoryDialog, {
				open: historyModal.open,
				loading: historyModal.loading,
				items: historyModal.items,
				onClose: () => setHistoryModal({
					open: false,
					loading: false,
					items: []
				}),
				onOpenConversation: (convId) => {
					setHistoryModal({
						open: false,
						loading: false,
						items: []
					});
					navigate(`/messages?conversation=${convId}`);
				},
				onShowError: (it) => setErrorDetailModal({
					open: true,
					recipient: it.recipient_name,
					sentAt: it.created_at,
					error: it.error_message || "Erreur non détaillée",
					content: it.content || ""
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LastMessageDialog, {
				state: lastMessageModal,
				onClose: () => setLastMessageModal({
					open: false,
					loading: false,
					userName: "",
					userId: "",
					conversationId: null,
					content: null,
					sentAt: null
				}),
				onOpenConversation: (convId) => {
					setLastMessageModal({
						open: false,
						loading: false,
						userName: "",
						userId: "",
						conversationId: null,
						content: null,
						sentAt: null
					});
					navigate(`/messages?conversation=${convId}`);
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorDetailDialog, {
				state: errorDetailModal,
				onClose: () => setErrorDetailModal({
					open: false,
					recipient: "",
					sentAt: "",
					error: "",
					content: ""
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChangeRoleDialog, {
				open: roleModal.open,
				onOpenChange: (open) => setRoleModal((s) => ({
					...s,
					open
				})),
				userId: roleModal.userId,
				userName: roleModal.userName,
				currentRole: roleModal.currentRole,
				onSuccess: fetchUsers
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: verifyModal.open,
				onOpenChange: (v) => {
					if (!v && !verifying) setVerifyModal({
						open: false,
						userId: "",
						userName: "",
						email: ""
					});
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Forcer la vérification d'identité ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"Utilisateur : ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: verifyModal.userName }),
							verifyModal.email ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								" (",
								verifyModal.email,
								")"
							] }) : null
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted-foreground",
							children: "Cette action contourne le process de vérification manuelle et marque l'identité comme vérifiée. Elle sera tracée dans le journal d'audit."
						})]
					})
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
					disabled: verifying,
					children: "Annuler"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					disabled: verifying,
					onClick: (e) => {
						e.preventDefault();
						confirmForceVerify();
					},
					children: verifying ? "Validation…" : "Confirmer"
				})] })] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: superModal.open,
				onOpenChange: (v) => {
					if (!v && !togglingSuper) setSuperModal({
						open: false,
						userId: "",
						userName: "",
						email: "",
						newValue: false
					});
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: superModal.newValue ? "Promouvoir Super Gardien ?" : "Retirer le statut Super Gardien ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"Utilisateur : ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: superModal.userName }),
							superModal.email ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								" (",
								superModal.email,
								")"
							] }) : null
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted-foreground",
							children: "Le statut Super Gardien force manuellement la réputation, indépendamment des critères automatiques. Cette action sera tracée dans le journal d'audit."
						})]
					})
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
					disabled: togglingSuper,
					children: "Annuler"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					disabled: togglingSuper,
					onClick: (e) => {
						e.preventDefault();
						confirmToggleSuper();
					},
					children: togglingSuper ? "Mise à jour…" : "Confirmer"
				})] })] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: reactivateModal.open,
				onOpenChange: (v) => {
					if (!v && !reactivating) setReactivateModal({
						open: false,
						userId: "",
						userName: "",
						email: ""
					});
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Réactiver le compte ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"Utilisateur : ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: reactivateModal.userName }),
							reactivateModal.email ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								" (",
								reactivateModal.email,
								")"
							] }) : null
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted-foreground",
							children: "Le compte redevient actif et le motif de suspension est effacé. La note interne est conservée. Cette action sera tracée dans le journal d'audit."
						})]
					})
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
					disabled: reactivating,
					children: "Annuler"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					disabled: reactivating,
					onClick: (e) => {
						e.preventDefault();
						confirmReactivate();
					},
					children: reactivating ? "Réactivation…" : "Confirmer"
				})] })] })
			})
		]
	});
};
//#endregion
export { AdminUsers as default };
